import * as THREE from 'three';
import type { RawBuilding, RawPolygon, RawRoad, RawTile, Vec2 } from '../types';
import { TILE_SIZE } from '../config';
import { groundMeshHeight, type TerrainSampler } from './terrain';
import {
  GREEN_COLORS, ROAD_COLORS, SIDEWALK_COLOR, getFacadeMaterial, getGreenMaterial, getGroundMaterial,
  getMarkingMaterial, getRoadMaterial, getRoofMaterial, getTreeMaterial, hash32, pickBuildingTint,
  getShopfrontMaterial, getBuildingTrimMaterial,
} from '../render/facadeMaterials';
import { isLandmarkExcluded, isRedSquarePavingGreen, isRingTouchingKremlinHull, pointInPoly2D } from '../data/landmarks';
import { createWaterMaterial } from '../render/waterMaterial';
import { TREE_SPECIES, SHRUB_SPECIES, TREE_SPECIES_COUNT, SHRUB_SPECIES_COUNT, getTreeGeometry, getShrubGeometry, treeSpeciesFor, planVegetation, getVegetationLod, type VegPlacement } from './vegetation';
import { pointInRedSquare, inStBasilApron, inKremlinWallStrip, inGumStrip } from './redSquare';

const GROUND_DROP = 0.3;
const GREEN_LIFT = 0.02;
const SIDEWALK_LIFT = 0.035;
const ROAD_LIFT = 0.065;
const MARK_LIFT = 0.085;

type RGB = [number, number, number];

/** Per-style roof colour palettes (converted to linear working space). */
const ROOF_HEX: string[][] = [
  ['#6e5a4a', '#7b4f3f', '#53695a', '#666a70', '#7f4535', '#5b6460'], // historic
  ['#5d7870', '#686c70', '#7a6a58', '#576d63', '#6f6152', '#545b60'], // stalin
  ['#62666b', '#6f6a60', '#5a6066', '#778078', '#6b6158'],             // soviet
  ['#7c8388', '#8a9094', '#6d767c', '#949a9c', '#676f76'],             // modern
  ['#7a4d3b', '#6f5748', '#5d5852', '#86553f', '#65605a'],             // industrial
  ['#668078', '#6e726c', '#7c6c58', '#5d7078'],                         // civic
  ['#4f7d68', '#5b8a72', '#446e5c', '#6a9b84'],                         // church
  ['#5c6e7a', '#667c88', '#4e5f6b', '#7b8c94'],                         // glass
];
const ROOF_PALETTES: RGB[][] = ROOF_HEX.map(p => p.map(h => { const c = new THREE.Color(h); return [c.r, c.g, c.b] as RGB; }));
const SHOP_KIND_BY_STYLE = [0, 0, 2, 1, 2, 0, -1, 1]; // historic, stalin, soviet, modern, industrial, civic, church(none), glass
const SHOP_RADIUS = 1600;

function area2D(poly: Vec2[]): number {
  let a = 0;
  for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) a += poly[j][0] * poly[i][1] - poly[i][0] * poly[j][1];
  return a * 0.5;
}

function cleanRing(raw: Vec2[]): Vec2[] {
  const p = raw.filter((q, i) => i === 0 || Math.abs(q[0] - raw[i - 1][0]) + Math.abs(q[1] - raw[i - 1][1]) > 0.01);
  if (p.length > 2 && Math.abs(p[0][0] - p[p.length - 1][0]) + Math.abs(p[0][1] - p[p.length - 1][1]) < 0.02) p.pop();
  if (p.length < 3) return [];
  return area2D(p) < 0 ? p.reverse() : p;
}

class Batch {
  pos: number[] = []; norm: number[] = []; uv: number[] = []; col: number[] = []; idx: number[] = [];
  addVertex(x: number, y: number, z: number, nx: number, ny: number, nz: number, u: number, v: number, c: RGB | null): number {
    const i = this.pos.length / 3;
    this.pos.push(x, y, z); this.norm.push(nx, ny, nz); this.uv.push(u, v);
    if (c) this.col.push(c[0], c[1], c[2]);
    return i;
  }
  addTri(a: number, b: number, c: number): void { this.idx.push(a, b, c); }
  quad(a: number, b: number, c: number, d: number): void { this.idx.push(a, b, c, a, c, d); }
  empty(): boolean { return this.idx.length === 0; }
  build(mat: THREE.Material, useColor = true): THREE.Mesh | null {
    if (this.empty()) return null;
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(this.pos, 3));
    g.setAttribute('normal', new THREE.Float32BufferAttribute(this.norm, 3));
    if (this.uv.length) g.setAttribute('uv', new THREE.Float32BufferAttribute(this.uv, 2));
    if (useColor && this.col.length) g.setAttribute('color', new THREE.Float32BufferAttribute(this.col, 3));
    g.setIndex(this.idx);
    g.computeBoundingSphere(); g.computeBoundingBox();
    const m = new THREE.Mesh(g, mat);
    m.receiveShadow = true; m.castShadow = false;
    return m;
  }
}

function addUpwardTri(b: Batch, a: [number, number], c: [number, number], d: [number, number], y: number, color: RGB | null, uvs?: [[number, number], [number, number], [number, number]]): void {
  // x/z cross: positive means clockwise from above, so swap to get +Y normals.
  const cross = (c[0] - a[0]) * (d[1] - a[1]) - (c[1] - a[1]) * (d[0] - a[0]);
  const pts: [number, number][] = cross > 0 ? [a, d, c] : [a, c, d];
  const us: [number, number][] = uvs ? (cross > 0 ? [uvs[0], uvs[2], uvs[1]] : uvs) : [[0, 0], [0, 0], [0, 0]];
  const i0 = b.addVertex(pts[0][0], y, pts[0][1], 0, 1, 0, us[0][0], us[0][1], color);
  const i1 = b.addVertex(pts[1][0], y, pts[1][1], 0, 1, 0, us[1][0], us[1][1], color);
  const i2 = b.addVertex(pts[2][0], y, pts[2][1], 0, 1, 0, us[2][0], us[2][1], color);
  b.addTri(i0, i1, i2);
}

function triangulatePolygon(outerRaw: Vec2[], holesRaw: Vec2[][] | undefined): { pts: Vec2[]; faces: number[][] } | null {
  const outer = cleanRing(outerRaw); if (outer.length < 3) return null;
  const holes: Vec2[][] = [];
  for (const hr of holesRaw || []) { const h = cleanRing(hr); if (h.length >= 3) holes.push(area2D(h) > 0 ? h.reverse() : h); }
  const contour = outer.map(p => new THREE.Vector2(p[0], p[1]));
  const holeVecs = holes.map(h => h.map(p => new THREE.Vector2(p[0], p[1])));
  let faces: number[][] = [];
  try { faces = THREE.ShapeUtils.triangulateShape(contour, holeVecs); } catch { faces = []; }
  if (faces.length === 0) {
    // Conservative fan fallback for a simple convex ring.
    faces = []; for (let i = 1; i < outer.length - 1; i++) faces.push([0, i, i + 1]);
  }
  return { pts: outer.concat(...holes), faces };
}

function addPolygonSurface(batch: Batch, polygon: RawPolygon, terrain: TerrainSampler, ox: number, oz: number, lift: number, color: RGB | null): void {
  const tri = triangulatePolygon(polygon.o, polygon.h); if (!tri) return;
  const ys = tri.pts.map(p => terrain.heightAt(ox + p[0], oz + p[1]) + lift);
  for (const f of tri.faces) {
    addUpwardTriYZ(batch, [tri.pts[f[0]], tri.pts[f[1]], tri.pts[f[2]]], [ys[f[0]], ys[f[1]], ys[f[2]]], color);
  }
}

function addUpwardTriYZ(batch: Batch, pts: Vec2[], ys: number[], color: RGB | null): void {
  const cross = (pts[1][0] - pts[0][0]) * (pts[2][1] - pts[0][1]) - (pts[1][1] - pts[0][1]) * (pts[2][0] - pts[0][0]);
  const order = cross > 0 ? [0, 2, 1] : [0, 1, 2];
  // Compute a face normal for larger triangles; slopes are tiny but still get correct lighting.
  const ax = pts[order[1]][0] - pts[order[0]][0], az = pts[order[1]][1] - pts[order[0]][1], ay = ys[order[1]] - ys[order[0]];
  const bx = pts[order[2]][0] - pts[order[0]][0], bz = pts[order[2]][1] - pts[order[0]][1], by = ys[order[2]] - ys[order[0]];
  let nx = ay * bz - az * by, ny = az * bx - ax * bz, nz = ax * by - ay * bx;
  const nl = Math.hypot(nx, ny, nz) || 1; nx /= nl; ny /= nl; nz /= nl; if (ny < 0) { nx = -nx; ny = -ny; nz = -nz; }
  const ids = order.map(k => batch.addVertex(pts[k][0], ys[k], pts[k][1], nx, ny, nz, 0, 0, color));
  batch.addTri(ids[0], ids[1], ids[2]);
}

function addRoadRibbon(batch: Batch, pts: Vec2[], width: number, lift: number, color: RGB, terrain: TerrainSampler, ox: number, oz: number): void {
  if (pts.length < 2 || width <= 0) return;
  const half = width / 2;
  const L: number[] = [], R: number[] = [];
  let prevDirX = 0, prevDirZ = 0;
  for (let i = 0; i < pts.length; i++) {
    const p = pts[i];
    const a = pts[Math.max(0, i - 1)], b = pts[Math.min(pts.length - 1, i + 1)];
    let dx = b[0] - a[0], dz = b[1] - a[1]; const dl = Math.hypot(dx, dz) || 1; dx /= dl; dz /= dl;
    let nx = dz, nz = -dx; // right-hand normal for east/south coordinate plane
    if (i > 0 && i < pts.length - 1) {
      const dx2 = pts[i + 1][0] - p[0], dz2 = pts[i + 1][1] - p[1]; const dl2 = Math.hypot(dx2, dz2) || 1; const nx2 = dz2 / dl2, nz2 = -dx2 / dl2;
      let mx = nx + nx2, mz = nz + nz2; const ml = Math.hypot(mx, mz); if (ml > 1e-4) { mx /= ml; mz /= ml; const dot = Math.max(0.35, mx * nx + mz * nz); nx = mx / dot; nz = mz / dot; }
    }
    prevDirX = dx; prevDirZ = dz;
    const gy = terrain.heightAt(ox + p[0], oz + p[1]) + lift;
    L.push(p[0] - nx * half, gy, p[1] - nz * half);
    R.push(p[0] + nx * half, gy, p[1] + nz * half);
  }
  const ids: number[] = [];
  for (let i = 0; i < pts.length; i++) {
    ids.push(batch.addVertex(L[i * 3], L[i * 3 + 1], L[i * 3 + 2], 0, 1, 0, 0, 0, color));
    ids.push(batch.addVertex(R[i * 3], R[i * 3 + 1], R[i * 3 + 2], 0, 1, 0, 0, 0, color));
  }
  for (let i = 0; i < pts.length - 1; i++) {
    const l0 = ids[i * 2], r0 = ids[i * 2 + 1], l1 = ids[i * 2 + 2], r1 = ids[i * 2 + 3];
    // Determine winding for +Y up; swap if this segment points the wrong way.
    const ax = L[i * 3], az = L[i * 3 + 2], bx = R[i * 3], bz = R[i * 3 + 2], cx = L[i * 3 + 3], cz = L[i * 3 + 5];
    const cross = (bx - ax) * (cz - az) - (bz - az) * (cx - ax);
    if (cross > 0) { batch.addTri(l0, l1, r0); batch.addTri(r0, l1, r1); } else { batch.addTri(l0, r0, l1); batch.addTri(r0, r1, l1); }
  }
  void prevDirX; void prevDirZ;
}

function addCenterDashes(batch: Batch, pts: Vec2[], lift: number, terrain: TerrainSampler, ox: number, oz: number, tileSeed: number): void {
  // Short dashed centre line, only for arterial roads. Deterministic phase per way.
  let carry = (tileSeed % 11) * 0.8;
  for (let i = 0; i < pts.length - 1; i++) {
    const p = pts[i], q = pts[i + 1]; const dx = q[0] - p[0], dz = q[1] - p[1]; const len = Math.hypot(dx, dz); if (len < 1) continue;
    const ux = dx / len, uz = dz / len;
    let d = carry;
    while (d + 2.8 < carry + len) {
      const a = [p[0] + ux * d, p[1] + uz * d] as Vec2; const b = [p[0] + ux * (d + 2.8), p[1] + uz * (d + 2.8)] as Vec2;
      addRoadRibbon(batch, [a, b], 0.17, lift, [1, 1, 1], terrain, ox, oz);
      d += 7.5;
    }
    carry = (carry + len) % 7.5;
  }
}

function addBox(batch: Batch, cx: number, baseY: number, cz: number, w: number, d: number, h: number, color: RGB | null = null): void {
  const x0 = cx - w / 2, x1 = cx + w / 2, z0 = cz - d / 2, z1 = cz + d / 2, y0 = baseY, y1 = baseY + h;
  const face = (p0: number[], p1: number[], p2: number[], p3: number[], n: number[]) => {
    const ax = p1[0] - p0[0], ay = p1[1] - p0[1], az = p1[2] - p0[2];
    const bx = p2[0] - p0[0], by = p2[1] - p0[1], bz = p2[2] - p0[2];
    const cx = ay * bz - az * by, cy = az * bx - ax * bz, cz = ax * by - ay * bx;
    const ordered = (cx * n[0] + cy * n[1] + cz * n[2]) < 0 ? [p0, p3, p2, p1] : [p0, p1, p2, p3];
    const ids = ordered.map(p => batch.addVertex(p[0], p[1], p[2], n[0], n[1], n[2], 0, 0, color));
    batch.addTri(ids[0], ids[1], ids[2]); batch.addTri(ids[0], ids[2], ids[3]);
  };
  face([x0,y0,z0],[x0,y0,z1],[x1,y0,z1],[x1,y0,z0],[0,-1,0]);
  face([x0,y1,z1],[x0,y1,z0],[x1,y1,z0],[x1,y1,z1],[0,1,0]);
  face([x0,y0,z0],[x1,y0,z0],[x1,y1,z0],[x0,y1,z0],[0,0,-1]);
  face([x1,y0,z1],[x0,y0,z1],[x0,y1,z1],[x1,y1,z1],[0,0,1]);
  face([x0,y0,z1],[x0,y0,z0],[x0,y1,z0],[x0,y1,z1],[-1,0,0]);
  face([x1,y0,z0],[x1,y0,z1],[x1,y1,z1],[x1,y1,z0],[1,0,0]);
}

let sharedWater: THREE.ShaderMaterial | null = null;
export function getSharedWaterMaterial(): THREE.ShaderMaterial {
  if (!sharedWater) sharedWater = createWaterMaterial();
  return sharedWater;
}
export function updateTileGeometryTime(time: number): void {
  if (sharedWater && sharedWater.uniforms && sharedWater.uniforms.time) sharedWater.uniforms.time.value = time;
}

export interface TileBuildStats { buildingsDrawn: number; buildingsReplaced: number; roads: number; trees: number; shrubs: number; triangles: number; }

/**
 * Wall bottom for one OSM building: lowest terrain height over the ring vertices minus 0.55 m.
 * The ground mesh sits 0.3 m below the terrain sampler, so this keeps every corner at or below
 * the local ground even on slopes (a centroid-only bottom floated on the downhill side).
 */
export function buildingBaseY(
  terrain: TerrainSampler, ox: number, oz: number, ring: readonly [number, number][], gY: number,
): number {
  // Sample the RENDERED ground mesh (not only exact terrain at vertices) along
  // the whole footprint, including edge midpoints, so long walls on coarse-grid
  // slopes cannot hover above the visible ground.
  let minH = Infinity;
  const n = ring.length;
  for (let i = 0; i < n; i++) {
    const p = ring[i], q = ring[(i + 1) % n];
    const dx = q[0] - p[0], dz = q[1] - p[1];
    const len = Math.hypot(dx, dz);
    const steps = Math.max(1, Math.ceil(len / 10));
    for (let s = 0; s < steps; s++) {
      const t = s / steps;
      const hh = groundMeshHeight(terrain, ox + p[0] + dx * t, oz + p[1] + dz * t);
      if (hh < minH) minH = hh;
    }
  }
  if (!Number.isFinite(minH)) minH = groundMeshHeight(terrain, ox + ring[0][0], oz + ring[0][1]);
  return Math.min(gY - 0.55, minH - 0.45);
}

/** Rendered ground-mesh height (16x16 bilinear grid, GROUND_DROP below terrain) at world (x,z). */
export function groundMeshHeightAt(terrain: TerrainSampler, x: number, z: number): number {
  return groundMeshHeight(terrain, x, z);
}

export function buildTileGroup(tile: RawTile, terrain: TerrainSampler, tx: number, tz: number): { group: THREE.Group; stats: TileBuildStats } {
  const ox = tx * TILE_SIZE, oz = tz * TILE_SIZE;
  const group = new THREE.Group(); group.name = 'tile_' + tx + '_' + tz;
  const stats: TileBuildStats = { buildingsDrawn: 0, buildingsReplaced: 0, roads: tile.roads.length, trees: 0, shrubs: 0, triangles: 0 };

  // Ground mesh: 16×16 heightfield sampled from the SRTM bilinear surface.
  const ground = new THREE.PlaneGeometry(TILE_SIZE, TILE_SIZE, 16, 16);
  ground.rotateX(-Math.PI / 2); ground.translate(TILE_SIZE / 2, 0, TILE_SIZE / 2);
  const gp = ground.getAttribute('position') as THREE.BufferAttribute; const guv = ground.getAttribute('uv') as THREE.BufferAttribute;
  for (let i = 0; i < gp.count; i++) { const x = gp.getX(i), z = gp.getZ(i); gp.setY(i, terrain.heightAt(ox + x, oz + z) - GROUND_DROP); guv.setXY(i, x / 16, z / 16); }
  gp.needsUpdate = true; guv.needsUpdate = true; ground.computeVertexNormals(); ground.computeBoundingSphere();
  const groundMesh = new THREE.Mesh(ground, getGroundMaterial()); groundMesh.receiveShadow = true; groundMesh.name = 'ground';
  group.add(groundMesh);

  // Green land cover from OSM (parks, forests, gardens, grass).
  const green = new Batch();
  for (let i = 0; i < tile.green.length; i++) {
    const g = tile.green[i];
    if (isRedSquarePavingGreen(g.o, ox, oz)) continue; // Red Square is paving, not grass (OSM relation 1577673 mis-ingest)
    const color = GREEN_COLORS[(g.k ?? 0) % GREEN_COLORS.length];
    addPolygonSurface(green, g, terrain, ox, oz, GREEN_LIFT, color);
  }
  const greenMesh = green.build(getGreenMaterial(), true); if (greenMesh) { greenMesh.name = 'green'; group.add(greenMesh); }

  // Water bodies. Shader material is shared across the whole city; only the clock changes.
  const waterBatch = new Batch();
  for (const w of tile.water) addPolygonSurface(waterBatch, w, terrain, ox, oz, 0.035, null);
  const waterMesh = waterBatch.build(getSharedWaterMaterial(), false);
  if (waterMesh) { waterMesh.name = 'water'; waterMesh.renderOrder = 1; group.add(waterMesh); }

  // Road surfaces + wider sidewalk aprons.
  const roads = new Batch(); const markings = new Batch();
  tile.roads.forEach((road: RawRoad, i: number) => {
    const pts = road.p || []; if (pts.length < 2) return;
    const cls = Math.max(0, Math.min(ROAD_COLORS.length - 1, road.c | 0));
    const width = Math.max(0.7, road.w || 3);
    // Red Square and the Saint Basil apron are continuous granite-sett paving (see
    // redSquare.ts): suppress the OSM road/sidewalk/footway ribbons that would cut the
    // plaza with flat beige/grey strips. Class 2/3 embankment roads are left alone.
    if (tx === 0 && tz === 0 && cls >= 4 && pts.length >= 2) {
      let covered = 0;
      for (let k = 0; k < pts.length - 1; k++) {
        const mx = ox + (pts[k][0] + pts[k + 1][0]) / 2, mz = oz + (pts[k][1] + pts[k + 1][1]) / 2;
        if (pointInRedSquare(mx, mz) || inStBasilApron(mx, mz) || inKremlinWallStrip(mx, mz) || inGumStrip(mx, mz)) covered++;
      }
      if (covered * 2 >= pts.length - 1) return;
    }
    if (cls <= 5) addRoadRibbon(roads, pts, width + (cls <= 4 ? 4.8 : 2.5), SIDEWALK_LIFT, SIDEWALK_COLOR, terrain, ox, oz);
    addRoadRibbon(roads, pts, width, ROAD_LIFT, ROAD_COLORS[cls], terrain, ox, oz);
    if (cls <= 4 && width >= 6) addCenterDashes(markings, pts, MARK_LIFT, terrain, ox, oz, hash32(tx, tz, i));
  });
  const roadMesh = roads.build(getRoadMaterial(), true); if (roadMesh) { roadMesh.name = 'roads'; roadMesh.receiveShadow = true; group.add(roadMesh); }
  const markMesh = markings.build(getMarkingMaterial(), false); if (markMesh) { markMesh.name = 'markings'; group.add(markMesh); }

  // Buildings: walls are merged per facade material style, roofs into one separate mesh.
  const wallBatches: Batch[] = Array.from({ length: 8 }, () => new Batch());
  const shopBatches: Batch[] = [new Batch(), new Batch(), new Batch()];
  const trimBatch = new Batch();
  const roofBatch = new Batch();
  tile.buildings.forEach((b: RawBuilding, index: number) => {
    const ring = cleanRing(b.p || []); if (ring.length < 3) return;
    let cx = 0, cz = 0; for (const p of ring) { cx += p[0]; cz += p[1]; } cx /= ring.length; cz /= ring.length;
    if (isLandmarkExcluded(ox + cx, oz + cz) || isRingTouchingKremlinHull(ring, ox, oz)) { stats.buildingsReplaced++; return; }
    const style = Math.max(0, Math.min(7, b.s | 0)); const batch = wallBatches[style];
    const h = Math.max(3, Math.min(360, b.h || 12)); const gY = terrain.heightAt(ox + cx, oz + cz);
    const bottom = buildingBaseY(terrain, ox, oz, ring, gY), top = gY + h;
    const tint = pickBuildingTint(style, tx, tz, index);
    const uOffset = (hash32(tx * 7 + 13, tz * 11 + 5, index) % 1000) / 125;
    const hshR = hash32(tx + 101, tz + 53, index);
    const roofPal = ROOF_PALETTES[style];
    const roofColor = roofPal[hshR % roofPal.length];
    const wxC = ox + cx, wzC = oz + cz;
    const central = Math.abs(wxC) <= SHOP_RADIUS && Math.abs(wzC) <= SHOP_RADIUS;
    const shopKind = central && h >= 5 ? SHOP_KIND_BY_STYLE[style] : -1;
    const shopBatch = shopKind >= 0 ? shopBatches[shopKind] : null;
    const shopBottom = bottom;
    const shopTop = Math.min(top, gY + 4.0);
    const withShop = !!shopBatch && shopTop - shopBottom > 1.2;
    const withTrim = central && h >= 6;
    let cum = 0;
    for (let i = 0; i < ring.length; i++) {
      const p = ring[i], q = ring[(i + 1) % ring.length];
      const dx = q[0] - p[0], dz = q[1] - p[1]; const len = Math.hypot(dx, dz); if (len < 0.05) continue;
      const nx = dz / len, nz = -dx / len;
      // Align the top of the texture to a complete window row; otherwise 97% of buildings cut a row mid-window.
      const v1 = Math.max(1, Math.round(h / 3)) / 4, v0 = v1 - h / 12;
      const u0 = uOffset + cum / 12, u1 = uOffset + (cum + len) / 12;
      const i0 = batch.addVertex(p[0], bottom, p[1], nx, 0, nz, u0, v0, tint);
      const i1 = batch.addVertex(q[0], bottom, q[1], nx, 0, nz, u1, v0, tint);
      const i2 = batch.addVertex(q[0], top, q[1], nx, 0, nz, u1, v1, tint);
      const i3 = batch.addVertex(p[0], top, p[1], nx, 0, nz, u0, v1, tint);
      batch.addTri(i0, i2, i1); batch.addTri(i0, i3, i2);
      // Ground-floor shopfront band (proud of the facade by 4.5 cm).
      if (withShop && shopBatch) {
        const so = 0.045;
        const spx = p[0] + nx * so, spz = p[1] + nz * so, sqx = q[0] + nx * so, sqz = q[1] + nz * so;
        const su0 = cum / 8, su1 = (cum + len) / 8;
        const s0 = shopBatch.addVertex(spx, shopBottom, spz, nx, 0, nz, su0, 0, null);
        const s1 = shopBatch.addVertex(sqx, shopBottom, sqz, nx, 0, nz, su1, 0, null);
        const s2 = shopBatch.addVertex(sqx, shopTop, sqz, nx, 0, nz, su1, 1, null);
        const s3 = shopBatch.addVertex(spx, shopTop, spz, nx, 0, nz, su0, 1, null);
        shopBatch.addTri(s0, s2, s1); shopBatch.addTri(s0, s3, s2);
      }
      // Roof cornice / parapet band breaks the flat-box silhouette (central buildings).
      if (withTrim) {
        const off = 0.22;
        const tc0 = Math.max(bottom, top - 0.42), tc1 = top + 0.26;
        const opx = p[0] + nx * off, opz = p[1] + nz * off, oqx = q[0] + nx * off, oqz = q[1] + nz * off;
        const t0 = trimBatch.addVertex(opx, tc0, opz, nx, 0, nz, 0, 0, null);
        const t1 = trimBatch.addVertex(oqx, tc0, oqz, nx, 0, nz, 0, 0, null);
        const t2 = trimBatch.addVertex(oqx, tc1, oqz, nx, 0, nz, 0, 0, null);
        const t3 = trimBatch.addVertex(opx, tc1, opz, nx, 0, nz, 0, 0, null);
        trimBatch.addTri(t0, t2, t1); trimBatch.addTri(t0, t3, t2);
        // top lip
        addUpwardTriYZ(trimBatch, [[opx, opz], [oqx, oqz], [q[0], q[1]]], [tc1, tc1, tc1], null);
        addUpwardTriYZ(trimBatch, [[opx, opz], [q[0], q[1]], [p[0], p[1]]], [tc1, tc1, tc1], null);
      }
      cum += len;
    }
    // Flat roof triangulation (allowed to fail silently on pathological footprint rings).
    const roofTri = triangulatePolygon(ring, []);
    if (roofTri) for (const f of roofTri.faces) {
      const pts = [ring[f[0]], ring[f[1]], ring[f[2]]] as Vec2[];
      if (!pts[0] || !pts[1] || !pts[2]) continue;
      addUpwardTriYZ(roofBatch, pts, [top, top, top], roofColor);
    }
    // Sparse deterministic rooftop structures on larger buildings: the skyline detail seen in aerial view.
    const minBX = Math.min(...ring.map(p => p[0])), maxBX = Math.max(...ring.map(p => p[0]));
    const minBZ = Math.min(...ring.map(p => p[1])), maxBZ = Math.max(...ring.map(p => p[1]));
    const bboxW = maxBX - minBX, bboxD = maxBZ - minBZ;
    const area = Math.abs(area2D(ring));
    if (area > 420 && h > 12 && bboxW > 6 && bboxD > 6 && area / (bboxW * bboxD) > 0.55) {
      const hsh = hash32(tx + 31, tz + 17, index);
      if ((hsh & 3) !== 0) {
        const w = Math.min(bboxW * 0.24, 5.5), d = Math.min(bboxD * 0.24, 5.5), bh = 1.6 + ((hsh >>> 8) % 24) / 10;
        const bx = (minBX + maxBX) / 2, bz = (minBZ + maxBZ) / 2;
        const inside = [[bx-w/2,bz-d/2],[bx+w/2,bz-d/2],[bx+w/2,bz+d/2],[bx-w/2,bz+d/2]].every(p => pointInPoly2D(p[0], p[1], ring));
        if (inside) addBox(roofBatch, bx, top, bz, w, d, bh, [roofColor[0] * 0.82, roofColor[1] * 0.82, roofColor[2] * 0.82]);
      }
    }
    stats.buildingsDrawn++;
  });
  for (let s = 0; s < 8; s++) {
    const m = wallBatches[s].build(getFacadeMaterial(s), true); if (m) { m.name = 'walls_' + s; m.castShadow = true; group.add(m); }
  }
  for (let k = 0; k < 3; k++) {
    const m = shopBatches[k].build(getShopfrontMaterial(k), false);
    if (m) { m.name = 'shops_' + k; m.castShadow = false; m.receiveShadow = true; group.add(m); }
  }
  if (!trimBatch.empty()) {
    const m = trimBatch.build(getBuildingTrimMaterial(), false);
    if (m) { m.name = 'building_trim'; m.castShadow = false; m.receiveShadow = true; group.add(m); }
  }
  const roofMesh = roofBatch.build(getRoofMaterial(), true); if (roofMesh) { roofMesh.name = 'roofs'; roofMesh.castShadow = true; roofMesh.receiveShadow = true; group.add(roofMesh); }

  // Trees + understory: 5 high-segment tree species, 2 shrub species, plus deterministic
  // park-fill trees and shrubs on green polygons (denser Gorky/Zaryadye/Vorobyovy parks).
  {
    const vegLod = getVegetationLod();
    const planned = planVegetation(tile, tx, tz);
    const allTrees: VegPlacement[] = [];
    (tile.trees || []).forEach((t, i) => {
      allTrees.push({ x: t[0], z: t[1], scale: t[2] || 1, species: treeSpeciesFor(tx, tz, i), rot: (hash32(tx, tz, i + 99) % 6283) / 1000 });
    });
    for (const t of planned.extraTrees) allTrees.push(t);
    const treeGroups: VegPlacement[][] = Array.from({ length: TREE_SPECIES_COUNT }, () => []);
    for (const t of allTrees) treeGroups[t.species % TREE_SPECIES_COUNT].push(t);
    const dummy = new THREE.Object3D();
    for (let sp = 0; sp < TREE_SPECIES_COUNT; sp++) {
      const arr = treeGroups[sp]; if (!arr.length) continue;
      const im = new THREE.InstancedMesh(getTreeGeometry(sp, vegLod), getTreeMaterial(), arr.length);
      im.name = 'trees_' + TREE_SPECIES[sp]; im.userData.sharedGeometry = true;
      im.instanceMatrix.setUsage(THREE.StaticDrawUsage);
      arr.forEach((t, j) => {
        const gy = groundMeshHeightAt(terrain, ox + t.x, oz + t.z) + 0.02;
        dummy.position.set(t.x, gy, t.z); dummy.rotation.set(0, t.rot, 0);
        dummy.scale.setScalar(Math.max(0.65, Math.min(1.65, t.scale))); dummy.updateMatrix(); im.setMatrixAt(j, dummy.matrix);
        const v = 0.9 + ((hash32(tx, tz, Math.round(t.x * 7 + t.z * 13) + 43) % 100) / 100) * 0.22;
        im.setColorAt(j, new THREE.Color(v, v, v * 0.96));
      });
      im.instanceMatrix.needsUpdate = true; if (im.instanceColor) im.instanceColor.needsUpdate = true;
      im.computeBoundingSphere(); im.castShadow = false; im.receiveShadow = true;
      group.add(im); stats.trees += arr.length;
    }
    const shrubGroups: VegPlacement[][] = Array.from({ length: SHRUB_SPECIES_COUNT }, () => []);
    for (const s of planned.shrubs) shrubGroups[s.species % SHRUB_SPECIES_COUNT].push(s);
    for (let sp = 0; sp < SHRUB_SPECIES_COUNT; sp++) {
      const arr = shrubGroups[sp]; if (!arr.length) continue;
      const im = new THREE.InstancedMesh(getShrubGeometry(sp, vegLod), getTreeMaterial(), arr.length);
      im.name = 'shrubs_' + SHRUB_SPECIES[sp]; im.userData.sharedGeometry = true;
      im.instanceMatrix.setUsage(THREE.StaticDrawUsage);
      arr.forEach((t, j) => {
        const gy = groundMeshHeightAt(terrain, ox + t.x, oz + t.z) + 0.02;
        dummy.position.set(t.x, gy, t.z); dummy.rotation.set(0, t.rot, 0);
        dummy.scale.setScalar(Math.max(0.55, Math.min(1.5, t.scale))); dummy.updateMatrix(); im.setMatrixAt(j, dummy.matrix);
        const v = 0.88 + ((hash32(tx, tz, Math.round(t.x * 5 + t.z * 11) + 17) % 100) / 100) * 0.24;
        im.setColorAt(j, new THREE.Color(v, v, v * 0.96));
      });
      im.instanceMatrix.needsUpdate = true; if (im.instanceColor) im.instanceColor.needsUpdate = true;
      im.computeBoundingSphere(); im.castShadow = false; im.receiveShadow = true;
      group.add(im); stats.shrubs += arr.length;
    }
  }

  group.updateMatrixWorld(true);
  stats.triangles = Math.round(estimateTriangles(group));
  group.userData.tileStats = stats;
  return { group, stats };
}

function estimateTriangles(group: THREE.Group): number {
  let n = 0; group.traverse(o => {
    const m = o as THREE.Mesh; if (!m.isMesh || !m.geometry) return;
    const g = m.geometry; const t = (g.index ? g.index.count : (g.getAttribute('position')?.count || 0)) / 3;
    n += o instanceof THREE.InstancedMesh ? t * o.count : t;
  }); return n;
}

export function disposeTileGroup(group: THREE.Group): void {
  group.traverse(o => {
    const m = o as THREE.Mesh; if (!m.isMesh) return;
    const inst = o as THREE.InstancedMesh; if (inst.isInstancedMesh) inst.dispose();
    if (m.geometry && !m.userData.sharedGeometry) m.geometry.dispose();
  });
  group.removeFromParent();
}

// Keep tree geos from being GCed while InstancedMesh references them.
export function getSharedTreeGeometryForDebug(): THREE.BufferGeometry[] { return [...TREE_SPECIES.map((_, i) => getTreeGeometry(i)), ...SHRUB_SPECIES.map((_, i) => getShrubGeometry(i))]; }
