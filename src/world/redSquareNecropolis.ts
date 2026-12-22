/* BIKE MOSCOW 2.0 — blue spruces on the Kremlin wall necropolis strip, Red Square.
 *
 * Owner: @bike-07. The narrow OSM green strip (#247/#250 along the Kremlin wall base
 * between the Senatskaya and Spasskaya towers) currently renders as bare bright grass
 * with nothing on it. In reality this strip is the Kremlin wall necropolis, lined with
 * a row of blue spruces against the red-brick wall. This module adds a deterministic row
 * of procedural blue spruces along the strip, terrain-following, merged into 3 meshes.
 *
 * Coordinates are world metres (tile 0_0 origin), matching the OSM kremlin wall line:
 *   Senatskaya tower world (141.8, 255.5) -> Spasskaya tower world (255.4, 363.8).
 */

import * as THREE from 'three';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import type { TerrainSampler } from './terrain';

const WALL_A: [number, number] = [141.8, 255.5]; // Senatskaya tower
const WALL_B: [number, number] = [255.4, 363.8]; // Spasskaya tower
const STRIP_OFFSET = 6.4; // metres outward (towards Red Square) from the wall centreline

function hash(n: number): number {
  let x = Math.imul(n | 0, 374761393) + 0x9e3779b9;
  x = Math.imul(x ^ (x >>> 13), 1274126177);
  return ((x ^ (x >>> 16)) >>> 0) / 4294967296;
}

export interface SprucePlacement { x: number; z: number; h: number; r: number; tint: number }

/** Deterministic tree placements along the necropolis strip (also used by tests). */
export function redSquareNecropolisTrees(): SprucePlacement[] {
  const dx = WALL_B[0] - WALL_A[0], dz = WALL_B[1] - WALL_A[1];
  const len = Math.hypot(dx, dz);
  const tx = dx / len, tz = dz / len;
  const nx = tz, nz = -tx; // outward normal towards Red Square
  const out: SprucePlacement[] = [];
  const count = 15;
  for (let i = 0; i < count; i++) {
    const j1 = hash(i * 7 + 3) - 0.5, j2 = hash(i * 11 + 5) - 0.5, j3 = hash(i * 13 + 9);
    const t = 9 + (i / (count - 1)) * (len - 20) + j1 * 2.4;
    const d = STRIP_OFFSET + j2 * 1.4;
    const x = WALL_A[0] + tx * t + nx * d;
    const z = WALL_A[1] + tz * t + nz * d;
    const h = 5.6 + j3 * 2.0;
    out.push({ x, z, h, r: h * 0.215, tint: i % 2 });
  }
  return out;
}

function spruceGeometry(t: SprucePlacement, terrain: TerrainSampler): { trunk: THREE.BufferGeometry; foliage: THREE.BufferGeometry[] } {
  const y0 = terrain.heightAt(t.x, t.z) - 0.06;
  const trunk = new THREE.CylinderGeometry(0.11 + t.h * 0.012, 0.2 + t.h * 0.02, t.h * 0.26, 6, 1, false);
  trunk.translate(t.x, y0 + t.h * 0.13, t.z);
  const tiers: THREE.BufferGeometry[] = [];
  // Four overlapping drooping cones: blue spruce silhouette, widest at the bottom.
  const spec: Array<[number, number, number]> = [
    [0.16, 1.0, 0.44],
    [0.34, 0.82, 0.4],
    [0.53, 0.6, 0.36],
    [0.71, 0.38, 0.34],
  ];
  for (const [yFrac, rFrac, hFrac] of spec) {
    const r = t.r * rFrac, h = t.h * hFrac;
    const g = new THREE.CylinderGeometry(0.015, r, h, 9, 1, false);
    g.rotateY((t.tint + 1) * 0.4);
    g.translate(t.x, y0 + t.h * yFrac + h * 0.5, t.z);
    tiers.push(g);
  }
  return { trunk, foliage: tiers };
}

/** Build the necropolis spruce row as a single merged group (3 draw calls). */
export function buildRedSquareNecropolis(terrain: TerrainSampler): THREE.Group {
  const group = new THREE.Group();
  group.name = 'red_square_necropolis';
  const trunkMat = new THREE.MeshStandardMaterial({ color: 0x3b2f27, roughness: 0.95 });
  trunkMat.name = 'rs_necropolis_trunk';
  const foliageMats = [0x33574e, 0x3d6459].map((c, i) => {
    const m = new THREE.MeshStandardMaterial({ color: c, roughness: 0.93 });
    m.name = 'rs_necropolis_spruce_' + i;
    return m;
  });
  const trunkGeos: THREE.BufferGeometry[] = [];
  const foliageGeos: THREE.BufferGeometry[][] = [[], []];
  for (const t of redSquareNecropolisTrees()) {
    const { trunk, foliage } = spruceGeometry(t, terrain);
    trunkGeos.push(trunk);
    for (const g of foliage) foliageGeos[t.tint].push(g);
  }
  const addMerged = (geos: THREE.BufferGeometry[], mat: THREE.Material) => {
    if (!geos.length) return;
    const merged = mergeGeometries(geos.map(g => g.index ? g.toNonIndexed() : g), false);
    for (const g of geos) g.dispose();
    if (!merged) return;
    merged.computeBoundingSphere();
    const mesh = new THREE.Mesh(merged, mat);
    mesh.name = group.name + ':' + mat.name;
    mesh.castShadow = true; mesh.receiveShadow = true;
    group.add(mesh);
  };
  addMerged(trunkGeos, trunkMat);
  addMerged(foliageGeos[0], foliageMats[0]);
  addMerged(foliageGeos[1], foliageMats[1]);
  return group;
}
