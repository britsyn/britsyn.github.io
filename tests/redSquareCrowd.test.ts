import test from 'node:test';
import assert from 'node:assert/strict';
import { buildRedSquareCrowd, pointInRing, RED_SQUARE_POLYGON, RED_SQUARE_START, RED_SQUARE_START_CLEARANCE } from '../src/world/redSquareCrowd.ts';
import { START_PLACES } from '../src/data/landmarks.ts';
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

test('Red Square crowd start constant matches the canonical START_PLACES red-square start', () => {
  const place = START_PLACES.find(p => p.id === 'red-square');
  assert.ok(place, 'START_PLACES red-square missing');
  const [x, z] = latLonToWorld(place.lat, place.lon);
  const d = Math.hypot(x - RED_SQUARE_START[0], z - RED_SQUARE_START[1]);
  assert.ok(d < 0.5, `RED_SQUARE_START is ${d.toFixed(2)} m from START_PLACES red-square (${place.lat},${place.lon})`);
});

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
