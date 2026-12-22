import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import * as THREE from 'three';
import { createLandmark } from '../src/world/landmarks.ts';
import { isLandmarkExcludedNoCollision, EXCLUSION_BOXES } from '../src/data/landmarks.ts';
import { MOSCOW_CITY_COLLIDERS, MOSCOW_CITY_APPROX_HEIGHT } from '../src/world/moscowCity.ts';
import { CollisionWorld } from '../src/gameplay/collision.ts';
import { TerrainSampler, setActiveTerrain } from '../src/world/terrain.ts';

function bboxOf(g: THREE.Object3D): THREE.Box3 { g.updateMatrixWorld(true); return new THREE.Box3().setFromObject(g); }

test('Moscow City: high-fidelity cluster replaces the old box model with real proportions', () => {
  const g = createLandmark('moscowCity', { seed: 8 });
  const b = bboxOf(g);
  assert.ok(g.children.length >= 8, 'merged per material (glass colours + steel/concrete/gold/beacon)');
  assert.ok((g.userData.triangles as number) > 10000, `detailed skyline geometry (${g.userData.triangles} tris)`);
  assert.ok(g.userData.height === MOSCOW_CITY_APPROX_HEIGHT, 'declared height = Federation 374 m');
  // Cluster covers the real OSM tower positions: local x -414..471 (Eurasia/OKO/Tower 2000), z -434..377 (north-west .. City of Capitals).
  assert.ok(b.min.x < -380 && b.max.x > 440, `x extent ${b.min.x.toFixed(0)}..${b.max.x.toFixed(0)}`);
  assert.ok(b.min.z < -390 && b.max.z > 340, `z extent ${b.min.z.toFixed(0)}..${b.max.z.toFixed(0)}`);
  assert.ok(b.max.y > 370 && b.max.y < 380, `Federation peak ${b.max.y.toFixed(1)} m`);
  const again = createLandmark('moscowCity', { seed: 8 });
  assert.equal(again.userData.triangles, g.userData.triangles, 'deterministic');
  assert.ok(Math.abs(bboxOf(again).max.y - b.max.y) < 1e-6);
});

test('Moscow City: OSM towers outside the old exclusion circle are replaced, neighbours untouched, colliders solid', () => {
  // The 10 replaced OSM towers (outside the old r=270 circle around the entry) are excluded with noCollision boxes.
  for (const [x, z] of [[-5186, 640], [-5211, 713], [-5234, 516], [-5213, 439], [-5176, 777], [-5042, 983], [-5305, 430], [-4451, 1056], [-5179, 286], [-5106, 328]] as const) {
    assert.equal(isLandmarkExcludedNoCollision(x, z), true, `OSM tower at (${x},${z}) replaced by the detailed cluster`);
  }
  assert.ok(EXCLUSION_BOXES.filter((b) => b.noCollision && b.cx < -4400 && b.cx > -5400).length >= 10);
  // A nearby building outside those boxes stays.
  assert.equal(isLandmarkExcludedNoCollision(-4361, 305), false, 'ЭкспоКонста is not swallowed');
  assert.ok(MOSCOW_CITY_COLLIDERS.length >= 12, 'footprint colliders for the replaced towers');
  const col = new CollisionWorld();
  assert.equal(col.isInsideBuilding(-5211, 713), true, 'OKO South podium is solid');
  assert.equal(col.isInsideBuilding(-5042, 983), true, 'Naberezhnaya podium is solid');
  assert.equal(col.isInsideBuilding(-5305, 430), true, 'Northern Tower is solid');
  assert.equal(col.isInsideBuilding(-4451, 1056), true, 'Tower 2000 is solid');
  assert.equal(col.isInsideBuilding(-6000, 700), false, 'open ground west of the cluster is free');
});

test('Moscow City: foundations reach 3 m below the terrain-followed base on the embankment slope', () => {
  const tj = JSON.parse(fs.readFileSync('public/world/terrain.json', 'utf8'));
  setActiveTerrain(new TerrainSampler(tj));
  try {
    const g = createLandmark('moscowCity', { seed: 8 });
    const b = bboxOf(g);
    // Towers stand on ground up to ~18.5 m above the entry datum; every foundation shaft goes to min(ground,0)-3.
    assert.ok(b.min.y <= -2.9 && b.min.y >= -3.2, `foundation bottom ${b.min.y.toFixed(1)} m (3 m buried skirt)`);
    assert.ok(b.max.y > 370 && b.max.y < 380, 'Federation still 374 m above the entry datum');
  } finally {
    setActiveTerrain(new TerrainSampler({ v: 1, width: 2, height: 2, minX: -100, maxX: 100, minZ: -100, maxZ: 100, heights: [0, 0, 0, 0], base: 0, source: 'test' }));
  }
});
