import * as THREE from 'three';
import type { TerrainSampler } from './terrain';
import { groundMeshHeightAt } from './tileGeometry';

/**
 * Terrain-following foundation skirts for flat-podium landmarks.
 *
 * Landmark models are modelled at a single base level (y = 0) and placed at one
 * base height. On central Moscow slopes (the Kremlin hill, the Moskva river
 * embankments, Vorobyovy Gory, the Luzhniki bend) the terrain around a large
 * footprint can be several metres below the model base, so the downhill edge of
 * the building hangs in the air. The global clamp in `landmarkBaseY` keeps the
 * building anchored near its centre ground height; this module closes the
 * remaining gap with a stone retaining wall / plinth that follows the actual
 * rendered ground mesh down from the model's base outline.
 *
 * The skirt is generated from the convex hull of the model's own base-band
 * vertices, so it hugs each landmark's real footprint instead of a bounding
 * rectangle. It is a no-op wherever the ground meets or rises above the base
 * (e.g. the Red Square side of the Kremlin), and only becomes visible on the
 * downhill side where the old base used to float.
 */

export type Pt2 = [number, number];

export const FOUNDATION_DEFAULT_COLOR = 0x837b6f;

/** Shared material: one instance per page, never disposed with tiles. */
let sharedMaterial: THREE.MeshStandardMaterial | null = null;
function getFoundationMaterial(color: number): THREE.MeshStandardMaterial {
  if (sharedMaterial && sharedMaterial.color.getHex() === color) return sharedMaterial;
  if (sharedMaterial) {
    sharedMaterial.color.setHex(color);
    return sharedMaterial;
  }
  sharedMaterial = new THREE.MeshStandardMaterial({ color, roughness: 0.94, metalness: 0 });
  sharedMaterial.name = 'landmark_foundation_material';
  return sharedMaterial;
}

/** Monotone-chain convex hull of 2D points (x,z). Returns CCW order, no duplicate last point. */
export function convexHull2D(points: readonly Pt2[]): Pt2[] {
  if (points.length < 3) return points.slice();
  const pts = points
    .map((p) => [p[0], p[1]] as Pt2)
    .sort((a, b) => (a[0] === b[0] ? a[1] - b[1] : a[0] - b[0]));
  const cross = (o: Pt2, a: Pt2, b: Pt2): number =>
    (a[0] - o[0]) * (b[1] - o[1]) - (a[1] - o[1]) * (b[0] - o[0]);
  const lower: Pt2[] = [];
  for (const p of pts) {
    while (lower.length >= 2 && cross(lower[lower.length - 2], lower[lower.length - 1], p) <= 1e-6) lower.pop();
    lower.push(p);
  }
  const upper: Pt2[] = [];
  for (let i = pts.length - 1; i >= 0; i--) {
    const p = pts[i];
    while (upper.length >= 2 && cross(upper[upper.length - 2], upper[upper.length - 1], p) <= 1e-6) upper.pop();
    upper.push(p);
  }
  lower.pop(); upper.pop();
  const hull = lower.concat(upper);
  return hull.length >= 3 ? hull : pts;
}

export interface FoundationPlan {
  /** Non-indexed triangle positions in the caller's x/z frame (absolute Y), ready for BufferGeometry. */
  positions: number[];
  normals: number[];
  uvs: number[];
  /** Number of quads with a visible drop. */
  quads: number;
  /** Largest exposed skirt height (m). */
  maxDrop: number;
}

export interface FoundationPlanOptions {
  /** Lowest local y of the model geometry (usually 0). */
  baseLocalY: number;
  /** World Y of the model origin (group position.y). */
  placeY: number;
  /** World x/z of the model origin. */
  wx: number;
  wz: number;
  /** Model rotation.y in radians. */
  heading: number;
  /** Tile origin (world x/z) subtracted from geometry positions; 0 for world-space tests. */
  tileOx?: number;
  tileOz?: number;
  /** Max horizontal spacing of terrain samples along hull edges (m). */
  segment?: number;
  /** Skirt bottom is embedded this far below the rendered ground mesh (m). */
  embed?: number;
  /** Quads with less exposed height than this are collapsed (no sliver walls). */
  minGap?: number;
  /** Do not build a skirt whose maximum exposed drop is below this (m). */
  minDrop?: number;
}

/**
 * Build a skirt plan from a model-local base outline. Returns null when the
 * terrain meets the base all around (no floating edge to hide).
 */
export function planLandmarkFoundation(
  hullLocal: readonly Pt2[],
  terrain: TerrainSampler,
  opts: FoundationPlanOptions,
): FoundationPlan | null {
  if (hullLocal.length < 3) return null;
  const heading = opts.heading || 0;
  const c = Math.cos(heading), s = Math.sin(heading);
  const ox = opts.tileOx ?? 0, oz = opts.tileOz ?? 0;
  const topY = opts.placeY + opts.baseLocalY;
  const embed = opts.embed ?? 0.18;
  const minGap = opts.minGap ?? 0.22;
  const minDrop = opts.minDrop ?? 0.3;
  const segment = Math.max(1.5, opts.segment ?? 4);

  // Model-local (x,z) -> world, then tile-local for the geometry positions.
  const worldOf = (p: Pt2): Pt2 => {
    const x = p[0] * c + p[1] * s;
    const z = -p[0] * s + p[1] * c;
    return [opts.wx + x, opts.wz + z];
  };

  // Outward check uses the world hull centroid.
  let cx = 0, cz = 0;
  const hullWorld = hullLocal.map((p) => { const w = worldOf(p); cx += w[0]; cz += w[1]; return w; });
  cx /= hullWorld.length; cz /= hullWorld.length;

  const positions: number[] = [];
  const normals: number[] = [];
  const uvs: number[] = [];
  let quads = 0;
  let maxDrop = 0;

  const groundAt = (x: number, z: number): number => Math.min(
    groundMeshHeightAt(terrain, x, z),
    terrain.heightAt(x, z) - 0.3,
  );

  for (let i = 0; i < hullWorld.length; i++) {
    const a = hullWorld[i];
    const b = hullWorld[(i + 1) % hullWorld.length];
    const ex = b[0] - a[0], ez = b[1] - a[1];
    const len = Math.hypot(ex, ez);
    if (len < 0.2) continue;
    const n = Math.max(1, Math.ceil(len / segment));

    // Outward normal in x/z.
    let nx = ez / len, nz = -ex / len;
    const mx = (a[0] + b[0]) / 2, mz = (a[1] + b[1]) / 2;
    if ((mx - cx) * nx + (mz - cz) * nz < 0) { nx = -nx; nz = -nz; }

    // Sample points along the edge: k = 0..n.
    const samples: { x: number; z: number; top: number; bottom: number; visible: boolean }[] = [];
    for (let k = 0; k <= n; k++) {
      const t = k / n;
      const x = a[0] + ex * t, z = a[1] + ez * t;
      const g = groundAt(x, z);
      const rawBottom = g - embed;
      const gap = topY - rawBottom;
      const visible = gap >= minGap;
      const bottom = visible ? rawBottom : topY;
      if (visible && gap > maxDrop) maxDrop = gap;
      samples.push({ x, z, top: topY, bottom, visible });
    }

    for (let k = 0; k < n; k++) {
      const p0 = samples[k], p1 = samples[k + 1];
      if (!p0.visible && !p1.visible) continue;
      quads++;
      const ax = p0.x - ox, az = p0.z - oz;
      const bx = p1.x - ox, bz = p1.z - oz;
      // Two triangles: top0, bottom0, bottom1 / top0, bottom1, top1
      const quad: number[][] = [
        [ax, p0.top, az], [ax, p0.bottom, az], [bx, p1.bottom, bz],
        [ax, p0.top, az], [bx, p1.bottom, bz], [bx, p1.top, bz],
      ];
      for (const v of quad) {
        positions.push(v[0], v[1], v[2]);
        normals.push(nx, 0, nz);
        // Simple metre-ish UVs; repeated by the stone material later if mapped.
        uvs.push((v[0] - ax) / 4, (v[1] - p0.bottom) / 4);
      }
    }
  }

  if (!quads || maxDrop < minDrop) return null;
  return { positions, normals, uvs, quads, maxDrop };
}

export interface FoundationOptions extends Omit<FoundationPlanOptions, 'baseLocalY'> {
  /** Terrain sampler used to follow the rendered ground height. */
  terrain: TerrainSampler;
  /** Optional override for the skirt colour (e.g. brick red for the Kremlin). */
  color?: number;
  /** Base-band height above the model's lowest vertex used to find the footprint outline. */
  baseBand?: number;
  /** Extra mesh name suffix (defaults to model name). */
  name?: string;
}

/**
 * Add a terrain-following foundation skirt to a freshly created landmark model.
 *
 * `model` must not have been positioned/rotated yet (the function reads its
 * local geometry; its own `scale` and child transforms are honoured). The
 * returned mesh is built in tile-local coordinates and should be added to the
 * same tile group as the landmark.
 */
export function buildLandmarkFoundation(model: THREE.Object3D, opts: FoundationOptions): THREE.Mesh | null {
  model.updateMatrixWorld(true);
  const box = new THREE.Box3().setFromObject(model);
  if (!Number.isFinite(box.min.y) || !Number.isFinite(box.max.y)) return null;
  const baseLocalY = box.min.y;
  const band = opts.baseBand ?? 0.75;
  const v = new THREE.Vector3();
  const pts: Pt2[] = [];
  const step = 2; // vertices are contiguous in flat geometry; keep a modest sample budget

  model.traverse((o) => {
    const mesh = o as THREE.Mesh;
    if (!mesh.isMesh || !mesh.geometry) return;
    const pos = mesh.geometry.getAttribute('position');
    if (!pos) return;
    const mw = mesh.matrixWorld;
    const stride = Math.max(step, Math.floor(pos.count / 4000));
    for (let i = 0; i < pos.count; i += stride) {
      v.fromBufferAttribute(pos, i).applyMatrix4(mw);
      if (v.y <= baseLocalY + band) pts.push([v.x, v.z]);
    }
  });

  let hull = convexHull2D(pts);
  if (hull.length < 3) {
    // Fallback: bounding-box outline sampled at its corners and edge midpoints.
    const { min, max } = box;
    hull = [
      [min.x, min.z], [max.x, min.z], [max.x, max.z], [min.x, max.z],
      [(min.x + max.x) / 2, min.z], [(min.x + max.x) / 2, max.z],
    ];
  }
  if (hull.length < 3) return null;

  const plan = planLandmarkFoundation(hull, opts.terrain, { ...opts, baseLocalY });
  if (!plan) return null;

  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(plan.positions, 3));
  geo.setAttribute('normal', new THREE.Float32BufferAttribute(plan.normals, 3));
  geo.setAttribute('uv', new THREE.Float32BufferAttribute(plan.uvs, 2));
  geo.computeBoundingSphere();
  geo.computeBoundingBox();
  const mat = getFoundationMaterial(opts.color ?? FOUNDATION_DEFAULT_COLOR);
  const mesh = new THREE.Mesh(geo, mat);
  mesh.name = 'landmark_foundation' + (opts.name ? '_' + opts.name : '');
  mesh.castShadow = false;
  mesh.receiveShadow = true;
  mesh.userData.landmarkFoundation = { maxDrop: plan.maxDrop, quads: plan.quads };
  return mesh;
}
