import { test } from 'node:test';
import assert from 'node:assert/strict';

import { CollisionWorld, circleIntersectsPolygon, pointInPolygon } from '../src/gameplay/collision.ts';
import type { RawTile, Vec2 } from '../src/types.ts';
import { TILE_SIZE } from '../src/config.ts';

// Synthetic tile far from the Kremlin hull exclusion: tx/tz 100 puts the origin
// at (102400, 102400), nowhere near the extra hard border CollisionWorld adds.
const TX = 100;
const TZ = 100;
const OX = TX * TILE_SIZE;
const OZ = TZ * TILE_SIZE;

const BLOCK: Vec2[] = [[100, 100], [300, 100], [300, 300], [100, 300]];
const WATER: Vec2[] = [[600, 600], [900, 600], [900, 900], [600, 900]];

/** Local tile-space point -> world-space point. */
function w(x: number, z: number): Vec2 { return [OX + x, OZ + z]; }

function syntheticTile(): RawTile {
  return {
    v: 1,
    tx: TX,
    tz: TZ,
    size: TILE_SIZE,
    buildings: [{ p: BLOCK, h: 14, s: 1, n: 'Synthetic block' }],
    roads: [
      { p: [[650, 500], [650, 1010]], c: 1, w: 8, b: 1, n: 'Synthetic bridge' },
      // Same geometry and class but no b:1 flag: this one must NOT unlock water.
      { p: [[850, 500], [850, 1010]], c: 1, w: 8, n: 'Synthetic surface road' },
    ],
    water: [{ o: WATER }],
    green: [],
  };
}

function worldWithTile(): CollisionWorld {
  const world = new CollisionWorld();
  world.addTile(syntheticTile(), TX, TZ);
  return world;
}

test('pointInPolygon: inside, outside and a concave notch', () => {
  const square: Vec2[] = [[0, 0], [10, 0], [10, 10], [0, 10]];
  assert.equal(pointInPolygon(5, 5, square), true);
  assert.equal(pointInPolygon(15, 5, square), false);
  const notch: Vec2[] = [[0, 0], [10, 0], [10, 4], [4, 4], [4, 10], [0, 10]];
  assert.equal(pointInPolygon(2, 8, notch), true);
  assert.equal(pointInPolygon(2, 2, notch), true);
  assert.equal(pointInPolygon(8, 8, notch), false, 'inside the concave cut-out');
  assert.equal(pointInPolygon(-1, -1, []), false);
});

test('circleIntersectsPolygon: centre, edge, corner and clear cases', () => {
  const square: Vec2[] = [[0, 0], [10, 0], [10, 10], [0, 10]];
  assert.equal(circleIntersectsPolygon(5, 5, 0.1, square), true, 'centre inside polygon');
  assert.equal(circleIntersectsPolygon(11, 5, 2, square), true, 'circle reaches an edge');
  assert.equal(circleIntersectsPolygon(11, 11, 1.5, square), true, 'circle reaches a corner');
  assert.equal(circleIntersectsPolygon(15, 5, 2, square), false, 'circle clear of polygon');
  assert.equal(circleIntersectsPolygon(11, 11, 1, square), false, 'just short of the corner');
});

test('addTile: synthetic building is indexed and stored in world coordinates', () => {
  const world = new CollisionWorld();
  assert.equal(world.tiles.size, 0);
  assert.equal(world.isBlocked(OX + 200, OZ + 200), false, 'empty world is free');

  const tile = world.addTile(syntheticTile(), TX, TZ);
  assert.equal(tile.key, '100_100');
  assert.equal(tile.tx, TX);
  assert.equal(tile.tz, TZ);
  assert.equal(tile.ox, OX);
  assert.equal(tile.oz, OZ);
  assert.equal(tile.buildings.length, 1);
  const b = tile.buildings[0];
  assert.equal(b.p.length, 4);
  assert.equal(b.minX, OX + 100);
  assert.equal(b.maxX, OX + 300);
  assert.equal(b.minZ, OZ + 100);
  assert.equal(b.maxZ, OZ + 300);
  // local (200, 200) is grid column 3, row 3 for CELL = 64; the block index is 0.
  assert.deepEqual(tile.grid[3 * 16 + 3], [0]);
  assert.equal(tile.water.length, 1);
  assert.equal(tile.bridges.length, 1, 'only the b:1 road is a bridge collider');
  assert.equal(world.tiles.get('100_100'), tile);

  // A second addTile for the same key is a no-op and returns the existing tile.
  assert.equal(world.addTile(syntheticTile(), TX, TZ), tile);
  assert.equal(world.tiles.size, 1);
});

test('isBlocked: inside is blocked, outside is free, radius closes the gap at a wall', () => {
  const world = worldWithTile();
  assert.equal(world.isInsideBuilding(OX + 200, OZ + 200), true);
  assert.equal(world.isBlocked(OX + 200, OZ + 200), true);
  assert.equal(world.isInsideBuilding(OX + 400, OZ + 400), false);
  assert.equal(world.isBlocked(OX + 400, OZ + 400), false);
  // 1 m outside the west wall with the default 0.45 m radius is clear...
  assert.equal(world.isBlocked(OX + 99, OZ + 200), false);
  // ...but a centre 0.4 m from the wall puts the circle into the building.
  assert.equal(world.isBlocked(OX + 99.6, OZ + 200), true);
});

test('slide: parallel motion advances; diagonal into a wall slides along the edge', () => {
  const world = worldWithTile();
  const r = 0.45;
  const parallel = world.slide(OX + 95, OZ + 150, 0, 30, r);
  assert.deepEqual(parallel, { x: OX + 95, z: OZ + 180, hit: false });

  // The x component would enter the block, so only the z component survives.
  const slid = world.slide(OX + 95, OZ + 150, 10, 30, r);
  assert.equal(slid.hit, true);
  assert.equal(slid.x, OX + 95);
  assert.equal(slid.z, OZ + 180);
  assert.equal(world.isBlocked(slid.x, slid.z, r), false);
  assert.equal(world.isInsideBuilding(slid.x, slid.z, r), false);

  // Straight into the wall: no displacement, still flagged hit.
  const stopped = world.slide(OX + 95, OZ + 150, 10, 0, r);
  assert.deepEqual(stopped, { x: OX + 95, z: OZ + 150, hit: true });
});

test('water blocks, while a road flagged b:1 permits the bridge crossing', () => {
  const world = worldWithTile();
  const onBridge = w(650, 700);
  const offBridge = w(850, 700);
  const dryLand = w(500, 500);

  assert.equal(world.isWaterAt(...onBridge), true);
  assert.equal(world.isWaterAt(...offBridge), true);
  assert.equal(world.isWaterAt(...dryLand), false);
  assert.equal(world.isOnBridge(...onBridge), true);
  assert.equal(world.isOnBridge(...offBridge), false);
  assert.equal(world.isBlocked(...onBridge), false, 'b:1 bridge overrides water');
  assert.equal(world.isBlocked(...offBridge), true, 'same water without b:1 stays blocked');
  assert.equal(world.isBlocked(...dryLand), false);
});

test('findNearestFree: returns a free point outside the building', () => {
  const world = worldWithTile();
  const cx = OX + 200;
  const cz = OZ + 200;
  assert.equal(world.isBlocked(cx, cz, 0.55), true);

  const free = world.findNearestFree(cx, cz, 120, 0.55);
  assert.notEqual(free, null);
  const [fx, fz] = free!;
  assert.equal(world.isBlocked(fx, fz, 0.55), false);
  assert.equal(pointInPolygon(fx, fz, world.tiles.get('100_100')!.buildings[0].p), false);
  assert.ok(Math.hypot(fx - cx, fz - cz) <= 120 + 1e-9, 'result is within the search radius');

  // An already-free point is returned unchanged.
  assert.deepEqual(world.findNearestFree(OX + 500, OZ + 500, 120, 0.55), [OX + 500, OZ + 500]);
  // Too small a radius cannot escape the block.
  assert.equal(world.findNearestFree(cx, cz, 60, 0.55), null);
});

test('removeTile: clears buildings, water and bridge exceptions', () => {
  const world = worldWithTile();
  assert.equal(world.tiles.size, 1);
  world.removeTile(TX, TZ);
  assert.equal(world.tiles.size, 0);
  assert.equal(world.tiles.has('100_100'), false);
  assert.equal(world.isBlocked(OX + 200, OZ + 200), false);
  assert.equal(world.isInsideBuilding(OX + 200, OZ + 200), false);
  assert.equal(world.isWaterAt(OX + 650, OZ + 700), false);
  assert.equal(world.isOnBridge(OX + 650, OZ + 700), false);

  // Removing a missing key is harmless.
  world.removeTile(TX, TZ);
  world.removeTile(TX + 1, TZ + 1);
  assert.equal(world.tiles.size, 0);

  // Re-adding yields a fresh, working collider.
  world.addTile(syntheticTile(), TX, TZ);
  assert.equal(world.isBlocked(OX + 200, OZ + 200), true);
});
