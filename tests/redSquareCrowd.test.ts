import test from 'node:test';
import assert from 'node:assert/strict';
import { buildRedSquareCrowd, pointInRing, RED_SQUARE_POLYGON, RED_SQUARE_START } from '../src/world/redSquareCrowd.ts';

test('Red Square crowd is deterministic and capped', () => {
  const a = buildRedSquareCrowd(null);
  const b = buildRedSquareCrowd(null);
  assert.deepEqual(a, b);
  const total = a.walkers.length + a.idles.length;
  assert.ok(total > 150 && total <= 320, 'expected a dense but bounded crowd, got ' + total);
  assert.ok(a.walkers.every(w => w.pts.length >= 2));
});

test('Red Square crowd stands and walks only on the square polygon', () => {
  const plan = buildRedSquareCrowd(null);
  for (const idle of plan.idles) {
    assert.equal(pointInRing(idle.x, idle.z, RED_SQUARE_POLYGON), true, `idle outside square at ${idle.x},${idle.z}`);
    const d = Math.hypot(idle.x - RED_SQUARE_START[0], idle.z - RED_SQUARE_START[1]);
    assert.ok(d >= 4.5, 'idle visitor too close to the hero start: ' + d.toFixed(2));
  }
  for (const w of plan.walkers) {
    for (const p of w.pts) assert.equal(pointInRing(p[0], p[1], RED_SQUARE_POLYGON), true, `route point outside square: ${p}`);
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
