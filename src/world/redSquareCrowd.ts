import type { RawTile, Vec2 } from '../types';
import { START_PLACES } from '../data/landmarks';
import { latLonToWorld } from '../geo/coords';

/**
 * Deterministic Red Square crowd plan (visual-only).
 *
 * The walkable square boundary is the simplified outer ring of OSM relation
 * 1577673 (Red Square, ODbL) projected into the local tangent plane. Spawn
 * points and strolling routes are then checked against the real OSM building
 * footprints from tile 0_0 (GUM, Historical Museum, Lenin Mausoleum, Lobnoye
 * Mesto, Spasskaya Tower and Saint Basil's Cathedral), so nobody is placed
 * inside a wall.
 *
 * No THREE dependency: this module only produces plain world-space plans and
 * is unit-testable without a browser/DOM.
 */

/** Outer ring of OSM relation 1577673 projected to world x/z (metres), simplified at 2.5 m. */
export const RED_SQUARE_POLYGON: Vec2[] = [
  [375.17, 320.46], [369.20, 329.25], [341.17, 318.77], [327.19, 319.01], [315.05, 326.44],
  [343.66, 409.69], [301.25, 423.15], [275.92, 353.71], [270.34, 357.94], [262.26, 350.95],
  [267.93, 340.70], [241.99, 317.76], [254.63, 303.31], [246.73, 296.40], [249.61, 293.11],
  [205.90, 254.89], [211.32, 248.69], [154.95, 199.41], [148.88, 206.36], [89.33, 154.29],
  [86.39, 157.65], [78.28, 150.57], [75.08, 154.22], [70.88, 150.55], [68.11, 153.72],
  [39.26, 130.82], [52.72, 116.71], [60.64, 114.13], [107.60, 64.99], [187.39, 131.84],
  [303.20, 237.58], [310.73, 241.90], [318.47, 239.28], [316.31, 242.63], [322.28, 253.93],
];

/** Curated hero start position, derived from START_PLACES red-square (single source of truth). */
const RED_SQUARE_START_PLACE = START_PLACES.find(p => p.id === 'red-square')!;
export const RED_SQUARE_START: Vec2 = latLonToWorld(RED_SQUARE_START_PLACE.lat, RED_SQUARE_START_PLACE.lon);
/** Hero start heading (degrees, 0 = north / -Z): the default camera looks SE down the square. */
export const RED_SQUARE_START_HEADING_DEG = RED_SQUARE_START_PLACE.heading || 128;
const START_FORWARD: Vec2 = [Math.sin(RED_SQUARE_START_HEADING_DEG * Math.PI / 180), -Math.cos(RED_SQUARE_START_HEADING_DEG * Math.PI / 180)];
/** Nobody is placed or routed inside this radius around the spawn camera. */
export const RED_SQUARE_START_CLEARANCE = 10.5;
const START_CLEAR_RADIUS = RED_SQUARE_START_CLEARANCE;
const START_VIEW_LENGTH = 18;
const START_VIEW_HALF_WIDTH = 3.4;

/**
 * True when (x,z) lies in the empty bubble around the hero spawn or in the
 * forward view corridor in front of the default camera. Keeping both clear
 * prevents a close idle/photo-posing visitor from blocking the opening frame.
 */
export function inHeroStartClearance(x: number, z: number): boolean {
  const dx = x - RED_SQUARE_START[0], dz = z - RED_SQUARE_START[1];
  if (Math.hypot(dx, dz) < START_CLEAR_RADIUS) return true;
  const along = dx * START_FORWARD[0] + dz * START_FORWARD[1];
  if (along < 0 || along > START_VIEW_LENGTH) return false;
  const lateral = Math.abs(dx * START_FORWARD[1] - dz * START_FORWARD[0]);
  return lateral < START_VIEW_HALF_WIDTH + along * 0.06;
}

/**
 * Canonical Red Square ground viewpoints (lat, lon) used by the QA harness
 * (tools/qa/red-square-check.mjs) and key photo spots. Idle visitors are kept
 * out of a 5.5 m bubble around each camera position so no single oversized
 * low-poly figure dominates a teleport/QA frame; strolling walkers may still
 * cross these spots. The spawn viewpoint is covered by the wider
 * inHeroStartClearance() bubble.
 */
export const VIEWPOINT_CLEARANCE_RADIUS = 5.5;
const VIEWPOINT_COORDS: [number, number][] = [
  [55.75373, 37.62076], // hero (south end)
  [55.75310, 37.62180], // Saint Basil's forecourt
  [55.75400, 37.62030], // GUM arcade
  [55.75355, 37.62240], // Kremlin east wall / Spasskaya
  [55.75270, 37.62220], // north end / Historical Museum
  [55.75337, 37.62098], // Mausoleum / wall
];
const VIEWPOINT_CLEARANCE: Vec2[] = VIEWPOINT_COORDS.map(([lat, lon]) => latLonToWorld(lat, lon));

/** True when (x,z) lies within the idle-clearance bubble of a canonical viewpoint. */
export function inViewpointClearance(x: number, z: number): boolean {
  for (const v of VIEWPOINT_CLEARANCE) {
    const dx = x - v[0], dz = z - v[1];
    if (dx * dx + dz * dz < VIEWPOINT_CLEARANCE_RADIUS * VIEWPOINT_CLEARANCE_RADIUS) return true;
  }
  return false;
}

/** Position along a polyline at distance `d` metres from its first point. */
function pointAlong(pts: Vec2[], d: number): Vec2 {
  let left = Math.max(0, d);
  for (let i = 1; i < pts.length; i++) {
    const ax = pts[i - 1][0], az = pts[i - 1][1], bx = pts[i][0], bz = pts[i][1];
    const len = Math.hypot(bx - ax, bz - az);
    if (len < 1e-6) continue;
    if (left <= len) { const t = left / len; return [ax + (bx - ax) * t, az + (bz - az) * t]; }
    left -= len;
  }
  return pts[pts.length - 1];
}

export type IdlePose = 'stand' | 'photo' | 'phone' | 'talk';

export interface CrowdWalkerSpec {
  /** World-space route, at least two points. */
  pts: Vec2[];
  /** Start distance along the route in metres. */
  start: number;
  /** 1 = forward along `pts`, -1 = reversed. */
  dir: 1 | -1;
  speed: number;
  scale: number;
  /** Stable per-person seed used for clothing/skin/hair colours. */
  seed: number;
  hasPack: boolean;
}

export interface CrowdIdleSpec {
  x: number;
  z: number;
  yaw: number;
  pose: IdlePose;
  scale: number;
  seed: number;
  hasPack: boolean;
}

export interface SquareCrowdPlan {
  walkers: CrowdWalkerSpec[];
  idles: CrowdIdleSpec[];
}

interface Hotspot {
  name: string;
  cx: number;
  cz: number;
  radius: number;
  count: number;
  /** World point most visitors at this spot face (jittered). */
  lookX: number;
  lookZ: number;
  photoBias: number;
  seed: number;
}

const HOTSPOTS: Hotspot[] = [
  // Saint Basil's forecourt — the classic photo stop.
  { name: 'st-basil', cx: 305, cz: 310, radius: 30, count: 36, lookX: 362, lookZ: 368, photoBias: 0.34, seed: 1101 },
  // Lobnoye Mesto / Saint Basil approach.
  { name: 'lobnoye', cx: 285, cz: 265, radius: 25, count: 22, lookX: 326, lookZ: 286, photoBias: 0.22, seed: 1207 },
  // Lenin Mausoleum queue.
  { name: 'mausoleum', cx: 195, cz: 235, radius: 24, count: 18, lookX: 163, lookZ: 231, photoBias: 0.12, seed: 1301 },
  // GUM arcade, three points along the real facade.
  { name: 'gum-north', cx: 180, cz: 125, radius: 15, count: 8, lookX: 206, lookZ: 132, photoBias: 0.08, seed: 1409 },
  { name: 'gum-centre', cx: 220, cz: 160, radius: 15, count: 10, lookX: 248, lookZ: 170, photoBias: 0.08, seed: 1511 },
  { name: 'gum-south', cx: 260, cz: 195, radius: 15, count: 10, lookX: 291, lookZ: 211, photoBias: 0.08, seed: 1601 },
  // Spasskaya Tower gate.
  { name: 'spasskaya', cx: 275, cz: 315, radius: 22, count: 14, lookX: 256, lookZ: 363, photoBias: 0.24, seed: 1709 },
  // Resurrection Gate / Historical Museum / Kazan Cathedral end.
  { name: 'north-gate', cx: 95, cz: 100, radius: 32, count: 16, lookX: 48, lookZ: 68, photoBias: 0.26, seed: 1801 },
  // Members of the public crossing the middle of the square.
  { name: 'mid-square', cx: 175, cz: 195, radius: 22, count: 10, lookX: 320, lookZ: 290, photoBias: 0.16, seed: 1907 },
  // Busy stretch between the hero start and Lobnoye Mesto.
  { name: 'centre-promenade', cx: 242, cz: 262, radius: 20, count: 14, lookX: 326, lookZ: 286, photoBias: 0.2, seed: 2101 },
  { name: 'start-east', cx: 228, cz: 246, radius: 13, count: 8, lookX: 320, lookZ: 290, photoBias: 0.24, seed: 2203 },
  // South square between Lobnoye Mesto and Saint Basil.
  { name: 'south-square', cx: 300, cz: 350, radius: 26, count: 14, lookX: 362, lookZ: 368, photoBias: 0.3, seed: 2003 },
];

interface RouteSpec {
  pts: Vec2[];
  count: number;
  seed: number;
}

/**
 * Routes were verified against the real square polygon and tile 0_0 building
 * footprints at 1.5 m clearance (every 2 m sampled). Keep them inside the
 * open paving corridor.
 */
const ROUTES: RouteSpec[] = [
  // Main promenade from Resurrection Gate to Saint Basil's.
  { pts: [[80, 110], [115, 120], [150, 140], [175, 165], [195, 190], [210, 215], [235, 245], [260, 270], [285, 295], [305, 315]], count: 28, seed: 3101 },
  // GUM shop window / arcade stroll.
  { pts: [[120, 115], [150, 135], [180, 160], [205, 185], [230, 210], [255, 235], [275, 260], [295, 290]], count: 20, seed: 3203 },
  // Along the Kremlin wall / Mausoleum.
  { pts: [[100, 150], [125, 165], [150, 185], [170, 205], [195, 215], [210, 235], [230, 255], [250, 275], [270, 295]], count: 16, seed: 3307 },
  // Loop around Saint Basil's forecourt.
  { pts: [[295, 305], [315, 325], [310, 350], [300, 375], [310, 400], [290, 380], [275, 350], [280, 330]], count: 14, seed: 3409 },
  // Lobnoye Mesto to Saint Basil's.
  { pts: [[280, 250], [300, 270], [315, 290], [305, 315], [285, 290]], count: 10, seed: 3511 },
  // Spasskaya Tower approach.
  { pts: [[255, 305], [275, 315], [290, 330], [300, 350]], count: 8, seed: 3607 },
  // North gate flow.
  { pts: [[90, 100], [105, 115], [125, 125], [145, 140], [160, 160]], count: 10, seed: 3701 },
  // South side between Lobnoye Mesto and Saint Basil's.
  { pts: [[270, 310], [285, 330], [295, 350], [300, 375]], count: 8, seed: 3803 },
];

/** Deterministic 32-bit PRNG; returns values in [0, 1). */
function makeRng(seed: number): () => number {
  let s = (seed >>> 0) || 1;
  return () => {
    s = (Math.imul(s, 1664525) + 1013904223) >>> 0;
    return s / 4294967296;
  };
}

export function pointInRing(x: number, z: number, ring: Vec2[]): boolean {
  let inside = false;
  for (let i = 0, j = ring.length - 1; i < ring.length; j = i++) {
    const xi = ring[i][0], zi = ring[i][1], xj = ring[j][0], zj = ring[j][1];
    if ((zi > z) !== (zj > z) && x < ((xj - xi) * (z - zi)) / (zj - zi) + xi) inside = !inside;
  }
  return inside;
}

function pointSegmentDistance(px: number, pz: number, ax: number, az: number, bx: number, bz: number): number {
  const dx = bx - ax, dz = bz - az;
  const l2 = dx * dx + dz * dz;
  if (l2 < 1e-9) return Math.hypot(px - ax, pz - az);
  let t = ((px - ax) * dx + (pz - az) * dz) / l2;
  t = Math.max(0, Math.min(1, t));
  return Math.hypot(px - (ax + dx * t), pz - (az + dz * t));
}

function distanceToRingEdge(x: number, z: number, ring: Vec2[]): number {
  let best = Infinity;
  for (let i = 0, j = ring.length - 1; i < ring.length; j = i++) {
    const d = pointSegmentDistance(x, z, ring[j][0], ring[j][1], ring[i][0], ring[i][1]);
    if (d < best) best = d;
  }
  return best;
}

interface BlockedFootprint { ring: Vec2[]; minX: number; maxX: number; minZ: number; maxZ: number; }

function nearSquareFootprints(tile: RawTile | null): BlockedFootprint[] {
  if (!tile || !tile.buildings) return [];
  const out: BlockedFootprint[] = [];
  for (const b of tile.buildings) {
    const ring = b.p;
    if (!ring || ring.length < 3) continue;
    let minX = Infinity, maxX = -Infinity, minZ = Infinity, maxZ = -Infinity;
    for (const q of ring) {
      if (q[0] < minX) minX = q[0]; if (q[0] > maxX) maxX = q[0];
      if (q[1] < minZ) minZ = q[1]; if (q[1] > maxZ) maxZ = q[1];
    }
    if (maxX < 30 || minX > 390 || maxZ < 55 || minZ > 430) continue;
    out.push({ ring, minX, maxX, minZ, maxZ });
  }
  return out;
}

function isFreeSpot(x: number, z: number, footprints: BlockedFootprint[], margin: number): boolean {
  if (!pointInRing(x, z, RED_SQUARE_POLYGON)) return false;
  for (const f of footprints) {
    if (x < f.minX - margin || x > f.maxX + margin || z < f.minZ - margin || z > f.maxZ + margin) continue;
    if (pointInRing(x, z, f.ring) || distanceToRingEdge(x, z, f.ring) < margin) return false;
  }
  return true;
}

function routeLength(pts: Vec2[]): number {
  let total = 0;
  for (let i = 1; i < pts.length; i++) total += Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]);
  return total;
}

function pickPose(rng: () => number, photoBias: number): IdlePose {
  const r = rng();
  const photo = photoBias;
  const phone = photo + 0.14;
  const talk = phone + 0.1;
  if (r < photo) return 'photo';
  if (r < phone) return 'phone';
  if (r < talk) return 'talk';
  return 'stand';
}

/**
 * Build the deterministic Red Square crowd for the given tile 0_0 data.
 * `tile` may be null while the core tile is not loaded; building checks then
 * fall back to the square polygon only (the plan still stays deterministic).
 */
export function buildRedSquareCrowd(tile: RawTile | null): SquareCrowdPlan {
  const footprints = nearSquareFootprints(tile);
  const idles: CrowdIdleSpec[] = [];
  const placed: Vec2[] = [];

  for (const hs of HOTSPOTS) {
    const rng = makeRng(hs.seed);
    let placedHere = 0;
    let attempts = 0;
    while (placedHere < hs.count && attempts < hs.count * 80) {
      attempts++;
      const a = rng() * Math.PI * 2;
      const r = Math.sqrt(rng()) * hs.radius;
      const x = hs.cx + Math.cos(a) * r;
      const z = hs.cz + Math.sin(a) * r;
      if (!isFreeSpot(x, z, footprints, 1.5)) continue;
      if (inHeroStartClearance(x, z) || inViewpointClearance(x, z)) continue;
      let tooClose = false;
      for (const p of placed) {
        const dx = p[0] - x, dz = p[1] - z;
        if (dx * dx + dz * dz < 0.85 * 0.85) { tooClose = true; break; }
      }
      if (tooClose) continue;

      const pose = pickPose(rng, hs.photoBias);
      // Facing: look at the landmark / facade, with a deterministic jitter.
      const jitter = (rng() - 0.5) * 1.1;
      const yaw = Math.atan2(hs.lookX - x, hs.lookZ - z) + jitter;
      const childRoll = rng();
      const scale = childRoll < 0.07 ? 0.68 + rng() * 0.1 : 0.92 + rng() * 0.16;
      const seed = Math.floor(rng() * 0xffffffff) >>> 0;
      const hasPack = rng() < 0.26;
      idles.push({ x, z, yaw, pose, scale, seed, hasPack });
      placed.push([x, z]);
      placedHere++;
    }
    void hs.name;
  }

  // A small extra scatter in open spots away from hotspots (people crossing /
  // waiting), so the square does not read as isolated groups around sights.
  {
    const rng = makeRng(4242);
    let placedExtra = 0;
    let attempts = 0;
    while (placedExtra < 16 && attempts < 2500) {
      attempts++;
      const x = 60 + rng() * 290;
      const z = 80 + rng() * 310;
      if (!isFreeSpot(x, z, footprints, 1.5)) continue;
      if (inHeroStartClearance(x, z) || inViewpointClearance(x, z)) continue;
      let tooClose = false;
      for (const p of placed) {
        const dx = p[0] - x, dz = p[1] - z;
        if (dx * dx + dz * dz < 1.4 * 1.4) { tooClose = true; break; }
      }
      if (tooClose) continue;
      const pose = pickPose(rng, 0.15);
      const yaw = rng() * Math.PI * 2;
      const scale = 0.92 + rng() * 0.16;
      const seed = Math.floor(rng() * 0xffffffff) >>> 0;
      const hasPack = rng() < 0.26;
      idles.push({ x, z, yaw, pose, scale, seed, hasPack });
      placed.push([x, z]);
      placedExtra++;
    }
  }

  const walkers: CrowdWalkerSpec[] = [];
  for (const route of ROUTES) {
    const total = routeLength(route.pts);
    if (total <= 1) continue;
    const rng = makeRng(route.seed);
    for (let i = 0; i < route.count; i++) {
      const dir: 1 | -1 = (i % 2 === 0) ? 1 : -1;
      // Spread walkers evenly with deterministic jitter, alternating direction.
      const base = ((i + 0.5) / route.count) * total;
      const jitter = (rng() - 0.5) * Math.min(14, total / route.count * 0.8);
      let start = ((base + jitter) % total + total) % total;
      // Do not start a walker inside the opening-frame clearance corridor.
      for (let tries = 0; tries < 6; tries++) {
        const p = pointAlong(route.pts, start);
        if (!inHeroStartClearance(p[0], p[1])) break;
        start = (start + 9) % total;
      }
      const speed = 0.68 + rng() * 0.72;
      const scale = 0.93 + rng() * 0.14;
      const seed = Math.floor(rng() * 0xffffffff) >>> 0;
      const hasPack = rng() < 0.3;
      walkers.push({ pts: route.pts.map(p => [p[0], p[1]] as Vec2), start, dir, speed, scale, seed, hasPack });
    }
  }

  return { walkers, idles };
}
