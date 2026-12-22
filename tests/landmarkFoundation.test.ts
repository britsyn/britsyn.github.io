import test from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from 'three';
import fs from 'node:fs';
import { TerrainSampler } from '../src/world/terrain.ts';
import { groundMeshHeightAt } from '../src/world/tileGeometry.ts';
import { convexHull2D, planLandmarkFoundation, buildLandmarkFoundation } from '../src/world/landmarkFoundation.ts';
import { createLandmark } from '../src/world/landmarks.ts';
import { LANDMARKS } from '../src/data/landmarks.ts';
import { latLonToWorld } from '../src/geo/coords.ts';

const slope = new TerrainSampler({ v: 1, width: 2, height: 2, minX: 0, maxX: 1024, minZ: 0, maxZ: 1024, heights: [0, 100, 0, 100], base: 0, source: 'test' });
const flat = new TerrainSampler({ v: 1, width: 2, height: 2, minX: 0, maxX: 1024, minZ: 0, maxZ: 1024, heights: [50, 50, 50, 50], base: 0, source: 'test' });
const realTerrain = new TerrainSampler(JSON.parse(fs.readFileSync(new URL('../public/world/terrain.json', import.meta.url), 'utf8')));

test('convexHull2D returns the outer hull without duplicate closing point', () => {
  const hull = convexHull2D([[0, 0], [10, 0], [10, 10], [0, 10], [5, 5], [2, 2]]);
  assert.equal(hull.length, 4);
  assert.deepEqual(hull.map((p) => p.join(',')).sort(), ['0,0', '0,10', '10,0', '10,10']);
});

test('foundation plan builds only on the downhill side and is a no-op on flat terrain', () => {
  const hull: [number, number][] = [[-20, -15], [20, -15], [20, 15], [-20, 15]];
  const flatY = groundMeshHeightAt(flat, 620, 220);
  assert.equal(planLandmarkFoundation(hull, flat, { baseLocalY: 0, placeY: flatY - 0.08, wx: 620, wz: 220, heading: 0 }), null,
    'flat ground must not emit a skirt');

  // Terrain rises with +x; anchor at the centre ground height (like the clamped landmarkBaseY).
  const anchor = groundMeshHeightAt(slope, 620, 220) - 0.5;
  const plan = planLandmarkFoundation(hull, slope, { baseLocalY: 0, placeY: anchor, wx: 620, wz: 220, heading: 0 });
  assert.ok(plan, 'sloped ground must emit a skirt');
  assert.ok(plan!.maxDrop > 1.5, 'expected a visible drop > 1.5 m, got ' + plan!.maxDrop);
  // Every bottom vertex stays at or below the rendered ground mesh at its own x/z.
  for (let i = 0; i < plan!.positions.length; i += 3) {
    const x = plan!.positions[i], y = plan!.positions[i + 1], z = plan!.positions[i + 2];
    if (y < anchor - 0.05) assert.ok(y <= groundMeshHeightAt(slope, x, z) + 1e-6, 'skirt bottom above ground');
  }
  // All skirt geometry sits at/below the model base (no wall poking above the podium).
  for (let i = 1; i < plan!.positions.length; i += 3) assert.ok(plan!.positions[i] <= anchor + 1e-6);
});

test('buildLandmarkFoundation grounds a box model on a slope and skips a flat one', () => {
  const box = new THREE.Mesh(new THREE.BoxGeometry(40, 20, 30));
  box.geometry.translate(0, 10, 0);
  const g = new THREE.Group(); g.add(box);
  const anchor = groundMeshHeightAt(slope, 620, 220) - 0.5;
  const mesh = buildLandmarkFoundation(g, { terrain: slope, wx: 620, wz: 220, placeY: anchor, heading: 0, name: 'test' });
  assert.ok(mesh, 'skirt expected on slope');
  assert.equal(mesh!.name, 'landmark_foundation_test');
  assert.ok(mesh!.geometry.getAttribute('position').count > 0);
  const flatY = groundMeshHeightAt(flat, 620, 220);
  const none = buildLandmarkFoundation(g, { terrain: flat, wx: 620, wz: 220, placeY: flatY - 0.08, heading: 0 });
  assert.equal(none, null);
});

test('real large landmarks on a slope generate a retaining skirt from their own base outline', async () => {
  // msu is excluded: its new high-fidelity module (bike-06) carries its own 10 m built-in granite skirt.
  const ids = ['gum', 'middle-rows', 'st-basil', 'luzhniki', 'bolshoi'];
  for (const id of ids) {
    const def = LANDMARKS.find((l) => l.id === id)!;
    assert.ok(def, 'landmark def ' + id);
    const model = createLandmark(def.kind, { seed: def.seed || 1, scale: def.scale || 1 });
    const [wx, wz] = latLonToWorld(def.lat, def.lon);
    // Clamp-style seating: anchor near centre ground, then measure the exposed drop.
    const anchor = groundMeshHeightAt(realTerrain, wx, wz) - 0.4;
    const mesh = buildLandmarkFoundation(model, { terrain: realTerrain, wx, wz, placeY: anchor, heading: def.heading || 0, name: id });
    assert.ok(mesh, id + ' should have a terrain-following foundation on its real slope');
    assert.ok(mesh!.userData.landmarkFoundation.maxDrop > 0.6, id + ' maxDrop ' + mesh!.userData.landmarkFoundation.maxDrop);
  }
  // The rebuilt MSU grounds itself with a deep built-in base skirt instead of a separate foundation mesh.
  const msuModel = createLandmark('msu', { seed: 7 });
  const bb = new (await import('three')).Box3().setFromObject(msuModel);
  assert.ok(bb.min.y < -4, 'msu carries built-in foundation skirt, bbox min.y ' + bb.min.y.toFixed(2));
});
