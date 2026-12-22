import test from 'node:test';
import assert from 'node:assert/strict';
import { buildRedSquareCrowd, inHeroStartClearance, inViewpointClearance, pointInRing, RED_SQUARE_POLYGON, RED_SQUARE_START, RED_SQUARE_START_CLEARANCE, VIEWPOINT_CLEARANCE_RADIUS } from '../src/world/redSquareCrowd.ts';
import { latLonToWorld } from '../src/geo/coords.ts';

test('Red Square crowd is deterministic and capped', () => {
  const a = buildRedSquareCrowd(null);
  const b = buildRedSquareCrowd(null);
  assert.deepEqual(a, b);
  const total = a.walkers.length + a.idles.length;
  assert.ok(total > 150 && total <= 320, 'expected a dense but bounded crowd, got ' + total);
  assert.ok(a.walkers.every(w => w.pts.length >= 2));
});

function segmentDistance(px: number, pz: number, ax: number, az: number, bx: number, bz: number): number {
  const dx = bx - ax, dz = bz - az; const l2 = dx * dx + dz * dz;
  if (l2 < 1e-9) return Math.hypot(px - ax, pz - az);
  const t = Math.max(0, Math.min(1, ((px - ax) * dx + (pz - az) * dz) / l2));
  return Math.hypot(px - (ax + dx * t), pz - (az + dz * t));
}

test('Red Square crowd stands and walks only on the square polygon', () => {
  const plan = buildRedSquareCrowd(null);
  for (const idle of plan.idles) {
    assert.equal(pointInRing(idle.x, idle.z, RED_SQUARE_POLYGON), true, `idle outside square at ${idle.x},${idle.z}`);
    const d = Math.hypot(idle.x - RED_SQUARE_START[0], idle.z - RED_SQUARE_START[1]);
    assert.ok(d >= RED_SQUARE_START_CLEARANCE, 'idle visitor too close to the hero start: ' + d.toFixed(2));
  }
  for (const w of plan.walkers) {
    for (const p of w.pts) assert.equal(pointInRing(p[0], p[1], RED_SQUARE_POLYGON), true, `route point outside square: ${p}`);
    for (let i = 1; i < w.pts.length; i++) {
      const d = segmentDistance(RED_SQUARE_START[0], RED_SQUARE_START[1], w.pts[i - 1][0], w.pts[i - 1][1], w.pts[i][0], w.pts[i][1]);
      assert.ok(d >= RED_SQUARE_START_CLEARANCE - 0.01, `walker route passes ${d.toFixed(2)} m from the spawn camera`);
    }
  }
});

test('Red Square crowd avoids real OSM building footprints on tile 0_0', async () => {
  const fs = await import('node:fs');
  const url = new URL('../public/world/tiles/0_0.json', import.meta.url);
  const tile = JSON.parse(fs.readFileSync(url, 'utf8'));
  const plan = buildRedSquareCrowd(tile);
  // Every point must be clear of the named footprints (allowing the 1.5 m margin).
  const named = ['ГУМ', 'Василия', 'Мавзолей', 'Лобное', 'Исторический', 'Воскресенские', 'Казанский', 'Спасская'];
  for (const idle of plan.idles) {
    for (const b of tile.buildings) {
      if (!b.n || !named.some(n => b.n.includes(n))) continue;
      assert.equal(pointInRing(idle.x, idle.z, b.p), false, `idle inside ${b.n}`);
    }
    assert.ok(plan.idles.length > 150);
  }
});

test('Red Square crowd keeps the default hero spawn and forward view corridor clear', async () => {
  const { inHeroStartClearance, RED_SQUARE_START_HEADING_DEG } = await import('../src/world/redSquareCrowd.ts');
  const plan = buildRedSquareCrowd(null);
  for (const idle of plan.idles) {
    assert.equal(inHeroStartClearance(idle.x, idle.z), false, `idle in hero clearance at ${idle.x},${idle.z}`);
  }
  // Walkers start outside the clearance too.
  for (const w of plan.walkers) {
    let left = w.start; let pos: [number, number] = [w.pts[0][0], w.pts[0][1]];
    for (let i = 1; i < w.pts.length; i++) {
      const ax = w.pts[i - 1][0], az = w.pts[i - 1][1], bx = w.pts[i][0], bz = w.pts[i][1];
      const len = Math.hypot(bx - ax, bz - az);
      if (len < 1e-6) continue;
      if (left <= len) { const t = left / len; pos = [ax + (bx - ax) * t, az + (bz - az) * t]; break; }
      left -= len;
    }
    assert.equal(inHeroStartClearance(pos[0], pos[1]), false, `walker starts in hero clearance at ${pos[0]},${pos[1]}`);
  }
  // The default start lies on the square and heading points toward St Basil / Spasskaya.
  assert.equal(pointInRing(RED_SQUARE_START[0], RED_SQUARE_START[1], RED_SQUARE_POLYGON), true);
  assert.equal(RED_SQUARE_START_HEADING_DEG, 128);
});

test('crowd spawn clearance tracks the actual START_PLACES red-square position', async () => {
  const { START_PLACES } = await import('../src/data/landmarks.ts');
  const { latLonToWorld } = await import('../src/geo/coords.ts');
  const rs = START_PLACES.find(p => p.id === 'red-square')!;
  const [sx, sz] = latLonToWorld(rs.lat, rs.lon);
  const err = Math.hypot(RED_SQUARE_START[0] - sx, RED_SQUARE_START[1] - sz);
  assert.ok(err < 1.0, `RED_SQUARE_START drifted ${err.toFixed(2)} m from START_PLACES red-square (${sx.toFixed(1)},${sz.toFixed(1)})`);
});

test('canonical Red Square QA viewpoints keep a 5.5 m idle-clearance bubble', () => {
  const plan = buildRedSquareCrowd(null);
  const coords: [number, number][] = [
    [55.75373, 37.62076], [55.75310, 37.62180], [55.75400, 37.62030],
    [55.75355, 37.62240], [55.75270, 37.62220], [55.75337, 37.62098],
  ];
  for (const idle of plan.idles) {
    assert.equal(inHeroStartClearance(idle.x, idle.z) || inViewpointClearance(idle.x, idle.z), false,
      `idle inside start/viewpoint clearance at ${idle.x.toFixed(1)},${idle.z.toFixed(1)}`);
  }
  for (const [lat, lon] of coords) {
    const v = latLonToWorld(lat, lon);
    for (const idle of plan.idles) {
      const d = Math.hypot(idle.x - v[0], idle.z - v[1]);
      assert.ok(d >= VIEWPOINT_CLEARANCE_RADIUS - 0.05, `idle ${d.toFixed(2)} m from viewpoint ${lat},${lon}`);
    }
  }
});
