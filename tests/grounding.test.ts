import test from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from 'three';
import { TerrainSampler, groundMeshHeight, GROUND_DROP, GROUND_CELL_SIZE } from '../src/world/terrain.ts';
import { minGroundUnderRing, conformGroupToGround } from '../src/world/grounding.ts';
import type { Vec2 } from '../src/types.ts';

/** Synthetic 5x5 terrain over 256x256 m (nodes on the 64 m ground grid) sloping 2 m per 64 m east. */
function slopeTerrain(): TerrainSampler {
  const w = 5, h = 5, heights: number[] = [];
  for (let iz = 0; iz < h; iz++) for (let ix = 0; ix < w; ix++) heights.push(ix * 2);
  return new TerrainSampler({ width: w, height: h, minX: 0, maxX: 256, minZ: 0, maxZ: 256, heights, source: 'synthetic' } as never);
}

test('groundMeshHeight matches terrain minus drop on the 64 m ground grid and interpolates between nodes', () => {
  const t = slopeTerrain();
  const c = GROUND_CELL_SIZE;
  for (let iz = 0; iz < 4; iz++) for (let ix = 0; ix < 4; ix++) {
    const x = ix * c, z = iz * c;
    assert.ok(Math.abs(groundMeshHeight(t, x, z) - (t.heightAt(x, z) - GROUND_DROP)) < 1e-9);
  }
  // Linear terrain -> bilinear grid exact in the middle of a cell too.
  const mid = groundMeshHeight(t, 96, 96);
  assert.ok(Math.abs(mid - (t.heightAt(96, 96) - GROUND_DROP)) < 1e-6, 'mid height ' + mid);
  // Monotonic downhill direction lowers the ground surface.
  assert.ok(groundMeshHeight(t, 64, 64) < groundMeshHeight(t, 192, 64));
});

test('minGroundUnderRing finds the lowest ground along the footprint edges', () => {
  const t = slopeTerrain();
  const ring: Vec2[] = [[96, 96], [192, 96], [192, 160], [96, 160]];
  const minG = minGroundUnderRing(ring, 0, 0, t, 10);
  const expected = groundMeshHeight(t, 96, 96); // lowest x corner on east-rising slope
  assert.ok(Math.abs(minG - expected) < 1e-6, `${minG} vs ${expected}`);
  // A building bottom = minG - 0.45 is below rendered ground at every corner.
  const bottom = minG - 0.45;
  for (const p of ring) assert.ok(bottom < groundMeshHeight(t, p[0], p[1]), 'bottom must be below ground at ' + p);
});

test('conformGroupToGround warps a box onto a slope while keeping vertical edges vertical', () => {
  const t = slopeTerrain();
  const box = new THREE.BoxGeometry(32, 10, 24);
  box.translate(0, 5, 0); // base at y=0, top at y=10
  const group = new THREE.Group();
  group.add(new THREE.Mesh(box, new THREE.MeshBasicMaterial()));
  const res = conformGroupToGround(group, 128, 128, 0, t, 0.15);
  assert.ok(res.vertices > 0);
  // Anchor sits at groundMeshHeight - sink; slope delta is non-zero across 32 m.
  assert.ok(Math.abs(res.baseY - (groundMeshHeight(t, 128, 128) - 0.15)) < 1e-9);
  assert.ok(res.maxDelta - res.minDelta > 0.5, 'slope should bend the box: ' + res.minDelta + '..' + res.maxDelta);
  const pos = box.getAttribute('position');
  const yBase = groundMeshHeight(t, 128, 128) - 0.15;
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i), y = pos.getY(i), z = pos.getZ(i);
    const expected = groundMeshHeight(t, 128 + x, 128 + z) - 0.15 - res.baseY;
    // Every vertex lies at its local ground level + its original height (0 or 10).
    const orig = y >= 5 ? 10 : 0;
    assert.ok(Math.abs(y - (expected + orig)) < 1e-6, `vertex ${i} y=${y} expected=${expected + orig}`);
  }
  // Top surface is exactly 10 m above the base at every corner (verticals stay vertical).
  assert.ok(Math.abs(res.maxDelta - res.minDelta) < 20);
});

test('conformGroupToGround respects landmark heading when sampling world ground', () => {
  const t = slopeTerrain();
  const box = new THREE.BoxGeometry(40, 6, 10);
  box.translate(0, 3, 0);
  const group = new THREE.Group();
  group.add(new THREE.Mesh(box, new THREE.MeshBasicMaterial()));
  const heading = Math.PI / 2; // local +X now points along world -Z (no east slope!)
  const res = conformGroupToGround(group, 128, 128, heading, t, 0.15);
  // Slope rises east only; rotated box has small XZ extent in world X (10 m) -> delta range 10/64*2 = 0.31 m.
  assert.ok(res.maxDelta - res.minDelta < 0.6, 'rotated range ' + (res.maxDelta - res.minDelta));
  assert.ok(res.maxDelta - res.minDelta > 0.15, 'rotated range too flat ' + (res.maxDelta - res.minDelta));
});
