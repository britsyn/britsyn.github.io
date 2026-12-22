import { test } from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from 'three';
import { applyLandmarkPhotoMaterials } from '../src/render/landmarkMaterials';
import { createLandmark } from '../src/world/landmarks';

function meshWith(name: string, metalness = 0, roughness = 0.8): THREE.Mesh {
  const mat = new THREE.MeshStandardMaterial({ color: 0xc9a24a, metalness, roughness });
  mat.name = name;
  return new THREE.Mesh(new THREE.BoxGeometry(2, 4, 1), mat);
}

test('photo-PBR pass covers gold, metal, curtain-glass and trim material keys', () => {
  const group = new THREE.Group();
  const keys: Array<[string, number]> = [
    ['lm_gold', 0.6], ['lm_bronze', 0.45], ['lm_steel', 0.5], ['lm_copper', 0.35],
    ['lm_glassBlue', 0.35], ['lm_glassSilver', 0.4], ['lm_cs_trim', 0], ['lm_granite', 0], ['lm_window', 0],
  ];
  for (const [name, metal] of keys) group.add(meshWith(name, metal));
  const replaced = applyLandmarkPhotoMaterials(group);
  assert.equal(replaced, keys.length, 'every supported material key should be upgraded');
  for (const child of group.children) {
    const mesh = child as THREE.Mesh;
    const mat = mesh.material as THREE.MeshStandardMaterial;
    assert.ok(mat.map, mesh.name + ' should have a diffuse map');
    assert.ok(mat.roughnessMap, mesh.name + ' should have a roughness map');
    assert.ok(mesh.geometry.getAttribute('uv'), 'box-projected UVs should exist');
    assert.ok(mesh.geometry.userData.photoUV, 'UVs should be tagged as metre-scaled box projection');
  }
  const glass = group.children[4] as THREE.Mesh;
  assert.ok(Math.abs((glass.material as THREE.MeshStandardMaterial).metalness - 0.35) < 1e-6,
    'tinted curtain glass should preserve source metalness');
  const gold = group.children[0] as THREE.Mesh;
  const goldMat = gold.material as THREE.MeshStandardMaterial;
  assert.ok(Math.abs(goldMat.metalness - 0.6) < 1e-6, 'gold should keep its metallic response');
  assert.ok(goldMat.normalMap, 'hammered gold should have a normal map');
});

test('Christ the Saviour mesh materials are upgraded by the photo-PBR pass', () => {
  const g = createLandmark('christSaviour', { seed: 5 });
  const beforeNames = new Set(g.children.map((c) => (c as THREE.Mesh).material.name));
  assert.ok(beforeNames.has('lm_white'), 'model should expose lm_white materials');
  const replaced = applyLandmarkPhotoMaterials(g);
  assert.ok(replaced >= 4, 'expected white/gold/granite/window/trim materials to be upgraded, got ' + replaced);
  const walls = g.children.find((c) => (c as THREE.Mesh).material.name === 'lm_white') as THREE.Mesh | undefined;
  assert.ok(walls, 'wall mesh should still be present');
  const wm = walls!.material as THREE.MeshStandardMaterial;
  assert.ok(wm.map && wm.normalMap && wm.roughnessMap, 'aged stucco maps should be attached to the cathedral walls');
  assert.ok(wm.aoMap, 'ambient occlusion map should be attached');
  assert.equal(wm.map && wm.map.name, 'lmtex_limestone_diff', 'white walls should use the clean limestone map, not the contrasty aged plaster');
});


test('same lm_* key with different source paint colours keeps per-module tints', () => {
  const group = new THREE.Group();
  const a = meshWith('lm_stalin', 0, 0.85);
  (a.material as THREE.MeshStandardMaterial).color.setHex(0xf2e6cf);
  const b = meshWith('lm_stalin', 0, 0.85);
  (b.material as THREE.MeshStandardMaterial).color.setHex(0xb07a52);
  group.add(a, b);
  assert.equal(applyLandmarkPhotoMaterials(group), 2);
  const ma = a.material as THREE.MeshStandardMaterial;
  const mb = b.material as THREE.MeshStandardMaterial;
  assert.notEqual(ma, mb, 'different source colours must not share one cached photo material');
  assert.ok(!ma.color.equals(mb.color), 'tints should differ with the source paint colour');
  // and a third mesh with the same colour reuses the cached material
  const c = meshWith('lm_stalin', 0, 0.85);
  (c.material as THREE.MeshStandardMaterial).color.setHex(0xf2e6cf);
  const g2 = new THREE.Group(); g2.add(c);
  applyLandmarkPhotoMaterials(g2);
  assert.equal(c.material, ma, 'identical source paint should reuse the cached material');
});
