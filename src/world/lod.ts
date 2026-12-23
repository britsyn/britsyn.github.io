/**
 * BIKE MOSCOW 2.0 — true distance-based Level-of-Detail system (P1-04 / role 077).
 *
 * Pure module: band selection, deterministic hysteresis, layer classification,
 * in-place LOD application and structural measurement helpers. It imports only
 * three.js and lodConfig; it does not import streaming/main/tileGeometry.
 *
 * Distance model: horizontal metres from the camera to the closest point of a
 * tile's world-space AABB (XZ). This is real distance (not tile-ring index) and
 * keeps a tile that contains the camera at distance 0. See docs/V2_LOD.md for
 * the known tile-granularity limitation and the per-feature follow-up.
 *
 * Integration contract (owner: P1-04; wiring handled by the lead/P1-03):
 *   const lod = new LodSystem();
 *   // after a tile group is fully assembled (buildings + furniture + labels + landmarks):
 *   lod.update(cameraX, cameraZ, [...world.tiles.values()].map(t => ({ key:t.key, tx:t.tx, tz:t.tz, group:t.group })));
 * LodSystem applies the band policy to a group only when that tile's band
 * changes, so it is cheap to call from WorldStream.updateFocus().
 */

import * as THREE from 'three';
import { TILE_SIZE } from '../config';
import {
  LOD_BANDS,
  LOD_BAND_DEFS,
  LOD_BOUNDARIES,
  LOD_HYSTERESIS,
  LOD_LAYERS,
  LOD_STATIC_LAYERS,
  LOD_INSTANCE_LAYERS,
  bandIndexForDistance,
  bandForDistance,
  lodPolicy,
  isInstanceLayer,
  type LodBandId,
  type LodLayerId,
  type LodInstanceLayerId,
  type LodStaticLayerId,
  type LodBandPolicy,
} from './lodConfig';

export {
  LOD_BANDS,
  LOD_BAND_DEFS,
  LOD_BOUNDARIES,
  LOD_HYSTERESIS,
  LOD_LAYERS,
  LOD_STATIC_LAYERS,
  LOD_INSTANCE_LAYERS,
  bandIndexForDistance,
  bandForDistance,
  lodPolicy,
};
export type { LodBandId, LodLayerId, LodInstanceLayerId, LodStaticLayerId, LodBandPolicy };

// ---------------------------------------------------------------------------
// Distance geometry
// ---------------------------------------------------------------------------

/**
 * Shortest horizontal distance (m) from a point to the tile's world AABB.
 * 0 when the point is inside (or exactly on) the tile. The AABB spans
 * [tx*size, (tx+1)*size] x [tz*size, (tz+1)*size] in world XZ.
 */
export function distanceToTileAabb(
  x: number, z: number, tx: number, tz: number, tileSize: number = TILE_SIZE,
): number {
  const minX = tx * tileSize, maxX = minX + tileSize;
  const minZ = tz * tileSize, maxZ = minZ + tileSize;
  const dx = x < minX ? minX - x : x > maxX ? x - maxX : 0;
  const dz = z < minZ ? minZ - z : z > maxZ ? z - maxZ : 0;
  return Math.hypot(dx, dz);
}

// ---------------------------------------------------------------------------
// Deterministic band transitions with hysteresis
// ---------------------------------------------------------------------------

/**
 * Given the band a tile is currently in, return the band after a distance
 * reading. Pure function of (currentIndex, distance): no randomness, no time.
 *
 * - Promoting to a farther band requires `d > boundary + hysteresis`.
 * - Demoting to a nearer band requires `d < boundary - hysteresis`.
 * - Inside a dead-band around an adjacent boundary the current band is kept.
 * - Large jumps (teleport / first sighting) step through every boundary, so a
 *   single update can move several bands when the distance really moved.
 */
export function nextBandIndexWithHysteresis(currentIndex: number, distanceMeters: number): number {
  if (!Number.isInteger(currentIndex) || currentIndex < 0 || currentIndex >= LOD_BANDS.length) {
    throw new RangeError('LOD band index out of range: ' + String(currentIndex));
  }
  if (Number.isNaN(distanceMeters)) throw new RangeError('LOD distance must be a number');
  const d = Math.max(0, distanceMeters);
  const plain = bandIndexForDistance(d);
  if (plain === currentIndex) return currentIndex;
  let next = currentIndex;
  if (plain > currentIndex) {
    while (next < plain) {
      const boundary = LOD_BOUNDARIES[next];
      if (d > boundary + LOD_HYSTERESIS[next]) next++; else break;
    }
  } else {
    while (next > plain) {
      const boundary = LOD_BOUNDARIES[next - 1];
      if (d < boundary - LOD_HYSTERESIS[next - 1]) next--; else break;
    }
  }
  return next;
}

/** Small stateful wrapper around the pure hysteresis rule (one per tile or stream). */
export class LodBandTracker {
  private index: number;
  constructor(initialDistanceMeters = 0) {
    this.index = bandIndexForDistance(initialDistanceMeters);
  }
  get bandIndex(): number { return this.index; }
  get band(): LodBandId { return LOD_BANDS[this.index]; }
  update(distanceMeters: number): LodBandId {
    this.index = nextBandIndexWithHysteresis(this.index, distanceMeters);
    return LOD_BANDS[this.index];
  }
  reset(distanceMeters: number): LodBandId {
    this.index = bandIndexForDistance(distanceMeters);
    return LOD_BANDS[this.index];
  }
  resetToBand(band: LodBandId): void {
    const i = LOD_BANDS.indexOf(band);
    if (i < 0) throw new RangeError('Unknown LOD band: ' + String(band));
    this.index = i;
  }
  snapshot(): { band: LodBandId; bandIndex: number } {
    return { band: LOD_BANDS[this.index], bandIndex: this.index };
  }
}

// ---------------------------------------------------------------------------
// Layer classification (mesh naming contract of tileGeometry/furniture/labels/landmarks)
// ---------------------------------------------------------------------------

function ownLodLayer(o: THREE.Object3D): LodLayerId | null {
  const name = o.name || '';
  if (o.userData && o.userData.landmarkId) return 'landmarks';
  if (name.startsWith('landmark_')) return 'landmarks';
  if (name === 'ground') return 'ground';
  if (name === 'green') return 'green';
  if (name === 'water') return 'water';
  if (name === 'roads') return 'roads';
  if (name === 'markings') return 'markings';
  if (name === 'roofs') return 'roofs';
  if (name.startsWith('walls_')) return 'buildings';
  if (name.startsWith('trees_')) return 'trees';
  if (name.startsWith('street_furniture_')) return 'furniture';
  if (name.startsWith('street_label')) return 'labels';
  return null;
}

/**
 * Classify a scene object into a LOD layer. Direct names win; for children of
 * container groups (street furniture / labels / landmark) the nearest named
 * ancestor decides. Unknown objects fall back to 'other' and are never hidden.
 */
export function classifyLodLayer(object: THREE.Object3D): LodLayerId {
  const cached = object.userData ? object.userData.lodLayer as LodLayerId | undefined : undefined;
  if (cached) return cached;
  let layer: LodLayerId | null = ownLodLayer(object);
  if (!layer) {
    for (let p = object.parent; p; p = p.parent) {
      const l = ownLodLayer(p);
      if (l === 'furniture' || l === 'labels' || l === 'landmarks') { layer = l; break; }
      if (l && l !== 'other') break;
    }
  }
  const out: LodLayerId = layer || 'other';
  if (object.userData) object.userData.lodLayer = out;
  return out;
}

// ---------------------------------------------------------------------------
// Apply a band policy to a tile group (idempotent, reversible)
// ---------------------------------------------------------------------------

const BASE_VISIBLE = 'lodBaseVisible';
const BASE_COUNT = 'lodBaseCount';

function captureBaseState(obj: THREE.Object3D): void {
  const ud = obj.userData;
  if (!ud) return;
  if (ud[BASE_VISIBLE] === undefined) ud[BASE_VISIBLE] = obj.visible;
  const im = obj as THREE.InstancedMesh;
  if (im.isInstancedMesh && ud[BASE_COUNT] === undefined) ud[BASE_COUNT] = im.count;
}

function retentionForPolicy(policy: LodBandPolicy, layer: LodLayerId): number {
  if (isInstanceLayer(layer)) return policy.instanceRetention[layer];
  return policy.layerVisibility[layer] ? 1 : 0;
}

export interface LodApplySummary {
  band: LodBandId;
  bandIndex: number;
  geometryLevel: number;
  objects: number;
  meshes: number;
  sprites: number;
  visibleMeshes: number;
  visibleSprites: number;
  triangles: number;
  instances: number;
  drawCalls: number;
}

/**
 * Apply one LOD band's policy in place to a tile group.
 *
 * - Non-instanced layers are shown/hidden by `layerVisibility`.
 * - InstancedMesh layers are thinned to `ceil(baseCount * retention)` instances
 *   (the lowest instance indices in stable source order, so the subset is a
 *   deterministic function of the band alone).
 * - Sprites (street labels) keep the first `ceil(n * retention)` in traversal order.
 * - Original visibility/counts are cached on userData on first call; applying a
 *   nearer band restores them (ULTRA NEAR == the unmodified baseline).
 * - Idempotent: calling twice with the same band produces the same state.
 */
export function applyLodToGroup(root: THREE.Object3D, band: LodBandId): LodApplySummary {
  const policy = lodPolicy(band);
  const objects: THREE.Object3D[] = [];
  root.traverse((o) => { objects.push(o); });
  for (const o of objects) captureBaseState(o);

  const instancedByLayer = new Map<LodLayerId, THREE.InstancedMesh[]>();
  const spritesByLayer = new Map<LodLayerId, THREE.Sprite[]>();

  for (const obj of objects) {
    const anyObj = obj as unknown as { isMesh?: boolean; isSprite?: boolean; isInstancedMesh?: boolean };
    if (!anyObj.isMesh && !anyObj.isSprite) continue;
    const layer = classifyLodLayer(obj);
    const baseVisible = obj.userData[BASE_VISIBLE] !== false;
    if (anyObj.isInstancedMesh) {
      const arr = instancedByLayer.get(layer) || [];
      arr.push(obj as THREE.InstancedMesh);
      instancedByLayer.set(layer, arr);
      continue;
    }
    if (anyObj.isSprite) {
      const arr = spritesByLayer.get(layer) || [];
      arr.push(obj as THREE.Sprite);
      spritesByLayer.set(layer, arr);
      continue;
    }
    // Plain mesh: static layer visibility, or zero/non-zero instance layer.
    obj.visible = baseVisible && retentionForPolicy(policy, layer) > 0;
  }

  for (const [layer, arr] of instancedByLayer) {
    const retention = retentionForPolicy(policy, layer);
    for (const mesh of arr) {
      const baseCount = Number(mesh.userData[BASE_COUNT]) || 0;
      const baseVisible = mesh.userData[BASE_VISIBLE] !== false;
      const nextCount = retention <= 0 ? 0 : Math.min(baseCount, Math.max(1, Math.ceil(baseCount * retention)));
      mesh.count = nextCount;
      mesh.visible = baseVisible && nextCount > 0;
    }
  }

  for (const [layer, arr] of spritesByLayer) {
    const retention = retentionForPolicy(policy, layer);
    const keep = retention <= 0 ? 0 : Math.max(1, Math.ceil(arr.length * retention));
    for (let i = 0; i < arr.length; i++) {
      const baseVisible = arr[i].userData[BASE_VISIBLE] !== false;
      arr[i].visible = baseVisible && i < keep;
    }
  }

  root.userData.lod = { band, bandIndex: policy.index, geometryLevel: policy.geometryLevel };
  const m = measureLodGroup(root);
  return {
    band, bandIndex: policy.index, geometryLevel: policy.geometryLevel, objects: objects.length,
    meshes: m.meshes, sprites: m.sprites, visibleMeshes: m.visibleMeshes, visibleSprites: m.visibleSprites,
    triangles: m.triangles, instances: m.instances, drawCalls: m.drawCalls,
  };
}

// ---------------------------------------------------------------------------
// Structural measurement helpers
// ---------------------------------------------------------------------------

export interface LodLayerMeasure {
  visibleObjects: number;
  hiddenObjects: number;
  drawCalls: number;
  triangles: number;
  instances: number;
  allTriangles: number;
  allInstances: number;
}

export interface LodMeasurement {
  /** Band recorded on root.userData.lod, or null when no policy has been applied. */
  band: LodBandId | null;
  geometryLevel: number | null;
  meshes: number;
  sprites: number;
  visibleMeshes: number;
  visibleSprites: number;
  hiddenObjects: number;
  triangles: number;
  allTriangles: number;
  instances: number;
  allInstances: number;
  drawCalls: number;
  layers: Record<LodLayerId, LodLayerMeasure>;
}

function emptyLayerMeasure(): LodLayerMeasure {
  return { visibleObjects: 0, hiddenObjects: 0, drawCalls: 0, triangles: 0, instances: 0, allTriangles: 0, allInstances: 0 };
}

function triangleCount(geometry: THREE.BufferGeometry): number {
  const index = geometry.getIndex();
  if (index) return Math.floor(index.count / 3);
  const pos = geometry.getAttribute('position');
  return pos ? Math.floor(pos.count / 3) : 0;
}

function effectivelyVisible(root: THREE.Object3D, obj: THREE.Object3D): boolean {
  let cur: THREE.Object3D | null = obj;
  while (cur) {
    if (!cur.visible) return false;
    if (cur === root) break;
    cur = cur.parent;
  }
  return true;
}

/**
 * Measure what a tile group currently contributes to a frame.
 * Counts are structural (visible primitives, triangles from index/position
 * buffers, instances from InstancedMesh.count) and do not depend on the camera
 * frustum. `allTriangles`/`allInstances` are the full un-thinned capacity.
 * Sprites are counted as draw calls but not as triangles.
 */
export function measureLodGroup(root: THREE.Object3D): LodMeasurement {
  const layers = {} as Record<LodLayerId, LodLayerMeasure>;
  for (const l of LOD_LAYERS) layers[l] = emptyLayerMeasure();
  let meshes = 0, sprites = 0, visibleMeshes = 0, visibleSprites = 0;
  let triangles = 0, allTriangles = 0, instances = 0, allInstances = 0, drawCalls = 0;
  root.traverse((obj) => {
    const anyObj = obj as unknown as { isMesh?: boolean; isSprite?: boolean; isInstancedMesh?: boolean; geometry?: THREE.BufferGeometry; count?: number };
    if (!anyObj.isMesh && !anyObj.isSprite) return;
    const layer = classifyLodLayer(obj);
    const bucket = layers[layer];
    const vis = effectivelyVisible(root, obj);
    if (anyObj.isSprite) {
      sprites++;
      if (vis) { visibleSprites++; bucket.visibleObjects++; bucket.drawCalls += 1; drawCalls += 1; } else { bucket.hiddenObjects++; }
      return;
    }
    if (!anyObj.isMesh || !anyObj.geometry) return;
    meshes++;
    const tri = triangleCount(anyObj.geometry);
    const baseCount = anyObj.isInstancedMesh ? Number(obj.userData[BASE_COUNT] ?? anyObj.count ?? 0) : 1;
    const activeCount = anyObj.isInstancedMesh ? Number(anyObj.count ?? 0) : 1;
    const groups = Math.max(1, anyObj.geometry.groups ? anyObj.geometry.groups.length : 0);
    const allTri = tri * baseCount;
    allTriangles += allTri; bucket.allTriangles += allTri;
    if (anyObj.isInstancedMesh) { allInstances += baseCount; bucket.allInstances += baseCount; }
    if (vis) {
      visibleMeshes++;
      const visTri = anyObj.isInstancedMesh ? tri * activeCount : tri;
      const visInst = anyObj.isInstancedMesh ? activeCount : 0;
      triangles += visTri; bucket.triangles += visTri;
      instances += visInst; bucket.instances += visInst;
      const dc = groups; // one draw call per material group
      drawCalls += dc; bucket.drawCalls += dc; bucket.visibleObjects += 1;
    } else {
      bucket.hiddenObjects += 1;
    }
  });
  return {
    band: (root.userData.lod && root.userData.lod.band) || null,
    geometryLevel: root.userData.lod && typeof root.userData.lod.geometryLevel === 'number' ? root.userData.lod.geometryLevel : null,
    meshes, sprites, visibleMeshes, visibleSprites,
    hiddenObjects: meshes + sprites - visibleMeshes - visibleSprites,
    triangles, allTriangles, instances, allInstances, drawCalls, layers,
  };
}

/** Sum measurements from several tile groups into one band total. */
export function combineLodMeasurements(parts: readonly LodMeasurement[]): LodMeasurement {
  const layers = {} as Record<LodLayerId, LodLayerMeasure>;
  for (const l of LOD_LAYERS) layers[l] = emptyLayerMeasure();
  const total: LodMeasurement = {
    band: parts.length ? (parts[0].band === parts[parts.length - 1].band ? parts[0].band : null) : null,
    geometryLevel: parts.length ? parts[0].geometryLevel : null,
    meshes: 0, sprites: 0, visibleMeshes: 0, visibleSprites: 0, hiddenObjects: 0,
    triangles: 0, allTriangles: 0, instances: 0, allInstances: 0, drawCalls: 0, layers,
  };
  for (const p of parts) {
    total.meshes += p.meshes; total.sprites += p.sprites;
    total.visibleMeshes += p.visibleMeshes; total.visibleSprites += p.visibleSprites; total.hiddenObjects += p.hiddenObjects;
    total.triangles += p.triangles; total.allTriangles += p.allTriangles;
    total.instances += p.instances; total.allInstances += p.allInstances; total.drawCalls += p.drawCalls;
    for (const l of LOD_LAYERS) {
      const a = layers[l], b = p.layers[l];
      a.visibleObjects += b.visibleObjects; a.hiddenObjects += b.hiddenObjects; a.drawCalls += b.drawCalls;
      a.triangles += b.triangles; a.instances += b.instances; a.allTriangles += b.allTriangles; a.allInstances += b.allInstances;
    }
  }
  return total;
}

export function measureLodGroups(groups: readonly THREE.Object3D[]): LodMeasurement {
  return combineLodMeasurements(groups.map(measureLodGroup));
}

/**
 * Measurement helper: apply `band` to every group then return the summed
 * structural contents. Mutates the groups' LOD state (use ULTRA NEAR to reset).
 */
export function measureLodBand(groups: readonly THREE.Object3D[], band: LodBandId): LodMeasurement {
  for (const g of groups) applyLodToGroup(g, band);
  return measureLodGroups(groups);
}

// ---------------------------------------------------------------------------
// Stream-level coordinator (per-tile hysteresis state + apply-on-change)
// ---------------------------------------------------------------------------

export interface LodTileRef {
  key: string;
  tx: number;
  tz: number;
  group: THREE.Object3D;
}

export interface LodChange {
  key: string;
  from: LodBandId | null;
  to: LodBandId;
  distance: number;
  apply: LodApplySummary;
}

/**
 * Deterministic per-tile band manager.
 *
 * `update(cameraX, cameraZ, tiles)` computes distance to each tile AABB, uses
 * the hysteresis rule against the tile's previous band, applies the policy to
 * the tile group only when the band actually changed, prunes state for tiles
 * that disappeared and returns the change list. Tiles are processed in key
 * order so results never depend on Map iteration order.
 */
export class LodSystem {
  private indexByKey = new Map<string, number>();
  private bandByKey = new Map<string, LodBandId>();
  lastChanges: LodChange[] = [];

  update(cameraX: number, cameraZ: number, tiles: readonly LodTileRef[], tileSize: number = TILE_SIZE): LodChange[] {
    const sorted = [...tiles].sort((a, b) => (a.key < b.key ? -1 : a.key > b.key ? 1 : 0));
    const seen = new Set<string>();
    const changes: LodChange[] = [];
    for (const tile of sorted) {
      seen.add(tile.key);
      const d = distanceToTileAabb(cameraX, cameraZ, tile.tx, tile.tz, tileSize);
      const prior = this.indexByKey.get(tile.key);
      const next = prior === undefined ? bandIndexForDistance(d) : nextBandIndexWithHysteresis(prior, d);
      if (prior === undefined || next !== prior) {
        const band = LOD_BANDS[next];
        const apply = applyLodToGroup(tile.group, band);
        this.indexByKey.set(tile.key, next);
        this.bandByKey.set(tile.key, band);
        changes.push({ key: tile.key, from: prior === undefined ? null : LOD_BANDS[prior], to: band, distance: d, apply });
      }
    }
    for (const key of [...this.indexByKey.keys()]) {
      if (!seen.has(key)) { this.indexByKey.delete(key); this.bandByKey.delete(key); }
    }
    this.lastChanges = changes;
    return changes;
  }

  bandOf(key: string): LodBandId | undefined { return this.bandByKey.get(key); }
  get size(): number { return this.indexByKey.size; }
  clear(): void { this.indexByKey.clear(); this.bandByKey.clear(); this.lastChanges = []; }

  snapshot(): Record<string, LodBandId> {
    const out: Record<string, LodBandId> = {};
    for (const key of [...this.bandByKey.keys()].sort()) out[key] = this.bandByKey.get(key)!;
    return out;
  }

  bandCounts(): Record<LodBandId, number> {
    const counts: Record<LodBandId, number> = { 'ultra-near': 0, near: 0, medium: 0, far: 0, distant: 0 };
    for (const b of this.bandByKey.values()) counts[b]++;
    return counts;
  }
}

/** Validation helper for the static band table: boundaries match band defs. */
export function lodBandTableErrors(): string[] {
  const errors: string[] = [];
  if (LOD_BANDS.length !== 5) errors.push('expected 5 bands');
  for (let i = 0; i < LOD_BAND_DEFS.length; i++) {
    const d = LOD_BAND_DEFS[i];
    if (d.index !== i) errors.push('band index mismatch at ' + i);
    if (i < LOD_BOUNDARIES.length) {
      if (d.maxDistanceInclusive !== LOD_BOUNDARIES[i]) errors.push('boundary mismatch at ' + i);
      if (d.hysteresis !== LOD_HYSTERESIS[i]) errors.push('hysteresis mismatch at ' + i);
    }
  }
  return errors;
}
