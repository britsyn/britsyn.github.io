import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';

import {
  GARDEN_RING_MAIN, GARDEN_RING_LOWER, GARDEN_BOUNDS, TOMB_OF_UNKNOWN_SOLDIER, GROTTO_RUINS, ROMANOV_OBELISK,
  inAlexanderGarden, pointInRing, buildAlexanderGarden,
} from '../src/world/alexanderGarden.ts';
import { LANDMARK_COLLIDERS, isLandmarkExcluded } from '../src/data/landmarks.ts';
import { CollisionWorld, pointInPolygon } from '../src/gameplay/collision.ts';
import type { RawTile } from '../src/types.ts';

const TILE = JSON.parse(fs.readFileSync('public/world/tiles/-1_0.json', 'utf8')) as RawTile;

function mockTerrain() {
  // gentle slope descending toward the river (south), like the real garden
  return { heightAt: (x: number, z: number) => 132 - z * 0.03 - x * 0.012 + Math.sin(x * 0.02) * 0.6 };
}

test('garden polygons follow the OSM park (x -1_0) and cover the measured memorials', () => {
  assert.ok(GARDEN_RING_MAIN.length > 40 && GARDEN_RING_LOWER.length > 10);
  const areaMain = (() => { let a = 0; const p = GARDEN_RING_MAIN; for (let i = 0, j = p.length - 1; i < p.length; j = i++) a += p[j][0] * p[i][1] - p[i][0] * p[j][1]; return Math.abs(a) / 2; })();
  assert.ok(areaMain > 70000 && areaMain < 95000, 'main garden area ' + areaMain);
  for (const p of [TOMB_OF_UNKNOWN_SOLDIER, GROTTO_RUINS, ROMANOV_OBELISK]) {
    assert.equal(inAlexanderGarden(p.x, p.z), true, `memorial (${p.x},${p.z}) must be in the garden`);
  }
  assert.equal(inAlexanderGarden(200, 200), false, 'Red Square is not in the garden');
  // the OSM stone-obelisk placeholder building must be hidden (replaced by the detailed obelisk)
  assert.equal(isLandmarkExcluded(ROMANOV_OBELISK.x, ROMANOV_OBELISK.z), true, 'OSM Romanov Obelisk placeholder excluded');
  assert.equal(inAlexanderGarden(-330, 260), false, 'the Manege block is not in the garden');
  assert.equal(inAlexanderGarden(-400, 900), false, 'outside bounds');
  // garden bounds are tight around the real strip
  assert.ok(GARDEN_BOUNDS.minX <= -387 && GARDEN_BOUNDS.maxX >= -51 && GARDEN_BOUNDS.maxZ >= 875);
});

test('garden lies in tile -1_0 and its OSM outer polygons are present in the tile data', () => {
  // the module relies on the two large OSM green polygons (273 / 274) for base lawns
  const big = TILE.green.filter(g => g.o.length > 150);
  assert.ok(big.length >= 2, 'expected the two large park polygons in tile -1_0');
  for (const p of [TOMB_OF_UNKNOWN_SOLDIER, GROTTO_RUINS, ROMANOV_OBELISK]) {
    const local = [p.x + 1024, p.z];
    assert.ok(Number.isFinite(local[0]) && Number.isFinite(local[1]));
    assert.ok(local[0] >= 0 && local[0] <= 1024 && local[1] >= 0 && local[1] <= 1024, 'memorial in tile -1_0');
  }
});

test('buildAlexanderGarden is deterministic, terrain-following and Node-safe', () => {
  const terrain = mockTerrain();
  const a = buildAlexanderGarden(terrain, TILE, -1, 0);
  const b = buildAlexanderGarden(terrain, TILE, -1, 0);
  assert.ok(a.children.length >= 10, 'expected multiple material meshes, got ' + a.children.length);
  assert.equal(a.children.length, b.children.length);
  const stats = a.userData.alexanderGarden as { triangles: number; lawns: number; parterres: number; trees: number; promenades: number };
  assert.ok(stats.triangles > 40000, 'triangles ' + stats.triangles);
  assert.ok(stats.lawns >= 40, 'lawns ' + stats.lawns);
  assert.ok(stats.parterres >= 4, 'parterres ' + stats.parterres);
  assert.ok(stats.trees >= 40, 'trees ' + stats.trees);
  assert.ok(stats.promenades >= 4, 'promenades ' + stats.promenades);
  assert.equal((b.userData.alexanderGarden as { triangles: number }).triangles, stats.triangles, 'deterministic tri count');

  let finite = true, minY = Infinity, maxY = -Infinity, checksum = 0;
  for (const child of a.children) {
    const mesh = child as import('three').Mesh;
    const pos = mesh.geometry.getAttribute('position');
    assert.ok(pos.count > 0 && mesh.geometry.getAttribute('uv'));
    for (let i = 0; i < pos.count; i++) {
      const x = pos.getX(i), y = pos.getY(i), z = pos.getZ(i);
      if (!Number.isFinite(x) || !Number.isFinite(y) || !Number.isFinite(z)) finite = false;
      if (y < minY) minY = y;
      if (y > maxY) maxY = y;
      if (i % 97 === 0) checksum += y;
    }
  }
  assert.equal(finite, true, 'all vertices finite');
  // terrain in the garden spans roughly 100..130 m; foundations go at most 1.2 m below ground
  assert.ok(minY > 90, 'min y ' + minY);
  assert.ok(maxY < 145, 'max y ' + maxY);
  // rebuilt group gives the same vertex checksum
  let checksumB = 0;
  for (const child of b.children) {
    const mesh = child as import('three').Mesh;
    const pos = mesh.geometry.getAttribute('position');
    for (let i = 0; i < pos.count; i++) if (i % 97 === 0) checksumB += pos.getY(i);
  }
  assert.ok(Math.abs(checksum - checksumB) < 1e-6, 'deterministic geometry');
});

test('memorial colliders block the tomb, flame slab, grotto and obelisk but not the garden paths', () => {
  const cw = new CollisionWorld();
  assert.equal(cw.isInsideBuilding(TOMB_OF_UNKNOWN_SOLDIER.x, TOMB_OF_UNKNOWN_SOLDIER.z, 0.4), true, 'tomb wall solid');
  assert.equal(cw.isInsideBuilding(-80.8, 106.0, 0.4), true, 'eternal-flame slab solid'); // local (0, +2.6) relative to the tomb
  assert.equal(cw.isInsideBuilding(GROTTO_RUINS.x, GROTTO_RUINS.z, 0.4), true, 'grotto solid');
  assert.equal(cw.isInsideBuilding(ROMANOV_OBELISK.x, ROMANOV_OBELISK.z, 0.4), true, 'obelisk solid');
  assert.equal(cw.isInsideBuilding(-180, 160, 0.4), false, 'open garden path not blocked');
  // random garden walkway sample points near the main alley stay free
  assert.equal(cw.isInsideBuilding(-260, 400, 0.4), false, 'main garden path free');
  assert.ok(LANDMARK_COLLIDERS.length >= 9);
  // every memorial collider is a valid quad
  for (const poly of LANDMARK_COLLIDERS) {
    assert.ok(poly.length >= 4);
    for (const [x, z] of poly) assert.ok(Number.isFinite(x) && Number.isFinite(z));
  }
  const obeliskPoly = LANDMARK_COLLIDERS.find(p => p.some(([x, z]) => Math.abs(x - (-156.9)) < 0.1 && Math.abs(z - 230.2) < 0.1));
  assert.ok(obeliskPoly, 'obelisk collider present');
  assert.equal(pointInPolygon(ROMANOV_OBELISK.x, ROMANOV_OBELISK.z, obeliskPoly!), true);
});

test('garden ring helpers are consistent', () => {
  assert.equal(pointInRing(TOMB_OF_UNKNOWN_SOLDIER.x, TOMB_OF_UNKNOWN_SOLDIER.z, GARDEN_RING_MAIN), true);
  assert.equal(pointInRing(0, 0, GARDEN_RING_MAIN), false);
  assert.equal(pointInRing(-300, 830, GARDEN_RING_LOWER), true);
});
