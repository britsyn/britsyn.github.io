import { test } from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from 'three';
import { createLandmark } from '../src/world/landmarks';

function bounds(g: THREE.Group): THREE.Box3 { return new THREE.Box3().setFromObject(g); }

test("Saint Basil's is built at real-world scale (~65 m tall, ~64 x 57 m footprint)", () => {
  const g = createLandmark('saintBasil', { seed: 1 });
  const b = bounds(g);
  const h = b.max.y - b.min.y, w = b.max.x - b.min.x, d = b.max.z - b.min.z;
  assert.ok(h > 62 && h < 68, 'height should match the real ~65 m, got ' + h.toFixed(2));
  assert.ok(w > 56 && w < 70, 'X footprint should match OSM (~64 m), got ' + w.toFixed(2));
  assert.ok(d > 50 && d < 64, 'Z footprint should match OSM (~57 m), got ' + d.toFixed(2));
  assert.ok((g.userData.triangles as number) > 5000, 'expected detailed geometry');
  assert.ok((g.userData.triangles as number) < 80000, 'triangle budget must stay bounded');
});

test("Saint Basil's geometry is deterministic and free of NaN vertices", () => {
  const a = createLandmark('saintBasil', { seed: 1 });
  const b = createLandmark('saintBasil', { seed: 1 });
  assert.equal(a.userData.triangles, b.userData.triangles);
  assert.ok(Math.abs(a.userData.height - b.userData.height) < 1e-6);
  for (const child of a.children) {
    const mesh = child as THREE.Mesh;
    const arr = mesh.geometry.getAttribute('position').array as Float32Array;
    for (let i = 0; i < arr.length; i++) assert.ok(Number.isFinite(arr[i]), 'non-finite vertex');
  }
});
