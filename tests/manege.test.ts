import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { createManege } from '../src/world/moscowManege.ts';
import { createLandmark } from '../src/world/landmarks.ts';
import { LANDMARKS, isLandmarkExcluded } from '../src/data/landmarks.ts';
import { latLonToWorld } from '../src/geo/coords.ts';

test('Moscow Manege model is deterministic, finite, grounded and detailed', () => {
  const a = createManege({ seed: 51 });
  const b = createLandmark('manege', { seed: 51 });
  const pa: Float32Array[] = [], pb: Float32Array[] = [];
  a.traverse((o) => { const m = o as import('three').Mesh; if (m.isMesh) pa.push(m.geometry.getAttribute('position').array as Float32Array); });
  b.traverse((o) => { const m = o as import('three').Mesh; if (m.isMesh) pb.push(m.geometry.getAttribute('position').array as Float32Array); });
  assert.equal(pa.length, pb.length);
  assert.ok(pa.length >= 8, 'expected several material groups, got ' + pa.length);
  for (let i = 0; i < pa.length; i++) {
    assert.deepEqual(pa[i], pb[i], 'deterministic');
    for (let k = 0; k < pa[i].length; k++) assert.ok(Number.isFinite(pa[i][k]), 'non-finite vertex');
  }
  const fp = a.userData.footprint as number[];
  assert.ok(fp[0] > 170 && fp[0] < 185, 'length ' + fp[0]);
  assert.ok(fp[1] > 50 && fp[1] < 70, 'depth ' + fp[1]);
  assert.ok(a.userData.height > 20 && a.userData.height < 28, 'height ' + a.userData.height);
  assert.ok(a.userData.triangles > 12000 && a.userData.triangles < 70000, 'tris ' + a.userData.triangles);
  // lm_* materials opt into the CC0 photo-PBR pass.
  const names = a.children.map((c) => (c as import('three').Mesh).material as import('three').Material).map((m) => m.name);
  for (const need of ['lm_ochre', 'lm_white', 'lm_granite', 'lm_window']) assert.ok(names.includes(need), 'missing ' + need);
});

test('Manege entry sits on the OSM footprint and its exclusion box replaces only building 217', () => {
  const m = LANDMARKS.find((l) => l.id === 'manege');
  assert.ok(m, 'manege entry');
  const [x, z] = latLonToWorld(m!.lat, m!.lon);
  assert.ok(Math.hypot(x + 311.25, z - 259.725) < 3, `origin ${x.toFixed(1)},${z.toFixed(1)}`);
  const tile = JSON.parse(fs.readFileSync('public/world/tiles/-1_0.json', 'utf8'));
  const ox = -1024, oz = 0;
  const hits: number[] = [];
  tile.buildings.forEach((b: { p: [number, number][] }, i: number) => {
    const cx = b.p.reduce((s, p) => s + p[0], 0) / b.p.length + ox;
    const cz = b.p.reduce((s, p) => s + p[1], 0) / b.p.length + oz;
    if (isLandmarkExcluded(cx, cz)) hits.push(i);
  });
  assert.ok(hits.includes(217), 'OSM Манеж #217 must be excluded');
  assert.ok(!hits.includes(218), 'Kutafya tower (#218) must stay');
  assert.ok(!hits.includes(18), 'neighbouring building #18 must stay');
});
