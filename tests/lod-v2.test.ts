import test from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from 'three';
import {
  LOD_BANDS,
  LOD_BAND_DEFS,
  LOD_BOUNDARIES,
  LOD_HYSTERESIS,
  LOD_LAYERS,
  LOD_POLICIES,
  bandForDistance,
  bandIndexForDistance,
  hiddenLayers,
  lodPolicy,
} from '../src/world/lodConfig.ts';
import {
  LodBandTracker,
  LodSystem,
  applyLodToGroup,
  classifyLodLayer,
  combineLodMeasurements,
  distanceToTileAabb,
  lodBandTableErrors,
  measureLodBand,
  measureLodGroup,
  measureLodGroups,
  nextBandIndexWithHysteresis,
  type LodMeasurement,
  type LodTileRef,
} from '../src/world/lod.ts';

// ---------------------------------------------------------------------------
// Synthetic tile group built with the same mesh-name contract as tileGeometry,
// streetFurniture, streetLabels and landmarks. No DOM / textures needed.
// ---------------------------------------------------------------------------

let material: THREE.MeshBasicMaterial;
function mat(): THREE.MeshBasicMaterial { if (!material) material = new THREE.MeshBasicMaterial(); return material; }

function plainMesh(name: string, triangles: number, parent: THREE.Object3D): THREE.Mesh {
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(triangles * 9), 3));
  const m = new THREE.Mesh(g, mat()); m.name = name; parent.add(m); return m;
}

function instanced(name: string, count: number, parent: THREE.Object3D): THREE.InstancedMesh {
  // Same shape as tileGeometry output: a single un-grouped (index-less) geometry = 12 triangles per instance.
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(12 * 9), 3));
  const m = new THREE.InstancedMesh(g, mat(), count); m.name = name; parent.add(m); return m;
}

function labelGroup(count: number, parent: THREE.Object3D): THREE.Group {
  const g = new THREE.Group(); g.name = 'street_labels_0_0';
  for (let i = 0; i < count; i++) { const s = new THREE.Sprite(new THREE.SpriteMaterial()); s.name = 'street_label_' + i; g.add(s); }
  parent.add(g); return g;
}

interface Fixture { group: THREE.Group; walls: THREE.Mesh; markings: THREE.Mesh; treesLinden: THREE.InstancedMesh; treesBirch: THREE.InstancedMesh; lamps: THREE.InstancedMesh; benches: THREE.InstancedMesh; landmark: THREE.Group; landmarkMesh: THREE.Mesh; labels: THREE.Group; mystery: THREE.Mesh; }

function makeFixture(): Fixture {
  const group = new THREE.Group(); group.name = 'tile_0_0';
  plainMesh('ground', 10, group);
  plainMesh('green', 5, group);
  plainMesh('water', 2, group);
  plainMesh('roads', 20, group);
  const markings = plainMesh('markings', 6, group);
  const walls = plainMesh('walls_0', 30, group);
  plainMesh('walls_1', 10, group);
  plainMesh('roofs', 12, group);
  const mystery = plainMesh('mystery_mesh', 3, group);
  const landmark = new THREE.Group(); landmark.name = 'landmark_test'; landmark.userData.landmarkId = 'test'; group.add(landmark);
  const landmarkMesh = plainMesh('dome_geometry', 8, landmark);
  const treesLinden = instanced('trees_linden', 10, group);
  const treesBirch = instanced('trees_birch', 7, group);
  const furniture = new THREE.Group(); furniture.name = 'street_furniture_0_0'; group.add(furniture);
  const lamps = instanced('street_furniture_lamps', 10, furniture);
  const benches = instanced('street_furniture_benches', 4, furniture);
  const labels = labelGroup(5, group);
  return { group, walls, markings, treesLinden, treesBirch, lamps, benches, landmark, landmarkMesh, labels, mystery };
}

/** measurement minus the band metadata (for before/after equality checks) */
function content(m: LodMeasurement): Omit<LodMeasurement, 'band' | 'geometryLevel'> {
  const { band: _band, geometryLevel: _level, ...rest } = m; return rest;
}

// ---------------------------------------------------------------------------
// 1. Band definitions and boundary classification
// ---------------------------------------------------------------------------

test('P1-04 five distance bands, ordered thresholds and matching hysteresis table', () => {
  assert.equal(LOD_BANDS.length, 5);
  assert.deepEqual([...LOD_BANDS], ['ultra-near', 'near', 'medium', 'far', 'distant']);
  assert.deepEqual([...LOD_BOUNDARIES], [30, 120, 500, 2000]);
  assert.deepEqual([...LOD_HYSTERESIS], [3, 8, 25, 100]);
  assert.deepEqual(lodBandTableErrors(), []);
  for (let i = 0; i < LOD_BAND_DEFS.length; i++) {
    assert.equal(LOD_BAND_DEFS[i].index, i);
    assert.equal(LOD_BAND_DEFS[i].id, LOD_BANDS[i]);
  }
  assert.equal(LOD_BAND_DEFS[0].rangeLabel, '0–30 m');
  assert.equal(LOD_BAND_DEFS[4].rangeLabel, '>2000 m');
  assert.equal(LOD_BAND_DEFS[4].maxDistanceInclusive, Infinity);
});

test('bandForDistance: inclusive upper bounds 30 / 120 / 500 / 2000 and >2000 DISTANT', () => {
  const cases: [number, string][] = [
    [0, 'ultra-near'], [15, 'ultra-near'], [30, 'ultra-near'],
    [30.0001, 'near'], [60, 'near'], [120, 'near'],
    [120.0001, 'medium'], [300, 'medium'], [500, 'medium'],
    [500.0001, 'far'], [1024, 'far'], [2000, 'far'],
    [2000.0001, 'distant'], [5000, 'distant'], [Number.POSITIVE_INFINITY, 'distant'],
  ];
  for (const [d, expected] of cases) {
    assert.equal(bandForDistance(d), expected, 'distance ' + d);
    assert.equal(bandIndexForDistance(d), LOD_BANDS.indexOf(expected as any));
  }
  assert.equal(bandForDistance(-5), 'ultra-near', 'negative distance clamps to nearest band');
  assert.throws(() => bandIndexForDistance(Number.NaN), RangeError);
});

test('distanceToTileAabb is true AABB distance, not tile-centre or ring distance', () => {
  // tile (0,0) spans [0,1024] x [0,1024]
  assert.equal(distanceToTileAabb(512, 512, 0, 0), 0);
  assert.equal(distanceToTileAabb(0, 0, 0, 0), 0, 'on the corner counts as inside');
  assert.equal(distanceToTileAabb(1024, 1024, 0, 0), 0);
  assert.equal(distanceToTileAabb(2048, 500, 0, 0), 1024);
  assert.equal(distanceToTileAabb(1500, 500, 0, 0), 476);
  assert.equal(distanceToTileAabb(-100, -50, 0, 0), Math.hypot(100, 50));
  assert.equal(distanceToTileAabb(1030, 1000, 0, 0), 6);
  assert.equal(distanceToTileAabb(1054, 1000, 0, 0), 30);
  // negative tile index: tile (-1,-1) spans [-1024,0].
  assert.equal(distanceToTileAabb(10, 10, -1, -1), Math.hypot(10, 10));
  // A tile's band therefore depends on where inside the tile the camera is.
  assert.equal(bandForDistance(distanceToTileAabb(512, 512, 0, 0)), 'ultra-near');
  assert.equal(bandForDistance(distanceToTileAabb(1500, 500, 0, 0)), 'medium');
  assert.equal(bandForDistance(distanceToTileAabb(3000, 500, 0, 0)), 'far');
  assert.equal(bandForDistance(distanceToTileAabb(5000, 500, 0, 0)), 'distant');
  assert.equal(distanceToTileAabb(100, 100, 0, 0, 50), Math.hypot(50, 50), 'custom tile size honoured');
  assert.equal(distanceToTileAabb(80, 25, 0, 0, 50), 30, 'custom tile size honoured on one axis');
});

// ---------------------------------------------------------------------------
// 2. Policy table
// ---------------------------------------------------------------------------

test('all five bands carry distinct, monotonically non-increasing policies', () => {
  for (const band of LOD_BANDS) {
    const p = lodPolicy(band);
    assert.equal(p.band, band);
    assert.equal(p.index, LOD_BANDS.indexOf(band));
    assert.equal(p.geometryLevel, p.index);
    for (const layer of LOD_LAYERS) assert.ok(layer in p.layerVisibility || layer in p.instanceRetention);
  }
  // Every adjacent pair differs (five real levels, not four labels for three behaviours).
  const sig = (b: typeof LOD_BANDS[number]) => JSON.stringify({ v: LOD_POLICIES[b].layerVisibility, r: LOD_POLICIES[b].instanceRetention });
  for (let i = 0; i < LOD_BANDS.length - 1; i++) assert.notEqual(sig(LOD_BANDS[i]), sig(LOD_BANDS[i + 1]), LOD_BANDS[i] + ' vs ' + LOD_BANDS[i + 1]);
  // Monotonic: a layer hidden at band i is hidden at i+1; retention never grows.
  for (let i = 0; i < LOD_BANDS.length - 1; i++) {
    const a = LOD_POLICIES[LOD_BANDS[i]], b = LOD_POLICIES[LOD_BANDS[i + 1]];
    for (const layer of Object.keys(a.layerVisibility) as (keyof typeof a.layerVisibility)[]) {
      if (!a.layerVisibility[layer]) assert.equal(b.layerVisibility[layer], false, layer + ' reopened at ' + LOD_BANDS[i + 1]);
    }
    for (const layer of Object.keys(a.instanceRetention) as (keyof typeof a.instanceRetention)[]) {
      assert.ok(b.instanceRetention[layer] <= a.instanceRetention[layer], layer + ' retention grew at ' + LOD_BANDS[i + 1]);
    }
  }
  // Acceptance shape: full geometry near, reduced decorative detail far.
  assert.deepEqual(hiddenLayers('ultra-near'), []);
  assert.deepEqual(hiddenLayers('near'), []);
  assert.deepEqual(hiddenLayers('medium'), ['markings']);
  assert.deepEqual(hiddenLayers('far'), ['markings', 'furniture', 'labels']);
  assert.deepEqual(hiddenLayers('distant'), ['markings', 'trees', 'furniture', 'labels']);
  for (const band of ['ultra-near', 'near', 'medium', 'far', 'distant'] as const) {
    const p = LOD_POLICIES[band];
    for (const layer of ['ground', 'green', 'water', 'roads', 'buildings', 'roofs', 'landmarks', 'other'] as const) {
      assert.equal(p.layerVisibility[layer], true, layer + ' must remain visible at ' + band);
    }
  }
  assert.equal(LOD_POLICIES['ultra-near'].instanceRetention.trees, 1);
  assert.equal(LOD_POLICIES.far.instanceRetention.trees, 0.2);
  assert.equal(LOD_POLICIES.distant.instanceRetention.trees, 0);
});

// ---------------------------------------------------------------------------
// 3. Hysteresis transitions
// ---------------------------------------------------------------------------

test('hysteresis dead-bands prevent flapping at every boundary', () => {
  // boundary 30 +/- 3
  assert.equal(nextBandIndexWithHysteresis(0, 30), 0);
  assert.equal(nextBandIndexWithHysteresis(0, 33), 0, 'not promoted at boundary+h');
  assert.equal(nextBandIndexWithHysteresis(0, 33.001), 1);
  assert.equal(nextBandIndexWithHysteresis(1, 28), 1, 'not demoted inside dead-band');
  assert.equal(nextBandIndexWithHysteresis(1, 26.999), 0);
  // boundary 120 +/- 8
  assert.equal(nextBandIndexWithHysteresis(1, 128), 1);
  assert.equal(nextBandIndexWithHysteresis(1, 128.001), 2);
  assert.equal(nextBandIndexWithHysteresis(2, 112.1), 2);
  assert.equal(nextBandIndexWithHysteresis(2, 111.9), 1);
  // boundary 500 +/- 25
  assert.equal(nextBandIndexWithHysteresis(2, 525), 2);
  assert.equal(nextBandIndexWithHysteresis(2, 525.001), 3);
  assert.equal(nextBandIndexWithHysteresis(3, 475.1), 3);
  assert.equal(nextBandIndexWithHysteresis(3, 474.9), 2);
  // boundary 2000 +/- 100
  assert.equal(nextBandIndexWithHysteresis(3, 2100), 3);
  assert.equal(nextBandIndexWithHysteresis(3, 2100.001), 4);
  assert.equal(nextBandIndexWithHysteresis(4, 1900), 4);
  assert.equal(nextBandIndexWithHysteresis(4, 1899.9), 3);
  // plain same-band reading is always a no-op
  assert.equal(nextBandIndexWithHysteresis(2, 300), 2);
  assert.equal(nextBandIndexWithHysteresis(0, 0), 0);
  // large teleports step through every boundary
  assert.equal(nextBandIndexWithHysteresis(0, 10000), 4);
  assert.equal(nextBandIndexWithHysteresis(4, 0), 0);
  assert.equal(nextBandIndexWithHysteresis(0, 600), 3);
  // invalid input is rejected, not silently coerced
  assert.throws(() => nextBandIndexWithHysteresis(-1, 10), RangeError);
  assert.throws(() => nextBandIndexWithHysteresis(5, 10), RangeError);
  assert.throws(() => nextBandIndexWithHysteresis(1.5, 10), RangeError);
  assert.throws(() => nextBandIndexWithHysteresis(0, Number.NaN), RangeError);
});

test('LodBandTracker: monotone sweeps visit all five bands and oscillating distances never flap', () => {
  const tracker = new LodBandTracker(0);
  const up: number[] = [tracker.bandIndex];
  for (let d = 0; d <= 5000; d += 0.5) up.push(LOD_BANDS.indexOf(tracker.update(d)));
  assert.deepEqual([...new Set(up)], [0, 1, 2, 3, 4]);
  for (let i = 1; i < up.length; i++) assert.ok(up[i] >= up[i - 1], 'band moved nearer while distance increased at index ' + i);
  const down: number[] = [tracker.bandIndex];
  for (let d = 5000; d >= 0; d -= 0.5) down.push(LOD_BANDS.indexOf(tracker.update(d)));
  assert.deepEqual([...new Set(down)], [4, 3, 2, 1, 0]);
  for (let i = 1; i < down.length; i++) assert.ok(down[i] <= down[i - 1], 'band moved farther while distance decreased at index ' + i);

  // Oscillate around the 120 m boundary forever: exactly one promotion, no flap.
  const t2 = new LodBandTracker(119);
  assert.equal(t2.band, 'near');
  const seq: string[] = [];
  for (let i = 0; i < 50; i++) { seq.push(t2.update(121)); seq.push(t2.update(127.5)); seq.push(t2.update(119)); }
  assert.ok(seq.every((b) => b === 'near'), 'dead-band 112..128 must hold near when never crossing it');
  assert.equal(t2.update(128.5), 'medium');
  // after promotion, readings just below 120 (but above 112) must not demote.
  for (const d of [127, 121, 119, 113, 112.1]) assert.equal(t2.update(d), 'medium', 'hysteresis failed at ' + d);
  assert.equal(t2.update(111.9), 'near');

  // Determinism: two trackers given the same sequence always agree.
  const seq2 = [0, 31, 34, 30, 26, 27, 100, 129, 127, 111.8, 300, 526, 470, 2101, 1899, 0, 5000, 1999, 1900, 1899.99];
  const a = new LodBandTracker(); const b = new LodBandTracker();
  const outA = seq2.map((d) => a.update(d)); const outB = seq2.map((d) => b.update(d));
  assert.deepEqual(outA, outB);
  const c = new LodBandTracker(); assert.deepEqual(seq2.map((d) => c.update(d)), outA);
  assert.deepEqual(a.snapshot(), { band: a.band, bandIndex: a.bandIndex });
});

// ---------------------------------------------------------------------------
// 4. Layer classification + apply in place (idempotent, reversible, deterministic)
// ---------------------------------------------------------------------------

test('classifyLodLayer maps the real tile mesh-name contract and defaults unknown to other', () => {
  const f = makeFixture();
  assert.equal(classifyLodLayer(f.group.getObjectByName('ground')!), 'ground');
  assert.equal(classifyLodLayer(f.group.getObjectByName('roads')!), 'roads');
  assert.equal(classifyLodLayer(f.markings), 'markings');
  assert.equal(classifyLodLayer(f.walls), 'buildings');
  assert.equal(classifyLodLayer(f.group.getObjectByName('roofs')!), 'roofs');
  assert.equal(classifyLodLayer(f.treesLinden), 'trees');
  assert.equal(classifyLodLayer(f.lamps), 'furniture', 'instanced furniture child inherits group layer');
  assert.equal(classifyLodLayer(f.labels.children[0]), 'labels', 'label sprite inherits group layer');
  assert.equal(classifyLodLayer(f.landmarkMesh), 'landmarks', 'landmark child inherits from landmark root');
  assert.equal(classifyLodLayer(f.mystery), 'other');
});

test('applyLodToGroup: ULTRA NEAR == baseline; MEDIUM/FAR/DISTANT progressively thin geometry and instances', () => {
  const f = makeFixture();
  const baseline = measureLodGroup(f.group);
  assert.equal(baseline.band, null);
  assert.equal(baseline.visibleMeshes, baseline.meshes);
  assert.equal(baseline.visibleSprites, 5);
  assert.equal(baseline.instances, 31, '10 + 7 trees + 10 lamps + 4 benches');
  assert.equal(baseline.allInstances, 31);
  assert.equal(baseline.drawCalls, baseline.meshes + baseline.sprites);
  const baselineTriangles = baseline.triangles;
  assert.ok(baselineTriangles > 0);

  const ultra = applyLodToGroup(f.group, 'ultra-near');
  assert.equal(ultra.geometryLevel, 0);
  assert.equal(f.group.userData.lod.band, 'ultra-near');
  const mUltra = measureLodGroup(f.group);
  assert.equal(mUltra.band, 'ultra-near');
  assert.deepEqual(content(mUltra), content(baseline), 'ULTRA NEAR must be the unmodified full-detail baseline');

  applyLodToGroup(f.group, 'near');
  let m = measureLodGroup(f.group);
  assert.equal(m.band, 'near'); assert.equal(m.geometryLevel, 1);
  assert.equal(m.layers.trees.instances, Math.ceil(10 * 0.9) + Math.ceil(7 * 0.9), 'NEAR trees 90%');
  assert.equal(m.layers.furniture.instances, Math.ceil(10 * 0.8) + Math.ceil(4 * 0.8), 'NEAR furniture 80%');
  assert.equal(m.visibleSprites, 5, 'NEAR keeps all labels');
  assert.equal(m.layers.markings.visibleObjects, 1, 'NEAR keeps road markings');
  assert.ok(m.triangles < baselineTriangles, 'NEAR thins some instances');

  applyLodToGroup(f.group, 'medium');
  m = measureLodGroup(f.group);
  assert.equal(m.band, 'medium'); assert.equal(m.geometryLevel, 2);
  assert.equal(m.layers.markings.visibleObjects, 0, 'markings hidden at MEDIUM');
  assert.equal(m.layers.markings.triangles, 0);
  assert.equal(m.layers.trees.instances, Math.ceil(10 * 0.55) + Math.ceil(7 * 0.55), 'MEDIUM trees 55%');
  assert.equal(m.layers.furniture.instances, Math.ceil(10 * 0.3) + Math.ceil(4 * 0.3), 'MEDIUM furniture 30%');
  assert.equal(m.visibleSprites, Math.ceil(5 * 0.5), 'MEDIUM labels 50%');
  assert.equal(m.layers.buildings.triangles, 40, 'building geometry untouched: walls_0 (30) + walls_1 (10)');
  assert.equal(m.layers.landmarks.visibleObjects, 1);
  assert.equal(m.layers.other.visibleObjects, 1, 'unknown layer never hidden');
  assert.ok(m.triangles < mUltra.triangles, 'MEDIUM cheaper than ULTRA');

  applyLodToGroup(f.group, 'far');
  m = measureLodGroup(f.group);
  assert.equal(m.band, 'far'); assert.equal(m.geometryLevel, 3);
  assert.equal(m.layers.trees.instances, Math.ceil(10 * 0.2) + Math.ceil(7 * 0.2), 'FAR trees 20%');
  assert.equal(m.layers.furniture.visibleObjects, 0, 'no furniture draw calls at FAR');
  assert.equal(m.layers.furniture.instances, 0);
  assert.equal(m.layers.labels.visibleObjects, 0, 'no label sprites at FAR');
  assert.equal(m.visibleSprites, 0);
  assert.equal(m.layers.buildings.visibleObjects, 2, 'walls stay visible at FAR');
  assert.equal(m.layers.roofs.visibleObjects, 1);
  assert.equal(m.layers.landmarks.visibleObjects, 1);
  assert.equal(m.layers.other.visibleObjects, 1);
  assert.ok(m.triangles < mUltra.triangles);

  applyLodToGroup(f.group, 'distant');
  m = measureLodGroup(f.group);
  assert.equal(m.band, 'distant'); assert.equal(m.geometryLevel, 4);
  assert.equal(m.instances, 0, 'no instanced decoration at DISTANT');
  assert.equal(m.layers.trees.visibleObjects, 0);
  assert.equal(m.visibleSprites, 0);
  assert.equal(m.layers.buildings.visibleObjects, 2, 'skyline keeps building massing');
  assert.equal(m.layers.landmarks.visibleObjects, 1, 'skyline keeps major landmarks');
  assert.deepEqual([m.layers.ground.visibleObjects, m.layers.green.visibleObjects, m.layers.water.visibleObjects, m.layers.roads.visibleObjects], [1, 1, 1, 1]);
  assert.ok(m.triangles < mUltra.triangles);
  assert.equal(m.allTriangles, baseline.allTriangles, 'full capacity is still reported for before/after context');

  // Reversible: ULTRA NEAR after DISTANT restores the exact baseline content.
  applyLodToGroup(f.group, 'ultra-near');
  assert.deepEqual(content(measureLodGroup(f.group)), content(baseline));
  assert.deepEqual([f.markings.visible, f.lamps.count, f.benches.count, f.treesLinden.count, f.treesBirch.count, f.labels.children.every((s) => s.visible)], [true, 10, 4, 10, 7, true]);
});

test('applyLodToGroup is idempotent, order-independent and rejects unknown bands', () => {
  const a = makeFixture(); const b = makeFixture(); const c = makeFixture();
  applyLodToGroup(a.group, 'medium'); const once = JSON.stringify(measureLodGroup(a.group));
  applyLodToGroup(a.group, 'medium'); const twice = JSON.stringify(measureLodGroup(a.group));
  assert.equal(once, twice, 'same band twice must not drift counts/visibility');
  // Applying other bands then medium must land in the same state as a single medium application.
  applyLodToGroup(b.group, 'far'); applyLodToGroup(b.group, 'ultra-near'); applyLodToGroup(b.group, 'medium');
  assert.equal(JSON.stringify(measureLodGroup(b.group)), once);
  applyLodToGroup(c.group, 'distant'); applyLodToGroup(c.group, 'near'); applyLodToGroup(c.group, 'medium');
  assert.equal(JSON.stringify(measureLodGroup(c.group)), once);
  // Requirement 'deterministic': two fresh fixtures + same call give byte-identical measurements.
  const d = makeFixture(); applyLodToGroup(d.group, 'medium');
  assert.equal(JSON.stringify(measureLodGroup(d.group)), once);
  assert.throws(() => applyLodToGroup(a.group, 'bogus' as any), RangeError);
});

test('measurement helpers: triangles, instanced counts, hidden ancestors and combine', () => {
  const root = new THREE.Group();
  plainMesh('ground', 12, root);
  instanced('trees_linden', 4, root);
  const before = measureLodGroup(root);
  assert.equal(before.meshes, 2); assert.equal(before.sprites, 0);
  assert.equal(before.triangles, 12 + 12 * 4, 'box geometry is 12 triangles x 4 instances');
  assert.equal(before.allInstances, 4); assert.equal(before.instances, 4);
  assert.equal(before.drawCalls, 2);
  assert.equal(before.layers.trees.triangles, 48);
  applyLodToGroup(root, 'distant');
  const after = measureLodGroup(root);
  assert.equal(after.triangles, 12); assert.equal(after.instances, 0);
  assert.equal(after.allInstances, 4); assert.equal(after.allTriangles, 60);
  assert.equal(after.drawCalls, 1); assert.equal(after.visibleMeshes, 1);
  assert.equal(after.layers.trees.visibleObjects, 0);
  assert.equal(after.layers.trees.hiddenObjects, 1);
  // Effective visibility: a hidden ancestor hides its entire branch from measurement.
  const branch = new THREE.Group(); branch.name = 'landmark_branch'; branch.visible = false; root.add(branch);
  plainMesh('dome', 5, branch);
  assert.equal(measureLodGroup(root).layers.landmarks.visibleObjects, 0);
  branch.visible = true;
  assert.equal(measureLodGroup(root).layers.landmarks.visibleObjects, 1);
  // combineLodMeasurements sums every numeric field and layer bucket.
  const f1 = makeFixture(); const f2 = makeFixture();
  applyLodToGroup(f1.group, 'far'); applyLodToGroup(f2.group, 'far');
  const m1 = measureLodGroup(f1.group), m2 = measureLodGroup(f2.group);
  const sum = combineLodMeasurements([m1, m2]);
  for (const k of ['meshes', 'sprites', 'visibleMeshes', 'visibleSprites', 'hiddenObjects', 'triangles', 'allTriangles', 'instances', 'allInstances', 'drawCalls'] as const) {
    assert.equal(sum[k], (m1[k] as number) + (m2[k] as number), k);
  }
  assert.equal(sum.band, 'far'); assert.equal(sum.geometryLevel, 3);
  for (const layer of LOD_LAYERS) {
    assert.equal(sum.layers[layer].triangles, m1.layers[layer].triangles + m2.layers[layer].triangles, layer);
    assert.equal(sum.layers[layer].instances, m1.layers[layer].instances + m2.layers[layer].instances, layer);
  }
  // measureLodBand applies the band to all groups and returns the aggregate.
  const g1 = makeFixture(); const g2 = makeFixture();
  const bandTotal = measureLodBand([g1.group, g2.group], 'distant');
  assert.equal(bandTotal.band, 'distant'); assert.equal(bandTotal.instances, 0);
  assert.equal(g1.group.userData.lod.band, 'distant'); assert.equal(g2.group.userData.lod.band, 'distant');
  const all = measureLodGroups([g1.group, g2.group]);
  assert.equal(all.triangles, bandTotal.triangles);
});

// ---------------------------------------------------------------------------
// 5. LodSystem: per-tile hysteresis, apply-on-change, pruning, determinism
// ---------------------------------------------------------------------------

function tileRef(key: string, tx: number, tz: number): LodTileRef { return { key, tx, tz, group: makeFixture().group }; }

test('LodSystem: first sighting applies plain band, repeated/focus jitter inside dead-band does not reapply', () => {
  const a = tileRef('a', 0, 0);
  const sys = new LodSystem();
  let changes = sys.update(100, 100, [a]); // inside tile [0,1024]^2 -> distance 0
  assert.equal(changes.length, 1);
  assert.equal(changes[0].from, null); assert.equal(changes[0].to, 'ultra-near');
  assert.equal(changes[0].distance, 0);
  assert.equal(a.group.userData.lod.band, 'ultra-near');
  assert.equal(sys.bandOf('a'), 'ultra-near');
  assert.equal(sys.size, 1);
  assert.equal(sys.update(100, 100, [a]).length, 0, 'no change when nothing changed');
  // Move 32 m outside the tile: plain band is NEAR but 30+3 promotion threshold is not crossed.
  assert.equal(sys.update(100, -32, [a]).length, 0);
  assert.equal(sys.bandOf('a'), 'ultra-near');
  changes = sys.update(100, -34, [a]);
  assert.equal(changes.length, 1); assert.equal(changes[0].from, 'ultra-near'); assert.equal(changes[0].to, 'near');
  assert.equal(a.group.userData.lod.band, 'near');
  assert.equal(sys.update(100, -28, [a]).length, 0, 'returning inside the 27..33 dead-band must keep NEAR');
  assert.equal(sys.bandOf('a'), 'near');
  changes = sys.update(100, -26.9, [a]);
  assert.equal(changes.length, 1); assert.equal(changes[0].to, 'ultra-near');
  // A big jump applies the farther band in one call and the policy is actually on the group.
  changes = sys.update(100, -5000, [a]); // distance 5000-? tile starts at 0, camera z=-5000 -> 5000
  assert.equal(changes.length, 1); assert.equal(changes[0].to, 'distant');
  assert.equal(a.group.userData.lod.band, 'distant');
  assert.equal(measureLodGroup(a.group).instances, 0);
  const back = sys.update(100, 100, [a]);
  assert.equal(back.length, 1); assert.equal(back[0].to, 'ultra-near');
  assert.equal(measureLodGroup(a.group).instances, 31, 'returning to ULTRA restores thinned instances');
});

test('LodSystem: real AABB distances assign all five bands and prune removed tiles', () => {
  const a = tileRef('0_0', 0, 0), b = tileRef('1_0', 1, 0), c = tileRef('0_1', 0, 1), d = tileRef('1_1', 1, 1);
  const sys = new LodSystem();
  // camera (964, 724) inside tile 0_0: a=0; b AABB starts x=1024 -> 60; c starts z=1024 -> 300; d -> hypot(60,300)=306
  const changes = sys.update(964, 724, [a, b, c, d]);
  assert.equal(changes.length, 4);
  assert.equal(sys.bandOf('0_0'), 'ultra-near');
  assert.equal(sys.bandOf('1_0'), 'near');
  assert.equal(sys.bandOf('0_1'), 'medium');
  assert.equal(sys.bandOf('1_1'), 'medium');
  assert.deepEqual(sys.bandCounts(), { 'ultra-near': 1, near: 1, medium: 2, far: 0, distant: 0 });
  // Add a far tile by moving the camera to a position where distances span every band.
  const all: LodTileRef[] = [a, b, c, d];
  for (let dz = -2; dz <= 2; dz++) for (let dx = -2; dx <= 2; dx++) {
    const key = dx + '_' + dz; if (!all.some((t) => t.key === key)) all.push(tileRef(key, dx, dz));
  }
  sys.update(964, 724, all);
  const counts = sys.bandCounts();
  for (const band of LOD_BANDS) assert.ok(counts[band] > 0, 'expected at least one tile in ' + band + '; got ' + JSON.stringify(counts));
  assert.equal(Object.values(counts).reduce((s, n) => s + n, 0), 25);
  // Every assigned tile's group carries the matching band policy.
  for (const t of all) {
    const band = sys.bandOf(t.key)!; assert.equal(t.group.userData.lod.band, band, t.key);
    assert.equal(measureLodGroup(t.group).band, band, t.key);
  }
  // Removing tiles prunes their state; re-adding starts from a fresh plain classification.
  sys.update(964, 724, [a]);
  assert.equal(sys.size, 1); assert.equal(sys.bandOf('1_0'), undefined);
  const readd = sys.update(964, 724, [a, b]);
  assert.equal(readd.length, 1); assert.equal(readd[0].key, '1_0'); assert.equal(readd[0].from, null);
  sys.clear(); assert.equal(sys.size, 0); assert.deepEqual(sys.bandCounts(), { 'ultra-near': 0, near: 0, medium: 0, far: 0, distant: 0 });
});

test('LodSystem is deterministic: input order does not matter and identical runs match', () => {
  const keys = ['a', 'b', 'c', 'd'];
  const make = () => keys.map((k, i) => tileRef(k, i % 2, Math.floor(i / 2)));
  const run = (order: number[], cameras: [number, number][]) => {
    const tiles = make(); const sys = new LodSystem(); const out: string[] = [];
    for (const [x, z] of cameras) { sys.update(x, z, order.map((i) => tiles[i])); out.push(JSON.stringify(sys.snapshot())); }
    return { out, measures: tiles.map((t) => JSON.stringify(measureLodGroup(t.group))) };
  };
  const cameras: [number, number][] = [[964, 724], [2000, 500], [1500, 1500], [0, 0], [3000, 3000], [964, 724]];
  const r1 = run([0, 1, 2, 3], cameras);
  const r2 = run([3, 1, 0, 2], cameras);
  assert.deepEqual(r1.out, r2.out);
  assert.deepEqual(r1.measures, r2.measures);
  const r3 = run([0, 1, 2, 3], cameras);
  assert.deepEqual(r1.out, r3.out);
  assert.deepEqual(r1.measures, r3.measures);
});

test('LodSystem hysteresis: a one-frame distance jitter across a boundary does not reapply the band', () => {
  const t = tileRef('t', 0, 0); const sys = new LodSystem();
  // Ask for a tile at distance ~300 by shrinking the effective tile size: tile [0,100]^2, camera x=400 -> 300.
  sys.update(400, 50, [t], 100);
  assert.equal(sys.bandOf('t'), 'medium');
  // Jitter from 449 to 400 (dist 349..300) stays MEDIUM; crossing 500 requires >525.
  for (const x of [350, 450, 480, 500, 520]) assert.equal(sys.update(x, 50, [t], 100).length, 0, 'x=' + x);
  assert.equal(sys.bandOf('t'), 'medium');
  assert.equal(sys.update(610, 50, [t], 100).length, 0, 'distance 510 is inside 500..525 dead-band');
  assert.equal(sys.update(640, 50, [t], 100).length, 1, 'distance 540 > 525 -> FAR');
  assert.equal(sys.bandOf('t'), 'far');
  for (const x of [580, 576]) assert.equal(sys.update(x, 50, [t], 100).length, 0, 'x=' + x + ' distance ' + (x - 100) + ' stays FAR');
  assert.equal(sys.bandOf('t'), 'far');
  const back = sys.update(574, 50, [t], 100); // distance 474 < 475 -> MEDIUM
  assert.equal(back.length, 1); assert.equal(back[0].to, 'medium');
});
