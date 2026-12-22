import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { TILE_SIZE } from '../config';
import type { LoadedTile } from './streaming';
import type { TerrainSampler } from './terrain';
import type { Vec2 } from '../types';
import { buildRedSquareCrowd, type IdlePose } from './redSquareCrowd';

/**
 * PedestrianSystem — visual-only walkers and standing visitors.
 *
 * Two deterministic populations share one set of instanced meshes:
 *  - street walkers on central OSM pedestrian/footway/path ways (capped at 120);
 *  - a Red Square crowd of strolling tourists and idle visitors (photo stops,
 *    queues, groups) placed on the real OSM square polygon and kept out of
 *    real OSM building footprints (see redSquareCrowd.ts).
 *
 * The whole system is drawn with 7 InstancedMeshes (torso, head, hair, arms,
 * hands, legs, backpacks). No collision or gameplay state is registered.
 */

export const MAX_PEDESTRIANS = 480;
const MAX_STREET_PEDESTRIANS = 120;
const CENTER_RADIUS = 2500;
const PER_TILE_LIMIT = 24;
const MIN_PATH_LENGTH = 24;
const FOOT_LIFT = 0.079;
const HIP_HEIGHT = 0.86;
const LEG_SWING = 0.45;
const ARM_SWING = 0.27;
const WALK_PHASE_PER_METRE = 4.2;
const MAX_DT = 0.1;
const ARM_X = 0.225;
const LEG_X = 0.088;
const SHOULDER_HEIGHT = 1.40;
const NEAR_VIEWER_HIDE_RADIUS = 5.0;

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

interface Person {
  mode: 'street' | 'walk' | 'idle';
  path: PathRec | null;
  dist: number;
  seg: number;
  speed: number;
  scale: number;
  phase: number;
  idlePhase: number;
  pose: IdlePose;
  seed: number;
  hasPack: boolean;
  baseYaw: number;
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

function frac(h: number): number { return (h >>> 0) / 4294967296; }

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

// ---------------------------------------------------------------------------
// Character geometry: summer visitors. Clothes meshes are baked white so the
// per-instance colour supplies the item colour; head/hand/hair receive their
// own per-instance palettes (skin, skin, hair).
// ---------------------------------------------------------------------------

function buildTorsoGeometry(): THREE.BufferGeometry {
  const torso = new THREE.CylinderGeometry(0.18, 0.15, 0.56, 16, 2);
  torso.scale(1, 1, 0.64); torso.translate(0, 1.17, 0);
  colorize(torso, new THREE.Color(1, 1, 1));
  // Rounded shoulders: removes the flat cylinder top read at near-camera range.
  const shoulders = new THREE.SphereGeometry(0.185, 14, 8);
  shoulders.scale(1.06, 0.52, 0.64); shoulders.translate(0, 1.435, 0);
  colorize(shoulders, new THREE.Color(1, 1, 1));
  // Collar/chest transition curve above the waist.
  const chest = new THREE.SphereGeometry(0.16, 12, 7);
  chest.scale(1.02, 0.72, 0.68); chest.translate(0, 1.25, 0.012);
  colorize(chest, new THREE.Color(1, 1, 1));
  const hem = new THREE.CylinderGeometry(0.152, 0.172, 0.15, 16, 1);
  hem.scale(1, 1, 0.68); hem.translate(0, 0.86, 0);
  colorize(hem, new THREE.Color(1, 1, 1));
  return mergeParts([torso, shoulders, chest, hem]);
}

function buildHeadGeometry(): THREE.BufferGeometry {
  const head = new THREE.SphereGeometry(0.104, 16, 12);
  head.scale(0.92, 1.1, 0.98); head.translate(0, 1.62, 0);
  colorize(head, new THREE.Color(1, 1, 1));
  // Subtle jaw/chin volume for a more human profile than a plain ball.
  const jaw = new THREE.SphereGeometry(0.072, 12, 8);
  jaw.scale(0.96, 0.86, 0.92); jaw.translate(0, 1.565, 0.022);
  colorize(jaw, new THREE.Color(1, 1, 1));
  const neck = new THREE.CylinderGeometry(0.046, 0.058, 0.13, 12, 1);
  neck.translate(0, 1.485, 0);
  colorize(neck, new THREE.Color(1, 1, 1));
  const nose = new THREE.ConeGeometry(0.015, 0.044, 8, 1);
  nose.rotateX(Math.PI / 2); nose.translate(0, 1.615, 0.106);
  colorize(nose, new THREE.Color(1, 1, 1));
  const earL = new THREE.SphereGeometry(0.022, 7, 5); earL.scale(0.55, 1, 0.75); earL.translate(-0.098, 1.62, 0.005);
  const earR = earL.clone(); earR.translate(0.196, 0, 0);
  colorize(earL, new THREE.Color(1, 1, 1)); colorize(earR, new THREE.Color(1, 1, 1));
  return mergeParts([head, jaw, neck, nose, earL, earR]);
}

function buildHairGeometry(): THREE.BufferGeometry {
  const cap = new THREE.SphereGeometry(0.115, 16, 7, 0, Math.PI * 2, 0, Math.PI * 0.56);
  cap.scale(0.95, 1.07, 1.0); cap.translate(0, 1.625, -0.005);
  colorize(cap, new THREE.Color(1, 1, 1));
  const back = new THREE.SphereGeometry(0.105, 14, 7);
  back.scale(0.87, 0.82, 0.62); back.translate(0, 1.575, -0.052);
  colorize(back, new THREE.Color(1, 1, 1));
  return mergeParts([cap, back]);
}

function buildArmGeometry(): THREE.BufferGeometry {
  // Rounded capsule arm with a shoulder cap; reads as a sleeve, not a pipe.
  const sleeve = new THREE.CapsuleGeometry(0.047, 0.4, 4, 10);
  sleeve.translate(0, -0.255, 0);
  colorize(sleeve, new THREE.Color(1, 1, 1));
  const shoulder = new THREE.SphereGeometry(0.062, 12, 7);
  shoulder.translate(0, -0.012, 0);
  colorize(shoulder, new THREE.Color(1, 1, 1));
  return mergeParts([sleeve, shoulder]);
}

function buildHandGeometry(): THREE.BufferGeometry {
  const hand = new THREE.SphereGeometry(0.045, 10, 7);
  hand.scale(0.86, 1.18, 0.82); hand.translate(0, -0.535, 0);
  colorize(hand, new THREE.Color(1, 1, 1));
  return hand;
}

function buildLegGeometry(): THREE.BufferGeometry {
  const trouser = new THREE.CylinderGeometry(0.073, 0.055, 0.78, 14, 2);
  trouser.translate(0, -0.39, 0);
  colorize(trouser, new THREE.Color(1, 1, 1));
  const shoe = new THREE.CapsuleGeometry(0.047, 0.12, 4, 9);
  shoe.rotateX(Math.PI / 2); shoe.translate(0, -0.82, 0.045);
  colorize(shoe, new THREE.Color(0.16, 0.15, 0.14));
  return mergeParts([trouser, shoe]);
}

function buildPackGeometry(): THREE.BufferGeometry {
  const body = new THREE.BoxGeometry(0.27, 0.36, 0.14);
  body.translate(0, 1.2, -0.155);
  colorize(body, new THREE.Color(1, 1, 1));
  const pocket = new THREE.BoxGeometry(0.2, 0.16, 0.055);
  pocket.translate(0, 1.12, -0.245);
  colorize(pocket, new THREE.Color(0.86, 0.86, 0.86));
  const top = new THREE.CylinderGeometry(0.028, 0.028, 0.14, 5, 1);
  top.rotateZ(Math.PI / 2); top.translate(0, 1.405, -0.15);
  colorize(top, new THREE.Color(0.8, 0.8, 0.8));
  return mergeParts([body, pocket, top]);
}

const TOP_HEX = [
  '#ecebe5', '#d9cfbc', '#8fb0c7', '#4f6d8a', '#a23b34', '#6f3040', '#4b6c4c',
  '#77764f', '#d8b85f', '#c78b98', '#2a2b2f', '#7f8388', '#c67c3f', '#3f8b8d',
  '#9a8bb4', '#6d4c38', '#f2f0ea', '#b94c4c', '#2f5570', '#3d3f45',
];
const PANTS_HEX = [
  '#2f3c52', '#25272b', '#5a5e64', '#b9aa90', '#3f5c7a', '#dcd7cb',
  '#7e7455', '#28344d', '#3c4c5e', '#4b4238', '#1e2228', '#8b8377',
];
const SKIN_HEX = ['#f2c9a6', '#e4b28d', '#cc966f', '#b07c58', '#8a5d42', '#6b4632', '#f6d6ba'];
const HAIR_HEX = ['#2a201b', '#3b2b20', '#5a3e2a', '#8a6a45', '#c2a26a', '#77756f', '#d8d2c4', '#1a1614', '#6a2f1f'];
const PACK_HEX = ['#26282c', '#2c3e57', '#7b2e2c', '#56633f', '#8b7a5d', '#2f6f70', '#3c3c46', '#b24a3e'];

function palette(hexes: string[]): THREE.Color[] { return hexes.map(h => new THREE.Color(h)); }
const TOP_COLORS = palette(TOP_HEX);
const PANTS_COLORS = palette(PANTS_HEX);
const SKIN_COLORS = palette(SKIN_HEX);
const HAIR_COLORS = palette(HAIR_HEX);
const PACK_COLORS = palette(PACK_HEX);

function hashSeed(seed: number, salt: number): number {
  return hash32(seed | 0, salt, seed >>> 16, salt * 31);
}

// ---------------------------------------------------------------------------
// Paths.
// ---------------------------------------------------------------------------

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
  return finishPath(raw, n);
}

function buildWorldPath(points: Vec2[]): PathRec | null {
  const raw = new Float32Array(points.length * 2);
  let n = 0; let lastX = 0, lastZ = 0;
  for (const q of points) {
    const lx = q[0], lz = q[1];
    if (!Number.isFinite(lx) || !Number.isFinite(lz)) continue;
    if (n > 0) {
      const dx = lx - lastX, dz = lz - lastZ;
      if (dx * dx + dz * dz < 0.0001) continue;
    }
    raw[n * 2] = lx; raw[n * 2 + 1] = lz;
    lastX = lx; lastZ = lz; n++;
  }
  return finishPath(raw, n);
}

function finishPath(raw: Float32Array, n: number): PathRec | null {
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

function locateOnPath(p: Person): void {
  const path = p.path!;
  let d = p.dist % path.total; if (d < 0) d += path.total;
  p.dist = d;
  const pts = path.pts, cum = path.cum, n = path.n;
  let seg = p.seg;
  if (seg > n - 2 || d < cum[seg]) seg = 0;
  while (seg < n - 2 && d >= cum[seg + 1]) seg++;
  p.seg = seg;
  const a = seg * 2;
  const len = cum[seg + 1] - cum[seg];
  const t = len > 0 ? (d - cum[seg]) / len : 0;
  const x0 = pts[a], z0 = pts[a + 1], x1 = pts[a + 2], z1 = pts[a + 3];
  p.x = x0 + (x1 - x0) * t;
  p.z = z0 + (z1 - z0) * t;
  p.yaw = Math.atan2(x1 - x0, z1 - z0);
}

export class PedestrianSystem {
  readonly root = new THREE.Group();
  private readonly scene: THREE.Scene;
  private readonly terrain: TerrainSampler;
  private readonly material: THREE.MeshLambertMaterial;
  private readonly geometries: THREE.BufferGeometry[] = [];
  private readonly torsoMesh: THREE.InstancedMesh;
  private readonly headMesh: THREE.InstancedMesh;
  private readonly hairMesh: THREE.InstancedMesh;
  private readonly armMesh: THREE.InstancedMesh;
  private readonly handMesh: THREE.InstancedMesh;
  private readonly legMesh: THREE.InstancedMesh;
  private readonly packMesh: THREE.InstancedMesh;
  private readonly meshes: THREE.InstancedMesh[] = [];
  private readonly dummy = new THREE.Object3D();
  private readonly scratchColor = new THREE.Color();
  private currentTiles = new Map<string, LoadedTile>();
  private scratchTiles = new Map<string, LoadedTile>();
  private readonly candidateCache = new Map<string, { tile: LoadedTile; list: Candidate[] }>();
  private people: Person[] = [];
  private count = 0;
  private squareCount = 0;
  private enabled = true;
  private disposed = false;
  private viewerX = 0;
  private viewerZ = 0;
  private viewerSet = false;
  private readonly stats = { people: 0, squarePeople: 0, drawCalls: 0 };

  constructor(scene: THREE.Scene, terrain: TerrainSampler) {
    this.scene = scene;
    this.terrain = terrain;
    this.root.name = 'BIKE_MOSCOW_PEDESTRIANS';
    this.root.visible = false;
    this.dummy.rotation.order = 'YXZ';

    const torsoGeo = buildTorsoGeometry();
    const headGeo = buildHeadGeometry();
    const hairGeo = buildHairGeometry();
    const armGeo = buildArmGeometry();
    const handGeo = buildHandGeometry();
    const legGeo = buildLegGeometry();
    const packGeo = buildPackGeometry();
    this.geometries.push(torsoGeo, headGeo, hairGeo, armGeo, handGeo, legGeo, packGeo);
    this.material = new THREE.MeshLambertMaterial({ vertexColors: true });

    const mk = (geo: THREE.BufferGeometry, cap: number, name: string): THREE.InstancedMesh => {
      const m = new THREE.InstancedMesh(geo, this.material, cap);
      m.name = name;
      m.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
      m.frustumCulled = false;
      m.castShadow = false;
      m.receiveShadow = false;
      m.count = 0;
      this.root.add(m);
      return m;
    };
    this.torsoMesh = mk(torsoGeo, MAX_PEDESTRIANS, 'pedestrians_torso');
    this.headMesh = mk(headGeo, MAX_PEDESTRIANS, 'pedestrians_head');
    this.hairMesh = mk(hairGeo, MAX_PEDESTRIANS, 'pedestrians_hair');
    this.armMesh = mk(armGeo, MAX_PEDESTRIANS * 2, 'pedestrians_arms');
    this.handMesh = mk(handGeo, MAX_PEDESTRIANS * 2, 'pedestrians_hands');
    this.legMesh = mk(legGeo, MAX_PEDESTRIANS * 2, 'pedestrians_legs');
    this.packMesh = mk(packGeo, MAX_PEDESTRIANS, 'pedestrians_backpacks');
    this.meshes.push(this.torsoMesh, this.headMesh, this.hairMesh, this.armMesh, this.handMesh, this.legMesh, this.packMesh);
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
    this.stats.drawCalls = visible ? this.meshes.length : 0;
  }

  /** Camera/player position; people within a small radius are hidden so the view is never blocked. */
  setViewer(x: number, z: number): void {
    if (!Number.isFinite(x) || !Number.isFinite(z)) return;
    this.viewerX = x; this.viewerZ = z; this.viewerSet = true;
  }

  getStats(): { people: number; squarePeople: number; drawCalls: number } {
    return this.stats;
  }

  update(dt: number): void {
    if (this.disposed || !this.enabled || this.count === 0) return;
    if (!Number.isFinite(dt) || dt <= 0) return;
    const step = Math.min(dt, MAX_DT);
    const people = this.people;
    for (let i = 0; i < this.count; i++) {
      const p = people[i];
      if (p.mode === 'idle') {
        // Subtle life: slow weight shift and small turn while standing/posing.
        p.idlePhase += step * (0.55 + frac(hashSeed(p.seed, 9)) * 0.45);
        p.yaw = p.baseYaw + Math.sin(p.idlePhase * 0.6) * 0.13;
        continue;
      }
      const path = p.path!;
      let d = p.dist + p.speed * step;
      if (d >= path.total) d %= path.total;
      p.dist = d;
      const pts = path.pts, cum = path.cum, n = path.n;
      let seg = p.seg;
      if (seg > n - 2 || d < cum[seg]) seg = 0;
      while (seg < n - 2 && d >= cum[seg + 1]) seg++;
      p.seg = seg;
      const a = seg * 2;
      const len = cum[seg + 1] - cum[seg];
      const t = len > 0 ? (d - cum[seg]) / len : 0;
      const x0 = pts[a], z0 = pts[a + 1], x1 = pts[a + 2], z1 = pts[a + 3];
      p.x = x0 + (x1 - x0) * t;
      p.z = z0 + (z1 - z0) * t;
      p.y = this.terrain.heightAt(p.x, p.z);
      const targetYaw = Math.atan2(x1 - x0, z1 - z0);
      let dy = targetYaw - p.yaw;
      if (dy > Math.PI) dy -= Math.PI * 2; else if (dy < -Math.PI) dy += Math.PI * 2;
      p.yaw += dy * Math.min(1, step * 9);
      p.phase += p.speed * step * WALK_PHASE_PER_METRE;
      if (p.phase > Math.PI * 2) p.phase -= Math.PI * 2;
    }
    this.writeMatrices();
  }

  dispose(): void {
    if (this.disposed) return;
    this.disposed = true;
    this.enabled = false;
    this.count = 0;
    this.squareCount = 0;
    this.people = [];
    this.root.removeFromParent();
    this.scene.remove(this.root);
    for (const m of this.meshes) { m.count = 0; m.dispose(); }
    for (const g of this.geometries) g.dispose();
    this.material.dispose();
    this.currentTiles.clear();
    this.scratchTiles.clear();
    this.candidateCache.clear();
    this.stats.people = 0; this.stats.squarePeople = 0; this.stats.drawCalls = 0;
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
    while (added && selected.length < MAX_STREET_PEDESTRIANS && round < PER_TILE_LIMIT) {
      added = false;
      for (let ti = 0; ti < centerTiles.length && selected.length < MAX_STREET_PEDESTRIANS; ti++) {
        const arr = lists[ti];
        if (round < arr.length) { selected.push(arr[round]); added = true; }
      }
      round++;
    }

    const people: Person[] = [];
    const pathCaches = new Map<LoadedTile, Map<number, PathRec>>();
    for (const c of selected) {
      if (people.length >= MAX_STREET_PEDESTRIANS) break;
      let cache = pathCaches.get(c.tile);
      if (!cache) { cache = new Map(); pathCaches.set(c.tile, cache); }
      let rec = cache.get(c.road);
      if (rec === undefined) {
        const built = buildPath(c.tile, c.road);
        if (!built) continue;
        rec = built; cache.set(c.road, rec);
      }
      const person: Person = {
        mode: 'street', path: rec, dist: c.start, seg: 0, speed: c.speed, scale: c.scale,
        phase: c.phase, idlePhase: 0, pose: 'stand',
        seed: Math.floor(c.tint * 0xffffffff) >>> 0,
        hasPack: (hash32(c.tile.tx, c.tile.tz, c.road + 17, 5) & 3) === 0,
        baseYaw: 0, x: 0, y: 0, z: 0, yaw: 0,
      };
      locateOnPath(person);
      person.y = this.terrain.heightAt(person.x, person.z);
      people.push(person);
    }

    // Red Square crowd: only when the tile containing the square is loaded.
    this.squareCount = 0;
    const tile00 = this.currentTiles.get('0_0') || [...this.currentTiles.values()].find(t => t.tx === 0 && t.tz === 0);
    if (tile00) {
      const plan = buildRedSquareCrowd(tile00.data);
      for (const w of plan.walkers) {
        if (people.length >= MAX_PEDESTRIANS) break;
        let pts = w.pts;
        let start = w.start;
        if (w.dir === -1) {
          pts = pts.slice().reverse();
        }
        const rec = buildWorldPath(pts);
        if (!rec) continue;
        if (w.dir === -1) start = rec.total - start;
        start = ((start % rec.total) + rec.total) % rec.total;
        const person: Person = {
          mode: 'walk', path: rec, dist: start, seg: 0, speed: w.speed, scale: w.scale,
          phase: frac(w.seed) * Math.PI * 2, idlePhase: 0, pose: 'stand',
          seed: w.seed, hasPack: w.hasPack, baseYaw: 0, x: 0, y: 0, z: 0, yaw: 0,
        };
        locateOnPath(person);
        person.y = this.terrain.heightAt(person.x, person.z);
        people.push(person); this.squareCount++;
      }
      for (const idle of plan.idles) {
        if (people.length >= MAX_PEDESTRIANS) break;
        const y = this.terrain.heightAt(idle.x, idle.z);
        people.push({
          mode: 'idle', path: null, dist: 0, seg: 0, speed: 0, scale: idle.scale,
          phase: 0, idlePhase: frac(hashSeed(idle.seed, 3)) * Math.PI * 2, pose: idle.pose,
          seed: idle.seed, hasPack: idle.hasPack, baseYaw: idle.yaw,
          x: idle.x, y, z: idle.z, yaw: idle.yaw,
        });
        this.squareCount++;
      }
    }

    this.people = people;
    this.count = people.length;
    const n = this.count;
    for (const m of this.meshes) m.count = 0;
    this.torsoMesh.count = n; this.headMesh.count = n; this.hairMesh.count = n; this.packMesh.count = n;
    this.armMesh.count = n * 2; this.handMesh.count = n * 2; this.legMesh.count = n * 2;
    if (n > 0) {
      this.writeInstanceColors();
      this.writeMatrices();
    }
    this.root.visible = this.enabled && n > 0;
    this.stats.people = n;
    this.stats.squarePeople = this.squareCount;
    this.stats.drawCalls = this.root.visible ? this.meshes.length : 0;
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

  private writeInstanceColors(): void {
    const color = this.scratchColor;
    const n = this.count;
    for (let i = 0; i < n; i++) {
      const p = this.people[i];
      const seed = p.seed;
      const top = TOP_COLORS[hashSeed(seed, 1) % TOP_COLORS.length];
      const pants = PANTS_COLORS[hashSeed(seed, 2) % PANTS_COLORS.length];
      const skin = SKIN_COLORS[hashSeed(seed, 3) % SKIN_COLORS.length];
      const hair = HAIR_COLORS[hashSeed(seed, 4) % HAIR_COLORS.length];

      color.copy(top);
      this.torsoMesh.setColorAt(i, color);
      this.armMesh.setColorAt(i * 2, color);
      this.armMesh.setColorAt(i * 2 + 1, color);
      color.copy(skin);
      this.headMesh.setColorAt(i, color);
      this.handMesh.setColorAt(i * 2, color);
      this.handMesh.setColorAt(i * 2 + 1, color);
      color.copy(hair);
      this.hairMesh.setColorAt(i, color);
      color.copy(pants);
      this.legMesh.setColorAt(i * 2, color);
      this.legMesh.setColorAt(i * 2 + 1, color);
      color.copy(PACK_COLORS[hashSeed(seed, 5) % PACK_COLORS.length]);
      this.packMesh.setColorAt(i, color);
    }
    for (const m of this.meshes) if (m.instanceColor) m.instanceColor.needsUpdate = true;
  }

  private writeMatrices(): void {
    const dummy = this.dummy;
    const hideSq = NEAR_VIEWER_HIDE_RADIUS * NEAR_VIEWER_HIDE_RADIUS;
    for (let i = 0; i < this.count; i++) {
      const p = this.people[i];
      if (this.viewerSet) {
        const vx = p.x - this.viewerX, vz = p.z - this.viewerZ;
        if (vx * vx + vz * vz < hideSq) {
          // Collapse this person's instances to zero scale (near-camera occlusion guard).
          dummy.position.set(p.x, p.y, p.z);
          dummy.rotation.set(0, 0, 0);
          dummy.scale.setScalar(0);
          dummy.updateMatrix();
          this.torsoMesh.setMatrixAt(i, dummy.matrix);
          this.headMesh.setMatrixAt(i, dummy.matrix);
          this.hairMesh.setMatrixAt(i, dummy.matrix);
          this.packMesh.setMatrixAt(i, dummy.matrix);
          for (let side = 0; side < 2; side++) {
            this.legMesh.setMatrixAt(i * 2 + side, dummy.matrix);
            this.armMesh.setMatrixAt(i * 2 + side, dummy.matrix);
            this.handMesh.setMatrixAt(i * 2 + side, dummy.matrix);
          }
          continue;
        }
      }
      const s = p.scale;
      const walking = p.mode !== 'idle';
      const sw = Math.sin(p.phase);
      const legAngle = walking ? LEG_SWING * sw : 0;
      // Lower the hips as the legs spread so both feet stay planted.
      const rootY = p.y + FOOT_LIFT - HIP_HEIGHT * (1 - Math.cos(legAngle)) * s;
      const cosYaw = Math.cos(p.yaw), sinYaw = Math.sin(p.yaw);

      dummy.position.set(p.x, rootY, p.z);
      dummy.rotation.set(0, p.yaw, 0);
      dummy.scale.setScalar(s);
      dummy.updateMatrix();
      this.torsoMesh.setMatrixAt(i, dummy.matrix);
      this.headMesh.setMatrixAt(i, dummy.matrix);
      this.hairMesh.setMatrixAt(i, dummy.matrix);
      if (p.hasPack) {
        this.packMesh.setMatrixAt(i, dummy.matrix);
      } else {
        dummy.scale.setScalar(0);
        dummy.updateMatrix();
        this.packMesh.setMatrixAt(i, dummy.matrix);
        dummy.scale.setScalar(s);
      }

      // Arm poses: paths swing naturally; idles stand, talk, check a phone or
      // hold a camera/phone up at eye level for a photo.
      let armLX: number, armRX: number, armLZ: number, armRZ: number;
      if (walking) {
        armLX = -ARM_SWING * sw; armRX = ARM_SWING * sw;
        armLZ = -0.07; armRZ = 0.07;
      } else if (p.pose === 'photo') {
        // Hold a phone/camera up at eye level with both hands instead of the old
        // raised-V cheer: arms forward and slightly inward, with a subtle steadiness bob.
        const bob = Math.sin(p.idlePhase * 1.8) * 0.03;
        armLX = -1.68 + bob; armRX = -1.96 - bob;
        armLZ = 0.42; armRZ = -0.42;
      } else if (p.pose === 'phone') {
        armLX = 0.03 * Math.sin(p.idlePhase * 0.7);
        armRX = -1.16 + Math.sin(p.idlePhase * 1.1) * 0.05;
        armLZ = -0.07; armRZ = -0.06;
      } else if (p.pose === 'talk') {
        armLX = 0.04 * Math.sin(p.idlePhase * 0.7);
        armRX = -0.42 + Math.sin(p.idlePhase * 1.9) * 0.17;
        armLZ = -0.07; armRZ = 0.10;
      } else {
        const sway = Math.sin(p.idlePhase * 0.8);
        armLX = 0.035 * sway; armRX = -0.035 * sway;
        armLZ = -0.07; armRZ = 0.07;
      }

      for (let side = 0; side < 2; side++) {
        const lx = (side === 0 ? -LEG_X : LEG_X) * s;
        dummy.position.set(p.x + lx * cosYaw, rootY + HIP_HEIGHT * s, p.z - lx * sinYaw);
        dummy.rotation.set(side === 0 ? legAngle : -legAngle, p.yaw, 0);
        dummy.scale.setScalar(s);
        dummy.updateMatrix();
        this.legMesh.setMatrixAt(i * 2 + side, dummy.matrix);
      }

      for (let side = 0; side < 2; side++) {
        const lx = (side === 0 ? -ARM_X : ARM_X) * s;
        dummy.position.set(p.x + lx * cosYaw, rootY + SHOULDER_HEIGHT * s, p.z - lx * sinYaw);
        dummy.rotation.set(side === 0 ? armLX : armRX, p.yaw, side === 0 ? armLZ : armRZ);
        dummy.scale.setScalar(s);
        dummy.updateMatrix();
        this.armMesh.setMatrixAt(i * 2 + side, dummy.matrix);
        this.handMesh.setMatrixAt(i * 2 + side, dummy.matrix);
      }
    }
    for (const m of this.meshes) m.instanceMatrix.needsUpdate = true;
  }
}
