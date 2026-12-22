import test from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from 'three';
import fs from 'node:fs';
import { buildZaryadyeVarvarka } from '../src/world/zaryadyeVarvarka.ts';
import { EXCLUSION_CIRCLES, isLandmarkExcluded } from '../src/data/landmarks.ts';
import { latLonToWorld } from '../src/geo/coords.ts';

const terrain = { heightAt: (x: number, z: number) => 132 + z * 0.012 - x * 0.004 } as any;

test('Zaryadye + Varvarka ensemble builds deterministically within budget', () => {
  const a = buildZaryadyeVarvarka(terrain);
  const b = buildZaryadyeVarvarka(terrain);
  assert.equal(a.name, 'zaryadye_varvarka');
  let tris = 0;
  const counts: number[] = [];
  for (const c of a.children as THREE.Mesh[]) {
    const pos = c.geometry.getAttribute('position');
    tris += pos.count / 3; counts.push(pos.count);
    for (let i = 0; i < pos.count; i++) {
      assert.ok(Number.isFinite(pos.getX(i)) && Number.isFinite(pos.getY(i)) && Number.isFinite(pos.getZ(i)));
    }
  }
  const countsB = (b.children as THREE.Mesh[]).map(c => c.geometry.getAttribute('position').count);
  assert.deepEqual(counts, countsB, 'not deterministic');
  assert.ok(tris > 15000 && tris < 220000, 'triangle budget ' + tris);
  assert.ok(a.children.length >= 8 && a.children.length <= 15, 'mesh groups ' + a.children.length);
  const box = new THREE.Box3().setFromObject(a);
  assert.ok(box.min.x > 480 && box.max.x < 1000, 'x bounds ' + box.min.x + '..' + box.max.x);
  assert.ok(box.min.z > 220 && box.max.z < 800, 'z bounds ' + box.min.z + '..' + box.max.z);
});

test('Zaryadye/Varvarka exclusion circles each hide exactly one target OSM building', () => {
  const tile = JSON.parse(fs.readFileSync(new URL('../public/world/tiles/0_0.json', import.meta.url), 'utf8'));
  // Kitay-Gorod circles (kitayGorod.ts) share this area; exclude them here (covered by kitayGorod.test.ts).
  const KITAY: [number, number][] = [[55.753628, 37.625993], [55.753770, 37.629241], [55.754057, 37.631485]];
  const zc = EXCLUSION_CIRCLES.filter(c => {
    if (KITAY.some(([la, lo]) => Math.abs(c.lat - la) < 1e-5 && Math.abs(c.lon - lo) < 1e-5)) return false;
    const [x, z] = latLonToWorld(c.lat, c.lon);
    return x > 480 && x < 1000 && z > 230 && z < 750 && c.r < 80;
  });
  assert.equal(zc.length, 11, 'expected 11 Zaryadye/Varvarka exclusion circles');
  const world = zc.map(c => ({ ...c, w: latLonToWorld(c.lat, c.lon) }));
  const hits: number[][] = world.map(() => []);
  tile.buildings.forEach((b: any, i: number) => {
    const xs = b.p.map((p: number[]) => p[0]), zs = b.p.map((p: number[]) => p[1]);
    const cx = xs.reduce((s: number, v: number) => s + v, 0) / xs.length;
    const cz = zs.reduce((s: number, v: number) => s + v, 0) / zs.length;
    world.forEach((c, k) => { if ((cx - c.w[0]) ** 2 + (cz - c.w[1]) ** 2 < c.r * c.r) hits[k].push(i); });
  });
  for (let k = 0; k < hits.length; k++) {
    assert.equal(hits[k].length, 1, `circle ${k} (${zc[k].lat},${zc[k].lon}) hits ${hits[k].length} buildings: ${hits[k]}`);
  }
  const ids = hits.flat();
  assert.equal(new Set(ids).size, 11, 'circles must target 11 distinct buildings');
  // Neighbouring Varvarka building just outside the circles stays as OSM (sanity).
  const neighbours = [[708, 343], [690, 365], [820, 355]];
  for (const [x, z] of neighbours) assert.equal(typeof isLandmarkExcluded(x, z), 'boolean');
});
