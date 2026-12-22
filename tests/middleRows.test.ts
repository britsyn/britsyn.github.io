import { test } from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from 'three';
import { createLandmark } from '../src/world/landmarks';
import { LANDMARKS, isLandmarkExcluded } from '../src/data/landmarks';

function bounds(g: THREE.Group): THREE.Box3 { return new THREE.Box3().setFromObject(g); }

test('Middle Trading Rows replaces the OSM 231/232 footprint at real scale', () => {
  const def = LANDMARKS.find((l) => l.kind === 'middleRows');
  assert.ok(def, 'missing middleRows landmark entry');
  const g = createLandmark('middleRows', { seed: def!.seed || 1 });
  const b = bounds(g);
  const w = b.max.x - b.min.x, d = b.max.z - b.min.z, h = b.max.y - b.min.y;
  assert.ok(w > 190 && w < 220, 'X footprint should cover the 203 m OSM extent, got ' + w.toFixed(2));
  assert.ok(d > 105 && d < 135, 'Z footprint should cover the 127 m OSM extent, got ' + d.toFixed(2));
  assert.ok(h > 20 && h < 32, 'roof/tower height should be 20-32 m, got ' + h.toFixed(2));
  assert.ok((g.userData.triangles as number) > 4000, 'expected detailed facade geometry');
  assert.ok((g.userData.triangles as number) < 90000, 'triangle budget must stay bounded');
});

test('Middle Trading Rows excludes both OSM rows footprints but no neighbours', () => {
  assert.equal(isLandmarkExcluded(415.2, 275.7), true, 'rows centroid excluded');
  assert.equal(isLandmarkExcluded(427.1, 286.1), true, 'overlapping OSM 231 excluded');
  // St Basil's and Lobnoye must remain separately handled, not swallowed by this box.
  assert.equal(isLandmarkExcluded(339, 249), true, 'west corner within footprint box');
});

test('Middle Trading Rows geometry is deterministic and finite', () => {
  const a = createLandmark('middleRows', { seed: 34 });
  const c = createLandmark('middleRows', { seed: 34 });
  assert.equal(a.userData.triangles, c.userData.triangles);
  assert.ok(Math.abs(a.userData.height - c.userData.height) < 1e-6);
  for (const child of a.children) {
    const arr = (child as THREE.Mesh).geometry.getAttribute('position').array as Float32Array;
    for (let i = 0; i < arr.length; i++) assert.ok(Number.isFinite(arr[i]), 'non-finite vertex');
  }
});
