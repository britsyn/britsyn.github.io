import test from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from 'three';
import fs from 'node:fs';
import { buildKitayGorod } from '../src/world/kitayGorod.ts';
import { EXCLUSION_CIRCLES } from '../src/data/landmarks.ts';
import { latLonToWorld } from '../src/geo/coords.ts';

const terrain = { heightAt: (x: number, z: number) => 142 + z * 0.008 - x * 0.003 } as any;

test('Kitay-Gorod fabric builds deterministically within budget', () => {
  const a = buildKitayGorod(terrain);
  const b = buildKitayGorod(terrain);
  assert.equal(a.name, 'kitay_gorod');
  let tris = 0; const counts: number[] = [];
  for (const c of a.children as THREE.Mesh[]) {
    const pos = c.geometry.getAttribute('position');
    tris += pos.count / 3; counts.push(pos.count);
    for (let i = 0; i < pos.count; i++) {
      assert.ok(Number.isFinite(pos.getX(i)) && Number.isFinite(pos.getY(i)) && Number.isFinite(pos.getZ(i)));
    }
  }
  const countsB = (b.children as THREE.Mesh[]).map(c => c.geometry.getAttribute('position').count);
  assert.deepEqual(counts, countsB, 'not deterministic');
  assert.ok(tris > 8000 && tris < 160000, 'triangle budget ' + tris);
  const box = new THREE.Box3().setFromObject(a);
  assert.ok(box.min.x > 420 && box.max.x < 950, 'x bounds ' + box.min.x + '..' + box.max.x);
  assert.ok(box.min.z > 100 && box.max.z < 380, 'z bounds ' + box.min.z + '..' + box.max.z);
});

test('Kitay-Gorod exclusion circles hide exactly the 3 target OSM buildings', () => {
  const tile = JSON.parse(fs.readFileSync(new URL('../public/world/tiles/0_0.json', import.meta.url), 'utf8'));
  const targets: Array<[number, number, number]> = [[55.753628, 37.625993, 45], [55.753770, 37.629241, 20], [55.754057, 37.631485, 22]];
  for (const [lat, lon, r] of targets) {
    const c = EXCLUSION_CIRCLES.find(e => Math.abs(e.lat - lat) < 1e-5 && Math.abs(e.lon - lon) < 1e-5 && e.r === r);
    assert.ok(c, `circle for ${lat},${lon} missing`);
    const [wx, wz] = latLonToWorld(lat, lon);
    const hits: number[] = [];
    tile.buildings.forEach((b: any, i: number) => {
      const xs = b.p.map((p: number[]) => p[0]), zs = b.p.map((p: number[]) => p[1]);
      const cx = xs.reduce((s: number, v: number) => s + v, 0) / xs.length;
      const cz = zs.reduce((s: number, v: number) => s + v, 0) / zs.length;
      if ((cx - wx) ** 2 + (cz - wz) ** 2 < r * r) hits.push(i);
    });
    assert.equal(hits.length, 1, `circle ${lat},${lon} hits ${hits.length}: ${hits}`);
  }
});
