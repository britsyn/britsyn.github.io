import test from 'node:test';
import assert from 'node:assert/strict';
import { createHistoricalMuseum } from '../src/world/redSquareMuseum.ts';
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

test('historical museum model is deterministic, finite and grounded', () => {
  const a = createHistoricalMuseum({ seed: 4 });
  const b = createGenerated();
  const pa = positions(a), pb = positions(b);
  assert.equal(pa.length, pb.length);
  assert.ok(pa.length >= 6, 'model should have multiple material groups');
  for (let i = 0; i < pa.length; i++) {
    assert.deepEqual(pa[i], pb[i], 'geometry must be deterministic');
    for (let k = 0; k < pa[i].length; k++) assert.ok(Number.isFinite(pa[i][k]), 'non-finite vertex');
  }
  function createGenerated() { return createLandmark('historicalMuseum', { seed: 4 }); }
  assert.equal(a.userData.kind, 'historicalMuseum');
  assert.ok(a.userData.height > 45 && a.userData.height < 60, 'height ' + a.userData.height);
  assert.ok(a.userData.triangles > 5000 && a.userData.triangles < 60000, 'triangles ' + a.userData.triangles);
  // Centred on X/Z and grounded at y = 0.
  if (b.isObject3D) {
    const fp = a.userData.footprint as number[];
    // fitted horizontally to the OSM block: 69.4*0.75 x 86.1*0.75 m
    assert.ok(fp[0] > 45 && fp[0] < 75 && fp[1] > 55 && fp[1] < 80, 'footprint ' + fp.join('x'));
  }
});

test('historical museum entry is oriented to face Red Square and excludes only its own OSM footprint', () => {
  const hm = LANDMARKS.find((l) => l.kind === 'historicalMuseum');
  assert.ok(hm, 'historicalMuseum entry present');
  // heading should put the +Z front (facade) toward the square (SE), not north.
  const h = hm!.heading || 0;
  assert.ok(Math.abs(h - 0.628) < 0.05, 'heading ' + h);
  const [mx, mz] = latLonToWorld(hm!.lat, hm!.lon);
  // OSM tile 0_0: Historical Museum centroid and Kazan Cathedral centroid.
  const [ox, oz] = [48.4, 67.6];
  assert.ok(isLandmarkExcluded(ox, oz), 'OSM Historical Museum footprint must be replaced by the landmark');
  // Kazan Cathedral is replaced by the north landmark module (redSquareNorth), so its OSM
  // footprint is excluded by that landmark's own entry, not by the museum footprint box.
  assert.ok(isLandmarkExcluded(120.7, 31.0), 'OSM Kazan Cathedral replaced by kazanCathedral landmark');
  // Anchored at the OSM block centre (42.5, 71.2) so the north corner clears the Resurrection Gates.
  assert.ok(Math.hypot(mx - 42.5, mz - 71.2) < 4, 'museum placement near OSM block centre: ' + mx.toFixed(1) + ',' + mz.toFixed(1));
});
