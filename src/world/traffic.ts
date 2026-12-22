/**
 * BIKE MOSCOW — ambient, visual-only vehicle traffic.
 *
 * Every loaded road contributes deterministic candidate 'slots' (hash of tile tx/tz +
 * road index + slot). Candidates are ranked by class (0-4 arterials first) and a stable
 * hash, then the best `maxCars` become a deterministic fleet of four GPU-instanced vehicle
 * types (sedan, crossover, hatchback, van) with rounded bevelled profiles, detailed glass,
 * 16-segment wheels, lights, mirrors and trims. Cars loop along lane-offset polylines at
 * 7-14 m/s, follow the terrain's height, bounce over the road surface lift and never touch
 * the collision world (they are purely decorative).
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
  0x2c4f7e, 0x2f6f66, 0xd8ae36, 0x6b6f4c, 0x66546f, 0xe6c235,
  0xf1efe8, 0x8f2f2b, 0x27384a, 0xa9b0b4, 0x4b5b4c, 0x6b3f2c,
];
const NUM_VEHICLE_TYPES = 4;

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
  type: number;
  scaleX: number;
  scaleZ: number;
  initialS: number;
}

interface TrafficCar {
  candidate: TrafficCandidate;
  s: number;
  type: number;
  typeIndex: number;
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

// ---------------------------------------------------------------- vehicle geometry
// Four original, rounded low-poly vehicle silhouettes. Each is merged into one geometry
// in the same vertex-colour convention (white = paint tinted by the instance colour;
// dark colours = glass/tyres/trim; fixed hues = lights/plates/hubcaps).

interface VehicleSpec {
  name: string;
  width: number;
  length: number;
  height: number;
  wheelBase: number;
  wheelRadius: number;
  wheelWidth: number;
  mirrorY: number;
  mirrorZ: number;
  /** Side silhouette [z, y] in metres; +Z is the front of the car. */
  profile: Array<[number, number]>;
  /** Dark glazing inset on each side [z, y]. */
  sideGlass: Array<[number, number]>;
  /** Front windscreen line [[zLow, yLow], [zHigh, yHigh]] and rear screen. */
  windshield: [[number, number], [number, number]];
  backlight: [[number, number], [number, number]];
  roofAntenna?: [number, number];
  roofRack?: [number, number];
}

const VEHICLE_SPECS: VehicleSpec[] = [
  {
    name: 'sedan', width: 1.78, length: 4.5, height: 1.45, wheelBase: 2.68, wheelRadius: 0.32, wheelWidth: 0.22,
    mirrorY: 1.03, mirrorZ: 0.62,
    profile: [
      [2.18, 0.28], [2.25, 0.5], [2.21, 0.72], [1.86, 0.82], [1.16, 0.9], [0.84, 0.94],
      [0.43, 1.42], [-0.78, 1.44], [-1.17, 1.0], [-1.95, 0.95], [-2.2, 0.79], [-2.25, 0.5], [-2.17, 0.28],
    ],
    sideGlass: [[0.72, 0.99], [0.39, 1.37], [-0.72, 1.39], [-1.06, 1.04]],
    windshield: [[0.84, 0.95], [0.45, 1.4]],
    backlight: [[-1.15, 1.02], [-0.79, 1.41]],
    roofAntenna: [-0.62, 1.45],
  },
  {
    name: 'crossover', width: 1.87, length: 4.65, height: 1.69, wheelBase: 2.76, wheelRadius: 0.35, wheelWidth: 0.24,
    mirrorY: 1.16, mirrorZ: 0.64,
    profile: [
      [2.25, 0.32], [2.34, 0.58], [2.31, 0.86], [1.96, 0.99], [1.16, 1.07], [0.87, 1.11],
      [0.46, 1.63], [-1.0, 1.65], [-1.46, 1.15], [-2.16, 1.05], [-2.32, 0.83], [-2.34, 0.5], [-2.24, 0.32],
    ],
    sideGlass: [[0.74, 1.14], [0.43, 1.57], [-0.94, 1.59], [-1.3, 1.18]],
    windshield: [[0.87, 1.12], [0.48, 1.6]],
    backlight: [[-1.44, 1.17], [-1.01, 1.61]],
    roofRack: [-0.35, 1.68],
  },
  {
    name: 'hatchback', width: 1.74, length: 4.05, height: 1.5, wheelBase: 2.54, wheelRadius: 0.32, wheelWidth: 0.21,
    mirrorY: 1.04, mirrorZ: 0.5,
    profile: [
      [1.95, 0.28], [2.04, 0.54], [2.0, 0.78], [1.66, 0.89], [1.06, 0.96], [0.74, 1.0],
      [0.31, 1.47], [-1.24, 1.48], [-1.72, 1.03], [-1.94, 0.95], [-2.04, 0.77], [-2.04, 0.48], [-1.94, 0.28],
    ],
    sideGlass: [[0.63, 1.04], [0.29, 1.42], [-1.16, 1.42], [-1.57, 1.06]],
    windshield: [[0.75, 1.01], [0.33, 1.45]],
    backlight: [[-1.71, 1.05], [-1.24, 1.45]],
    roofAntenna: [-0.85, 1.49],
  },
  {
    name: 'van', width: 2.02, length: 5.2, height: 2.3, wheelBase: 3.1, wheelRadius: 0.37, wheelWidth: 0.26,
    mirrorY: 1.38, mirrorZ: 1.32,
    profile: [
      [2.45, 0.32], [2.6, 0.62], [2.56, 0.96], [2.21, 1.16], [1.76, 1.26], [1.47, 2.08],
      [1.18, 2.24], [-2.43, 2.24], [-2.6, 2.04], [-2.6, 0.56], [-2.44, 0.32],
    ],
    sideGlass: [[1.6, 1.35], [1.38, 2.0], [0.5, 2.0], [0.5, 1.35]],
    windshield: [[1.77, 1.27], [1.5, 2.04]],
    backlight: [[-2.55, 1.42], [-2.43, 2.02]],
  },
];

/** Map a [z, y] side profile to the X/Y plane and extrude along the car's width (X). */
function extrudeSideProfile(profile: Array<[number, number]>, depth: number, bevel: number): THREE.BufferGeometry {
  const shape = new THREE.Shape();
  profile.forEach(([z, y], i) => {
    const x = -z; // rotateY(+90°) maps z' = -x = carZ and x' = extrudeZ = carX
    if (i === 0) shape.moveTo(x, y); else shape.lineTo(x, y);
  });
  shape.closePath();
  const bevelEnabled = bevel > 0;
  const g = new THREE.ExtrudeGeometry(shape, {
    depth,
    steps: 1,
    bevelEnabled,
    bevelThickness: bevel,
    bevelSize: bevel * 0.82,
    bevelSegments: bevelEnabled ? 2 : 0,
    curveSegments: 6,
  });
  g.rotateY(Math.PI / 2);
  g.computeBoundingBox();
  const bb = g.boundingBox!;
  g.translate(-(bb.min.x + bb.max.x) / 2, 0, 0);
  return g;
}

/** Thin dark glazing panel on the windscreen/backlight slope. */
function slopeGlassBox(width: number, p0: [number, number], p1: [number, number]): THREE.BufferGeometry {
  const dz = p1[0] - p0[0], dy = p1[1] - p0[1];
  const len = Math.hypot(dz, dy);
  const g = new THREE.BoxGeometry(width, 0.03, Math.max(0.1, len));
  // Rotate local +Z onto the slope direction (dz, dy).
  g.rotateX(Math.atan2(-dy, dz));
  // Offset slightly outward along the slope normal (away from the body).
  let nz = -dy, ny = dz;
  const nl = Math.hypot(nz, ny) || 1; nz /= nl; ny /= nl;
  if (ny < 0) { ny = -ny; nz = -nz; }
  // The bevelled body shell sits ~5-6 cm outside the nominal profile; keep glazing outside it.
  g.translate(0, (p0[1] + p1[1]) / 2 + ny * 0.09, (p0[0] + p1[0]) / 2 + nz * 0.09);
  return g;
}

/** Build one detailed vehicle type: bevelled body, side/windscreen glazing, wheels, lights, trim. */
function buildVehicleGeometry(spec: VehicleSpec): THREE.BufferGeometry {
  const parts: THREE.BufferGeometry[] = [];
  const body = extrudeSideProfile(spec.profile, spec.width - 0.14, 0.07);
  body.computeBoundingBox();
  const halfW = (body.boundingBox!.max.x - body.boundingBox!.min.x) / 2;
  addPart(parts, body, 1, 1, 1);

  const zFront = spec.length / 2;
  const zRear = -spec.length / 2;

  // Side windows: one thin dark extrusion on each flank, slightly proud of the body.
  if (spec.sideGlass.length >= 3) {
    const glass = extrudeSideProfile(spec.sideGlass, 0.035, 0.006);
    const gR = glass.clone().translate(halfW + 0.02, 0.012, 0);
    const gL = glass.clone().translate(-halfW - 0.02, 0.012, 0);
    glass.dispose();
    addPart(parts, gR, 0.14, 0.19, 0.25);
    addPart(parts, gL, 0.14, 0.19, 0.25);
  }
  // Windscreen and rear screen.
  const glassW = Math.min(spec.width - 0.26, halfW * 1.7);
  addPart(parts, slopeGlassBox(glassW, spec.windshield[0], spec.windshield[1]), 0.15, 0.2, 0.26);
  addPart(parts, slopeGlassBox(glassW, spec.backlight[0], spec.backlight[1]), 0.15, 0.2, 0.26);

  // Front / rear bumpers and grille.
  const bumperW = halfW * 2 * 0.94;
  addPart(parts, new THREE.BoxGeometry(bumperW, 0.18, 0.15).translate(0, 0.43, zFront - 0.04), 0.08, 0.085, 0.09);
  addPart(parts, new THREE.BoxGeometry(bumperW, 0.18, 0.15).translate(0, 0.43, zRear + 0.04), 0.08, 0.085, 0.09);
  addPart(parts, new THREE.BoxGeometry(halfW * 0.86, 0.15, 0.05).translate(0, 0.63, zFront + 0.01), 0.04, 0.045, 0.05);
  // Lower grille air intake.
  addPart(parts, new THREE.BoxGeometry(halfW * 1.25, 0.11, 0.05).translate(0, 0.35, zFront + 0.01), 0.045, 0.05, 0.055);

  // Headlights, tail lights, number plates.
  for (const sx of [-1, 1]) {
    addPart(parts, new THREE.BoxGeometry(0.34, 0.13, 0.07).translate(sx * halfW * 0.62, 0.75, zFront + 0.02), 1, 0.9, 0.68);
    addPart(parts, new THREE.BoxGeometry(0.32, 0.13, 0.055).translate(sx * halfW * 0.62, 0.82, zRear - 0.015), 0.72, 0.07, 0.06);
    // Small round fog lights.
    const fog = new THREE.SphereGeometry(0.055, 8, 5);
    fog.scale(1, 1, 0.35); fog.translate(sx * halfW * 0.72, 0.36, zFront + 0.06);
    addPart(parts, fog, 1, 0.93, 0.78);
  }
  addPart(parts, new THREE.BoxGeometry(0.44, 0.11, 0.025).translate(0, 0.55, zFront + 0.03), 0.86, 0.86, 0.82);
  addPart(parts, new THREE.BoxGeometry(0.44, 0.11, 0.025).translate(0, 0.58, zRear - 0.03), 0.86, 0.86, 0.82);

  // Door mirrors (painted) and chrome door handles.
  for (const sx of [-1, 1]) {
    addPart(parts, new THREE.BoxGeometry(0.16, 0.1, 0.17).translate(sx * (halfW + 0.065), spec.mirrorY, spec.mirrorZ), 1, 1, 1);
    addPart(parts, new THREE.BoxGeometry(0.035, 0.035, 0.14).translate(sx * (halfW + 0.012), spec.mirrorY - 0.17, spec.mirrorZ - 0.42), 0.55, 0.57, 0.6);
    addPart(parts, new THREE.BoxGeometry(0.035, 0.035, 0.14).translate(sx * (halfW + 0.012), spec.mirrorY - 0.17, spec.mirrorZ + 0.55), 0.55, 0.57, 0.6);
  }

  // Wheels: 16-sided tyres + 12-sided hubcaps.
  const wheelX = halfW - spec.wheelWidth * 0.35;
  for (let i = 0; i < 4; i++) {
    const sx = i % 2 === 0 ? -1 : 1;
    const z = i < 2 ? spec.wheelBase / 2 : -spec.wheelBase / 2;
    const tyre = new THREE.CylinderGeometry(spec.wheelRadius, spec.wheelRadius, spec.wheelWidth, 16, 1);
    tyre.rotateZ(Math.PI / 2).translate(sx * wheelX, spec.wheelRadius + 0.015, z);
    addPart(parts, tyre, 0.032, 0.032, 0.036);
    const hub = new THREE.CylinderGeometry(spec.wheelRadius * 0.56, spec.wheelRadius * 0.56, 0.025, 12, 1);
    hub.rotateZ(Math.PI / 2).translate(sx * (wheelX + spec.wheelWidth / 2 + 0.018), spec.wheelRadius + 0.015, z);
    addPart(parts, hub, 0.62, 0.64, 0.67);
    // dark wheel-arch eyebrow
    const arch = new THREE.TorusGeometry(spec.wheelRadius + 0.075, 0.035, 5, 12, Math.PI);
    arch.rotateY(Math.PI / 2).rotateX(Math.PI / 2);
    // orient torus arc over the wheel in the Z/Y plane, just proud of the body flank
    arch.rotateX(-Math.PI / 2);
    arch.translate(sx * (halfW + 0.01), spec.wheelRadius + 0.02, z);
    addPart(parts, arch, 0.06, 0.065, 0.07);
  }

  // Roof antenna.
  if (spec.roofAntenna) {
    const [az, ay] = spec.roofAntenna;
    const ant = new THREE.CylinderGeometry(0.012, 0.02, 0.42, 6).translate(0, ay + 0.2, az);
    addPart(parts, ant, 0.08, 0.08, 0.09);
  }
  // Roof rails for the crossover/SUV.
  if (spec.roofRack) {
    const [rz, ry] = spec.roofRack;
    for (const sx of [-1, 1]) {
      addPart(parts, new THREE.BoxGeometry(0.05, 0.05, 1.7).translate(sx * halfW * 0.72, ry + 0.05, rz), 0.1, 0.11, 0.12);
      for (const dz of [-0.65, 0.65]) {
        addPart(parts, new THREE.BoxGeometry(0.05, 0.08, 0.06).translate(sx * halfW * 0.72, ry + 0.01, rz + dz), 0.1, 0.11, 0.12);
      }
    }
  }

  const merged = mergeGeometries(parts, false);
  for (let i = 0; i < parts.length; i++) parts[i].dispose();
  if (!merged) throw new Error('TrafficSystem: vehicle geometry merge failed');
  merged.computeBoundingSphere();
  merged.computeBoundingBox();
  return merged;
}

export class TrafficSystem {
  /** One instanced mesh per vehicle type (sedan, crossover, hatchback, van). */
  readonly meshes: THREE.InstancedMesh[] = [];
  private readonly terrain: TerrainSampler;
  private readonly maxCars: number;
  private readonly material: THREE.MeshLambertMaterial;
  private readonly geometries: THREE.BufferGeometry[];
  private readonly palette: THREE.Color[];
  private readonly typeCounts: number[] = new Array(NUM_VEHICLE_TYPES).fill(0);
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
    this.material = new THREE.MeshLambertMaterial({ vertexColors: true });
    this.palette = PAINT_HEX.map((hex) => new THREE.Color(hex));
    this.geometries = VEHICLE_SPECS.map((spec) => buildVehicleGeometry(spec));
    for (let t = 0; t < VEHICLE_SPECS.length; t++) {
      const mesh = new THREE.InstancedMesh(this.geometries[t], this.material, Math.max(1, this.maxCars));
      mesh.name = 'traffic_cars_' + VEHICLE_SPECS[t].name;
      mesh.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
      mesh.count = 0;
      mesh.visible = false;
      // Cars move every frame inside a bounding sphere that would go stale; <=90 instances/type is cheap.
      mesh.frustumCulled = false;
      mesh.castShadow = false;
      mesh.receiveShadow = true;
      scene.add(mesh);
      this.meshes.push(mesh);
    }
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

    this.typeCounts.fill(0);
    for (const mesh of this.meshes) { mesh.count = 0; mesh.visible = false; }
    const nextCars: TrafficCar[] = new Array(count);
    for (let i = 0; i < count; i++) {
      const candidate = pool[i];
      const prior = oldS.get(candidate.id);
      const s = prior !== undefined && prior >= 0 && prior < candidate.route.length ? prior : candidate.initialS;
      const type = Math.max(0, Math.min(this.meshes.length - 1, candidate.type | 0));
      const typeIndex = this.typeCounts[type]++;
      const car: TrafficCar = { candidate, s, type, typeIndex };
      nextCars[i] = car;
      this.meshes[type].setColorAt(typeIndex, this.palette[candidate.color]);
      this.writePose(car);
    }
    this.cars = nextCars;
    let activeTypes = 0;
    for (let t = 0; t < this.meshes.length; t++) {
      const mesh = this.meshes[t];
      const cnt = this.typeCounts[t];
      mesh.count = cnt;
      mesh.visible = this.enabled && cnt > 0;
      if (cnt > 0) activeTypes++;
      mesh.instanceMatrix.needsUpdate = true;
      if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true;
    }
    this.stats.cars = count;
    this.stats.drawCalls = this.enabled ? activeTypes : 0;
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
      this.writePose(car);
    }
    for (let t = 0; t < this.meshes.length; t++) {
      if (this.typeCounts[t] > 0) this.meshes[t].instanceMatrix.needsUpdate = true;
    }
  }

  setEnabled(on: boolean): void {
    this.enabled = !!on;
    let activeTypes = 0;
    for (let t = 0; t < this.meshes.length; t++) {
      const visible = this.enabled && !this.disposed && this.typeCounts[t] > 0;
      this.meshes[t].visible = visible;
      if (visible) activeTypes++;
    }
    this.stats.drawCalls = activeTypes;
  }

  getStats(): { cars: number; drawCalls: number } {
    return this.stats;
  }

  dispose(): void {
    if (this.disposed) return;
    this.disposed = true;
    for (const mesh of this.meshes) {
      mesh.visible = false;
      mesh.count = 0;
      mesh.removeFromParent();
      mesh.dispose();
    }
    for (const geo of this.geometries) geo.dispose();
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
        let color = hash3(seed, slot, 5) % PAINT_HEX.length;
        const typeRoll = hash3(seed, slot, 8) * UNIT32;
        const type = typeRoll < 0.5 ? 0 : typeRoll < 0.76 ? 1 : typeRoll < 0.92 ? 2 : 3;
        // Vans favour white/silver/grey/blue livery.
        if (type === 3 && ![0, 1, 2, 6, 11, 12, 15].includes(color)) color = [0, 1, 2, 12][hash3(seed, slot, 5) % 4];
        const scaleZ = 0.9 + hash3(seed, slot, 6) * UNIT32 * 0.22;
        const scaleX = width < 5.2 ? 0.86 : 1;
        const jitter = hash3(seed, slot, 7) * UNIT32;
        let initialS = ((slot + 0.5 + (jitter - 0.5) * 0.5) / slotCount) * length;
        if (initialS < 0) initialS = 0;
        if (initialS >= length) initialS = length * 0.5;
        out.push({
          id: tile.key + ':' + ri + ':' + slot,
          priority, slot, slotCount, route, dir, lane, speed, color, type, scaleX, scaleZ, initialS,
        });
      }
    }
    return out;
  }

  /** Write one car's world transform into its vehicle-type instanced matrix buffer (no allocations). */
  private writePose(car: TrafficCar): void {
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
    this.meshes[car.type].setMatrixAt(car.typeIndex, this._matrix);
  }
}
