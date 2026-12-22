import test from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from 'three';
import { buildRedSquareNecropolis, redSquareNecropolisTrees } from '../src/world/redSquareNecropolis.ts';

const terrain = { heightAt: () => 150 } as any;

test('necropolis spruce row is deterministic and sits on the wall strip', () => {
  const a = redSquareNecropolisTrees();
  const b = redSquareNecropolisTrees();
  assert.deepEqual(a, b);
  assert.equal(a.length, 15);
  // Wall line Senatskaya (141.8,255.5) -> Spasskaya (255.4,363.8); outward normal (tz,-tx).
  const dx = 113.6, dz = 108.3, L = Math.hypot(dx, dz);
  const tx = dx / L, tz = dz / L, nx = tz, nz = -tx;
  for (const t of a) {
    const rx = t.x - 141.8, rz = t.z - 255.5;
    const along = rx * tx + rz * tz;
    const off = rx * nx + rz * nz;
    assert.ok(along > 5 && along < L - 5, 'tree ' + along);
    assert.ok(off > 4 && off < 9, 'tree offset from wall ' + off);
    assert.ok(t.h >= 5.4 && t.h <= 7.9, 'height ' + t.h);
  }
});

test('necropolis spruce group builds merged meshes within triangle budget', () => {
  const g = buildRedSquareNecropolis(terrain);
  assert.equal(g.name, 'red_square_necropolis');
  assert.equal(g.children.length, 3);
  let tris = 0;
  for (const c of g.children) {
    const pos = (c as THREE.Mesh).geometry.getAttribute('position');
    tris += pos.count / 3;
    for (let i = 0; i < pos.count; i++) assert.ok(Number.isFinite(pos.getX(i)) && Number.isFinite(pos.getY(i)));
  }
  assert.ok(tris > 500 && tris < 5000, 'tris ' + tris);
  const box = new THREE.Box3().setFromObject(g);
  assert.ok(box.min.y >= 149 && box.max.y <= 159, 'height range ' + box.min.y + '..' + box.max.y);
});
