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
  const box = new THREE.Box3().setFromObject(g);
  const h = box.max.y; // architectural top above the Kremlin anchor datum (terraced podiums extend below y=0)
  assert.ok(h > 80 && h < 92, 'Ivan the Great Bell Tower cross should reach ~82-90 m, got ' + h.toFixed(2));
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

test('Cathedral Square ensemble is terrain-fitted on the rendered 64 m ground mesh', async () => {
  const fs = await import('node:fs');
  const { TerrainSampler, groundMeshHeight } = await import('../src/world/terrain');
  const { latLonToWorld } = await import('../src/geo/coords');
  const { LANDMARKS } = await import('../src/data/landmarks');
  const { CATHEDRAL_PLACEMENTS, KREMLIN_V_OFFSET } = await import('../src/world/kremlinCathedrals');
  const terrain = new TerrainSampler(JSON.parse(fs.readFileSync('public/world/terrain.json', 'utf8')));
  const kr = LANDMARKS.find((l) => l.kind === 'kremlin')!;
  const [ax, az] = latLonToWorld(kr.lat, kr.lon);
  const baseY = groundMeshHeight(terrain, ax, az) - 0.08; // kremlin followTerrain seating
  for (const p of CATHEDRAL_PLACEMENTS) {
    const c = Math.cos(p.yaw), s = Math.sin(p.yaw);
    const vals: number[] = [];
    for (let ix = -2; ix <= 2; ix++) for (let iz = -2; iz <= 2; iz++) {
      const lx = (ix / 2) * p.footprint[0] / 2, lz = (iz / 2) * p.footprint[1] / 2;
      const wx = p.x + lx * c + lz * s + KREMLIN_V_OFFSET.x;
      const wz = p.z - lx * s + lz * c + KREMLIN_V_OFFSET.z;
      vals.push(groundMeshHeight(terrain, wx, wz) - baseY);
    }
    const mn = Math.min(...vals), mx = Math.max(...vals);
    assert.ok(p.y >= mx - 0.1, p.id + ': base must not be buried at any footprint sample (y ' + p.y + ', max ground ' + mx.toFixed(2) + ')');
    assert.ok(p.y - mx <= 1.0, p.id + ': base sits close to the highest ground (delta ' + (p.y - mx).toFixed(2) + ')');
    assert.ok(p.skirtBottom <= mn - 0.3, p.id + ': podium must extend below the lowest ground (skirt ' + p.skirtBottom + ', min ground ' + mn.toFixed(2) + ')');
  }
});
