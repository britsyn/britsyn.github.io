import { test } from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from 'three';
import { createLandmark } from '../src/world/landmarks';

test('Bolshoi Theatre high-fidelity rebuild: scale, detail budget and structure', () => {
  const g = createLandmark('bolshoi', { seed: 6 });
  const tris = g.userData.triangles as number;
  assert.ok(tris > 60000, 'expected detailed Bolshoi geometry, got ' + tris + ' tris');
  assert.ok(tris < 160000, 'triangle budget bounded, got ' + tris);
  const h = g.userData.height as number;
  assert.ok(h > 36 && h < 43, 'pediment + quadriga top ~39-41 m, got ' + h);
  const fp = g.userData.footprint as number[];
  assert.ok(fp[0] > 90 && fp[0] < 108, 'width ~99 m, got ' + fp[0]);
  assert.ok(fp[1] > 68 && fp[1] < 88, 'depth incl. steps/rear portico ~80 m, got ' + fp[1]);
  const box = new THREE.Box3().setFromObject(g);
  assert.ok(Math.abs(box.min.y) < 0.01, 'model grounded at y = 0');
  // 8 white portico columns => material lm_white has substantial geometry.
  const white = g.children.find((c) => (c as THREE.Mesh).material && ((c as THREE.Mesh).material as THREE.Material).name === 'lm_white') as THREE.Mesh | undefined;
  assert.ok(white, 'white stone material present');
  assert.ok(white!.geometry.getAttribute('position').count > 15000, 'columns/cornices/pediment carry high polygon detail');
});

test('Bolshoi Theatre rebuild is deterministic and finite', () => {
  const a = createLandmark('bolshoi', { seed: 6 });
  const b = createLandmark('bolshoi', { seed: 6 });
  assert.equal(a.userData.triangles, b.userData.triangles);
  assert.equal(a.userData.height, b.userData.height);
  for (const c of a.children) {
    const arr = (c as THREE.Mesh).geometry.getAttribute('position').array as Float32Array;
    for (let i = 0; i < arr.length; i += 101) assert.ok(Number.isFinite(arr[i]), 'non-finite vertex in ' + (c as THREE.Mesh).name);
  }
});
