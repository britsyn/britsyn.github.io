import { test } from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from 'three';
import { createLandmark } from '../src/world/landmarks';

function maxY(g: THREE.Group, matName: string): number {
  let best = -Infinity;
  for (const c of g.children) {
    const m = c as THREE.Mesh;
    if (!m.isMesh || (m.material as THREE.Material).name !== matName) continue;
    const arr = m.geometry.getAttribute('position');
    for (let i = 0; i < arr.count; i++) { const y = arr.getY(i); if (y > best) best = y; }
  }
  return best;
}

test("Kremlin interior cathedral ensemble is detailed, scaled and finite", () => {
  const g = createLandmark('kremlin', { seed: 2 });
  const tris = g.userData.triangles as number;
  assert.ok(tris > 100000, 'Kremlin should include the detailed Cathedral Square geometry, got ' + tris + ' tris');
  assert.ok(tris < 280000, 'Kremlin triangle budget stays bounded, got ' + tris);
  const h = g.userData.height as number;
  assert.ok(h > 80 && h < 86, 'Ivan the Great Bell Tower cross should reach ~82 m, got ' + h);
  const box = new THREE.Box3().setFromObject(g);
  assert.ok(box.min.x < -300 && box.max.x > 300 && box.min.z < -350 && box.max.z > 350, 'Kremlin wall footprint preserved');
  // Gold onion of the bell tower and cathedral domes sit high above the 18 m walls.
  assert.ok(maxY(g, 'lm_gold') > 72, 'bell-tower gold onion should top ~77 m, got ' + maxY(g, 'lm_gold'));
  assert.ok(maxY(g, 'lm_goldLight') > 78, 'bell-tower cross should top ~82 m, got ' + maxY(g, 'lm_goldLight'));
  assert.ok(maxY(g, 'lm_white') > 65, 'white-stone bell tower shaft should reach ~71 m');
  // No NaN vertices.
  for (const c of g.children) {
    const arr = (c as THREE.Mesh).geometry.getAttribute('position').array as Float32Array;
    for (let i = 0; i < arr.length; i += 97) assert.ok(Number.isFinite(arr[i]), 'non-finite vertex in ' + (c as THREE.Mesh).name);
  }
});

test('Kremlin cathedral ensemble is deterministic', () => {
  const a = createLandmark('kremlin', { seed: 2 });
  const b = createLandmark('kremlin', { seed: 2 });
  assert.equal(a.userData.triangles, b.userData.triangles);
  assert.equal(a.userData.height, b.userData.height);
});
