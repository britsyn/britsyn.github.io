import test from 'node:test';
import assert from 'node:assert/strict';
import { CollisionWorld, circleIntersectsPolygon } from '../src/gameplay/collision.ts';
import type { RawTile } from '../src/types.ts';

test('collision circle catches a neighbouring-tile building at the seam (094-01 regression)', () => {
  const TX=100, TZ=100, O=TX*1024;
  const tile: RawTile = { v:1, tx:TX, tz:TZ, size:1024, roads:[], water:[], green:[], buildings:[{p:[[974,100],[1024,100],[1024,200],[974,200]],h:10,s:1}] };
  const empty: RawTile = { v:1, tx:TX+1, tz:TZ, size:1024, roads:[], water:[], green:[], buildings:[] };
  const world = new CollisionWorld(); world.addTile(tile,TX,TZ); world.addTile(empty,TX+1,TZ);
  const poly = tile.buildings[0].p.map(([x,z])=>[x+O,z+O] as [number,number]);
  const qx=O+1024+0.2, qz=O+150, r=0.45;
  assert.equal(circleIntersectsPolygon(qx,qz,r,poly), true);
  assert.equal(world.isInsideBuilding(qx,qz,r), true);
  assert.equal(world.isBlocked(qx,qz,r), true);
});

test('collision circle catches water at the tile seam', () => {
  const TX=200, TZ=200, O=TX*1024;
  const tile: RawTile = { v:1, tx:TX, tz:TZ, size:1024, roads:[], green:[], buildings:[], water:[{o:[[1000,0],[1024,0],[1024,1024],[1000,1024]]}] };
  const world = new CollisionWorld(); world.addTile(tile,TX,TZ);
  assert.equal(world.isWaterAt(O+1024+0.2,O+500,0.45), true);
  assert.equal(world.isBlocked(O+1024+0.2,O+500,0.45), true);
});
