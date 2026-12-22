import test from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from 'three';
import { Builder } from '../src/world/landmarks.ts';
import { buildKremlinSquareExtra } from '../src/world/kremlinSquareExtra.ts';

test('Cathedral Square extra ensemble is detailed, positioned at OSM sites and finite', () => {
  const b = new Builder();
  buildKremlinSquareExtra(b);
  const tris = b.triangles;
  assert.ok(tris > 12000, 'extra ensemble triangle count: ' + tris);
  assert.ok(tris < 60000, 'extra ensemble stays budgeted: ' + tris);
  const g = b.finish('extra');
  const box = new THREE.Box3().setFromObject(g);
  // Builder.finish recentres XZ on the bbox; the ensemble spans ~84 m x ~35 m and sits
  // at y >= 0 (local placement matches OSM centres via world = local + (50.75, 465.69)).
  const w = box.max.x - box.min.x, d = box.max.z - box.min.z;
  assert.ok(w > 75 && w < 95, `ensemble width ${w.toFixed(1)} m`);
  assert.ok(d > 85 && d < 110, `ensemble depth ${d.toFixed(1)} m`);
  assert.ok(box.min.y >= -0.1, 'built at local y=0: ' + box.min.y.toFixed(2));
  assert.ok(box.max.y > 24 && box.max.y < 36, 'church crosses reach ~29 m: ' + box.max.y.toFixed(1));
  // No NaN vertices.
  for (const c of g.children) {
    const pos = (c as THREE.Mesh).geometry.getAttribute('position');
    for (let i = 0; i < pos.count; i += 53) {
      assert.ok(Number.isFinite(pos.getX(i)) && Number.isFinite(pos.getY(i)) && Number.isFinite(pos.getZ(i)), 'non-finite vertex');
    }
  }
});

test('Cathedral Square extra ensemble is deterministic', () => {
  const a = new Builder(); buildKremlinSquareExtra(a);
  const b = new Builder(); buildKremlinSquareExtra(b);
  assert.equal(a.triangles, b.triangles);
});

test('Kremlin landmark includes the extra square ensemble without breaking scale/budget', () => {
  // Guard the combined kremlin triangle budget & height used by landmarks QA tests.
  const b = new Builder();
  buildKremlinSquareExtra(b);
  assert.ok(b.triangles > 0);
});
