import test from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from 'three';
import { createRedSquareGum } from '../src/world/redSquareGum.ts';
import { createLandmark } from '../src/world/landmarks.ts';
import { LANDMARKS, isLandmarkExcluded } from '../src/data/landmarks.ts';
import { latLonToWorld } from '../src/geo/coords.ts';

function positions(g: import('three').Group): Float32Array[] {
  const out: Float32Array[] = [];
  g.traverse((o) => {
    const m = o as import('three').Mesh;
    if (m.isMesh) out.push(m.geometry.getAttribute('position').array as Float32Array);
  });
  return out;
}

test('GUM model is deterministic, finite, grounded and within budget', () => {
  const a = createRedSquareGum({ seed: 3 });
  const b = createLandmark('gum', { seed: 3 });
  const pa = positions(a), pb = positions(b);
  assert.ok(pa.length >= 12, 'expected multiple material groups, got ' + pa.length);
  assert.equal(pa.length, pb.length);
  for (let i = 0; i < pa.length; i++) {
    assert.deepEqual(pa[i], pb[i], 'geometry must be deterministic');
    for (let k = 0; k < pa[i].length; k++) assert.ok(Number.isFinite(pa[i][k]), 'non-finite vertex');
  }
  assert.equal(a.userData.kind, 'gum');
  assert.ok(a.userData.height > 26 && a.userData.height < 32, 'height ' + a.userData.height);
  assert.ok(a.userData.triangles > 15000 && a.userData.triangles < 75000, 'triangles ' + a.userData.triangles);
  const fp = a.userData.footprint as number[];
  assert.ok(fp[0] > 225 && fp[0] < 245, 'width ' + fp[0]);
  assert.ok(fp[1] > 38 && fp[1] < 52, 'depth ' + fp[1]);
  // Grounded at y = 0 and centred on X/Z.
  const box = new THREE.Box3().setFromObject(a);
  assert.ok(Math.abs(box.min.y) < 0.05, 'min y ' + box.min.y);
  assert.ok(Math.abs((box.min.x + box.max.x) / 2) < 0.6, 'x centre');
  assert.ok(Math.abs((box.min.z + box.max.z) / 2) < 0.6, 'z centre');
});

test('GUM landmark is georeferenced to the OSM footprint with its facade on Red Square', () => {
  const gum = LANDMARKS.find((l) => l.kind === 'gum');
  assert.ok(gum, 'gum entry present');
  const [x, z] = latLonToWorld(gum!.lat, gum!.lon);
  assert.ok(Math.hypot(x - 237, z - 143) < 3, 'centroid ' + x.toFixed(1) + ',' + z.toFixed(1));
  // facade normal (+Z rotated by heading) must point west-southwest into the square
  const fx = Math.sin(gum!.heading), fz = Math.cos(gum!.heading);
  assert.ok(fx < -0.6 && fz > 0.6, 'facade normal (' + fx.toFixed(2) + ',' + fz.toFixed(2) + ')');
  assert.ok(isLandmarkExcluded(237, 143), 'OSM GUM footprint must stay excluded by its box');
});

test('V4 GUM detail layers: awnings, shop signs, lit vitrines, rustication, tent risalits, banners', () => {
  const g = createRedSquareGum({ seed: 3 });
  const names = new Set(g.children.map((c) => c.name));
  for (const key of [
    'gum_awning', 'gum_signs', 'gum_vitrine', 'gum_rustic', 'gum_tent', 'gum_banner',
    'gum_blossom', 'gum_glassDark', 'gum_glassSun', 'gum_glassWarm', 'gum_glassCool',
  ]) {
    assert.ok(names.has('gum:' + key), 'missing detail layer ' + key);
  }
  assert.ok(g.userData.triangles <= 75000, 'triangles within 75k budget: ' + g.userData.triangles);
  assert.ok(g.userData.triangles >= 60000, 'detail pass kept substantive geometry: ' + g.userData.triangles);
  // all new layer geometries are finite, indexed-free and carry UVs so the browser can texture them
  for (const child of g.children) {
    const geo = (child as import('three').Mesh).geometry as import('three').BufferGeometry;
    assert.ok(geo.getAttribute('uv'), child.name + ' missing uv');
    const pos = geo.getAttribute('position');
    for (let k = 0; k < pos.count; k++) assert.ok(Number.isFinite(pos.getX(k)) && Number.isFinite(pos.getY(k)) && Number.isFinite(pos.getZ(k)));
  }
});
