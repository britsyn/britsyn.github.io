import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import type { RawPolygon, RawTile, Vec2 } from '../types';
import { TILE_SIZE } from '../config';
import type { TerrainSampler } from './terrain';
import { hash32 } from '../render/facadeMaterials';

/**
 * Deterministic, instanced street furniture for one tile:
 *  - double-arm Moscow avenue lamps along road classes 0-4 (including endpoint caps),
 *  - benches + litter bins inside OSM green polygons,
 *  - embankment railings and bridge bollards along water-adjacent roads.
 *
 * At most five InstancedMesh draws per tile. All geometries and materials are
 * shared at module level. Positions are tile-local (identical frame to
 * buildTileGroup); terrain heights are sampled in world space. No collision
 * or per-tile runtime state is registered.
 */

type RGB = [number, number, number];

interface Placement { x: number; y: number; z: number; rot: number; scale: number; }
interface Station { x: number; z: number; ux: number; uz: number; }

const MAX_LAMPS = 120;
const MAX_BENCHES = 48;
const MAX_BINS = 32;
const MAX_RAILING_POSTS = 160;
const MAX_BOLLARDS = 40;
const RAIL_SPACING = 2.4; // also the length of each railing module's rails
const ROAD_RAIL_QUOTA = 64; // share per road so one bridge cannot eat the whole budget
const WATER_LIMIT = 36; // metres of bank-side reach for railings
const WATER_CELL = 64;

// ---------------------------------------------------------------------------
// Shared geometry + material (created once per page, reused by every tile).
// ---------------------------------------------------------------------------

function painted(geometry: THREE.BufferGeometry, color: RGB): THREE.BufferGeometry {
  const pos = geometry.getAttribute('position');
  const colors = new Float32Array(pos.count * 3);
  for (let i = 0; i < pos.count; i++) {
    colors[i * 3] = color[0]; colors[i * 3 + 1] = color[1]; colors[i * 3 + 2] = color[2];
  }
  geometry.setAttribute('color', new THREE.BufferAttribute(colors, 3));
  return geometry;
}

function merged(parts: THREE.BufferGeometry[]): THREE.BufferGeometry {
  let g = mergeGeometries(parts, false);
  if (!g) g = parts[0];
  g.computeBoundingBox();
  g.computeBoundingSphere();
  return g;
}

let candidateLampGeo: THREE.BufferGeometry | null = null;

function getLampGeometry(): THREE.BufferGeometry {
  if (candidateLampGeo) return candidateLampGeo;
  const iron: RGB = [0.16, 0.18, 0.19];
  const ironLight: RGB = [0.3, 0.32, 0.33];
  const gold: RGB = [0.56, 0.44, 0.24];
  const glass: RGB = [1.0, 0.84, 0.56];
  const parts: THREE.BufferGeometry[] = [];

  const foot = new THREE.CylinderGeometry(0.27, 0.43, 0.5, 6);
  foot.translate(0, 0.25, 0); parts.push(painted(foot, iron));
  const collar = new THREE.CylinderGeometry(0.17, 0.27, 0.32, 6);
  collar.translate(0, 0.66, 0); parts.push(painted(collar, iron));
  const pole = new THREE.CylinderGeometry(0.07, 0.145, 7.6, 6);
  pole.translate(0, 4.62, 0); parts.push(painted(pole, iron));
  const ringLow = new THREE.CylinderGeometry(0.16, 0.16, 0.14, 6);
  ringLow.translate(0, 1.25, 0); parts.push(painted(ringLow, gold));
  const ringHigh = new THREE.CylinderGeometry(0.175, 0.175, 0.2, 6);
  ringHigh.translate(0, 5.05, 0); parts.push(painted(ringHigh, gold));

  for (let s = -1; s <= 1; s += 2) {
    const pts = [
      new THREE.Vector3(s * 0.04, 8.3, 0),
      new THREE.Vector3(s * 0.3, 8.62, 0),
      new THREE.Vector3(s * 0.85, 8.93, 0),
      new THREE.Vector3(s * 1.5, 9.05, 0),
      new THREE.Vector3(s * 2.3, 9.04, 0),
      new THREE.Vector3(s * 3.0, 8.92, 0),
      new THREE.Vector3(s * 3.45, 8.68, 0),
    ];
    const arm = new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 8, 0.045, 4, false);
    parts.push(painted(arm, ironLight));

    const bulb = new THREE.SphereGeometry(0.235, 7, 5);
    bulb.scale(1, 1.4, 1); bulb.translate(s * 3.45, 8.42, 0);
    parts.push(painted(bulb, glass));
    const bulbCap = new THREE.CylinderGeometry(0.1, 0.3, 0.22, 7);
    bulbCap.translate(s * 3.45, 8.83, 0); parts.push(painted(bulbCap, iron));
    const tip = new THREE.SphereGeometry(0.07, 5, 4);
    tip.translate(s * 3.45, 8.11, 0); parts.push(painted(tip, gold));
  }

  const neck = new THREE.SphereGeometry(0.11, 6, 4);
  neck.translate(0, 8.5, 0); parts.push(painted(neck, gold));
  const crown = new THREE.ConeGeometry(0.16, 0.65, 6);
  crown.translate(0, 8.85, 0); parts.push(painted(crown, gold));

  candidateLampGeo = merged(parts);
  return candidateLampGeo;
}

let candidateBenchGeo: THREE.BufferGeometry | null = null;

function getBenchGeometry(): THREE.BufferGeometry {
  if (candidateBenchGeo) return candidateBenchGeo;
  const wood: RGB = [0.53, 0.34, 0.19];
  const woodDark: RGB = [0.44, 0.27, 0.155];
  const iron: RGB = [0.15, 0.18, 0.18];
  const parts: THREE.BufferGeometry[] = [];

  for (let i = 0; i < 3; i++) {
    const slat = new THREE.BoxGeometry(1.85, 0.055, 0.125);
    slat.translate(0, 0.455, -0.16 + i * 0.155);
    parts.push(painted(slat, i % 2 === 0 ? wood : woodDark));
  }
  for (let i = 0; i < 3; i++) {
    const slat = new THREE.BoxGeometry(1.85, 0.115, 0.05);
    slat.translate(0, 0.64 + i * 0.155, -0.265);
    parts.push(painted(slat, i % 2 === 0 ? woodDark : wood));
  }
  for (const sx of [-0.76, 0.76]) {
    const leg = new THREE.BoxGeometry(0.07, 0.45, 0.46);
    leg.translate(sx, 0.225, 0); parts.push(painted(leg, iron));
    const backPost = new THREE.BoxGeometry(0.07, 0.62, 0.06);
    backPost.translate(sx, 0.62, -0.265); parts.push(painted(backPost, iron));
    const armrest = new THREE.BoxGeometry(0.09, 0.055, 0.52);
    armrest.translate(sx, 0.61, 0); parts.push(painted(armrest, iron));
    const foot = new THREE.BoxGeometry(0.13, 0.05, 0.58);
    foot.translate(sx, 0.025, 0); parts.push(painted(foot, iron));
  }
  const brace = new THREE.BoxGeometry(1.62, 0.05, 0.055);
  brace.translate(0, 0.405, 0); parts.push(painted(brace, iron));

  candidateBenchGeo = merged(parts);
  return candidateBenchGeo;
}

let candidateBinGeo: THREE.BufferGeometry | null = null;

function getBinGeometry(): THREE.BufferGeometry {
  if (candidateBinGeo) return candidateBinGeo;
  const bodyColor: RGB = [0.22, 0.27, 0.24];
  const dark: RGB = [0.1, 0.12, 0.12];
  const band: RGB = [0.5, 0.42, 0.25];
  const parts: THREE.BufferGeometry[] = [];

  const foot = new THREE.CylinderGeometry(0.27, 0.31, 0.12, 7);
  foot.translate(0, 0.1, 0); parts.push(painted(foot, dark));
  const body = new THREE.CylinderGeometry(0.25, 0.21, 0.62, 7);
  body.translate(0, 0.48, 0); parts.push(painted(body, bodyColor));
  const rim = new THREE.CylinderGeometry(0.29, 0.26, 0.13, 7);
  rim.translate(0, 0.855, 0); parts.push(painted(rim, band));
  const mouth = new THREE.CylinderGeometry(0.205, 0.205, 0.03, 7);
  mouth.translate(0, 0.93, 0); parts.push(painted(mouth, dark));
  const lid = new THREE.TorusGeometry(0.25, 0.025, 4, 8);
  lid.rotateX(Math.PI / 2); lid.translate(0, 0.945, 0); parts.push(painted(lid, band));

  candidateBinGeo = merged(parts);
  return candidateBinGeo;
}

let candidateRailingGeo: THREE.BufferGeometry | null = null;

function getRailingGeometry(): THREE.BufferGeometry {
  if (candidateRailingGeo) return candidateRailingGeo;
  const iron: RGB = [0.135, 0.16, 0.16];
  const ironLight: RGB = [0.23, 0.26, 0.25];
  const parts: THREE.BufferGeometry[] = [];

  const post = new THREE.BoxGeometry(0.095, 0.98, 0.095);
  post.translate(0, 0.49, 0); parts.push(painted(post, iron));
  const cap = new THREE.SphereGeometry(0.09, 5, 4);
  cap.translate(0, 1.03, 0); parts.push(painted(cap, ironLight));
  for (const y of [0.95, 0.5]) {
    const rail = new THREE.CylinderGeometry(0.032, 0.032, RAIL_SPACING, 5);
    rail.rotateZ(Math.PI / 2); rail.translate(0, y, 0);
    parts.push(painted(rail, ironLight));
  }
  for (const x of [-0.8, 0, 0.8]) {
    const bar = new THREE.BoxGeometry(0.032, 0.45, 0.032);
    bar.translate(x, 0.725, 0); parts.push(painted(bar, ironLight));
  }

  candidateRailingGeo = merged(parts);
  return candidateRailingGeo;
}

let candidateBollardGeo: THREE.BufferGeometry | null = null;

function getBollardGeometry(): THREE.BufferGeometry {
  if (candidateBollardGeo) return candidateBollardGeo;
  const dark: RGB = [0.14, 0.17, 0.17];
  const band: RGB = [0.72, 0.68, 0.55];
  const parts: THREE.BufferGeometry[] = [];

  const base = new THREE.CylinderGeometry(0.17, 0.2, 0.12, 6);
  base.translate(0, 0.06, 0); parts.push(painted(base, dark));
  const body = new THREE.CylinderGeometry(0.1, 0.135, 0.8, 6);
  body.translate(0, 0.52, 0); parts.push(painted(body, dark));
  const stripe = new THREE.CylinderGeometry(0.112, 0.112, 0.13, 6);
  stripe.translate(0, 0.7, 0); parts.push(painted(stripe, band));
  const top = new THREE.SphereGeometry(0.115, 6, 4);
  top.translate(0, 0.95, 0); parts.push(painted(top, dark));

  candidateBollardGeo = merged(parts);
  return candidateBollardGeo;
}

let furnitureMaterialShared: THREE.MeshLambertMaterial | null = null;

function getFurnitureMaterial(): THREE.MeshLambertMaterial {
  if (!furnitureMaterialShared) {
    furnitureMaterialShared = new THREE.MeshLambertMaterial({ vertexColors: true });
  }
  return furnitureMaterialShared;
}

// ---------------------------------------------------------------------------
// Small deterministic geometry helpers.
// ---------------------------------------------------------------------------

function makeRng(seed: number): () => number {
  let s = seed >>> 0 || 1;
  return () => {
    s = (Math.imul(s, 1664525) + 1013904223) >>> 0;
    return s / 4294967296;
  };
}

function tooClose(list: Placement[], x: number, z: number, radius: number): boolean {
  const r2 = radius * radius;
  for (let i = 0; i < list.length; i++) {
    const dx = list[i].x - x, dz = list[i].z - z;
    if (dx * dx + dz * dz < r2) return true;
  }
  return false;
}

function ringArea(ring: Vec2[]): number {
  let a = 0;
  for (let i = 0, j = ring.length - 1; i < ring.length; j = i++) {
    a += ring[j][0] * ring[i][1] - ring[i][0] * ring[j][1];
  }
  return a * 0.5;
}

function pointInRing(x: number, z: number, ring: Vec2[]): boolean {
  let inside = false;
  for (let i = 0, j = ring.length - 1; i < ring.length; j = i++) {
    const xi = ring[i][0], zi = ring[i][1], xj = ring[j][0], zj = ring[j][1];
    if (((zi > z) !== (zj > z)) && (x < ((xj - xi) * (z - zi)) / (zj - zi) + xi)) inside = !inside;
  }
  return inside;
}

function pointInPolygon(x: number, z: number, poly: RawPolygon): boolean {
  if (!poly || !poly.o || poly.o.length < 3) return false;
  if (!pointInRing(x, z, poly.o)) return false;
  if (poly.h) for (let i = 0; i < poly.h.length; i++) if (pointInRing(x, z, poly.h[i])) return false;
  return true;
}

function segmentDistSq(px: number, pz: number, ax: number, az: number, bx: number, bz: number): number {
  const dx = bx - ax, dz = bz - az;
  const l2 = dx * dx + dz * dz;
  let t = l2 > 1e-9 ? ((px - ax) * dx + (pz - az) * dz) / l2 : 0;
  if (t < 0) t = 0; else if (t > 1) t = 1;
  const qx = ax + dx * t - px, qz = az + dz * t - pz;
  return qx * qx + qz * qz;
}

function ringDistSq(x: number, z: number, ring: Vec2[]): number {
  let best = Infinity;
  for (let i = 0, j = ring.length - 1; i < ring.length; j = i++) {
    const d = segmentDistSq(x, z, ring[j][0], ring[j][1], ring[i][0], ring[i][1]);
    if (d < best) best = d;
  }
  return best;
}

function polygonBoundaryDistSq(poly: RawPolygon, x: number, z: number): number {
  let best = ringDistSq(x, z, poly.o);
  if (poly.h) for (let i = 0; i < poly.h.length; i++) {
    const d = ringDistSq(x, z, poly.h[i]);
    if (d < best) best = d;
  }
  return best;
}

function pathLength(pts: Vec2[]): number {
  let total = 0;
  for (let i = 1; i < pts.length; i++) total += Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]);
  return total;
}

/** Deterministic stations at fixed arc-length spacing, optionally including both caps. */
function stationsFor(pts: Vec2[], spacing: number, phase: number, includeEnds: boolean): Station[] {
  const out: Station[] = [];
  let acc = 0;
  let next = phase;
  let firstUx = 0, firstUz = 0, lastUx = 0, lastUz = 0;
  let found = false;
  for (let i = 0; i < pts.length - 1; i++) {
    const ax = pts[i][0], az = pts[i][1], bx = pts[i + 1][0], bz = pts[i + 1][1];
    const dx = bx - ax, dz = bz - az;
    const len = Math.hypot(dx, dz);
    if (len < 0.01) continue;
    const ux = dx / len, uz = dz / len;
    if (!found) { firstUx = ux; firstUz = uz; found = true; }
    lastUx = ux; lastUz = uz;
    while (next <= acc + len + 1e-6) {
      const t = Math.max(0, Math.min(1, (next - acc) / len));
      out.push({ x: ax + dx * t, z: az + dz * t, ux, uz });
      next += spacing;
    }
    acc += len;
  }
  if (!found) return out;
  if (includeEnds && acc > 1) {
    out.unshift({ x: pts[0][0], z: pts[0][1], ux: firstUx, uz: firstUz });
    const last = pts[pts.length - 1];
    out.push({ x: last[0], z: last[1], ux: lastUx, uz: lastUz });
  }
  return out;
}

// ---------------------------------------------------------------------------
// Water proximity index (uniform grid of water boundary edges).
// ---------------------------------------------------------------------------

interface WaterPoly { poly: RawPolygon; minX: number; maxX: number; minZ: number; maxZ: number; }
interface WaterIndex {
  cell: number;
  buckets: Map<number, number[]>;
  x1: number[]; z1: number[]; x2: number[]; z2: number[];
  polys: WaterPoly[];
}

function gridKey(cx: number, cz: number): number { return (cx + 64) * 4096 + (cz + 64); }

function buildWaterIndex(tile: RawTile): WaterIndex {
  const wi: WaterIndex = { cell: WATER_CELL, buckets: new Map(), x1: [], z1: [], x2: [], z2: [], polys: [] };
  const addRing = (ring: Vec2[]): void => {
    for (let i = 0, j = ring.length - 1; i < ring.length; j = i++) {
      const ax = ring[j][0], az = ring[j][1], bx = ring[i][0], bz = ring[i][1];
      const e = wi.x1.length;
      wi.x1.push(ax); wi.z1.push(az); wi.x2.push(bx); wi.z2.push(bz);
      const cx0 = Math.floor((Math.min(ax, bx) - WATER_LIMIT) / wi.cell);
      const cx1 = Math.floor((Math.max(ax, bx) + WATER_LIMIT) / wi.cell);
      const cz0 = Math.floor((Math.min(az, bz) - WATER_LIMIT) / wi.cell);
      const cz1 = Math.floor((Math.max(az, bz) + WATER_LIMIT) / wi.cell);
      for (let cx = cx0; cx <= cx1; cx++) for (let cz = cz0; cz <= cz1; cz++) {
        const key = gridKey(cx, cz);
        let arr = wi.buckets.get(key);
        if (!arr) { arr = []; wi.buckets.set(key, arr); }
        arr.push(e);
      }
    }
  };
  for (const w of tile.water || []) {
    if (!w || !w.o || w.o.length < 3) continue;
    let minX = Infinity, maxX = -Infinity, minZ = Infinity, maxZ = -Infinity;
    for (const p of w.o) {
      if (p[0] < minX) minX = p[0]; if (p[0] > maxX) maxX = p[0];
      if (p[1] < minZ) minZ = p[1]; if (p[1] > maxZ) maxZ = p[1];
    }
    wi.polys.push({ poly: w, minX, maxX, minZ, maxZ });
    addRing(w.o);
    if (w.h) for (const h of w.h) if (h.length >= 3) addRing(h);
  }
  return wi;
}

function waterEdgeDistSq(wi: WaterIndex, x: number, z: number): number {
  const arr = wi.buckets.get(gridKey(Math.floor(x / wi.cell), Math.floor(z / wi.cell)));
  if (!arr) return Infinity;
  let best = Infinity;
  for (let k = 0; k < arr.length; k++) {
    const e = arr[k];
    const d = segmentDistSq(x, z, wi.x1[e], wi.z1[e], wi.x2[e], wi.z2[e]);
    if (d < best) best = d;
  }
  return best;
}

function isWaterPoint(wi: WaterIndex, x: number, z: number): boolean {
  for (let i = 0; i < wi.polys.length; i++) {
    const w = wi.polys[i];
    if (x < w.minX || x > w.maxX || z < w.minZ || z > w.maxZ) continue;
    if (pointInPolygon(x, z, w.poly)) return true;
  }
  return false;
}

// ---------------------------------------------------------------------------
// Lamps: double-arm cast-iron avenue standards, class 0-4 roads only.
// ---------------------------------------------------------------------------

function collectLamps(tile: RawTile, terrain: TerrainSampler, tx: number, tz: number, ox: number, oz: number): Placement[] {
  const out: Placement[] = [];
  const roads = tile.roads || [];
  const order: number[] = [];
  for (let i = 0; i < roads.length; i++) {
    const c = roads[i]?.c;
    if (typeof c === 'number' && c >= 0 && c <= 4) order.push(i);
  }
  // Spend the budget on the most important (and longest) roads first.
  order.sort((a, b) => ((roads[a].c | 0) - (roads[b].c | 0)) || (pathLength(roads[b].p) - pathLength(roads[a].p)));

  for (const ri of order) {
    if (out.length >= MAX_LAMPS) break;
    const road = roads[ri];
    const pts = road.p || [];
    if (pts.length < 2) continue;
    const cls = Math.max(0, Math.min(4, road.c | 0));
    const spacing = [24, 26, 28, 31, 34][cls];
    const width = Math.max(2, road.w || 4);
    const median = width >= 14; // broad avenues: symmetrical median standard
    const sideOffset = width / 2 + 2.2;
    const seed = hash32(tx, tz, 0x1a000 + ri);
    const phase = ((seed % 997) / 997) * spacing;
    const stations = stationsFor(pts, spacing, phase, true);

    for (let k = 0; k < stations.length && out.length < MAX_LAMPS; k++) {
      const st = stations[k];
      const side = median ? 0 : ((((seed >>> 11) + k) & 1) ? 1 : -1);
      const nx = st.uz, nz = -st.ux;
      const x = st.x + nx * side * sideOffset;
      const z = st.z + nz * side * sideOffset;
      if (x < -2 || z < -2 || x > TILE_SIZE + 2 || z > TILE_SIZE + 2) continue;
      if (tooClose(out, x, z, 5)) continue;
      const y = terrain.heightAt(ox + x, oz + z);
      const yaw = Math.atan2(-nz, nx); // lamp arms lie across the road
      const scale = 0.92 + ((hash32(tx, tz, 0x1b000 + ri * 131 + k) % 13) / 13) * 0.14;
      out.push({ x, y, z, rot: yaw, scale });
    }
  }
  return out;
}

// ---------------------------------------------------------------------------
// Benches + bins inside green polygons.
// ---------------------------------------------------------------------------

function collectBenches(tile: RawTile, terrain: TerrainSampler, tx: number, tz: number, ox: number, oz: number, lamps: Placement[]): { benches: Placement[]; bins: Placement[] } {
  const benches: Placement[] = [];
  const bins: Placement[] = [];
  const greens = tile.green || [];
  const eligible: number[] = [];
  let totalArea = 0;
  for (let i = 0; i < greens.length; i++) {
    const o = greens[i]?.o;
    if (!o || o.length < 3) continue;
    const a = Math.abs(ringArea(o));
    if (a < 350) continue;
    eligible.push(i);
    totalArea += a;
  }
  // Biggest parks first, so the 48-bench budget is spread by area.
  eligible.sort((a, b) => Math.abs(ringArea(greens[b].o)) - Math.abs(ringArea(greens[a].o)));

  for (const gi of eligible) {
    if (benches.length >= MAX_BENCHES) break;
    const g = greens[gi];
    const area = Math.abs(ringArea(g.o));
    const quota = Math.max(1, Math.min(8, Math.round((MAX_BENCHES * area) / Math.max(1, totalArea))));
    let minX = Infinity, maxX = -Infinity, minZ = Infinity, maxZ = -Infinity;
    let cx = 0, cz = 0;
    for (const p of g.o) {
      if (p[0] < minX) minX = p[0]; if (p[0] > maxX) maxX = p[0];
      if (p[1] < minZ) minZ = p[1]; if (p[1] > maxZ) maxZ = p[1];
      cx += p[0]; cz += p[1];
    }
    cx /= g.o.length; cz /= g.o.length;
    const rng = makeRng(hash32(tx, tz, 0x2a000 + gi));
    let made = 0;
    for (let attempt = 0; attempt < quota * 40 && made < quota && benches.length < MAX_BENCHES; attempt++) {
      const x = minX + rng() * (maxX - minX);
      const z = minZ + rng() * (maxZ - minZ);
      if (!pointInPolygon(x, z, g)) continue;
      if (polygonBoundaryDistSq(g, x, z) < 9) continue; // keep 3 m clear of the edge
      if (tooClose(benches, x, z, 7)) continue;
      if (tooClose(lamps, x, z, 2.5)) continue;

      let dx = cx - x, dz = cz - z;
      const dl = Math.hypot(dx, dz);
      const yaw = dl > 0.5 ? Math.atan2(dx, dz) : rng() * Math.PI * 2;
      const scale = 0.92 + rng() * 0.16;
      benches.push({ x, y: terrain.heightAt(ox + x, oz + z), z, rot: yaw, scale });
      made++;

      if (bins.length < MAX_BINS && rng() < 0.62) {
        const sign = rng() < 0.5 ? -1 : 1;
        const bx = x + Math.cos(yaw) * 1.55 * sign;
        const bz = z - Math.sin(yaw) * 1.55 * sign;
        if (pointInPolygon(bx, bz, g) && polygonBoundaryDistSq(g, bx, bz) >= 1 && !tooClose(bins, bx, bz, 2)) {
          bins.push({ x: bx, y: terrain.heightAt(ox + bx, oz + bz), z: bz, rot: rng() * Math.PI * 2, scale: 0.9 + rng() * 0.2 });
        }
      }
    }
  }
  return { benches, bins };
}

// ---------------------------------------------------------------------------
// Embankment railings + bollards along water-adjacent roads/bridges.
// ---------------------------------------------------------------------------

function collectRailings(tile: RawTile, terrain: TerrainSampler, tx: number, tz: number, ox: number, oz: number, wi: WaterIndex): { rails: Placement[]; bollards: Placement[] } {
  const rails: Placement[] = [];
  const bollards: Placement[] = [];
  const limit2 = WATER_LIMIT * WATER_LIMIT;
  const roads = tile.roads || [];

  const addBollard = (x: number, z: number, yaw: number): void => {
    if (bollards.length >= MAX_BOLLARDS) return;
    if (tooClose(bollards, x, z, 1.2)) return;
    bollards.push({ x, y: terrain.heightAt(ox + x, oz + z), z, rot: yaw, scale: 1 });
  };

  for (let ri = 0; ri < roads.length; ri++) {
    if (rails.length >= MAX_RAILING_POSTS) break;
    const road = roads[ri];
    const pts = road.p || [];
    if (pts.length < 2) continue;
    const width = Math.max(1.5, road.w || 3);
    const off = width / 2 + 1.0;
    const stations = stationsFor(pts, RAIL_SPACING, 0, false);
    if (!stations.length) continue;
    const railStart = rails.length;

    let prevMask = 0;
    let lastMask = 0;
    let lastStation: Station | null = null;
    let lastYaw = 0;

    for (let si = 0; si < stations.length; si++) {
      if (rails.length >= MAX_RAILING_POSTS) break;
      if (rails.length - railStart >= ROAD_RAIL_QUOTA) break;
      const st = stations[si];
      const nx = st.uz, nz = -st.ux;
      const lx = st.x - nx * off, lz = st.z - nz * off;
      const rx = st.x + nx * off, rz = st.z + nz * off;
      const lD = isWaterPoint(wi, lx, lz) ? 0 : waterEdgeDistSq(wi, lx, lz);
      const rD = isWaterPoint(wi, rx, rz) ? 0 : waterEdgeDistSq(wi, rx, rz);

      let mask = 0;
      if (road.b === 1) {
        // Bridge deck: guard both sides while the water is below.
        if (lD <= limit2) mask |= 1;
        if (rD <= limit2) mask |= 2;
      } else if (lD < rD) {
        if (lD <= limit2) mask = 1;
      } else if (rD < lD) {
        if (rD <= limit2) mask = 2;
      } else if (lD <= limit2) {
        mask = 1;
      }

      if (mask !== 0) {
        const yaw = Math.atan2(-st.uz, st.ux);
        if (mask & 1) {
          if (!tooClose(rails, lx, lz, 1.4)) {
            rails.push({ x: lx, y: terrain.heightAt(ox + lx, oz + lz), z: lz, rot: yaw, scale: 1 });
          }
        }
        if (mask & 2) {
          if (!tooClose(rails, rx, rz, 1.4)) {
            rails.push({ x: rx, y: terrain.heightAt(ox + rx, oz + rz), z: rz, rot: yaw, scale: 1 });
          }
        }
        // One bollard where each railing run begins (and at its far end below).
        const fresh = mask & ~prevMask;
        if (fresh) {
          const inset = width / 2 + 0.35;
          if (fresh & 1) addBollard(st.x - nx * inset, st.z - nz * inset, yaw);
          if (fresh & 2) addBollard(st.x + nx * inset, st.z + nz * inset, yaw);
        }
        lastMask = mask; lastStation = st; lastYaw = yaw;
      } else {
        lastMask = 0; lastStation = null;
      }
      prevMask = mask;
    }

    if (lastStation && lastMask) {
      const st = lastStation;
      const nx = st.uz, nz = -st.ux;
      const inset = width / 2 + 0.35;
      if (lastMask & 1) addBollard(st.x - nx * inset, st.z - nz * inset, lastYaw);
      if (lastMask & 2) addBollard(st.x + nx * inset, st.z + nz * inset, lastYaw);
    }
  }
  return { rails, bollards };
}

// ---------------------------------------------------------------------------
// Instancing + public API.
// ---------------------------------------------------------------------------

function addInstances(group: THREE.Group, name: string, geometry: THREE.BufferGeometry, placements: Placement[]): number {
  if (placements.length === 0) return 0;
  const mesh = new THREE.InstancedMesh(geometry, getFurnitureMaterial(), placements.length);
  mesh.name = name;
  mesh.userData.sharedGeometry = true;
  mesh.castShadow = false;
  mesh.receiveShadow = true;
  const dummy = new THREE.Object3D();
  for (let i = 0; i < placements.length; i++) {
    const p = placements[i];
    dummy.position.set(p.x, p.y, p.z);
    dummy.rotation.set(0, p.rot, 0);
    dummy.scale.setScalar(p.scale);
    dummy.updateMatrix();
    mesh.setMatrixAt(i, dummy.matrix);
  }
  mesh.instanceMatrix.setUsage(THREE.StaticDrawUsage);
  mesh.instanceMatrix.needsUpdate = true;
  mesh.computeBoundingSphere();
  group.add(mesh);
  return 1;
}

interface StreetFurnitureStats { lamps: number; benches: number; bins: number; railingPosts: number; bollards: number; drawCalls: number; }

export function buildStreetFurniture(tile: RawTile, terrain: TerrainSampler, tx: number, tz: number): THREE.Group {
  const group = new THREE.Group();
  group.name = 'street_furniture_' + tx + '_' + tz;
  const ox = tx * TILE_SIZE, oz = tz * TILE_SIZE;

  const lamps = collectLamps(tile, terrain, tx, tz, ox, oz);
  const { benches, bins } = collectBenches(tile, terrain, tx, tz, ox, oz, lamps);
  let rails: Placement[] = [];
  let bollards: Placement[] = [];
  if ((tile.water?.length || 0) > 0 && (tile.roads?.length || 0) > 0) {
    const wi = buildWaterIndex(tile);
    if (wi.polys.length > 0) {
      const r = collectRailings(tile, terrain, tx, tz, ox, oz, wi);
      rails = r.rails; bollards = r.bollards;
    }
  }

  let drawCalls = 0;
  drawCalls += addInstances(group, 'street_furniture_lamps', getLampGeometry(), lamps);
  drawCalls += addInstances(group, 'street_furniture_benches', getBenchGeometry(), benches);
  drawCalls += addInstances(group, 'street_furniture_bins', getBinGeometry(), bins);
  drawCalls += addInstances(group, 'street_furniture_railings', getRailingGeometry(), rails);
  drawCalls += addInstances(group, 'street_furniture_bollards', getBollardGeometry(), bollards);

  const stats: StreetFurnitureStats = { lamps: lamps.length, benches: benches.length, bins: bins.length, railingPosts: rails.length, bollards: bollards.length, drawCalls };
  group.userData.streetFurniture = stats;
  return group;
}

export function disposeStreetFurniture(group: THREE.Group): void {
  group.traverse((o) => {
    const m = o as THREE.InstancedMesh;
    if (m.isInstancedMesh) m.dispose();
  });
  group.clear();
  group.removeFromParent();
}
