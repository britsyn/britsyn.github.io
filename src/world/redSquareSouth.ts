/* BIKE MOSCOW 2.0 — Red Square southern/central ensemble (original procedural models).
 *
 * Owner: @bike-14. Adds the three missing icons of Red Square's centre/south end:
 *   - leninMausoleum  (Lenin's Mausoleum with stepped labradorite tiers, 10-column portico,
 *                      red-granite lettering «ЛЕНИН» and flanking tribunes)
 *   - lobnoyeMesto    (Lobnoye Mesto: circular white-stone dais, parapet and south-west stair)
 *   - mininPozharsky  (Monument to Minin and Pozharsky: red-granite pedestal, bas-relief,
 *                      bronze figures, raised sword and shield)
 *
 * Coordinates and orientation come from the real OSM objects:
 *   Mausoleum  relation 3272726  -> lat 55.75378, lon 37.61997, facing +Z toward the square
 *   Lobnoye    relation 3226496  -> lat 55.75323, lon 37.62250, stairs toward SW
 *   Monument   node     995935368 -> lat 55.75280, lon 37.62262, direction 312°
 *
 * Conventions match src/world/landmarks.ts: metres, +X east, -Z north, +Y up;
 * every model is merged per material, centred on the origin in X/Z and grounded at y = 0.
 * No external assets; geometry is deterministic (no RNG needed).
 */

import * as THREE from 'three';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
import { latLonToWorld } from '../geo/coords';
import type { Vec2 } from '../types';

const PI = Math.PI;
const TAU = Math.PI * 2;

export type RedSquareSouthKind = 'leninMausoleum' | 'lobnoyeMesto' | 'mininPozharsky';

export const RED_SQUARE_SOUTH_APPROX_HEIGHT: Record<RedSquareSouthKind, number> = {
  leninMausoleum: 12.4,
  lobnoyeMesto: 2.6,
  mininPozharsky: 8.8,
};

/** Real-world placement of the three models (shared with the collision polygons below). */
export const RED_SQUARE_SOUTH_SITES = {
  leninMausoleum: { lat: 55.75378, lon: 37.61997, heading: 2.476, halfW: 18.4, halfD: 9.2 },
  lobnoyeMesto: { lat: 55.75323, lon: 37.62250, heading: -0.635, radius: 7.2 },
  mininPozharsky: { lat: 55.75280, lon: 37.62262, heading: -2.304, radius: 2.15 },
} as const;

// ---------------------------------------------------------------- procedural detail maps

const TEX_CACHE = new Map<string, { map: THREE.Texture | null; bump: THREE.Texture | null }>();

type DetailKind = 'granite-black' | 'granite-red' | 'stone-white' | 'bronze';

function seedRng(seed: number): () => number {
  let a = seed >>> 0;
  return () => { a = (a + 0x6d2b79f5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
}

function coarseField(size: number, cells: number, seed: number): Float32Array {
  const rng = seedRng(seed); const grid = new Float32Array(cells * cells);
  for (let i = 0; i < grid.length; i++) grid[i] = rng();
  const out = new Float32Array(size * size);
  const g = (ix: number, iy: number): number => grid[((iy % cells) + cells) % cells * cells + (((ix % cells) + cells) % cells)];
  for (let y = 0; y < size; y++) for (let x = 0; x < size; x++) {
    const fx = (x / size) * cells, fy = (y / size) * cells;
    const x0 = Math.floor(fx), y0 = Math.floor(fy); const tx = fx - x0, ty = fy - y0;
    const sx = tx * tx * (3 - 2 * tx), sy = ty * ty * (3 - 2 * ty);
    const a = g(x0, y0) + (g(x0 + 1, y0) - g(x0, y0)) * sx;
    const b = g(x0, y0 + 1) + (g(x0 + 1, y0 + 1) - g(x0, y0 + 1)) * sx;
    out[y * size + x] = a + (b - a) * sy;
  }
  return out;
}

/**
 * Small seamless procedural albedo + bump maps for the polished granites, white limestone and
 * bronze patina. Average value is ~1.0 so the tuned material colours (and shade legibility)
 * stay intact; only the surface gets flecks / mottling / micro-relief. Node-safe: outside a
 * DOM these return null and the models keep their flat colours.
 */
function makeDetailTexture(kind: DetailKind): { map: THREE.Texture | null; bump: THREE.Texture | null } {
  const cached = TEX_CACHE.get(kind); if (cached) return cached;
  const none = { map: null, bump: null };
  if (typeof document === 'undefined') { TEX_CACHE.set(kind, none); return none; }
  const SIZE = 256;
  const canvas = document.createElement('canvas'); canvas.width = SIZE; canvas.height = SIZE;
  const bumpCanvas = document.createElement('canvas'); bumpCanvas.width = SIZE; bumpCanvas.height = SIZE;
  const ctx = canvas.getContext('2d'); const bctx = bumpCanvas.getContext('2d');
  if (!ctx || !bctx) { TEX_CACHE.set(kind, none); return none; }
  const img = ctx.createImageData(SIZE, SIZE); const bimg = bctx.createImageData(SIZE, SIZE);
  const rng = seedRng(kind.length * 7919 + 13);
  const coarseA = coarseField(SIZE, 6, 101); const coarseB = coarseField(SIZE, 16, 202);
  const c01 = (v: number): number => (v < 0 ? 0 : v > 1 ? 1 : v);
  for (let i = 0; i < SIZE * SIZE; i++) {
    const ca = coarseA[i] - 0.5, cb = coarseB[i] - 0.5; const r = rng(), r2 = rng();
    let v = 1.0, tr = 1, tg = 1, tb = 1, bump = 0.5;
    if (kind === 'granite-black') {
      v = 1.0 + ca * 0.14 + cb * 0.07 + (r - 0.5) * 0.28;
      if (r2 < 0.03) { v += 0.30; tr = 0.86; tg = 0.93; tb = 1.08; } // labradorite flash
      else if (r2 < 0.06) v -= 0.26;
      bump = 0.5 + (r - 0.5) * 0.42 + ca * 0.24;
    } else if (kind === 'granite-red') {
      v = 1.0 + ca * 0.15 + cb * 0.05 + (r - 0.5) * 0.26;
      if (r2 < 0.05) { v += 0.26; tr = 1.06; tg = 0.92; tb = 0.9; } else if (r2 < 0.10) v -= 0.24;
      bump = 0.5 + (r - 0.5) * 0.36 + ca * 0.28;
    } else if (kind === 'stone-white') {
      v = 1.0 + ca * 0.075 + cb * 0.05 + (r - 0.5) * 0.06;
      if (r2 < 0.02) v -= 0.12;
      tr = 1.0; tg = 0.985; tb = 0.955;
      bump = 0.5 + ca * 0.35 + cb * 0.2 + (r - 0.5) * 0.1;
    } else {
      v = 1.0 + ca * 0.16 + cb * 0.1 + (r - 0.5) * 0.07;
      tr = 0.94; tg = 1.02; tb = 0.93;
      if (r2 < 0.04) { v += 0.12; tr = 1.05; tg = 1.0; tb = 0.95; }
      bump = 0.5 + cb * 0.4 + (r - 0.5) * 0.12;
    }
    v = c01(v); const o = i * 4;
    img.data[o] = Math.round(255 * c01(v * tr));
    img.data[o + 1] = Math.round(255 * c01(v * tg));
    img.data[o + 2] = Math.round(255 * c01(v * tb));
    img.data[o + 3] = 255;
    const bv = Math.round(255 * c01(bump));
    bimg.data[o] = bv; bimg.data[o + 1] = bv; bimg.data[o + 2] = bv; bimg.data[o + 3] = 255;
  }
  ctx.putImageData(img, 0, 0); bctx.putImageData(bimg, 0, 0);
  const map = new THREE.CanvasTexture(canvas);
  map.name = 'rs_' + kind + '_diff'; map.colorSpace = THREE.SRGBColorSpace;
  map.wrapS = map.wrapT = THREE.RepeatWrapping; map.anisotropy = 4;
  const bump = new THREE.CanvasTexture(bumpCanvas);
  bump.name = 'rs_' + kind + '_bump'; bump.colorSpace = THREE.NoColorSpace;
  bump.wrapS = bump.wrapT = THREE.RepeatWrapping; bump.anisotropy = 4;
  const res = { map, bump };
  TEX_CACHE.set(kind, res);
  return res;
}

/** Box-projected UVs in metres (same projection as landmarkMaterials) so texel density is constant. */
function applyBoxUVs(geometry: THREE.BufferGeometry, tile: number): void {
  const pos = geometry.getAttribute('position'); const nor = geometry.getAttribute('normal');
  if (!pos || !nor) return;
  const uv = new Float32Array(pos.count * 2); const inv = 1 / tile;
  for (let i = 0; i < pos.count; i++) {
    const nx = nor.getX(i), ny = nor.getY(i), nz = nor.getZ(i);
    const x = pos.getX(i), y = pos.getY(i), z = pos.getZ(i);
    let u: number, v: number;
    if (Math.abs(ny) > 0.72) { u = x * inv; v = z * inv; }
    else { const l = Math.hypot(nx, nz) || 1; const tx = nz / l, tz = -nx / l; u = (x * tx + z * tz) * inv; v = y * inv; }
    uv[i * 2] = u; uv[i * 2 + 1] = v;
  }
  geometry.setAttribute('uv', new THREE.BufferAttribute(uv, 2));
}

// ---------------------------------------------------------------- materials

type PaintOpts = { roughness?: number; metalness?: number; emissive?: number; emissiveIntensity?: number; tex?: DetailKind; tile?: number };
const materialCache = new Map<string, THREE.MeshStandardMaterial>();

function paint(name: string, color: number, o: PaintOpts = {}): THREE.MeshStandardMaterial {
  const key = name;
  let m = materialCache.get(key);
  if (m) return m;
  m = new THREE.MeshStandardMaterial({
    color,
    roughness: o.roughness ?? 0.6,
    metalness: o.metalness ?? 0,
    emissive: o.emissive ?? 0x000000,
    emissiveIntensity: o.emissiveIntensity ?? 0,
  });
  m.name = 'rs_' + name;
  if (o.tex) {
    const t = makeDetailTexture(o.tex);
    if (t.map) { m.map = t.map; m.userData.tile = o.tile ?? 1.6; }
    if (t.bump) { m.bumpMap = t.bump; m.bumpScale = 0.045; }
  }
  materialCache.set(key, m);
  return m;
}

// Slightly lifted albedo and low metalness: the square scene has no env map, and the Mausoleum's
// Red-Square-facing side is mostly in afternoon shade. High metalness / near-black albedo made the
// whole building read as a black silhouette; these values keep polished-granite character while
// remaining legible under ambient + hemisphere light.
const M = {
  blackGranite: paint('blackGranite', 0x4d4b55, { roughness: 0.42, metalness: 0.08, emissive: 0x2a2f3a, emissiveIntensity: 0.7, tex: 'granite-black', tile: 1.8 }),
  blackGraniteSoft: paint('blackGraniteSoft', 0x5e5c68, { roughness: 0.48, metalness: 0.06, emissive: 0x282b35, emissiveIntensity: 0.65, tex: 'granite-black', tile: 1.8 }),
  redGranite: paint('redGranite', 0xb04442, { roughness: 0.46, metalness: 0.05, emissive: 0x341012, emissiveIntensity: 0.55, tex: 'granite-red', tile: 1.6 }),
  redGraniteDark: paint('redGraniteDark', 0x8c3437, { roughness: 0.5, metalness: 0.04, emissive: 0x270d0e, emissiveIntensity: 0.5, tex: 'granite-red', tile: 1.6 }),
  redGraniteLight: paint('redGraniteLight', 0xd05a52, { roughness: 0.44, metalness: 0.05, emissive: 0x3c1414, emissiveIntensity: 0.55, tex: 'granite-red', tile: 1.6 }),
  letterRed: paint('letterRed', 0xb8342c, { roughness: 0.46, metalness: 0.04, emissive: 0x4a0d09, emissiveIntensity: 0.19 }),
  whiteStone: paint('whiteStone', 0xe2dccb, { roughness: 0.88, tex: 'stone-white', tile: 2.2 }),
  whiteStoneShade: paint('whiteStoneShade', 0xcac3b0, { roughness: 0.9, tex: 'stone-white', tile: 2.2 }),
  whiteStoneWarm: paint('whiteStoneWarm', 0xefe8d6, { roughness: 0.86, tex: 'stone-white', tile: 2.2 }),
  bronze: paint('bronze', 0x55695b, { roughness: 0.52, metalness: 0.32, tex: 'bronze', tile: 1.0 }),
  bronzeLight: paint('bronzeLight', 0x78906f, { roughness: 0.48, metalness: 0.3, tex: 'bronze', tile: 1.0 }),
  bronzeDark: paint('bronzeDark', 0x37453c, { roughness: 0.58, metalness: 0.28, tex: 'bronze', tile: 1.0 }),
  pedestalGranite: paint('pedestalGranite', 0xa36a64, { roughness: 0.48, metalness: 0.05, emissive: 0x280e0e, emissiveIntensity: 0.45, tex: 'granite-red', tile: 1.5 }),
  pedestalTop: paint('pedestalTop', 0xb87e76, { roughness: 0.46, metalness: 0.05, emissive: 0x2c1010, emissiveIntensity: 0.45, tex: 'granite-red', tile: 1.5 }),
  gold: paint('gold', 0xe0b858, { roughness: 0.36, metalness: 0.45 }),
  door: paint('door', 0x1a1f24, { roughness: 0.48, metalness: 0.1 }),
  plaque: paint('plaque', 0x242229, { roughness: 0.45, metalness: 0.1 }),
};

// ---------------------------------------------------------------- labradorite cladding (mausoleum)
//
// Polished black labradorite reads as a flat grey box without surface detail. This
// procedural 2.4 m tile bakes the lifted albedo into a dark slate base with soft
// blue/teal/gold labradorescence clusters, fine mineral glints and staggered polished
// cladding joints (4 courses of 0.6 m per tile). The mausoleum's black granite meshes
// get metre-scaled box UVs so the courses stay horizontal on the tiers, columns and
// plinth; in Node (no canvas) the materials keep their flat colour.

const LABRADORITE_TILE = 2.4;

function labradoriteMap(baseCss: string, seed: number): THREE.CanvasTexture | null {
  if (typeof document === 'undefined') return null;
  const c = document.createElement('canvas'); c.width = c.height = 256;
  const g = c.getContext('2d'); if (!g) return null;
  g.fillStyle = baseCss; g.fillRect(0, 0, 256, 256);
  let s = (Math.imul(seed, 0x9e3779b1) + 0x1234567) >>> 0;
  const rnd = (): number => { s = (Math.imul(s, 1664525) + 1013904223) >>> 0; return s / 4294967296; };
  const cols = ['#5d7ea6', '#3f8f96', '#a39152', '#7c80ad', '#b0bccc'];
  for (let k = 0; k < 7; k++) {
    const cx = rnd() * 256, cy = rnd() * 256, r = 36 + rnd() * 64, col = cols[k % cols.length];
    const grd = g.createRadialGradient(cx, cy, 0, cx, cy, r);
    grd.addColorStop(0, col + '70'); grd.addColorStop(1, col + '00');
    g.fillStyle = grd; g.fillRect(0, 0, 256, 256);
  }
  // Long, low labradorescence streaks: the polished face catches bands of sky light.
  for (let k = 0; k < 5; k++) {
    const cx = rnd() * 256, cy = rnd() * 256;
    g.save(); g.translate(cx, cy); g.rotate((rnd() - 0.5) * 0.24); g.scale(2.6, 0.55);
    const grd = g.createRadialGradient(0, 0, 0, 0, 0, 44);
    grd.addColorStop(0, 'rgba(158,186,218,0.30)'); grd.addColorStop(1, 'rgba(158,186,218,0)');
    g.fillStyle = grd; g.fillRect(-44, -44, 88, 88); g.restore();
  }
  for (let i = 0; i < 1100; i++) {
    const x = rnd() * 256, y = rnd() * 256, b = rnd();
    g.fillStyle = b < 0.5 ? 'rgba(160,175,195,0.32)' : (b < 0.8 ? 'rgba(80,120,150,0.28)' : 'rgba(170,150,95,0.26)');
    g.fillRect(x, y, 1 + rnd() * 2, 1 + rnd() * 2);
  }
  // Polished cladding joints: 4 courses of 0.6 m, staggered verticals.
  for (let r = 0; r < 4; r++) {
    const y = r * 64;
    g.strokeStyle = 'rgba(16,16,22,0.72)'; g.lineWidth = 2;
    g.beginPath(); g.moveTo(0, y + 0.5); g.lineTo(256, y + 0.5); g.stroke();
    g.strokeStyle = 'rgba(255,255,255,0.10)'; g.lineWidth = 1.5;
    g.beginPath(); g.moveTo(0, y + 2.5); g.lineTo(256, y + 2.5); g.stroke();
    g.strokeStyle = 'rgba(16,16,22,0.5)'; g.lineWidth = 2;
    for (let x = (r % 2) * 64; x < 256; x += 128) { g.beginPath(); g.moveTo(x % 256 + 0.5, y); g.lineTo(x % 256 + 0.5, y + 64); g.stroke(); }
  }
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace; t.wrapS = t.wrapT = THREE.RepeatWrapping; t.anisotropy = 4; t.needsUpdate = true;
  return t;
}

(function applyLabradoriteMaterials(): void {
  const t1 = labradoriteMap('#5c5b6e', 11);
  if (t1) { M.blackGranite.map = t1; M.blackGranite.color.set(0xffffff); M.blackGranite.needsUpdate = true; }
  const t2 = labradoriteMap('#6c6a80', 23);
  if (t2) { M.blackGraniteSoft.map = t2; M.blackGraniteSoft.color.set(0xffffff); M.blackGraniteSoft.needsUpdate = true; }
})();

/** Box-projected UVs in metres (u horizontal along the wall, v vertical) for polished cladding. */
function applyMetreBoxUV(geo: THREE.BufferGeometry, tile: number): void {
  const pos = geo.getAttribute('position'); const nor = geo.getAttribute('normal');
  if (!pos || !nor) return;
  const uv = new Float32Array(pos.count * 2); const inv = 1 / tile;
  for (let i = 0; i < pos.count; i++) {
    const nx = nor.getX(i), ny = nor.getY(i), nz = nor.getZ(i);
    const x = pos.getX(i), y = pos.getY(i), z = pos.getZ(i);
    let u: number, v: number;
    if (Math.abs(ny) > 0.72) { u = x * inv; v = z * inv; }
    else { const l = Math.hypot(nx, nz) || 1; const tx = nz / l, tz = -nx / l; u = (x * tx + z * tz) * inv; v = y * inv; }
    uv[i * 2] = u; uv[i * 2 + 1] = v;
  }
  geo.setAttribute('uv', new THREE.BufferAttribute(uv, 2));
}

// ---------------------------------------------------------------- builder

type Mat = THREE.Material;

class SB {
  private layers = new Map<Mat, THREE.BufferGeometry[]>();
  triangles = 0;

  add(geo: THREE.BufferGeometry, mat: Mat): void {
    const g = geo.index ? geo.toNonIndexed() : geo;
    if (!g.getAttribute('normal')) g.computeVertexNormals();
    const bucket = this.layers.get(mat);
    if (bucket) bucket.push(g); else this.layers.set(mat, [g]);
    this.triangles += g.getAttribute('position').count / 3;
  }

  finish(name: string): THREE.Group {
    const group = new THREE.Group();
    group.name = 'landmark:' + name;
    for (const [material, geos] of this.layers) {
      const merged = mergeGeometries(geos, false);
      if (!merged) throw new Error('RedSquareSouth merge failed: ' + name);
      for (const g of geos) g.dispose();
      const std = material as THREE.MeshStandardMaterial;
      const tile = std.userData && std.userData.tile as number | undefined;
      if (tile && std.map) applyBoxUVs(merged, tile);
      const mesh = new THREE.Mesh(merged, material);
      mesh.name = name + ':' + material.name;
      mesh.castShadow = true;
      mesh.receiveShadow = true;
      group.add(mesh);
    }
    const box = new THREE.Box3().setFromObject(group);
    const cx = (box.min.x + box.max.x) / 2;
    const cz = (box.min.z + box.max.z) / 2;
    // Geometry is authored with its architectural base at y = 0; a terrain-fit foundation skirt
    // may extend below 0 (to embed the downhill side into sloped ground). In that case keep the
    // base at y = 0 and report the architectural height above the base.
    const skirted = box.min.y < -0.05;
    const lift = skirted ? 0 : -box.min.y;
    for (const child of group.children) {
      const mesh = child as THREE.Mesh;
      mesh.geometry.translate(-cx, lift, -cz);
      mesh.geometry.computeBoundingBox();
      mesh.geometry.computeBoundingSphere();
    }
    group.userData.height = Math.round((box.max.y - (skirted ? 0 : box.min.y)) * 100) / 100;
    group.userData.footprint = [
      Math.round((box.max.x - box.min.x) * 100) / 100,
      Math.round((box.max.z - box.min.z) * 100) / 100,
    ];
    group.userData.triangles = Math.round(this.triangles);
    return group;
  }
}

// ---------------------------------------------------------------- primitives

function addBox(b: SB, mat: Mat, w: number, h: number, d: number, x: number, y0: number, z: number, ry = 0): void {
  const g = new THREE.BoxGeometry(w, h, d);
  if (ry !== 0) g.rotateY(ry);
  g.translate(x, y0 + h / 2, z);
  b.add(g, mat);
}

function addCyl(b: SB, mat: Mat, rTop: number, rBot: number, h: number, x: number, y0: number, z: number, seg = 24, open = false): void {
  const g = new THREE.CylinderGeometry(rTop, rBot, h, seg, 1, open);
  g.translate(x, y0 + h / 2, z);
  b.add(g, mat);
}

/** Vertical cylinder covering an angular slice (theta = 0 at +Z, increasing toward +X). */

/** Rounded/bevelled box: softer polished edges that catch light, instead of razor-sharp corners. */
function addRoundedBox(b: SB, mat: Mat, w: number, h: number, d: number, x: number, y0: number, z: number, radius = 0.08, segments = 2, ry = 0): void {
  const r = Math.max(0.005, Math.min(radius, Math.min(w, h, d) * 0.44));
  const g = new RoundedBoxGeometry(w, h, d, segments, r);
  if (ry !== 0) g.rotateY(ry);
  g.translate(x, y0 + h / 2, z);
  b.add(g, mat);
}

/** Smooth capsule limb between two joints (rounded ends, higher radial segments than a cylinder). */
function addLimb(b: SB, mat: Mat, r1: number, r2: number, x1: number, y1: number, z1: number, x2: number, y2: number, z2: number, radialSeg = 14, capSeg = 6): void {
  const ax = x2 - x1, ay = y2 - y1, az = z2 - z1; const len = Math.hypot(ax, ay, az); if (len < 1e-4) return;
  const r = (r1 + r2) / 2;
  const g = new THREE.CapsuleGeometry(r, Math.max(0.02, len), capSeg, radialSeg);
  const q = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), new THREE.Vector3(ax, ay, az).normalize());
  g.applyQuaternion(q);
  g.translate((x1 + x2) / 2, (y1 + y2) / 2, (z1 + z2) / 2);
  b.add(g, mat);
}

/** Torus moulding/ring at a position, tileable as a belt course, rim or wreath. */
function addTorus(b: SB, mat: Mat, radius: number, tube: number, x: number, y: number, z: number, radialSeg = 10, tubularSeg = 36, rx = Math.PI / 2, ry = 0, rz = 0): void {
  const g = new THREE.TorusGeometry(radius, tube, radialSeg, tubularSeg);
  if (rx !== 0) g.rotateX(rx);
  if (ry !== 0) g.rotateY(ry);
  if (rz !== 0) g.rotateZ(rz);
  g.translate(x, y, z);
  b.add(g, mat);
}

function addCylArc(b: SB, mat: Mat, rTop: number, rBot: number, h: number, y0: number, thetaStart: number, thetaLen: number, seg: number): void {
  const g = new THREE.CylinderGeometry(rTop, rBot, h, Math.max(2, Math.round(seg)), 1, true, thetaStart, thetaLen);
  g.translate(0, y0 + h / 2, 0);
  b.add(g, mat);
}

function addSphere(b: SB, mat: Mat, r: number, x: number, y: number, z: number, ws = 18, hs = 12, sx = 1, sy = 1, sz = 1): void {
  const g = new THREE.SphereGeometry(r, ws, hs);
  if (sx !== 1 || sy !== 1 || sz !== 1) g.scale(sx, sy, sz);
  g.translate(x, y, z);
  b.add(g, mat);
}

function addCone(b: SB, mat: Mat, r: number, h: number, x: number, y0: number, z: number, seg = 16): void {
  const g = new THREE.ConeGeometry(r, h, seg);
  g.translate(x, y0 + h / 2, z);
  b.add(g, mat);
}

function addCylinderBetween(b: SB, mat: Mat, r1: number, r2: number, x1: number, y1: number, z1: number, x2: number, y2: number, z2: number, seg = 12): void {
  const ax = x2 - x1, ay = y2 - y1, az = z2 - z1;
  const len = Math.hypot(ax, ay, az); if (len < 1e-4) return;
  const g = new THREE.CylinderGeometry(r2, r1, len, seg, 1, false);
  const q = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), new THREE.Vector3(ax, ay, az).normalize());
  g.applyQuaternion(q);
  g.translate((x1 + x2) / 2, (y1 + y2) / 2, (z1 + z2) / 2);
  b.add(g, mat);
}

/** Flat ring segment at height y, theta measured from +Z toward +X. */
function addArcRing(b: SB, mat: Mat, rIn: number, rOut: number, y: number, thetaStart: number, thetaLen: number, seg: number): void {
  // RingGeometry lies in XY with theta from +X; rotate -90° about X maps +Y -> -Z, so build then rotate and offset.
  const g = new THREE.RingGeometry(rIn, rOut, Math.max(2, Math.round(seg)), 1, thetaStart + PI / 2, thetaLen);
  g.rotateX(-PI / 2);
  // After rotateX(-PI/2): (x, y, 0) -> (x, 0, -y). To put theta=0 at +Z we need an extra PI rotation? Verified: ring theta=90° is +Y -> -Z.
  g.rotateY(PI);
  g.translate(0, y, 0);
  b.add(g, mat);
}

function addDisc(b: SB, mat: Mat, r: number, x: number, y: number, z: number, seg = 32): void {
  const g = new THREE.CircleGeometry(r, seg);
  g.rotateX(-PI / 2);
  g.translate(x, y, z);
  b.add(g, mat);
}

/** Raised letter built from rectangular strokes (no canvases, works in Node too). */
function addBlockLetter(b: SB, mat: Mat, ch: string, x0: number, y0: number, w: number, h: number, stroke: number, depth: number, z: number): void {
  const add = (bx: number, by0: number, bw: number, bh: number, angle = 0): void => {
    const g = new THREE.BoxGeometry(bw, bh, depth);
    if (angle !== 0) g.rotateZ(angle);
    g.translate(x0 + bx + bw / 2, y0 + by0 + bh / 2, z);
    b.add(g, mat);
  };
  const s = stroke;
  if (ch === 'Л') {
    // Cyrillic Л: vertical right stem, top bar, and a slanted left leg with a small foot
    // (the old glyph was two verticals + a top bar, which read as «П» -> «ПЕНИН»).
    add(w - s, 0, s, h);
    add(0, h - s, w, s);
    const leg = new THREE.BoxGeometry(s, h, depth);
    leg.rotateZ(0.22);
    leg.translate(x0 + s * 0.55 + Math.sin(0.22) * h * 0.5, y0 + h / 2, z);
    b.add(leg, mat);
    add(0, 0, s * 1.9, s); // short foot at the bottom-left
  } else if (ch === 'Е') {
    add(0, 0, s, h);
    add(0, h - s, w, s);
    add(0, h / 2 - s / 2, w * 0.82, s);
    add(0, 0, w, s);
  } else if (ch === 'Н') {
    add(0, 0, s, h);
    add(w - s, 0, s, h);
    add(0, h / 2 - s / 2, w, s);
  } else if (ch === 'И') {
    add(0, 0, s, h);
    add(w - s, 0, s, h);
    // Diagonal from bottom-left to top-right.
    const dx = w - s, dy = h - s;
    const len = Math.hypot(dx, dy) + s * 0.5;
    const ang = Math.atan2(dx, dy);
    const g = new THREE.BoxGeometry(s, len, depth);
    g.rotateZ(-ang);
    g.translate(x0 + w / 2, y0 + h / 2, z);
    b.add(g, mat);
  } else if (ch === ' ' || ch === '\u00a0') {
    // nothing
  } else {
    // Fallback bar for unknown glyphs.
    add(0, 0, w, s);
  }
}

function addBlockText(b: SB, mat: Mat, text: string, cx: number, y0: number, letterH: number, letterW: number, stroke: number, gap: number, depth: number, z: number): void {
  const total = text.length * letterW + Math.max(0, text.length - 1) * gap;
  let x = cx - total / 2;
  for (const ch of text) {
    if (ch !== ' ') addBlockLetter(b, mat, ch, x, y0, letterW, letterH, stroke, depth, z);
    x += letterW + gap;
  }
}

// ---------------------------------------------------------------- Lenin Mausoleum

function buildLeninMausoleum(b: SB): void {
  // Local frame: X runs along the facade, +Z faces Red Square (north-east), y = 0 at ground.
  // Terrain-fit foundation footing: extends 1.6 m below the architectural base so the downhill
  // (terrain gap ~0.54 m at the low corner) never shows air under the plinth; buried on the high side.
  addRoundedBox(b, M.redGraniteDark, 39.6, 1.6, 34.3, 0, -1.6, -7.2, 0.08, 2);
  const bodyW = 24;
  const bodyD = 14;
  const bodyFront = bodyD / 2; // z = +7

  // Stepped red-granite plinth (three broad steps leading up to the portico).
  addRoundedBox(b, M.redGraniteDark, 31.5, 0.32, 18.6, 0, 0, 0.4, 0.09, 2);
  addRoundedBox(b, M.redGranite, 29.0, 0.32, 17.4, 0, 0.32, 0.5, 0.08, 2);
  addRoundedBox(b, M.redGranite, 26.8, 0.3, 16.2, 0, 0.64, 0.6, 0.08, 2);
  const plinthTop = 0.94;

  // Main lower tier — polished black labradorite.
  addRoundedBox(b, M.blackGranite, bodyW, 5.56, bodyD, 0, plinthTop, 0, 0.14, 2);
  // Subtle red-granite band above the lower tier.
  addRoundedBox(b, M.redGraniteDark, bodyW + 0.5, 0.38, bodyD + 0.5, 0, plinthTop + 5.56, 0, 0.08, 2);

  // Entrance portal on the facade behind the colonnade.
  addBox(b, M.plaque, 3.1, 4.6, 0.22, 0, plinthTop, bodyFront + 0.06);
  addBox(b, M.door, 2.3, 3.85, 0.16, 0, plinthTop + 0.08, bodyFront + 0.19);
  addBox(b, M.redGraniteLight, 4.2, 0.36, 0.5, 0, plinthTop + 4.5, bodyFront + 0.18);
  addBox(b, M.redGraniteLight, 0.5, 4.7, 0.5, -1.9, plinthTop, bodyFront + 0.18);
  addBox(b, M.redGraniteLight, 0.5, 4.7, 0.5, 1.9, plinthTop, bodyFront + 0.18);
  // Bronze door handles and vertical door seam.
  addBox(b, M.bronzeLight, 0.08, 3.6, 0.08, 0, plinthTop + 0.2, bodyFront + 0.29);
  addBox(b, M.bronzeLight, 0.07, 0.9, 0.1, -0.35, plinthTop + 1.6, bodyFront + 0.29);
  addBox(b, M.bronzeLight, 0.07, 0.9, 0.1, 0.35, plinthTop + 1.6, bodyFront + 0.29);

  // Ten-column black labradorite portico (5 columns either side of a wide central portal).
  // A darker recessed wall plane behind the columns gives the colonnade relief in flat shade.
  addBox(b, M.plaque, 23.5, 4.35, 0.08, 0, plinthTop + 0.34, bodyFront + 0.02);
  const colZ = bodyFront + 0.34;
  for (const side of [-1, 1]) {
    for (let i = 0; i < 5; i++) {
      const x = side * (1.92 + i * 2.2);
      addRoundedBox(b, M.blackGraniteSoft, 1.2, 0.38, 1.2, x, plinthTop, colZ, 0.07, 2); // base
      addRoundedBox(b, M.blackGranite, 0.86, 4.42, 0.86, x, plinthTop + 0.38, colZ, 0.13, 2); // shaft
      addRoundedBox(b, M.blackGraniteSoft, 1.12, 0.34, 1.12, x, plinthTop + 4.8, colZ, 0.07, 2); // capital
      addRoundedBox(b, M.blackGranite, 1.32, 0.14, 1.32, x, plinthTop + 5.14, colZ, 0.04, 1); // abacus
    }
  }
  const porticoTop = plinthTop + 5.28;

  // Entablature and black frieze with the red-granite inscription «ЛЕНИН».
  addRoundedBox(b, M.redGraniteDark, 25.4, 1.06, 2.1, 0, porticoTop, bodyFront - 0.02, 0.09, 2);
  addRoundedBox(b, M.redGranite, 25.8, 0.22, 2.4, 0, porticoTop + 1.06, bodyFront - 0.02, 0.07, 2);
  const friezeZ = bodyFront + 1.05;
  addBox(b, M.plaque, 8.9, 1.34, 0.16, 0, porticoTop + 0.08, friezeZ);
  addBlockText(b, M.letterRed, 'ЛЕНИН', 0, porticoTop + 0.2, 1.0, 0.74, 0.17, 0.33, 0.16, friezeZ + 0.11);
  // Thin gold frame around the inscription plaque.
  addBox(b, M.gold, 9.1, 0.07, 0.12, 0, porticoTop + 1.47, friezeZ + 0.02);
  addBox(b, M.gold, 9.1, 0.07, 0.12, 0, porticoTop + 0.02, friezeZ + 0.02);

  // Flanking grandstand tribunes — stepped dark-red granite with black granite caps.
  for (const side of [-1, 1]) {
    // Inner tier (tallest, next to the body).
    addRoundedBox(b, M.redGranite, 3.0, 4.1, 13.4, side * 13.5, plinthTop - 0.3, -0.3, 0.09, 2);
    addRoundedBox(b, M.blackGranite, 3.16, 0.24, 13.56, side * 13.5, plinthTop + 3.8, -0.3, 0.06, 2);
    // Middle tier.
    addRoundedBox(b, M.redGraniteDark, 2.4, 2.9, 12.4, side * 16.16, plinthTop - 0.3, -0.5, 0.08, 2);
    addRoundedBox(b, M.blackGranite, 2.56, 0.22, 12.56, side * 16.16, plinthTop + 2.6, -0.5, 0.06, 2);
    // Outer tier.
    addRoundedBox(b, M.redGranite, 1.9, 1.7, 11.2, side * 18.3, plinthTop - 0.3, -0.7, 0.07, 2);
    addRoundedBox(b, M.blackGranite, 2.06, 0.2, 11.36, side * 18.3, plinthTop + 1.4, -0.7, 0.05, 2);
    // Low black balustrade posts along the inner tribune edge.
    for (let i = 0; i < 6; i++) addBox(b, M.blackGraniteSoft, 0.24, 0.72, 0.24, side * 12.0, plinthTop + 3.8, -5.6 + i * 2.1);
    // Front staircase block of the tribune.
    addRoundedBox(b, M.redGraniteDark, 2.8, 1.3, 2.6, side * 13.5, plinthTop - 0.3, 7.4, 0.07, 2);
    addRoundedBox(b, M.redGranite, 2.8, 0.7, 1.6, side * 13.5, plinthTop - 0.3, 9.3, 0.06, 2);
  }

  // Stepped black labradorite pyramid above the entablature.
  // Each step gets a readable red-granite string course (0.32-0.44 m) so the stepped pyramid
  // still separates into tiers from the 110 m canonical mausoleum viewpoint, not a grey box.
  const tier2Y = porticoTop + 1.28;
  addRoundedBox(b, M.redGranite, 20.9, 0.44, 11.4, 0, tier2Y, -0.55, 0.08, 2);
  addRoundedBox(b, M.redGraniteLight, 20.94, 0.08, 11.44, 0, tier2Y + 0.44, -0.55, 0.04, 1);
  addRoundedBox(b, M.blackGranite, 20.5, 2.7, 11.0, 0, tier2Y + 0.52, -0.55, 0.14, 2);
  const tier3Y = tier2Y + 0.52 + 2.7;
  addRoundedBox(b, M.redGranite, 16.6, 0.38, 8.6, 0, tier3Y, -0.95, 0.07, 2);
  addRoundedBox(b, M.redGraniteLight, 16.64, 0.07, 8.64, 0, tier3Y + 0.38, -0.95, 0.035, 1);
  addRoundedBox(b, M.blackGranite, 16.2, 1.2, 8.2, 0, tier3Y + 0.45, -0.95, 0.12, 2);
  const tier4Y = tier3Y + 0.45 + 1.2;
  addRoundedBox(b, M.redGranite, 11.9, 0.32, 5.6, 0, tier4Y, -1.35, 0.06, 2);
  addRoundedBox(b, M.redGraniteLight, 11.94, 0.06, 5.64, 0, tier4Y + 0.32, -1.35, 0.03, 1);
  addRoundedBox(b, M.blackGranite, 11.5, 0.62, 5.2, 0, tier4Y + 0.38, -1.35, 0.1, 2);
  // Thin black coping slab with a warm edge reading against the sky.
  addRoundedBox(b, M.redGraniteDark, 11.8, 0.1, 5.5, 0, tier4Y + 1.0, -1.35, 0.04, 1);

  // Rear retaining wall connecting the mausoleum to the Kremlin wall / necropolis.
  addRoundedBox(b, M.redGraniteDark, 23.0, 3.2, 12.0, 0, plinthTop - 0.3, -13.0, 0.1, 2);
  addRoundedBox(b, M.blackGranite, 23.3, 0.25, 12.3, 0, plinthTop + 2.9, -13.0, 0.06, 2);
  // Small granite curb along the rear terrace.
  addBox(b, M.redGranite, 21.0, 1.8, 5.5, 0, plinthTop - 0.3, -21.5);

  // Four corner lamp standards with warm globes (as seen near the tribunes).
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) {
    const lx = sx * 19.6, lz = sz * 9.6;
    addCyl(b, M.blackGraniteSoft, 0.08, 0.15, 3.4, lx, 0, lz, 16);
    addCyl(b, M.blackGraniteSoft, 0.22, 0.3, 0.18, lx, 0, lz, 16);
    addSphere(b, M.gold, 0.25, lx, 3.55, lz, 20, 12);
    addTorus(b, M.gold, 0.26, 0.035, lx, 3.36, lz, 8, 32);
  }

  // Bronze wreaths laid at the foot of the facade (two low green-bronze rings).
  for (const x of [-6.5, 6.5]) {
    addTorus(b, M.bronzeDark, 0.62, 0.1, x, plinthTop + 0.13, bodyFront + 1.9, 10, 36, PI / 2);
    addTorus(b, M.bronzeDark, 0.34, 0.06, x, plinthTop + 0.18, bodyFront + 1.9, 8, 28, PI / 2);
  }
}

// ---------------------------------------------------------------- Lobnoye Mesto

function buildLobnoyeMesto(b: SB): void {
  // Circular white-stone dais, 13 m across, with a low parapet and a south-west stair.
  // Local +Z is the stair direction.
  const rOuter = 6.6;
  // Terrain-fit white-stone foundation drum: 1.6 m below the base, matching the bottom step radius,
  // so the ~0.5 m terrain drop at the low corner shows masonry instead of a gap.
  addCyl(b, M.whiteStoneShade, rOuter + 1.05, rOuter + 1.1, 1.6, 0, -1.6, 0, 72);
  const yFloor = 1.72;
  const yParapet = 2.42;
  const gapHalf = 0.34; // radians of opening around +Z for the stair

  // Two broad stone steps around the base.
  addCyl(b, M.whiteStoneShade, rOuter + 0.85, rOuter + 1.05, 0.28, 0, 0, 0, 72);
  addCyl(b, M.whiteStone, rOuter + 0.45, rOuter + 0.65, 0.3, 0, 0.28, 0, 72);
  // Projecting belt course between the steps and the retaining wall.
  addArcRing(b, M.whiteStoneWarm, rOuter - 0.12, rOuter + 0.42, 0.6, 0, TAU, 96);

  // Retaining wall (slightly battered).
  addCylArc(b, M.whiteStone, rOuter, rOuter + 0.22, yFloor - 0.58, 0.58, gapHalf, TAU - gapHalf * 2, 96);
  // Top ring of the wall / floor edge.
  addArcRing(b, M.whiteStoneWarm, rOuter - 0.5, rOuter, yFloor, gapHalf, TAU - gapHalf * 2, 96);
  // Inner floor disc.
  addDisc(b, M.whiteStoneShade, rOuter - 0.5, 0, yFloor - 0.02, 0, 72);
  // Decorative concentric inlay in the floor.
  addArcRing(b, M.whiteStone, 2.0, 2.25, yFloor + 0.005, 0, TAU, 72);
  addArcRing(b, M.whiteStone, 4.3, 4.45, yFloor + 0.005, 0, TAU, 72);
  // Carved radial joins in the floor inlay.
  for (let k = 0; k < 16; k++) { const a = (k / 16) * TAU; addBox(b, M.whiteStoneWarm, 0.12, 0.01, 2.3, Math.sin(a) * 3.15, yFloor, Math.cos(a) * 3.15, a); }

  // Parapet wall (outer + inner faces + cap), leaving a gap for the stair.
  const pR0 = rOuter - 0.42;
  const pR1 = rOuter - 0.1;
  addCylArc(b, M.whiteStone, pR1, pR1, yParapet - yFloor, yFloor, gapHalf, TAU - gapHalf * 2, 96);
  addCylArc(b, M.whiteStoneShade, pR0, pR0, yParapet - yFloor, yFloor, gapHalf, TAU - gapHalf * 2, 96);
  addArcRing(b, M.whiteStoneWarm, pR0, pR1, yParapet, gapHalf, TAU - gapHalf * 2, 96);
  // Projecting string course below the parapet cap.
  addArcRing(b, M.whiteStoneWarm, pR0 - 0.12, pR1 + 0.08, yFloor + 0.34, gapHalf, TAU - gapHalf * 2, 96);
  // Inner face visibility fix: duplicate with DoubleSide material? Composite inner arc is FrontSide only;
  // add a second thin arc facing inward using a slightly smaller Radius and inverted winding via material? Keep simple:
  // the outer cylinder's back faces are culled, so add short balusters around the parapet for depth.
  const balCount = 40;
  for (let i = 0; i < balCount; i++) {
    const a = gapHalf + 0.08 + ((TAU - gapHalf * 2 - 0.16) * i) / (balCount - 1);
    const px = Math.sin(a) * (pR0 + pR1) / 2;
    const pz = Math.cos(a) * (pR0 + pR1) / 2;
    addRoundedBox(b, M.whiteStoneWarm, 0.24, 0.32, 0.24, px, yParapet + 0.02, pz, 0.05, 1, a);
    addSphere(b, M.whiteStoneWarm, 0.13, px, yParapet + 0.4, pz, 12, 8);
  }
  // End piers flanking the stair opening.
  for (const side of [-1, 1]) {
    const a = side * (gapHalf + 0.03);
    const px = Math.sin(a) * (rOuter - 0.26);
    const pz = Math.cos(a) * (rOuter - 0.26);
    addRoundedBox(b, M.whiteStoneWarm, 0.8, 1.35, 0.8, px, yFloor, pz, 0.06, 2, a);
    addSphere(b, M.whiteStone, 0.3, px, yFloor + 1.58, pz, 18, 12);
    addCyl(b, M.whiteStoneWarm, 0.24, 0.3, 0.14, px, yFloor + 1.33, pz, 18);
  }

  // South-west stair: 6 stone steps descending outward from the dais.
  const stepW = 4.6;
  let z = rOuter - 0.25;
  for (let i = 0; i < 6; i++) {
    const y = yFloor - (i + 1) * (yFloor / 7);
    const depth = 0.42;
    addRoundedBox(b, i % 2 === 0 ? M.whiteStone : M.whiteStoneShade, stepW - i * 0.08, y, depth, 0, 0, z + depth / 2, 0.035, 1);
    // Low cheek walls on both sides of the flight.
    for (const side of [-1, 1]) addRoundedBox(b, M.whiteStone, 0.36, y + 0.45, depth, side * (stepW / 2 - i * 0.04), 0, z + depth / 2, 0.04, 1);
    z += depth;
  }

  // Central low stone drum base on the dais (historic canopy mount).
  addCyl(b, M.whiteStoneWarm, 0.95, 1.05, 0.18, 0, yFloor, 0, 36);
  addCyl(b, M.whiteStone, 0.52, 0.62, 0.55, 0, yFloor + 0.18, 0, 28);
  addSphere(b, M.whiteStoneWarm, 0.34, 0, yFloor + 0.86, 0, 18, 12, 1, 0.9, 1);
}

// ---------------------------------------------------------------- Minin & Pozharsky

function addBronzeFigureMinin(b: SB, baseY: number): void {
  // Minin stands on the viewer's left (local -X), right arm thrust forward toward the Kremlin.
  // Smooth capsule limbs + drapery folds + facial features: far less angular than box figures.
  const bx = -0.78;
  const s = 1.0;
  // Boots and legs.
  addLimb(b, M.bronze, 0.2 * s, 0.17 * s, bx - 0.21, baseY + 0.2, 0.02, bx - 0.22, baseY + 1.92, 0, 16, 7);
  addLimb(b, M.bronze, 0.2 * s, 0.17 * s, bx + 0.21, baseY + 0.2, -0.02, bx + 0.2, baseY + 1.92, 0, 16, 7);
  addRoundedBox(b, M.bronzeDark, 0.32, 0.26, 0.66, bx - 0.21, baseY, 0.15, 0.07, 2);
  addRoundedBox(b, M.bronzeDark, 0.32, 0.26, 0.66, bx + 0.21, baseY, 0.15, 0.07, 2);
  // Long tunic / kaftan flaring to the hem, with heavy cloth folds.
  addCyl(b, M.bronze, 0.34 * s, 0.5 * s, 1.15, bx, baseY + 1.72, 0, 28);
  for (let k = 0; k < 7; k++) {
    const a = (k / 7) * TAU + 0.3;
    addLimb(b, M.bronzeLight, 0.06, 0.085, bx + Math.sin(a) * 0.47, baseY + 1.78, Math.cos(a) * 0.47, bx + Math.sin(a) * 0.33, baseY + 2.78, Math.cos(a) * 0.33, 10, 5);
  }
  // Belt.
  addCyl(b, M.bronzeDark, 0.41 * s, 0.41 * s, 0.14, bx, baseY + 2.78, 0, 28);
  addRoundedBox(b, M.bronzeLight, 0.16, 0.16, 0.08, bx, baseY + 2.77, 0.36, 0.03, 1);
  // Torso and shoulders.
  addLimb(b, M.bronze, 0.36 * s, 0.43 * s, bx, baseY + 2.86, 0, bx, baseY + 3.6, 0.02, 18, 7);
  addSphere(b, M.bronze, 0.44 * s, bx, baseY + 3.58, 0, 20, 12, 1.15, 0.62, 0.85);
  // Shoulder cloak swept behind, with folds.
  addRoundedBox(b, M.bronzeDark, 0.98, 1.28, 0.26, bx, baseY + 2.48, -0.34, 0.09, 2);
  for (const xx of [-0.3, 0, 0.3]) addLimb(b, M.bronze, 0.07, 0.09, bx + xx, baseY + 1.5, -0.38, bx + xx * 0.8, baseY + 3.6, -0.36, 10, 5);
  // Head, hair, beard, nose and brow.
  addLimb(b, M.bronze, 0.14, 0.15, bx, baseY + 3.86, 0.02, bx, baseY + 4.02, 0.03, 14, 5);
  addSphere(b, M.bronze, 0.19 * s, bx, baseY + 4.05, 0.04, 20, 14);
  addSphere(b, M.bronzeDark, 0.21 * s, bx, baseY + 4.13, -0.02, 20, 12, 1.02, 0.72, 1.02);
  addCone(b, M.bronze, 0.135 * s, 0.38, bx, baseY + 3.78, 0.11, 16);
  addCone(b, M.bronze, 0.045, 0.12, bx, baseY + 4.0, 0.22, 10);
  addRoundedBox(b, M.bronzeDark, 0.2, 0.035, 0.06, bx, baseY + 4.13, 0.21, 0.01, 1);
  // Right arm: extended forward, hand pointing (classic Minin gesture).
  const rSh = [bx - 0.38, baseY + 3.5, 0.06] as const;
  const rEl = [bx - 0.5, baseY + 3.55, 0.62] as const;
  const rHa = [bx - 0.42, baseY + 3.92, 1.12] as const;
  addLimb(b, M.bronze, 0.18, 0.15, rSh[0], rSh[1], rSh[2], rEl[0], rEl[1], rEl[2], 16, 7);
  addSphere(b, M.bronze, 0.15, rEl[0], rEl[1], rEl[2], 14, 10);
  addLimb(b, M.bronze, 0.145, 0.115, rEl[0], rEl[1], rEl[2], rHa[0], rHa[1], rHa[2], 16, 7);
  addSphere(b, M.bronze, 0.125, rHa[0], rHa[1], rHa[2], 16, 12);
  addCylinderBetween(b, M.bronze, 0.05, 0.032, rHa[0], rHa[1], rHa[2], rHa[0], rHa[1] + 0.13, rHa[2] + 0.26, 10);
  // Left arm resting on the sword hilt at his side.
  const lSh = [bx + 0.4, baseY + 3.48, 0.02] as const;
  const lEl = [bx + 0.5, baseY + 2.85, 0.14] as const;
  const lHa = [bx + 0.46, baseY + 2.42, 0.26] as const;
  addLimb(b, M.bronze, 0.17, 0.145, lSh[0], lSh[1], lSh[2], lEl[0], lEl[1], lEl[2], 16, 7);
  addSphere(b, M.bronze, 0.145, lEl[0], lEl[1], lEl[2], 14, 10);
  addLimb(b, M.bronze, 0.14, 0.115, lEl[0], lEl[1], lEl[2], lHa[0], lHa[1], lHa[2], 16, 7);
  addSphere(b, M.bronze, 0.12, lHa[0], lHa[1], lHa[2], 16, 12);
  // Sword sheathed at the left side.
  addCylinderBetween(b, M.bronzeLight, 0.05, 0.032, lHa[0] + 0.06, baseY + 1.35, 0.2, lHa[0], baseY + 3.15, -0.02, 10);
  addRoundedBox(b, M.bronzeLight, 0.08, 0.44, 0.08, lHa[0], baseY + 2.28, 0.24, 0.025, 1);
  addRoundedBox(b, M.bronzeLight, 0.34, 0.07, 0.1, lHa[0], baseY + 2.64, 0.24, 0.02, 1);
  addSphere(b, M.bronzeLight, 0.075, lHa[0], baseY + 2.24, 0.24, 14, 10);
}

function addBronzeFigurePozharsky(b: SB, baseY: number): void {
  // Pozharsky is seated on the viewer's right (local +X), raising a sword in his right hand;
  // a round shield rests against his chair/leg.
  const bx = 0.82;
  // Seat / draped bench.
  addRoundedBox(b, M.bronzeDark, 1.08, 0.52, 0.98, bx, baseY, -0.18, 0.08, 2);
  addRoundedBox(b, M.bronze, 1.24, 0.18, 1.12, bx, baseY + 0.46, -0.16, 0.07, 2);
  // Legs: thighs forward and shins down.
  addLimb(b, M.bronze, 0.22, 0.19, bx - 0.25, baseY + 0.64, 0.18, bx - 0.29, baseY + 0.62, 0.92, 16, 7);
  addLimb(b, M.bronze, 0.21, 0.19, bx + 0.28, baseY + 0.64, 0.18, bx + 0.31, baseY + 0.62, 0.86, 16, 7);
  addSphere(b, M.bronze, 0.19, bx - 0.29, baseY + 0.62, 0.92, 14, 10);
  addSphere(b, M.bronze, 0.19, bx + 0.31, baseY + 0.62, 0.86, 14, 10);
  addLimb(b, M.bronze, 0.17, 0.13, bx - 0.29, baseY + 0.62, 0.92, bx - 0.31, baseY + 0.12, 1.04, 16, 7);
  addLimb(b, M.bronze, 0.17, 0.13, bx + 0.31, baseY + 0.62, 0.86, bx + 0.31, baseY + 0.12, 1.0, 16, 7);
  addRoundedBox(b, M.bronzeDark, 0.3, 0.24, 0.6, bx - 0.31, baseY, 1.16, 0.07, 2);
  addRoundedBox(b, M.bronzeDark, 0.3, 0.24, 0.56, bx + 0.31, baseY, 1.12, 0.07, 2);
  // Torso leaning slightly back.
  addLimb(b, M.bronze, 0.38, 0.45, bx, baseY + 0.64, -0.14, bx - 0.04, baseY + 1.78, -0.3, 18, 7);
  addSphere(b, M.bronze, 0.45, bx - 0.02, baseY + 1.72, -0.28, 20, 12, 1.15, 0.62, 0.85);
  // Cloak over the back of the chair, with folds.
  addRoundedBox(b, M.bronzeDark, 0.98, 1.34, 0.24, bx + 0.05, baseY + 0.6, -0.66, 0.09, 2);
  for (const xx of [-0.3, 0, 0.3]) addLimb(b, M.bronze, 0.06, 0.085, bx + xx, baseY + 0.62, -0.78, bx + xx * 0.85, baseY + 1.88, -0.7, 10, 5);
  // Drapery folds across the lap.
  for (const xx of [-0.34, -0.1, 0.14, 0.36]) addLimb(b, M.bronze, 0.07, 0.09, bx + xx, baseY + 0.62, 0.02, bx + xx, baseY + 0.52, 0.5, 10, 5);
  // Head, hair, beard, nose and brow.
  addLimb(b, M.bronze, 0.14, 0.15, bx - 0.04, baseY + 2.0, -0.24, bx - 0.05, baseY + 2.14, -0.21, 14, 5);
  addSphere(b, M.bronze, 0.19, bx - 0.05, baseY + 2.18, -0.2, 20, 14);
  addSphere(b, M.bronzeDark, 0.21, bx - 0.05, baseY + 2.26, -0.26, 20, 12, 1.02, 0.72, 1.02);
  addCone(b, M.bronze, 0.125, 0.34, bx - 0.03, baseY + 1.94, -0.09, 16);
  addCone(b, M.bronze, 0.045, 0.11, bx - 0.05, baseY + 2.14, -0.02, 10);
  addRoundedBox(b, M.bronzeDark, 0.2, 0.035, 0.06, bx - 0.05, baseY + 2.27, -0.03, 0.01, 1);
  // Right arm raised with the sword.
  const sh = [bx + 0.42, baseY + 1.64, -0.28] as const;
  const el = [bx + 0.62, baseY + 1.98, -0.02] as const;
  const ha = [bx + 0.58, baseY + 2.56, 0.12] as const;
  addLimb(b, M.bronze, 0.18, 0.15, sh[0], sh[1], sh[2], el[0], el[1], el[2], 16, 7);
  addSphere(b, M.bronze, 0.15, el[0], el[1], el[2], 14, 10);
  addLimb(b, M.bronze, 0.145, 0.115, el[0], el[1], el[2], ha[0], ha[1], ha[2], 16, 7);
  addSphere(b, M.bronze, 0.125, ha[0], ha[1], ha[2], 16, 12);
  // Raised sword: tapered blade with a point, cross-guard and pommel.
  addCylinderBetween(b, M.bronzeLight, 0.062, 0.045, ha[0], ha[1] + 0.08, ha[2] + 0.02, ha[0] + 0.115, ha[1] + 1.18, ha[2] + 0.19, 8);
  addCone(b, M.bronzeLight, 0.045, 0.2, ha[0] + 0.12, ha[1] + 1.2, ha[2] + 0.205, 8);
  addRoundedBox(b, M.bronzeLight, 0.4, 0.07, 0.1, ha[0] + 0.02, ha[1] + 0.12, ha[2] + 0.04, 0.025, 1);
  addSphere(b, M.bronzeLight, 0.08, ha[0], ha[1] - 0.07, ha[2] - 0.02, 16, 12);
  // Left arm resting on the shield.
  const lSh = [bx - 0.42, baseY + 1.6, -0.26] as const;
  const lEl = [bx - 0.56, baseY + 1.12, 0.02] as const;
  const lHa = [bx - 0.52, baseY + 0.86, 0.24] as const;
  addLimb(b, M.bronze, 0.17, 0.145, lSh[0], lSh[1], lSh[2], lEl[0], lEl[1], lEl[2], 16, 7);
  addSphere(b, M.bronze, 0.145, lEl[0], lEl[1], lEl[2], 14, 10);
  addLimb(b, M.bronze, 0.14, 0.115, lEl[0], lEl[1], lEl[2], lHa[0], lHa[1], lHa[2], 16, 7);
  addSphere(b, M.bronze, 0.12, lHa[0], lHa[1], lHa[2], 16, 12);
  // Round shield leaning at his knee (smooth high-segment disc, raised rim, central boss and ring).
  const shield = new THREE.CylinderGeometry(0.56, 0.54, 0.1, 48);
  shield.rotateX(PI / 2 - 0.34);
  shield.rotateZ(0.12);
  shield.translate(bx - 0.92, baseY + 0.78, 0.58);
  b.add(shield, M.bronze);
  addSphere(b, M.bronzeLight, 0.16, bx - 0.93, baseY + 0.78, 0.66, 20, 12, 1, 1, 0.5);
  const bossRim = new THREE.TorusGeometry(0.55, 0.055, 10, 48);
  bossRim.rotateX(-0.34); bossRim.rotateZ(0.12); bossRim.rotateX(PI / 2);
  bossRim.translate(bx - 0.92, baseY + 0.78, 0.6);
  b.add(bossRim, M.bronzeLight);
  const bossRing = new THREE.TorusGeometry(0.28, 0.03, 8, 36);
  bossRing.rotateX(-0.34); bossRing.rotateZ(0.12); bossRing.rotateX(PI / 2);
  bossRing.translate(bx - 0.925, baseY + 0.78, 0.66);
  b.add(bossRing, M.bronzeLight);
}

function buildMininPozharsky(b: SB): void {
  // Local frame: +Z is the front of the monument (statues' facing direction, bearing 312°).
  // Terrain-fit granite footing: 1.3 m below the pedestal base so the ~0.56 m downhill gap at the
  // low corner is filled with granite; buried on the high side.
  addRoundedBox(b, M.pedestalGranite, 4.3, 1.3, 3.3, 0, -1.3, 0, 0.06, 2);
  // Pedestal: stepped red-granite base, tall block, moulded cornice (bevelled edges).
  addRoundedBox(b, M.pedestalGranite, 4.1, 0.34, 3.1, 0, 0, 0, 0.06, 2);
  addRoundedBox(b, M.pedestalGranite, 3.55, 0.32, 2.55, 0, 0.34, 0, 0.05, 2);
  addRoundedBox(b, M.pedestalTop, 3.05, 0.22, 2.1, 0, 0.66, 0, 0.045, 2);
  // Main pedestal block with a recessed field and rounded corners.
  addRoundedBox(b, M.pedestalGranite, 2.95, 2.55, 2.0, 0, 0.88, 0, 0.07, 2);
  // Cornice with a projecting ovolo moulding.
  addRoundedBox(b, M.pedestalTop, 3.35, 0.26, 2.4, 0, 3.43, 0, 0.06, 2);
  addRoundedBox(b, M.pedestalGranite, 3.1, 0.16, 2.15, 0, 3.69, 0, 0.04, 2);
  const topY = 3.85;

  // Front bas-relief panel: bronze frame with a row of sculpted figures (heads, draped bodies, arms).
  addRoundedBox(b, M.bronzeDark, 2.35, 1.02, 0.08, 0, 1.32, 1.02, 0.025, 1);
  addRoundedBox(b, M.bronze, 2.2, 0.88, 0.1, 0, 1.39, 1.045, 0.02, 1);
  for (let i = 0; i < 7; i++) {
    const fx = -0.86 + i * 0.287;
    addSphere(b, M.bronzeLight, 0.075, fx, 1.86, 1.1, 16, 12);
    addLimb(b, M.bronzeLight, 0.062, 0.072, fx, 1.82, 1.1, fx, 1.47, 1.1, 12, 5);
    // arms: one raised, one lowered, alternating along the relief
    if (i % 2 === 0) addLimb(b, M.bronzeLight, 0.035, 0.03, fx - 0.04, 1.78, 1.11, fx - 0.14, 1.92, 1.11, 10, 4);
    else addLimb(b, M.bronzeLight, 0.035, 0.03, fx + 0.04, 1.78, 1.11, fx + 0.13, 1.62, 1.11, 10, 4);
    addLimb(b, M.bronzeLight, 0.035, 0.03, fx + (i % 2 === 0 ? 0.04 : -0.04), 1.78, 1.11, fx + (i % 2 === 0 ? 0.12 : -0.12), 1.6, 1.11, 10, 4);
  }
  // Rear plaque with inscription lines (raised gold dashes evoking the 1818 dedication).
  addRoundedBox(b, M.plaque, 2.0, 0.9, 0.08, 0, 1.38, -1.02, 0.02, 1);
  for (let row = 0; row < 3; row++) {
    const len = row === 0 ? 1.6 : row === 1 ? 1.72 : 1.32;
    for (let i = 0; i < 12; i++) {
      const w = 0.05 + ((i * 7 + row * 3) % 4) * 0.02;
      addBox(b, M.gold, w, 0.055, 0.05, -len / 2 + (len / 12) * i + 0.02, 2.02 - row * 0.24, -1.075);
    }
  }
  // Front inscription plaque below the bas-relief.
  addRoundedBox(b, M.plaque, 2.1, 0.29, 0.07, 0, 1.0, 1.045, 0.02, 1);
  for (let i = 0; i < 15; i++) addBox(b, M.gold, 0.052 + (i % 3) * 0.012, 0.045, 0.05, -0.86 + i * 0.123, 1.13, 1.09);

  // Bronze figures.
  addBronzeFigureMinin(b, topY);
  addBronzeFigurePozharsky(b, topY);
}

// ---------------------------------------------------------------- factory

export function createRedSquareSouth(kind: RedSquareSouthKind, opts: { seed?: number; scale?: number } = {}): THREE.Group {
  const b = new SB();
  if (kind === 'leninMausoleum') buildLeninMausoleum(b);
  else if (kind === 'lobnoyeMesto') buildLobnoyeMesto(b);
  else if (kind === 'mininPozharsky') buildMininPozharsky(b);
  else throw new Error('Unknown red-square south kind: ' + String(kind));
  const group = b.finish(kind);
  if (kind === 'leninMausoleum') {
    group.traverse((o) => {
      const mesh = o as THREE.Mesh; if (!mesh.isMesh) return;
      const mat = mesh.material as THREE.Material | undefined;
      if (mat && (mat.name === 'rs_blackGranite' || mat.name === 'rs_blackGraniteSoft')) applyMetreBoxUV(mesh.geometry, LABRADORITE_TILE);
    });
  }
  group.userData.kind = kind;
  group.userData.seed = opts.seed ?? 1;
  group.userData.unscaledHeight = group.userData.height;
  const rawScale = opts.scale === undefined ? 1 : Number(opts.scale);
  const scale = Number.isFinite(rawScale) && rawScale > 0 ? rawScale : 1;
  group.userData.scale = scale;
  if (scale !== 1) {
    const fp = group.userData.footprint as number[];
    group.scale.setScalar(scale);
    group.userData.height = Math.round((group.userData.height as number) * scale * 100) / 100;
    group.userData.footprint = [Math.round(fp[0] * scale), Math.round(fp[1] * scale)];
  }
  return group;
}

// ---------------------------------------------------------------- collision footprints (world space)

function rotateLocal(site: { lat: number; lon: number; heading: number }, lx: number, lz: number): Vec2 {
  const [cx, cz] = latLonToWorld(site.lat, site.lon);
  const c = Math.cos(site.heading), s = Math.sin(site.heading);
  // Three.js Y rotation: (x, z) -> (x cos + z sin, -x sin + z cos)
  return [cx + lx * c + lz * s, cz - lx * s + lz * c];
}

function circlePoly(lat: number, lon: number, radius: number, seg = 16): Vec2[] {
  const [cx, cz] = latLonToWorld(lat, lon);
  const pts: Vec2[] = [];
  for (let i = 0; i < seg; i++) {
    const a = (i / seg) * TAU;
    pts.push([cx + Math.cos(a) * radius, cz + Math.sin(a) * radius]);
  }
  return pts;
}

/**
 * True when the centroid of an OSM building is the raw extrusion replaced by one of our
 * detailed models (Mausoleum / Lobnoye Mesto). Rendering drops those extrusions through
 * EXCLUSION_CIRCLES; CollisionWorld must drop the same ones so no invisible collider remains
 * behind the new geometry (the new objects carry their own exact colliders below).
 */
export function isRedSquareSouthReplacedBuilding(cx: number, cz: number): boolean {
  const m = RED_SQUARE_SOUTH_SITES.leninMausoleum;
  const [mx, mz] = latLonToWorld(m.lat, m.lon);
  if ((cx - mx) ** 2 + (cz - mz) ** 2 < 26 * 26) return true;
  const l = RED_SQUARE_SOUTH_SITES.lobnoyeMesto;
  const [lx, lz] = latLonToWorld(l.lat, l.lon);
  return (cx - lx) ** 2 + (cz - lz) ** 2 < 12 * 12;
}

/** Hard collision footprints for the three Red Square objects (world metres). */
export const RED_SQUARE_SOUTH_COLLIDERS: Vec2[][] = (() => {
  const m = RED_SQUARE_SOUTH_SITES.leninMausoleum;
  const mausoleum: Vec2[] = [
    rotateLocal(m, -m.halfW, -m.halfD),
    rotateLocal(m, m.halfW, -m.halfD),
    rotateLocal(m, m.halfW, m.halfD),
    rotateLocal(m, -m.halfW, m.halfD),
  ];
  const l = RED_SQUARE_SOUTH_SITES.lobnoyeMesto;
  const p = RED_SQUARE_SOUTH_SITES.mininPozharsky;
  return [mausoleum, circlePoly(l.lat, l.lon, l.radius), circlePoly(p.lat, p.lon, p.radius)];
})();
