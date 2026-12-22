import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { TILE_SIZE } from '../config';
import type { LoadedTile } from './streaming';
import type { TerrainSampler } from './terrain';

/**
 * PedestrianSystem — small, visual-only walkers on central pedestrian routes.
 *
 * Walkers are sampled from loaded tiles whose centre is within ~2.5 km of the
 * city origin (the Kremlin), using the OSM-derived class 8 (pedestrian),
 * 9 (footway) and 11 (path) ways. Selection is a pure function of the loaded
 * tile set, so the same tiles always give the same people regardless of load
 * order. The population is hard-capped at 120 and drawn with three
 * InstancedMeshes (body, arms, legs), i.e. three draw calls.
 */

export const MAX_PEDESTRIANS = 120;
const CENTER_RADIUS = 2500;
const PER_TILE_LIMIT = 24;
const MIN_PATH_LENGTH = 24;
const FOOT_LIFT = 0.079;
const HIP_HEIGHT = 0.86;
const LEG_SWING = 0.45;
const ARM_SWING = 0.27;
const WALK_PHASE_PER_METRE = 4.2;
const MAX_DT = 0.1;
const ARM_X = 0.238;
const LEG_X = 0.095;
const SHOULDER_HEIGHT = 1.36;

interface PathRec {
  pts: Float32Array;
  cum: Float32Array;
  n: number;
  total: number;
}

interface Candidate {
  tile: LoadedTile;
  road: number;
  start: number;
  speed: number;
  scale: number;
  phase: number;
  order: number;
  tint: number;
}

interface Walker {
  path: PathRec;
  dist: number;
  seg: number;
  speed: number;
  scale: number;
  phase: number;
  tint: number;
  x: number;
  y: number;
  z: number;
  yaw: number;
}

function hash32(a: number, b: number, c: number, d: number): number {
  let h = Math.imul(a | 0, 0x9e3779b1) ^ Math.imul(b | 0, 0x85ebca6b) ^
    Math.imul(c | 0, 0xc2b2ae35) ^ Math.imul(d | 0, 0x27d4eb2f);
  h ^= h >>> 16; h = Math.imul(h, 0x7feb352d);
  h ^= h >>> 15; h = Math.imul(h, 0x846ca68b);
  h ^= h >>> 16;
  return h >>> 0;
}

function frac(h: number): number { return h / 4294967296; }

function tileCenterDistance(tx: number, tz: number): number {
  return Math.hypot((tx + 0.5) * TILE_SIZE, (tz + 0.5) * TILE_SIZE);
}

function colorize(geom: THREE.BufferGeometry, color: THREE.Color): void {
  const count = geom.getAttribute('position').count;
  const arr = new Float32Array(count * 3);
  for (let i = 0; i < count; i++) {
    arr[i * 3] = color.r; arr[i * 3 + 1] = color.g; arr[i * 3 + 2] = color.b;
  }
  geom.setAttribute('color', new THREE.BufferAttribute(arr, 3));
}

function mergeParts(parts: THREE.BufferGeometry[]): THREE.BufferGeometry {
  const flat = parts.map(g => (g.index ? g.toNonIndexed() : g));
  const merged = mergeGeometries(flat, false);
  if (!merged) throw new Error('PedestrianSystem: geometry merge failed');
  merged.computeBoundingSphere();
  return merged;
}

function buildBodyGeometry(): THREE.BufferGeometry {
  const parts: THREE.BufferGeometry[] = [];
  const coat = new THREE.Color(0x3d5966);
  const skin = new THREE.Color(0xc69977);
  const hair = new THREE.Color(0x32261e);
  const add = (g: THREE.BufferGeometry, c: THREE.Color, y: number): void => {
    g.translate(0, y, 0); colorize(g, c); parts.push(g);
  };
  add(new THREE.BoxGeometry(0.36, 0.56, 0.22), coat, 1.14);
  add(new THREE.CylinderGeometry(0.05, 0.06, 0.12, 6), skin, 1.45);
  add(new THREE.SphereGeometry(0.115, 7, 5), skin, 1.55);
  add(new THREE.SphereGeometry(0.122, 7, 2, 0, Math.PI * 2, 0, Math.PI * 0.36), hair, 1.56);
  return mergeParts(parts);
}

function buildArmGeometry(): THREE.BufferGeometry {
  const parts: THREE.BufferGeometry[] = [];
  const sleeve = new THREE.BoxGeometry(0.095, 0.58, 0.105);
  sleeve.translate(0, -0.29, 0); colorize(sleeve, new THREE.Color(0x3d5966)); parts.push(sleeve);
  const hand = new THREE.BoxGeometry(0.08, 0.1, 0.09);
  hand.translate(0, -0.62, 0); colorize(hand, new THREE.Color(0xc69977)); parts.push(hand);
  return mergeParts(parts);
}

function buildLegGeometry(): THREE.BufferGeometry {
  const parts: THREE.BufferGeometry[] = [];
  const trouser = new THREE.BoxGeometry(0.14, 0.78, 0.15);
  trouser.translate(0, -0.39, 0); colorize(trouser, new THREE.Color(0x2c313b)); parts.push(trouser);
  const shoe = new THREE.BoxGeometry(0.145, 0.08, 0.26);
  shoe.translate(0, -0.82, 0.04); colorize(shoe, new THREE.Color(0x201d1a)); parts.push(shoe);
  return mergeParts(parts);
}

/** Build a world-space polyline for one tile-local road, dropping degenerate repeats. */
function buildPath(tile: LoadedTile, roadIndex: number): PathRec | null {
  const road = tile.data.roads[roadIndex];
  if (!road) return null;
  const p = road.p;
  if (!p || p.length < 2) return null;
  const ox = tile.tx * TILE_SIZE, oz = tile.tz * TILE_SIZE;
  const raw = new Float32Array(p.length * 2);
  let n = 0; let lastX = 0, lastZ = 0;
  for (let i = 0; i < p.length; i++) {
    const q = p[i]; const lx = q[0], lz = q[1];
    if (!Number.isFinite(lx) || !Number.isFinite(lz)) continue;
    if (n > 0) {
      const dx = lx - lastX, dz = lz - lastZ;
      if (dx * dx + dz * dz < 0.0001) continue;
    }
    raw[n * 2] = ox + lx; raw[n * 2 + 1] = oz + lz;
    lastX = lx; lastZ = lz; n++;
  }
  if (n < 2) return null;
  const pts = raw.subarray(0, n * 2);
  const cum = new Float32Array(n);
  let total = 0;
  for (let i = 1; i < n; i++) {
    const dx = pts[i * 2] - pts[i * 2 - 2];
    const dz = pts[i * 2 + 1] - pts[i * 2 - 1];
    total += Math.hypot(dx, dz); cum[i] = total;
  }
  if (total < MIN_PATH_LENGTH) return null;
  return { pts, cum, n, total };
}

export class PedestrianSystem {
  readonly root = new THREE.Group();
  private readonly scene: THREE.Scene;
  private readonly terrain: TerrainSampler;
  private readonly material: THREE.MeshLambertMaterial;
  private readonly geometries: THREE.BufferGeometry[] = [];
  private readonly bodyMesh: THREE.InstancedMesh;
  private readonly armMesh: THREE.InstancedMesh;
  private readonly legMesh: THREE.InstancedMesh;
  private readonly dummy = new THREE.Object3D();
  private readonly scratchColor = new THREE.Color();
  private currentTiles = new Map<string, LoadedTile>();
  private scratchTiles = new Map<string, LoadedTile>();
  private readonly candidateCache = new Map<string, { tile: LoadedTile; list: Candidate[] }>();
  private walkers: Walker[] = [];
  private count = 0;
  private enabled = true;
  private disposed = false;
  private readonly stats = { people: 0, drawCalls: 0 };

  constructor(scene: THREE.Scene, terrain: TerrainSampler) {
    this.scene = scene;
    this.terrain = terrain;
    this.root.name = 'BIKE_MOSCOW_PEDESTRIANS';
    this.root.visible = false;
    this.dummy.rotation.order = 'YXZ';

    const bodyGeo = buildBodyGeometry();
    const armGeo = buildArmGeometry();
    const legGeo = buildLegGeometry();
    this.geometries.push(bodyGeo, armGeo, legGeo);
    this.material = new THREE.MeshLambertMaterial({ vertexColors: true });

    this.bodyMesh = new THREE.InstancedMesh(bodyGeo, this.material, MAX_PEDESTRIANS);
    this.armMesh = new THREE.InstancedMesh(armGeo, this.material, MAX_PEDESTRIANS * 2);
    this.legMesh = new THREE.InstancedMesh(legGeo, this.material, MAX_PEDESTRIANS * 2);
    this.bodyMesh.name = 'pedestrians_body';
    this.armMesh.name = 'pedestrians_arms';
    this.legMesh.name = 'pedestrians_legs';
    for (const m of [this.bodyMesh, this.armMesh, this.legMesh]) {
      m.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
      m.frustumCulled = false;
      m.castShadow = false;
      m.receiveShadow = false;
      m.count = 0;
      this.root.add(m);
    }
    scene.add(this.root);
  }

  /** Reconcile the visible pedestrians with the currently loaded tiles. Cheap when unchanged. */
  syncTiles(tiles: Iterable<LoadedTile>): void {
    if (this.disposed) return;
    const next = this.scratchTiles;
    next.clear();
    let changed = false;
    for (const t of tiles) {
      if (!t) continue;
      const key = t.key;
      if (next.has(key)) continue;
      next.set(key, t);
      if (this.currentTiles.get(key) !== t) changed = true;
    }
    if (next.size !== this.currentTiles.size) changed = true;
    if (!changed) {
      for (const key of this.currentTiles.keys()) {
        if (!next.has(key)) { changed = true; break; }
      }
    }
    if (!changed) return;
    this.scratchTiles = this.currentTiles;
    this.currentTiles = next;
    this.scratchTiles.clear();
    for (const key of this.candidateCache.keys()) {
      if (!this.currentTiles.has(key)) this.candidateCache.delete(key);
    }
    this.rebuild();
  }

  setEnabled(on: boolean): void {
    if (this.disposed) return;
    this.enabled = !!on;
    const visible = this.enabled && this.count > 0;
    this.root.visible = visible;
    this.stats.drawCalls = visible ? 3 : 0;
  }

  getStats(): { people: number; drawCalls: number } {
    return this.stats;
  }

  update(dt: number): void {
    if (this.disposed || !this.enabled || this.count === 0) return;
    if (!Number.isFinite(dt) || dt <= 0) return;
    const step = Math.min(dt, MAX_DT);
    const walkers = this.walkers;
    for (let i = 0; i < this.count; i++) {
      const w = walkers[i];
      const path = w.path;
      let d = w.dist + w.speed * step;
      if (d >= path.total) d %= path.total;
      w.dist = d;
      const pts = path.pts, cum = path.cum, n = path.n;
      let seg = w.seg;
      if (d < cum[seg]) seg = 0;
      while (seg < n - 2 && d >= cum[seg + 1]) seg++;
      w.seg = seg;
      const a = seg * 2;
      const len = cum[seg + 1] - cum[seg];
      const t = len > 0 ? (d - cum[seg]) / len : 0;
      const x0 = pts[a], z0 = pts[a + 1], x1 = pts[a + 2], z1 = pts[a + 3];
      w.x = x0 + (x1 - x0) * t;
      w.z = z0 + (z1 - z0) * t;
      w.y = this.terrain.heightAt(w.x, w.z);
      const targetYaw = Math.atan2(x1 - x0, z1 - z0);
      let dy = targetYaw - w.yaw;
      if (dy > Math.PI) dy -= Math.PI * 2; else if (dy < -Math.PI) dy += Math.PI * 2;
      w.yaw += dy * Math.min(1, step * 9);
      w.phase += w.speed * step * WALK_PHASE_PER_METRE;
      if (w.phase > Math.PI * 2) w.phase -= Math.PI * 2;
    }
    this.writeMatrices();
  }

  dispose(): void {
    if (this.disposed) return;
    this.disposed = true;
    this.enabled = false;
    this.count = 0;
    this.walkers = [];
    this.root.removeFromParent();
    this.scene.remove(this.root);
    this.bodyMesh.count = 0; this.armMesh.count = 0; this.legMesh.count = 0;
    this.bodyMesh.dispose(); this.armMesh.dispose(); this.legMesh.dispose();
    for (const g of this.geometries) g.dispose();
    this.material.dispose();
    this.currentTiles.clear();
    this.scratchTiles.clear();
    this.candidateCache.clear();
    this.stats.people = 0;
    this.stats.drawCalls = 0;
  }

  private rebuild(): void {
    const centerTiles: LoadedTile[] = [];
    for (const t of this.currentTiles.values()) {
      if (tileCenterDistance(t.tx, t.tz) <= CENTER_RADIUS) centerTiles.push(t);
    }
    centerTiles.sort((a, b) =>
      tileCenterDistance(a.tx, a.tz) - tileCenterDistance(b.tx, b.tz) ||
      (a.key < b.key ? -1 : a.key > b.key ? 1 : 0));

    const lists: Candidate[][] = [];
    for (const t of centerTiles) {
      let cached = this.candidateCache.get(t.key);
      if (!cached || cached.tile !== t) {
        cached = { tile: t, list: this.candidatesFor(t) };
        this.candidateCache.set(t.key, cached);
      }
      lists.push(cached.list);
    }

    // Round-robin over tiles (nearest first) so every central tile gets a share.
    const selected: Candidate[] = [];
    let round = 0;
    let added = true;
    while (added && selected.length < MAX_PEDESTRIANS && round < PER_TILE_LIMIT) {
      added = false;
      for (let ti = 0; ti < centerTiles.length && selected.length < MAX_PEDESTRIANS; ti++) {
        const arr = lists[ti];
        if (round < arr.length) { selected.push(arr[round]); added = true; }
      }
      round++;
    }

    const walkers: Walker[] = [];
    const pathCaches = new Map<LoadedTile, Map<number, PathRec>>();
    for (const c of selected) {
      let cache = pathCaches.get(c.tile);
      if (!cache) { cache = new Map(); pathCaches.set(c.tile, cache); }
      let rec = cache.get(c.road);
      if (rec === undefined) {
        const built = buildPath(c.tile, c.road);
        if (!built) continue;
        rec = built; cache.set(c.road, rec);
      }
      if (walkers.length >= MAX_PEDESTRIANS) break;
      walkers.push(this.makeWalker(rec, c));
    }

    this.walkers = walkers;
    this.count = walkers.length;
    this.bodyMesh.count = this.count;
    this.armMesh.count = this.count * 2;
    this.legMesh.count = this.count * 2;
    if (this.count > 0) {
      this.writeInstanceColors();
      this.writeMatrices();
    }
    this.root.visible = this.enabled && this.count > 0;
    this.stats.people = this.count;
    this.stats.drawCalls = this.root.visible ? 3 : 0;
  }

  /** Deterministic candidates on pedestrian (8), footway (9) and path (11) ways. */
  private candidatesFor(tile: LoadedTile): Candidate[] {
    const out: Candidate[] = [];
    const roads = tile.data.roads;
    if (!roads) return out;
    for (let i = 0; i < roads.length; i++) {
      const r = roads[i];
      const c = r.c | 0;
      if (c !== 8 && c !== 9 && c !== 11) continue;
      const p = r.p;
      if (!p || p.length < 2) continue;
      let total = 0;
      for (let j = 1; j < p.length; j++) {
        const dx = p[j][0] - p[j - 1][0], dz = p[j][1] - p[j - 1][1];
        if (Number.isFinite(dx) && Number.isFinite(dz)) total += Math.hypot(dx, dz);
      }
      if (total < MIN_PATH_LENGTH) continue;
      const count = 1 + (total >= 160 ? 2 : total >= 60 ? 1 : 0);
      for (let k = 0; k < count; k++) {
        const seed = i * 4 + k;
        const hOrder = hash32(tile.tx, tile.tz, seed, 7);
        const hStart = hash32(tile.tx, tile.tz, seed, 17);
        const hSpeed = hash32(tile.tx, tile.tz, seed, 29);
        const hScale = hash32(tile.tx, tile.tz, seed, 43);
        const hPhase = hash32(tile.tx, tile.tz, seed, 59);
        const hTint = hash32(tile.tx, tile.tz, seed, 71);
        out.push({
          tile, road: i,
          start: frac(hStart) * total,
          speed: 1.05 + frac(hSpeed) * 0.5,
          scale: 0.9 + frac(hScale) * 0.16,
          phase: frac(hPhase) * Math.PI * 2,
          order: hOrder,
          tint: frac(hTint),
        });
      }
    }
    out.sort((a, b) => a.order - b.order);
    return out;
  }

  private makeWalker(path: PathRec, c: Candidate): Walker {
    const w: Walker = {
      path, dist: c.start, seg: 0, speed: c.speed, scale: c.scale,
      phase: c.phase, tint: c.tint, x: 0, y: 0, z: 0, yaw: 0,
    };
    const { pts, cum, n } = path;
    let seg = 0;
    while (seg < n - 2 && w.dist >= cum[seg + 1]) seg++;
    w.seg = seg;
    const a = seg * 2;
    const len = cum[seg + 1] - cum[seg];
    const t = len > 0 ? (w.dist - cum[seg]) / len : 0;
    w.x = pts[a] + (pts[a + 2] - pts[a]) * t;
    w.z = pts[a + 1] + (pts[a + 3] - pts[a + 1]) * t;
    w.y = this.terrain.heightAt(w.x, w.z);
    w.yaw = Math.atan2(pts[a + 2] - pts[a], pts[a + 3] - pts[a + 1]);
    return w;
  }

  private writeInstanceColors(): void {
    const color = this.scratchColor;
    for (let i = 0; i < this.count; i++) {
      const tint = this.walkers[i].tint;
      const mode = Math.floor(tint * 3) % 3;
      const bright = 0.86 + ((tint * 9973) % 1) * 0.24;
      const r = mode === 0 ? 1.04 : mode === 1 ? 0.94 : 1.0;
      const g = mode === 0 ? 0.98 : mode === 1 ? 0.98 : 1.0;
      const b = mode === 0 ? 0.9 : mode === 1 ? 1.05 : 1.0;
      color.setRGB(bright * r, bright * g, bright * b);
      this.bodyMesh.setColorAt(i, color);
      this.armMesh.setColorAt(i * 2, color);
      this.armMesh.setColorAt(i * 2 + 1, color);
      this.legMesh.setColorAt(i * 2, color);
      this.legMesh.setColorAt(i * 2 + 1, color);
    }
    if (this.bodyMesh.instanceColor) this.bodyMesh.instanceColor.needsUpdate = true;
    if (this.armMesh.instanceColor) this.armMesh.instanceColor.needsUpdate = true;
    if (this.legMesh.instanceColor) this.legMesh.instanceColor.needsUpdate = true;
  }

  private writeMatrices(): void {
    const dummy = this.dummy;
    for (let i = 0; i < this.count; i++) {
      const w = this.walkers[i];
      const s = w.scale;
      const sw = Math.sin(w.phase);
      const legAngle = LEG_SWING * sw;
      // Lower the hips as the legs spread so both feet stay planted.
      const rootY = w.y + FOOT_LIFT - HIP_HEIGHT * (1 - Math.cos(legAngle)) * s;
      const cosYaw = Math.cos(w.yaw), sinYaw = Math.sin(w.yaw);

      dummy.position.set(w.x, rootY, w.z);
      dummy.rotation.set(0, w.yaw, 0);
      dummy.scale.setScalar(s);
      dummy.updateMatrix();
      this.bodyMesh.setMatrixAt(i, dummy.matrix);

      for (let side = 0; side < 2; side++) {
        const lx = (side === 0 ? -LEG_X : LEG_X) * s;
        dummy.position.set(w.x + lx * cosYaw, rootY + HIP_HEIGHT * s, w.z - lx * sinYaw);
        dummy.rotation.set(side === 0 ? legAngle : -legAngle, w.yaw, 0);
        dummy.updateMatrix();
        this.legMesh.setMatrixAt(i * 2 + side, dummy.matrix);
      }

      for (let side = 0; side < 2; side++) {
        const lx = (side === 0 ? -ARM_X : ARM_X) * s;
        dummy.position.set(w.x + lx * cosYaw, rootY + SHOULDER_HEIGHT * s, w.z - lx * sinYaw);
        dummy.rotation.set(side === 0 ? -ARM_SWING * sw : ARM_SWING * sw, w.yaw, 0);
        dummy.updateMatrix();
        this.armMesh.setMatrixAt(i * 2 + side, dummy.matrix);
      }
    }
    this.bodyMesh.instanceMatrix.needsUpdate = true;
    this.armMesh.instanceMatrix.needsUpdate = true;
    this.legMesh.instanceMatrix.needsUpdate = true;
  }
}
