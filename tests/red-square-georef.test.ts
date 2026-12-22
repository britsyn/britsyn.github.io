import test from 'node:test';
import assert from 'node:assert/strict';
import { LANDMARKS, EXCLUSION_BOXES, isLandmarkExcluded, isLandmarkExcludedNoCollision, isRedSquarePavingGreen, isRingTouchingKremlinHull, pointInExclusionBox } from '../src/data/landmarks';
import fs from 'node:fs';
import { CollisionWorld } from '../src/gameplay/collision';
import { latLonToWorld } from '../src/geo/coords';

const gum = LANDMARKS.find(l => l.id === 'gum')!;
const hist = LANDMARKS.find(l => l.id === 'history-museum')!;

test('GUM landmark long axis aligns with the OSM footprint (42 deg from +x)', () => {
  // Three.js rotation.y = theta maps local +x to (cos theta, -sin theta) in (x, z).
  const axisAngleDeg = -gum.heading * 180 / Math.PI;
  assert.ok(Math.abs(axisAngleDeg - 42) < 0.6, `GUM axis ${axisAngleDeg.toFixed(2)} deg, expected ~42`);
  // Local +z (detailed shop arcade) maps to (sin theta, cos theta) = SW, facing Red Square.
  const facadeX = Math.sin(gum.heading), facadeZ = Math.cos(gum.heading);
  assert.ok(facadeX < -0.6 && facadeZ > 0.6, `GUM facade normal should point SW, got (${facadeX.toFixed(2)}, ${facadeZ.toFixed(2)})`);
});

test('GUM landmark sits on its OSM footprint (centroid ~237, 143) with facade on the square edge', () => {
  const [x, z] = latLonToWorld(gum.lat, gum.lon);
  assert.ok(Math.hypot(x - 237, z - 143) < 3, `GUM centre (${x.toFixed(1)}, ${z.toFixed(1)})`);
  // SW facade offset from the origin by local +z depth (~20 m): should land near OSM SW line midpoint (222,152).
  const fx = x + 20 * Math.sin(gum.heading), fz = z + 20 * Math.cos(gum.heading);
  assert.ok(Math.hypot(fx - 222, fz - 152.5) < 12, `GUM facade midpoint (${fx.toFixed(1)}, ${fz.toFixed(1)})`);
});

test('Historical Museum front faces Red Square (SE) and sits on its OSM footprint', () => {
  const frontX = Math.sin(hist.heading), frontZ = Math.cos(hist.heading);
  assert.ok(frontX > 0.5 && frontZ > 0.5, `front should face SE, got (${frontX.toFixed(2)}, ${frontZ.toFixed(2)})`);
  const [x, z] = latLonToWorld(hist.lat, hist.lon);
  // Merged with the detailed bike-06 model placement (40,60, heading 0.628) on the OSM footprint.
  assert.ok(x > 35 && x < 70 && z > 50 && z < 85, `history origin (${x.toFixed(1)}, ${z.toFixed(1)})`); // b06 detailed model centre (40,60)
});

test('GUM exclusion box hides the OSM GUM centroid but not neighbouring buildings', () => {
  assert.equal(EXCLUSION_BOXES.length >= 2, true);
  // OSM ГУМ polygon centroid.
  assert.equal(isLandmarkExcluded(237, 143), true);
  // Real neighbouring buildings previously erased by the 155 m circle.
  assert.equal(isLandmarkExcluded(280, 20), false, 'Никольский Пассаж must stay');
  assert.equal(isLandmarkExcluded(358, 13), false, 'Собор Богоявления must stay');
  assert.equal(isLandmarkExcluded(350, 112), false, 'neighbouring building must stay');
  assert.equal(isLandmarkExcluded(313, 66), false, 'neighbouring building must stay');
  // OSM Lenin Mausoleum, Lobnoye Mesto and Historical Museum stay hidden under their boxes.
  assert.equal(isLandmarkExcluded(162, 225), true);
  assert.equal(isLandmarkExcluded(325, 288), true);
  assert.equal(isLandmarkExcluded(48, 68), true);
  // OSM building 196 (Никольская башня, h=70.4): its cleaned-ring centroid (33.13,141.70)
  // lies just outside the Kremlin hull, so the ring-touching test must hide it instead.
  assert.equal(isLandmarkExcluded(33.13, 141.70), false, 'centroid-only check misses it (root cause)');
  const tile196 = JSON.parse(fs.readFileSync('public/world/tiles/0_0.json', 'utf8'));
  const nik = tile196.buildings.find((b: any) => b.n === 'Никольская башня');
  assert.ok(nik, 'building 196 exists in tile 0_0');
  assert.equal(isRingTouchingKremlinHull(nik.p, 0, 0), true, 'hull-touching ring exclusion must catch Nikolskaya');
  // Count changed exclusions: only building 196 newly becomes excluded among tile 0_0 buildings.
  let extra = 0;
  for (const b of tile196.buildings) {
    if (!b.p || b.p.length < 3) continue;
    let cx2 = 0, cz2 = 0; for (const q of b.p) { cx2 += q[0]; cz2 += q[1]; } cx2 /= b.p.length; cz2 /= b.p.length;
    if (!isLandmarkExcluded(cx2, cz2) && isRingTouchingKremlinHull(b.p, 0, 0)) extra++;
  }
  assert.equal(extra, 1, 'exactly building 196 newly becomes excluded (' + extra + ')');
  // Stray 4 m style-5 boxes along the Kremlin wall are excluded.
  assert.equal(isLandmarkExcluded(106, 185), true);
  assert.equal(isLandmarkExcluded(210, 274), true);
  // Neighbouring landmarks replaced by the north module (src/world/redSquareNorth.ts)
  // are now excluded by their own entries, not by the museum box.
  assert.equal(isLandmarkExcluded(121, 31), true, 'OSM Казанский собор replaced by kazanCathedral landmark');
  assert.equal(isLandmarkExcluded(49, 13), true, 'OSM Воскресенские ворота replaced by resurrectionGates landmark');
  assert.equal(isLandmarkExcluded(86, 13), false, 'building at (86,13) must stay');
  // Middle Trading Rows (OSM 231+232) are replaced by the detailed middleRows landmark (bike-02).
  assert.equal(isLandmarkExcluded(415, 276), true);
});

test('excluded OSM placeholders do not leave invisible colliders, while GUM remains solid', () => {
  assert.equal(isLandmarkExcludedNoCollision(162, 225), true, 'mausoleum OSM collider must be skipped');
  assert.equal(isLandmarkExcludedNoCollision(325, 288), true, 'Lobnoye OSM collider must be skipped');
  assert.equal(isLandmarkExcludedNoCollision(106, 185), true, 'stray Kremlin-wall box collider must be skipped');
  assert.equal(isLandmarkExcludedNoCollision(237, 143), false, 'GUM OSM footprint stays solid');
  assert.equal(isLandmarkExcludedNoCollision(48, 68), true, 'Historical Museum OSM footprint is replaced by the detailed model collider');
  const ring = (cx: number, cz: number, s: number) => [[cx - s, cz - s], [cx + s, cz - s], [cx + s, cz + s], [cx - s, cz + s]] as [number, number][];
  const tile = { v: 1, tx: 0, tz: 0, size: 1024, roads: [], water: [], green: [], trees: [],
    buildings: [
      { p: ring(162, 225, 5), h: 10, s: 0 },
      { p: ring(325, 288, 4), h: 3, s: 0 },
      { p: ring(105, 185, 4), h: 4, s: 5 },
      { p: ring(48, 68, 5), h: 12, s: 5 },
    ] } as any;
  const cw = new CollisionWorld(); cw.addTile(tile, 0, 0);
  // Mausoleum and Lobnoye OSM footprints are skipped; their detailed models now own colliders.
  assert.equal(cw.isInsideBuilding(162, 225), true, 'detailed mausoleum collider should block');
  assert.equal(cw.isInsideBuilding(325, 288), true, 'detailed Lobnoye collider should block');
  assert.equal(cw.isInsideBuilding(105, 185), false, 'stray wall box must not block');
  assert.equal(cw.isInsideBuilding(48, 68), true);
});

test('Red Square bogus OSM slab (#198) and green paving polygon (#254) are filtered from tile 0_0', () => {
  assert.equal(isLandmarkExcluded(194.75, 311.25), true, 'bogus slab centre must be excluded');
  assert.equal(isLandmarkExcluded(184.5, 301.1), true, 'bogus slab centroid must be excluded');
  assert.equal(isLandmarkExcludedNoCollision(194.75, 311.25), true, 'bogus slab must not collide');
  // A real building just outside the slab keeps rendering.
  assert.equal(isLandmarkExcluded(350, 112), false);
  const tile = JSON.parse(fs.readFileSync('public/world/tiles/0_0.json', 'utf8'));
  const matched = tile.green.filter((g: any) => isRedSquarePavingGreen(g.o, 0, 0));
  assert.equal(matched.length, 1, 'exactly the Red Square relation polygon is dropped');
  assert.equal(matched[0].o.length, 67);
  assert.equal(tile.green.filter((g: any) => !isRedSquarePavingGreen(g.o, 0, 0)).length, tile.green.length - 1);
});

test('exclusion box check is rotation-correct at the GUM footprint corners', () => {
  const b = EXCLUSION_BOXES[0];
  assert.equal(pointInExclusionBox(b.cx, b.cz, b), true);
  const c = Math.cos(b.ang), s = Math.sin(b.ang);
  assert.equal(pointInExclusionBox(b.cx + (b.halfU - 1) * c, b.cz + (b.halfU - 1) * s, b), true);
  assert.equal(pointInExclusionBox(b.cx + (b.halfU + 5) * c, b.cz + (b.halfU + 5) * s, b), false);
});
