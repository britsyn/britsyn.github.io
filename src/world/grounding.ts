/**
 * Terrain grounding helpers (buildings never hover on slopes).
 *
 * The rendered ground is a 16x16 heightfield per 1024 m tile (64 m cells,
 * sampled from SRTM/terrain.heightAt and dropped by GROUND_DROP). OSM building
 * walls used to start at `terrain.heightAt(centroid) - 0.55`, and landmarks
 * were placed at `terrain.heightAt(anchor) - 0.15` without conforming to the
 * slope. On hills (Kremlin hill, Vorobyovy Gory, Luzhniki bend)
 * that left downhill walls and whole landmark edges metres to tens of metres
 * in the air.
 *
 * `minGroundUnderRing` finds the lowest rendered-ground height under a
 * building footprint so its walls extend down to the downhill ground.
 * `conformGroupToGround` warps every landmark vertex vertically by the ground
 * height delta at its world XZ: vertical edges stay vertical (delta depends
 * only on XZ), while bases/roofs follow the slope.
 */

import * as THREE from 'three';
import { groundMeshHeight, type TerrainSampler } from './terrain';
import type { Vec2 } from '../types';

/** Lowest rendered-ground height sampled along a building ring (local tile coords). */
export function minGroundUnderRing(
  ring: Vec2[], ox: number, oz: number, terrain: TerrainSampler, maxStep = 10,
): number {
  let minH = Infinity;
  const n = ring.length;
  for (let i = 0; i < n; i++) {
    const p = ring[i], q = ring[(i + 1) % n];
    const dx = q[0] - p[0], dz = q[1] - p[1];
    const len = Math.hypot(dx, dz);
    const steps = Math.max(1, Math.ceil(len / maxStep));
    for (let s = 0; s < steps; s++) {
      const t = s / steps;
      const h = groundMeshHeight(terrain, ox + p[0] + dx * t, oz + p[1] + dz * t);
      if (h < minH) minH = h;
    }
  }
  return minH;
}

export interface ConformResult {
  baseY: number;
  minDelta: number;
  maxDelta: number;
  vertices: number;
}

export interface ConformOptions {
  /** Vertical sink below the rendered ground (default 0.15 m). */
  sink?: number;
  /** Explicit group.position.y; world vertices are independent of this value. */
  baseY?: number;
  /** Skip meshes whose geometry already follows terrain itself (e.g. kp_* Kremlin walls). */
  skip?: (mesh: THREE.Mesh) => boolean;
}

/**
 * Conform a landmark group's geometry to the rendered ground. Mutates vertex
 * positions in place (unique merged geometries per createLandmark call), then
 * updates normals and bounding volumes. Returns the base Y to use for
 * `group.position.y` (default: ground at the anchor minus sink).
 *
 * Delta depends only on world XZ, so vertical edges stay vertical; bases and
 * roofs follow the slope. Meshes rejected by `opts.skip` are left untouched
 * (used for the Kremlin perimeter, which already samples terrain itself).
 */
export function conformGroupToGround(
  group: THREE.Group,
  anchorX: number,
  anchorZ: number,
  heading: number,
  terrain: TerrainSampler,
  optsOrSink: number | ConformOptions = {},
): ConformResult {
  const opts: ConformOptions = typeof optsOrSink === 'number' ? { sink: optsOrSink } : optsOrSink;
  const sink = opts.sink ?? 0.15;
  const baseY = opts.baseY ?? (groundMeshHeight(terrain, anchorX, anchorZ) - sink);
  const cos = Math.cos(heading), sin = Math.sin(heading);
  group.updateMatrixWorld(true);
  const seen = new Set<THREE.BufferGeometry>();
  let minDelta = Infinity, maxDelta = -Infinity, total = 0;
  group.traverse((obj) => {
    const mesh = obj as THREE.Mesh;
    if (!mesh.isMesh || (mesh as unknown as { isInstancedMesh?: boolean }).isInstancedMesh) return;
    if (opts.skip && opts.skip(mesh)) return;
    const geo = mesh.geometry as THREE.BufferGeometry | undefined;
    if (!geo || seen.has(geo)) return;
    const pos = geo.getAttribute('position');
    if (!pos) return;
    seen.add(geo);
    const m = mesh.matrixWorld;
    const sy = Math.hypot(m.elements[4], m.elements[5], m.elements[6]) || 1;
    const v = new THREE.Vector3();
    for (let i = 0; i < pos.count; i++) {
      v.set(pos.getX(i), pos.getY(i), pos.getZ(i)).applyMatrix4(m);
      const wx = anchorX + v.x * cos + v.z * sin;
      const wz = anchorZ - v.x * sin + v.z * cos;
      const delta = (groundMeshHeight(terrain, wx, wz) - sink) - baseY;
      if (delta < minDelta) minDelta = delta;
      if (delta > maxDelta) maxDelta = delta;
      pos.setY(i, pos.getY(i) + delta / sy);
      total++;
    }
    pos.needsUpdate = true;
    geo.computeVertexNormals();
    geo.computeBoundingBox();
    geo.computeBoundingSphere();
    geo.boundingBox?.expandByScalar(0.01);
  });
  return {
    baseY,
    minDelta: Number.isFinite(minDelta) ? minDelta : 0,
    maxDelta: Number.isFinite(maxDelta) ? maxDelta : 0,
    vertices: total,
  };
}
