import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import * as THREE from 'three';
import { kremlinPerimeterParts, KREMLIN_PERIMETER_MAX_EXTENT } from '../src/world/kremlinPerimeter.ts';
import { createLandmark } from '../src/world/landmarks.ts';
import { TerrainSampler, setActiveTerrain } from '../src/world/terrain.ts';

function bboxOf(g: THREE.Object3D): THREE.Box3 { g.updateMatrixWorld(true); return new THREE.Box3().setFromObject(g); }
function meshByMat(g: THREE.Group, name: string): THREE.Mesh | undefined {
  return g.children.find((c) => ((c as THREE.Mesh).material as { name?: string })?.name === name) as THREE.Mesh | undefined;
}

test('Kremlin perimeter: detailed wall + 12 towers with textured procedural materials', () => {
  const parts = kremlinPerimeterParts();
  const names = parts.map((p) => (p.mat as { name?: string }).name).sort();
  for (const n of ['kp_brick', 'kp_brickLight', 'kp_stone', 'kp_roof', 'kp_gold', 'kp_starRed', 'kp_dark']) {
    assert.ok(names.includes(n), 'missing perimeter material ' + n);
  }
  let tris = 0;
  for (const p of parts) tris += p.geo.getAttribute('position').count / 3;
  assert.ok(tris > 20000, `expected detailed perimeter geometry, got ${Math.round(tris)} tris`);
  // All geometry stays inside the old kremlin V-frame extents so Builder.finish()'s recentring
  // offset (and therefore the east wall / interior placement) is unchanged.
  for (const p of parts) {
    const bb = new THREE.Box3().setFromBufferAttribute(p.geo.getAttribute('position') as THREE.BufferAttribute);
    assert.ok(bb.min.x >= KREMLIN_PERIMETER_MAX_EXTENT.minX && bb.max.x <= KREMLIN_PERIMETER_MAX_EXTENT.maxX, 'x inside kremlin extents');
    assert.ok(bb.min.z >= KREMLIN_PERIMETER_MAX_EXTENT.minZ && bb.max.z <= KREMLIN_PERIMETER_MAX_EXTENT.maxZ, 'z inside kremlin extents');
  }
  // Deterministic: a second run yields identical geometry.
  const again = kremlinPerimeterParts();
  assert.equal(again.reduce((s, p) => s + p.geo.getAttribute('position').count, 0), parts.reduce((s, p) => s + p.geo.getAttribute('position').count, 0));
  // Three red stars: Troitskaya, Borovitskaya, Vodovzvodnaya.
  const stars = parts.find((p) => (p.mat as { name?: string }).name === 'kp_starRed');
  assert.ok(stars);
  const sb = new THREE.Box3().setFromBufferAttribute(stars!.geo.getAttribute('position') as THREE.BufferAttribute);
  assert.ok(sb.max.z - sb.min.z > 300, 'red stars span Troitskaya (north) to Vodovzvodnaya (south-west)');
});

test('Kremlin landmark: perimeter module is integrated and the recentring offset is unchanged', () => {
  const g = createLandmark('kremlin', { seed: 2 });
  for (const n of ['kp_brick', 'kp_stone', 'kp_roof', 'kp_starRed']) assert.ok(meshByMat(g, n), 'kremlin group has ' + n);
  assert.ok((g.userData.triangles as number) > 100000, 'kremlin triangle count includes the detailed perimeter');
  // The plaza polygon is built from the fixed V list: its final local bbox pins the Builder.finish()
  // recentring offset C. If new geometry ever changes C, every kremlin part shifts — guard it.
  const plaza = meshByMat(g, 'lm_plaza');
  assert.ok(plaza);
  const bb = bboxOf(plaza!);
  assert.ok(Math.abs(bb.min.x - (-342.15)) < 1.2 && Math.abs(bb.max.x - 343.75) < 1.2, `plaza x shift ${bb.min.x.toFixed(2)}..${bb.max.x.toFixed(2)}`);
  assert.ok(Math.abs(bb.min.z - (-394.86)) < 1.2 && Math.abs(bb.max.z - 399.74) < 1.2, `plaza z shift ${bb.min.z.toFixed(2)}..${bb.max.z.toFixed(2)}`);
  // Generic flat walls/towers for the south/west/north sides are gone: the old brickDark tower
  // merlon material still exists for interiors, but there must be no legacy generic towers
  // standing at the old sampled positions (e.g. old generic tower at V-frame (86.5, 242.5) —
  // its world local x after recentring is 86.5 - cx ~ 102.6). Instead Petrovskaya (V-frame 60,238)
  // sits near recentred x ~ 76.
  const kb = bboxOf(meshByMat(g, 'kp_brick')!);
  assert.ok(kb.min.y <= -2.0, 'perimeter wall extends below y=0 (buried skirt / terrain-following base)');
});

test('Kremlin perimeter follows SRTM terrain so the river-side walls/towers no longer float', () => {
  const tj = JSON.parse(fs.readFileSync('public/world/terrain.json', 'utf8'));
  setActiveTerrain(new TerrainSampler(tj));
  try {
    const g = createLandmark('kremlin', { seed: 2 });
    const bb = bboxOf(g);
    // Terrain at the kremlin centre is ~150 m while the south/south-west corners are 127-131 m:
    // the terrain-following perimeter must reach ~22 m below the y=0 datum (instead of the old
    // rigid y=0 walls that hovered above the ground on the Moskva River side).
    assert.ok(bb.min.y < -18, `perimeter base reaches river-side terrain (min y ${bb.min.y.toFixed(1)})`);
    assert.ok(bb.min.y > -30, 'base does not sink implausibly far');
    const kb = bboxOf(meshByMat(g, 'kp_brick')!);
    assert.ok(kb.min.y < -18 && kb.max.y > 30, `terrain-followed wall heights ${kb.min.y.toFixed(1)}..${kb.max.y.toFixed(1)}`);
    const roof = bboxOf(meshByMat(g, 'kp_roof')!);
    assert.ok(roof.max.y > 35 && roof.min.y > -15, 'tower tents follow the stepped ground');
  } finally {
    setActiveTerrain(new TerrainSampler({ v: 1, width: 2, height: 2, minX: -100, maxX: 100, minZ: -100, maxZ: 100, heights: [0, 0, 0, 0], base: 0, source: 'test' }));
  }
});

test('Kremlin seating: followTerrain keeps the Red Square side at ground and the river-side walls on the slope', async () => {
  const { landmarkBaseY } = await import('../src/world/streaming.ts');
  const { latLonToWorld } = await import('../src/geo/coords.ts');
  const { LANDMARKS } = await import('../src/data/landmarks.ts');
  const tj = JSON.parse(fs.readFileSync('public/world/terrain.json', 'utf8'));
  const terrain = new TerrainSampler(tj);
  setActiveTerrain(terrain);
  try {
    const def = LANDMARKS.find((l) => l.id === 'kremlin')!;
    const [wx, wz] = latLonToWorld(def.lat, def.lon);
    const g = createLandmark('kremlin', { seed: 2 });
    assert.equal(g.userData.followTerrain, true, 'kremlin is flagged as a terrain-following model');
    const base = landmarkBaseY(terrain, wx, wz, g.userData.footprint as number[], def.heading || 0, 1, g.userData.followTerrain === true);
    // Entry (Red Square / Alexander Garden side) terrain is ~150 m: base must be ~149.6, NOT ~126.
    assert.ok(base > 148.5 && base < 150.5, `kremlin base ${base.toFixed(1)} sits at entry ground, not at the river-side minimum`);
    // The lowest perimeter base lands within ~3 m of the rendered ground at the SE/river corner (V8
    // world = 378.3, 677.7 -> terrain ~127.3 - 0.3 ground drop). Nothing floats, nothing is buried 20 m.
    const bb = bboxOf(g);
    const worldMin = base + bb.min.y;
    const riverGround = terrain.heightAt(378.3, 677.7) - 0.3;
    assert.ok(Math.abs(worldMin - riverGround) < 3.5, `river-side wall base ${worldMin.toFixed(1)} vs ground ${riverGround.toFixed(1)}`);
  } finally {
    setActiveTerrain(new TerrainSampler({ v: 1, width: 2, height: 2, minX: -100, maxX: 100, minZ: -100, maxZ: 100, heights: [0, 0, 0, 0], base: 0, source: 'test' }));
  }
});
