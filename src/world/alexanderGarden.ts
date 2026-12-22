/* BIKE MOSCOW 2.0 — Alexander Garden (Александровский сад) + memorials.
 *
 * Detailed, terrain-following landscape for the garden strip along the western
 * Kremlin wall (tile -1_0). OSM data (tile -1_0) provides the real park polygon
 * (relations/green #273 + #274), the ~78 inner lawn/parterre polygons and the
 * ~92 footpaths; everything here is built from that layout, not invented:
 *
 *   - gravel/paved base + granite promenades following the long OSM paths;
 *   - OSM lawn polygons rendered as textured lawns; selected beds become
 *     colourful carpet flowerbeds (near the obelisk, the Tomb and the central
 *     garden);
 *   - ~90 higher-poly trees (linden, maple, birch, blue spruce) sampled inside
 *     the lawns (OSM instanced trees inside the garden are suppressed in
 *     WorldStream), plus clipped hedges around the parterres;
 *   - detail memorials at measured coordinates:
 *       Tomb of the Unknown Soldier  (55.7548368, 37.6160495)
 *       Grotto «Ruins»               (55.7537642, 37.6153707)
 *       Romanov Obelisk              (55.7537058, 37.6148353)
 *   - cast-iron fence along the Mokhovaya boundary, ornate lamps, benches and
 *     bins along the footpaths, gate pillars at the main entrances.
 *
 * Conventions: world metres, x east / z south, +Y up. Every vertex samples
 * terrain.heightAt() so nothing floats (the garden slopes down from the
 * Manege toward the river). Deterministic; no external assets; Node-safe
 * (procedural DataTextures only).
 */

import * as THREE from 'three';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import type { RawTile } from '../types';
import { TILE_SIZE } from '../config';

type Ring = ReadonlyArray<readonly [number, number]>;
export interface Ground { heightAt(x: number, z: number): number; }

const TAU = Math.PI * 2;
const PI = Math.PI;
const SQRT2 = Math.SQRT2;

// ------------------------------------------------------------------ garden geometry

/** OSM park polygon green #273 (Alexander Garden, upper+middle+lower), world metres, simplified 0.5 m. */
export const GARDEN_RING_MAIN: Ring = [
  [-387.0, 729.3], [-386.1, 733.8], [-383.9, 738.1], [-381.1, 740.8], [-376.9, 742.3], [-305.4, 752.8],
  [-304.1, 756.6], [-302.9, 753.7], [-296.3, 749.4], [-291.0, 717.3], [-293.2, 716.7], [-290.5, 706.8],
  [-286.1, 708.0], [-235.3, 581.0], [-238.5, 579.8], [-234.7, 570.4], [-231.4, 571.7], [-171.2, 416.3],
  [-168.0, 402.5], [-181.1, 399.2], [-180.7, 397.7], [-181.7, 397.1], [-190.6, 394.8], [-186.9, 382.8],
  [-193.8, 381.0], [-188.5, 364.8], [-183.5, 366.3], [-176.3, 344.5], [-152.7, 353.1], [-109.4, 236.6],
  [-114.1, 234.9], [-110.2, 224.1], [-105.4, 225.8], [-51.3, 80.3], [-55.0, 77.2], [-55.9, 72.4],
  [-76.8, 61.5], [-91.9, 52.2], [-101.3, 59.5], [-144.6, 70.9], [-191.8, 99.2], [-211.3, 132.4],
  [-222.4, 154.9], [-235.6, 189.4], [-241.2, 187.9], [-284.5, 341.1], [-279.8, 342.4], [-278.4, 337.5],
  [-257.5, 342.8], [-260.0, 352.6], [-268.4, 350.3], [-278.8, 388.5], [-299.3, 383.0], [-319.9, 456.6],
  [-372.3, 654.4], [-381.2, 693.5], [-384.4, 717.9],
];

/** OSM green #274 — the lower garden wedge south-west of the Borovitskaya tower. */
export const GARDEN_RING_LOWER: Ring = [
  [-374.6, 768.2], [-373.6, 770.8], [-308.7, 866.0], [-303.2, 871.6], [-296.5, 874.4], [-291.0, 874.6],
  [-279.2, 871.9], [-237.0, 859.8], [-237.1, 856.8], [-234.9, 853.5], [-281.3, 793.6], [-292.9, 774.0],
  [-300.7, 778.9], [-306.4, 768.8], [-307.8, 768.3], [-368.5, 761.9], [-371.2, 762.0], [-373.3, 763.2],
  [-374.6, 765.4],
];

export const GARDEN_RINGS: Ring[] = [GARDEN_RING_MAIN, GARDEN_RING_LOWER];
export const GARDEN_BOUNDS = { minX: -400, maxX: -40, minZ: 40, maxZ: 890 };

/** Measured memorial anchors (world metres + rotation.y: local +Z = front toward the garden). */
export const TOMB_OF_UNKNOWN_SOLDIER = { x: -78.4, z: 107.1, ry: -2.0 };
export const GROTTO_RUINS = { x: -121.0, z: 227.0, ry: -2.0 };
export const ROMANOV_OBELISK = { x: -154.2, z: 232.9 };

export const GARDEN_BASE_LIFT = 0.072;
export const GARDEN_LAWN_LIFT = 0.088;
export const GARDEN_PARTERRE_LIFT = 0.096;
export const GARDEN_ALLEY_LIFT = 0.081;

const TILE_X = -1, TILE_Z = 0;
const OX = TILE_X * TILE_SIZE, OZ = TILE_Z * TILE_SIZE;

export function pointInRing(x: number, z: number, ring: Ring): boolean {
  let inside = false;
  for (let i = 0, j = ring.length - 1; i < ring.length; j = i++) {
    const xi = ring[i][0], zi = ring[i][1], xj = ring[j][0], zj = ring[j][1];
    if ((zi > z) !== (zj > z) && x < ((xj - xi) * (z - zi)) / (zj - zi) + xi) inside = !inside;
  }
  return inside;
}

export function inAlexanderGarden(x: number, z: number): boolean {
  if (x < GARDEN_BOUNDS.minX || x > GARDEN_BOUNDS.maxX || z < GARDEN_BOUNDS.minZ || z > GARDEN_BOUNDS.maxZ) return false;
  for (const r of GARDEN_RINGS) if (pointInRing(x, z, r)) return true;
  return false;
}

/** True when every vertex of an OSM road/footpath polyline lies inside the garden. */
export function isAlexanderGardenPath(pts: ReadonlyArray<readonly [number, number]>, cls: number): boolean {
  if (!(cls === 9 || cls === 12 || cls === 6 || cls === 8)) return false;
  if (pts.length < 2) return false;
  return pts.every(p => inAlexanderGarden(p[0], p[1]));
}

/**
 * True for OSM green polygons replaced by this module: the two large park polygons
 * (#273 / #274) and any smaller green patch entirely inside the garden (their
 * coarse flat triangulation can poke above the terrain-following garden lawn).
 */
export function isAlexanderGardenGreen(ring: ReadonlyArray<readonly [number, number]>): boolean {
  if (ring.length < 3) return false;
  const r = ring as Ring;
  const [cx, cz] = ringCentroid(r);
  if (!inAlexanderGarden(cx, cz)) return false;
  if (ringArea(r) > 5000) return true;
  return r.every(p => inAlexanderGarden(p[0], p[1]));
}

function ringArea(p: Ring): number {
  let a = 0;
  for (let i = 0, j = p.length - 1; i < p.length; j = i++) a += p[j][0] * p[i][1] - p[i][0] * p[j][1];
  return Math.abs(a) * 0.5;
}

function ringCentroid(p: Ring): [number, number] {
  let x = 0, z = 0;
  for (const q of p) { x += q[0]; z += q[1]; }
  return [x / p.length, z / p.length];
}

// ------------------------------------------------------------------ deterministic RNG

function mulberry32(seed: number): () => number {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

// ------------------------------------------------------------------ procedural textures

type TexOpts = { roughness?: number; metalness?: number; map?: THREE.Texture; bumpMap?: THREE.Texture; bumpScale?: number; emissive?: number; emissiveIntensity?: number };

let cachedMaterials: Record<string, THREE.MeshStandardMaterial> | null = null;

function dataTex(size: number, painter: (ix: number, iy: number) => [number, number, number], srgb = true): THREE.DataTexture {
  const data = new Uint8Array(size * size * 4);
  for (let y = 0; y < size; y++) for (let x = 0; x < size; x++) {
    const [r, g, b] = painter(x, y);
    const i = (y * size + x) * 4;
    data[i] = Math.max(0, Math.min(255, Math.round(r)));
    data[i + 1] = Math.max(0, Math.min(255, Math.round(g)));
    data[i + 2] = Math.max(0, Math.min(255, Math.round(b)));
    data[i + 3] = 255;
  }
  const t = new THREE.DataTexture(data, size, size, THREE.RGBAFormat, THREE.UnsignedByteType);
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.magFilter = THREE.LinearFilter;
  t.minFilter = THREE.LinearMipmapLinearFilter;
  t.generateMipmaps = true;
  t.anisotropy = 4;
  if (srgb) t.colorSpace = THREE.SRGBColorSpace;
  t.needsUpdate = true;
  return t;
}

function hash2(x: number, y: number, seed = 0): number {
  let h = (x * 374761393 + y * 668265263 + seed * 1442695041) >>> 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177) >>> 0;
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}

function smoothNoise(x: number, y: number, period: number, seed = 0): number {
  const fx = x / period, fy = y / period;
  const ix = Math.floor(fx), iy = Math.floor(fy);
  const tx = fx - ix, ty = fy - iy;
  const sx = tx * tx * (3 - 2 * tx), sy = ty * ty * (3 - 2 * ty);
  const a = hash2(((ix % 64) + 64) % 64, ((iy % 64) + 64) % 64, seed);
  const b = hash2((((ix + 1) % 64) + 64) % 64, ((iy % 64) + 64) % 64, seed);
  const c = hash2(((ix % 64) + 64) % 64, (((iy + 1) % 64) + 64) % 64, seed);
  const d = hash2((((ix + 1) % 64) + 64) % 64, (((iy + 1) % 64) + 64) % 64, seed);
  return (a + (b - a) * sx) * (1 - sy) + (c + (d - c) * sx) * sy;
}

function makeGravelTex(): THREE.DataTexture {
  const S = 128;
  return dataTex(S, (x, y) => {
    const n = smoothNoise(x, y, 9, 1) * 0.55 + hash2(x, y, 2) * 0.45;
    const pebble = hash2(Math.floor(x / 3), Math.floor(y / 3), 3) > 0.9 ? 22 : 0;
    const v = 168 + (n - 0.5) * 34 + pebble;
    return [v * 1.02, v * 0.97, v * 0.86];
  });
}

function makeLawnTex(): THREE.DataTexture {
  const S = 128;
  return dataTex(S, (x, y) => {
    const n = smoothNoise(x, y, 14, 7) * 0.6 + smoothNoise(x, y, 4, 8) * 0.25 + hash2(x, y, 9) * 0.15;
    const v = 0.62 + (n - 0.5) * 0.55;
    return [78 * v + 6, 112 * v + 4, 58 * v];
  });
}

function makeGraniteTex(): THREE.DataTexture {
  const S = 128;
  return dataTex(S, (x, y) => {
    // 5 slabs across the 128 px tile (0.6 m slabs at tile 3.0 m), staggered joints
    const row = Math.floor(y / 26);
    const xs = x + (row % 2) * 13;
    const joint = (y % 26 < 2) || (xs % 26 < 2);
    const n = smoothNoise(x, y, 11, 11) * 0.6 + hash2(x, y, 12) * 0.4;
    const base = 148 + (n - 0.5) * 26 + (hash2(Math.floor(xs / 26), row, 13) - 0.5) * 18;
    if (joint) return [base * 0.68, base * 0.66, base * 0.63];
    return [base * 1.03, base * 0.98, base * 0.93];
  });
}

function makeFlowerTex(): THREE.DataTexture {
  const S = 128;
  // carpet-bed palette: red, yellow, white, pink, violet, orange (planted in colour patches)
  const palette: [number, number, number][] = [[206, 52, 46], [232, 190, 62], [238, 232, 220], [220, 112, 150], [160, 96, 184], [228, 132, 48]];
  return dataTex(S, (x, y) => {
    // broad planted colour patches (soft boundaries), then dense blossom dots of that colour
    const region = Math.floor(smoothNoise(x, y, 30, 26) * palette.length * 1.15 + smoothNoise(x, y, 14, 27) * 0.6) % palette.length;
    const c = palette[(region + palette.length) % palette.length];
    const cell = hash2(Math.floor(x / 3), Math.floor(y / 3), 22);
    const fine = hash2(x, y, 23);
    if (cell > 0.38 && fine > 0.16) {
      const k = 0.74 + fine * 0.36;
      return [c[0] * k, c[1] * k, c[2] * k];
    }
    // dark foliage ground between blossoms
    const b = hash2(x, y, 27);
    return [36 + b * 22, 66 + b * 30, 32 + b * 16];
  });
}

function makeRedGraniteTex(): THREE.DataTexture {
  const S = 64;
  return dataTex(S, (x, y) => {
    const n = hash2(x, y, 31) * 0.55 + smoothNoise(x, y, 8, 32) * 0.45;
    return [128 + (n - 0.5) * 40, 44 + (n - 0.5) * 18, 40 + (n - 0.5) * 16];
  });
}

function makeLimestoneTex(): THREE.DataTexture {
  const S = 128;
  return dataTex(S, (x, y) => {
    const row = Math.floor(y / 21);
    const xs = x + (row % 2) * 17;
    const joint = (y % 21 < 2) || (xs % 34 < 2);
    const n = smoothNoise(x, y, 13, 41) * 0.6 + hash2(x, y, 42) * 0.4;
    const base = 190 + (n - 0.5) * 28;
    if (joint) return [base * 0.74, base * 0.73, base * 0.7];
    return [base * 1.0, base * 0.96, base * 0.88];
  });
}

function makeGraniteGreyTex(): THREE.DataTexture {
  const S = 64;
  return dataTex(S, (x, y) => {
    const n = hash2(x, y, 51) * 0.55 + smoothNoise(x, y, 9, 52) * 0.45;
    const v = 150 + (n - 0.5) * 34;
    return [v, v * 0.99, v * 0.96];
  });
}

function mk(name: string, color: number, o: TexOpts = {}): THREE.MeshStandardMaterial {
  const m = new THREE.MeshStandardMaterial({
    color, roughness: o.roughness ?? 0.9, metalness: o.metalness ?? 0,
    map: o.map ?? null, bumpMap: o.bumpMap ?? null, bumpScale: o.bumpScale ?? 0.04,
    emissive: o.emissive ?? 0x000000, emissiveIntensity: o.emissiveIntensity ?? 0,
  });
  m.name = name;
  return m;
}

function getMaterials(): Record<string, THREE.MeshStandardMaterial> {
  if (cachedMaterials) return cachedMaterials;
  const gravel = makeGravelTex();
  const lawn = makeLawnTex();
  const granite = makeGraniteTex();
  const flower = makeFlowerTex();
  const redGranite = makeRedGraniteTex();
  const limestone = makeLimestoneTex();
  const graniteGrey = makeGraniteGreyTex();
  cachedMaterials = {
    gravel: mk('ag_gravel', 0xffffff, { map: gravel, roughness: 0.97 }),
    lawn: mk('ag_lawn', 0xffffff, { map: lawn, roughness: 0.96 }),
    granite: mk('ag_granite', 0xffffff, { map: granite, roughness: 0.86 }),
    graniteGrey: mk('ag_graniteGrey', 0xffffff, { map: graniteGrey, roughness: 0.82 }),
    flower: mk('ag_flower', 0xffffff, { map: flower, roughness: 0.92 }),
    redGranite: mk('ag_redGranite', 0xffffff, { map: redGranite, roughness: 0.48 }),
    limestone: mk('ag_limestone', 0xffffff, { map: limestone, roughness: 0.9 }),
    limestoneDark: mk('ag_limestoneDark', 0x8a9092, { map: limestone, roughness: 0.94 }),
    blackStone: mk('ag_blackStone', 0x1b1c20, { roughness: 0.33, metalness: 0.22 }),
    bronze: mk('ag_bronze', 0x4d3d2e, { roughness: 0.46, metalness: 0.62 }),
    bronzeDark: mk('ag_bronzeDark', 0x302a24, { roughness: 0.5, metalness: 0.55 }),
    gold: mk('ag_gold', 0xd8a63c, { roughness: 0.3, metalness: 0.7 }),
    goldBright: mk('ag_goldBright', 0xf1c65c, { roughness: 0.26, metalness: 0.62 }),
    iron: mk('ag_iron', 0x2a2e31, { roughness: 0.68, metalness: 0.2 }),
    wood: mk('ag_wood', 0x8a6a44, { roughness: 0.82 }),
    bark: mk('ag_bark', 0x5b4634, { roughness: 0.95 }),
    birch: mk('ag_birch', 0xd9d6c8, { roughness: 0.9 }),
    leafSpring: mk('ag_leafSpring', 0x92b064, { roughness: 0.95 }),
    leafSummer: mk('ag_leafSummer', 0x73994e, { roughness: 0.95 }),
    leafDark: mk('ag_leafDark', 0x587c3a, { roughness: 0.95 }),
    leafBlue: mk('ag_leafBlue', 0x5d8d88, { roughness: 0.95 }),
    spruce: mk('ag_spruce', 0x3c6656, { roughness: 0.94 }),
    lampGlass: mk('ag_lampGlass', 0xfff0c0, { roughness: 0.4, emissive: 0xffdf8a, emissiveIntensity: 1.5 }),
    flameOuter: mk('ag_flameOuter', 0xff7a1e, { roughness: 0.4, emissive: 0xff7a1e, emissiveIntensity: 2.4 }),
    flameCore: mk('ag_flameCore', 0xffd070, { roughness: 0.4, emissive: 0xffd070, emissiveIntensity: 3.0 }),
    water: mk('ag_water', 0x2e6a7d, { roughness: 0.16, metalness: 0.2 }),
  };
  return cachedMaterials;
}

// ------------------------------------------------------------------ geometry store

type Store = Map<THREE.Material, THREE.BufferGeometry[]>;

function storeAdd(store: Store, mat: THREE.Material, geo: THREE.BufferGeometry): void {
  const g = geo.index ? geo.toNonIndexed() : geo;
  if (!g.getAttribute('normal')) g.computeVertexNormals();
  if (!g.getAttribute('uv')) {
    const n = g.getAttribute('position').count;
    g.setAttribute('uv', new THREE.Float32BufferAttribute(new Float32Array(n * 2), 2));
  }
  const arr = store.get(mat);
  if (arr) arr.push(g); else store.set(mat, [g]);
}

/** Local coordinate frame helper: build in metres with y=0 at ground, rotated/translated into the world. */
class Frame {
  constructor(private store: Store, readonly wx: number, readonly baseY: number, readonly wz: number, readonly ry: number) {}
  add(mat: THREE.Material, geo: THREE.BufferGeometry): void {
    if (this.ry) geo.rotateY(this.ry);
    geo.translate(this.wx, this.baseY, this.wz);
    storeAdd(this.store, mat, geo);
  }
  box(mat: THREE.Material, w: number, h: number, d: number, x: number, y0: number, z: number, ry = 0): void {
    const g = new THREE.BoxGeometry(w, h, d);
    if (ry) g.rotateY(ry);
    g.translate(x, y0 + h / 2, z);
    this.add(mat, g);
  }
  cyl(mat: THREE.Material, rTop: number, rBot: number, h: number, x: number, y0: number, z: number, seg = 12): void {
    const g = new THREE.CylinderGeometry(rTop, rBot, h, seg);
    g.translate(x, y0 + h / 2, z);
    this.add(mat, g);
  }
  cone(mat: THREE.Material, r: number, h: number, x: number, y0: number, z: number, seg = 10): void {
    this.cyl(mat, 0, r, h, x, y0, z, seg);
  }
  sphere(mat: THREE.Material, r: number, x: number, y: number, z: number, ws = 10, hs = 8, sy = 1): void {
    const g = new THREE.SphereGeometry(r, ws, hs);
    if (sy !== 1) g.scale(1, sy, 1);
    g.translate(x, y, z);
    this.add(mat, g);
  }
  torus(mat: THREE.Material, r: number, tube: number, x: number, y: number, z: number, axis: 'x' | 'y' | 'z' = 'y', seg = 16): void {
    const g = new THREE.TorusGeometry(r, tube, 8, seg);
    if (axis === 'x') g.rotateY(PI / 2);
    else if (axis === 'y') g.rotateX(PI / 2);
    g.translate(x, y, z);
    this.add(mat, g);
  }
}

// ------------------------------------------------------------------ surface builders

interface Tri { pts: [number, number][]; tris: number[][]; }

function cleanRing(raw: Ring): [number, number][] {
  const out: [number, number][] = [];
  for (const p of raw) {
    const q: [number, number] = [p[0], p[1]];
    const last = out[out.length - 1];
    if (!last || Math.hypot(q[0] - last[0], q[1] - last[1]) > 0.02) out.push(q);
  }
  if (out.length > 2 && Math.hypot(out[0][0] - out[out.length - 1][0], out[0][1] - out[out.length - 1][1]) < 0.05) out.pop();
  return out;
}

function triangulateRing(ring: Ring): Tri | null {
  const pts = cleanRing(ring);
  if (pts.length < 3) return null;
  const contour = pts.map(p => new THREE.Vector2(p[0], p[1]));
  let faces: number[][] = [];
  try { faces = THREE.ShapeUtils.triangulateShape(contour, []); } catch { faces = []; }
  if (!faces.length) { faces = []; for (let i = 1; i < pts.length - 1; i++) faces.push([0, i, i + 1]); }
  return { pts, tris: faces };
}

type UvFn = (x: number, z: number) => [number, number];

/** Terrain-following triangulated surface for a ring/polygon. */
function surfaceGeometry(ring: Ring, terrain: Ground, lift: number, uvFn: UvFn): THREE.BufferGeometry | null {
  const t = triangulateRing(ring);
  if (!t) return null;
  const pos: number[] = [], nor: number[] = [], uv: number[] = [], idx: number[] = [];
  for (const p of t.pts) {
    pos.push(p[0], terrain.heightAt(p[0], p[1]) + lift, p[1]);
    nor.push(0, 1, 0);
    const u = uvFn(p[0], p[1]); uv.push(u[0], u[1]);
  }
  for (const f of t.tris) {
    const [a, b, c] = f;
    const ax = t.pts[b][0] - t.pts[a][0], az = t.pts[b][1] - t.pts[a][1];
    const bx = t.pts[c][0] - t.pts[a][0], bz = t.pts[c][1] - t.pts[a][1];
    if (az * bx - ax * bz >= 0) idx.push(a, b, c); else idx.push(a, c, b);
  }
  if (!idx.length) return null;
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3));
  g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
  g.setIndex(idx);
  return g;
}

/**
 * Terrain-accurate surface for a ring: triangulate the polygon, then recursively
 * subdivide any triangle whose longest edge exceeds `maxEdge` (metres) so every
 * vertex samples terrain.heightAt(). Large garden polygons otherwise span hills
 * with a handful of giant triangles that hover metres above the real terrain.
 */
function terrainSurface(ring: Ring, terrain: Ground, lift: number, uvFn: UvFn, maxEdge = 9): THREE.BufferGeometry | null {
  const t = triangulateRing(ring);
  if (!t) return null;
  type P2 = [number, number];
  const tris: [P2, P2, P2][] = [];
  const subdivide = (a: P2, b: P2, c: P2, depth: number): void => {
    const ab = Math.hypot(b[0] - a[0], b[1] - a[1]);
    const bc = Math.hypot(c[0] - b[0], c[1] - b[1]);
    const ca = Math.hypot(a[0] - c[0], a[1] - c[1]);
    const longest = Math.max(ab, bc, ca);
    if (longest <= maxEdge || depth >= 7) { tris.push([a, b, c]); return; }
    // split the longest edge at its midpoint
    if (ab >= bc && ab >= ca) {
      const m: P2 = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2];
      subdivide(a, m, c, depth + 1); subdivide(m, b, c, depth + 1);
    } else if (bc >= ca) {
      const m: P2 = [(b[0] + c[0]) / 2, (b[1] + c[1]) / 2];
      subdivide(a, b, m, depth + 1); subdivide(a, m, c, depth + 1);
    } else {
      const m: P2 = [(c[0] + a[0]) / 2, (c[1] + a[1]) / 2];
      subdivide(a, b, m, depth + 1); subdivide(m, b, c, depth + 1);
    }
  };
  for (const f of t.tris) {
    const a = t.pts[f[0]], b = t.pts[f[1]], c = t.pts[f[2]];
    // keep the triangulation's upward winding check
    const ny = (b[1] - a[1]) * (c[0] - a[0]) - (b[0] - a[0]) * (c[1] - a[1]);
    if (ny >= 0) subdivide(a, b, c, 0); else subdivide(a, c, b, 0);
  }
  if (!tris.length) return null;
  const pos = new Float32Array(tris.length * 9);
  const nor = new Float32Array(tris.length * 9);
  const uvArr = new Float32Array(tris.length * 6);
  let o = 0, uo = 0;
  const put = (p: P2): void => {
    pos[o] = p[0]; pos[o + 1] = terrain.heightAt(p[0], p[1]) + lift; pos[o + 2] = p[1];
    nor[o] = 0; nor[o + 1] = 1; nor[o + 2] = 0;
    o += 3;
    const u = uvFn(p[0], p[1]); uvArr[uo] = u[0]; uvArr[uo + 1] = u[1]; uo += 2;
  };
  for (const [a, b, c] of tris) { put(a); put(b); put(c); }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  g.setAttribute('normal', new THREE.BufferAttribute(nor, 3));
  g.setAttribute('uv', new THREE.BufferAttribute(uvArr, 2));
  return g;
}

/** Resample a polyline so no segment is longer than maxSeg metres (terrain-following ribbons). */
function resamplePolyline(pts: ReadonlyArray<readonly [number, number]>, maxSeg = 7): [number, number][] {
  const out: [number, number][] = [];
  for (let i = 0; i < pts.length - 1; i++) {
    const a = pts[i], b = pts[i + 1];
    const dx = b[0] - a[0], dz = b[1] - a[1];
    const len = Math.hypot(dx, dz);
    const n = Math.max(1, Math.ceil(len / maxSeg));
    for (let k = 0; k < n; k++) out.push([a[0] + dx * k / n, a[1] + dz * k / n]);
  }
  const last = pts[pts.length - 1];
  if (last) out.push([last[0], last[1]]);
  return out;
}

/** Terrain-following ribbon along a polyline (promenade / path). */
function ribbonGeometry(rawPts: ReadonlyArray<readonly [number, number]>, width: number, terrain: Ground, lift: number, uvFn: UvFn): THREE.BufferGeometry | null {
  if (rawPts.length < 2) return null;
  const pts = resamplePolyline(rawPts, 7);
  const half = width / 2;
  const L: [number, number][] = [], R: [number, number][] = [];
  for (let i = 0; i < pts.length; i++) {
    const a = pts[Math.max(0, i - 1)], b = pts[Math.min(pts.length - 1, i + 1)];
    let dx = b[0] - a[0], dz = b[1] - a[1]; const dl = Math.hypot(dx, dz) || 1; dx /= dl; dz /= dl;
    let nx = dz, nz = -dx;
    if (i > 0 && i < pts.length - 1) {
      const p0 = pts[i - 1], p1 = pts[i], p2 = pts[i + 1];
      let d1x = p1[0] - p0[0], d1z = p1[1] - p0[1]; const l1 = Math.hypot(d1x, d1z) || 1; d1x /= l1; d1z /= l1;
      let d2x = p2[0] - p1[0], d2z = p2[1] - p1[1]; const l2 = Math.hypot(d2x, d2z) || 1; d2x /= l2; d2z /= l2;
      const n1x = d1z, n1z = -d1x, n2x = d2z, n2z = -d2x;
      let mx = n1x + n2x, mz = n1z + n2z; const ml = Math.hypot(mx, mz) || 1; mx /= ml; mz /= ml;
      const dot = Math.max(0.4, mx * n1x + mz * n1z); nx = mx / dot; nz = mz / dot;
    }
    L.push([pts[i][0] - nx * half, pts[i][1] - nz * half]);
    R.push([pts[i][0] + nx * half, pts[i][1] + nz * half]);
  }
  const pos: number[] = [], nor: number[] = [], uvArr: number[] = [], idx: number[] = [];
  const pushV = (x: number, z: number): number => {
    pos.push(x, terrain.heightAt(x, z) + lift, z);
    nor.push(0, 1, 0);
    const u = uvFn(x, z); uvArr.push(u[0], u[1]);
    return pos.length / 3 - 1;
  };
  const Li: number[] = [], Ri: number[] = [];
  for (let i = 0; i < pts.length; i++) { Li.push(pushV(L[i][0], L[i][1])); Ri.push(pushV(R[i][0], R[i][1])); }
  for (let i = 0; i < pts.length - 1; i++) {
    const l0 = Li[i], l1 = Li[i + 1], r0 = Ri[i], r1 = Ri[i + 1];
    // two triangles; check winding using left/right geometry
    const ax = L[i + 1][0] - L[i][0], az = L[i + 1][1] - L[i][1];
    const bx = R[i][0] - L[i][0], bz = R[i][1] - L[i][1];
    if (az * bx - ax * bz >= 0) { idx.push(l0, l1, r1, l0, r1, r0); }
    else { idx.push(l0, r1, l1, l0, r0, r1); }
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3));
  g.setAttribute('uv', new THREE.Float32BufferAttribute(uvArr, 2));
  g.setIndex(idx);
  return g;
}

// ------------------------------------------------------------------ small shape helpers

function archRingGeo(openW: number, openH: number, ring: number, depth: number, curve = 7): THREE.ExtrudeGeometry {
  const rI = openW / 2, rO = rI + ring, spring = openH - rI;
  const sh = new THREE.Shape();
  sh.moveTo(-rO, 0); sh.lineTo(-rO, spring); sh.absarc(0, spring, rO, PI, 0, true);
  sh.lineTo(rO, 0); sh.lineTo(rI, 0); sh.lineTo(rI, spring); sh.absarc(0, spring, rI, 0, PI, false);
  sh.lineTo(-rI, 0); sh.closePath();
  const g = new THREE.ExtrudeGeometry(sh, { depth, bevelEnabled: false, curveSegments: curve });
  g.translate(0, 0, -depth / 2);
  return g;
}

function archWallGeo(width: number, height: number, openW: number, openH: number, depth: number, curve = 8): THREE.ExtrudeGeometry {
  const r = openW / 2, spring = openH - r;
  const sh = new THREE.Shape();
  sh.moveTo(-width / 2, 0); sh.lineTo(-width / 2, height); sh.lineTo(width / 2, height); sh.lineTo(width / 2, 0);
  sh.lineTo(r, 0); sh.lineTo(r, spring); sh.absarc(0, spring, r, 0, PI, false); sh.lineTo(-r, 0); sh.closePath();
  const g = new THREE.ExtrudeGeometry(sh, { depth, bevelEnabled: false, curveSegments: curve });
  g.translate(0, 0, -depth / 2);
  return g;
}

function starShape(outer: number, inner: number, points = 5): THREE.Shape {
  const sh = new THREE.Shape();
  for (let i = 0; i < points * 2; i++) {
    const a = PI / 2 + (i * PI) / points;
    const r = i % 2 === 0 ? outer : inner;
    if (i === 0) sh.moveTo(Math.cos(a) * r, Math.sin(a) * r); else sh.lineTo(Math.cos(a) * r, Math.sin(a) * r);
  }
  sh.closePath();
  return sh;
}

// ------------------------------------------------------------------ tree models

type Species = 0 | 1 | 2 | 3; // linden, maple, birch, blue spruce

function addTree(store: Store, M: Record<string, THREE.MeshStandardMaterial>, x: number, z: number, groundY: number, species: Species, scale: number, rng: () => number): void {
  const f = new Frame(store, x, groundY - 0.12, z, rng() * TAU);
  if (species === 3) {
    // blue spruce: layered cone tiers on a short trunk
    const h = (4.6 + rng() * 3.2) * scale;
    f.cyl(M.bark, 0.13 * scale, 0.2 * scale, h * 0.32, 0, 0, 0, 8);
    const tiers = 6;
    for (let k = 0; k < tiers; k++) {
      const t = k / tiers;
      const r = (1.5 - t * 1.15) * scale * (0.9 + rng() * 0.15);
      const th = (1.25 - t * 0.45) * scale;
      const y = 0.32 * h + t * (h * 0.62);
      f.cone(k % 2 === 0 ? M.spruce : M.leafBlue, r, th, 0, y, 0, 10);
    }
    return;
  }
  const trunkH = (species === 2 ? 3.6 : 2.9) * scale * (0.9 + rng() * 0.25);
  const trunkR = (species === 2 ? 0.14 : 0.21) * scale;
  const barkMat = species === 2 ? M.birch : M.bark;
  f.cyl(barkMat, trunkR * 0.72, trunkR * 1.08, trunkH, 0, 0, 0, 8);
  // a couple of limbs
  const limbs = 2 + Math.floor(rng() * 2);
  for (let k = 0; k < limbs; k++) {
    const a = rng() * TAU;
    const g = new THREE.CylinderGeometry(trunkR * 0.32, trunkR * 0.5, 1.7 * scale, 6);
    g.rotateZ(0.65 + rng() * 0.3);
    g.rotateY(a);
    g.translate(Math.sin(a) * 0.55 * scale, trunkH * 0.92 + 0.35 * scale, Math.cos(a) * 0.55 * scale);
    f.add(barkMat, g);
  }
  const leafMats = species === 2
    ? [M.leafSpring, M.leafSummer, M.leafSpring]
    : species === 1
      ? [M.leafSummer, M.leafDark, M.leafSummer, M.leafSpring]
      : [M.leafSpring, M.leafSummer, M.leafDark, M.leafSpring];
  const clusters = 5 + Math.floor(rng() * 3);
  const crownR = (species === 2 ? 1.5 : 2.05) * scale;
  const crownY = trunkH + crownR * 0.6;
  for (let k = 0; k < clusters; k++) {
    const a = (k / clusters) * TAU + rng() * 0.9;
    const rad = k === 0 ? 0 : crownR * (0.5 + rng() * 0.34);
    const r = crownR * (0.5 + rng() * 0.3) * (species === 2 ? 0.8 : 1);
    const g = new THREE.IcosahedronGeometry(r, 1);
    g.scale(1, 0.72 + rng() * 0.34, 1);
    g.translate(Math.sin(a) * rad, crownY + (rng() - 0.35) * crownR * 0.95, Math.cos(a) * rad);
    f.add(leafMats[k % leafMats.length], g);
  }
}

// ------------------------------------------------------------------ memorials

function addWreath(store: Store, M: Record<string, THREE.MeshStandardMaterial>, fx: number, fy: number, fz: number, r: number, ribbonColor: number, ry = 0): void {
  const f = new Frame(store, fx, fy, fz, ry);
  f.torus(M.leafDark, r, r * 0.22, 0, r, 0, 'z', 18);
  const g = new THREE.TorusGeometry(r * 0.78, r * 0.3, 6, 16);
  g.translate(0, r, 0);
  f.add(ribbonColor === 0 ? M.redGranite : M.redGranite, g);
  // blossom dots
  const rng = mulberry32(Math.round(fx * 13 + fz * 7));
  for (let i = 0; i < 10; i++) {
    const a = (i / 10) * TAU + rng();
    f.sphere(i % 2 === 0 ? M.goldBright : M.limestone, r * 0.16, Math.cos(a) * r, r + Math.sin(a) * r, r * 0.22, 6, 5);
  }
  // ribbons hanging down
  f.box(M.redGranite, r * 0.22, r * 1.5, r * 0.08, -r * 0.3, -0.2, r * 0.26);
  f.box(M.redGranite, r * 0.22, r * 1.3, r * 0.08, r * 0.3, -0.1, r * 0.26);
}

/** Tomb of the Unknown Soldier — red granite wall with bronze helmet/laurel/wreaths, labradorite slab, bronze star + eternal flame. */
function addTombOfUnknownSoldier(store: Store, M: Record<string, THREE.MeshStandardMaterial>, terrain: Ground): void {
  const { x, z, ry } = TOMB_OF_UNKNOWN_SOLDIER;
  const gy = Math.max(terrain.heightAt(x, z), terrain.heightAt(x + 3, z - 3), terrain.heightAt(x - 3, z + 3), terrain.heightAt(x + 3, z + 3), terrain.heightAt(x - 3, z - 3));
  const f = new Frame(store, x, gy, z, ry);
  const L = GARDEN_PARTERRE_LIFT + 0.02;

  // foundation skirt (covers terrain slope), polished red granite forecourt + steps
  f.box(M.graniteGrey, 19.2, 1.1, 12.8, 0, L - 1.0, 2.4);
  f.box(M.granite, 17.5, 0.16, 11.0, 0, L, 2.4);
  f.box(M.graniteGrey, 19.0, 0.1, 12.6, 0, L + 0.16, 2.4);
  f.box(M.granite, 16.0, 0.14, 8.2, 0, L + 0.26, 2.0);
  f.box(M.graniteGrey, 18.0, 0.12, 1.0, 0, L + 0.16, 8.1);
  f.box(M.graniteGrey, 19.0, 0.07, 1.1, 0, L + 0.09, 9.2);
  for (const sx of [-1, 1]) f.box(M.redGranite, 0.5, 0.55, 8.4, sx * 8.15, L + 0.2, 2.0); // low red-granite cheek walls

  const baseY = L + 0.4;
  // memorial wall: red granite block with dark bronze coping
  f.box(M.redGranite, 10.6, 1.06, 0.96, 0, baseY, -0.55);
  f.box(M.bronzeDark, 10.85, 0.15, 1.15, 0, baseY + 1.06, -0.55);
  f.box(M.redGranite, 11.0, 0.18, 1.2, 0, baseY - 0.18, -0.55);
  // gold lettering: two lines of raised gold glyph tiles ("ИМЯ ТВОЁ НЕИЗВЕСТНО / ПОДВИГ ТВОЙ БЕССМЕРТЕН")
  const rng = mulberry32(1957);
  for (let line = 0; line < 2; line++) {
    const glyphs = line === 0 ? 24 : 25;
    const totalW = glyphs * 0.2;
    for (let i = 0; i < glyphs; i++) {
      if (i % 5 === 4) continue; // word gaps
      const gx = -totalW / 2 + i * 0.2 + 0.06;
      const gh = 0.11 + rng() * 0.1;
      f.box(M.gold, 0.085, gh, 0.03, gx, baseY + 0.5 - line * 0.24, -0.06);
    }
  }
  // bronze laurel wreath medallion on the wall
  f.torus(M.bronzeDark, 0.3, 0.075, 3.4, baseY + 0.62, -0.06, 'z', 16);
  f.sphere(M.bronze, 0.12, 3.4, baseY + 0.62, -0.06, 8, 6);

  // bronze helmet + laurel branch lying on the coping
  const helm = new THREE.SphereGeometry(0.33, 14, 10, 0, TAU, 0, PI * 0.62);
  helm.scale(1, 0.92, 1);
  helm.translate(1.7, baseY + 1.2, -0.5);
  f.add(M.bronzeDark, helm);
  const brim = new THREE.TorusGeometry(0.34, 0.045, 6, 16);
  brim.rotateX(PI / 2);
  brim.translate(1.7, baseY + 1.21, -0.5);
  f.add(M.bronzeDark, brim);
  for (let i = 0; i < 14; i++) {
    const t = i / 13;
    const bx = 2.25 + t * 2.9, bz = -0.35 + Math.sin(t * 2.4) * 0.28, by = baseY + 1.25 + Math.sin(t * PI) * 0.12;
    const leaf = new THREE.SphereGeometry(0.11, 6, 4);
    leaf.scale(1.8, 0.42, 0.9);
    leaf.rotateY(t * 1.8 + 0.4);
    leaf.translate(bx, by, bz);
    f.add(M.bronze, leaf);
  }
  // bronze drape fold under the branch
  f.box(M.bronze, 2.6, 0.06, 0.5, 3.2, baseY + 1.14, -0.55, 0.08);

  // eternal flame: black labradorite slab, bronze star, laurel ring and emissive flame
  const flameZ = 2.7;
  f.box(M.blackStone, 3.7, 0.14, 3.7, 0, baseY - 0.24, flameZ);
  f.box(M.bronzeDark, 3.9, 0.05, 3.9, 0, baseY - 0.3, flameZ);
  const star = new THREE.ExtrudeGeometry(starShape(0.82, 0.36, 5), { depth: 0.1, bevelEnabled: false });
  star.rotateX(-PI / 2);
  star.translate(0, baseY - 0.08, flameZ);
  f.add(M.bronze, star);
  f.torus(M.bronzeDark, 0.95, 0.07, 0, baseY - 0.05, flameZ, 'y', 24);
  // flame: three overlapping teardrops
  const flameParts: [number, number, number, number, THREE.MeshStandardMaterial][] = [
    [0.24, 0.95, 0.02, 0.0, M.flameOuter],
    [0.16, 0.72, -0.07, 0.05, M.flameCore],
    [0.13, 0.55, 0.11, 0.06, M.flameOuter],
  ];
  for (const [r, h, ox, oz, mm] of flameParts) {
    const g = new THREE.ConeGeometry(r, h, 8);
    g.translate(ox, baseY + 0.02 + h / 2, flameZ + oz);
    f.add(mm, g);
    const g2 = new THREE.SphereGeometry(r * 0.85, 8, 6);
    g2.translate(ox, baseY + 0.12, flameZ + oz);
    f.add(mm, g2);
  }

  // three flower wreaths standing on the coping, aligned with the wall
  for (let i = 0; i < 3; i++) {
    const lx = -3.9 + i * 1.15, lz = -0.62;
    const wx = x + lx * Math.cos(ry) + lz * Math.sin(ry);
    const wz = z - lx * Math.sin(ry) + lz * Math.cos(ry);
    addWreath(store, M, wx, gy + baseY + 1.21, wz, 0.34, 0, ry);
  }
}

/** Grotto «Ruins» — rusticated limestone arch portico at the foot of the Middle Arsenalnaya tower. */
function addGrottoRuins(store: Store, M: Record<string, THREE.MeshStandardMaterial>, terrain: Ground): void {
  const { x, z, ry } = GROTTO_RUINS;
  const gy = Math.max(terrain.heightAt(x, z), terrain.heightAt(x + 4, z), terrain.heightAt(x - 4, z), terrain.heightAt(x, z - 4));
  const f = new Frame(store, x, gy, z, ry);
  const B = 0.12;
  // foundation skirt, plinth and steps
  f.box(M.limestoneDark, 15.6, 1.3, 8.4, 0, B - 0.9, 0.4);
  f.box(M.limestoneDark, 15.0, 0.5, 7.4, 0, B, 0.2);
  f.box(M.limestone, 13.6, 0.35, 6.4, 0, B + 0.5, 0.1);
  f.box(M.limestone, 15.0, 0.22, 0.9, 0, B, 4.0);
  f.box(M.limestone, 14.0, 0.14, 0.9, 0, B, 4.8);
  const y0 = B + 0.85;

  // back wall with central arch opening (real recess) and flanking rusticated piers
  const back = archWallGeo(11.4, 7.4, 4.5, 6.1, 1.0);
  back.translate(0, y0, -1.5);
  f.add(M.limestone, back);
  // dark recess behind the arch
  f.box(M.blackStone, 4.9, 6.2, 0.4, 0, y0, -2.1);
  f.box(M.limestoneDark, 5.4, 0.35, 1.4, 0, y0 - 0.18, -1.3); // threshold
  // rustication courses on the outer piers
  for (const sx of [-1, 1]) {
    for (let k = 0; k < 7; k++) f.box(M.limestoneDark, 3.0, 0.16, 0.22, sx * 4.2, y0 + 0.35 + k * 0.95, -0.92);
    // side return walls of the recess
    f.box(M.limestoneDark, 0.35, 6.4, 2.6, sx * 2.5, y0, -1.7);
  }
  // arch ring (rusticated voussoirs)
  const ring = archRingGeo(4.5, 6.1, 0.5, 0.5);
  ring.translate(0, y0, -0.85);
  f.add(M.limestoneDark, ring);

  // four columns on pedestals
  for (const cx of [-4.9, -3.3, 3.3, 4.9]) {
    f.box(M.limestoneDark, 0.95, 0.55, 0.95, cx, y0 - 0.05, 1.4);
    f.box(M.limestone, 1.12, 0.16, 1.12, cx, y0 + 0.5, 1.4);
    f.cyl(M.limestone, 0.36, 0.44, 4.9, cx, y0 + 0.66, 1.4, 14);
    f.cyl(M.limestone, 0.42, 0.4, 0.12, cx, y0 + 1.8, 1.4, 14);
    f.box(M.limestone, 0.92, 0.16, 0.92, cx, y0 + 5.56, 1.4);
    f.box(M.limestone, 1.12, 0.28, 1.12, cx, y0 + 5.72, 1.4);
  }
  // entablature across the portico
  f.box(M.limestone, 12.6, 0.85, 1.7, 0, y0 + 6.0, 1.35);
  f.box(M.limestoneDark, 12.9, 0.22, 2.0, 0, y0 + 6.85, 1.35);
  // attic / broken pediment look
  f.box(M.limestone, 7.4, 1.15, 1.3, 0, y0 + 7.07, 1.0);
  f.box(M.limestoneDark, 7.8, 0.2, 1.6, 0, y0 + 8.22, 1.0);
  f.box(M.limestone, 7.0, 0.5, 1.1, 0, y0 + 8.42, 1.0);
  // inscription plaque on the attic
  f.box(M.redGranite, 3.2, 0.55, 0.08, 0, y0 + 7.35, 1.68);
  // stone urns on the corners
  for (const sx of [-1, 1]) {
    f.box(M.limestone, 1.2, 0.5, 1.2, sx * 5.3, y0 + 6.15, 1.35);
    f.cyl(M.limestoneDark, 0.42, 0.28, 0.35, sx * 5.3, y0 + 6.65, 1.35, 10);
    f.cyl(M.limestone, 0.3, 0.46, 0.95, sx * 5.3, y0 + 7.0, 1.35, 12);
    f.torus(M.limestone, 0.44, 0.09, sx * 5.3, y0 + 7.95, 1.35, 'y', 14);
    f.cone(M.limestoneDark, 0.5, 0.55, sx * 5.3, y0 + 8.04, 1.35, 12);
  }
  // shallow fountain basin in front (garden side)
  f.cyl(M.limestone, 2.5, 2.6, 0.42, 0, B, 6.1, 24);
  f.cyl(M.limestoneDark, 2.72, 2.72, 0.2, 0, B + 0.42, 6.1, 24);
  f.cyl(M.water, 2.28, 2.28, 0.06, 0, B + 0.41, 6.1, 24);
  f.cyl(M.limestone, 0.34, 0.46, 0.75, 0, B + 0.4, 6.1, 12);
  f.cyl(M.limestone, 0.75, 0.5, 0.24, 0, B + 1.15, 6.1, 16);
  f.cyl(M.water, 0.62, 0.62, 0.06, 0, B + 1.38, 6.1, 16);
  // small water jet
  f.cyl(M.lampGlass, 0.05, 0.09, 0.7, 0, B + 1.42, 6.1, 6);
}

/** Gold double-headed eagle crest for the obelisk (extruded silhouette + body/heads). */
function addObeliskEagle(store: Store, M: Record<string, THREE.MeshStandardMaterial>, wx: number, wy: number, wz: number, s: number, ry: number): void {
  const f = new Frame(store, wx, wy, wz, ry);
  const gold = M.goldBright;
  const wing: [number, number][] = [[0.08, 0.3], [0.5, 0.6], [0.96, 0.84], [0.88, 0.58], [1.04, 0.52], [0.82, 0.36], [0.96, 0.24], [0.64, 0.14], [0.72, -0.02], [0.4, -0.06], [0.14, -0.18]];
  const sh = new THREE.Shape();
  sh.moveTo(wing[0][0], wing[0][1]);
  for (let i = 1; i < wing.length; i++) sh.lineTo(wing[i][0], wing[i][1]);
  sh.closePath();
  const g = new THREE.ExtrudeGeometry(sh, { depth: 0.1, bevelEnabled: false });
  g.translate(0, 0, -0.05);
  const variants = [g.clone(), (() => { const q = g.clone(); q.scale(-1, 1, 1); return q; })(), (() => { const q = g.clone(); q.rotateY(PI / 2); return q; })(), (() => { const q = g.clone(); q.scale(-1, 1, 1); q.rotateY(PI / 2); return q; })()];
  for (const geo of variants) { geo.scale(s, s, s); f.add(gold, geo); }
  f.sphere(gold, 0.3 * s, 0, 0.42 * s, 0, 8, 6);
  f.cone(gold, 0.22 * s, 0.42 * s, 0, -0.08 * s, 0, 6);
  for (const sx of [-1, 1]) {
    f.sphere(gold, 0.13 * s, sx * 0.24 * s, 0.78 * s, 0, 8, 6);
    const beak = new THREE.ConeGeometry(0.06 * s, 0.2 * s, 6);
    beak.rotateZ(-sx * PI / 2);
    beak.translate(sx * 0.42 * s, 0.8 * s, 0);
    f.add(gold, beak);
  }
  f.cone(gold, 0.14 * s, 0.26 * s, 0, 0.9 * s, 0, 6);
  f.sphere(gold, 0.2 * s, 0, -0.28 * s, 0, 8, 6);
}

/** Romanov Obelisk — stepped granite pedestal, tapering shaft, gold «РОМАНОВЫ» band, gold double-headed eagle, round flowerbed. */
function addRomanovObelisk(store: Store, M: Record<string, THREE.MeshStandardMaterial>, terrain: Ground): void {
  const { x, z } = ROMANOV_OBELISK;
  const gy = terrain.heightAt(x, z);
  // round flowerbed around the obelisk (kerb + flower carpet)
  const kerbPts = 40;
  const ringPts: [number, number][] = [];
  for (let i = 0; i < kerbPts; i++) { const a = (i / kerbPts) * TAU; ringPts.push([x + Math.cos(a) * 5.6, z + Math.sin(a) * 5.6]); }
  const gDelta = terrainSurface(ringPts, terrain, GARDEN_PARTERRE_LIFT + 0.015, (px, pz) => [px / 2.2, pz / 2.2], 6);
  if (gDelta) storeAdd(store, M.flower, gDelta);
  const f = new Frame(store, x, gy, z, 0);
  // low granite kerb ring around the flowerbed
  for (let i = 0; i < 32; i++) {
    const a0 = (i / 32) * TAU, a1 = ((i + 1) / 32) * TAU;
    const mx = Math.cos((a0 + a1) / 2) * 5.72, mz = Math.sin((a0 + a1) / 2) * 5.72;
    const segLen = 2 * 5.72 * Math.sin(PI / 32) + 0.08;
    const g = new THREE.BoxGeometry(segLen, 0.46, 0.24);
    g.rotateY(-((a0 + a1) / 2) + PI / 2);
    g.translate(mx, GARDEN_PARTERRE_LIFT + 0.02, mz);
    f.add(M.graniteGrey, g);
  }
  const B = 0.1;
  // foundation skirt + three stepped granite plinths
  f.box(M.graniteGrey, 5.8, 1.0, 5.8, 0, B - 0.85, 0);
  f.box(M.graniteGrey, 5.6, 0.26, 5.6, 0, B, 0);
  f.box(M.graniteGrey, 4.7, 0.26, 4.7, 0, B + 0.26, 0);
  f.box(M.graniteGrey, 3.8, 0.3, 3.8, 0, B + 0.52, 0);
  // pedestal with bronze relief plaques and cornice
  const pY = B + 0.82;
  f.box(M.graniteGrey, 2.7, 2.0, 2.7, 0, pY, 0);
  f.box(M.graniteGrey, 3.05, 0.3, 3.05, 0, pY + 2.0, 0);
  for (let k = 0; k < 4; k++) {
    const a = (k * PI) / 2;
    const nx = Math.sin(a), nz = Math.cos(a);
    const g = new THREE.BoxGeometry(1.7, 1.25, 0.07);
    g.rotateY(a);
    g.translate(nx * 1.37, pY + 1.0, nz * 1.37);
    f.add(M.bronzeDark, g);
    const g2 = new THREE.BoxGeometry(1.3, 0.85, 0.09);
    g2.rotateY(a);
    g2.translate(nx * 1.38, pY + 1.0, nz * 1.38);
    f.add(M.bronze, g2);
  }
  // tapering four-sided shaft (12.6 m)
  const shY = pY + 2.3;
  const shaft = new THREE.CylinderGeometry(0.42 * SQRT2, 1.0 * SQRT2, 12.6, 4, 1);
  shaft.rotateY(PI / 4);
  shaft.translate(0, shY + 12.6 / 2, 0);
  f.add(M.graniteGrey, shaft);
  // gold «РОМАНОВЫ» band: glyph tiles on all four faces near the base
  const rng = mulberry32(1913);
  for (let k = 0; k < 4; k++) {
    const a = (k * PI) / 2;
    const nx = Math.sin(a), nz = Math.cos(a);
    const tx = Math.cos(a), tz = -Math.sin(a);
    const glyphs = 8;
    for (let i = 0; i < glyphs; i++) {
      const off = (i - (glyphs - 1) / 2) * 0.2;
      const g = new THREE.BoxGeometry(0.1, 0.2 + rng() * 0.08, 0.05);
      g.rotateY(a);
      g.translate(nx * 1.27 + tx * off, shY + 1.35, nz * 1.27 + tz * off);
      f.add(M.goldBright, g);
    }
    const band = new THREE.BoxGeometry(1.9, 0.07, 0.05);
    band.rotateY(a);
    band.translate(nx * 1.27, shY + 1.68, nz * 1.27);
    f.add(M.gold, band);
  }
  // shaft cap + gold eagle
  f.box(M.gold, 1.15, 0.22, 1.15, 0, shY + 12.6, 0);
  f.sphere(M.gold, 0.34, 0, shY + 13.0, 0, 10, 8);
  addObeliskEagle(store, M, x, gy + shY + 13.35, z, 1.25, 0.5);
}

// ------------------------------------------------------------------ street furniture

function addLamp(store: Store, M: Record<string, THREE.MeshStandardMaterial>, x: number, z: number, y: number, ry: number): void {
  const f = new Frame(store, x, y, z, ry);
  f.cyl(M.iron, 0.22, 0.3, 0.45, 0, 0, 0, 10);
  f.cyl(M.iron, 0.1, 0.16, 3.9, 0, 0.45, 0, 10);
  f.cyl(M.iron, 0.2, 0.24, 0.16, 0, 1.0, 0, 10);
  for (const sx of [-1, 1]) {
    // curved arm: two struts meeting at the lantern
    const strut = new THREE.CylinderGeometry(0.045, 0.05, 1.25, 6);
    strut.rotateZ(sx * 1.05);
    strut.translate(sx * 0.55, 4.05, 0);
    f.add(M.iron, strut);
    // lantern
    f.cyl(M.iron, 0.2, 0.13, 0.16, sx * 1.02, 4.28, 0, 6);
    f.cyl(M.lampGlass, 0.25, 0.17, 0.52, sx * 1.02, 3.78, 0, 6);
    f.cone(M.iron, 0.27, 0.3, sx * 1.02, 4.44, 0, 6);
    f.sphere(M.iron, 0.07, sx * 1.02, 4.78, 0, 6, 5);
  }
  f.sphere(M.iron, 0.11, 0, 4.4, 0, 8, 6);
  f.cone(M.iron, 0.09, 0.42, 0, 4.45, 0, 6);
}

function addBench(store: Store, M: Record<string, THREE.MeshStandardMaterial>, x: number, z: number, y: number, ry: number): void {
  const f = new Frame(store, x, y, z, ry);
  for (const sx of [-0.82, 0.82]) {
    f.box(M.iron, 0.09, 0.44, 0.52, sx, 0, 0);
    f.box(M.iron, 0.09, 0.55, 0.09, sx, 0.42, -0.26); // back upright
    f.box(M.iron, 0.12, 0.06, 0.6, sx, 0.86, -0.18); // armrest top
    f.box(M.iron, 0.07, 0.42, 0.07, sx, 0.44, 0.2); // armrest front support
  }
  for (let i = 0; i < 3; i++) f.box(M.wood, 1.9, 0.055, 0.14, 0, 0.44, -0.16 + i * 0.17);
  for (let i = 0; i < 3; i++) f.box(M.wood, 1.9, 0.13, 0.05, 0, 0.58 + i * 0.16, -0.27);
}

function addBin(store: Store, M: Record<string, THREE.MeshStandardMaterial>, x: number, z: number, y: number): void {
  const f = new Frame(store, x, y, z, 0);
  f.cyl(M.iron, 0.28, 0.24, 0.78, 0, 0, 0, 10);
  f.torus(M.iron, 0.28, 0.045, 0, 0.8, 0, 'y', 12);
  f.cyl(M.iron, 0.33, 0.33, 0.06, 0, 0.82, 0, 10);
}

/** Cast-iron + stone-pillar fence along the Mokhovaya boundary, with gaps where paths exit. */
function addBoundaryFence(store: Store, M: Record<string, THREE.MeshStandardMaterial>, terrain: Ground, paths: ReadonlyArray<ReadonlyArray<readonly [number, number]>>): void {
  const boundary: [number, number][] = [
    [-387.0, 729.3], [-386.1, 733.8], [-381.2, 693.5], [-372.3, 654.4], [-319.9, 456.6], [-299.3, 383.0],
    [-278.8, 388.5], [-268.4, 350.3], [-260.0, 352.6], [-257.5, 342.8], [-278.4, 337.5], [-279.8, 342.4],
    [-284.5, 341.1], [-241.2, 187.9], [-235.6, 189.4], [-222.4, 154.9], [-211.3, 132.4], [-191.8, 99.2],
    [-144.6, 70.9], [-101.3, 59.5], [-91.9, 52.2],
  ];
  const nearPath = (x: number, z: number): boolean => {
    for (const pts of paths) {
      for (let i = 0; i < pts.length - 1; i++) {
        const a = pts[i], b = pts[i + 1];
        const dx = b[0] - a[0], dz = b[1] - a[1];
        const l2 = dx * dx + dz * dz || 1;
        let t = ((x - a[0]) * dx + (z - a[1]) * dz) / l2;
        t = Math.max(0, Math.min(1, t));
        if (Math.hypot(x - (a[0] + dx * t), z - (a[1] + dz * t)) < 3.0) return true;
      }
    }
    return false;
  };
  for (let s = 0; s < boundary.length - 1; s++) {
    const a = boundary[s], b = boundary[s + 1];
    const dx = b[0] - a[0], dz = b[1] - a[1];
    const len = Math.hypot(dx, dz);
    if (len < 0.5) continue;
    const ux = dx / len, uz = dz / len;
    const steps = Math.max(1, Math.round(len / 2.4));
    for (let i = 0; i <= steps; i++) {
      const t = i / steps;
      const px = a[0] + dx * t, pz = a[1] + dz * t;
      if (nearPath(px, pz)) continue;
      const y = terrain.heightAt(px, pz);
      const f = new Frame(store, px, y, pz, 0);
      // stone pillar every 4th sample, iron post otherwise
      if (i % 4 === 0 && s > 0) {
        f.box(M.limestoneDark, 0.62, 1.9, 0.62, 0, -0.35, 0);
        f.box(M.limestone, 0.76, 0.16, 0.76, 0, 1.54, 0);
        f.sphere(M.limestone, 0.26, 0, 1.86, 0, 8, 6);
      } else {
        f.box(M.iron, 0.14, 1.55, 0.14, 0, -0.2, 0);
        // vertical bars between samples handled by rails below
      }
      // short rail + bars toward the next sample along the segment
      const t2 = Math.min(1, t + 1 / steps);
      const qx = a[0] + dx * t2, qz = a[1] + dz * t2;
      if (!nearPath(qx, qz)) {
        const segX = qx - px, segZ = qz - pz, segL = Math.hypot(segX, segZ);
        if (segL > 0.2) {
          const qy = terrain.heightAt(qx, qz);
          for (const railY of [0.42, 1.24]) {
            const p0 = new THREE.Vector3(px, y + railY, pz), p1 = new THREE.Vector3(qx, qy + railY, qz);
            const dir = p1.clone().sub(p0); const L = dir.length();
            const g = new THREE.BoxGeometry(L, 0.055, 0.05);
            const q = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(1, 0, 0), dir.clone().normalize());
            g.applyQuaternion(q);
            g.translate((p0.x + p1.x) / 2, (p0.y + p1.y) / 2, (p0.z + p1.z) / 2);
            storeAdd(store, M.iron, g);
          }
          // vertical bars every ~0.6 m along the segment
          const nBars = Math.max(1, Math.floor(segL / 0.6));
          for (let j = 1; j < nBars; j++) {
            const tt = j / nBars;
            const bx = px + segX * tt, bz = pz + segZ * tt, by = y + (qy - y) * tt;
            const g = new THREE.BoxGeometry(0.035, 1.12, 0.035);
            g.translate(bx, by + 0.83, bz);
            storeAdd(store, M.iron, g);
          }
        }
      }
      void ux; void uz;
    }
  }
}

function addGatePillar(store: Store, M: Record<string, THREE.MeshStandardMaterial>, x: number, z: number, terrain: Ground): void {
  const f = new Frame(store, x, terrain.heightAt(x, z), z, 0);
  f.box(M.limestoneDark, 0.9, 2.5, 0.9, 0, -0.3, 0);
  f.box(M.limestone, 1.1, 0.2, 1.1, 0, 2.2, 0);
  f.box(M.limestone, 0.7, 0.35, 0.7, 0, 2.4, 0);
  f.cyl(M.iron, 0.09, 0.14, 0.4, 0, 2.75, 0, 8);
  f.sphere(M.lampGlass, 0.24, 0, 3.3, 0, 10, 8);
  f.cone(M.iron, 0.28, 0.26, 0, 3.52, 0, 8);
  f.sphere(M.iron, 0.07, 0, 3.85, 0, 6, 5);
}

// ------------------------------------------------------------------ parterre selection

function isParterreBed(cx: number, cz: number, area: number): boolean {
  if (area < 45 || area > 520) return false;
  const dObelisk = Math.hypot(cx - ROMANOV_OBELISK.x, cz - ROMANOV_OBELISK.z);
  if (dObelisk < 34) return true;
  const dGrotto = Math.hypot(cx - GROTTO_RUINS.x, cz - GROTTO_RUINS.z);
  if (dGrotto < 30) return true;
  const dTomb = Math.hypot(cx - TOMB_OF_UNKNOWN_SOLDIER.x, cz - TOMB_OF_UNKNOWN_SOLDIER.z);
  if (dTomb < 34) return true;
  // central garden: a curated subset of the formal beds between z ~385 and 630
  if (cz > 385 && cz < 630 && area > 170 && (Math.floor(cx / 9) + Math.floor(cz / 11)) % 3 === 0) return true;
  // south garden decorative beds, sparse
  if (cz >= 630 && area > 150 && (Math.floor(cx / 7) + Math.floor(cz / 9)) % 4 === 0) return true;
  return false;
}

// ------------------------------------------------------------------ main builder

/**
 * Build the Alexander Garden enrichment group for tile -1_0.
 * @param terrain terrain sampler (every vertex follows heightAt)
 * @param data raw OSM tile -1_0 (lawns, footpaths, trees)
 * @param tx tile x (must be -1); tz tile z (must be 0)
 */
export function buildAlexanderGarden(terrain: Ground, data: RawTile, tx: number = TILE_X, tz: number = TILE_Z): THREE.Group {
  const M = getMaterials();
  const store: Store = new Map();
  const ox = tx * TILE_SIZE, oz = tz * TILE_SIZE;
  // The generic tile ground is a 16x16 heightfield (64 m cells), which deviates from the
  // true bilinear SRTM terrain by up to ~1.1 m on the Kremlin hill: around the obelisk the
  // rendered ground sheet sits ~0.8 m ABOVE the real terrain and would bury the garden.
  // Sample the rendered ground grid and sit garden surfaces on max(true terrain, ground sheet).
  const coarseGroundY = (x: number, z: number): number => {
    const lx = (x - ox) / 64, lz = (z - oz) / 64;
    const ix = Math.floor(lx), iz = Math.floor(lz);
    const fx = lx - ix, fz = lz - iz;
    const h = (i: number, j: number): number => terrain.heightAt(ox + i * 64, oz + j * 64);
    const a = h(ix, iz), b = h(ix + 1, iz), c = h(ix, iz + 1), d = h(ix + 1, iz + 1);
    return (a + (b - a) * fx) * (1 - fz) + (c + (d - c) * fx) * fz - 0.3;
  };
  const ground: Ground = { heightAt: (x: number, z: number) => Math.max(terrain.heightAt(x, z), coarseGroundY(x, z)) };
  const group = new THREE.Group();
  group.name = 'alexander_garden';
  const rng = mulberry32(20261223);

  // ---- 1. base lawn surface covering both garden polygons ---------------------
  const uvLawn: UvFn = (x, z) => [x / 4.0, z / 4.0];
  for (const ring of GARDEN_RINGS) {
    const g = terrainSurface(ring, ground, GARDEN_BASE_LIFT, uvLawn, 8);
    if (g) storeAdd(store, M.lawn, g);
  }

  // ---- 2. OSM footpaths inside the garden ------------------------------------
  // Every real footpath/footway is rendered as a terrain-following ribbon on top of
  // the lawn; the long ones additionally get a granite promenade surface.
  const gardenPaths: [number, number][][] = [];
  const promenades: [number, number][][] = [];
  const uvGravel: UvFn = (x, z) => [x / 2.6, z / 2.6];
  const uvGranite: UvFn = (x, z) => [x / 3.0, z / 3.0];
  for (const r of data.roads) {
    const pts = r.p.map(p => [p[0] + ox, p[1] + oz] as [number, number]);
    if (pts.length < 2) continue;
    const mid = pts[Math.floor(pts.length / 2)];
    if (!inAlexanderGarden(mid[0], mid[1])) continue;
    const cls = r.c || 0;
    if (!(cls === 9 || cls === 12 || cls === 6 || cls === 8)) continue;
    // keep only paths substantially inside the garden
    const inside = pts.every(p => inAlexanderGarden(p[0], p[1]));
    if (!inside) continue;
    gardenPaths.push(pts);
    let len = 0; for (let i = 0; i < pts.length - 1; i++) len += Math.hypot(pts[i + 1][0] - pts[i][0], pts[i + 1][1] - pts[i][1]);
    const width = cls === 6 || cls === 8 ? 3.4 : cls === 12 ? 1.6 : 2.5;
    const ribbon = ribbonGeometry(pts, width, ground, GARDEN_BASE_LIFT + 0.008, uvGravel);
    if (ribbon) storeAdd(store, M.gravel, ribbon);
    if (cls === 9 && len > 150) promenades.push(pts);
  }
  // granite promenades along the long OSM paths
  for (const pts of promenades) {
    const ribbon = ribbonGeometry(pts, 3.6, ground, GARDEN_ALLEY_LIFT, uvGranite);
    if (ribbon) storeAdd(store, M.granite, ribbon);
  }

  // ---- 3. lawn beds and carpet flowerbeds from the OSM inner green polygons --
  // The base is already lawn, so only the raised mown beds and the flower parterres
  // are drawn explicitly.
  const uvFlower: UvFn = (x, z) => [x / 2.2, z / 2.2];
  type Lawn = { ring: [number, number][]; area: number; cx: number; cz: number; parterre: boolean };
  const lawns: Lawn[] = [];
  for (const gpoly of data.green) {
    const ring = gpoly.o.map(p => [p[0] + ox, p[1] + oz] as [number, number]);
    if (ring.length < 3) continue;
    const area = ringArea(ring);
    if (area > 5000) continue; // outer garden polygons already drawn as base
    if (area < 8) continue;
    const [cx, cz] = ringCentroid(ring);
    if (!inAlexanderGarden(cx, cz)) continue;
    const parterre = isParterreBed(cx, cz, area);
    if (parterre) {
      const geo = terrainSurface(ring, ground, GARDEN_PARTERRE_LIFT, uvFlower, 7);
      if (geo) storeAdd(store, M.flower, geo);
    }
    lawns.push({ ring, area, cx, cz, parterre });
  }

  // ---- 4. trees sampled inside the lawn polygons -----------------------------
  const tooCloseToFeature = (x: number, z: number): boolean => {
    if (Math.hypot(x - TOMB_OF_UNKNOWN_SOLDIER.x, z - TOMB_OF_UNKNOWN_SOLDIER.z) < 16) return true;
    if (Math.hypot(x - ROMANOV_OBELISK.x, z - ROMANOV_OBELISK.z) < 12) return true;
    if (Math.hypot(x - GROTTO_RUINS.x, z - GROTTO_RUINS.z) < 14) return true;
    return false;
  };
  const placedTrees: [number, number][] = [];
  const treeRng = mulberry32(424242);
  for (let li = 0; li < lawns.length; li++) {
    const L = lawns[li];
    if (L.parterre || L.area < 65) continue;
    const want = Math.max(1, Math.min(4, Math.round(L.area / 105)));
    let placed = 0, tries = 0;
    const xs = L.ring.map(p => p[0]), zs = L.ring.map(p => p[1]);
    const minX = Math.min(...xs), maxX = Math.max(...xs), minZ = Math.min(...zs), maxZ = Math.max(...zs);
    while (placed < want && tries < want * 26) {
      tries++;
      const x = minX + treeRng() * (maxX - minX), z = minZ + treeRng() * (maxZ - minZ);
      if (!pointInRing(x, z, L.ring)) continue;
      // keep 1.5 m off the lawn edge (shrink test via nearby sample)
      let edgeOk = true;
      for (let k = 0; k < 8 && edgeOk; k++) { const a = (k / 8) * TAU; if (!pointInRing(x + Math.cos(a) * 1.5, z + Math.sin(a) * 1.5, L.ring)) edgeOk = false; }
      if (!edgeOk) continue;
      if (tooCloseToFeature(x, z)) continue;
      if (placedTrees.some(t => Math.hypot(t[0] - x, t[1] - z) < 7.0)) continue;
      // species: spruces are weighted toward the Kremlin-wall (east) side and the north entrance
      const r = treeRng();
      let species: Species;
      if (r < 0.16) species = 3;
      else if (r < 0.32) species = 2;
      else if (r < 0.56) species = 1;
      else species = 0;
      const scale = 0.9 + treeRng() * 0.42;
      addTree(store, M, x, z, ground.heightAt(x, z), species, scale, treeRng);
      placedTrees.push([x, z]);
      placed++;
    }
  }

  // a few extra trees along the west boundary near the fence (row effect)
  const rowAnchors: [number, number][] = [[-118, 84], [-139, 112], [-160, 146], [-178, 180], [-196, 218], [-212, 254], [-228, 292], [-245, 330], [-262, 372], [-278, 414]];
  for (const [ax, az] of rowAnchors) {
    const x = ax + (treeRng() - 0.5) * 3.5, z = az + (treeRng() - 0.5) * 3.5;
    if (!inAlexanderGarden(x, z) || tooCloseToFeature(x, z)) continue;
    if (placedTrees.some(t => Math.hypot(t[0] - x, t[1] - z) < 7)) continue;
    const species: Species = treeRng() < 0.3 ? 1 : 0;
    addTree(store, M, x, z, ground.heightAt(x, z), species, 0.95 + treeRng() * 0.3, treeRng);
    placedTrees.push([x, z]);
  }

  // ---- 5. memorials ----------------------------------------------------------
  addTombOfUnknownSoldier(store, M, ground);
  addGrottoRuins(store, M, ground);
  addRomanovObelisk(store, M, ground);

  // ---- 6. lamps, benches, bins along the promenades --------------------------
  const usedFurniture: [number, number][] = [];
  for (const pts of promenades) {
    // cumulative length
    let acc = 0;
    let nextLamp = 14 + rng() * 6, nextBench = 26 + rng() * 8;
    for (let i = 0; i < pts.length - 1; i++) {
      const a = pts[i], b = pts[i + 1];
      const segLen = Math.hypot(b[0] - a[0], b[1] - a[1]);
      if (segLen < 0.5) continue;
      const ux = (b[0] - a[0]) / segLen, uz = (b[1] - a[1]) / segLen;
      const nx = uz, nz = -ux;
      while (nextLamp <= acc + segLen) {
        const t = (nextLamp - acc) / segLen;
        const px = a[0] + (b[0] - a[0]) * t, pz = a[1] + (b[1] - a[1]) * t;
        const side = rng() < 0.5 ? 1 : -1;
        const lx = px + nx * side * 2.3, lz = pz + nz * side * 2.3;
        if (inAlexanderGarden(lx, lz) && !nearMemorial(lx, lz) && !usedFurniture.some(u => Math.hypot(u[0] - lx, u[1] - lz) < 6)) {
          const ry = Math.atan2(ux, uz) + (side > 0 ? 0 : PI);
          addLamp(store, M, lx, lz, ground.heightAt(lx, lz), ry);
          usedFurniture.push([lx, lz]);
        }
        nextLamp += 20 + rng() * 6;
      }
      while (nextBench <= acc + segLen) {
        const t = (nextBench - acc) / segLen;
        const px = a[0] + (b[0] - a[0]) * t, pz = a[1] + (b[1] - a[1]) * t;
        const side = rng() < 0.5 ? 1 : -1;
        const bx = px + nx * side * 2.5, bz = pz + nz * side * 2.5;
        if (inAlexanderGarden(bx, bz) && !nearMemorial(bx, bz) && !usedFurniture.some(u => Math.hypot(u[0] - bx, u[1] - bz) < 5)) {
          // bench faces the path
          const ry = Math.atan2(-nx * side, -nz * side);
          addBench(store, M, bx, bz, ground.heightAt(bx, bz), ry);
          usedFurniture.push([bx, bz]);
          if (rng() < 0.55) addBin(store, M, bx + 1.5, bz + 0.3, ground.heightAt(bx + 1.5, bz + 0.3));
        }
        nextBench += 27 + rng() * 9;
      }
      acc += segLen;
    }
  }

  // ---- 7. boundary fence + gate pillars --------------------------------------
  addBoundaryFence(store, M, ground, gardenPaths);
  for (const [gx, gz] of [[-97.5, 57.5], [-109.0, 55.0], [-388.5, 724.0], [-381.0, 736.0]] as [number, number][]) {
    addGatePillar(store, M, gx, gz, ground);
  }

  // ---- 8. merge per material into meshes ---------------------------------------
  let triangles = 0;
  for (const [mat, geos] of store) {
    if (!geos.length) continue;
    const merged = mergeGeometries(geos, false);
    for (const g of geos) g.dispose();
    if (!merged) continue;
    merged.computeBoundingSphere();
    const mesh = new THREE.Mesh(merged, mat);
    mesh.name = 'alexander_garden:' + mat.name;
    mesh.castShadow = mat !== M.gravel && mat !== M.lawn && mat !== M.flower && mat !== M.granite && mat !== M.graniteGrey;
    mesh.receiveShadow = true;
    group.add(mesh);
    triangles += merged.getAttribute('position').count / 3;
  }
  group.userData.alexanderGarden = { triangles: Math.round(triangles), lawns: lawns.length, parterres: lawns.filter(l => l.parterre).length, trees: placedTrees.length, promenades: promenades.length };
  return group;
}

function nearMemorial(x: number, z: number): boolean {
  if (Math.hypot(x - TOMB_OF_UNKNOWN_SOLDIER.x, z - TOMB_OF_UNKNOWN_SOLDIER.z) < 13) return true;
  if (Math.hypot(x - ROMANOV_OBELISK.x, z - ROMANOV_OBELISK.z) < 9) return true;
  if (Math.hypot(x - GROTTO_RUINS.x, z - GROTTO_RUINS.z) < 12) return true;
  return false;
}
