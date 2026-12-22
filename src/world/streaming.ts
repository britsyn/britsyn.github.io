import * as THREE from 'three';
import type { LandmarkDef, RawTile, SearchFile, WorldManifest } from '../types';
import { STREAM_KEEP_RADIUS, STREAM_RADIUS, TILE_SIZE } from '../config';
import type { TerrainSampler } from './terrain';
import { buildTileGroup, disposeTileGroup, groundMeshHeightAt, type TileBuildStats } from './tileGeometry';
import type { CollisionWorld } from '../gameplay/collision';
import { LANDMARKS } from '../data/landmarks';
import { createLandmark } from './landmarks';
import { latLonToWorld, tileOf } from '../geo/coords';
import { buildStreetFurniture, disposeStreetFurniture } from './streetFurniture';
import { buildStreetLabels, disposeStreetLabels } from './streetLabels';
import { buildRedSquarePaving } from './redSquare';
import { buildRedSquareProps, disposeRedSquareProps } from './redSquareProps';
import { applyLandmarkPhotoMaterials } from '../render/landmarkMaterials';
import { buildLandmarkFoundation } from './landmarkFoundation';
import { conformGroupToGround } from './grounding';
import { buildRedSquareNecropolis } from './redSquareNecropolis';
import { buildAlexanderGarden, inAlexanderGarden, isAlexanderGardenPath, isAlexanderGardenGreen } from './alexanderGarden';
import { buildZaryadyeVarvarka } from './zaryadyeVarvarka';
import { buildKitayGorod } from './kitayGorod';

export interface LoadedTile { key: string; tx: number; tz: number; group: THREE.Group; data: RawTile; stats: TileBuildStats; loadedAt: number; furniture?: THREE.Group; labels?: THREE.Group; props?: THREE.Group; furnitureStats?: Record<string, number>; }
export interface WorldStats { loaded: number; pending: number; queued: number; buildings: number; trees: number; triangles: number; landmarks: number; }

interface QueueTask { key: string; tx: number; tz: number; resolve: (t: LoadedTile | null) => void; }

/**
 * Grounded base Y for a landmark on the rendered ground mesh.
 *
 * Small footprints are fitted to the lowest ground under their rotated footprint
 * (`minH - 0.08`) so no corner floats. Large footprints that straddle big slopes
 * (the Kremlin hill, the river embankments) must NOT be sunk to their lowest
 * corner: doing so buried the 700 m Kremlin model ~22 m below Red Square. The
 * base is therefore clamped to within 0.75 m of the anchor ground at the model
 * origin (and never above 0.15 m under it); any remaining downhill gap is closed
 * by the terrain-following foundation skirt in landmarkFoundation.ts (or, for the
 * Kremlin, by the terrain-conforming wall modules).
 */
export function landmarkBaseY(
  terrain: TerrainSampler, wx: number, wz: number,
  footprint: number[] | undefined, heading: number, scale = 1,
  followTerrain = false,
): number {
  const anchorH = groundMeshHeightAt(terrain, wx, wz);
  // Models whose geometry already follows the SRTM terrain (e.g. the Kremlin perimeter walls and
  // towers, which step down a 23 m hill) are seated at the rendered ground height at their entry;
  // using the minimum over the whole footprint would bury the high side 20+ m underground.
  if (followTerrain) return groundMeshHeightAt(terrain, wx, wz) - 0.08;
  let minH = anchorH;
  const c = Math.cos(heading), s = Math.sin(heading);
  const pts: [number, number][] = [];
  const fw = footprint && footprint[0] > 0 ? footprint[0] * (scale === 1 ? 1 : 1) : 0;
  const fd = footprint && footprint[1] > 0 ? footprint[1] : 0;
  if (fw > 0 && fd > 0) {
    const hw = fw / 2, hd = fd / 2;
    pts.push([-hw, -hd], [hw, -hd], [hw, hd], [-hw, hd], [0, -hd], [0, hd], [-hw, 0], [hw, 0]);
  } else {
    for (let i = 0; i < 8; i++) {
      const a = (i * Math.PI) / 4; pts.push([Math.cos(a) * 8, Math.sin(a) * 8]);
    }
  }
  for (const [lx, lz] of pts) {
    const dx = lx * c + lz * s, dz = -lx * s + lz * c;
    const hh = groundMeshHeightAt(terrain, wx + dx, wz + dz);
    if (hh < minH) minH = hh;
  }
  // Large-footprint models span big terrain relief (e.g. the ~600x600 m Kremlin bbox:
  // 150 m on Red Square vs ~127 m at the river). Sinking the whole model to the footprint
  // minimum buries its high side (east wall/Spasskaya disappeared in the hero view), so
  // clamp the downward shift to the anchor ground: small landmarks keep the full corner
  // fit (down to 0.75 m), large sloped ensembles stay anchored near their centre and get
  // terrain-conforming foundations from their own modules.
  const fitted = minH - 0.08;
  const clamped = Math.max(fitted, anchorH - 0.75);
  return Math.min(clamped, anchorH - 0.15);
}

export class WorldStream {
  readonly root = new THREE.Group();
  readonly tiles = new Map<string, LoadedTile>();
  readonly collision: CollisionWorld;
  readonly terrain: TerrainSampler;
  readonly manifestTiles = new Map<string, number>();
  manifest: WorldManifest | null = null;
  bounds = { minX: -Infinity, maxX: Infinity, minZ: -Infinity, maxZ: Infinity };
  centerX = 0; centerZ = 0; centerTx = 0; centerTz = 0;
  private hasManifest = false;
  private pending = new Map<string, Promise<LoadedTile | null>>();
  private queue: QueueTask[] = [];
  private active = 0; private maxActive = 4; private viewRadius = STREAM_RADIUS; private keepRadius = STREAM_KEEP_RADIUS;
  private disposed = false; private controllers = new Map<string, AbortController>();
  private landmarksByTile = new Map<string, LandmarkDef[]>();
  private scene: THREE.Scene;
  errors: string[] = [];
  totalTileRequests = 0;

  constructor(scene: THREE.Scene, terrain: TerrainSampler, collision: CollisionWorld) {
    this.scene = scene; this.terrain = terrain; this.collision = collision; this.root.name = 'BIKE_MOSCOW_WORLD'; scene.add(this.root);
    for (const l of LANDMARKS) {
      const [x, z] = latLonToWorld(l.lat, l.lon); const [tx, tz] = tileOf(x, z);
      const key = tx + '_' + tz; if (!this.landmarksByTile.has(key)) this.landmarksByTile.set(key, []); this.landmarksByTile.get(key)!.push(l);
    }
  }

  async init(): Promise<WorldManifest> {
    const res = await fetch('/world/manifest.json'); if (!res.ok) throw new Error('World manifest unavailable: ' + res.status);
    const m = await res.json() as WorldManifest; this.manifest = m; this.hasManifest = true;
    let minTx = Infinity, maxTx = -Infinity, minTz = Infinity, maxTz = -Infinity;
    for (const t of m.tiles) { const key = t.tx + '_' + t.tz; this.manifestTiles.set(key, (t.buildings || 0) + (t.roads || 0)); minTx = Math.min(minTx, t.tx); maxTx = Math.max(maxTx, t.tx); minTz = Math.min(minTz, t.tz); maxTz = Math.max(maxTz, t.tz); }
    if (Number.isFinite(minTx)) this.bounds = { minX: minTx * TILE_SIZE, maxX: (maxTx + 1) * TILE_SIZE, minZ: minTz * TILE_SIZE, maxZ: (maxTz + 1) * TILE_SIZE };
    return m;
  }

  async loadSearch(): Promise<SearchFile> {
    const r = await fetch('/world/search.json'); if (!r.ok) return { v: 1, items: [] }; return await r.json() as SearchFile;
  }

  setActive(n: number): void { this.maxActive = Math.max(1, Math.min(8, n | 0)); this.pump(); }
  setViewRadius(r: number): void { this.viewRadius = Math.max(0, Math.min(4, Math.round(r))); this.keepRadius = Math.min(STREAM_KEEP_RADIUS, this.viewRadius + 1); }

  requestTile(tx: number, tz: number): Promise<LoadedTile | null> {
    if (this.disposed) return Promise.resolve(null);
    const key = tx + '_' + tz; const loaded = this.tiles.get(key); if (loaded) return Promise.resolve(loaded);
    const pending = this.pending.get(key); if (pending) return pending;
    if (this.hasManifest && !this.manifestTiles.has(key)) return Promise.resolve(null);
    let resolve!: (t: LoadedTile | null) => void; const promise = new Promise<LoadedTile | null>(r => { resolve = r; });
    this.pending.set(key, promise); this.queue.push({ key, tx, tz, resolve }); this.sortQueue(); this.pump(); return promise;
  }

  private sortQueue(): void { this.queue.sort((a, b) => (Math.abs(a.tx - this.centerTx) + Math.abs(a.tz - this.centerTz)) - (Math.abs(b.tx - this.centerTx) + Math.abs(b.tz - this.centerTz))); }

  private pump(): void {
    if (this.disposed) return;
    while (this.active < this.maxActive && this.queue.length) {
      const task = this.queue.shift()!;
      const stillWanted = Math.max(Math.abs(task.tx - this.centerTx), Math.abs(task.tz - this.centerTz)) <= this.keepRadius + 1;
      if (!stillWanted) { this.pending.delete(task.key); task.resolve(null); continue; }
      const ctrl = new AbortController(); this.controllers.set(task.key, ctrl);
      this.active++; this.fetchTile(task.tx, task.tz, ctrl.signal).then(tile => {
        this.controllers.delete(task.key); this.pending.delete(task.key);
        if (this.disposed) { if (tile) this.disposeLoadedTile(tile); task.resolve(null); return; }
        if (tile) { if (Math.max(Math.abs(tile.tx - this.centerTx), Math.abs(tile.tz - this.centerTz)) <= this.keepRadius + 1) this.installTile(tile); else this.disposeLoadedTile(tile); }
        task.resolve(tile && this.tiles.has(task.key) ? tile : null);
      }).catch(err => { this.controllers.delete(task.key); this.pending.delete(task.key); if (!(err && err.name === 'AbortError') && !this.disposed) this.errors.push(String(err)); task.resolve(null); }).finally(() => { this.active--; if (!this.disposed) { this.sortQueue(); this.pump(); } });
    }
  }

  private async fetchTile(tx: number, tz: number, signal?: AbortSignal): Promise<LoadedTile | null> {
    this.totalTileRequests++;
    const res = await fetch('/world/tiles/' + tx + '_' + tz + '.json', signal ? { signal } : undefined);
    if (res.status === 404) return null; if (!res.ok) throw new Error('tile ' + tx + '_' + tz + ' HTTP ' + res.status);
    const data = await res.json() as RawTile; if (!data || data.v !== 1) throw new Error('bad tile ' + tx + '_' + tz);
    if (this.disposed || Math.max(Math.abs(tx - this.centerTx), Math.abs(tz - this.centerTz)) > this.keepRadius + 1) return null;
    // Alexander Garden (tile -1_0): the dedicated module rebuilds the garden lawn, paths
    // and trees with terrain-accurate geometry, so the generic tile pass gets a filtered
    // copy (no coarse OSM trees/footpaths/green sheets inside the garden).
    let tileData = data;
    if (tx === -1 && tz === 0) {
      const ox = tx * TILE_SIZE, oz = tz * TILE_SIZE;
      tileData = {
        ...data,
        trees: data.trees ? data.trees.filter(t => !inAlexanderGarden(ox + t[0], oz + t[1])) : data.trees,
        roads: data.roads.filter(r => !isAlexanderGardenPath(r.p.map(p => [p[0] + ox, p[1] + oz] as [number, number]), r.c || 0)),
        green: data.green.filter(g => !isAlexanderGardenGreen(g.o.map(p => [p[0] + ox, p[1] + oz] as [number, number]))),
      };
    }
    const built = buildTileGroup(tileData, this.terrain, tx, tz); built.group.position.set(tx * TILE_SIZE, 0, tz * TILE_SIZE);
    const key = tx + '_' + tz;
    let furniture: THREE.Group | undefined; let labels: THREE.Group | undefined; let props: THREE.Group | undefined;
    try { furniture = buildStreetFurniture(tileData, this.terrain, tx, tz); if (furniture.children.length) built.group.add(furniture); else furniture = undefined; } catch (err) { console.warn('furniture failed', tx, tz, err); }
    try { labels = buildStreetLabels(tileData, this.terrain, tx, tz); if (labels.children.length) built.group.add(labels); else labels = undefined; } catch (err) { console.warn('labels failed', tx, tz, err); }
    // Red Square granite paving (OSM relation 1577673). The whole square lies in tile 0_0.
    if (tx === 0 && tz === 0) {
      try { built.group.add(buildRedSquarePaving(this.terrain, data.water)); } catch (err) { console.warn('red square paving failed', err); this.errors.push('red square paving: ' + String(err)); }
      try { built.group.add(buildRedSquareNecropolis(this.terrain)); } catch (err) { console.warn('red square necropolis failed', err); this.errors.push('red square necropolis: ' + String(err)); }
      try { built.group.add(buildZaryadyeVarvarka(this.terrain)); } catch (err) { console.warn('zaryadye/varvarka failed', err); this.errors.push('zaryadye/varvarka: ' + String(err)); }
      try { built.group.add(buildKitayGorod(this.terrain)); } catch (err) { console.warn('kitay-gorod failed', err); this.errors.push('kitay-gorod: ' + String(err)); }
    }
    // Alexander Garden landscape along the western Kremlin wall (tile -1_0).
    // Build in world metres, then shift back to the tile-local frame of built.group.
    if (tx === -1 && tz === 0) {
      try {
        const garden = buildAlexanderGarden(this.terrain, data, tx, tz);
        garden.position.set(-tx * TILE_SIZE, 0, -tz * TILE_SIZE);
        built.group.add(garden);
      } catch (err) { console.warn('alexander garden failed', err); this.errors.push('alexander garden: ' + String(err)); }
    }
    try { const builtProps = buildRedSquareProps(tx, tz, this.terrain); if (builtProps && builtProps.children.length) { props = builtProps; built.group.add(builtProps); } } catch (err) { console.warn('red square props failed', tx, tz, err); }
    for (const landmark of this.landmarksByTile.get(key) || []) {
      try {
        const m = createLandmark(landmark.kind, { seed: landmark.seed || 1, scale: landmark.scale || 1 });
        applyLandmarkPhotoMaterials(m);
        const [wx, wz] = latLonToWorld(landmark.lat, landmark.lon);
        const heading = landmark.heading || 0;
        const followTerrain = m.userData.followTerrain === true;
        const baseY = landmarkBaseY(this.terrain, wx, wz, m.userData.footprint as number[] | undefined, heading, landmark.scale || 1, followTerrain);
        // Conform every vertex's Y to the rendered ground at its world XZ, so
        // flat-base landmark models follow slopes instead of hovering at their
        // downhill edges. Delta depends only on XZ, so vertical edges stay
        // vertical.
        // Models that already sample SRTM internally must be skipped to avoid a
        // double vertical shift: the whole Kremlin group (perimeter/east wall,
        // legacy interior plaza/lawns/trees, cathedrals, palaces all carry their
        // own terrain offsets) and Moscow City (per-tower terrain-fitted bases).
        try {
          if (landmark.kind !== 'kremlin' && landmark.kind !== 'moscowCity' && m.userData.noConform !== true) {
            conformGroupToGround(m, wx, wz, heading, this.terrain, { baseY, sink: 0.15 });
          }
        } catch (err) { console.warn('landmark terrain conform failed', landmark.id, err); }
        // Terrain-following stone plinth for flat-podium models on slopes (no-op
        // once the base is conformed above; kept as a safety net for odd cases).
        let foundation: THREE.Mesh | null = null;
        if (landmark.kind !== 'kremlin' && m.userData.noConform !== true) {
          try {
            foundation = buildLandmarkFoundation(m, {
              terrain: this.terrain, wx, wz, placeY: baseY,
              heading, tileOx: tx * TILE_SIZE, tileOz: tz * TILE_SIZE,
              name: landmark.id,
            });
          } catch (err) { console.warn('landmark foundation failed', landmark.id, err); }
        }
        m.position.set(wx - tx * TILE_SIZE, baseY, wz - tz * TILE_SIZE);
        m.rotation.y = heading; m.name = 'landmark_' + landmark.id; m.userData.landmarkId = landmark.id; built.group.add(m);
        if (foundation) built.group.add(foundation);
      } catch (err) { console.warn('landmark failed', landmark.id, err); this.errors.push('landmark ' + landmark.id + ': ' + String(err)); }
    }
    const tile: LoadedTile = { key, tx, tz, group: built.group, data, stats: built.stats, loadedAt: performance.now(), furniture, labels, props, furnitureStats: furniture?.userData.streetFurniture };
    return tile;
  }

  private disposeLoadedTile(tile: LoadedTile): void {
    try { if (tile.labels) disposeStreetLabels(tile.labels); } catch { /* best effort */ }
    try { if (tile.props) disposeRedSquareProps(tile.props); } catch { /* best effort */ }
    try { if (tile.furniture) disposeStreetFurniture(tile.furniture); } catch { /* best effort */ }
    disposeTileGroup(tile.group);
  }

  private installTile(tile: LoadedTile): void {
    if (this.tiles.has(tile.key)) { this.disposeLoadedTile(tile); return; }
    this.tiles.set(tile.key, tile); this.root.add(tile.group); this.collision.addTile(tile.data, tile.tx, tile.tz);
  }

  /** Call regularly (cheap when the tile does not change). Kicks off streaming and pruning. */
  updateFocus(x: number, z: number): void {
    this.centerX = x; this.centerZ = z; const [tx, tz] = tileOf(x, z); const changed = tx !== this.centerTx || tz !== this.centerTz;
    this.centerTx = tx; this.centerTz = tz; if (!this.hasManifest) return;
    if (changed) {
      this.sortQueue();
      for (const [key, ctrl] of [...this.controllers]) { const [kx, kz] = key.split('_').map(Number); if (Math.max(Math.abs(kx - tx), Math.abs(kz - tz)) > this.keepRadius + 1) ctrl.abort(); }
    }
    for (let dz = -this.viewRadius; dz <= this.viewRadius; dz++) for (let dx = -this.viewRadius; dx <= this.viewRadius; dx++) {
      const k = (tx + dx) + '_' + (tz + dz); if (!this.tiles.has(k) && !this.pending.has(k) && this.manifestTiles.has(k)) void this.requestTile(tx + dx, tz + dz);
    }
    for (const t of [...this.tiles.values()]) {
      if (Math.max(Math.abs(t.tx - tx), Math.abs(t.tz - tz)) > this.keepRadius) {
        this.disposeLoadedTile(t); this.tiles.delete(t.key); this.collision.removeTile(t.tx, t.tz);
      }
    }
    this.pump();
  }

  /** Wait until every available tile within `radius` of (x,z) has been hydrated. */
  async ensureLoadedAround(x: number, z: number, radius = 1): Promise<void> {
    this.updateFocus(x, z); const [tx, tz] = tileOf(x, z); const promises: Promise<LoadedTile | null>[] = [];
    for (let dz = -radius; dz <= radius; dz++) for (let dx = -radius; dx <= radius; dx++) promises.push(this.requestTile(tx + dx, tz + dz));
    await Promise.all(promises);
    // A prune may have been triggered by rapid focus changes; wait briefly for the core 3×3.
    for (let k = 0; k < 60; k++) { let ok = true; for (let dz = -radius; dz <= radius && ok; dz++) for (let dx = -radius; dx <= radius; dx++) { const key = (tx + dx) + '_' + (tz + dz); if (this.manifestTiles.has(key) && !this.tiles.has(key)) { ok = false; break; } } if (ok) return; await new Promise(r => setTimeout(r, 40)); }
  }

  getTileAt(x: number, z: number): LoadedTile | undefined { const [tx, tz] = tileOf(x, z); return this.tiles.get(tx + '_' + tz); }
  getStats(): WorldStats {
    let buildings = 0, trees = 0, triangles = 0, landmarks = 0;
    for (const t of this.tiles.values()) { buildings += t.stats.buildingsDrawn; trees += t.stats.trees; triangles += t.stats.triangles; }
    this.root.traverse(o => { if (o.userData.landmarkId) landmarks++; });
    return { loaded: this.tiles.size, pending: this.pending.size, queued: this.queue.length, buildings, trees, triangles, landmarks };
  }
  /** Deterministic fingerprint of all currently loaded tile geometry (for reconstruction QA). */
  fingerprint(): { hash: string; tiles: number; meshes: number; vertices: number } {
    let h = 0x811c9dc5 >>> 0; let meshes = 0; let vertices = 0;
    const mix = (n: number): void => { h ^= n | 0; h = Math.imul(h, 0x01000193) >>> 0; };
    const mixFloat = (v: number): void => mix(Math.round(v * 1000));
    const mixStr = (s: string): void => { for (let i = 0; i < s.length; i++) mix(s.charCodeAt(i)); mix(0); };
    const tiles = [...this.tiles.values()].sort((a, b) => a.tx - b.tx || a.tz - b.tz);
    for (const t of tiles) {
      mix(t.tx); mix(t.tz); t.group.updateMatrixWorld(true);
      t.group.traverse(o => {
        mixStr(o.type); mixStr(o.name || '');
        mixFloat(o.position.x); mixFloat(o.position.y); mixFloat(o.position.z);
        mixFloat(o.quaternion.x); mixFloat(o.quaternion.y); mixFloat(o.quaternion.z); mixFloat(o.quaternion.w);
        mixFloat(o.scale.x); mixFloat(o.scale.y); mixFloat(o.scale.z);
        const any = o as any; if (!any.isMesh) return; meshes++;
        const g = any.geometry; if (!g) return; const attrs = g.attributes || {};
        for (const key of Object.keys(attrs).sort()) { const a = attrs[key]; if (!a || !a.array) continue; mixStr(key); mix(a.itemSize); mix(a.count); vertices += a.count; const arr = a.array as ArrayLike<number>; for (let i = 0; i < arr.length; i++) mixFloat(arr[i]); }
        if (g.index) { const ia = g.index.array as ArrayLike<number>; mix(ia.length); for (let i = 0; i < ia.length; i++) mix(ia[i]); }
        if (any.isInstancedMesh) { mix(any.count); const im = any.instanceMatrix.array as ArrayLike<number>; for (let i = 0; i < im.length; i++) mixFloat(im[i]); }
      });
    }
    return { hash: h.toString(16).padStart(8, '0'), tiles: tiles.length, meshes, vertices };
  }

  dispose(): void {
    if (this.disposed) return; this.disposed = true;
    for (const ctrl of this.controllers.values()) ctrl.abort(); this.controllers.clear();
    for (const task of this.queue) { this.pending.delete(task.key); task.resolve(null); } this.queue.length = 0;
    for (const t of [...this.tiles.values()]) this.disposeLoadedTile(t); this.tiles.clear(); this.collision.tiles.clear(); this.pending.clear(); this.root.removeFromParent();
  }
}