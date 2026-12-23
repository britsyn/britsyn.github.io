import test from 'node:test';
import assert from 'node:assert/strict';
import {
  RED_SQUARE_OUTER, RED_SQUARE_HOLES, pointInRedSquare, triangulateRedSquare,
  generatePavingTextures, generateMacroOverlay, buildRedSquarePaving, getRedSquareBounds,
  inStBasilApron, ST_BASIL_CENTER, buildApronGeometry, inKremlinWallStrip, inGumStrip,
  PAVING_TEX_SIZE, PAVING_TILE_M,
} from '../src/world/redSquare';
import type { TerrainSampler } from '../src/world/terrain';

test('Red Square polygon covers the square and excludes St Basil / Lobnoye island', () => {
  // START_PLACES red-square (55.75373N, 37.62076E) projects to ~(216.5, 230.2).
  assert.equal(pointInRedSquare(216.5, 230.2), true);
  // Points in the middle of the square (along the trodden lane).
  assert.equal(pointInRedSquare(220, 250), true);
  assert.equal(pointInRedSquare(250, 250), true);
  // The Kremlin wall interior (world ~190, 250) is outside the square polygon.
  assert.equal(pointInRedSquare(190, 250), false);
  // St Basil's (world ~368, 370) lies outside the pedestrian polygon.
  assert.equal(pointInRedSquare(368, 370), false);
  // Lobnoye Mesto inner ring is cut out.
  assert.equal(pointInRedSquare(326, 286), false);
  const b = getRedSquareBounds();
  assert.ok(b.minX < 50 && b.maxX > 370 && b.minZ < 70 && b.maxZ > 420);
  assert.equal(RED_SQUARE_OUTER.length, 48);
  assert.equal(RED_SQUARE_HOLES.length, 1);
});

test('Red Square triangulation is non-empty, faces up and matches polygon area', () => {
  const { pts, tris } = triangulateRedSquare();
  assert.ok(pts.length > 100, 'subdivided vertices: ' + pts.length);
  assert.ok(tris.length > 200, 'triangles: ' + tris.length);
  let area = 0, up = 0, down = 0;
  for (const [a, b, c] of tris) {
    const [ax, az] = pts[a], [bx, bz] = pts[b], [cx, cz] = pts[c];
    const crossY = (bz - az) * (cx - ax) - (bx - ax) * (cz - az);
    if (crossY >= 0) up++; else down++;
    area += Math.abs(crossY) / 2;
  }
  // OSM relation 1577673 (square + Vasilievsky Spusk, minus Lobnoye Mesto) measures ~32k m².
  assert.ok(area > 26000 && area < 45000, 'area ' + area.toFixed(0));
  assert.ok(Math.min(up, down) === 0, 'all triangles share winding: up=' + up + ' down=' + down);
});

test('paving textures are deterministic 2048² RGBA maps with relief', () => {
  const t1 = generatePavingTextures();
  for (const tex of [t1.map, t1.normalMap, t1.roughnessMap]) {
    assert.equal(tex.image.width, PAVING_TEX_SIZE);
    assert.equal(tex.image.height, PAVING_TEX_SIZE);
    assert.equal((tex.image.data as Uint8Array).length, PAVING_TEX_SIZE * PAVING_TEX_SIZE * 4);
  }
  assert.ok(PAVING_TEX_SIZE === 2048 && PAVING_TILE_M === 10, '2048px over 10 m = 4.88 mm/px');
  const a = t1.map.image.data as Uint8Array;
  const b = generatePavingTextures().map.image.data as Uint8Array;
  assert.equal(a.length, b.length);
  let same = 0;
  for (let i = 0; i < a.length; i += 257) if (a[i] === b[i]) same++;
  assert.equal(same, Math.ceil(a.length / 257), 'albedo texture is deterministic');
  // Albedo has real variation (granite setts + joints), not a flat colour, and stays
  // in the warm-grey granite family from the reference photos (no black drawn joints).
  let min = 255, max = 0;
  let sumR = 0, sumG = 0, sumB = 0, nearBlack = 0, npx = 0;
  for (let i = 0; i < a.length; i += 4) {
    min = Math.min(min, a[i]); max = Math.max(max, a[i]);
    sumR += a[i]; sumG += a[i + 1]; sumB += a[i + 2]; npx++;
    if (a[i] < 70) nearBlack++;
  }
  assert.ok(max - min > 40, 'albedo contrast ' + (max - min));
  assert.ok(sumR / npx > 110 && sumR / npx < 140, 'albedo mean R ' + (sumR / npx).toFixed(1));
  assert.ok(sumR > sumG && sumG > sumB, 'warm-grey granite hue');
  assert.ok(nearBlack / npx < 0.01, 'no near-black joints: ' + (nearBlack / npx * 100).toFixed(2) + '%');
  // Seamless tile: wrap-edge pixel steps are no larger than ordinary interior steps.
  let seam = 0, inner = 0, seamN = 0, innerN = 0;
  for (let y = 0; y < PAVING_TEX_SIZE; y += 13) {
    seam += Math.abs(a[(y * PAVING_TEX_SIZE) * 4] - a[(y * PAVING_TEX_SIZE + PAVING_TEX_SIZE - 1) * 4]); seamN++;
    for (let x = 100; x < PAVING_TEX_SIZE - 100; x += 37) { inner += Math.abs(a[(y * PAVING_TEX_SIZE + x) * 4] - a[(y * PAVING_TEX_SIZE + x + 1) * 4]); innerN++; }
  }
  assert.ok(seam / seamN < (inner / innerN) * 1.6 + 1, 'albedo wraps without a visible seam');
  // Normal map is mostly +Y (blue > 128) with non-zero slopes.
  const n = t1.normalMap.image.data as Uint8Array;
  let blue = 0, redVar = 0;
  for (let i = 0; i < n.length; i += 4) { if (n[i + 2] > 128) blue++; if (n[i] !== 128) redVar++; }
  assert.ok(blue > n.length / 4 * 0.95, 'normals point up');
  assert.ok(redVar > 1000, 'normal map has tangents');
  // Manual mip chain: full-size levels then box-filtered levels whose contrast is
  // faded toward the tile mean, so distant setts do not alias into a joint grid.
  const mips = t1.map.mipmaps as { data: Uint8Array; width: number }[];
  assert.equal(mips.length, 12);
  assert.equal(mips[0].width, PAVING_TEX_SIZE);
  assert.equal(mips[11].width, 1);
  const sd = (d: Uint8Array): number => {
    let s = 0, s2 = 0, cnt = 0;
    for (let i = 0; i < d.length; i += 16) { s += d[i]; s2 += d[i] * d[i]; cnt++; }
    const m = s / cnt; return Math.sqrt(s2 / cnt - m * m);
  };
  assert.ok(sd(mips[5].data) < sd(mips[0].data) * 0.15, 'far mip contrast faded: ' + sd(mips[5].data).toFixed(1) + ' vs ' + sd(mips[0].data).toFixed(1));
  assert.ok(sd(mips[1].data) > sd(mips[0].data) * 0.45, 'mip 1 keeps sett detail: ' + sd(mips[1].data).toFixed(1));
  assert.ok(sd(mips[2].data) < sd(mips[0].data) * 0.06, 'mip 2 is nearly flat (kills far grid): ' + sd(mips[2].data).toFixed(2));
});

test('macro overlay only darkens inside the square and is transparent outside', () => {
  const ov = generateMacroOverlay();
  assert.equal(ov.width, 1024);
  let opaque = 0, transparent = 0;
  for (let i = 0; i < ov.data.length; i += 4) {
    if (ov.data[i + 3] > 0) opaque++; else transparent++;
  }
  assert.ok(opaque > 1000 && transparent > 1000, `opaque=${opaque} transparent=${transparent}`);
  // Weathering overlay must stay subtle: high-alpha contact bands washed out the setts.
  let maxA = 0;
  for (let i = 3; i < ov.data.length; i += 4) maxA = Math.max(maxA, ov.data[i]);
  assert.ok(maxA <= 46, 'overlay max alpha ' + maxA + '/255');
});

test('buildRedSquarePaving returns cobble + macro meshes at terrain height', () => {
  const terrain = { heightAt: () => 150 } as unknown as TerrainSampler;
  const g = buildRedSquarePaving(terrain);
  assert.equal(g.children.length, 4);
  assert.equal(g.children[0].name, 'red_square_cobble');
  assert.equal(g.children[1].name, 'red_square_cobble_macro');
  assert.equal(g.children[2].name, 'red_square_apron_stbasil');
  assert.equal(g.children[3].name, 'red_square_apron_macro');
  const geo = (g.children[0] as import('three').Mesh).geometry;
  geo.computeBoundingBox();
  const bb = geo.boundingBox!;
  assert.ok(bb.min.y > 150.02 && bb.max.y < 150.04, 'paving sits just above terrain: ' + bb.min.y + '..' + bb.max.y);
  assert.ok(bb.max.x - bb.min.x > 300 && bb.max.z - bb.min.z > 300);
});

test('Saint Basil apron covers the podium surround, road loop and grass slivers', () => {
  assert.deepEqual([Math.round(ST_BASIL_CENTER[0]), Math.round(ST_BASIL_CENTER[1])], [365, 364]);
  assert.equal(inStBasilApron(365, 364), true); // centre
  assert.equal(inStBasilApron(365 + 70, 364), true); // annulus around cathedral
  assert.equal(inStBasilApron(330, 260), true); // corridor on the Красная площадь loop
  assert.equal(inStBasilApron(0, 0), false);
  const terrain = { heightAt: () => 150 } as unknown as TerrainSampler;
  const uv = (x: number, z: number): [number, number] => [x / 6, z / 6];
  const full = buildApronGeometry(terrain, uv);
  const fullTris = (full.index?.count || 0) / 3;
  assert.ok(fullTris > 1500, 'apron triangles: ' + fullTris);
  // OSM grass slivers around the podium are paved over (no masking); water bodies are skipped.
  const water = [{ o: [[310, 320], [420, 320], [420, 420], [310, 420]] as [number, number][] }];
  const masked = buildApronGeometry(terrain, uv, water);
  const maskedTris = (masked.index?.count || 0) / 3;
  assert.ok(maskedTris < fullTris, `water masking reduced triangles ${fullTris} -> ${maskedTris}`);
  const pos = full.getAttribute('position') as import('three').BufferAttribute;
  for (let i = 0; i < pos.count; i++) {
    assert.ok(Number.isFinite(pos.getX(i)) && Number.isFinite(pos.getY(i)) && Number.isFinite(pos.getZ(i)));
    assert.ok(pos.getY(i) > 150.02 && pos.getY(i) < 150.04);
  }
});

test('Kremlin-wall necropolis strip covers the gap between wall and square polygon', () => {
  // Points between the wall line and the OSM Red Square polygon boundary (~50 m gap).
  assert.equal(inKremlinWallStrip(155, 199), true);  // near polygon boundary at the necropolis
  assert.equal(inKremlinWallStrip(180, 200), true);  // mid-strip near Senatskaya
  assert.equal(inKremlinWallStrip(200, 240), true);  // wall-side terrace
  assert.equal(inKremlinWallStrip(260, 360), true);  // by Spasskaya
  assert.equal(inKremlinWallStrip(100, 300), false); // inside the Kremlin
  assert.equal(inKremlinWallStrip(365, 364), false); // St Basil (outside the 60 m band)
  const terrain = { heightAt: () => 150 } as unknown as TerrainSampler;
  const uv = (x: number, z: number): [number, number] => [x / 6, z / 6];
  const geo = buildApronGeometry(terrain, uv);
  const pos = geo.getAttribute('position') as import('three').BufferAttribute;
  // The strip geometry must contain vertices inside the gap near (155,199)-(211,249).
  let nearGap = 0;
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i), z = pos.getZ(i);
    if (x > 140 && x < 220 && z > 190 && z < 260) nearGap++;
  }
  assert.ok(nearGap > 20, 'strip vertices near the wall gap: ' + nearGap);
});


test('GUM arcade strip closes the bare band between the OSM polygon edge and the GUM facade', () => {
  // Canonical harness mausoleum camera point that used to sit 3-4 m outside the paving polygon.
  assert.equal(inGumStrip(225.3, 155.7), true);
  assert.equal(inGumStrip(215, 170), true);
  assert.equal(inGumStrip(0, 0), false);
  assert.equal(inGumStrip(365, 364), false); // St Basil
  const terrain = { heightAt: () => 150 } as unknown as TerrainSampler;
  const uv = (x: number, z: number): [number, number] => [x / 6, z / 6];
  const geo = buildApronGeometry(terrain, uv);
  const pos = geo.getAttribute('position') as import('three').BufferAttribute;
  let nearGum = 0;
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i), z = pos.getZ(i);
    if (x > 200 && x < 260 && z > 130 && z < 200) nearGum++;
  }
  assert.ok(nearGum > 30, 'GUM strip vertices near the facade gap: ' + nearGum);
});


test('macro overlay masks are complementary so apron overlays never stack with the square overlay', async () => {
  const { generateMacroOverlay } = await import('../src/world/redSquare');
  const inside = generateMacroOverlay();
  const outside = generateMacroOverlay(true);
  const b = getRedSquareBounds();
  const sample = (ov: { data: Uint8Array; width: number; height: number }, x: number, z: number): number => {
    const px = Math.min(ov.width - 1, Math.max(0, Math.floor((x - b.minX) / (b.maxX - b.minX) * ov.width)));
    const py = Math.min(ov.height - 1, Math.max(0, Math.floor((z - b.minZ) / (b.maxZ - b.minZ) * ov.height)));
    return ov.data[(py * ov.width + px) * 4 + 3];
  };
  // (220,163) is inside the OSM polygon; (226,158) is on the GUM apron strip outside it.
  assert.equal(pointInRedSquare(220, 163), true);
  assert.equal(pointInRedSquare(226, 158), false);
  assert.ok(sample(inside, 222, 170) > 0, 'square overlay alpha present inside polygon');
  assert.equal(sample(outside, 222, 170), 0, 'apron overlay transparent inside polygon (no double darkening)');
  assert.equal(sample(inside, 226, 158), 0, 'square overlay transparent outside polygon');
  assert.ok(sample(outside, 226, 155) > 0, 'apron overlay alpha present on GUM strip outside polygon');
});
