import test from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from 'three';
import { createLandmark } from '../src/world/landmarks';
import { buildKremlinPalaces } from '../src/world/kremlinPalaces';

interface Sink { add(geo: THREE.BufferGeometry, mat: THREE.Material): void }

function collect(ground: (x: number, z: number) => number): THREE.BufferGeometry[] {
  const geos: THREE.BufferGeometry[] = [];
  const sink: Sink = { add(geo) { geos.push(geo); } };
  buildKremlinPalaces(sink as never, ground);
  return geos;
}

function bounds(geos: THREE.BufferGeometry[]) {
  let minX = Infinity, maxX = -Infinity, minY = Infinity, maxY = -Infinity, minZ = Infinity, maxZ = -Infinity;
  let verts = 0;
  for (const g of geos) {
    const p = g.getAttribute('position');
    assert.ok(p && p.count > 0, 'palace geometry has vertices');
    for (let i = 0; i < p.count; i++) {
      const x = p.getX(i), y = p.getY(i), z = p.getZ(i);
      assert.ok(Number.isFinite(x) && Number.isFinite(y) && Number.isFinite(z), 'finite vertex');
      minX = Math.min(minX, x); maxX = Math.max(maxX, x);
      minY = Math.min(minY, y); maxY = Math.max(maxY, y);
      minZ = Math.min(minZ, z); maxZ = Math.max(maxZ, z);
      verts++;
    }
  }
  return { minX, maxX, minY, maxY, minZ, maxZ, verts };
}

test('kremlin palaces module builds dense, bounded geometry for all three buildings', () => {
  const geos = collect(() => 0);
  assert.ok(geos.length > 300, 'palaces emit many parts, got ' + geos.length);
  const b = bounds(geos);
  assert.ok(b.verts > 85000, 'palace ensemble has a dense vertex budget, got ' + b.verts);
  // Grand Palace x 60..200, Senate/Senate x ~101..181, Arsenal x ~-160..-98.
  assert.ok(b.minX > -170 && b.maxX < 215, `x bounds inside the Kremlin interior, got ${b.minX.toFixed(0)}..${b.maxX.toFixed(0)}`);
  assert.ok(b.minZ > -300 && b.maxZ < 235, `z bounds inside the Kremlin interior, got ${b.minZ.toFixed(0)}..${b.maxZ.toFixed(0)}`);
  assert.ok(b.maxY > 25 && b.maxY < 55, `tallest palace part (Senate spire) below Ivan the Great, got ${b.maxY.toFixed(1)}`);
});

test('palaces terrain-fit: plinth reaches down to the supplied ground datum', () => {
  const flat = bounds(collect(() => 0));
  const low = bounds(collect(() => -12));
  // With terrain 12 m below the anchor, the lowest geometry must drop by ~12 m too.
  assert.ok(flat.minY > -1.5, 'flat ground: plinth only slightly below y=0, got ' + flat.minY.toFixed(2));
  assert.ok(low.minY < -12.0, 'lowered terrain: plinth reaches the local ground, got ' + low.minY.toFixed(2));
  // Topmost geometry follows the ground datum as well (buildings sit on the terrace, not at y=0).
  const shift = low.maxY - flat.maxY;
  assert.ok(shift < -9 && shift > -13, `palace roofs shift with the terrain datum, got ${shift.toFixed(1)} m`);
});

test('kremlin landmark includes the palace ensemble and stays within the triangle budget', () => {
  const g = createLandmark('kremlin', { seed: 2 });
  const tris = g.userData.triangles as number;
  assert.ok(tris > 150000, 'palaces add substantial geometry, got ' + tris);
  assert.ok(tris < 280000, 'kremlin triangle budget stays bounded, got ' + tris);
  const h = g.userData.height as number;
  assert.ok(h > 80 && h < 95, 'Ivan the Great cross still tops the ensemble (terraced podiums may extend below datum), got ' + h);
});
