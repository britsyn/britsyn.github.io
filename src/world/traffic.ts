/**
 * BIKE MOSCOW — ambient, visual-only vehicle traffic.
 *
 * Every loaded road contributes deterministic candidate 'slots' (hash of tile tx/tz +
 * road index + slot). Candidates are ranked by class (0-4 arterials first) and a stable
 * hash, then the best `maxCars` become one GPU-instanced low-poly car mesh. Cars loop
 * along lane-offset polylines at 7-14 m/s, follow the terrain's height, bounce over the
 * road surface lift and never touch the collision world (they are purely decorative).
 *
 * update() writes instance matrices in place: no allocations on the per-frame path.
 */

import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { TILE_SIZE } from '../config';
import type { TerrainSampler } from './terrain';
import type { LoadedTile } from './streaming';

// ROAD_LIFT in tileGeometry.ts is 0.065; cars are lifted a hair above that ribbon.
const ROAD_SURFACE_LIFT = 0.065;
const CAR_CLEARANCE = 0.02;
const MIN_ROAD_WIDTH = 4.2;
const MIN_ROAD_LENGTH = 24;
const SLOT_SPACING = 90;
const MAX_SLOTS_PER_MAJOR = 5;
const MAX_SLOTS_PER_MINOR = 2;
const DEFAULT_MAX_CARS = 90;
const HARD_MAX_CARS = 400;
const SPEED_MIN = 7;
const SPEED_MAX = 14;
const UNIT32 = 1 / 4294967296;

// Muted Moscow street paint. Deterministic per candidate; multiplied by vertex colour.
const PAINT_HEX: readonly number[] = [
  0xe9eae6, 0xc3c8cb, 0x7d858b, 0x3f464c, 0x1f2427, 0xb23a32,
  0x2c4f7e, 0x2f6f66, 0xd8ae36, 0x6b6f4c, 0x66546f,
];

function mix32(h: number): number {
  h = h >>> 0;
  h ^= h >>> 16; h = Math.imul(h, 0x7feb352d);
  h ^= h >>> 15; h = Math.imul(h, 0x846ca68b);
  h ^= h >>> 16;
  return h >>> 0;
}

/** Stable 32-bit hash of three integers (tile tx, tile tz, road index / salt). */
function hash3(a: number, b: number, c: number): number {
  return mix32((Math.imul(a | 0, 0x9e3779b1) ^ Math.imul(b | 0, 0x85ebca6b) ^ Math.imul(c | 0, 0xc2b2ae35)) | 0);
}

interface CarRoute {
  xs: Float32Array;
  zs: Float32Array;
  ys: Float32Array;
  cum: Float64Array;
  length: number;
}

interface TrafficCandidate {
  id: string;
  priority: number;
  slot: number;
  slotCount: number;
  route: CarRoute;
  dir: 1 | -1;
  lane: number;
  speed: number;
  color: number;
  scaleX: number;
  scaleZ: number;
  initialS: number;
}

interface TrafficCar {
  candidate: TrafficCandidate;
  s: number;
}

interface TileCandidateCache {
  tile: LoadedTile;
  candidates: TrafficCandidate[];
}

function compareCandidates(a: TrafficCandidate, b: TrafficCandidate): number {
  if (a.priority !== b.priority) return a.priority - b.priority;
  return a.id < b.id ? -1 : a.id > b.id ? 1 : 0;
}

function paintGeometry(g: THREE.BufferGeometry, r: number, green: number, b: number): void {
  const count = g.getAttribute('position').count;
  const colors = new Float32Array(count * 3);
  for (let i = 0; i < count; i++) { colors[i * 3] = r; colors[i * 3 + 1] = green; colors[i * 3 + 2] = b; }
  g.setAttribute('color', new THREE.BufferAttribute(colors, 3));
}

function addPart(list: THREE.BufferGeometry[], source: THREE.BufferGeometry, r: number, green: number, b: number): void {
  const geo = source.index ? source.toNonIndexed() : source;
  if (!geo.getAttribute('normal')) geo.computeVertexNormals();
  if (geo.getAttribute('uv')) geo.deleteAttribute('uv');
  paintGeometry(geo, r, green, b);
  list.push(geo);
  if (geo !== source) source.dispose();
}

/** Tapered glass cabin (flat-shaded trapezoid prism) whose top matches the roof box. */
function makeCabinGeometry(): THREE.BufferGeometry {
  const bw = 1.5, tw = 1.28;
  const bx = bw / 2, tx = tw / 2;
  const yb = 0.86, yt = 1.43;
  const zb0 = -1.25, zb1 = 0.98, zt0 = -1.02, zt1 = 0.42;
  const pos = new Float32Array([
    -bx, yb, zb0,   bx, yb, zb0,   bx, yb, zb1,  -bx, yb, zb1,
    -tx, yt, zt0,   tx, yt, zt0,   tx, yt, zt1,  -tx, yt, zt1,
  ]);
  const idx = [
    0, 1, 2,  0, 2, 3,   // bottom (-Y)
    4, 6, 5,  4, 7, 6,   // top (+Y)
    1, 0, 4,  1, 4, 5,   // rear  (-Z)
    2, 1, 5,  2, 5, 6,   // right (+X)
    3, 2, 6,  3, 6, 7,   // front (+Z)
    0, 3, 7,  0, 7, 4,   // left  (-X)
  ];
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  g.setIndex(idx);
  const flat = g.toNonIndexed();
  g.dispose();
  flat.computeVertexNormals();
  return flat;
}

/** One merged low-poly car: body, hood, trunk, tapered glass cabin, roof, wheels and lights. */
function buildCarGeometry(): THREE.BufferGeometry {
  const parts: THREE.BufferGeometry[] = [];
  // Body, painted by the per-instance colour (white vertex colour = full paint).
  addPart(parts, new THREE.BoxGeometry(1.66, 0.5, 3.95).translate(0, 0.62, 0), 1, 1, 1);
  addPart(parts, new THREE.BoxGeometry(1.58, 0.1, 1.3).translate(0, 0.92, 1.2), 1, 1, 1);
  addPart(parts, new THREE.BoxGeometry(1.58, 0.08, 0.78).translate(0, 0.91, -1.52), 1, 1, 1);
  addPart(parts, makeCabinGeometry(), 0.2, 0.26, 0.32);
  addPart(parts, new THREE.BoxGeometry(1.28, 0.06, 1.42).translate(0, 1.46, -0.3), 1, 1, 1);
  // Bumpers.
  addPart(parts, new THREE.BoxGeometry(1.68, 0.14, 0.18).translate(0, 0.42, 1.93), 0.09, 0.095, 0.1);
  addPart(parts, new THREE.BoxGeometry(1.68, 0.14, 0.18).translate(0, 0.42, -1.93), 0.09, 0.095, 0.1);
  // Wheels: low-segment cylinders rotated onto the X axis.
  for (let i = 0; i < 4; i++) {
    const x = i % 2 === 0 ? -0.74 : 0.74;
    const z = i < 2 ? 1.26 : -1.26;
    addPart(parts, new THREE.CylinderGeometry(0.32, 0.32, 0.22, 8).rotateZ(Math.PI / 2).translate(x, 0.33, z), 0.035, 0.035, 0.04);
  }
  // Headlights (front, +Z) and tail lights (rear, -Z).
  addPart(parts, new THREE.BoxGeometry(0.36, 0.14, 0.06).translate(-0.52, 0.74, 1.97), 1, 0.86, 0.6);
  addPart(parts, new THREE.BoxGeometry(0.36, 0.14, 0.06).translate(0.52, 0.74, 1.97), 1, 0.86, 0.6);
  addPart(parts, new THREE.BoxGeometry(0.34, 0.12, 0.05).translate(-0.54, 0.76, -1.98), 0.7, 0.08, 0.06);
  addPart(parts, new THREE.BoxGeometry(0.34, 0.12, 0.05).translate(0.54, 0.76, -1.98), 0.7, 0.08, 0.06);
  const merged = mergeGeometries(parts, false);
  for (let i = 0; i < parts.length; i++) parts[i].dispose();
  if (!merged) throw new Error('TrafficSystem: car geometry merge failed');
  merged.computeBoundingSphere();
  merged.computeBoundingBox();
  return merged;
}

export class TrafficSystem {
  /** The single instanced draw call for all cars (added to the scene by the constructor). */
  readonly mesh: THREE.InstancedMesh;
  private readonly terrain: TerrainSampler;
  private readonly maxCars: number;
  private readonly material: THREE.MeshLambertMaterial;
  private readonly geometry: THREE.BufferGeometry;
  private readonly palette: THREE.Color[];
  private readonly tileCache = new Map<string, TileCandidateCache>();
  private readonly previousS = new Map<string, number>();
  private readonly stats = { cars: 0, drawCalls: 0 };
  private cars: TrafficCar[] = [];
  private lastTiles: LoadedTile[] = [];
  private enabled = true;
  private disposed = false;
  // Reused scratch objects: update() allocates nothing.
  private readonly _matrix = new THREE.Matrix4();
  private readonly _quat = new THREE.Quaternion();
  private readonly _euler = new THREE.Euler();
  private readonly _pos = new THREE.Vector3();
  private readonly _scale = new THREE.Vector3();

  constructor(scene: THREE.Scene, terrain: TerrainSampler, opts?: { maxCars?: number }) {
    this.terrain = terrain;
    let requested = opts?.maxCars ?? DEFAULT_MAX_CARS;
    if (!Number.isFinite(requested)) requested = DEFAULT_MAX_CARS;
    this.maxCars = Math.max(0, Math.min(HARD_MAX_CARS, Math.floor(requested)));
    this.geometry = buildCarGeometry();
    this.material = new THREE.MeshLambertMaterial({ vertexColors: true });
    this.palette = PAINT_HEX.map((hex) => new THREE.Color(hex));
    this.mesh = new THREE.InstancedMesh(this.geometry, this.material, Math.max(1, this.maxCars));
    this.mesh.name = 'traffic_cars';
    this.mesh.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
    this.mesh.count = 0;
    this.mesh.visible = false;
    // Cars move every frame inside a bounding sphere that would go stale; 90 instances is cheap anyway.
    this.mesh.frustumCulled = false;
    this.mesh.castShadow = false;
    this.mesh.receiveShadow = true;
    scene.add(this.mesh);
  }

  /** Replace the active tile set. Cheap and allocation-free when the tile list is unchanged. */
  syncTiles(tiles: Iterable<LoadedTile>): void {
    if (this.disposed) return;
    const next: LoadedTile[] = [];
    for (const tile of tiles) if (tile && tile.data) next.push(tile);

    const previous = this.lastTiles;
    if (next.length === previous.length) {
      let unchanged = true;
      for (let i = 0; i < next.length; i++) if (next[i] !== previous[i]) { unchanged = false; break; }
      if (unchanged) return;
    }
    // Ignore accidental duplicate keys (e.g. concatenated tile iterables).
    const present = new Set<string>();
    const unique: LoadedTile[] = [];
    for (let i = 0; i < next.length; i++) {
      if (present.has(next[i].key)) continue;
      present.add(next[i].key);
      unique.push(next[i]);
    }
    this.lastTiles = unique;
    for (const key of Array.from(this.tileCache.keys())) {
      if (!present.has(key)) this.tileCache.delete(key);
    }

    const pool: TrafficCandidate[] = [];
    for (let i = 0; i < unique.length; i++) {
      const tile = unique[i];
      let cached = this.tileCache.get(tile.key);
      if (!cached || cached.tile !== tile) {
        cached = { tile, candidates: this.buildCandidates(tile) };
        this.tileCache.set(tile.key, cached);
      }
      for (let j = 0; j < cached.candidates.length; j++) pool.push(cached.candidates[j]);
    }
    pool.sort(compareCandidates);

    const count = Math.min(pool.length, this.maxCars);
    const oldS = this.previousS;
    oldS.clear();
    for (let i = 0; i < this.cars.length; i++) oldS.set(this.cars[i].candidate.id, this.cars[i].s);

    const nextCars: TrafficCar[] = new Array(count);
    for (let i = 0; i < count; i++) {
      const candidate = pool[i];
      const prior = oldS.get(candidate.id);
      const s = prior !== undefined && prior >= 0 && prior < candidate.route.length ? prior : candidate.initialS;
      const car: TrafficCar = { candidate, s };
      nextCars[i] = car;
      this.mesh.setColorAt(i, this.palette[candidate.color]);
      this.writePose(i, car);
    }
    this.cars = nextCars;
    this.mesh.count = count;
    this.mesh.instanceMatrix.needsUpdate = true;
    if (this.mesh.instanceColor) this.mesh.instanceColor.needsUpdate = true;
    this.mesh.visible = this.enabled && count > 0;
    this.stats.cars = count;
    this.stats.drawCalls = this.mesh.visible ? 1 : 0;
  }

  /** Advance cars by dt seconds. Modulo keeps wraps correct for any positive dt. */
  update(dt: number): void {
    if (this.disposed || !this.enabled || this.cars.length === 0) return;
    if (!(dt > 0) || !Number.isFinite(dt)) return;
    const cars = this.cars;
    for (let i = 0; i < cars.length; i++) {
      const car = cars[i];
      const candidate = car.candidate;
      const length = candidate.route.length;
      let s = (car.s + candidate.dir * candidate.speed * dt) % length;
      if (s < 0) s += length;
      car.s = s;
      this.writePose(i, car);
    }
    this.mesh.instanceMatrix.needsUpdate = true;
  }

  setEnabled(on: boolean): void {
    this.enabled = !!on;
    const visible = this.enabled && !this.disposed && this.cars.length > 0;
    this.mesh.visible = visible;
    this.stats.drawCalls = visible ? 1 : 0;
  }

  getStats(): { cars: number; drawCalls: number } {
    return this.stats;
  }

  dispose(): void {
    if (this.disposed) return;
    this.disposed = true;
    this.mesh.visible = false;
    this.mesh.count = 0;
    this.mesh.removeFromParent();
    this.mesh.dispose();
    this.geometry.dispose();
    this.material.dispose();
    this.cars = [];
    this.lastTiles = [];
    this.tileCache.clear();
    this.previousS.clear();
    this.stats.cars = 0;
    this.stats.drawCalls = 0;
  }

  /** Build deterministic candidate slots for every drivable, non-bridge road in one tile. */
  private buildCandidates(tile: LoadedTile): TrafficCandidate[] {
    const out: TrafficCandidate[] = [];
    const roads = tile.data && Array.isArray(tile.data.roads) ? tile.data.roads : [];
    const ox = tile.tx * TILE_SIZE;
    const oz = tile.tz * TILE_SIZE;
    for (let ri = 0; ri < roads.length; ri++) {
      const road = roads[ri];
      if (!road || !road.p || road.p.length < 2) continue; // guard: degenerate polyline
      if (road.b) continue; // bridge-only edges can sit above the terrain/edge seam
      if (!Number.isFinite(road.c) || !Number.isFinite(road.w)) continue;
      const cls = Math.floor(road.c);
      if (cls < 0 || cls > 7) continue; // pedestrians, cycleways, footways, etc. are not for cars
      const width = road.w;
      if (width < MIN_ROAD_WIDTH) continue;

      const n = road.p.length;
      const xs: number[] = [];
      const zs: number[] = [];
      for (let k = 0; k < n; k++) {
        const q = road.p[k];
        if (!q || !Number.isFinite(q[0]) || !Number.isFinite(q[1])) continue;
        const x = ox + q[0];
        const z = oz + q[1];
        if (xs.length > 0) {
          const ddx = x - xs[xs.length - 1];
          const ddz = z - zs[zs.length - 1];
          if (ddx * ddx + ddz * ddz < 0.0025) continue;
        }
        xs.push(x); zs.push(z);
      }
      if (xs.length < 2) continue;
      const cum = new Float64Array(xs.length);
      let length = 0;
      for (let k = 1; k < xs.length; k++) {
        length += Math.hypot(xs[k] - xs[k - 1], zs[k] - zs[k - 1]);
        cum[k] = length;
      }
      if (!(length >= MIN_ROAD_LENGTH)) continue;

      const wxs = Float32Array.from(xs);
      const wzs = Float32Array.from(zs);
      const wys = new Float32Array(xs.length);
      for (let k = 0; k < xs.length; k++) wys[k] = this.terrain.heightAt(wxs[k], wzs[k]) + ROAD_SURFACE_LIFT + CAR_CLEARANCE;
      const route: CarRoute = { xs: wxs, zs: wzs, ys: wys, cum, length };

      let slotCount = 1 + Math.floor(length / SLOT_SPACING);
      slotCount = Math.min(slotCount, cls <= 4 ? MAX_SLOTS_PER_MAJOR : MAX_SLOTS_PER_MINOR);
      const seed = hash3(tile.tx, tile.tz, ri);
      const lanesPerDir = Math.max(1, Math.min(3, Math.floor(width / 6.4)));
      for (let slot = 0; slot < slotCount; slot++) {
        const u = hash3(seed, slot, 1) * UNIT32;
        // Class 0-4 candidates fill the low half of the priority range; other drivable
        // classes are only reached when arterials cannot fill the cap.
        const priority = cls <= 4 ? u * 0.65 : 0.25 + u;
        const dir: 1 | -1 = (hash3(seed, slot, 2) & 1) === 0 ? 1 : -1;
        const laneIndex = hash3(seed, slot, 3) % lanesPerDir;
        const lane = (laneIndex + 0.5) * (width * 0.5 / lanesPerDir);
        const speed = SPEED_MIN + hash3(seed, slot, 4) * UNIT32 * (SPEED_MAX - SPEED_MIN);
        const color = hash3(seed, slot, 5) % PAINT_HEX.length;
        const scaleZ = 0.9 + hash3(seed, slot, 6) * UNIT32 * 0.22;
        const scaleX = width < 5.2 ? 0.86 : 1;
        const jitter = hash3(seed, slot, 7) * UNIT32;
        let initialS = ((slot + 0.5 + (jitter - 0.5) * 0.5) / slotCount) * length;
        if (initialS < 0) initialS = 0;
        if (initialS >= length) initialS = length * 0.5;
        out.push({
          id: tile.key + ':' + ri + ':' + slot,
          priority, slot, slotCount, route, dir, lane, speed, color, scaleX, scaleZ, initialS,
        });
      }
    }
    return out;
  }

  /** Write one car's world transform into the instanced matrix buffer (no allocations). */
  private writePose(index: number, car: TrafficCar): void {
    const candidate = car.candidate;
    const route = candidate.route;
    const cum = route.cum;
    const s = car.s;
    let lo = 0;
    let hi = cum.length - 1;
    while (lo + 1 < hi) {
      const mid = (lo + hi) >> 1;
      if (cum[mid] <= s) lo = mid; else hi = mid;
    }
    const a = lo;
    const b = lo + 1;
    const dx = route.xs[b] - route.xs[a];
    const dz = route.zs[b] - route.zs[a];
    const segLen = cum[b] - cum[a];
    const t = segLen > 1e-6 ? (s - cum[a]) / segLen : 0;
    const dl = Math.hypot(dx, dz) || 1;
    const ux = dx / dl;
    const uz = dz / dl;
    const tx = ux * candidate.dir;
    const tz = uz * candidate.dir;
    // Right-hand lane: travel right normal is (-tz, tx) in x-east / z-south space.
    const x = route.xs[a] + dx * t - tz * candidate.lane;
    const z = route.zs[a] + dz * t + tx * candidate.lane;
    const y = route.ys[a] + (route.ys[b] - route.ys[a]) * t;
    const dy = (route.ys[b] - route.ys[a]) * candidate.dir;
    this._euler.set(-Math.atan2(dy, dl), Math.atan2(tx, tz), 0, 'YXZ');
    this._quat.setFromEuler(this._euler);
    this._pos.set(x, y, z);
    this._scale.set(candidate.scaleX, 1, candidate.scaleZ);
    this._matrix.compose(this._pos, this._quat, this._scale);
    this.mesh.setMatrixAt(index, this._matrix);
  }
}
