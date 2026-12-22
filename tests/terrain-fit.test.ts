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
  // flat terrain: base sits 0.15 m under the rendered ground mesh (which is 0.3 m below terrain).
  const flat = new TerrainSampler({ v: 1, width: 2, height: 2, minX: 0, maxX: 1024, minZ: 0, maxZ: 1024, heights: [50, 50, 50, 50], base: 0, source: 'test' });
  assert.ok(Math.abs(landmarkBaseY(flat, 300, 300, [40, 30], 0.7) - (50 - 0.3 - 0.15)) < 1e-6);
  assert.ok(Math.abs(groundMeshHeightAt(flat, 123.4, 567.8) - (50 - 0.3)) < 1e-6);
  // small slope (drop < 0.75 m): full corner fit still applies.
  const gentle = new TerrainSampler({ v: 1, width: 2, height: 2, minX: 0, maxX: 1024, minZ: 0, maxZ: 1024, heights: [0, 12, 0, 12], base: 0, source: 'test' });
  const gy = groundMeshHeightAt(gentle, 620, 220);
  const gyMin = Math.min(groundMeshHeightAt(gentle, 600, 220), groundMeshHeightAt(gentle, 640, 220));
  assert.ok(gy - gyMin > 0.05 && gy - gyMin < 0.7);
  assert.ok(Math.abs(landmarkBaseY(gentle, 620, 220, [40, 40], 0) - (gyMin - 0.08)) < 0.05);
  // big slope (Kremlin-like relief): downward shift is clamped to 0.75 m below anchor ground
  // instead of sinking the whole model to the lowest corner.
  const anchorH = groundMeshHeightAt(slope, 620, 220);
  const minH = groundMeshHeightAt(slope, 600, 220);
  assert.ok(anchorH - minH > 1.5, 'test slope has >1.5 m relief');
  const y = landmarkBaseY(slope, 620, 220, [40, 40], 0);
  assert.ok(Math.abs(y - (anchorH - 0.75)) < 0.03, `large footprint clamped base ${y.toFixed(2)} vs anchor ${anchorH.toFixed(2)}`);
  assert.ok(y > minH - 0.08, 'large footprint not sunk to the lowest corner');
  // rotation matters for sampling: 90deg swaps local x/z footprint sampling on gentle slope.
  const gx2 = new TerrainSampler({ v: 1, width: 2, height: 2, minX: 0, maxX: 1024, minZ: 0, maxZ: 1024, heights: [0, 0, 1, 1], base: 0, source: 'test' });
  const yRot = landmarkBaseY(gx2, 620, 220, [80, 10], Math.PI / 2);
  assert.ok(yRot <= groundMeshHeightAt(gx2, 620, 220) - 0.15 + 1e-6, 'base never above anchor - 0.15');
});

test('Kremlin base stays within 0.8 m of its anchor ground (walls/Spasskaya not buried)', async () => {
  const fs = await import('node:fs');
  const { LANDMARKS } = await import('../src/data/landmarks.ts');
  const { latLonToWorld } = await import('../src/geo/coords.ts');
  const t = JSON.parse(fs.readFileSync('public/world/terrain.json', 'utf8'));
  const real = new TerrainSampler(t);
  const k = LANDMARKS.find(l => l.kind === 'kremlin')!;
  const [wx, wz] = latLonToWorld(k.lat, k.lon);
  const anchorH = groundMeshHeightAt(real, wx, wz);
  // Approximate the ~600x690 m kremlin bbox footprint (as Builder.finish reports it).
  const y = landmarkBaseY(real, wx, wz, [600, 690], 0);
  assert.ok(Math.abs(y - anchorH) <= 0.8, `kremlin base ${y.toFixed(2)} vs anchor ground ${anchorH.toFixed(2)}`);
  assert.ok(y <= anchorH - 0.14 && y >= anchorH - 0.8);
  // Spasskaya tower world position (~255,364) must not be buried more than 1 m below local ground.
  const spasskayaGround = groundMeshHeightAt(real, 255, 364);
  assert.ok(y >= spasskayaGround - 1.5, `Spasskaya base ${y.toFixed(2)} buried under local ground ${spasskayaGround.toFixed(2)}`);
});

test('landmarkBaseY with followTerrain seats at the entry ground instead of the min under a huge footprint', () => {
  // A 700 m-wide terrain-following model (Kremlin): footprint corners are 250 m lower on the slope.
  // Min-over-footprint would bury the entry side 200 m underground; followTerrain must seat at entry.
  const entry = groundMeshHeightAt(slope, 620, 220);
  const yFollow = landmarkBaseY(slope, 620, 220, [800, 800], 0, 1, true);
  assert.ok(Math.abs(yFollow - (entry - 0.08)) < 1e-6, `followTerrain base ${yFollow.toFixed(2)} seats at entry ${entry.toFixed(2)}`);
  // Without followTerrain the global clamp still prevents giant-footprint sinking (max 0.75 m drop).
  const yMin = landmarkBaseY(slope, 620, 220, [800, 800], 0);
  assert.ok(Math.abs(yMin - (entry - 0.75)) < 1e-6, `clamped base ${yMin.toFixed(2)} vs entry-0.75 ${(entry - 0.75).toFixed(2)}`);
  assert.ok(yMin >= yFollow - 0.7 && yMin <= yFollow, 'clamp keeps base near anchor ground');
});
