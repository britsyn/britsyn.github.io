import { test } from 'node:test';
import assert from 'node:assert/strict';

import { LANDMARKS, EXCLUSION_CIRCLES_WORLD, isLandmarkExcluded, LANDMARK_COLLIDERS, LANDMARK_COLLIDER_SKIP_NAMES } from '../src/data/landmarks.ts';
import { latLonToWorld } from '../src/geo/coords.ts';
import { createLandmark } from '../src/world/landmarks.ts';
import { CollisionWorld, pointInPolygon } from '../src/gameplay/collision.ts';

const NORTH = ['kazanCathedral', 'resurrectionGates', 'iberianChapel'] as const;

test('north Red Square landmarks are registered at their measured coordinates', () => {
  for (const kind of NORTH) {
    const def = LANDMARKS.find((l) => l.kind === kind);
    assert.ok(def, 'missing landmark def for ' + kind);
    assert.ok(def.ru && def.en && def.blurb, kind + ' needs ru/en/blurb');
  }
  // OSM relation centroids (world metres from ORIGIN 55.7558, 37.6173).
  const kazan = LANDMARKS.find((l) => l.kind === 'kazanCathedral')!;
  const [kx, kz] = latLonToWorld(kazan.lat, kazan.lon);
  assert.ok(Math.abs(kx - 119.1) < 2 && Math.abs(kz - 36.5) < 2, 'Kazan centroid off');
  const gates = LANDMARKS.find((l) => l.kind === 'resurrectionGates')!;
  const [gx, gz] = latLonToWorld(gates.lat, gates.lon);
  // The gatehouse anchor is the real main-block centre (OSM centroid shifted -3.3 m
  // along the gate line so the chapel sits between the arches as in reality).
  assert.ok(Math.abs(gx - 43.6) < 2 && Math.abs(gz - 17.1) < 2, 'Gates anchor off');
  const chapel = LANDMARKS.find((l) => l.kind === 'iberianChapel')!;
  const [cx, cz] = latLonToWorld(chapel.lat, chapel.lon);
  assert.ok(Math.abs(cx - 37.7) < 1.5 && Math.abs(cz - 8.8) < 1.5, 'Chapel centroid off');
});

test('OSM placeholders for the three buildings are excluded from the generic extrusion', () => {
  for (const kind of NORTH) {
    const def = LANDMARKS.find((l) => l.kind === kind)!;
    const [x, z] = latLonToWorld(def.lat, def.lon);
    assert.equal(isLandmarkExcluded(x, z), true, 'not excluded: ' + kind);
  }
  // Every exclusion circle is sane positive radius.
  for (const c of EXCLUSION_CIRCLES_WORLD) assert.ok(c.r > 0 && Number.isFinite(c.x) && Number.isFinite(c.z));
});

test('Resurrection Gates keep both arch passages passable while piers are solid', () => {
  assert.ok(LANDMARK_COLLIDER_SKIP_NAMES.has('Воскресенские ворота'));
  // Model local frame: main block x in [-12, 12], depth z in [-6, 6].
  const blocked = (lx: number, lz: number, ry = 0.699, cx = 43.631, cz = 17.071): boolean => {
    const x = cx + lx * Math.cos(ry) + lz * Math.sin(ry);
    const z = cz - lx * Math.sin(ry) + lz * Math.cos(ry);
    return LANDMARK_COLLIDERS.some((poly) => pointInPolygon(x, z, poly));
  };
  // Arch centres (local x = +-5.55, z = 0) must be clear.
  assert.equal(blocked(-5.55, 0), false, 'left arch blocked');
  assert.equal(blocked(5.55, 0), false, 'right arch blocked');
  // Central pier, outer piers and side wings must be solid.
  assert.equal(blocked(0, 0), true, 'central pier not solid');
  assert.equal(blocked(-10.5, 0), true, 'left outer pier not solid');
  assert.equal(blocked(10.5, 0), true, 'right outer pier not solid');
  assert.equal(blocked(14.5, 1.0), true, 'east wing not solid');
  assert.equal(blocked(-14.5, 1.0), true, 'west wing not solid');
});

test('both Resurrection Gate arch passages are rideable in the full CollisionWorld (not blocked by neighbouring colliders)', () => {
  // World centres of the two arch passages for the gate anchor (43.631, 17.071), heading 0.699.
  const cw = new CollisionWorld();
  const left: [number, number] = [39.381, 20.640];
  const right: [number, number] = [47.881, 13.502];
  assert.equal(cw.isInsideBuilding(left[0], left[1], 0.4), false, 'left arch blocked by an extra collider (e.g. Historical Museum)');
  assert.equal(cw.isInsideBuilding(right[0], right[1], 0.4), false, 'right arch blocked by an extra collider (e.g. Historical Museum)');
  // The central pier still blocks in the full world.
  assert.equal(cw.isInsideBuilding(43.631, 17.071, 0.4), true, 'central pier not solid in full world');
});

test('north landmarks build deterministic, grounded geometry', () => {
  for (const kind of NORTH) {
    const a = createLandmark(kind, { seed: 31 });
    const b = createLandmark(kind, { seed: 31 });
    assert.ok(a.children.length > 0, kind + ' has no meshes');
    assert.ok((a.userData.triangles as number) > 500, kind + ' suspiciously low tri count');
    assert.ok((a.userData.height as number) > 8, kind + ' too short');
    const boxA = a.children.map((c) => (c as { geometry: { boundingBox: { min: { x: number; y: number; z: number } } } }).geometry.boundingBox!);
    const boxB = b.children.map((c) => (c as { geometry: { boundingBox: { min: { x: number; y: number; z: number } } } }).geometry.boundingBox!);
    assert.equal(boxA.length, boxB.length);
    for (let i = 0; i < boxA.length; i++) {
      assert.ok(Math.abs(boxA[i].min.x - boxB[i].min.x) < 1e-9 && Math.abs(boxA[i].min.y - boxB[i].min.y) < 1e-9, kind + ' non-deterministic');
      assert.ok(boxA[i].min.y > -0.05, kind + ' geometry sinks below ground');
    }
    for (const child of a.children) assert.equal((child as { castShadow: boolean }).castShadow, true);
    a.traverse((o) => { const m = o as unknown as { geometry?: { dispose?: () => void } }; m.geometry?.dispose?.(); });
    b.traverse((o) => { const m = o as unknown as { geometry?: { dispose?: () => void } }; m.geometry?.dispose?.(); });
  }
});
