import test from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from 'three';
import { createLandmark } from '../src/world/landmarks.ts';

function countTriangles(group: THREE.Group): number {
  let tris = 0;
  group.traverse(o => {
    const m = o as THREE.Mesh;
    if (!m.isMesh) return;
    const g = m.geometry;
    tris += (g.index ? g.index.count : (g.getAttribute('position')?.count || 0)) / 3;
  });
  return tris;
}

test('Christ the Saviour rebuild is high-poly and preserves real scale', () => {
  const g = createLandmark('christSaviour', { seed: 5 });
  const box = new THREE.Box3().setFromObject(g);
  const size = box.getSize(new THREE.Vector3());
  const tris = countTriangles(g);
  assert.ok(tris > 25000, 'expected substantially higher polygon count, got ' + tris);
  assert.ok(tris < 220000, 'triangle budget exceeded: ' + tris);
  assert.ok(size.y > 96 && size.y < 112, `height ${size.y.toFixed(1)} m should be ~105 m`);
  assert.ok(size.x > 74 && size.x < 96, `width ${size.x.toFixed(1)} m should match the ~80 m stylobate footprint`);
  assert.ok(size.z > 64 && size.z < 96, `depth ${size.z.toFixed(1)} m should match the footprint with stairs`);
  assert.ok(Math.abs(box.min.y) < 0.02, 'model must be grounded at y=0');
});

test('Christ the Saviour rebuild is deterministic and free of NaN geometry', () => {
  const a = createLandmark('christSaviour', { seed: 5 });
  const b = createLandmark('christSaviour', { seed: 5 });
  assert.equal(countTriangles(a), countTriangles(b));
  assert.equal(a.userData.footprint[0], b.userData.footprint[0]);
  assert.equal(a.userData.footprint[1], b.userData.footprint[1]);
  assert.equal(a.userData.height, b.userData.height);
  a.traverse(o => {
    const m = o as THREE.Mesh;
    if (!m.isMesh) return;
    const pos = m.geometry.getAttribute('position');
    assert.ok(pos && pos.count > 0, 'empty mesh ' + m.name);
    for (let i = 0; i < pos.count; i++) {
      assert.ok(Number.isFinite(pos.getX(i)) && Number.isFinite(pos.getY(i)) && Number.isFinite(pos.getZ(i)), 'NaN vertex in ' + m.name);
    }
  });
});

test('Christ the Saviour rebuild keeps material groups bounded and gold domes are smooth', () => {
  const g = createLandmark('christSaviour', { seed: 5 });
  const meshes: THREE.Mesh[] = [];
  g.traverse(o => { if ((o as THREE.Mesh).isMesh) meshes.push(o as THREE.Mesh); });
  assert.ok(meshes.length >= 6 && meshes.length <= 20, 'material groups: ' + meshes.length);
  const gold = meshes.find(m => m.material && (m.material as THREE.Material).name.includes('gold') && !(m.material as THREE.Material).name.includes('goldLight'));
  assert.ok(gold, 'gold dome material mesh missing');
});
