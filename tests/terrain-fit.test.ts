import test from 'node:test';
import assert from 'node:assert/strict';
import { TerrainSampler } from '../src/world/terrain.ts';
import { buildingBaseY, groundMeshHeightAt } from '../src/world/tileGeometry.ts';
import { landmarkBaseY } from '../src/world/streaming.ts';

const slope = new TerrainSampler({ v: 1, width: 2, height: 2, minX: 0, maxX: 1024, minZ: 0, maxZ: 1024, heights: [0, 100, 0, 100], base: 0, source: 'test' });

test('OSM building walls extend to the lowest terrain corner so nothing floats on slopes', () => {
  const ring = [[600, 200], [640, 200], [640, 240], [600, 240]];
  const cornerHeights = ring.map(([x, z]) => slope.heightAt(x, z));
  const minCorner = Math.min(...cornerHeights);
  const gY = slope.heightAt(620, 220);
  const bottom = buildingBaseY(slope, 0, 0, ring.map(([x, z]) => [x, z] as [number, number]), gY);
  // Ground mesh sits 0.3 m below terrain; wall bottom must be at or below ground at the lowest corner.
  assert.ok(bottom <= minCorner - 0.75 + 1e-6, `wall bottom ${bottom.toFixed(2)} floats above ground ${(minCorner - 0.3).toFixed(2)}`);
  assert.ok(bottom >= minCorner - 0.85, `wall bottom ${bottom.toFixed(2)} unnecessarily deep (min corner ${minCorner.toFixed(2)})`);
  // The old centroid-based bottom (gY - 0.55) would have floated by >1 m here.
  assert.ok(gY - 0.55 > minCorner - 0.3 + 0.5, 'test slope actually exercises the floating case');
});

test('landmarkBaseY follows the lowest terrain point under the rotated footprint', () => {
  // flat terrain: base sits 0.38 m below sampler height (just under the ground mesh at -0.3).
  const flat = new TerrainSampler({ v: 1, width: 2, height: 2, minX: 0, maxX: 1024, minZ: 0, maxZ: 1024, heights: [50, 50, 50, 50], base: 0, source: 'test' });
  assert.ok(Math.abs(landmarkBaseY(flat, 300, 300, [40, 30], 0.7) - (50 - 0.3 - 0.08)) < 1e-6);
  assert.ok(Math.abs(groundMeshHeightAt(flat, 123.4, 567.8) - (50 - 0.3)) < 1e-6);
  // sloped terrain: footprint [40, 40] centred at x=620 spans x=600..640, lowest corner at x=600.
  const center = slope.heightAt(620, 220);
  const minCorner = slope.heightAt(600, 220);
  const y = landmarkBaseY(slope, 620, 220, [40, 40], 0);
  assert.ok(Math.abs(y - (minCorner - 0.38)) < 0.03, `landmark base ${y.toFixed(2)} vs min corner ${minCorner.toFixed(2)}`);
  assert.ok(y < center - 0.3, 'base lowered under sloped terrain');
  // rotation matters: 90deg swaps local x/z footprint sampling
  const yRot = landmarkBaseY(slope, 620, 220, [80, 10], Math.PI / 2);
  // Rotated 90deg: local x +/-40 maps to world Z, local z +/-5 maps to world X (615..625).
  assert.ok(Math.abs(yRot - (slope.heightAt(615, 220) - 0.38)) < 0.05, `rotated base follows world X span: ${yRot.toFixed(2)} vs ${(slope.heightAt(615, 220) - 0.38).toFixed(2)}`);
});

test('landmarkBaseY with followTerrain seats at the entry ground instead of the min under a huge footprint', () => {
  // A 700 m-wide terrain-following model (Kremlin): footprint corners are 250 m lower on the slope.
  // Min-over-footprint would bury the entry side 200 m underground; followTerrain must seat at entry.
  const entry = groundMeshHeightAt(slope, 620, 220);
  const yFollow = landmarkBaseY(slope, 620, 220, [800, 800], 0, 1, true);
  assert.ok(Math.abs(yFollow - (entry - 0.08)) < 1e-6, `followTerrain base ${yFollow.toFixed(2)} seats at entry ${entry.toFixed(2)}`);
  const yMin = landmarkBaseY(slope, 620, 220, [800, 800], 0);
  assert.ok(yMin < yFollow - 10, 'without followTerrain the min-footprint rule sinks the model on the slope');
});
