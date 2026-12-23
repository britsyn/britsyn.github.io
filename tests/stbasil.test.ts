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

test("Saint Basil's: red-brick tent, glazed dome patterns and kokoshnik sun rosettes", () => {
  const g = createLandmark('saintBasil', { seed: 1 });
  const byName = new Map<string, THREE.Mesh>();
  for (const c of g.children) byName.set(((c as THREE.Mesh).material as THREE.Material).name, c as THREE.Mesh);
  const topOf = (name: string): number => {
    const m = byName.get(name); assert.ok(m, 'missing material ' + name);
    m.geometry.computeBoundingBox();
    return m.geometry.boundingBox!.max.y;
  };
  // The tall central tent is red brick (as in the photo), not the old green glaze:
  // green glazed surfaces stay on the domes below ~35 m, brick reaches the tent top > 45 m.
  assert.ok(topOf('lm_brickLight') > 45, 'brick tent reaches the tent top, got ' + topOf('lm_brickLight').toFixed(1));
  assert.ok(Math.max(topOf('lm_sbGreen'), topOf('lm_sbGreenLight')) < 36, 'green glazes stay on domes below the tent');
  // Sun rosettes (CircleGeometry medallions) decorate the kokoshnik tiers and the tent facets.
  assert.ok(byName.has('lm_sbRosette'), 'sun rosette medallions present');
  assert.ok(byName.get('lm_sbRosette')!.geometry.getAttribute('position').count / 3 > 800, 'rosettes on tiers + tent facets');
  // Teal glazed kokoshnik inserts from the two-tier gable rings.
  assert.ok(byName.has('lm_sbTeal'), 'teal kokoshnik inserts present');
});
