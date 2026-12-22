import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import type { RawTile, Vec2 } from '../types';
import { hash32 } from '../render/facadeMaterials';
import { RED_SQUARE_PAVING_WORLD, pointInPoly2D } from '../data/landmarks';

/**
 * Higher-detail procedural vegetation for OSM tiles: five tree species and two
 * shrub species with smooth-shaded, multi-cluster crowns (replacing the old
 * 20-triangle icosahedron blobs), plus deterministic park understory / extra
 * street-park trees seeded from the tile itself. Everything is original
 * procedural geometry with vertex colours (no textures, no per-frame allocs).
 */

export const TREE_SPECIES = ['linden', 'birch', 'spruce', 'poplar', 'oak'] as const;
export const SHRUB_SPECIES = ['bush', 'juniper'] as const;
export const TREE_SPECIES_COUNT = TREE_SPECIES.length;
export const SHRUB_SPECIES_COUNT = SHRUB_SPECIES.length;

type RGB = [number, number, number];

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

function paint(geom: THREE.BufferGeometry, base: RGB, shadeY = 0, heightRef = 1): THREE.BufferGeometry {
  const pos = geom.getAttribute('position');
  const arr = new Float32Array(pos.count * 3);
  for (let i = 0; i < pos.count; i++) {
    let f = 1;
    if (shadeY && heightRef > 0) {
      // Darken lower/inner canopy, brighten sun-facing top for readable volume.
      const y = pos.getY(i);
      f = Math.max(0.68, Math.min(1.18, 0.82 + (y / heightRef) * 0.36));
    }
    arr[i * 3] = base[0] * f; arr[i * 3 + 1] = base[1] * f; arr[i * 3 + 2] = base[2] * f;
  }
  geom.setAttribute('color', new THREE.BufferAttribute(arr, 3));
  return geom;
}

function sphere(r: number, wSeg: number, hSeg: number, x: number, y: number, z: number, sx: number, sy: number, sz: number): THREE.BufferGeometry {
  const g = new THREE.SphereGeometry(r, wSeg, hSeg);
  g.scale(sx, sy, sz);
  g.translate(x, y, z);
  return g;
}

function cyl(rTop: number, rBot: number, h: number, y: number, seg = 7, x = 0, z = 0): THREE.BufferGeometry {
  const g = new THREE.CylinderGeometry(rTop, rBot, h, seg, 1, false);
  g.translate(x, y + h / 2, z);
  return g;
}

function finish(parts: THREE.BufferGeometry[]): THREE.BufferGeometry {
  const ng = parts.map(g => (g.index ? g.toNonIndexed() : g));
  const merged = mergeGeometries(ng, false) || ng[0];
  merged.computeBoundingSphere();
  return merged;
}

export type VegetationLod = 'high' | 'low';
const treeGeoCache = new Map<string, THREE.BufferGeometry>();
const shrubGeoCache = new Map<string, THREE.BufferGeometry>();

/**
 * Mirror main.ts quality detection without a main.ts hook: low quality = explicit
 * ?quality=low or coarse pointer without an explicit default/high override.
 * Node tests have no window/location and get the full high-detail meshes.
 */
export function getVegetationLod(): VegetationLod {
  if (typeof location === 'undefined') return 'high';
  try {
    const params = new URLSearchParams(location.search);
    const override = params.get('trees');
    if (override === 'low' || override === 'high') return override;
    const p = params.get('quality');
    if (p === 'low') return 'low';
    if (p === 'default' || p === 'high') return 'high';
    return typeof matchMedia === 'function' && matchMedia('(pointer: coarse)').matches ? 'low' : 'high';
  } catch { return 'high'; }
}

/** Species-weighted deterministic pick (linden dominates Moscow streets, birch 20%, oak 15%, poplar 15%, spruce 15%). */
export function treeSpeciesFor(tx: number, tz: number, index: number): number {
  const r = hash32(tx, tz, index + 5000) % 100;
  if (r < 34) return 0; // linden / broadleaf
  if (r < 54) return 1; // birch
  if (r < 69) return 4; // oak
  if (r < 84) return 3; // poplar
  return 2; // spruce
}

export function getTreeGeometry(species: number, lod: VegetationLod = 'high'): THREE.BufferGeometry {
  const sp = ((species % TREE_SPECIES_COUNT) + TREE_SPECIES_COUNT) % TREE_SPECIES_COUNT;
  const key = sp + ':' + lod;
  const cached = treeGeoCache.get(key); if (cached) return cached;
  const parts: THREE.BufferGeometry[] = [];
  const bark: RGB = [0.29, 0.24, 0.17];
  const low = lod === 'low';
  if (sp === 0) {
    // Linden: spreading multi-cluster crown + trunk limbs. Low LOD keeps the 4 main clusters.
    parts.push(paint(cyl(0.17, 0.30, 3.2, 0, low ? 6 : 8), bark));
    if (low) {
      for (const [x, y, z, r, sy] of [[0, 5.0, 0, 2.35, 0.9], [1.5, 4.35, 0.45, 1.7, 0.86], [-1.45, 4.35, -0.4, 1.7, 0.88], [0.2, 6.0, -0.4, 1.65, 0.84], [0.2, 4.2, 1.35, 1.45, 0.82], [-0.2, 4.2, -1.35, 1.45, 0.82]] as number[][]) {
        parts.push(paint(sphere(r, 6, 4, x, y, z, 1, sy, 1), [0.31, 0.46, 0.22], 1, 7.2));
      }
    } else {
      for (const [x, y, z, r, sy] of [[0, 5.0, 0, 2.3, 0.9], [1.5, 4.3, 0.5, 1.65, 0.86], [-1.45, 4.35, -0.4, 1.7, 0.88], [0.3, 6.1, -0.5, 1.65, 0.84], [-0.4, 4.0, 1.3, 1.5, 0.8], [0.5, 4.1, -1.5, 1.45, 0.82]] as number[][]) {
        parts.push(paint(sphere(r, 9, 6, x, y, z, 1, sy, 1), [0.31, 0.46, 0.22], 1, 7.2));
      }
      for (const [x, y, z, rx] of [[0.6, 3.5, 0.2, 0.5], [-0.6, 3.3, -0.2, -0.45]] as number[][]) {
        const b = cyl(0.06, 0.11, 1.5, 0, 5); b.rotateZ(rx); b.translate(x, y, z); parts.push(paint(b, bark));
      }
    }
  } else if (sp === 1) {
    // Birch: slender white bark, airy narrow crown.
    parts.push(paint(cyl(0.10, 0.17, 5.6, 0, low ? 5 : 7), [0.82, 0.81, 0.77]));
    if (low) {
      parts.push(paint(cyl(0.12, 0.125, 0.14, 1.5, 5), [0.22, 0.21, 0.19]));
      parts.push(paint(cyl(0.11, 0.115, 0.14, 3.1, 5), [0.22, 0.21, 0.19]));
      for (const [x, y, z, r] of [[0, 6.7, 0, 1.65], [0.75, 5.85, 0.25, 1.35], [-0.75, 5.85, -0.2, 1.3]] as number[][]) {
        parts.push(paint(sphere(r, 6, 4, x, y, z, 0.85, 1.28, 0.85), [0.47, 0.59, 0.28], 1, 8.8));
      }
    } else {
      for (const y of [1.1, 2.0, 2.9, 3.8]) parts.push(paint(cyl(0.125 - y * 0.008, 0.13 - y * 0.008, 0.12, y, 7), [0.22, 0.21, 0.19]));
      for (const [x, y, z, r] of [[0, 6.8, 0, 1.55], [0.8, 5.9, 0.25, 1.3], [-0.8, 5.8, -0.2, 1.25], [0.15, 7.9, -0.2, 1.15], [0.1, 5.0, 0.4, 1.05]] as number[][]) {
        parts.push(paint(sphere(r, 8, 5, x, y, z, 0.85, 1.28, 0.85), [0.47, 0.59, 0.28], 1, 8.8));
      }
    }
  } else if (sp === 2) {
    // Spruce: stacked cones, blue-green needles.
    parts.push(paint(cyl(0.16, 0.24, 1.7, 0, 6), bark));
    const tiers = low ? [[1.4, 2.1, 3.4], [3.2, 1.65, 3.2], [5.1, 1.1, 3.2]] : [[1.2, 2.0, 3.0], [2.7, 1.65, 2.8], [4.2, 1.25, 2.6], [5.7, 0.85, 2.5], [7.1, 0.45, 2.1]];
    for (const [y0, r, h] of tiers as number[][]) {
      const c = new THREE.ConeGeometry(r, h, low ? 7 : 10, 1, false);
      c.translate(0, y0 + h / 2, 0);
      parts.push(paint(c, [0.18, 0.32, 0.26], 1, 10.5));
    }
  } else if (sp === 3) {
    // Poplar: tall columnar crown.
    parts.push(paint(cyl(0.18, 0.30, 4.4, 0, low ? 6 : 8), [0.32, 0.26, 0.19]));
    const tiers = low ? [[5.5, 1.6, 1.0, 1.0], [7.6, 1.45, 0.95, 0.95], [9.6, 1.0, 0.86, 0.86]] : [[5.2, 1.35, 1.05, 1.05], [6.8, 1.5, 0.95, 0.95], [8.3, 1.35, 0.92, 0.92], [9.7, 1.05, 0.85, 0.85], [10.9, 0.7, 0.8, 0.8]];
    for (const [y, r, rx, rz] of tiers as number[][]) {
      parts.push(paint(sphere(r, low ? 6 : 8, low ? 4 : 6, 0, y, 0, rx * 0.95, 1.35, rz * 0.95), [0.28, 0.44, 0.20], 1, 11.5));
    }
  } else {
    // Oak: broad heavy crown, thicker trunk.
    parts.push(paint(cyl(0.30, 0.48, 3.0, 0, low ? 6 : 8), [0.26, 0.21, 0.15]));
    const tiers = low ? [[0, 4.8, 0, 2.4], [2.0, 4.3, 0.5, 1.6], [-1.9, 4.35, -0.3, 1.65], [0.25, 5.95, 0.15, 1.6], [0.15, 4.2, 1.6, 1.4], [0.15, 4.2, -1.6, 1.4]] : [[0, 4.8, 0, 2.35], [2.0, 4.3, 0.5, 1.55], [-1.9, 4.35, -0.3, 1.6], [0.3, 6.0, 0.2, 1.6], [-0.9, 4.2, 1.8, 1.45], [1.0, 4.2, -1.8, 1.45], [0.2, 3.6, -0.2, 1.5]];
    for (const [x, y, z, r] of tiers as number[][]) {
      parts.push(paint(sphere(r, low ? 6 : 9, low ? 4 : 6, x, y, z, 1, 0.82, 1), [0.22, 0.36, 0.17], 1, 7.0));
    }
    if (!low) parts.push(paint(cyl(0.12, 0.22, 1.9, 0, 5).rotateZ(0.7).translate(0.8, 3.2, 0.2), [0.26, 0.21, 0.15]));
  }
  const merged = finish(parts);
  treeGeoCache.set(key, merged);
  return merged;
}

export function getShrubGeometry(species: number, lod: VegetationLod = 'high'): THREE.BufferGeometry {
  const sp = ((species % SHRUB_SPECIES_COUNT) + SHRUB_SPECIES_COUNT) % SHRUB_SPECIES_COUNT;
  const key = sp + ':' + lod;
  const cached = shrubGeoCache.get(key); if (cached) return cached;
  const low = lod === 'low';
  const parts: THREE.BufferGeometry[] = [];
  if (sp === 0) {
    const clusters = low ? [[0, 0.55, 0, 0.78], [0.45, 0.42, 0.12, 0.55]] : [[0, 0.55, 0, 0.72], [0.55, 0.4, 0.15, 0.52], [-0.5, 0.42, -0.18, 0.56]];
    for (const [x, y, z, r] of clusters as number[][]) {
      parts.push(paint(sphere(r, low ? 6 : 8, low ? 4 : 5, x, y, z, 1.05, 0.72, 1.05), [0.25, 0.4, 0.18], 1, 1.2));
    }
  } else {
    if (low) {
      parts.push(paint(sphere(0.68, 6, 4, 0, 0.58, 0, 0.92, 1.12, 0.92), [0.18, 0.31, 0.22], 1, 1.3));
    } else {
      parts.push(paint(sphere(0.62, 9, 6, 0, 0.58, 0, 0.9, 1.15, 0.9), [0.18, 0.31, 0.22], 1, 1.3));
      parts.push(paint(sphere(0.42, 8, 5, 0.34, 0.38, 0.15, 0.9, 0.9, 0.9), [0.17, 0.3, 0.21], 1, 1.2));
      parts.push(paint(sphere(0.4, 8, 5, -0.32, 0.36, -0.12, 0.9, 0.9, 0.9), [0.19, 0.32, 0.22], 1, 1.2));
    }
  }
  const merged = finish(parts);
  shrubGeoCache.set(key, merged);
  return merged;
}

export interface VegPlacement { x: number; z: number; scale: number; species: number; rot: number }

function ringArea(poly: Vec2[]): number {
  let a = 0;
  for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) a += poly[j][0] * poly[i][1] - poly[i][0] * poly[j][1];
  return Math.abs(a) * 0.5;
}

function inRings(x: number, z: number, rings: Vec2[][]): boolean {
  for (const r of rings) if (pointInPoly2D(x, z, r)) return true;
  return false;
}

/**
 * Deterministic park fill + understory seeded from tile data: adds extra trees
 * inside park/wood/garden polygons where OSM tree points are sparse (e.g. Gorky
 * Park tile -2_2 had only 18 trees for a huge park), and shrubs across park,
 * wood, grass and garden polygons. Never places anything on buildings, water,
 * the Red Square paving polygon, or within 2.6 m of an existing tree.
 */
export function planVegetation(tile: RawTile, tx: number, tz: number): { extraTrees: VegPlacement[]; shrubs: VegPlacement[] } {
  const ox = tx * 1024, oz = tz * 1024;
  const rng = mulberry32(hash32(tx + 911, tz + 733, 17));
  const existing: VegPlacement[] = (tile.trees || []).map((t, i) => ({
    x: t[0], z: t[1], scale: t[2] || 1, species: treeSpeciesFor(tx, tz, i), rot: (hash32(tx, tz, i + 99) % 6283) / 1000,
  }));
  const buildingRings: Vec2[][] = [];
  const buildingBoxes: { minX: number; maxX: number; minZ: number; maxZ: number; ring: Vec2[] }[] = [];
  for (const b of tile.buildings) {
    if (!b.p || b.p.length < 3) continue;
    let minX = Infinity, maxX = -Infinity, minZ = Infinity, maxZ = -Infinity;
    for (const p of b.p) { if (p[0] < minX) minX = p[0]; if (p[0] > maxX) maxX = p[0]; if (p[1] < minZ) minZ = p[1]; if (p[1] > maxZ) maxZ = p[1]; }
    buildingBoxes.push({ minX: minX - 1.2, maxX: maxX + 1.2, minZ: minZ - 1.2, maxZ: maxZ + 1.2, ring: b.p });
    buildingRings.push(b.p);
  }
  const waterRings: Vec2[][] = tile.water.map(w => w.o);
  const inBuilding = (x: number, z: number): boolean => {
    for (const b of buildingBoxes) {
      if (x < b.minX || x > b.maxX || z < b.minZ || z > b.maxZ) continue;
      if (pointInPoly2D(x, z, b.ring)) return true;
    }
    return false;
  };
  const blocked = (x: number, z: number): boolean => inBuilding(x, z) || inRings(x, z, waterRings) || pointInPoly2D(ox + x, oz + z, RED_SQUARE_PAVING_WORLD);
  const tooCloseToTree = (x: number, z: number, list: VegPlacement[], d: number): boolean => {
    const d2 = d * d;
    for (const t of list) { const dx = x - t.x, dz = z - t.z; if (dx * dx + dz * dz < d2) return true; }
    return false;
  };
  const placeInPoly = (poly: Vec2[], bbox: { minX: number; maxX: number; minZ: number; maxZ: number }, avoid: VegPlacement[], minDist: number): VegPlacement | null => {
    for (let attempt = 0; attempt < 24; attempt++) {
      const x = bbox.minX + rng() * (bbox.maxX - bbox.minX);
      const z = bbox.minZ + rng() * (bbox.maxZ - bbox.minZ);
      if (!pointInPoly2D(x, z, poly)) continue;
      if (blocked(x, z)) continue;
      if (tooCloseToTree(x, z, avoid, minDist)) continue;
      return { x, z, scale: 0.8 + rng() * 0.55, species: 0, rot: rng() * Math.PI * 2 };
    }
    return null;
  };

  const greens = tile.green.map((g, idx) => {
    let minX = Infinity, maxX = -Infinity, minZ = Infinity, maxZ = -Infinity;
    for (const p of g.o) { if (p[0] < minX) minX = p[0]; if (p[0] > maxX) maxX = p[0]; if (p[1] < minZ) minZ = p[1]; if (p[1] > maxZ) maxZ = p[1]; }
    return { g, idx, area: ringArea(g.o), bbox: { minX, maxX, minZ, maxZ } };
  }).filter(e => e.area >= 60 && e.bbox.maxX - e.bbox.minX > 3 && e.bbox.maxZ - e.bbox.minZ > 3);

  // Extra park/wood/garden trees: targets sparse parks, capped per tile.
  const treePolys = greens.filter(e => (e.g.k === 0 || e.g.k === 1 || e.g.k === 3) && e.area >= 220).sort((a, b) => b.area - a.area);
  const extraTrees: VegPlacement[] = [];
  const treeAvoid: VegPlacement[] = existing.slice();
  const treeCap = (tile.trees?.length || 0) < 60 ? 78 : (tile.trees?.length || 0) < 160 ? 42 : 22;
  for (const e of treePolys) {
    if (extraTrees.length >= treeCap) break;
    const want = Math.min(9, Math.max(1, Math.floor(e.area / (e.g.k === 1 ? 1500 : 1900))));
    const spBase = treeSpeciesFor(tx, tz, e.idx * 13 + 7);
    for (let k = 0; k < want && extraTrees.length < treeCap; k++) {
      const p = placeInPoly(e.g.o, e.bbox, treeAvoid, 2.8);
      if (!p) break;
      p.species = (k % 4 === 3) ? treeSpeciesFor(tx, tz, e.idx * 31 + k) : spBase;
      extraTrees.push(p); treeAvoid.push(p);
    }
  }

  // Understory shrubs across park/wood/grass/garden polygons.
  const shrubPolys = greens.filter(e => (e.g.k === 0 || e.g.k === 1 || e.g.k === 2 || e.g.k === 3) && e.area >= 80).sort((a, b) => b.area - a.area);
  const shrubs: VegPlacement[] = [];
  const shrubAvoid: VegPlacement[] = existing.slice();
  const shrubCap = 84;
  for (const e of shrubPolys) {
    if (shrubs.length >= shrubCap) break;
    const want = Math.min(5, Math.max(1, Math.floor(e.area / (e.g.k === 1 ? 1200 : 700))));
    for (let k = 0; k < want && shrubs.length < shrubCap; k++) {
      const p = placeInPoly(e.g.o, e.bbox, shrubAvoid, 1.7);
      if (!p) break;
      p.species = (hash32(tx + e.idx, tz, k + 5) & 1) ? 1 : 0;
      p.scale = 0.75 + rng() * 0.8;
      shrubs.push(p); shrubAvoid.push(p);
    }
  }
  return { extraTrees, shrubs };
}

/** Total triangles of one shared geometry (for tests/perf budgets). */
export function geometryTriangles(g: THREE.BufferGeometry): number {
  return (g.index ? g.index.count : (g.getAttribute('position')?.count || 0)) / 3;
}

export function resetVegetationCachesForDebug(): void { treeGeoCache.clear(); shrubGeoCache.clear(); }
