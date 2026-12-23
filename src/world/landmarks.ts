/* BIKE MOSCOW — original procedural landmark models.
 *
 * Owner: landmark modeling team (agents 33–44 and 27).
 * Exports createLandmark(kind, opts) plus read-only height metadata.
 *
 * Conventions: metres; +X = east, -Z = north, +Z = south/front, +Y = up.
 * Every model is built from low-poly primitives, merged by material into
 * one mesh per material, centred on the origin and grounded at y = 0.
 * No external assets; randomness is a local mulberry32 generator seeded
 * from opts.seed (or a stable hash of the kind) — geometry is deterministic.
 */

import * as THREE from 'three';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import type { LandmarkKind } from '../types';
import { buildKazanCathedral, buildResurrectionGates, buildIberianChapel } from './redSquareNorth';
import { createRedSquareSouth, RED_SQUARE_SOUTH_APPROX_HEIGHT } from './redSquareSouth';
import { createVdnkhArch, createOstankinoTower, createLuzhnikiArena } from './expoTowerArena';
import { createHistoricalMuseum } from './redSquareMuseum';
import { createMiddleRows } from './redSquareRows';
import { redSquareKremlinParts } from './redSquareKremlin';
import { kremlinPerimeterParts } from './kremlinPerimeter';
import { buildKremlinCathedrals } from './kremlinCathedrals';
import { buildKremlinSquareExtra } from './kremlinSquareExtra';
import { buildKremlinPalaces } from './kremlinPalaces';
import { createHotelMoskva, createOkhotnyRyad, HOTEL_MOSKVA_APPROX_HEIGHT, OKHOTNY_RYAD_APPROX_HEIGHT } from './redSquareManezhnaya';
import { createMoscowCity, MOSCOW_CITY_APPROX_HEIGHT } from './moscowCity';
import { createRedSquareGum } from './redSquareGum';
import { createChristSaviour } from './christSaviour';
import { createManege, MANEGE_APPROX_HEIGHT } from './moscowManege';
import { createBolshoi } from './bolshoi';
import { createMsu, MSU_APPROX_HEIGHT } from './msu';
import { createSevenSisters, SEVEN_SISTERS_APPROX_HEIGHT } from './sevenSisters';
import { getActiveTerrain } from './terrain';

const TAU = Math.PI * 2;
const PI = Math.PI;
const SQRT2 = Math.SQRT2;

export interface LandmarkOptions {
  seed?: number;
  scale?: number;
}

/** Unscaled approximate heights (metres). sevenSisters varies with seed/scale. */
export const LANDMARK_APPROX_HEIGHT: Record<LandmarkKind, number> = {
  saintBasil: 65,
  kremlin: 82,
  gum: 28,
  historicalMuseum: 47,
  middleRows: 24,
  hotelMoskva: HOTEL_MOSKVA_APPROX_HEIGHT,
  okhotnyRyad: OKHOTNY_RYAD_APPROX_HEIGHT,
  manege: MANEGE_APPROX_HEIGHT,
  christSaviour: 105,
  bolshoi: 36,
  msu: MSU_APPROX_HEIGHT,
  moscowCity: MOSCOW_CITY_APPROX_HEIGHT,
  vdnkh: 38,
  ostankino: 541,
  sevenSisters: SEVEN_SISTERS_APPROX_HEIGHT,
  luzhniki: 70,
  zaryadye: 19,
  kazanCathedral: 31,
  resurrectionGates: 33,
  iberianChapel: 11,
  genericChurch: 25,
  ...RED_SQUARE_SOUTH_APPROX_HEIGHT,
};

// ---------------------------------------------------------------- randomness

export type Rng = () => number;

function hashString(s: string): number {
  let h = 2166136261 >>> 0;
  for (let i = 0; i < s.length; i++) {
    h ^= s.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

function mulberry32(seed: number): Rng {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

// ---------------------------------------------------------------- materials

type PaintOpts = {
  roughness?: number;
  metalness?: number;
  emissive?: number;
  emissiveIntensity?: number;
  side?: THREE.Side;
  flatShading?: boolean;
  map?: THREE.Texture | null;
};

const materialCache = new Map<string, THREE.MeshStandardMaterial>();

/** Module-level material cache: every landmark shares the same handful of paints. */
export function paint(name: string, color: number, o: PaintOpts = {}): THREE.MeshStandardMaterial {
  let m = materialCache.get(name);
  if (m) return m;
  m = new THREE.MeshStandardMaterial({
    color,
    roughness: o.roughness ?? 0.88,
    metalness: o.metalness ?? 0,
    emissive: o.emissive ?? 0x000000,
    emissiveIntensity: o.emissiveIntensity ?? 0,
    flatShading: o.flatShading ?? false,
    side: o.side ?? THREE.FrontSide,
  });
  if (o.map) m.map = o.map;
  m.name = 'lm_' + name;
  materialCache.set(name, m);
  return m;
}

export const C = {
  brick: paint('brick', 0x8e3a2c, { roughness: 0.93 }),
  brickDark: paint('brickDark', 0x6f291f, { roughness: 0.94 }),
  brickLight: paint('brickLight', 0xa94d39, { roughness: 0.92 }),
  brickRose: paint('brickRose', 0xb45f48, { roughness: 0.92 }),
  white: paint('white', 0xece5d5, { roughness: 0.82 }),
  whiteWarm: paint('whiteWarm', 0xe4d9c2, { roughness: 0.86 }),
  whiteCool: paint('whiteCool', 0xdfe4e1, { roughness: 0.8 }),
  cream: paint('cream', 0xd3ba8a, { roughness: 0.86 }),
  creamLight: paint('creamLight', 0xe7d6ad, { roughness: 0.86 }),
  facadePale: paint('facadePale', 0xe1cfa6, { roughness: 0.88 }),
  stalin: paint('stalin', 0xc5b08c, { roughness: 0.87 }),
  stalinLight: paint('stalinLight', 0xdcccaa, { roughness: 0.85 }),
  ochre: paint('ochre', 0xcda664, { roughness: 0.86 }),
  ochreLight: paint('ochreLight', 0xe3c284, { roughness: 0.84 }),
  concrete: paint('concrete', 0xc9cac4, { roughness: 0.9 }),
  concreteDark: paint('concreteDark', 0x9a9b92, { roughness: 0.92 }),
  granite: paint('granite', 0x5f5346, { roughness: 0.9 }),
  gold: paint('gold', 0xd1a33d, { metalness: 0.55, roughness: 0.3 }),
  goldLight: paint('goldLight', 0xf0c861, { metalness: 0.5, roughness: 0.28 }),
  goldDark: paint('goldDark', 0xa57a2d, { metalness: 0.5, roughness: 0.4 }),
  copper: paint('copper', 0x4d8170, { roughness: 0.62 }),
  roofGreen: paint('roofGreen', 0x3e6553, { roughness: 0.82 }),
  roofGreenLight: paint('roofGreenLight', 0x548673, { roughness: 0.82 }),
  roofTile: paint('roofTile', 0x4a6252, { roughness: 0.82 }),
  roofDark: paint('roofDark', 0x30383c, { roughness: 0.72 }),
  roofBrown: paint('roofBrown', 0x544234, { roughness: 0.86 }),
  slate: paint('slate', 0x3c4348, { roughness: 0.8 }),
  glassBlue: paint('glassBlue', 0x6c98b6, { metalness: 0.35, roughness: 0.25 }),
  glassLight: paint('glassLight', 0x9ebccb, { metalness: 0.25, roughness: 0.25 }),
  glassDark: paint('glassDark', 0x36546b, { metalness: 0.35, roughness: 0.25 }),
  glassTeal: paint('glassTeal', 0x4e8c98, { metalness: 0.3, roughness: 0.25 }),
  glassSilver: paint('glassSilver', 0xb5c7d1, { metalness: 0.4, roughness: 0.22 }),
  window: paint('window', 0x24313b, { metalness: 0.15, roughness: 0.4 }),
  windowWarm: paint('windowWarm', 0xcdb37d, { metalness: 0.1, roughness: 0.5 }),
  starRed: paint('starRed', 0xa41825, { emissive: 0x5c0d12, emissiveIntensity: 0.75, metalness: 0.2, roughness: 0.4 }),
  starGold: paint('starGold', 0xe6bc55, { emissive: 0x5a3a07, emissiveIntensity: 0.35, metalness: 0.45, roughness: 0.35 }),
  bronze: paint('bronze', 0x5c4a38, { metalness: 0.45, roughness: 0.5 }),
  bronzeLight: paint('bronzeLight', 0x7f6a4f, { metalness: 0.4, roughness: 0.5 }),
  bronzeGreen: paint('bronzeGreen', 0x4d6257, { metalness: 0.35, roughness: 0.5 }),
  water: paint('water', 0x3a728b, { metalness: 0.15, roughness: 0.15 }),
  waterLight: paint('waterLight', 0x5e9eb5, { metalness: 0.1, roughness: 0.2 }),
  grass: paint('grass', 0x5d7e44, { roughness: 0.95 }),
  grassDark: paint('grassDark', 0x45633a, { roughness: 0.95 }),
  grassLight: paint('grassLight', 0x749251, { roughness: 0.95 }),
  leaf: paint('leaf', 0x557640, { roughness: 0.95 }),
  leafDark: paint('leafDark', 0x3e5d34, { roughness: 0.95 }),
  leafLight: paint('leafLight', 0x80a060, { roughness: 0.95 }),
  path: paint('path', 0xcdbfa0, { roughness: 0.95 }),
  plaza: paint('plaza', 0xa3a196, { roughness: 0.92 }),
  asphalt: paint('asphalt', 0x585b5d, { roughness: 0.95 }),
  rock: paint('rock', 0x808075, { roughness: 0.95 }),
  seat: paint('seat', 0x9b3e35, { roughness: 0.85 }),
  seatBlue: paint('seatBlue', 0x3c5e78, { roughness: 0.85 }),
  lamp: paint('lamp', 0xfff0bd, { emissive: 0xffdf8a, emissiveIntensity: 0.9, roughness: 0.4 }),
  steel: paint('steel', 0x70777d, { metalness: 0.5, roughness: 0.5 }),
  iron: paint('iron', 0x3f4346, { metalness: 0.4, roughness: 0.6 }),
  red: paint('red', 0xa83b2c, { roughness: 0.8 }),
  blue: paint('blue', 0x2f5d87, { roughness: 0.8 }),
  blueLight: paint('blueLight', 0x5b8caa, { roughness: 0.8 }),
  purple: paint('purple', 0x6b4d77, { roughness: 0.8 }),
  green: paint('green', 0x3d6c4f, { roughness: 0.8 }),
  teal: paint('teal', 0x2b6a72, { roughness: 0.8 }),
  pink: paint('pink', 0xc87770, { roughness: 0.8 }),
  dark: paint('dark', 0x25292c, { roughness: 0.8 }),
};

// ---------------------------------------------------------------- builder

/** Accumulates primitive geometries in material buckets; finish() merges them. */
export class Builder {
  private layers = new Map<THREE.Material, THREE.BufferGeometry[]>();
  public triangles = 0;

  add(geo: THREE.BufferGeometry, material: THREE.Material): void {
    const g = geo.index ? geo.toNonIndexed() : geo;
    if (!g.getAttribute('normal')) g.computeVertexNormals();
    const bucket = this.layers.get(material);
    if (bucket) bucket.push(g); else this.layers.set(material, [g]);
    this.triangles += g.getAttribute('position').count / 3;
  }

  finish(name: string, preserveGround = false): THREE.Group {
    const group = new THREE.Group();
    group.name = 'landmark:' + name;
    for (const [material, geos] of this.layers) {
      const merged = mergeGeometries(geos, false);
      if (!merged) throw new Error('Landmark geometry merge failed: ' + name);
      for (const g of geos) g.dispose();
      const mesh = new THREE.Mesh(merged, material);
      mesh.name = name + ':' + material.name;
      mesh.castShadow = true;
      mesh.receiveShadow = true;
      group.add(mesh);
    }
    const box = new THREE.Box3().setFromObject(group);
    const cx = (box.min.x + box.max.x) / 2;
    const cz = (box.min.z + box.max.z) / 2;
    // preserveGround keeps negative terrain-following bases (Kremlin walls/towers step down the hill)
    // instead of lifting the whole model so its lowest point sits at y=0.
    const by = preserveGround ? 0 : box.min.y;
    for (const child of group.children) {
      const mesh = child as THREE.Mesh;
      mesh.geometry.translate(-cx, -by, -cz);
      mesh.geometry.computeBoundingBox();
      mesh.geometry.computeBoundingSphere();
    }
    // Terrain-following models (kremlin) may extend retaining podiums below the anchor datum;
    // report their architectural height above the datum rather than including buried podiums.
    group.userData.height = Math.round((preserveGround ? box.max.y : box.max.y - box.min.y) * 100) / 100;
    group.userData.footprint = [
      Math.round((box.max.x - box.min.x) * 100) / 100,
      Math.round((box.max.z - box.min.z) * 100) / 100,
    ];
    group.userData.triangles = Math.round(this.triangles);
    return group;
  }
}

// ---------------------------------------------------------------- primitives

type Mat = THREE.Material;

function scaleBoxUV(g: THREE.BoxGeometry, w: number, h: number, d: number): void {
  // Scale BoxGeometry uvs from 0..1 to metres so tiled landmark textures keep a constant scale.
  const uv = g.getAttribute('uv');
  if (!uv) return;
  const spans: Array<[number, number]> = [[d, h], [d, h], [w, d], [w, d], [w, h], [w, h]];
  for (let f = 0; f < 6; f++) for (let k = 0; k < 4; k++) {
    const i = f * 4 + k;
    uv.setXY(i, uv.getX(i) * spans[f][0], uv.getY(i) * spans[f][1]);
  }
  uv.needsUpdate = true;
}

export function addBox(b: Builder, mat: Mat, w: number, h: number, d: number, x: number, y0: number, z: number, ry = 0): void {
  const g = new THREE.BoxGeometry(w, h, d);
  scaleBoxUV(g, w, h, d);
  if (ry !== 0) g.rotateY(ry);
  g.translate(x, y0 + h / 2, z);
  b.add(g, mat);
}

export function addCyl(b: Builder, mat: Mat, rTop: number, rBot: number, h: number, x: number, y0: number, z: number, seg = 16, open = false): void {
  const g = new THREE.CylinderGeometry(rTop, rBot, h, seg, 1, open);
  const uv = g.getAttribute('uv');
  if (uv) {
    const circ = Math.max(0.5, TAU * Math.max(rTop, rBot));
    for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) * circ, uv.getY(i) * h);
    uv.needsUpdate = true;
  }
  g.translate(x, y0 + h / 2, z);
  b.add(g, mat);
}

export function addCone(b: Builder, mat: Mat, r: number, h: number, x: number, y0: number, z: number, seg = 12): void {
  addCyl(b, mat, 0, r, h, x, y0, z, seg);
}

/** Four-sided pyramid whose flat faces align with the X/Z axes. */
export function addPyramid(b: Builder, mat: Mat, halfW: number, h: number, x: number, y0: number, z: number): void {
  const g = new THREE.ConeGeometry(halfW * SQRT2, h, 4, 1);
  g.rotateY(PI / 4);
  g.translate(x, y0 + h / 2, z);
  b.add(g, mat);
}

export function addSphere(b: Builder, mat: Mat, r: number, x: number, y: number, z: number, ws = 14, hs = 8, sy = 1): void {
  const g = new THREE.SphereGeometry(r, ws, hs);
  if (sy !== 1) g.scale(1, sy, 1);
  g.translate(x, y, z);
  b.add(g, mat);
}

export function addHemi(b: Builder, mat: Mat, r: number, x: number, y: number, z: number, ws = 16, hs = 6, sy = 1): void {
  const g = new THREE.SphereGeometry(r, ws, hs, 0, TAU, 0, PI / 2);
  if (sy !== 1) g.scale(1, sy, 1);
  g.translate(x, y, z);
  b.add(g, mat);
}

export function addRing(b: Builder, mat: Mat, rIn: number, rOut: number, x: number, y: number, z: number, seg = 32, thetaStart = 0, thetaLen = TAU): void {
  const g = new THREE.RingGeometry(rIn, rOut, seg, 1, thetaStart, thetaLen);
  g.rotateX(-PI / 2);
  g.translate(x, y, z);
  b.add(g, mat);
}

export function addDisc(b: Builder, mat: Mat, r: number, x: number, y: number, z: number, seg = 24): void {
  const g = new THREE.CircleGeometry(r, seg);
  g.rotateX(-PI / 2);
  g.translate(x, y, z);
  b.add(g, mat);
}

/** Flat elliptical ring or disc (ground plaza, stadium tiers, gardens). */
export function addEllipseRing(b: Builder, mat: Mat, rIn: number, rOut: number, rx: number, rz: number, x: number, y: number, z: number, seg = 48, thetaStart = 0, thetaLen = TAU): void {
  const g = new THREE.RingGeometry(rIn, rOut, seg, 1, thetaStart, thetaLen);
  g.scale(rx, rz, 1);
  g.rotateX(-PI / 2);
  g.translate(x, y, z);
  b.add(g, mat);
}

/** Triangular gable roof, ridge along local X. */
export function addGableRoof(b: Builder, mat: Mat, width: number, depth: number, h: number, x: number, y0: number, z: number, ry = 0): void {
  const sh = new THREE.Shape();
  sh.moveTo(-depth / 2, 0);
  sh.lineTo(depth / 2, 0);
  sh.lineTo(0, h);
  sh.closePath();
  const g = new THREE.ExtrudeGeometry(sh, { depth: width, bevelEnabled: false, curveSegments: 1 });
  g.rotateY(PI / 2);
  g.translate(-width / 2, 0, 0);
  if (ry !== 0) g.rotateY(ry);
  g.translate(x, y0, z);
  b.add(g, mat);
}

/** Semi-circular arched opening shape, bottom centre at (0,0). */
export function archGeo(w: number, h: number, depth: number, curve = 8): THREE.ExtrudeGeometry {
  const r = Math.min(w / 2, h);
  const sh = new THREE.Shape();
  sh.moveTo(-w / 2, 0);
  sh.lineTo(w / 2, 0);
  sh.lineTo(w / 2, h - r);
  sh.absarc(0, h - r, r, 0, PI, false);
  sh.lineTo(-w / 2, 0);
  return new THREE.ExtrudeGeometry(sh, { depth, bevelEnabled: false, curveSegments: curve });
}

export function archAt(b: Builder, mat: Mat, w: number, h: number, x: number, y0: number, z: number, yaw = 0, depth = 0.45, curve = 8): void {
  const g = archGeo(w, h, depth, curve);
  if (yaw !== 0) g.rotateY(yaw);
  g.translate(x, y0, z);
  b.add(g, mat);
}

/** Arch with a pale stone surround and a dark glazed opening. */
export function addArchedWindow(b: Builder, frameMat: Mat, paneMat: Mat, w: number, h: number, x: number, y0: number, z: number, yaw = 0): void {
  const nx = Math.sin(yaw), nz = Math.cos(yaw);
  archAt(b, frameMat, w + 0.85, h + 0.72, x, y0 - 0.26, z, yaw, 0.42);
  archAt(b, paneMat, w, h, x + nx * 0.33, y0, z + nz * 0.33, yaw, 0.16);
}

/** Plain rectangular window (frame + pane) facing +Z or rotated by yaw. */
export function addWindow(b: Builder, frameMat: Mat, paneMat: Mat, w: number, h: number, x: number, y0: number, z: number, yaw = 0): void {
  const nx = Math.sin(yaw), nz = Math.cos(yaw);
  addBox(b, frameMat, w + 0.5, h + 0.5, 0.22, x + nx * 0.02, y0 - 0.25, z + nz * 0.02, yaw);
  addBox(b, paneMat, w, h, 0.18, x + nx * 0.2, y0, z + nz * 0.2, yaw);
}

/** Orthodox cross silhouette in gold: tall upright, top + main bars, slanted foot bar. */
export function addCross(b: Builder, mat: Mat, x: number, y0: number, z: number, size = 3, yaw = 0): void {
  const t = Math.max(0.1, size * 0.075);
  addBox(b, mat, t, size, t, x, y0, z);
  addBox(b, mat, size * 0.30, t * 0.8, t, x, y0 + size * 0.79, z, yaw);
  addBox(b, mat, size * 0.52, t * 0.9, t, x, y0 + size * 0.63, z, yaw);
  const sg = new THREE.BoxGeometry(size * 0.34, t * 0.85, t);
  sg.rotateZ(0.55);
  sg.rotateY(yaw);
  sg.translate(x, y0 + size * 0.25, z);
  b.add(sg, mat);
}

/** Cylinder between two arbitrary points (struts, cables, masts). */
export function addStrut(b: Builder, mat: Mat, r: number, x1: number, y1: number, z1: number, x2: number, y2: number, z2: number, seg = 6): void {
  const ax = x2 - x1, ay = y2 - y1, az = z2 - z1;
  const len = Math.sqrt(ax * ax + ay * ay + az * az);
  const g = new THREE.CylinderGeometry(r, r, len, seg, 1, false);
  const q = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), new THREE.Vector3(ax, ay, az).normalize());
  g.applyQuaternion(q);
  g.translate((x1 + x2) / 2, (y1 + y2) / 2, (z1 + z2) / 2);
  b.add(g, mat);
}

// ---------------------------------------------------------------- onion domes

/** Normalised onion profile: x = radius fraction, y = height fraction (0..1). */
const ONION_PROFILE: ReadonlyArray<readonly [number, number]> = [
  [0, 0], [0.42, 0.012], [0.72, 0.07], [0.92, 0.17], [1.02, 0.29],
  [1.04, 0.40], [0.96, 0.51], [0.78, 0.62], [0.55, 0.72], [0.34, 0.81],
  [0.19, 0.89], [0.09, 0.95], [0.03, 0.985], [0, 1],
];
const ONION_SPANS = ONION_PROFILE.length - 1;

export function onionPts(r: number, h: number, from: number, to: number): THREE.Vector2[] {
  const pts: THREE.Vector2[] = [];
  for (let i = from; i <= to; i++) pts.push(new THREE.Vector2(ONION_PROFILE[i][0] * r, ONION_PROFILE[i][1] * h));
  return pts;
}

export function addOnion(b: Builder, mat: Mat, r: number, h: number, x: number, y0: number, z: number, seg = 28): void {
  const g = new THREE.LatheGeometry(onionPts(r, h, 0, ONION_SPANS), seg);
  g.translate(x, y0, z);
  b.add(g, mat);
}

/** Onion dome with alternating vertical (angular) stripes. */
export function addOnionStriped(b: Builder, mA: Mat, mB: Mat, r: number, h: number, x: number, y0: number, z: number, stripes = 8, seg = 28): void {
  const step = TAU / stripes;
  const per = Math.max(1, Math.round(seg / stripes));
  for (let i = 0; i < stripes; i++) {
    const g = new THREE.LatheGeometry(onionPts(r, h, 0, ONION_SPANS), per, i * step, step);
    g.translate(x, y0, z);
    b.add(g, i % 2 === 0 ? mA : mB);
  }
}

/** Onion dome with alternating horizontal band colours. */
export function addOnionBanded(b: Builder, mats: Mat[], r: number, h: number, x: number, y0: number, z: number, bands = 4, seg = 28): void {
  for (let k = 0; k < bands; k++) {
    const lo = Math.floor((k * ONION_SPANS) / bands);
    const hi = Math.floor(((k + 1) * ONION_SPANS) / bands);
    if (hi <= lo) continue;
    const g = new THREE.LatheGeometry(onionPts(r, h, lo, hi), seg);
    g.translate(x, y0, z);
    b.add(g, mats[k % mats.length]);
  }
}

export function addGoldFinial(b: Builder, x: number, y0: number, z: number, size = 1, cross = true): number {
  addSphere(b, C.gold, Math.max(0.12, size * 0.13), x, y0 + size * 0.1, z, 8, 6);
  if (cross) { addCross(b, C.goldLight, x, y0 + size * 0.16, z, size); return size; }
  return 0;
}

// ---------------------------------------------------------------- shared details

function addTree(b: Builder, x: number, z: number, s = 1, tint = 0, y0 = 0): void {
  addCyl(b, C.roofBrown, 0.16 * s, 0.24 * s, 1.7 * s, x, y0, z, 5);
  const leaf = tint % 3 === 0 ? C.leaf : tint % 3 === 1 ? C.leafDark : C.leafLight;
  const g = new THREE.IcosahedronGeometry(1.75 * s, 0);
  g.scale(1, 1.2, 1);
  g.translate(x, y0 + 2.9 * s, z);
  b.add(g, leaf);
  const g2 = new THREE.IcosahedronGeometry(1.1 * s, 0);
  g2.translate(x + 0.5 * s, y0 + 2.0 * s, z - 0.3 * s);
  b.add(g2, tint % 2 === 0 ? C.leafDark : C.leaf);
}

function addLampPost(b: Builder, x: number, z: number, h = 5, globe = true): void {
  addCyl(b, C.iron, 0.13, 0.2, h, x, 0, z, 6);
  if (globe) addSphere(b, C.lamp, 0.42, x, h + 0.3, z, 8, 6);
  else addBox(b, C.lamp, 0.7, 0.28, 0.5, x, h, z);
}

function addTowerStar(b: Builder, mat: Mat, r: number, x: number, y: number, z: number, depth = 0.5): void {
  // Five-point star extruded in the XY plane, plus a crossed copy for side views.
  const sh = new THREE.Shape();
  for (let i = 0; i < 10; i++) {
    const a = PI / 2 + (i * PI) / 5;
    const rr = i % 2 === 0 ? r : r * 0.42;
    if (i === 0) sh.moveTo(Math.cos(a) * rr, Math.sin(a) * rr); else sh.lineTo(Math.cos(a) * rr, Math.sin(a) * rr);
  }
  sh.closePath();
  const g1 = new THREE.ExtrudeGeometry(sh, { depth, bevelEnabled: false, curveSegments: 1 });
  g1.translate(x, y, z - depth / 2);
  b.add(g1, mat);
  const g2 = g1.clone();
  g2.translate(-x, -y, -(z - depth / 2));
  g2.rotateY(PI / 2);
  g2.translate(x, y, z);
  b.add(g2, mat);
}

// ---------------------------------------------------------------- Saint Basil

// Procedural textures for Saint Basil's (DOM only; plain colours in Node unit tests).
function sbCanvasTex(draw: (ctx: CanvasRenderingContext2D, S: number) => void, size = 256, repeat = 0.5): THREE.Texture | null {
  if (typeof document === 'undefined') return null;
  const c = document.createElement('canvas'); c.width = c.height = size;
  const ctx = c.getContext('2d'); if (!ctx) return null;
  draw(ctx, size);
  const t = new THREE.CanvasTexture(c);
  t.wrapS = THREE.RepeatWrapping; t.wrapT = THREE.RepeatWrapping; t.repeat.set(repeat, repeat);
  t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4;
  return t;
}

const SB_TEX_BRICK = sbCanvasTex((ctx, S) => {
  let seed = 0x51a7c0de;
  const rnd = (): number => { seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0; return seed / 4294967296; };
  ctx.fillStyle = 'rgb(224,224,224)'; ctx.fillRect(0, 0, S, S);
  const rows = 16, cols = 8, rh = S / rows, cw = S / cols;
  for (let r = 0; r < rows; r++) {
    const off = (r % 2) * cw * 0.5;
    for (let c = -1; c <= cols; c++) {
      const v = 230 + Math.round((rnd() - 0.5) * 36);
      ctx.fillStyle = `rgb(${v},${Math.round(v * 0.95)},${Math.round(v * 0.9)})`;
      ctx.fillRect(c * cw + off + 1, r * rh + 1, cw - 2, rh - 2);
    }
    ctx.fillStyle = 'rgba(150,150,150,0.55)'; ctx.fillRect(0, r * rh, S, 1);
  }
  for (let r = 0; r < rows; r++) {
    const off = (r % 2) * cw * 0.5;
    ctx.fillStyle = 'rgba(170,170,170,0.45)';
    for (let c = 0; c <= cols; c++) ctx.fillRect(c * cw + off, r * rh, 1, rh);
  }
  for (let i = 0; i < 700; i++) {
    const g = 180 + Math.round(rnd() * 60);
    ctx.fillStyle = `rgba(${g},${g},${g},0.10)`;
    ctx.fillRect(rnd() * S, rnd() * S, 1 + rnd() * 2, 1);
  }
});

const SB_TEX_STONE = sbCanvasTex((ctx, S) => {
  let seed = 0x2c1d39ab;
  const rnd = (): number => { seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0; return seed / 4294967296; };
  ctx.fillStyle = 'rgb(241,241,241)'; ctx.fillRect(0, 0, S, S);
  const rows = 6, rh = S / rows;
  for (let r = 0; r < rows; r++) {
    const cw = S / 3, off = (r % 2) * cw * 0.5;
    for (let c = -1; c <= 3; c++) {
      const v = 238 + Math.round((rnd() - 0.5) * 24);
      ctx.fillStyle = `rgb(${v},${v},${Math.round(v * 0.97)})`;
      ctx.fillRect(c * cw + off + 1, r * rh + 1, cw - 2, rh - 2);
    }
    ctx.fillStyle = 'rgba(165,160,150,0.5)'; ctx.fillRect(0, r * rh, S, 1);
  }
  for (let i = 0; i < 600; i++) {
    const g = 190 + Math.round(rnd() * 55);
    ctx.fillStyle = `rgba(${g},${g},${g},0.10)`;
    ctx.fillRect(rnd() * S, rnd() * S, 2 + rnd() * 3, 2);
  }
});

const SB_TEX_ROOF = sbCanvasTex((ctx, S) => {
  let seed = 0x77c0ffee;
  const rnd = (): number => { seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0; return seed / 4294967296; };
  ctx.fillStyle = 'rgb(238,238,238)'; ctx.fillRect(0, 0, S, S);
  const cols = 12, cw = S / cols;
  for (let c = 0; c < cols; c++) {
    const v = 232 + Math.round((rnd() - 0.5) * 20);
    ctx.fillStyle = `rgb(${v},${v},${v})`; ctx.fillRect(c * cw + 1, 0, cw - 2, S);
    ctx.fillStyle = 'rgba(140,140,140,0.45)'; ctx.fillRect(c * cw, 0, 1, S);
  }
  for (let i = 0; i < 400; i++) {
    const g = 190 + Math.round(rnd() * 50);
    ctx.fillStyle = `rgba(${g},${g},${g},0.10)`;
    ctx.fillRect(rnd() * S, rnd() * S, 3 + rnd() * 4, 1 + rnd() * 2);
  }
});

// Sunburst medallion set into every kokoshnik arch ("sun" rosettes on the Intercession
// tower tiers). Opaque circular disc: white rim, green glazed field, twelve white rays
// and a gold boss. The CircleGeometry clips the square texture to a round medallion.
const SB_TEX_ROSETTE = sbCanvasTex((ctx, S) => {
  const c = S / 2;
  ctx.fillStyle = 'rgb(250,246,236)'; ctx.fillRect(0, 0, S, S);
  ctx.fillStyle = 'rgb(38,104,82)'; ctx.beginPath(); ctx.arc(c, c, S * 0.41, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = 'rgb(250,246,236)';
  for (let i = 0; i < 12; i++) {
    const a0 = (i / 12) * Math.PI * 2;
    ctx.beginPath();
    ctx.moveTo(c + Math.cos(a0 - 0.1) * S * 0.115, c + Math.sin(a0 - 0.1) * S * 0.115);
    ctx.lineTo(c + Math.cos(a0) * S * 0.38, c + Math.sin(a0) * S * 0.38);
    ctx.lineTo(c + Math.cos(a0 + 0.1) * S * 0.115, c + Math.sin(a0 + 0.1) * S * 0.115);
    ctx.closePath(); ctx.fill();
  }
  ctx.fillStyle = 'rgb(224,172,62)'; ctx.beginPath(); ctx.arc(c, c, S * 0.105, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = 'rgb(250,246,236)'; ctx.lineWidth = S * 0.035;
  ctx.beginPath(); ctx.arc(c, c, S * 0.47, 0, Math.PI * 2); ctx.stroke();
}, 128, 1);

// Materials local to Saint Basil's (prefixed sb; cached through paint()).
// Shared photo-PBR landmark keys (lm_brick / lm_white / lm_gold / lm_window ...) are reused
// wherever a photo texture exists, so the runtime CC0 pass in landmarkMaterials.ts upgrades
// them with metre-scaled brick / limestone / glass maps. Glazed ceramic tiles (domes and
// kokoshnik insets) stay flat-coloured geometry patterns.
const SB = {
  brick: C.brick,
  brickDeep: C.brickDark,
  brickWarm: C.brickLight,
  white: C.white,
  whiteWarm: C.whiteWarm,
  cream: C.cream,
  green: paint('sbGreen', 0x2e6c50, { roughness: 0.4, metalness: 0.2 }),
  greenLight: paint('sbGreenLight', 0x4f9c72, { roughness: 0.38, metalness: 0.2 }),
  teal: paint('sbTeal', 0x2c7a72, { roughness: 0.4, metalness: 0.18 }),
  glazeCream: paint('sbGlazeCream', 0xf2e7c9, { roughness: 0.34, metalness: 0.1 }),
  gold: paint('sbGold', 0xe2ae3f, { roughness: 0.3, metalness: 0.55 }),
  goldLight: paint('sbGoldLight', 0xf7d47c, { roughness: 0.26, metalness: 0.5 }),
  blue: paint('sbBlue', 0x2a6b9f, { roughness: 0.42, metalness: 0.16 }),
  red: paint('sbRed', 0xb32b28, { roughness: 0.44, metalness: 0.12 }),
  ochre: paint('sbOchre', 0xdca434, { roughness: 0.44, metalness: 0.15 }),
  glass: C.window,
  arcade: paint('sbArcade', 0x2c2824, { roughness: 0.44, metalness: 0.18 }),
  door: paint('sbDoor', 0x3b2b1e, { roughness: 0.72 }),
  roof: C.roofGreen,
  stoneGrey: paint('sbStoneGrey', 0x8f8a7c, { roughness: 0.92, map: SB_TEX_STONE }),
  tileGreen: paint('sbTileGreen', 0x3d7058, { roughness: 0.5, metalness: 0.16, map: SB_TEX_ROOF }),
  rosette: paint('sbRosette', 0xffffff, { roughness: 0.55, map: SB_TEX_ROSETTE }),
};

/** Interpolated onion profile point: [radius fraction, height fraction]. */
function sbOnionAt(t: number): [number, number] {
  const f = Math.max(0, Math.min(1, t)) * ONION_SPANS;
  const i = Math.min(ONION_SPANS - 1, Math.floor(f));
  const u = f - i;
  return [
    ONION_PROFILE[i][0] * (1 - u) + ONION_PROFILE[i + 1][0] * u,
    ONION_PROFILE[i][1] * (1 - u) + ONION_PROFILE[i + 1][1] * u,
  ];
}

/** Onion dome with twisted (spiral) ribs — the famous green/gold swirl domes. */
function addOnionSpiral(b: Builder, mA: Mat, mB: Mat, r: number, h: number, x: number, y0: number, z: number, ribs = 12, twist = 2.0, rows = 22): void {
  const stepA = TAU / ribs;
  for (let k = 0; k < ribs; k++) {
    const pos: number[] = [];
    const a0 = k * stepA;
    const push = (t: number, a: number): void => {
      const [rr, yy] = sbOnionAt(t);
      pos.push(x + Math.sin(a) * rr * r, y0 + yy * h, z + Math.cos(a) * rr * r);
    };
    for (let j = 0; j < rows; j++) {
      const t0 = j / rows, t1 = (j + 1) / rows;
      const A0 = a0 + twist * t0, A1 = a0 + stepA + twist * t0;
      const B0 = a0 + twist * t1, B1 = a0 + stepA + twist * t1;
      push(t0, A0); push(t0, A1); push(t1, B1);
      push(t0, A0); push(t1, B1); push(t1, B0);
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
    g.setAttribute('uv', new THREE.Float32BufferAttribute(new Array((pos.length / 3) * 2).fill(0), 2));
    g.computeVertexNormals();
    b.add(g, k % 2 === 0 ? mA : mB);
  }
}

/** Onion dome with a staggered diamond (harlequin) glaze — the red/green "pineapple" domes. */
function addOnionDiamond(b: Builder, mats: Mat[], r: number, h: number, x: number, y0: number, z: number, stripes = 16, rows = 16): void {
  const buckets = new Map<Mat, { pos: number[]; nor: number[] }>();
  const push = (m: Mat, px: number, py: number, pz: number, nx: number, ny: number, nz: number): void => {
    let bucket = buckets.get(m);
    if (!bucket) { bucket = { pos: [], nor: [] }; buckets.set(m, bucket); }
    bucket.pos.push(px, py, pz); bucket.nor.push(nx, ny, nz);
  };
  const P = (t: number, a: number): [number, number, number, number, number, number] => {
    const [rr, yy] = sbOnionAt(t);
    const e = 0.015;
    const [r0, yA] = sbOnionAt(Math.max(0, t - e));
    const [r1, yB] = sbOnionAt(Math.min(1, t + e));
    const dr = r1 - r0, dy = (yB - yA) * h;
    const nl = Math.hypot(dr, dy) || 1;
    const nr = dy / nl, ny = -dr / nl; // outward normal in the meridian plane
    return [x + Math.sin(a) * rr * r, y0 + yy * h, z + Math.cos(a) * rr * r, Math.sin(a) * nr, ny, Math.cos(a) * nr];
  };
  const step = TAU / stripes, half = step / 2;
  for (let j = 0; j < rows; j++) {
    const t0 = j / rows, t1 = (j + 1) / rows;
    const off = (j % 2) * half;
    for (let i = 0; i < stripes; i++) {
      const a0 = i * step + off, a1 = a0 + step;
      const m = mats[(i + j) % mats.length];
      const p00 = P(t0, a0), p10 = P(t0, a1), p11 = P(t1, a1), p01 = P(t1, a0);
      push(m, p00[0], p00[1], p00[2], p00[3], p00[4], p00[5]);
      push(m, p10[0], p10[1], p10[2], p10[3], p10[4], p10[5]);
      push(m, p11[0], p11[1], p11[2], p11[3], p11[4], p11[5]);
      push(m, p00[0], p00[1], p00[2], p00[3], p00[4], p00[5]);
      push(m, p11[0], p11[1], p11[2], p11[3], p11[4], p11[5]);
      push(m, p01[0], p01[1], p01[2], p01[3], p01[4], p01[5]);
    }
  }
  for (const [m, bucket] of buckets) {
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(bucket.pos, 3));
    g.setAttribute('normal', new THREE.Float32BufferAttribute(bucket.nor, 3));
    g.setAttribute('uv', new THREE.Float32BufferAttribute(new Array((bucket.pos.length / 3) * 2).fill(0), 2));
    b.add(g, m);
  }
}

/** Keel (ogee) arch panel — the kokoshnik shape used on the church crowns. */
function sbKeelShape(w: number, h: number): THREE.Shape {
  const sh = new THREE.Shape();
  sh.moveTo(-w / 2, 0); sh.lineTo(w / 2, 0); sh.lineTo(w / 2, h * 0.34);
  sh.quadraticCurveTo(w * 0.45, h * 0.74, 0, h);
  sh.quadraticCurveTo(-w * 0.45, h * 0.74, -w / 2, h * 0.34);
  sh.closePath();
  return sh;
}

/** Ring of kokoshnik gables standing tangentially around a cylinder; optional coloured inset and sun rosette. */
function addKokoshnikRing(b: Builder, mat: Mat, innerMat: Mat | null, cx: number, cy: number, cz: number, r: number, count: number, w: number, h: number, phase = 0, depth = 0.44, rosetteR = 0): void {
  const base = new THREE.ExtrudeGeometry(sbKeelShape(w, h), { depth, bevelEnabled: false, curveSegments: 6 });
  base.translate(0, 0, -depth / 2);
  let inner: THREE.BufferGeometry | null = null;
  if (innerMat) {
    inner = new THREE.ExtrudeGeometry(sbKeelShape(w * 0.6, h * 0.66), { depth: 0.18, bevelEnabled: false, curveSegments: 6 });
    inner.translate(0, h * 0.05, depth / 2 - 0.03);
  }
  let ros: THREE.CircleGeometry | null = null;
  if (rosetteR > 0) { ros = new THREE.CircleGeometry(rosetteR, 10); ros.translate(0, h * 0.37, depth / 2 + 0.165); }
  for (let i = 0; i < count; i++) {
    const a = phase + (i / count) * TAU;
    const ox = cx + Math.sin(a) * r, oz = cz + Math.cos(a) * r;
    const g = base.clone(); g.rotateY(a); g.translate(ox, cy, oz); b.add(g, mat);
    if (inner && innerMat) { const gi = inner.clone(); gi.rotateY(a); gi.translate(ox, cy, oz); b.add(gi, innerMat); }
    if (ros) { const gr = ros.clone(); gr.rotateY(a); gr.translate(ox, cy, oz); b.add(gr, SB.rosette); }
  }
  base.dispose(); if (inner) inner.dispose(); if (ros) ros.dispose();
}

/** One of the eight onion-domed side churches (four large diagonal, four smaller cardinal). */
function addBasilChurch(b: Builder, x: number, z: number, y0: number, style: number, big: boolean): void {
  const baseR = big ? 4.05 : 3.15;
  const baseH = big ? 5.6 : 4.9;
  const drR = big ? 2.95 : 2.1;
  const drH = big ? 8.4 : 6.4;
  const onR = big ? 3.75 : 2.65;
  const onH = big ? 8.6 : 5.8;

  // Octagonal brick base with white string courses and a dark plinth.
  addCyl(b, style % 2 === 0 ? SB.brick : SB.brickWarm, baseR * 0.97, baseR, baseH, x, y0, z, 8);
  addCyl(b, SB.brickDeep, baseR + 0.16, baseR + 0.24, 0.6, x, y0, z, 8);
  addCyl(b, SB.white, baseR + 0.13, baseR + 0.13, 0.3, x, y0 + baseH * 0.47, z, 8);
  addCyl(b, SB.white, baseR + 0.2, baseR + 0.2, 0.4, x, y0 + baseH - 0.42, z, 8);

  // White corner pilasters on the eight angles of the base (brick piers between the windows).
  for (let k = 0; k < 8; k++) {
    const a = (k * PI) / 4;
    addBox(b, SB.white, big ? 0.44 : 0.36, baseH * 0.84, big ? 0.5 : 0.42,
      x + Math.sin(a) * baseR * 0.955, y0 + baseH * 0.08, z + Math.cos(a) * baseR * 0.955, a);
  }

  // Arched windows with white surrounds on each of the eight facets.
  const faceD = baseR * Math.cos(PI / 8) * 0.96;
  for (let k = 0; k < 8; k++) {
    const a = PI / 8 + (k * PI) / 4;
    addArchedWindow(b, SB.white, SB.glass, big ? 1.45 : 1.1, big ? 2.9 : 2.3, x + Math.sin(a) * faceD, y0 + 1.35, z + Math.cos(a) * faceD, a);
  }

  // Lower kokoshnik tier (white keel gables with coloured glazed inserts and sun rosettes),
  // plus a second staggered tier for the four large churches — the real silhouette shows two
  // overlapping rows of gables below each drum.
  const tierCol = big ? [SB.teal, SB.red, SB.green, SB.greenLight][style % 4] : [SB.green, SB.gold, SB.red, SB.teal][style % 4];
  const kok1Y = y0 + baseH - 0.55;
  addKokoshnikRing(b, SB.white, tierCol, x, kok1Y, z, baseR + 0.14, 8, big ? 3.3 : 2.5, big ? 2.75 : 2.15, PI / 8, 0.46, big ? 0.5 : 0.36);
  if (big) {
    addKokoshnikRing(b, SB.white, style % 2 === 0 ? SB.green : SB.red, x, kok1Y + 1.72, z, baseR - 0.02, 8, 2.6, 2.05, PI / 4, 0.44, 0.4);
  }

  // Octagonal drum with white corner ribs and tall slit windows.
  const drumY = kok1Y + (big ? 2.25 : 1.85);
  addCyl(b, SB.brickWarm, drR * 0.96, drR, drH, x, drumY, z, 8);
  const drumFace = drR * Math.cos(PI / 8) * 0.97;
  for (let k = 0; k < 8; k++) {
    const a = PI / 8 + (k * PI) / 4;
    addBox(b, SB.white, big ? 1.3 : 1.0, big ? 3.0 : 2.3, 0.22, x + Math.sin(a) * (drumFace + 0.02), drumY + drH * 0.3, z + Math.cos(a) * (drumFace + 0.02), a);
    addBox(b, SB.glass, big ? 0.8 : 0.58, big ? 2.45 : 1.85, 0.16, x + Math.sin(a) * (drumFace + 0.14), drumY + drH * 0.3 + 0.15, z + Math.cos(a) * (drumFace + 0.14), a);
    const aV = (k * PI) / 4;
    addCyl(b, SB.white, big ? 0.3 : 0.22, big ? 0.32 : 0.24, drH * 0.96, x + Math.sin(aV) * (drR * 0.9), drumY, z + Math.cos(aV) * (drR * 0.9), 4);
  }
  addCyl(b, SB.white, drR + 0.17, drR + 0.17, 0.42, x, drumY + drH - 0.4, z, 8);

  // Upper kokoshnik tier around the dome's neck.
  const kok2Y = drumY + drH - 0.35;
  addKokoshnikRing(b, SB.white, big ? SB.green : SB.gold, x, kok2Y, z, drR + 0.12, 8, big ? 2.2 : 1.7, big ? 1.75 : 1.35, PI / 8, 0.34, big ? 0.33 : 0.26);

  // Onion dome with a glazed white/gold base ring.
  const onY = drumY + drH + 0.35;
  addCyl(b, SB.white, onR * 0.5, onR * 0.62, 0.5, x, onY - 0.18, z, 12);
  if (big) {
    if (style === 0) addOnionSpiral(b, SB.green, SB.glazeCream, onR, onH, x, onY, z, 16, 2.6, 26);
    else if (style === 1) addOnionDiamond(b, [SB.red, SB.green, SB.glazeCream], onR, onH, x, onY, z, 18, 16);
    else if (style === 2) addOnionSpiral(b, SB.blue, SB.glazeCream, onR, onH, x, onY, z, 18, 1.1, 26);
    else addOnionDiamond(b, [SB.gold, SB.green], onR, onH, x, onY, z, 18, 16);
  } else {
    if (style === 4) addOnionSpiral(b, SB.green, SB.glazeCream, onR, onH, x, onY, z, 14, -2.2, 24);
    else if (style === 5) addOnionBanded(b, [SB.red, SB.gold, SB.red, SB.gold], onR, onH, x, onY, z, 5, 28);
    else if (style === 6) addOnionStriped(b, SB.blue, SB.glazeCream, onR, onH, x, onY, z, 14, 30);
    else addOnionDiamond(b, [SB.greenLight, SB.gold], onR, onH, x, onY, z, 14, 12);
  }

  // Finial: gold ball, stem and Orthodox cross.
  const topY = onY + onH;
  for (let k = 0; k < 8; k++) {
    const a = (k + 0.5) * PI / 4;
    addSphere(b, SB.goldLight, big ? 0.17 : 0.13, x + Math.sin(a) * onR * 0.42, onY + 0.05, z + Math.cos(a) * onR * 0.42, 8, 6);
  }
  addSphere(b, SB.gold, big ? 0.34 : 0.26, x, topY + 0.08, z, 16, 10);
  addCyl(b, SB.goldLight, 0.08, 0.14, big ? 1.5 : 1.1, x, topY + 0.22, z, 6);
  addCross(b, SB.goldLight, x, topY + (big ? 0.45 : 0.35), z, big ? 3.6 : 2.8);
}

function buildSaintBasil(b: Builder): void {
  // ---- Site: granite steps and podium. Overall footprint ~64 x 57 m matches OSM footprint.
  addBox(b, SB.stoneGrey, 64, 0.5, 54, 0, 0, 0);
  addBox(b, SB.cream, 61, 0.6, 51, 0, 0.5, 0);
  addBox(b, SB.white, 58.8, 0.36, 48.8, 0, 1.0, 0);

  const HX = 29, HZ = 24, GY0 = 1.15, GH = 6.85, TOP = GY0 + GH; // gallery 1.15..8.0
  // ---- Ground gallery (gulbishche): brick ring with arched arcade on all four sides.
  addBox(b, SB.brick, HX * 2, GH, 4.8, 0, GY0, -(HZ - 2.4));
  addBox(b, SB.brick, HX * 2, GH, 4.8, 0, GY0, HZ - 2.4);
  addBox(b, SB.brick, 4.8, GH, (HZ - 4.8) * 2, -(HX - 2.4), GY0, 0);
  addBox(b, SB.brick, 4.8, GH, (HZ - 4.8) * 2, HX - 2.4, GY0, 0);
  // Inner core so the gallery does not read as a hollow fence from the air.
  addBox(b, SB.brickDeep, 45, GH, 34, 0, GY0, 0);
  // Plinth, cornices and terrace deck (churches stand on it at TY).
  addBox(b, SB.brickDeep, 58.9, 1.0, 48.9, 0, GY0 - 0.05, 0);
  addBox(b, SB.white, 59.2, 0.16, 49.2, 0, TOP - 0.55, 0);
  addBox(b, SB.tileGreen, 59.0, 0.34, 49.0, 0, TOP - 0.39, 0);
  addBox(b, SB.white, 59.8, 0.52, 49.8, 0, TOP - 0.05, 0);
  addBox(b, SB.cream, 59.4, 0.4, 49.4, 0, TOP + 0.05, 0);
  const TY = TOP + 0.45;

  // Arcade bays on north/south faces (11 bays) and east/west faces (9 bays).
  const nsBays = 11, nsW = (HX * 2) / nsBays;
  for (let i = 0; i < nsBays; i++) {
    const bx = -HX + nsW * (i + 0.5);
    addArchedWindow(b, SB.white, SB.arcade, 2.4, 4.3, bx, 2.0, HZ + 0.01);
    addArchedWindow(b, SB.white, SB.arcade, 2.4, 4.3, bx, 2.0, -(HZ + 0.01), PI);
    if (i > 0) {
      const px = -HX + nsW * i;
      addBox(b, SB.white, 0.7, 6.2, 0.55, px, 1.45, HZ + 0.2);
      addBox(b, SB.white, 0.7, 6.2, 0.55, px, 1.45, -(HZ + 0.2));
    }
  }
  const ewBays = 9, ewW = (HZ * 2) / ewBays;
  for (let i = 0; i < ewBays; i++) {
    const bz = -HZ + ewW * (i + 0.5);
    addArchedWindow(b, SB.white, SB.arcade, 2.4, 4.3, HX + 0.01, 2.0, bz, PI / 2);
    addArchedWindow(b, SB.white, SB.arcade, 2.4, 4.3, -(HX + 0.01), 2.0, bz, -PI / 2);
    if (i > 0) {
      const pz = -HZ + ewW * i;
      addBox(b, SB.white, 0.55, 6.2, 0.7, HX + 0.2, 1.45, pz);
      addBox(b, SB.white, 0.55, 6.2, 0.7, -(HX + 0.2), 1.45, pz);
    }
  }
  // White string course above the arcade.
  addBox(b, SB.white, 58.8, 0.22, 0.34, 0, 5.95, HZ + 0.08);
  addBox(b, SB.white, 58.8, 0.22, 0.34, 0, 5.95, -(HZ + 0.08));
  addBox(b, SB.white, 0.34, 0.22, 48.8, HX + 0.08, 5.95, 0);
  addBox(b, SB.white, 0.34, 0.22, 48.8, -(HX + 0.08), 5.95, 0);
  // White dentil frieze under the cornice.
  for (let x = -28.5; x <= 28.5; x += 1.5) {
    addBox(b, SB.white, 0.55, 0.34, 0.24, x, 7.05, HZ + 0.12);
    addBox(b, SB.white, 0.55, 0.34, 0.24, x, 7.05, -(HZ + 0.12));
  }
  for (let z = -23.5; z <= 23.5; z += 1.5) {
    addBox(b, SB.white, 0.24, 0.34, 0.55, HX + 0.12, 7.05, z);
    addBox(b, SB.white, 0.24, 0.34, 0.55, -(HX + 0.12), 7.05, z);
  }
  // White stone balustrade along the terrace edge, with turned balusters on the cornice.
  for (const sz of [-1, 1]) {
    addBox(b, SB.white, 58.6, 0.16, 0.34, 0, TY + 0.72, sz * (HZ + 0.35));
    addBox(b, SB.white, 58.6, 0.12, 0.3, 0, TY + 0.02, sz * (HZ + 0.35));
    for (let x = -28.6; x <= 28.6; x += 2.6) addBox(b, SB.white, 0.22, 0.66, 0.22, x, TY + 0.12, sz * (HZ + 0.35));
  }
  for (const sx of [-1, 1]) {
    addBox(b, SB.white, 0.34, 0.16, 48.6, sx * (HX + 0.35), TY + 0.72, 0);
    addBox(b, SB.white, 0.3, 0.12, 48.6, sx * (HX + 0.35), TY + 0.02, 0);
    for (let z = -23.4; z <= 23.4; z += 2.6) addBox(b, SB.white, 0.22, 0.66, 0.22, sx * (HX + 0.35), TY + 0.12, z);
  }
  // West portal (faces the Kremlin): white portal, wooden door and a green keel gable.
  addArchedWindow(b, SB.white, SB.door, 2.6, 4.1, -(HX + 0.32), 1.95, 0, -PI / 2);
  addKokoshnikRing(b, SB.white, SB.green, -(HX + 0.1), 6.5, 0, 0, 1, 3.4, 2.05, -PI / 2, 0.42);

  // ---- North porch (main entrance facing Red Square, local -Z) with two tent roofs and steps.
  addBox(b, SB.brick, 15, 7.0, 5.6, 0, 0.55, -(HZ + 2.8));
  addBox(b, SB.brickDeep, 15.2, 0.9, 5.8, 0, 0.55, -(HZ + 2.8));
  addBox(b, SB.white, 15.6, 0.5, 6.2, 0, 7.35, -(HZ + 2.8));
  addArchedWindow(b, SB.white, SB.door, 4.4, 5.5, 0, 1.4, -(HZ + 5.62), PI);
  for (const sx of [-1, 1]) addArchedWindow(b, SB.white, SB.door, 1.9, 3.5, sx * 5.0, 1.4, -(HZ + 5.62), PI);
  addBox(b, SB.stoneGrey, 16.5, 0.28, 1.4, 0, 0.66, -(HZ + 6.4));
  addBox(b, SB.stoneGrey, 17.5, 0.28, 1.4, 0, 0.38, -(HZ + 6.9));
  addBox(b, SB.stoneGrey, 18.5, 0.26, 1.4, 0, 0.12, -(HZ + 7.4));
  for (const sx of [-1, 1]) {
    addPyramid(b, SB.roof, 2.5, 4.2, sx * 4.8, 7.85, -(HZ + 2.8));
    addSphere(b, SB.gold, 0.22, sx * 4.8, 12.15, -(HZ + 2.8), 8, 6);
    addCross(b, SB.goldLight, sx * 4.8, 12.28, -(HZ + 2.8), 1.5);
  }

  // ---- South porch (smaller) with a tent roof.
  addBox(b, SB.brick, 10, 5.7, 4.2, 0, 0.55, HZ + 2.1);
  addBox(b, SB.brickDeep, 10.2, 0.85, 4.4, 0, 0.55, HZ + 2.1);
  addBox(b, SB.white, 10.6, 0.42, 4.8, 0, 6.0, HZ + 2.1);
  addArchedWindow(b, SB.white, SB.door, 3.2, 4.4, 0, 1.15, HZ + 4.22);
  addPyramid(b, SB.roof, 2.6, 3.8, 0, 6.45, HZ + 2.0);
  addSphere(b, SB.gold, 0.2, 0, 10.35, HZ + 2.0, 8, 6);
  addCross(b, SB.goldLight, 0, 10.48, HZ + 2.0, 1.4);

  // ---- Four corner turrets on the gallery corners.
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) {
    addCyl(b, SB.brickWarm, 1.0, 1.2, 4.4, sx * 26.3, TY, sz * 21.3, 8);
    addCyl(b, SB.white, 1.35, 1.45, 0.4, sx * 26.3, TY + 4.2, sz * 21.3, 8);
    addCone(b, SB.roof, 1.45, 3.0, sx * 26.3, TY + 4.6, sz * 21.3, 8);
    addSphere(b, SB.gold, 0.2, sx * 26.3, TY + 7.75, sz * 21.3, 6, 5);
    addCross(b, SB.goldLight, sx * 26.3, TY + 7.88, sz * 21.3, 1.3);
  }

  // ---- Four large diagonal churches and four smaller cardinal churches.
  const largePos: Array<[number, number]> = [[15.4, 11.4], [-15.4, 11.4], [-15.4, -11.4], [15.4, -11.4]];
  for (let i = 0; i < 4; i++) addBasilChurch(b, largePos[i][0], largePos[i][1], TY, i, true);
  const smallPos: Array<[number, number]> = [[22.3, 0], [-22.3, 0], [0, 16.8], [0, -16.8]];
  for (let i = 0; i < 4; i++) addBasilChurch(b, smallPos[i][0], smallPos[i][1], TY, i + 4, false);

  // ---- Central Church of the Intercession: octagonal pillar, three kokoshnik tiers, 31 m tent, gold onion.
  addCyl(b, SB.brick, 6.0, 6.35, 6.0, 0, TY, 0, 8);
  addCyl(b, SB.brickDeep, 6.5, 6.6, 0.6, 0, TY, 0, 8);
  addCyl(b, SB.white, 6.34, 6.42, 0.45, 0, TY + 5.55, 0, 8);
  const cFace = 6.3 * Math.cos(PI / 8) * 0.96;
  for (let k = 0; k < 8; k++) {
    const a = PI / 8 + (k * PI) / 4;
    addArchedWindow(b, SB.white, SB.glass, 2.1, 3.8, Math.sin(a) * cFace, TY + 1.15, Math.cos(a) * cFace, a);
  }
  // Hidden core behind the three stepped kokoshnik tiers.
  addCyl(b, SB.brickDeep, 4.9, 5.1, 6.6, 0, TY + 5.5, 0, 8);
  const tiers: Array<[number, number, number, number, Mat]> = [
    [TY + 5.7, 6.45, 4.9, 3.5, SB.teal],
    [TY + 7.9, 5.75, 4.1, 3.0, SB.red],
    [TY + 9.9, 5.05, 3.35, 2.6, SB.green],
  ];
  for (let t = 0; t < tiers.length; t++) {
    const [cy, rr, ww, hh, inner] = tiers[t];
    addKokoshnikRing(b, SB.white, inner, 0, cy, 0, rr, 8, ww, hh, PI / 8, 0.5, ww * 0.125);
  }

  // Stepped octagonal tent — red brick (as in the photo, NOT green-and-cream stripes), with
  // white limestone trim rings, white hip ribs, a green glazed kokoshnik skirt at its foot and
  // small sun rosettes scattered over the facets.
  const tentY = TY + 12.25;
  const tentRows: Array<[number, number, number, Mat]> = [
    [5.05, 4.55, 4.4, SB.brickWarm], [4.55, 4.05, 4.2, SB.brick], [4.05, 3.52, 4.3, SB.brickWarm],
    [3.52, 2.98, 4.4, SB.brick], [2.98, 2.44, 4.5, SB.brickWarm], [2.44, 1.88, 4.65, SB.brick],
    [1.88, 1.28, 4.65, SB.brickWarm],
  ];
  let ty = tentY;
  for (let i = 0; i < tentRows.length; i++) {
    const [rb, rt, hh, mm] = tentRows[i];
    addCyl(b, mm, rt, rb, hh, 0, ty, 0, 8);
    addCyl(b, SB.white, rb + 0.08, rb + 0.1, 0.17, 0, ty - 0.08, 0, 8);
    ty += hh;
  }
  const tentRadiusAt = (yy: number): number => {
    let y = tentY;
    for (const [rb, rt, hh] of tentRows) {
      if (yy <= y + hh) return rb + (rt - rb) * Math.max(0, (yy - y) / hh);
      y += hh;
    }
    return 1.28;
  };
  // Green glazed kokoshnik skirt at the tent foot (teal gables and sun rosettes).
  addKokoshnikRing(b, SB.white, SB.teal, 0, tentY - 0.35, 0, 5.2, 8, 3.7, 2.2, PI / 8, 0.42, 0.34);
  // White/gold sun rosettes dotted up the tent facets (glazed-brick ornament in the real tent).
  for (const oy of [tentY + 6.3, tentY + 13.4, tentY + 21.0]) {
    const rr = tentRadiusAt(oy);
    for (let k = 0; k < 8; k++) {
      const a = PI / 8 + (k * PI) / 4;
      const dd = rr * Math.cos(PI / 8) + 0.1;
      const rg = new THREE.CircleGeometry(0.3, 10);
      rg.rotateY(a); rg.translate(Math.sin(a) * dd, oy, Math.cos(a) * dd);
      b.add(rg, SB.rosette);
    }
  }
  for (let k = 0; k < 8; k++) {
    const a = (k * PI) / 4;
    addStrut(b, SB.white, 0.15, Math.sin(a) * 5.12, tentY, Math.cos(a) * 5.12, Math.sin(a) * 1.32, ty, Math.cos(a) * 1.32, 5);
  }
  // Small gilded dormer windows ("slukhi") on the tent facets.
  for (const wy of [tentY + 6.2, tentY + 14.2]) {
    const frac = (wy - tentY) / (ty - tentY);
    const rr = 5.05 + (1.28 - 5.05) * frac;
    for (let k = 0; k < 8; k++) {
      const a = PI / 8 + (k * PI) / 4;
      const d = rr * Math.cos(PI / 8) + 0.08;
      addBox(b, SB.white, 1.05, 1.9, 0.24, Math.sin(a) * d, wy, Math.cos(a) * d, a);
      addBox(b, SB.glass, 0.62, 1.4, 0.2, Math.sin(a) * (d + 0.14), wy + 0.15, Math.cos(a) * (d + 0.14), a);
      addPyramid(b, SB.gold, 0.52, 0.75, Math.sin(a) * d, wy + 1.9, Math.cos(a) * d);
    }
  }

  // Top lantern, golden onion, ball and tall Orthodox cross (~65 m total).
  addCyl(b, SB.white, 1.18, 1.32, 2.9, 0, ty, 0, 8);
  addCyl(b, SB.teal, 1.28, 1.4, 0.34, 0, ty + 2.06, 0, 8);
  addCyl(b, SB.teal, 1.36, 1.44, 0.24, 0, ty - 0.05, 0, 8);
  for (let k = 0; k < 8; k++) {
    const a = PI / 8 + (k * PI) / 4;
    const d = 1.3 * Math.cos(PI / 8) + 0.03;
    addBox(b, SB.glass, 0.5, 1.35, 0.14, Math.sin(a) * d, ty + 0.85, Math.cos(a) * d, a);
  }
  addCyl(b, SB.gold, 1.34, 1.5, 0.34, 0, ty + 2.85, 0, 8);
  addCyl(b, SB.white, 1.2, 1.34, 0.32, 0, ty + 3.15, 0, 8);
  const onY = ty + 3.35;
  addCyl(b, SB.gold, 0.72, 0.86, 0.45, 0, onY, 0, 12);
  addOnion(b, SB.gold, 1.85, 4.5, 0, onY + 0.35, 0, 32);
  const topY = onY + 0.35 + 4.5;
  addSphere(b, SB.gold, 0.34, 0, topY + 0.1, 0, 16, 10);
  addCyl(b, SB.goldLight, 0.08, 0.14, 1.2, 0, topY + 0.2, 0, 6);
  addCross(b, SB.goldLight, 0, topY + 0.5, 0, 5.0);
}

// ---------------------------------------------------------------- GUM

function buildGum(b: Builder, rng: Rng): void {
  const L = 236, D = 36, H = 20;
  // Main pale-stucco block and a shallow projecting street gallery.
  addBox(b, C.facadePale, L, H, D, 0, 0, -2);
  addBox(b, C.creamLight, L, H, 4, 0, 0, 18);
  // Plinth, cornice and parapet.
  addBox(b, C.cream, L + 0.8, 0.9, D + 4.8, 0, 0, 0);
  addBox(b, C.white, L + 1.4, 0.85, D + 5.4, 0, 19.4, 0);
  addBox(b, C.white, L + 1.0, 1.1, 0.7, 0, 20.25, 20.2);
  addBox(b, C.white, L + 1.0, 1.1, 0.7, 0, 20.25, -20.2);
  // Dark flat roof deck (the three glass barrel vaults rise from it).
  addBox(b, C.slate, L - 1, 0.4, D - 1, 0, H, -2);

  // Three long glass barrel vaults with white ribs and small lamp cupolas.
  const vaultZ = [-12.4, -2, 8.4];
  for (let v = 0; v < 3; v++) {
    const zv = vaultZ[v];
    const g = new THREE.CylinderGeometry(4.5, 4.5, 202, 14, 1, true, 0, PI);
    g.rotateZ(PI / 2);
    g.translate(0, H, zv);
    b.add(g, C.glassBlue);
    // two edge beams and a ridge beam
    addBox(b, C.white, 202, 0.55, 0.5, 0, H - 0.05, zv - 4.5);
    addBox(b, C.white, 202, 0.55, 0.5, 0, H - 0.05, zv + 4.5);
    addBox(b, C.white, 202, 0.35, 0.35, 0, H + 4.35, zv);
    for (let x = -96; x <= 96; x += 16) {
      const rib = new THREE.TorusGeometry(4.56, 0.15, 4, 12, PI);
      rib.rotateY(PI / 2);
      rib.translate(x, H, zv);
      b.add(rib, C.white);
    }
    for (let x = -70; x <= 70; x += 35) {
      addCyl(b, C.glassLight, 0.95, 1.25, 1.15, x, H + 4.35, zv, 8);
      addSphere(b, C.glassLight, 1.05, x, H + 5.5, zv, 8, 5, 0.8);
      addCyl(b, C.white, 0.22, 0.3, 0.7, x, H + 6.3, zv, 6);
    }
  }

  // Front arcade: 22 rhythmic bays, each with big shop arch and two tiers of windows.
  const bays = 22;
  const bayW = 228 / bays;
  for (let i = 0; i < bays; i++) {
    const x = -114 + bayW * (i + 0.5);
    addArchedWindow(b, C.white, C.window, 5.2, 7.4, x, 0.7, 20.0);
    addArchedWindow(b, C.white, C.window, 3.3, 4.0, x, 10.35, 20.0);
    addWindow(b, C.white, C.window, 2.9, 2.5, x, 16.0, 20.0);
    // slim white pilasters between the bays
    if (i > 0) {
      const px = -114 + bayW * i;
      addBox(b, C.white, 0.62, 18.6, 0.36, px, 0.6, 20.15);
      addBox(b, C.white, 0.95, 0.44, 0.5, px, 19.0, 20.2);
    }
  }

  // Two rows of simple windows on the backs and ends (cheap boxes, still detailed).
  for (let i = 0; i < bays; i++) {
    const x = -114 + bayW * (i + 0.5);
    addWindow(b, C.white, C.window, 3.1, 4.4, x, 10.6, -20.0, PI);
    addWindow(b, C.white, C.window, 3.1, 4.4, x, 15.3, -20.0, PI);
  }
  for (let side = -1; side <= 1; side += 2) {
    const xx = side * 118;
    for (let k = 0; k < 4; k++) {
      const zz = -15 + k * 9;
      addWindow(b, C.white, C.window, 3.0, 4.6, xx, 10.2, zz, side * PI / 2);
      addWindow(b, C.white, C.window, 3.0, 4.6, xx, 15.4, zz, side * PI / 2);
    }
  }

  // Central attic pavilion: white pediment, gold band, small flanking obelisks.
  addBox(b, C.white, 28, 4.6, 2.0, 0, 20.7, 20.0);
  addBox(b, C.gold, 16.0, 0.9, 0.5, 0, 21.6, 21.15);
  addBox(b, C.white, 20.0, 1.05, 0.6, 0, 23.2, 20.9);
  const ped = new THREE.Shape();
  ped.moveTo(-11, 0); ped.lineTo(11, 0); ped.lineTo(0, 4.0); ped.closePath();
  const pg = new THREE.ExtrudeGeometry(ped, { depth: 1.4, bevelEnabled: false, curveSegments: 1 });
  pg.translate(0, 24.15, 19.9);
  b.add(pg, C.white);
  addBox(b, C.gold, 3.0, 1.5, 0.45, 0, 24.8, 21.25);
  addSphere(b, C.goldLight, 0.55, 0, 26.55, 21.2, 8, 6);
  for (const sx of [-1, 1]) {
    addCyl(b, C.white, 0.55, 0.75, 2.6, sx * 11.6, 20.6, 20.7, 8);
    addSphere(b, C.gold, 0.7, sx * 11.6, 23.5, 20.7, 10, 6);
  }

  // Central steps and a line of slender street lamps along the facade.
  addBox(b, C.whiteWarm, 24, 0.25, 1.2, 0, 0, 20.6);
  addBox(b, C.whiteWarm, 22, 0.25, 1.2, 0, 0, 21.8);
  addBox(b, C.whiteWarm, 20, 0.25, 1.2, 0, 0, 23.0);
  for (let i = 0; i < 12; i++) addLampPost(b, -110 + i * 20, 22.8, 5.2);

  // A few leafy trees in planters soften the street front.
  for (let i = 0; i < 8; i++) {
    const x = -91 + i * 26 + (i % 2 ? 3 : 0);
    addBox(b, C.cream, 2.1, 0.55, 2.1, x, 0, 25.5);
    addTree(b, x, 25.5, 0.72, i);
  }
}

// ---------------------------------------------------------------- Historical Museum

function addPediment(b: Builder, mat: Mat, width: number, height: number, depth: number, x: number, y0: number, z: number): void {
  const sh = new THREE.Shape();
  sh.moveTo(-width / 2, 0);
  sh.lineTo(width / 2, 0);
  sh.lineTo(0, height);
  sh.closePath();
  const g = new THREE.ExtrudeGeometry(sh, { depth, bevelEnabled: false, curveSegments: 1 });
  g.translate(x, y0, z);
  b.add(g, mat);
}

function addMedallion(b: Builder, mat: Mat, r: number, x: number, y: number, z: number): void {
  const g = new THREE.CircleGeometry(r, 18);
  g.translate(x, y, z);
  b.add(g, mat);
}

function buildHistoricalMuseum(b: Builder, rng: Rng): void {
  // Main red-brick body, 84 m wide and 34 m deep.
  addBox(b, C.brick, 84, 24, 34, 0, 0, -13);
  addBox(b, C.brickDark, 85.2, 1.2, 35, 0, 0, -13);
  addBox(b, C.white, 84.6, 0.7, 34.6, 0, 23.2, -13);
  // Rear side pavilions bring the footprint to roughly 100 x 70 m.
  for (const sx of [-1, 1]) {
    addBox(b, C.brick, 8, 20, 24, sx * 46, 0, -16);
    addBox(b, C.white, 8.5, 0.5, 24.5, sx * 46, 19.4, -16);
    addGableRoof(b, C.roofGreen, 8, 24, 4.1, sx * 46, 20, -16);
    for (const zz of [-27.3, -4.7]) addBox(b, C.white, 0.6, 20.0, 0.6, sx * 50.0, 0, zz);
  }
  // Patterned main roof: alternating dark/light green strips with a gilded ridge.
  for (let i = 0; i < 8; i++) {
    addGableRoof(b, i % 2 === 0 ? C.roofGreen : C.roofGreenLight, 10.5, 34, 6.6, -36.75 + i * 10.5, 24, -13);
    addBox(b, C.goldDark, 10.5, 0.28, 0.36, -36.75 + i * 10.5, 30.35, -13);
  }
  addBox(b, C.goldDark, 84, 0.5, 0.55, 0, 30.15, -13);
  // White cresting along the front and back cornice.
  for (let i = 0; i < 19; i++) {
    const x = -40.5 + i * 4.5;
    addBox(b, C.white, 1.25, 1.05, 0.55, x, 24.05, 4.06);
  }
  for (let i = 0; i < 19; i++) {
    const x = -40.5 + i * 4.5;
    addBox(b, C.white, 1.2, 0.85, 0.5, x, 24.05, -30.1);
  }
  // Front towers at the corners of the facade: brick shafts with white pilasters.
  for (const sx of [-1, 1]) {
    const tx = sx * 35.5, tz = 8.5;
    addBox(b, C.brick, 12, 30, 12, tx, 0, tz);
    addBox(b, C.brickDark, 12.5, 1.1, 12.5, tx, 0, tz);
    addBox(b, C.white, 12.8, 0.6, 12.8, tx, 13.0, tz);
    addBox(b, C.white, 12.8, 0.65, 12.8, tx, 29.3, tz);
    for (const ax of [-1, 1]) for (const az of [-1, 1]) {
      addBox(b, C.stalinLight, 0.85, 27.4, 0.85, tx + ax * 5.75, 1.4, tz + az * 5.75);
    }
    for (const wy of [7.2, 18.0]) {
      addArchedWindow(b, C.white, C.window, 1.9, 4.3, tx, wy, tz + 6.0);
      addArchedWindow(b, C.white, C.window, 1.9, 4.3, tx + sx * 6.0, wy, tz, sx * PI / 2);
      addArchedWindow(b, C.white, C.window, 1.6, 3.6, tx - sx * 6.0, wy, tz, -sx * PI / 2);
    }
    addBox(b, C.white, 12.5, 0.55, 12.5, tx, 15.0, tz);
    // Stepped tent crown
    addBox(b, C.brick, 9.4, 5.3, 9.4, tx, 30.0, tz);
    addBox(b, C.white, 9.9, 0.5, 9.9, tx, 29.95, tz);
    addBox(b, C.white, 9.9, 0.5, 9.9, tx, 34.85, tz);
    addPyramid(b, C.roofGreen, 4.95, 4.8, tx, 35.35, tz);
    addBox(b, C.stalinLight, 2.5, 1.2, 2.5, tx, 40.15, tz);
    addPyramid(b, C.roofGreen, 1.8, 3.7, tx, 41.35, tz);
    addSphere(b, C.gold, 0.45, tx, 45.3, tz, 8, 6);
    addCyl(b, C.goldLight, 0.12, 0.12, 1.1, tx, 45.4, tz, 6);
    addPyramid(b, C.roofGreen, 0.4, 0.8, tx, 46.5, tz);
  }
  // Rear corner turrets and their little tents.
  for (const sx of [-1, 1]) {
    const tx = sx * 44.5, tz = -47.0;
    addBox(b, C.brick, 8, 21, 8, tx, 0, tz);
    addBox(b, C.white, 8.6, 0.55, 8.6, tx, 20.5, tz);
    addPyramid(b, C.roofGreen, 4.3, 6.3, tx, 21.0, tz);
    addSphere(b, C.gold, 0.32, tx, 27.6, tz, 8, 6);
  }
  // Front windows of the main body, flanking the central risalit.
  for (const sx of [-1, 1]) {
    for (const wx of [18.0, 22.4, 26.9]) {
      addArchedWindow(b, C.white, C.window, 1.9, 4.3, sx * wx, 16.4, 4.0);
      addWindow(b, C.white, C.window, 1.9, 3.5, sx * wx, 6.3, 4.0);
    }
  }
  // Central projecting risalit with the great portal and a small tent turret.
  addBox(b, C.brick, 30, 27, 10, 0, 0, 9);
  addBox(b, C.brickDark, 31.1, 1.1, 11.1, 0, 0, 9);
  addBox(b, C.white, 30.8, 0.65, 10.8, 0, 26.4, 9);
  addGableRoof(b, C.roofGreen, 30, 10, 4.2, 0, 27, 9);
  addBox(b, C.brick, 7, 7, 7, 0, 27, 9);
  addBox(b, C.white, 7.6, 0.45, 7.6, 0, 33.7, 9);
  addPyramid(b, C.roofGreen, 3.85, 5.2, 0, 34.1, 9);
  addSphere(b, C.gold, 0.45, 0, 39.45, 9, 8, 6);
  addCyl(b, C.goldLight, 0.12, 0.12, 1.0, 0, 39.5, 9, 6);
  addArchedWindow(b, C.white, C.window, 5.0, 8.6, 0, 0.8, 14.0);
  for (const sx of [-1, 1]) {
    addBox(b, C.white, 0.85, 24.5, 0.6, sx * 14.4, 1.2, 14.15);
    addBox(b, C.white, 0.7, 22.0, 0.5, sx * 6.3, 1.5, 14.15);
    addArchedWindow(b, C.white, C.window, 2.0, 4.0, sx * 9.7, 5.5, 14.0);
    addArchedWindow(b, C.white, C.window, 2.0, 4.4, sx * 9.7, 16.0, 14.0);
    addWindow(b, C.white, C.window, 1.7, 2.8, sx * 9.7, 22.3, 14.0);
  }
  // White portal surround + small gable over the doorway.
  archAt(b, C.stalinLight, 7.2, 10.8, 0, 0.5, 14.0, 0, 0.36);
  addArchedWindow(b, C.white, C.window, 5.0, 8.6, 0, 0.8, 14.0);
  addBox(b, C.whiteWarm, 22, 0.9, 2.7, 0, 0, 15.7);
  addBox(b, C.whiteWarm, 20, 0.6, 2.2, 0, 0, 16.8);
  addBox(b, C.whiteWarm, 18, 0.35, 1.8, 0, 0, 17.8);
  // Side windows (east / west faces).
  for (const sx of [-1, 1]) {
    for (const wz of [0.3]) {
      addArchedWindow(b, C.white, C.window, 1.9, 4.3, sx * 42.0, 16.4, wz, sx * PI / 2);
      addWindow(b, C.white, C.window, 1.9, 3.5, sx * 42.0, 6.3, wz, sx * PI / 2);
    }
  }
  // Rear (north) facade windows of the main block.
  for (const wx of [-32, -21, -10, 0, 10, 21, 32]) {
    addArchedWindow(b, C.white, C.window, 1.9, 4.3, wx, 16.4, -30.0, PI);
    addWindow(b, C.white, C.window, 1.9, 3.5, wx, 6.3, -30.0, PI);
  }
  // Rear palace hall extends the depth to ~70 m (z from -52 to +18.7).
  addBox(b, C.brick, 80, 20, 22, 0, 0, -41);
  addBox(b, C.brickDark, 81, 1.2, 22.6, 0, 0, -41);
  addBox(b, C.white, 80.6, 0.55, 22.6, 0, 19.5, -41);
  addGableRoof(b, C.roofGreen, 80, 22, 5.2, 0, 20, -41);
  for (const wx of [-30, -18, -6, 6, 18, 30]) {
    addArchedWindow(b, C.white, C.window, 2.0, 4.6, wx, 11.5, -52.0, PI);
    addWindow(b, C.white, C.window, 1.9, 3.2, wx, 4.0, -52.0, PI);
  }
  for (const sx of [-1, 1]) addBox(b, C.white, 1.1, 19.0, 0.6, sx * 39.4, 0.7, -52.1);
}

// ---------------------------------------------------------------- Christ the Saviour

function buildChristSaviour(b: Builder): void {
  // Wide white podium and a broad flight of steps to the south.
  addBox(b, C.whiteWarm, 74, 3.4, 64, 0, 0, 0);
  addBox(b, C.white, 72, 1.6, 62, 0, 3.4, 0);
  addBox(b, C.white, 64, 0.45, 52, 0, 5.0, 0);
  for (let i = 0; i < 6; i++) {
    addBox(b, C.white, 16 + i * 1.4, 0.8 * (i + 1), 1.1, 0, 0, 35.0 - i * 1.08);
  }
  // Main white cube, 60 x 48 m, 45 m high.
  addBox(b, C.white, 60, 45, 48, 0, 5, 0);
  addBox(b, C.whiteWarm, 61.2, 1.8, 49.2, 0, 5, 0);
  addBox(b, C.whiteWarm, 61.2, 0.7, 49.2, 0, 48.0, 0);
  addBox(b, C.white, 61.6, 1.3, 49.6, 0, 48.7, 0);
  // Grand arched windows in two rows (upper row: four broad arches).
  for (const wx of [-18, -9, 9, 18]) {
    addArchedWindow(b, C.white, C.window, 4.3, 12.0, wx, 31.5, 24.0);
    addArchedWindow(b, C.white, C.window, 4.3, 9.5, wx, 8.0, 24.0);
  }
  // Engaged white pilasters break up the long facades.
  for (const wx of [-27.5, -22.3, -13.5, -4.5, 4.5, 13.5, 22.3, 27.5]) {
    addBox(b, C.whiteWarm, 1.1, 41.0, 0.5, wx, 6.5, 24.15);
    addBox(b, C.whiteWarm, 1.1, 41.0, 0.5, wx, 6.5, -24.15);
  }
  // Side facades (east / west): three tall arches per row.
  for (const sx of [-1, 1]) {
    for (const wz of [-15, 0, 15]) {
      addArchedWindow(b, C.white, C.window, 4.0, 11.0, sx * 30.0, 32.0, wz, sx * PI / 2);
      addArchedWindow(b, C.white, C.window, 4.0, 8.8, sx * 30.0, 8.5, wz, sx * PI / 2);
    }
    addBox(b, C.whiteWarm, 0.5, 41, 1.0, sx * 30.15, 6.5, -19.5);
    addBox(b, C.whiteWarm, 0.5, 41, 1.0, sx * 30.15, 6.5, 19.5);
  }
  // Rear facade.
  for (const wx of [-18, -9, 0, 9, 18]) addArchedWindow(b, C.white, C.window, 4.3, 12.0, wx, 31.5, -24.0, PI);
  for (const wx of [-18, -9, 9, 18]) addArchedWindow(b, C.white, C.window, 4.3, 9.5, wx, 8.0, -24.0, PI);

  // South portico: massive block, portal, four columns, entablature and pediment.
  addBox(b, C.white, 20, 22, 5, 0, 5, 26.5);
  addArchedWindow(b, C.white, C.window, 9.0, 14.5, 0, 5.0, 29.0);
  archAt(b, C.whiteWarm, 11.0, 17.6, 0, 5.0, 29.02, 0, 0.18);
  for (const cx of [-8.6, -5.85, 5.85, 8.6]) {
    addCyl(b, C.whiteWarm, 0.48, 0.6, 18.3, cx, 5.0, 29.15, 10);
    addBox(b, C.white, 1.4, 0.6, 1.4, cx, 5.0, 29.15);
    addBox(b, C.white, 1.5, 0.65, 1.5, cx, 22.7, 29.15);
  }
  addBox(b, C.white, 21.6, 2.0, 6.5, 0, 27.0, 27.0);
  addPediment(b, C.white, 21.6, 4.4, 2.2, 0, 29.0, 29.5);
  addMedallion(b, C.gold, 1.2, 0, 31.0, 31.72);
  addBox(b, C.whiteWarm, 21.6, 0.6, 2.6, 0, 29.0, 29.55);

  // Central drum with twelve tall arched windows and a gilded cornice.
  addCyl(b, C.white, 13.5, 13.8, 14.0, 0, 50.0, 0, 16);
  addCyl(b, C.whiteWarm, 14.0, 14.0, 0.7, 0, 50.0, 0, 16);
  addCyl(b, C.gold, 14.1, 14.1, 0.45, 0, 62.9, 0, 16);
  addCyl(b, C.white, 14.3, 14.3, 0.8, 0, 63.3, 0, 16);
  for (let k = 0; k < 12; k++) {
    const a = (k * TAU) / 12;
    const x = Math.sin(a) * 13.35, z = Math.cos(a) * 13.35;
    addArchedWindow(b, C.white, C.window, 2.5, 7.2, x, 53.3, z, a);
  }
  // Giant central gold onion dome, lantern and 10.8 m cross.
  addOnion(b, C.gold, 17.2, 21.2, 0, 64.2, 0, 24);
  addCyl(b, C.white, 3.2, 3.4, 4.2, 0, 85.4, 0, 12);
  addCyl(b, C.gold, 3.7, 3.7, 0.45, 0, 89.4, 0, 12);
  addOnion(b, C.gold, 3.35, 4.3, 0, 89.4, 0, 16);
  addSphere(b, C.goldLight, 0.42, 0, 93.75, 0, 8, 6);
  addCross(b, C.goldLight, 0, 94.05, 0, 10.8);

  // Four smaller gold onion domes on white drums at the roof corners.
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) {
    const x = sx * 20.5, z = sz * 15.5;
    addCyl(b, C.white, 4.2, 4.5, 8.0, x, 50.0, z, 12);
    addCyl(b, C.gold, 4.5, 4.5, 0.35, x, 57.6, z, 12);
    for (let k = 0; k < 4; k++) {
      const a = (k * PI) / 2;
      addArchedWindow(b, C.white, C.window, 1.4, 3.0, x + Math.sin(a) * 4.25, 52.2, z + Math.cos(a) * 4.25, a);
    }
    addOnion(b, C.gold, 4.95, 7.0, x, 58.0, z, 16);
    addSphere(b, C.goldLight, 0.22, x, 65.05, z, 8, 6);
    addCross(b, C.goldLight, x, 65.15, z, 4.4);
  }
}

// ---------------------------------------------------------------- Bolshoi Theatre

function addHorse(b: Builder, x: number, y0: number, z: number): void {
  // Body, neck, head, four legs, tail: a compact bronze silhouette.
  addBox(b, C.bronze, 0.7, 0.95, 2.0, x, y0 + 0.85, z);
  const neck = new THREE.BoxGeometry(0.5, 1.35, 0.62);
  neck.rotateX(-0.5);
  neck.translate(x, y0 + 1.95, z + 0.92);
  b.add(neck, C.bronze);
  addBox(b, C.bronze, 0.4, 0.42, 0.78, x, y0 + 2.42, z + 1.3);
  for (const lx of [-0.24, 0.24]) {
    addBox(b, C.bronze, 0.17, 1.0, 0.17, x + lx, y0, z - 0.68);
    addBox(b, C.bronze, 0.17, 1.0, 0.17, x + lx, y0, z + 0.68);
  }
  const tail = new THREE.BoxGeometry(0.2, 0.95, 0.22);
  tail.rotateX(0.55);
  tail.translate(x, y0 + 1.2, z - 1.14);
  b.add(tail, C.bronze);
}

function buildBolshoi(b: Builder): void {
  // Main theatre volume (cream stone, 92 x 46 m footprint, 28 m tall).
  addBox(b, C.creamLight, 92, 28, 46, 0, 0, -8);
  addBox(b, C.cream, 93.4, 7.2, 47.4, 0, 0, -8);
  addBox(b, C.white, 94.4, 0.8, 48.4, 0, 6.9, -8);
  addBox(b, C.white, 95.2, 0.85, 49.2, 0, 27.2, -8);
  addBox(b, C.white, 94.0, 0.5, 48.0, 0, 14.0, -8);
  // Dark, slightly raised roof and its central ridge.
  addBox(b, C.roofDark, 90, 1.2, 44, 0, 28.0, -8);
  addGableRoof(b, C.roofDark, 86, 41, 5.0, 0, 29.0, -8);
  addBox(b, C.roofDark, 78, 0.5, 1.2, 0, 33.8, -8);
  // Rusticated ground floor doors and windows on the wings (front face z=15).
  for (const sx of [-1, 1]) {
    for (const wx of [29.5, 36.4, 43.0]) {
      addArchedWindow(b, C.white, C.window, 2.2, 4.8, sx * wx, 8.0, 15.0);
      addWindow(b, C.white, C.window, 2.1, 3.4, sx * wx, 16.0, 15.0);
      addWindow(b, C.white, C.window, 2.1, 2.4, sx * wx, 22.2, 15.0);
    }
    for (const wx of [25.6, 32.9, 40.0, 45.3]) {
      addBox(b, C.white, 0.8, 20.0, 0.4, sx * wx, 7.3, 15.15);
    }
  }
  // Side elevations (east / west).
  for (const sx of [-1, 1]) {
    for (const wz of [-23, -11, 1, 9]) {
      addArchedWindow(b, C.white, C.window, 2.2, 4.8, sx * 46.0, 8.0, wz, sx * PI / 2);
      addWindow(b, C.white, C.window, 2.1, 3.4, sx * 46.0, 16.0, wz, sx * PI / 2);
    }
    addBox(b, C.white, 0.4, 20.0, 0.8, sx * 46.15, 7.3, -8);
  }
  // Rear facade: simpler rows of windows and a central shallow apse.
  for (const wx of [-33, -22, -11, 0, 11, 22, 33]) {
    addWindow(b, C.white, C.window, 2.2, 4.2, wx, 16.2, -31.0, PI);
    addWindow(b, C.white, C.window, 2.2, 4.2, wx, 8.4, -31.0, PI);
  }
  addBox(b, C.creamLight, 22, 16, 3.0, 0, 0, -32.4);
  addBox(b, C.white, 22.5, 0.6, 3.4, 0, 15.5, -32.4);

  // Eight-column south portico on a stylobate.
  addBox(b, C.whiteWarm, 50, 2.5, 13, 0, 0, 20.5);
  addBox(b, C.white, 47, 0.8, 11, 0, 2.5, 20.5);
  for (let i = 0; i < 8; i++) {
    const cx = -21 + i * 6;
    addBox(b, C.white, 2.15, 0.5, 2.15, cx, 3.3, 23.0);
    addCyl(b, C.white, 0.82, 1.05, 15.0, cx, 3.8, 23.0, 12);
    addBox(b, C.white, 2.15, 0.55, 2.15, cx, 18.8, 23.0);
  }
  addBox(b, C.white, 48.2, 2.8, 10.8, 0, 19.35, 20.3);
  addBox(b, C.white, 48.8, 0.35, 11.4, 0, 22.15, 20.3);
  // Row of small frieze blocks
  for (let i = 0; i < 14; i++) addBox(b, C.creamLight, 1.3, 1.0, 0.3, -22.5 + i * 3.46, 20.4, 25.75);
  addGableRoof(b, C.white, 50, 11.2, 8.4, 0, 21.5, 20.4);
  addPediment(b, C.white, 46, 8.4, 2.4, 0, 21.5, 25.5);
  addMedallion(b, C.gold, 1.5, 0, 25.6, 27.95);
  const wreath = new THREE.TorusGeometry(1.95, 0.22, 5, 18);
  wreath.translate(0, 25.6, 27.96);
  b.add(wreath, C.gold);
  // Broad flight of steps.
  for (let i = 0; i < 4; i++) {
    addBox(b, C.white, 44 - i * 2, 0.55 * (i + 1), 1.4, 0, 0, 29.0 - i * 1.2);
  }

  // Bronze Apollo quadriga above the pediment: four horses, chariot, lyre-bearer.
  const qy = 29.9, qz = 20.4;
  addBox(b, C.bronzeLight, 13.4, 0.5, 4.2, 0, qy, qz);
  for (let i = 0; i < 4; i++) addHorse(b, -4.2 + i * 2.8, qy + 0.5, qz + 0.45);
  addBox(b, C.bronze, 2.6, 1.15, 1.6, 0, qy + 0.5, qz - 1.25);
  for (const wx of [-1.45, 1.45]) {
    const wheel = new THREE.CylinderGeometry(0.9, 0.9, 0.28, 12, 1, false);
    wheel.rotateZ(PI / 2);
    wheel.translate(wx, qy + 1.4, qz - 1.25);
    b.add(wheel, C.bronze);
  }
  addCyl(b, C.bronze, 0.3, 0.44, 2.5, 0, qy + 1.5, qz - 1.25, 8);
  addSphere(b, C.bronze, 0.36, 0, qy + 4.2, qz - 1.25, 8, 6);
  for (const ax of [-1, 1]) {
    const arm = new THREE.BoxGeometry(0.2, 0.2, 1.6);
    arm.rotateX(-0.55);
    arm.translate(ax * 0.42, qy + 3.25, qz - 0.55);
    b.add(arm, C.bronze);
  }
  const lyre = new THREE.TorusGeometry(0.55, 0.1, 4, 12);
  lyre.translate(0, qy + 4.95, qz - 0.4);
  b.add(lyre, C.bronzeLight);
  addBox(b, C.bronzeLight, 0.12, 0.9, 0.12, 0, qy + 4.4, qz - 0.4);
}

// ---------------------------------------------------------------- Moscow State University

function buildMSU(b: Builder, rng: Rng): void {
  const ZC = -4;
  const tiers = [
    { hw: 28, y0: 0, y1: 70, z0: -39, z1: 31, cols: [-20, -10, 0, 10, 20], zcols: [-30, -17, -4, 9, 22], rows: [8, 20, 32, 44, 56] },
    { hw: 23, y0: 70, y1: 125, z0: -27, z1: 19, cols: [-15, -5, 5, 15], zcols: [-20, -8, 4, 12], rows: [76, 89, 102, 115] },
    { hw: 18, y0: 125, y1: 170, z0: -22, z1: 14, cols: [-10.5, 0, 10.5], zcols: [-13, 0, 13], rows: [131, 143, 155] },
    { hw: 13, y0: 170, y1: 210, z0: -17, z1: 9, cols: [-6.5, 6.5], zcols: [-8, 0, 8], rows: [176, 188, 200] },
    { hw: 8, y0: 210, y1: 240, z0: -12, z1: 4, cols: [0], zcols: [0], rows: [214, 226] },
  ];
  for (let i = 0; i < tiers.length; i++) {
    const t = tiers[i];
    const w = t.hw * 2, d = t.z1 - t.z0, zc = (t.z0 + t.z1) / 2;
    addBox(b, C.stalin, w, t.y1 - t.y0, d, 0, t.y0, zc);
    // dark red/brown granite accent bands at each setback
    addBox(b, C.brickDark, w + 1.0, i === 0 ? 2.0 : 1.0, d + 1.0, 0, t.y0, zc);
    addBox(b, C.stalinLight, w + 0.7, 0.7, d + 0.7, 0, t.y1 - 0.7, zc);
    // corner ribs and a belt course
    for (const sx of [-1, 1]) for (const sz of [-1, 1]) {
      addBox(b, C.stalinLight, 2.2, t.y1 - t.y0 - 1.4, 2.2, sx * (t.hw - 0.8), t.y0 + 0.7, zc + sz * (d / 2 - 0.8));
    }
    addBox(b, C.stalinLight, w + 0.5, 0.5, d + 0.5, 0, (t.y0 + t.y1) / 2, zc);
    // window grids on all four faces
    for (const y of t.rows) {
      for (const x of t.cols) {
        addWindow(b, C.stalinLight, C.window, 2.6, 4.3, x, y, t.z1, 0);
        addWindow(b, C.stalinLight, C.window, 2.6, 4.3, x, y, t.z0, PI);
      }
      for (const z of t.zcols) {
        addWindow(b, C.stalinLight, C.window, 2.4, 4.2, t.hw, y, z, PI / 2);
        addWindow(b, C.stalinLight, C.window, 2.4, 4.2, -t.hw, y, z, -PI / 2);
      }
    }
  }

  // Front wings: broad stepped slabs reaching x = +/- 89, z = +115.
  for (const sx of [-1, 1]) {
    addBox(b, C.stalin, 61, 42, 135, sx * 58.5, 0, 47.5);
    addBox(b, C.brickDark, 62, 2.0, 136, sx * 58.5, 0, 47.5);
    addBox(b, C.stalinLight, 50, 10, 95, sx * 60, 42, 47.5);
    addBox(b, C.stalin, 34, 8, 60, sx * 60, 52, 47.5);
    addBox(b, C.stalinLight, 35, 0.7, 61, sx * 60, 59.2, 47.5);
    addBox(b, C.stalinLight, 62, 0.7, 136, sx * 58.5, 41.4, 47.5);
    // south wing ends (z = 115) with rhythmic windows
    for (const x of [35, 43, 51, 59, 67, 75, 83]) {
      for (const y of [6, 15, 24, 33]) addWindow(b, C.stalinLight, C.window, 2.5, 4.2, sx * x, y, 115, 0);
    }
    // outer long sides
    for (const z of [-14, -2, 10, 22, 34, 46, 58, 70, 82, 94, 106]) {
      for (const y of [6, 15, 24, 33]) addWindow(b, C.stalinLight, C.window, 2.3, 4.0, sx * 89, y, z, sx * PI / 2);
    }
    // vertical ribs on the wing end
    for (const x of [30, 39, 47, 55, 63, 71, 79, 87]) addBox(b, C.stalinLight, 0.85, 41, 0.45, sx * x, 1.2, 115.1);
    // corner tower standing at the front end of each wing
    const tx = sx * 80, tz = 100;
    addBox(b, C.stalin, 16, 66, 16, tx, 0, tz);
    addBox(b, C.stalinLight, 16.9, 0.9, 16.9, tx, 65, tz);
    addBox(b, C.stalin, 12, 18, 12, tx, 66, tz);
    addBox(b, C.stalinLight, 12.8, 0.7, 12.8, tx, 83.4, tz);
    addBox(b, C.stalinLight, 8.6, 12, 8.6, tx, 84, tz);
    addBox(b, C.stalinLight, 9.2, 0.7, 9.2, tx, 95.4, tz);
    addCyl(b, C.stalinLight, 4.3, 6.1, 4.0, tx, 96.1, tz, 8);
    addCone(b, C.stalinLight, 5.5, 14.0, tx, 100.1, tz, 8);
    addSphere(b, C.gold, 0.55, tx, 114.4, tz, 8, 6);
    addCyl(b, C.goldLight, 0.1, 0.1, 4.3, tx, 114.4, tz, 6);
    for (const x of [-4.2, 4.2]) for (const y of [8, 20, 32, 44, 56]) addWindow(b, C.stalinLight, C.window, 2.1, 3.6, tx + x, y, tz + 8.0, 0);
    for (const z of [-4.2, 4.2]) for (const y of [8, 20, 32, 44, 56]) addWindow(b, C.stalinLight, C.window, 2.1, 3.6, tx + sx * 8.0, y, tz + z, sx * PI / 2);
    // wings' inner end faces get a few tall windows too
    for (const x of [35, 47, 59, 71]) for (const y of [8, 20]) addWindow(b, C.stalinLight, C.window, 2.5, 4.0, sx * x, y, -20, PI);
  }

  // Rear wings and the rear block complete the ~240 m deep stepped base.
  for (const sx of [-1, 1]) {
    addBox(b, C.stalin, 40, 36, 95, sx * 50, 0, -77.5);
    addBox(b, C.brickDark, 41, 1.8, 96, sx * 50, 0, -77.5);
    addBox(b, C.stalinLight, 30, 8, 70, sx * 50, 36, -77.5);
    addBox(b, C.stalinLight, 40.6, 0.7, 95.6, sx * 50, 35.4, -77.5);
    for (const x of [40, 50, 60]) for (const y of [5, 15, 25]) addWindow(b, C.stalinLight, C.window, 2.5, 4.0, sx * x, y, -125, PI);
    for (const z of [-112, -97, -82, -67, -52]) for (const y of [6, 17, 28]) addWindow(b, C.stalinLight, C.window, 2.3, 4.0, sx * 70, y, z, sx * PI / 2);
  }
  addBox(b, C.stalin, 46, 58, 30, 0, 0, -62);
  addBox(b, C.stalinLight, 32, 16, 24, 0, 58, -62);
  addBox(b, C.stalinLight, 33, 0.7, 25, 0, 73.3, -62);
  addCyl(b, C.stalinLight, 3.2, 5.2, 3.0, 0, 74, -62, 8);
  addCone(b, C.stalinLight, 4.8, 12, 0, 77, -62, 8);
  addSphere(b, C.gold, 0.45, 0, 88.5, -62, 8, 6);
  for (const x of [-15, -5, 5, 15]) for (const y of [8, 22, 36, 48]) addWindow(b, C.stalinLight, C.window, 2.5, 4.2, x, y, -77, PI);

  // Four corner turret clusters around the upper tiers (classic Stalinist crown).
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) {
    const c2x = sx * 21.3, c2z = ZC + sz * 21.3;
    addBox(b, C.stalinLight, 5.2, 20, 5.2, c2x, 125, c2z);
    addCone(b, C.stalinLight, 3.6, 9, c2x, 145, c2z, 8);
    addSphere(b, C.gold, 0.3, c2x, 154.2, c2z, 6, 5);
    const c3x = sx * 16.6, c3z = ZC + sz * 16.6;
    addBox(b, C.stalinLight, 4.2, 15, 4.2, c3x, 170, c3z);
    addCone(b, C.stalinLight, 2.9, 7.5, c3x, 185, c3z, 8);
    addSphere(b, C.gold, 0.25, c3x, 192.7, c3z, 6, 5);
    const c4x = sx * 11.6, c4z = ZC + sz * 11.6;
    addBox(b, C.stalinLight, 3.4, 11, 3.4, c4x, 210, c4z);
    addCone(b, C.stalinLight, 2.3, 6.0, c4x, 221, c4z, 8);
    addSphere(b, C.gold, 0.2, c4x, 227.2, c4z, 6, 5);
  }

  // Great frontal portico, eight columns, pediment, and a broad stair.
  addBox(b, C.stalinLight, 34, 30, 10, 0, 0, 36);
  addBox(b, C.stalin, 42, 2.0, 13, 0, 0, 37);
  for (let i = 0; i < 8; i++) {
    const cx = -15.4 + i * 4.4;
    addBox(b, C.stalinLight, 1.9, 0.6, 1.9, cx, 2.6, 41.7);
    addCyl(b, C.stalinLight, 0.7, 0.95, 25.0, cx, 3.2, 41.7, 10);
    addBox(b, C.stalinLight, 1.8, 0.6, 1.8, cx, 27.9, 41.7);
  }
  addBox(b, C.stalinLight, 34, 2.6, 4.7, 0, 28.5, 41.8);
  addPediment(b, C.stalinLight, 34, 4.2, 2.0, 0, 31.1, 41.8);
  addMedallion(b, C.gold, 1.4, 0, 32.8, 43.85);
  addArchedWindow(b, C.stalinLight, C.window, 8.0, 13.0, 0, 2.0, 41.0);
  for (let i = 0; i < 7; i++) {
    addBox(b, C.stalinLight, 26 + i * 1.6, 0.55 * (i + 1), 1.3, 0, 0, 49.5 - i * 1.2);
  }

  // Spire and gold star: reaches 300 m.
  addCyl(b, C.stalinLight, 4.5, 6.6, 5.0, 0, 240, ZC, 8);
  addCone(b, C.stalinLight, 4.5, 39.0, 0, 245, ZC, 8);
  addSphere(b, C.goldLight, 0.9, 0, 284.3, ZC, 8, 6);
  addTowerStar(b, C.starGold, 4.3, 0, 288.5, ZC, 0.7);
  addCyl(b, C.goldLight, 0.09, 0.32, 7.5, 0, 292.5, ZC, 6);
}

// ---------------------------------------------------------------- Ostankino Tower

function buildOstankino(b: Builder): void {
  // Low circular technical building at the foot of the tower.
  addCyl(b, C.concreteDark, 32, 33.5, 7.0, 0, 0, 0, 32);
  addCyl(b, C.glassDark, 32.15, 32.15, 2.2, 0, 2.4, 0, 32);
  addCyl(b, C.concrete, 29.0, 31.5, 1.6, 0, 7.0, 0, 32);
  // Flared concrete base, lathe profile from radius 24 to 6.6 m.
  const prof: number[][] = [ [24, 7], [23, 11], [20.5, 18], [16.2, 31], [11.8, 52], [8.7, 74], [6.6, 95] ];
  const pts: THREE.Vector2[] = prof.map((p) => new THREE.Vector2(p[0], p[1]));
  const skirt = new THREE.LatheGeometry(pts, 24);
  b.add(skirt, C.concrete);
  // Eight sculptural concrete fins sweep from the skirt up to the shaft.
  for (let k = 0; k < 8; k++) {
    const a = (k * TAU) / 8;
    addStrut(b, C.concrete, 0.62, Math.sin(a) * 22.5, 8, Math.cos(a) * 22.5, Math.sin(a) * 6.7, 92, Math.cos(a) * 6.7, 6);
  }
  addCyl(b, C.whiteCool, 6.7, 6.9, 1.0, 0, 94, 0, 24);
  // Tapering shaft (radius 6.6 -> 3.7) up to the observation complex.
  addCyl(b, C.concrete, 3.7, 6.6, 223, 0, 95, 0, 24);
  const radAt = (y: number): number => 6.6 - (2.9 * (y - 95)) / 223;
  for (const y of [130, 188, 246, 300]) {
    addCyl(b, C.whiteCool, radAt(y) + 0.4, radAt(y) + 0.4, 1.25, 0, y, 0, 24);
  }
  // Slim vertical service ribs following the taper.
  for (let k = 0; k < 12; k++) {
    const a = (k * TAU) / 12;
    addStrut(b, C.steel, 0.09, Math.sin(a) * radAt(98), 98, Math.cos(a) * radAt(98), Math.sin(a) * radAt(318), 318, Math.cos(a) * radAt(318), 4);
  }
  // Expanded neck and observation deck complex (around 330-360 m).
  addCyl(b, C.concrete, 5.6, 3.7, 6.0, 0, 318, 0, 24);
  addCyl(b, C.whiteCool, 9.4, 7.0, 3.0, 0, 322.0, 0, 24);
  addCyl(b, C.glassDark, 11.2, 11.2, 9.2, 0, 325.0, 0, 24);
  addCyl(b, C.whiteCool, 12.2, 11.5, 1.4, 0, 334.2, 0, 24);
  addCyl(b, C.glassBlue, 11.8, 11.8, 4.8, 0, 335.6, 0, 24);
  addCyl(b, C.whiteCool, 12.0, 12.0, 1.2, 0, 340.4, 0, 24);
  addCyl(b, C.glassDark, 10.8, 11.0, 7.4, 0, 341.6, 0, 24);
  addCyl(b, C.whiteCool, 11.0, 11.0, 1.2, 0, 349.0, 0, 24);
  addCyl(b, C.glassLight, 8.7, 9.0, 8.0, 0, 350.2, 0, 24);
  addCyl(b, C.whiteCool, 9.2, 9.2, 1.8, 0, 358.2, 0, 24);
  addCyl(b, C.concrete, 4.2, 8.6, 1.8, 0, 360.0, 0, 24);
  // Vertical mullions around the main glass observation gallery.
  for (let k = 0; k < 16; k++) {
    const a = (k * TAU) / 16;
    addBox(b, C.whiteCool, 0.3, 20.0, 0.3, Math.sin(a) * 11.35, 329.0, Math.cos(a) * 11.35, a);
  }
  // Neck above the deck and the tall red/white antenna mast, topping out at 540 m.
  addCyl(b, C.concrete, 2.2, 4.2, 25.0, 0, 360, 0, 16);
  addCyl(b, C.concrete, 1.7, 2.5, 50.0, 0, 385, 0, 12);
  addCyl(b, C.red, 1.55, 1.7, 6.0, 0, 435, 0, 12);
  addCyl(b, C.whiteCool, 0.92, 1.55, 39.0, 0, 441, 0, 12);
  addCyl(b, C.red, 0.82, 0.92, 6.0, 0, 480, 0, 12);
  addCyl(b, C.whiteCool, 0.46, 0.82, 29.0, 0, 486, 0, 10);
  addCyl(b, C.red, 0.4, 0.46, 6.0, 0, 515, 0, 10);
  addCyl(b, C.whiteCool, 0.0, 0.4, 19.0, 0, 521, 0, 10);
  addSphere(b, C.red, 0.55, 0, 540.0, 0, 6, 4);
}

// ---------------------------------------------------------------- Generic church

function buildGenericChurch(b: Builder, rng: Rng): void {
  // White parish church: nave, apse, gable roof and a gold onion dome.
  addBox(b, C.white, 10, 9, 10, 0, 0, 2);
  addBox(b, C.whiteWarm, 10.5, 0.6, 10.5, 0, 0, 2);
  addBox(b, C.whiteWarm, 10.5, 0.45, 10.5, 0, 8.6, 2);
  addGableRoof(b, C.roofGreen, 10.4, 10.4, 3.4, 0, 9.0, 2);
  // North apse.
  addBox(b, C.white, 5.2, 7.0, 2.8, 0, 0, -4.1);
  addGableRoof(b, C.roofGreen, 5.2, 2.8, 1.8, 0, 7.0, -4.1);
  addBox(b, C.whiteWarm, 5.5, 0.35, 3.1, 0, 6.65, -4.1);
  // Side windows of the nave.
  for (const sx of [-1, 1]) {
    addArchedWindow(b, C.whiteWarm, C.window, 1.5, 3.2, sx * 5.0, 3.4, 0.2, sx * PI / 2);
    addArchedWindow(b, C.whiteWarm, C.window, 1.5, 3.2, sx * 5.0, 3.4, 4.2, sx * PI / 2);
    addBox(b, C.whiteWarm, 0.35, 8.6, 0.6, sx * 5.05, 0.5, -0.9);
    addBox(b, C.whiteWarm, 0.35, 8.6, 0.6, sx * 5.05, 0.5, 6.7);
  }
  // Drum, gold onion dome, cross (~21 m).
  addCyl(b, C.white, 2.1, 2.35, 3.6, 0, 10.0, 1.5, 8);
  addCyl(b, C.whiteWarm, 2.45, 2.45, 0.35, 0, 13.5, 1.5, 8);
  for (let k = 0; k < 4; k++) {
    const a = (k * PI) / 2;
    addArchedWindow(b, C.whiteWarm, C.window, 0.8, 2.2, Math.sin(a) * 2.1, 10.7, 1.5 + Math.cos(a) * 2.05, a);
  }
  addOnion(b, C.gold, 2.45, 4.2, 0, 13.55, 1.5, 16);
  addSphere(b, C.goldLight, 0.18, 0, 17.72, 1.5, 8, 6);
  addCross(b, C.goldLight, 0, 17.8, 1.5, 3.2);
  // Front bell tower with arched belfry and a green tent roof.
  const tz = 9.6;
  addBox(b, C.white, 4.8, 14.0, 4.8, 0, 0, tz);
  addBox(b, C.whiteWarm, 5.3, 0.7, 5.3, 0, 0, tz);
  addBox(b, C.whiteWarm, 5.3, 0.45, 5.3, 0, 13.9, tz);
  addArchedWindow(b, C.whiteWarm, C.window, 2.2, 4.0, 0, 0.15, tz + 2.4);
  for (const sx of [-1, 1]) {
    addArchedWindow(b, C.whiteWarm, C.window, 0.9, 2.5, sx * 2.4, 4.2, tz, sx * PI / 2);
    addArchedWindow(b, C.whiteWarm, C.window, 0.9, 2.5, sx * 2.4, 8.7, tz, sx * PI / 2);
    addArchedWindow(b, C.whiteWarm, C.window, 0.9, 2.5, sx * 2.4, 4.2, tz, sx * PI / 2);
  }
  addBox(b, C.white, 3.8, 4.3, 3.8, 0, 14.3, tz);
  addBox(b, C.whiteWarm, 4.3, 0.4, 4.3, 0, 14.3, tz);
  addBox(b, C.whiteWarm, 4.3, 0.4, 4.3, 0, 18.3, tz);
  addArchedWindow(b, C.whiteWarm, C.window, 1.7, 2.9, 0, 14.8, tz + 1.93);
  addArchedWindow(b, C.whiteWarm, C.window, 1.7, 2.9, 0, 14.8, tz - 1.93, PI);
  addArchedWindow(b, C.whiteWarm, C.window, 1.7, 2.9, 1.93, 14.8, tz, PI / 2);
  addArchedWindow(b, C.whiteWarm, C.window, 1.7, 2.9, -1.93, 14.8, tz, -PI / 2);
  addPyramid(b, C.roofGreen, 2.75, 4.5, 0, 18.45, tz);
  addSphere(b, C.gold, 0.3, 0, 23.05, tz, 8, 6);
  addCross(b, C.goldLight, 0, 23.15, tz, 2.1);
  // Low steps in front of the porch.
  addBox(b, C.white, 6.0, 0.25, 1.0, 0, 0, 12.7);
  addBox(b, C.white, 5.2, 0.22, 1.0, 0, 0, 13.6);
}

// ---------------------------------------------------------------- Seven Sisters (vysotka)

function buildSevenSisters(b: Builder, rng: Rng, seed = 0): void {
  const H = 192 + Math.floor(rng() * 46);
  const variant = seed > 0 ? seed % 3 : Math.floor(rng() * 3);
  const L1 = H * 0.28, L2 = H * 0.50, L3 = H * 0.64, L4 = H * 0.76, L5 = H * 0.84, L6 = H * 0.895;
  const t1h = 26, t2h = 18.5, t3h = 13, t4h = 7.5, t5h = 4.5;
  const tiers = [
    { half: t1h, y0: 0, y1: L1, cols: [-17, -9, 0, 9, 17], zcols: [-17, -9, 0, 9, 17], rows: [H * 0.07, H * 0.125, H * 0.18, H * 0.23], w: 2.3, wh: H * 0.03 },
    { half: t2h, y0: L1, y1: L2, cols: [-11, -4, 4, 11], zcols: [-11, -4, 4, 11], rows: [H * 0.32, H * 0.38, H * 0.44], w: 2.3, wh: H * 0.028 },
    { half: t3h, y0: L2, y1: L3, cols: [-7, 0, 7], zcols: [-7, 0, 7], rows: [H * 0.54, H * 0.595], w: 2.2, wh: H * 0.027 },
    { half: t4h, y0: L3, y1: L4, cols: [-3.5, 3.5], zcols: [-3.5, 3.5], rows: [H * 0.66, H * 0.715], w: 2.0, wh: H * 0.025 },
    { half: t5h, y0: L4, y1: L5, cols: [0], zcols: [0], rows: [H * 0.79, H * 0.818], w: 1.8, wh: H * 0.022 },
  ];
  // Main stepped tower.
  for (let i = 0; i < tiers.length; i++) {
    const t = tiers[i];
    addBox(b, C.stalin, t.half * 2, t.y1 - t.y0, t.half * 2, 0, t.y0, 0);
    addBox(b, C.stalinLight, t.half * 2 + 0.7, 0.55, t.half * 2 + 0.7, 0, t.y1 - 0.55, 0);
    if (i > 0) addBox(b, C.brickDark, t.half * 2 + 0.5, 0.55, t.half * 2 + 0.5, 0, t.y0, 0);
    for (const sx of [-1, 1]) for (const sz of [-1, 1]) {
      addBox(b, C.stalinLight, 1.8, t.y1 - t.y0 - 1.3, 1.8, sx * (t.half - 0.85), t.y0 + 0.6, sz * (t.half - 0.85));
    }
    for (let ri = 0; ri < t.rows.length; ri++) {
      const y = t.rows[ri];
      for (let ci = 0; ci < t.cols.length; ci++) {
        const x = t.cols[ci];
        const pane = (ri + ci) % 9 === 0 ? C.windowWarm : C.window;
        addWindow(b, C.stalinLight, pane, t.w, t.wh, x, y, t.half, 0);
        addWindow(b, C.stalinLight, pane, t.w, t.wh, x, y, -t.half, PI);
        addWindow(b, C.stalinLight, pane, t.w, t.wh, t.half, y, t.zcols[ci], PI / 2);
        addWindow(b, C.stalinLight, pane, t.w, t.wh, -t.half, y, t.zcols[ci], -PI / 2);
      }
    }
  }
  // Rusticated base band and a monumental arched entrance.
  addBox(b, C.stalinLight, t1h * 2 + 1.0, 0.9, t1h * 2 + 1.0, 0, 0, 0);
  addBox(b, C.brickDark, t1h * 2 + 0.5, H * 0.028, t1h * 2 + 0.5, 0, 0, 0);
  archAt(b, C.stalinLight, 7.0, H * 0.093, 0, H * 0.008, t1h, 0, 0.5);
  addArchedWindow(b, C.stalinLight, C.window, 5.0, H * 0.074, 0, H * 0.018, t1h);
  addBox(b, C.stalinLight, 13, H * 0.012, 2.6, 0, H * 0.097, t1h + 0.7);
  for (const cx of [-5.4, 5.4]) {
    addCyl(b, C.stalinLight, 0.42, 0.55, H * 0.08, cx, 0, t1h + 0.9, 8);
    addBox(b, C.stalinLight, 1.25, 0.35, 1.25, cx, H * 0.08, t1h + 0.9);
  }

  // Turrets at the corners of the second tier.
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) {
    const cx = sx * 15.7, cz = sz * 15.7;
    addBox(b, C.stalinLight, 5.2, H * 0.07, 5.2, cx, L2, cz);
    addBox(b, C.stalinLight, 5.9, 0.45, 5.9, cx, L2 + H * 0.07 - 0.45, cz);
    addPyramid(b, C.stalinLight, 3.35, H * 0.05, cx, L2 + H * 0.07, cz);
    addSphere(b, C.gold, 0.28, cx, L2 + H * 0.122, cz, 6, 5);
  }

  // Variant wings: the seven sisters differ in silhouette.
  if (variant === 0) {
    for (const sx of [-1, 1]) {
      addBox(b, C.stalin, 20, H * 0.14, 28, sx * 34.5, 0, 2);
      addBox(b, C.stalinLight, 20.7, 0.55, 28.7, sx * 34.5, H * 0.135, 2);
      addBox(b, C.stalin, 15, H * 0.04, 22, sx * 34.5, H * 0.14, 2);
      for (const y of [H * 0.04, H * 0.083, H * 0.12]) for (const wx of [28.5, 35.0, 41.0]) {
        addWindow(b, C.stalinLight, C.window, 2.2, H * 0.026, sx * wx, y, 16.0);
      }
      // End pavilions with slim spires.
      addBox(b, C.stalin, 11, H * 0.22, 11, sx * 42, 0, 4);
      addBox(b, C.stalinLight, 11.5, 0.5, 11.5, sx * 42, H * 0.215, 4);
      addBox(b, C.stalinLight, 8.2, H * 0.035, 8.2, sx * 42, H * 0.22, 4);
      addCone(b, C.stalinLight, 4.5, H * 0.05, sx * 42, H * 0.255, 4, 8);
      addCyl(b, C.goldLight, 0.1, 0.1, H * 0.03, sx * 42, H * 0.3, 4, 6);
    }
  } else if (variant === 1) {
    for (const sx of [-1, 1]) {
      addBox(b, C.stalin, 15, H * 0.11, 26, sx * 32.5, 0, 0);
      addBox(b, C.stalinLight, 15.6, 0.5, 26.6, sx * 32.5, H * 0.105, 0);
      addBox(b, C.stalinLight, 10, H * 0.035, 18, sx * 33, H * 0.11, 0);
      // low corner turrets at the outer shoulders
      for (const sz of [-1, 1]) {
        addBox(b, C.stalinLight, 5.0, H * 0.075, 5.0, sx * 41.5, H * 0.11, sz * 12.5);
        addPyramid(b, C.stalinLight, 3.2, H * 0.04, sx * 41.5, H * 0.185, sz * 12.5);
        addSphere(b, C.gold, 0.24, sx * 41.5, H * 0.226, sz * 12.5, 6, 5);
      }
    }
  } else {
    // T-shaped block with a short rear wing, plus modest shoulders.
    addBox(b, C.stalin, 28, H * 0.16, 22, 0, 0, -33);
    addBox(b, C.stalinLight, 28.7, 0.6, 22.7, 0, H * 0.154, -33);
    addBox(b, C.stalin, 18, H * 0.05, 16, 0, H * 0.16, -33);
    addBox(b, C.stalinLight, 19, 0.5, 17, 0, H * 0.205, -33);
    addCone(b, C.stalinLight, 5.0, H * 0.05, 0, H * 0.21, -33, 8);
    addCyl(b, C.goldLight, 0.1, 0.35, H * 0.03, 0, H * 0.255, -33, 6);
    for (const sx of [-1, 1]) {
      addBox(b, C.stalin, 16, H * 0.15, 24, sx * 31, 0, -19);
      addBox(b, C.stalinLight, 16.6, 0.5, 24.6, sx * 31, H * 0.145, -19);
      for (const y of [H * 0.04, H * 0.082, H * 0.12]) addWindow(b, C.stalinLight, C.window, 2.2, H * 0.026, sx * 31, y, -7.0);
    }
  }

  // Tall octagonal drum, needle spire and gold star at the very top.
  addCyl(b, C.stalinLight, 3.0, 4.6, L6 - L5, 0, L5, 0, 8);
  addCyl(b, C.stalinLight, 3.9, 3.9, 0.55, 0, L6, 0, 8);
  addCyl(b, C.stalinLight, 2.0, 3.0, 0.9, 0, L6 + 0.55, 0, 8);
  const starR = Math.max(5.2, H * 0.034);
  addCone(b, C.stalinLight, 3.1, H - starR - L6 - 1.45, 0, L6 + 1.45, 0, 8);
  addSphere(b, C.gold, 0.5, 0, H - starR - 0.95, 0, 8, 6);
  addTowerStar(b, C.starGold, starR, 0, H - starR, 0, 0.6);
}

// ---------------------------------------------------------------- VDNKh

function addFountain(b: Builder, x: number, z: number, r: number): void {
  addDisc(b, C.grassDark, r + 3.2, x, 0.255, z, 28);
  addCyl(b, C.cream, r + 0.55, r + 0.8, 0.95, x, 0.24, z, 28);
  addCyl(b, C.white, r + 0.7, r + 0.7, 0.18, x, 1.14, z, 28);
  addDisc(b, C.water, r - 0.35, x, 1.36, z, 28);
  addCyl(b, C.cream, 1.25, 2.0, 1.25, x, 1.36, z, 12);
  addCyl(b, C.gold, 1.5, 1.85, 0.35, x, 2.55, z, 12);
  // Gilded sheaf sculpture and a crown of watered jets.
  for (let k = 0; k < 10; k++) {
    const a = (k * TAU) / 10;
    addCone(b, C.gold, 0.42, 4.6 + (k % 3) * 0.5, x + Math.sin(a) * 0.95, 2.7, z + Math.cos(a) * 0.95, 6);
  }
  addCone(b, C.goldLight, 0.55, 6.6, x, 2.7, z, 8);
  addSphere(b, C.goldLight, 0.55, x, 9.45, z, 8, 6);
  for (let k = 0; k < 8; k++) {
    const a = (k * TAU) / 8 + 0.2;
    const jr = r * 0.56;
    const jh = 2.6 + (k % 4) * 1.15;
    addCyl(b, C.waterLight, 0.07, 0.17, jh, x + Math.sin(a) * jr, 1.3, z + Math.cos(a) * jr, 5);
    addSphere(b, C.waterLight, 0.28, x + Math.sin(a) * jr, 1.3 + jh, z + Math.cos(a) * jr, 6, 4);
  }
}

function buildVDNKH(b: Builder, rng: Rng): void {
  // Plazas, parterres and promenade linking the arch to the central pavilion.
  addBox(b, C.plaza, 112, 0.22, 136, 0, 0, 28);
  addBox(b, C.path, 10, 0.1, 76, 0, 0.22, 28);
  addBox(b, C.path, 109, 0.1, 5, 0, 0.22, 34);
  for (const sx of [-1, 1]) {
    addBox(b, C.grass, 15, 0.16, 34, sx * 45, 0.22, 44);
    addBox(b, C.grass, 26, 0.16, 22, sx * 34, 0.22, 10);
    addBox(b, C.grassLight, 12, 0.18, 5, sx * 44.5, 0.38, 44);
    addBox(b, C.grassDark, 12, 0.18, 5, sx * 44.5, 0.38, 56);
  }
  // Small flower beds with gold and red blooms.
  for (const bx of [-22, 22]) for (const bz of [18, 60]) {
    addBox(b, C.grassDark, 7.0, 0.16, 4.0, bx, 0.22, bz);
    addBox(b, C.goldLight, 6.0, 0.14, 3.0, bx, 0.38, bz);
    addBox(b, C.red, 3.5, 0.14, 1.5, bx, 0.4, bz);
  }

  // Central pavilion: 110 m wide, 34 m deep, stepped tower with golden dome.
  addBox(b, C.creamLight, 110, 15.0, 34, 0, 0.2, -21);
  addBox(b, C.white, 111.5, 1.1, 35.5, 0, 0.2, -21);
  addBox(b, C.roofGreen, 110.6, 1.4, 34.6, 0, 15.2, -21);
  addBox(b, C.gold, 110.8, 0.28, 34.8, 0, 15.22, -21);
  // front colonnade (12 columns, except the central bays filled by the risalit)
  const colXs = [-49.5, -40.5, -31.5, -22.5, -13.5, -4.5, 4.5, 13.5, 22.5, 31.5, 40.5, 49.5];
  for (const cx of colXs) {
    if (Math.abs(cx) < 14) continue;
    addBox(b, C.white, 2.0, 0.5, 2.0, cx, 0.2, 1.0);
    addCyl(b, C.white, 0.62, 0.78, 12.7, cx, 0.7, 1.0, 10);
    addBox(b, C.white, 1.8, 0.55, 1.8, cx, 13.15, 1.0);
    addArchedWindow(b, C.white, C.window, 4.4, 8.2, cx, 3.4, -4.0);
  }
  addBox(b, C.white, 100, 1.45, 3.0, 0, 13.4, 1.0);
  addBox(b, C.gold, 99, 0.32, 2.6, 0, 13.42, 1.0);
  // Central risalit with a giant portal, four colossal columns and a pediment.
  addBox(b, C.creamLight, 26, 19.6, 8, 0, 0.2, 0.4);
  addBox(b, C.white, 27.2, 0.55, 9.2, 0, 19.6, 0.4);
  addArchedWindow(b, C.white, C.window, 8.2, 12.0, 0, 1.2, 4.4);
  archAt(b, C.white, 10.4, 14.6, 0, 1.0, 4.45, 0, 0.25);
  addArchedWindow(b, C.white, C.window, 8.2, 12.0, 0, 1.2, 4.4);
  for (const cx of [-9.2, -3.1, 3.1, 9.2]) {
    addCyl(b, C.white, 0.6, 0.78, 17.3, cx, 0.2, 4.9, 10);
    addBox(b, C.white, 1.7, 0.5, 1.7, cx, 17.45, 4.9);
    addBox(b, C.white, 1.7, 0.4, 1.7, cx, 0.2, 4.9);
  }
  addBox(b, C.white, 26.4, 1.4, 3.2, 0, 18.1, 4.0);
  addPediment(b, C.creamLight, 26, 3.2, 2.0, 0, 19.6, 3.4);
  addMedallion(b, C.gold, 1.25, 0, 21.1, 5.47);

  // Stepped central tower, drum, golden dome, lantern and spire (top ~36 m).
  addBox(b, C.creamLight, 38, 5.4, 24, 0, 16.4, -21);
  addBox(b, C.white, 39.0, 0.5, 25.0, 0, 21.5, -21);
  addBox(b, C.creamLight, 24, 3.5, 18, 0, 21.8, -21);
  addBox(b, C.white, 25.0, 0.45, 19.0, 0, 25.05, -21);
  addCyl(b, C.white, 7.4, 7.9, 3.0, 0, 25.3, -21, 12);
  addCyl(b, C.gold, 7.95, 7.95, 0.4, 0, 27.6, -21, 12);
  addHemi(b, C.gold, 7.5, 0, 28.0, -21, 16, 6, 0.63);
  addCyl(b, C.white, 1.4, 1.75, 1.25, 0, 32.72, -21, 8);
  addCone(b, C.goldLight, 1.05, 2.1, 0, 33.95, -21, 8);
  addSphere(b, C.goldLight, 0.4, 0, 36.05, -21, 8, 6);
  addCross(b, C.goldLight, 0, 36.1, -21, 1.7);
  // four small corner cupolas on the pavilion roof
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) {
    const cx = sx * 48, cz = -21 + sz * 13.5;
    addBox(b, C.creamLight, 5.6, 3.3, 5.6, cx, 16.4, cz);
    addCyl(b, C.white, 1.9, 2.15, 1.5, cx, 19.7, cz, 8);
    addOnion(b, C.gold, 2.15, 2.6, cx, 21.2, cz, 12);
    addSphere(b, C.goldLight, 0.16, cx, 23.82, cz, 6, 5);
    addCross(b, C.goldLight, cx, 23.88, cz, 1.3);
  }
  // Side and rear pavilion faces get tall arched windows.
  for (const sx of [-1, 1]) {
    for (const wz of [-30, -21, -12]) addArchedWindow(b, C.white, C.window, 4.2, 8.0, sx * 55, 3.4, wz, sx * PI / 2);
  }
  for (const wx of [-35, -21, 21, 35]) addArchedWindow(b, C.white, C.window, 4.2, 8.0, wx, 3.4, -38.0, PI);

  // Triumphal main entrance arch (30 m wide, ~26 m tall).
  const az = 84.0;
  for (const sx of [-1, 1]) {
    addBox(b, C.creamLight, 7.0, 18.0, 6.5, sx * 11.5, 0.2, az);
    addBox(b, C.white, 7.6, 1.1, 7.1, sx * 11.5, 0.2, az);
    addBox(b, C.white, 7.5, 0.9, 7.0, sx * 11.5, 17.9, az);
    addBox(b, C.white, 0.75, 16.5, 0.5, sx * 14.55, 1.2, az + 3.15);
    addBox(b, C.white, 0.75, 16.5, 0.5, sx * 8.45, 1.2, az + 3.15);
    addCyl(b, C.white, 0.5, 0.62, 16.2, sx * 11.5, 1.2, az + 3.5, 8);
    addBox(b, C.white, 1.4, 0.55, 1.4, sx * 11.5, 17.2, az + 3.5);
    addMedallion(b, C.gold, 1.5, sx * 11.5, 11.0, az + 3.27);
    const wr = new THREE.TorusGeometry(1.95, 0.18, 5, 18);
    wr.translate(sx * 11.5, 11.0, az + 3.28);
    b.add(wr, C.gold);
  }
  // Arch crown with a semicircular cut-out (extruded shape), then cornice and attic.
  const ash = new THREE.Shape();
  ash.moveTo(-15, 18.0); ash.lineTo(15, 18.0); ash.lineTo(15, 26.5); ash.lineTo(-15, 26.5); ash.closePath();
  const ah = new THREE.Path();
  ah.moveTo(-8, 18.25);
  ah.absarc(0, 18.25, 8, PI, 0, true);
  ah.lineTo(-8, 18.25);
  ash.holes.push(ah);
  const ag = new THREE.ExtrudeGeometry(ash, { depth: 6.5, bevelEnabled: false, curveSegments: 10 });
  ag.translate(0, 0, az - 3.25);
  b.add(ag, C.creamLight);
  for (const zz of [az + 3.3, az - 3.3]) {
    const ring = new THREE.TorusGeometry(8.0, 0.42, 5, 22, PI);
    ring.translate(0, 18.25, zz);
    b.add(ring, C.white);
  }
  addBox(b, C.gold, 1.2, 2.2, 6.8, 0, 25.5, az);
  addBox(b, C.white, 32, 1.25, 7.6, 0, 26.5, az);
  addBox(b, C.gold, 30.0, 0.4, 7.1, 0, 26.8, az);
  addBox(b, C.creamLight, 19, 2.6, 4.0, 0, 27.75, az);
  addBox(b, C.white, 20, 0.55, 4.8, 0, 30.3, az);
  addMedallion(b, C.gold, 1.2, 0, 29.0, az + 2.03);
  addTowerStar(b, C.starGold, 1.7, 0, 30.9, az, 0.35);
  // Steps up to the arch, and two obelisks flanking the forecourt.
  for (let i = 0; i < 3; i++) addBox(b, C.white, 26 - i * 3, 0.35, 1.5, 0, 0, az + 4.1 + i * 1.25);
  for (const sx of [-1, 1]) {
    addBox(b, C.creamLight, 2.2, 0.6, 2.2, sx * 20, 0.2, az);
    addBox(b, C.creamLight, 1.2, 7.0, 1.2, sx * 20, 0.8, az);
    addCone(b, C.goldLight, 1.0, 2.3, sx * 20, 7.8, az, 4);
    addSphere(b, C.gold, 0.55, sx * 20, 10.2, az, 8, 6);
  }

  // Two fountains on the main axis, trees, and a pair of lamp rows.
  addFountain(b, -30, 46, 10.0);
  addFountain(b, 30, 46, 10.0);
  for (let i = 0; i < 6; i++) {
    const zz = 10 + i * 12;
    addTree(b, -51.5, zz, 1.15, i);
    addTree(b, 51.5, zz, 1.15, i + 1);
  }
  for (let i = 0; i < 5; i++) {
    addLampPost(b, -16.5, 8 + i * 16, 5.6);
    addLampPost(b, 16.5, 8 + i * 16, 5.6);
  }
}

// ---------------------------------------------------------------- Luzhniki Stadium

function buildLuzhniki(b: Builder, rng: Rng): void {
  const A = 145, B = 115;
  const ds = paint('stadiumShell', 0xe9e7df, { side: THREE.DoubleSide, roughness: 0.86 });
  const dg = paint('stadiumGlass', 0x2d4252, { side: THREE.DoubleSide, metalness: 0.3, roughness: 0.3 });
  const db = paint('stadiumBowl', 0x4c5862, { side: THREE.DoubleSide, roughness: 0.92 });
  const dseat = paint('stadiumSeat', 0x9a3f37, { side: THREE.DoubleSide, roughness: 0.85 });
  const ell = (mat: Mat, rt: number, rb: number, h: number, y0: number, seg = 64): void => {
    const g = new THREE.CylinderGeometry(rt, rb, h, seg, 1, true);
    g.scale(A, 1, B);
    g.translate(0, y0 + h / 2, 0);
    b.add(g, mat);
  };
  // Low oval plaza and granite plinth.
  const ground = new THREE.CircleGeometry(1, 56);
  ground.scale(A * 1.07, B * 1.07, 1);
  ground.rotateX(-PI / 2);
  ground.translate(0, 0.04, 0);
  b.add(ground, C.plaza);
  ell(C.granite, 1.02, 1.035, 2.3, 0);
  // Outer bowl wall, glass band and the upper white fascia / roof rim.
  ell(ds, 0.997, 1.012, 42.0, 1.4);
  ell(dg, 1.001, 1.003, 6.5, 21.0);
  ell(ds, 0.985, 0.999, 15.0, 42.0);
  addEllipseRing(b, ds, 0.842, 0.982, A, B, 0, 57.0, 0, 64);
  addEllipseRing(b, ds, 0.842, 0.985, A, B, 0, 54.6, 0, 64);
  // Roof trusses and the elliptical inner bowl.
  for (let i = 0; i < 24; i++) {
    const a = (i * TAU) / 24;
    addBox(b, ds, 0.7, 0.42, 18.6, Math.sin(a) * 0.912 * A, 57.02, Math.cos(a) * 0.912 * B, a);
  }
  ell(db, 0.842, 0.73, 43.0, 14.0);
  for (const yy of [22.0, 31.5, 41.0, 50.0]) {
    const rr = 0.73 + (0.842 - 0.73) * ((yy - 14.0) / 43.0);
    addEllipseRing(b, dseat, rr - 0.006, rr + 0.02, A, B, 0, yy + 0.24, 0, 64);
  }
  addEllipseRing(b, C.whiteCool, 0.722, 0.742, A, B, 0, 14.35, 0, 64);
  // Green field oval, red running track, rectangular pitch and white markings.
  const floor = new THREE.CircleGeometry(1, 48);
  floor.scale(A * 0.73, B * 0.73, 1);
  floor.rotateX(-PI / 2);
  floor.translate(0, 14.05, 0);
  b.add(floor, C.grassDark);
  addEllipseRing(b, dseat, 0.36, 0.455, A, B, 0, 14.15, 0, 64);
  addBox(b, C.grassDark, 103, 0.1, 68, 0, 14.08, 0);
  addBox(b, C.grass, 100, 0.14, 64, 0, 14.18, 0);
  // field lines
  const ly = 14.33;
  addBox(b, C.white, 100, 0.03, 0.45, 0, ly, 31.8);
  addBox(b, C.white, 100, 0.03, 0.45, 0, ly, -31.8);
  addBox(b, C.white, 0.45, 0.03, 64, 49.8, ly, 0);
  addBox(b, C.white, 0.45, 0.03, 64, -49.8, ly, 0);
  addBox(b, C.white, 0.4, 0.03, 63.2, 0, ly, 0);
  addRing(b, C.white, 9.1, 9.45, 0, ly + 0.01, 0, 32);
  for (const sz of [-1, 1]) {
    addBox(b, C.white, 40, 0.03, 0.4, 0, ly, sz * 15.5);
    addBox(b, C.white, 0.4, 0.03, 16.4, 20, ly, sz * 23.7);
    addBox(b, C.white, 0.4, 0.03, 16.4, -20, ly, sz * 23.7);
    addBox(b, C.white, 16.5, 0.03, 0.4, 0, ly, sz * 24.0);
    // goal frames
    for (const sx of [-1, 1]) addCyl(b, C.white, 0.14, 0.14, 2.4, sx * 3.66, ly, sz * 31.5, 6);
    addBox(b, C.white, 7.5, 0.25, 0.25, 0, ly + 2.35, sz * 31.5);
    addDisc(b, C.white, 0.42, 0, ly + 0.01, sz * 21.5, 10);
  }
  // Ring of white concrete columns outside the bowl.
  for (let i = 0; i < 48; i++) {
    const a = ((i + 0.5) * TAU) / 48;
    const x = Math.sin(a) * A * 1.006, z = Math.cos(a) * B * 1.006;
    addBox(b, ds, 2.9, 53.0, 4.4, x, 1.5, z, a);
    addBox(b, ds, 3.8, 1.5, 5.3, x, 54.2, z, a);
    addBox(b, ds, 3.8, 1.2, 5.3, x, 1.1, z, a);
  }
  // Four floodlight masts with banks of warm lamps (tops near 70 m).
  for (let i = 0; i < 4; i++) {
    const a = PI / 4 + (i * PI) / 2;
    const x = Math.sin(a) * A * 0.93, z = Math.cos(a) * B * 0.93;
    addCyl(b, ds, 0.55, 0.9, 11.5, x, 57.3, z, 8);
    addBox(b, C.steel, 7.6, 4.2, 0.9, x, 64.4, z, a);
    const tx = Math.cos(a), tz = -Math.sin(a);
    for (let row = 0; row < 2; row++) for (let c = -1; c <= 1; c++) {
      addBox(b, C.lamp, 1.65, 1.15, 0.3, x + tx * c * 2.2 + Math.sin(a) * 0.52, 65.0 + row * 1.45, z + tz * c * 2.2 + Math.cos(a) * 0.52, a);
    }
    addBox(b, C.steel, 5.2, 0.35, 0.4, x, 68.7, z, a);
  }
}

// ---------------------------------------------------------------- Zaryadye

function buildZaryadye(b: Builder, rng: Rng): void {
  // Calm green carpet for the whole 500 x 300 m park zone.
  addBox(b, C.grass, 500, 0.18, 300, 0, 0, 0);
  const ellipseDisc = (mat: Mat, rx: number, rz: number, x: number, y: number, z: number, seg = 28): void => {
    const g = new THREE.CircleGeometry(1, seg);
    g.scale(rx, rz, 1);
    g.rotateX(-PI / 2);
    g.translate(x, y, z);
    b.add(g, mat);
  };
  ellipseDisc(C.grassDark, 140, 78, -105, 0.21, 18);
  ellipseDisc(C.grassLight, 95, 54, 68, 0.21, 32);
  ellipseDisc(C.grassDark, 62, 40, 20, 0.21, -92);
  ellipseDisc(C.grassLight, 46, 28, -188, 0.21, -88);
  ellipseDisc(C.grass, 95, 44, -10, 0.21, 100);
  const pathLine = (x1: number, z1: number, x2: number, z2: number, w: number): void => {
    const dx = x2 - x1, dz = z2 - z1;
    const len = Math.sqrt(dx * dx + dz * dz);
    addBox(b, C.path, w, 0.07, len, (x1 + x2) / 2, 0.19, (z1 + z2) / 2, Math.atan2(dx, dz));
  };
  pathLine(-250, -5, 250, -5, 7.5);
  pathLine(-32, -150, -32, 150, 6.0);
  pathLine(-250, 118, 250, 70, 4.6);
  pathLine(-105, -150, 22, -28, 5.0);
  pathLine(30, 64, 132, 90, 5.2);
  pathLine(120, 8, 106, 8, 7.0);
  pathLine(188, 8, 188, 12, 7.0);

  // ---- Glass concert hall (low, long, with a glazed saw-tooth upper volume).
  const hx = -100, hz = 20;
  addBox(b, C.whiteWarm, 96, 0.7, 62, hx, 0.15, hz);
  addBox(b, C.glassBlue, 90, 10.7, 50, hx, 0.85, hz);
  addBox(b, C.whiteCool, 92, 0.55, 54, hx, 11.55, hz);
  // white vertical mullions on the front and sides, plus horizontal glazing bars
  for (let i = 0; i <= 12; i++) {
    const xx = hx - 45 + i * 7.5;
    addBox(b, C.whiteCool, 0.42, 10.7, 0.36, xx, 0.85, hz + 25.15);
  }
  for (const yy of [3.6, 7.3]) addBox(b, C.whiteCool, 90.4, 0.25, 0.3, hx, yy, hz + 25.2);
  for (const sx of [-1, 1]) {
    for (let i = 0; i <= 7; i++) addBox(b, C.whiteCool, 0.36, 10.7, 0.42, hx + sx * 45.15, 0.85, hz - 25 + i * 7.14);
    addBox(b, C.whiteCool, 0.32, 0.25, 50.2, hx + sx * 45.2, 3.6, hz);
    addBox(b, C.whiteCool, 0.32, 0.25, 50.2, hx + sx * 45.2, 7.3, hz);
  }
  addBox(b, C.window, 13, 4.4, 0.5, hx, 0.85, hz + 25.4);
  addBox(b, C.gold, 30, 0.38, 0.38, hx, 10.0, hz + 25.3);
  // roof: white slab, two green roof wings, central glass lantern with gable
  addBox(b, C.whiteCool, 92, 0.45, 54, hx, 11.55, hz);
  addBox(b, C.grassLight, 22, 0.55, 45, hx - 30, 11.95, hz);
  addBox(b, C.grassLight, 22, 0.55, 45, hx + 30, 11.95, hz);
  addBox(b, C.glassLight, 42, 4.0, 30, hx, 11.95, hz);
  addBox(b, C.whiteCool, 42.8, 0.35, 30.8, hx, 15.8, hz);
  addGableRoof(b, C.glassLight, 42, 30, 2.6, hx, 16.15, hz);
  addBox(b, C.whiteCool, 42.4, 0.28, 0.5, hx, 18.55, hz);
  for (let i = 0; i <= 8; i++) addBox(b, C.whiteCool, 0.35, 2.5, 0.3, hx - 21 + i * 5.25, 16.2, hz + 15.1);
  // Entrance canopy, glass doors, and a pair of slender columns.
  addBox(b, C.whiteCool, 27, 0.45, 5.0, hx, 4.7, hz + 27.6);
  for (const cx of [-11.5, 11.5]) {
    addCyl(b, C.whiteCool, 0.28, 0.38, 4.5, hx + cx, 0.2, hz + 29.6, 8);
    addBox(b, C.whiteCool, 1.0, 0.3, 1.0, hx + cx, 4.5, hz + 29.6);
  }
  for (let i = 0; i < 3; i++) addBox(b, C.whiteWarm, 26 - i * 2, 0.2, 1.3, hx, 0.18, hz + 31.5 + i * 1.15);

  // ---- Green stepped amphitheatre (bowl facing south, stage at the centre).
  const ax = 70, az = 30;
  const amGrass = paint('zaryadyeAmphi', 0x597b47, { side: THREE.DoubleSide, roughness: 0.95 });
  ellipseDisc(C.path, 12.0, 9.1, ax, 0.26, az);
  for (let i = 0; i < 5; i++) {
    const ri = 0.30 + i * 0.14, ro = ri + 0.14;
    const yy = 0.26 + i * 0.55;
    addEllipseRing(b, i % 2 === 0 ? C.grass : C.grassLight, ri, ro, 38, 29, ax, yy, az, 40);
    if (i > 0) {
      const rw = new THREE.CylinderGeometry(ro, ro, 0.55, 40, 1, true);
      rw.scale(38, 1, 29);
      rw.translate(ax, yy - 0.275, az);
      b.add(rw, amGrass);
    }
  }
  addEllipseRing(b, C.path, 1.0, 1.13, 38, 29, ax, 0.2, az, 40);
  // low stage shell and a small glass canopy behind the stage
  addBox(b, C.whiteCool, 20, 3.0, 1.0, ax, 0.26, az - 12.0);
  addBox(b, C.whiteCool, 20.8, 0.35, 2.4, ax, 3.2, az - 11.7);
  addBox(b, C.glassLight, 18.4, 3.1, 1.2, ax, 0.45, az - 12.1);
  for (const cx of [-10.4, 10.4]) addBox(b, C.whiteCool, 1.0, 4.3, 1.0, ax + cx, 0.2, az - 12.0);

  // ---- The V-shaped hovering bridge: two sloping decks meeting at a tip.
  const deckY = 8.0;
  const arm = (x1: number, z1: number, x2: number, z2: number): void => {
    const dx = x2 - x1, dz = z2 - z1;
    const len = Math.sqrt(dx * dx + dz * dz);
    const ang = Math.atan2(dx, dz);
    const mx = (x1 + x2) / 2, mz = (z1 + z2) / 2;
    addBox(b, C.whiteCool, 4.8, 0.55, len, mx, deckY, mz, ang);
    addBox(b, C.steel, 4.1, 0.4, len, mx, deckY - 0.38, mz, ang);
    const ox = Math.cos(ang), oz = -Math.sin(ang);
    for (const s of [-1, 1]) addBox(b, C.whiteCool, 0.22, 1.15, len, mx + ox * s * 2.27, deckY + 0.52, mz + oz * s * 2.27, ang);
    for (const t of [0.17, 0.5]) {
      const px = x1 + dx * t, pz = z1 + dz * t;
      addCyl(b, C.whiteCool, 0.55, 0.78, deckY, px, 0.2, pz, 8);
    }
  };
  const a1x = 106, a1z = 8, a2x = 188, a2z = 8, tipx = 150, tipz = 112;
  arm(a1x, a1z, tipx, tipz);
  arm(a2x, a2z, tipx, tipz);
  addCyl(b, C.whiteCool, 6.4, 6.6, 0.55, tipx, deckY, tipz, 14);
  const tipRing = new THREE.TorusGeometry(6.45, 0.18, 5, 22);
  tipRing.rotateX(PI / 2);
  tipRing.translate(tipx, deckY + 1.13, tipz);
  b.add(tipRing, C.whiteCool);
  ellipseDisc(C.glassLight, 4.5, 4.5, tipx, deckY + 0.58, tipz);
  for (const axx of [a1x, a2x]) {
    addCyl(b, C.whiteCool, 3.1, 3.5, 8.08, axx, 0.2, a1z, 12);
    addBox(b, C.whiteCool, 7.0, 0.35, 7.0, axx, 8.28, a1z);
    addBox(b, C.whiteCool, 3.0, 2.4, 0.8, axx, 8.6, a1z + 3.4);
  }

  // ---- A calm pond with a path ring.
  ellipseDisc(C.water, 26, 18, -176, 0.21, 65);
  addEllipseRing(b, C.path, 0.92, 1.1, 28.5, 20.0, -176, 0.2, 65, 36);
  ellipseDisc(C.grassLight, 7.5, 4.5, -166, 0.26, 61);

  // ---- Scatter trees (deterministic) avoiding hall, amphitheatre, bridge, pond.
  const placed: Array<[number, number]> = [];
  const blocked = (x: number, z: number): boolean => {
    if (Math.abs(x) > 244 || Math.abs(z) > 145) return true;
    if (x > -154 && x < -46 && z > -12 && z < 52) return true;
    if (((x - ax) / 45) ** 2 + ((z - az) / 36) ** 2 < 1.25) return true;
    if (x > 95 && x < 196 && z > -2 && z < 122) return true;
    if (((x + 176) / 32) ** 2 + ((z - 65) / 23) ** 2 < 1.15) return true;
    if (Math.abs(z + 5) < 5.0 || Math.abs(x + 32) < 4.5) return true;
    for (const p of placed) if ((p[0] - x) ** 2 + (p[1] - z) ** 2 < 92) return true;
    return false;
  };
  for (let i = 0; i < 600 && placed.length < 64; i++) {
    const x = (rng() * 2 - 1) * 240, z = (rng() * 2 - 1) * 140;
    if (blocked(x, z)) continue;
    placed.push([x, z]);
    addTree(b, x, z, 0.85 + rng() * 0.6, placed.length);
  }
  // A few benches and lamp posts down the main promenade.
  for (let i = 0; i < 14; i++) {
    const x = -210 + i * 30;
    addBox(b, C.roofBrown, 2.4, 0.45, 0.7, x, 0.26, -1.6);
    addBox(b, C.iron, 0.15, 0.45, 0.7, x - 0.9, 0.26, -1.6);
    addBox(b, C.iron, 0.15, 0.45, 0.7, x + 0.9, 0.26, -1.6);
  }
  for (let i = 0; i < 9; i++) addLampPost(b, -200 + i * 50, 1.3, 5.4);
}

// ---------------------------------------------------------------- Moscow City

function buildMoscowCity(b: Builder, rng: Rng): void {
  // ---- Plaza: a 400 m glass-city island with a ring road, central lawn and pool.
  const plaza = new THREE.CircleGeometry(1, 64);
  plaza.scale(200, 175, 1);
  plaza.rotateX(-PI / 2);
  plaza.translate(0, 0.04, -8);
  b.add(plaza, C.plaza);
  addEllipseRing(b, C.asphalt, 0.86, 0.955, 200, 175, 0, 0.065, -8, 64);
  addEllipseRing(b, C.path, 0.795, 0.86, 200, 175, 0, 0.06, -8, 64);
  addEllipseRing(b, C.path, 0.355, 0.39, 200, 175, 0, 0.06, -8, 64);
  addEllipseRing(b, C.grass, 0.15, 0.355, 200, 175, 0, 0.055, -8, 64);
  addEllipseRing(b, C.grassLight, 0.2, 0.25, 200, 175, 0, 0.08, -8, 64);
  const cx0 = 0, cz0 = -8;
  addDisc(b, C.water, 16.0, cx0, 0.18, cz0, 28);
  addRing(b, C.path, 16.0, 19.2, cx0, 0.16, cz0, 28);
  addCyl(b, C.white, 2.3, 2.9, 2.4, cx0, 0.18, cz0, 16);
  addSphere(b, C.gold, 2.35, cx0, 3.35, cz0, 14, 8, 1.35);
  addCyl(b, C.goldLight, 0.18, 0.28, 2.6, cx0, 4.5, cz0, 6);
  // White lane dashes on the ring road.
  for (let i = 0; i < 40; i++) {
    const a = (i * TAU) / 40;
    const px = Math.sin(a) * 200 * 0.908, pz = -8 + Math.cos(a) * 175 * 0.908;
    const tx = Math.cos(a) * 200, tz = -Math.sin(a) * 175;
    addBox(b, C.white, 0.4, 0.025, 4.6, px, 0.08, pz, Math.atan2(tx, tz));
  }
  // Trees around the perimeter.
  for (let i = 0; i < 32; i++) {
    const a = (i * TAU) / 32;
    addTree(b, Math.sin(a) * 196, -8 + Math.cos(a) * 170, 0.95 + (i % 5) * 0.08, i);
  }

  // ---- Model helpers
  const bandRows = (x: number, z: number, w: number, d: number, y0: number, y1: number, step: number, mat: Mat): void => {
    for (let y = y0 + step; y < y1 - 1.0; y += step) addBox(b, mat, w + 0.3, 0.4, d + 0.3, x, y, z);
  };
  const cornerFins = (x: number, z: number, w: number, d: number, y0: number, y1: number, mat: Mat, s = 0.85): void => {
    for (const sx of [-1, 1]) for (const sz of [-1, 1]) {
      addBox(b, mat, s, y1 - y0, s, x + sx * (w / 2 - 0.25), y0, z + sz * (d / 2 - 0.25));
    }
  };
  const vertZ = (x: number, z: number, w: number, d: number, y0: number, y1: number, n: number, mat: Mat): void => {
    for (let i = 1; i < n; i++) {
      const xx = x - w / 2 + (w * i) / n;
      addBox(b, mat, 0.25, y1 - y0, 0.24, xx, y0, z + d / 2 + 0.1);
      addBox(b, mat, 0.25, y1 - y0, 0.24, xx, y0, z - d / 2 - 0.1);
    }
  };
  const vertX = (x: number, z: number, w: number, d: number, y0: number, y1: number, n: number, mat: Mat): void => {
    for (let i = 1; i < n; i++) {
      const zz = z - d / 2 + (d * i) / n;
      addBox(b, mat, 0.24, y1 - y0, 0.25, x + w / 2 + 0.1, y0, zz);
      addBox(b, mat, 0.24, y1 - y0, 0.25, x - w / 2 - 0.1, y0, zz);
    }
  };
  const ellCyl = (mat: Mat, rx: number, rz: number, y0: number, y1: number, x: number, z: number, seg = 18): void => {
    const g = new THREE.CylinderGeometry(1, 1, y1 - y0, seg, 1, false);
    g.scale(rx, 1, rz);
    g.translate(x, y0 + (y1 - y0) / 2, z);
    b.add(g, mat);
  };

  // ---- 1. Federation: twin blue-glass towers on a shared dark podium.
  addBox(b, C.glassDark, 70, 24, 44, -87, 0, 55);
  bandRows(-87, 55, 70, 44, 0, 24, 5.0, C.glassSilver);
  addBox(b, C.glassSilver, 70.6, 0.8, 44.6, -87, 23.0, 55);
  cornerFins(-87, 55, 70, 44, 0, 24, C.glassSilver, 1.1);
  // Tower A: 380 m.
  addBox(b, C.glassBlue, 26, 276, 26, -105, 24, 55);
  bandRows(-105, 55, 26, 26, 24, 300, 11.0, C.glassSilver);
  cornerFins(-105, 55, 26, 26, 24, 300, C.glassSilver, 0.95);
  vertZ(-105, 55, 26, 26, 24, 300, 3, C.glassLight);
  vertX(-105, 55, 26, 26, 24, 300, 3, C.glassLight);
  addBox(b, C.glassSilver, 27.2, 0.8, 27.2, -105, 299.0, 55);
  addBox(b, C.glassBlue, 20, 36, 20, -105, 300, 55);
  bandRows(-105, 55, 20, 20, 300, 336, 9.0, C.glassSilver);
  cornerFins(-105, 55, 20, 20, 300, 336, C.glassSilver, 0.7);
  addBox(b, C.glassBlue, 14, 18, 14, -105, 336, 55);
  bandRows(-105, 55, 14, 14, 336, 354, 6.0, C.glassSilver);
  addCyl(b, C.glassSilver, 5.2, 7.0, 8.0, -105, 354, 55, 8);
  addCone(b, C.glassSilver, 4.0, 17.3, -105, 362, 55, 8);
  addSphere(b, C.red, 0.35, -105, 379.45, 55, 6, 4);
  // Tower B: the shorter twin.
  addBox(b, C.glassBlue, 26, 196, 26, -69, 24, 55);
  bandRows(-69, 55, 26, 26, 24, 220, 11.0, C.glassSilver);
  cornerFins(-69, 55, 26, 26, 24, 220, C.glassSilver, 0.95);
  vertZ(-69, 55, 26, 26, 24, 220, 3, C.glassLight);
  addBox(b, C.glassBlue, 20, 24, 20, -69, 220, 55);
  bandRows(-69, 55, 20, 20, 220, 244, 8.0, C.glassSilver);
  addBox(b, C.glassBlue, 14, 10, 14, -69, 244, 55);
  addCyl(b, C.glassSilver, 4.2, 6.0, 3.0, -69, 254, 55, 8);
  addCone(b, C.glassSilver, 4.2, 8.0, -69, 257, 55, 8);
  addSphere(b, C.red, 0.28, -69, 264.8, 55, 6, 4);

  // ---- 2. Eurasia: triangular twisted glass tower (309 m).
  addBox(b, C.glassDark, 44, 14, 44, 98, 0, 56);
  bandRows(98, 56, 44, 44, 0, 14, 4.5, C.glassSilver);
  cornerFins(98, 56, 44, 44, 0, 14, C.glassSilver, 1.0);
  const nS = 22, sY0 = 14, sY1 = 298, sH = (sY1 - sY0) / nS;
  for (let i = 0; i < nS; i++) {
    const t0 = i / nS, t1 = (i + 1) / nS;
    const r0 = 25 - 11 * t0, r1 = 25 - 11 * t1;
    const ang = PI / 6 + 1.15 * ((t0 + t1) / 2);
    const g = new THREE.CylinderGeometry(r1, r0, sH + 0.03, 3, 1, false);
    g.rotateY(ang);
    g.translate(98, sY0 + (i + 0.5) * sH, 56);
    b.add(g, i % 2 === 0 ? C.glassBlue : C.glassTeal);
    if (i % 3 === 0) {
      const rg = new THREE.CylinderGeometry(r1 + 0.22, r1 + 0.22, 0.5, 3, 1, false);
      rg.rotateY(ang + 0.015);
      rg.translate(98, sY0 + (i + 1) * sH, 56);
      b.add(rg, C.glassSilver);
    }
  }
  const endAng = PI / 6 + 1.15;
  const e1 = new THREE.CylinderGeometry(5.0, 10.2, 5.5, 3, 1, false);
  e1.rotateY(endAng); e1.translate(98, 300.75, 56); b.add(e1, C.glassSilver);
  const e2 = new THREE.ConeGeometry(4.2, 6.5, 3, 1);
  e2.rotateY(endAng); e2.translate(98, 306.75, 56); b.add(e2, C.glassSilver);
  addSphere(b, C.red, 0.25, 98, 309.9, 56, 6, 4);

  // ---- 3. Mercury: teal stepped tower capped by a glass dome and gold crown.
  addBox(b, C.glassDark, 36, 12, 36, 10, 0, 100);
  bandRows(10, 100, 36, 36, 0, 12, 4.0, C.glassSilver);
  addBox(b, C.glassTeal, 24, 268, 24, 10, 12, 100);
  bandRows(10, 100, 24, 24, 12, 280, 10.0, C.glassSilver);
  cornerFins(10, 100, 24, 24, 12, 280, C.glassSilver, 0.9);
  vertZ(10, 100, 24, 24, 12, 280, 3, C.glassLight);
  vertX(10, 100, 24, 24, 12, 280, 3, C.glassLight);
  for (const yy of [72, 152, 232]) addBox(b, C.gold, 24.5, 0.5, 24.5, 10, yy, 100);
  addBox(b, C.glassTeal, 19, 20, 19, 10, 280, 100);
  bandRows(10, 100, 19, 19, 280, 300, 6.0, C.glassSilver);
  addCyl(b, C.glassSilver, 9.2, 9.2, 5.5, 10, 300, 100, 16);
  addCyl(b, C.gold, 9.65, 9.65, 0.5, 10, 305.2, 100, 16);
  addHemi(b, C.glassLight, 9.2, 10, 305.5, 100, 18, 8, 1.05);
  addOnion(b, C.gold, 3.4, 5.4, 10, 314.5, 100, 16);
  addCyl(b, C.goldLight, 0.4, 1.1, 3.0, 10, 319.8, 100, 8);
  addCone(b, C.goldLight, 1.15, 15.0, 10, 322.8, 100, 8);

  // ---- 4. City of Capitals: blocked blue-glass high-rise (295 m).
  addBox(b, C.glassDark, 38, 16, 38, -125, 0, -70);
  bandRows(-125, -70, 38, 38, 0, 16, 4.0, C.glassSilver);
  cornerFins(-125, -70, 38, 38, 0, 16, C.glassSilver, 1.0);
  addBox(b, C.glassBlue, 30, 222, 30, -125, 16, -70);
  bandRows(-125, -70, 30, 30, 16, 238, 11.0, C.glassSilver);
  cornerFins(-125, -70, 30, 30, 16, 238, C.glassSilver, 0.95);
  vertZ(-125, -70, 30, 30, 16, 238, 4, C.glassLight);
  vertX(-125, -70, 30, 30, 16, 238, 4, C.glassLight);
  addBox(b, C.glassBlue, 23, 26, 23, -125, 238, -70);
  bandRows(-125, -70, 23, 23, 238, 264, 9.0, C.glassSilver);
  cornerFins(-125, -70, 23, 23, 238, 264, C.glassSilver, 0.75);
  addBox(b, C.glassBlue, 15, 15, 15, -125, 264, -70);
  addBox(b, C.glassSilver, 8, 5, 8, -125, 279, -70);
  addCone(b, C.glassSilver, 5.2, 11.0, -125, 284, -70, 8);
  addSphere(b, C.red, 0.3, -125, 295.2, -70, 6, 4);

  // ---- 5. Moscow Towers: a broad stepped blue giant (356 m).
  addBox(b, C.glassDark, 54, 20, 42, 92, 0, -80);
  bandRows(92, -80, 54, 42, 0, 20, 5.0, C.glassSilver);
  cornerFins(92, -80, 54, 42, 0, 20, C.glassSilver, 1.1);
  addBox(b, C.glassBlue, 36, 280, 28, 92, 20, -80);
  bandRows(92, -80, 36, 28, 20, 300, 12.0, C.glassSilver);
  cornerFins(92, -80, 36, 28, 20, 300, C.glassSilver, 1.0);
  vertZ(92, -80, 36, 28, 20, 300, 4, C.glassLight);
  vertX(92, -80, 36, 28, 20, 300, 3, C.glassLight);
  addBox(b, C.glassBlue, 30, 22, 22, 92, 300, -80);
  bandRows(92, -80, 30, 22, 300, 322, 8.0, C.glassSilver);
  addBox(b, C.glassBlue, 22, 14, 16, 92, 322, -80);
  cornerFins(92, -80, 22, 16, 322, 336, C.glassSilver, 0.6);
  addCyl(b, C.glassSilver, 4.2, 8.0, 4.0, 92, 336, -80, 8);
  addCone(b, C.glassSilver, 4.2, 16.0, 92, 340, -80, 8);
  addSphere(b, C.red, 0.3, 92, 356.1, -80, 6, 4);

  // ---- 6. Naberezhnaya: a wide glazed slab with a slim stepped crown (268 m).
  addBox(b, C.glassDark, 56, 18, 30, 4, 0, -55);
  bandRows(4, -55, 56, 30, 0, 18, 4.5, C.glassSilver);
  cornerFins(4, -55, 56, 30, 0, 18, C.glassSilver, 1.0);
  addBox(b, C.glassBlue, 48, 212, 22, 4, 18, -55);
  bandRows(4, -55, 48, 22, 18, 230, 11.0, C.glassSilver);
  cornerFins(4, -55, 48, 22, 18, 230, C.glassSilver, 0.95);
  vertZ(4, -55, 48, 22, 18, 230, 5, C.glassLight);
  vertX(4, -55, 48, 22, 18, 230, 3, C.glassLight);
  addBox(b, C.glassBlue, 40, 24, 18, 4, 230, -55);
  bandRows(4, -55, 40, 18, 230, 254, 8.0, C.glassSilver);
  addBox(b, C.glassBlue, 28, 8, 14, 4, 254, -55);
  addCyl(b, C.glassSilver, 2.3, 5.0, 2.0, 4, 262, -55, 8);
  addCone(b, C.glassSilver, 2.4, 4.0, 4, 264, -55, 8);
  addSphere(b, C.red, 0.25, 4, 268.1, -55, 6, 4);

  // ---- 7. OKO: octagonal blue shaft, square tiers and a long needle (352 m).
  addBox(b, C.glassDark, 40, 14, 40, -60, 0, -100);
  bandRows(-60, -100, 40, 40, 0, 14, 4.0, C.glassSilver);
  addCyl(b, C.glassBlue, 15.5, 15.5, 266, -60, 14, -100, 8);
  for (let y = 30; y < 280; y += 11.5) addCyl(b, C.glassSilver, 15.85, 15.85, 0.45, -60, y, -100, 8);
  addBox(b, C.glassBlue, 20, 40, 20, -60, 280, -100);
  bandRows(-60, -100, 20, 20, 280, 320, 9.0, C.glassSilver);
  cornerFins(-60, -100, 20, 20, 280, 320, C.glassSilver, 0.7);
  addBox(b, C.glassBlue, 14, 18, 14, -60, 320, -100);
  addCyl(b, C.glassSilver, 3.4, 5.4, 5.0, -60, 338, -100, 8);
  addCone(b, C.glassSilver, 3.4, 9.0, -60, 343, -100, 8);
  addSphere(b, C.red, 0.28, -60, 352.1, -100, 6, 4);

  // ---- 8. Imperia: an oval glass tower, with perimeter fins and a slim spire (239 m).
  addBox(b, C.glassDark, 36, 10, 28, 128, 0, -8);
  bandRows(128, -8, 36, 28, 0, 10, 4.0, C.glassSilver);
  ellCyl(C.glassBlue, 15, 11.5, 10, 202, 128, -8, 18);
  for (let y = 22; y < 202; y += 12) ellCyl(C.glassSilver, 15.3, 11.78, y, y + 0.4, 128, -8, 18);
  for (let k = 0; k < 12; k++) {
    const a = (k * TAU) / 12;
    const px = 128 + Math.cos(a) * 14.95, pz = -8 + Math.sin(a) * 11.45;
    addBox(b, C.glassLight, 0.28, 192, 0.22, px, 10, pz, Math.atan2(Math.cos(a) * 11.5, Math.sin(a) * 15));
  }
  ellCyl(C.glassLight, 12.5, 9.5, 202, 218, 128, -8, 18);
  ellCyl(C.glassSilver, 12.8, 9.78, 216.7, 217.2, 128, -8, 18);
  ellCyl(C.glassSilver, 8.5, 6.5, 218, 228, 128, -8, 18);
  addCyl(b, C.glassSilver, 1.9, 4.5, 4.0, 128, 228, -8, 10);
  addCone(b, C.glassSilver, 2.0, 7.0, 128, 232, -8, 10);
  addSphere(b, C.red, 0.25, 128, 239.1, -8, 6, 4);

  // ---- 9. Northern Tower: shorter wedge-like glass steps (158 m).
  addBox(b, C.glassDark, 38, 12, 30, -20, 0, -145);
  bandRows(-20, -145, 38, 30, 0, 12, 4.0, C.glassSilver);
  addBox(b, C.glassBlue, 30, 68, 22, -20, 12, -145);
  bandRows(-20, -145, 30, 22, 12, 80, 10.0, C.glassSilver);
  cornerFins(-20, -145, 30, 22, 12, 80, C.glassSilver, 0.85);
  addBox(b, C.glassTeal, 24, 40, 18, -22, 80, -145);
  bandRows(-22, -145, 24, 18, 80, 120, 8.0, C.glassSilver);
  cornerFins(-22, -145, 24, 18, 80, 120, C.glassSilver, 0.7);
  addBox(b, C.glassBlue, 18, 25, 14, -24, 120, -145);
  addCyl(b, C.glassSilver, 2.5, 4.5, 4.0, -24, 145, -145, 8);
  addCone(b, C.glassSilver, 3.0, 9.0, -24, 149, -145, 8);

  // ---- A few rooftop beacons and a low dark retail ring framing the plaza.
  for (let k = 0; k < 8; k++) {
    const a = (k * TAU) / 8 + 0.4;
    const px = Math.sin(a) * 200 * 0.99, pz = -8 + Math.cos(a) * 175 * 0.99;
    addBox(b, C.glassDark, 22, 10, 14, px, 0, pz, a);
    addBox(b, C.glassSilver, 22.4, 0.5, 14.4, px, 9.6, pz, a);
  }
}

// ---------------------------------------------------------------- Kremlin

function addKremlinMerlon(b: Builder, px: number, py: number, pz: number, yaw: number, proto: THREE.BufferGeometry): void {
  const g = proto.clone();
  g.rotateY(yaw);
  g.translate(px, py, pz);
  b.add(g, C.brick);
}

function addKremlinSquareTower(b: Builder, x: number, z: number, w: number, bodyH: number, gateYaw = -1, star: Mat | null = null): void {
  addBox(b, C.brick, w, bodyH, w, x, 0, z);
  addBox(b, C.brickDark, w + 0.9, 1.6, w + 0.9, x, 0, z);
  addBox(b, C.brickLight, w + 0.35, 0.45, w + 0.35, x, bodyH - 1.4, z);
  addBox(b, C.white, w + 0.55, 0.32, w + 0.55, x, bodyH - 0.65, z);
  const w2 = w * 0.74, h2 = w * 0.62;
  addBox(b, C.brick, w2, h2, w2, x, bodyH, z);
  addBox(b, C.white, w2 + 0.45, 0.3, w2 + 0.45, x, bodyH + h2 - 0.3, z);
  const rh = w * 0.85;
  addPyramid(b, C.roofGreen, w2 * 0.66, rh, x, bodyH + h2, z);
  const topY = bodyH + h2 + rh;
  addSphere(b, C.gold, 0.3, x, topY + 0.15, z, 8, 6);
  if (star) addTowerStar(b, star, w * 0.22, x, topY + 0.5 + w * 0.22, z, 0.45);
  else addCyl(b, C.goldLight, 0.06, 0.12, 1.8, x, topY + 0.2, z, 6);
  // narrow loopholes on all four faces
  for (let k = 0; k < 4; k++) {
    const a = (k * PI) / 2;
    addBox(b, C.window, 0.36, Math.max(1.6, bodyH * 0.1), 0.14, x + Math.sin(a) * w * 0.5, bodyH * 0.55, z + Math.cos(a) * w * 0.5, a);
  }
  if (gateYaw >= 0) {
    const nx = Math.sin(gateYaw), nz = Math.cos(gateYaw);
    addArchedWindow(b, C.white, C.window, w * 0.34, bodyH * 0.32, x + nx * w * 0.5, 0.8, z + nz * w * 0.5, gateYaw);
  }
}

function addKremlinRoundTower(b: Builder, x: number, z: number, r: number, bodyH: number, star: Mat | null = null): void {
  addCyl(b, C.brick, r * 0.94, r * 1.02, bodyH, x, 0, z, 12);
  addCyl(b, C.brickDark, r * 1.04, r * 1.07, 1.7, x, 0, z, 12);
  addCyl(b, C.brickLight, r * 1.02, r * 1.02, 0.45, x, bodyH - 1.3, z, 12);
  addCyl(b, C.white, r * 1.04, r * 1.04, 0.32, x, bodyH - 0.65, z, 12);
  addCyl(b, C.brick, r * 0.75, r * 0.79, 5.0, x, bodyH, z, 12);
  addCyl(b, C.white, r * 0.81, r * 0.81, 0.32, x, bodyH + 4.7, z, 12);
  addCone(b, C.roofGreen, r * 0.95, 8.0, x, bodyH + 5.0, z, 12);
  const topY = bodyH + 13.0;
  addSphere(b, C.gold, 0.34, x, topY + 0.15, z, 8, 6);
  if (star) addTowerStar(b, star, r * 0.32, x, topY + 0.55 + r * 0.32, z, 0.5);
  else addCyl(b, C.goldLight, 0.06, 0.14, 2.0, x, topY + 0.2, z, 6);
  // round loopholes
  for (let k = 0; k < 6; k++) {
    const a = (k * TAU) / 6;
    addBox(b, C.window, 0.4, Math.max(1.6, bodyH * 0.1), 0.16, x + Math.sin(a) * r * 0.95, bodyH * 0.52, z + Math.cos(a) * r * 0.95, a);
  }
}

function addKremlinClock(b: Builder, cx: number, cy: number, cz: number, yaw: number, r: number): void {
  const face = new THREE.CircleGeometry(r, 24);
  face.rotateY(yaw); face.translate(cx, cy, cz);
  b.add(face, C.whiteWarm);
  const rim = new THREE.TorusGeometry(r + 0.12, 0.22, 5, 24);
  rim.rotateY(yaw); rim.translate(cx, cy, cz);
  b.add(rim, C.goldDark);
  for (let i = 0; i < 12; i++) {
    const a = (i * TAU) / 12;
    const tk = new THREE.BoxGeometry(i % 3 === 0 ? 0.24 : 0.13, i % 3 === 0 ? 0.62 : 0.38, 0.1);
    tk.translate(Math.sin(a) * r * 0.82, Math.cos(a) * r * 0.82, 0.07);
    tk.rotateY(yaw); tk.translate(cx, cy, cz);
    b.add(tk, C.iron);
  }
  for (let h = 0; h < 2; h++) {
    const hl = h === 0 ? r * 0.5 : r * 0.79;
    const hand = new THREE.BoxGeometry(h === 0 ? 0.3 : 0.22, hl, 0.1);
    hand.translate(0, hl * 0.35, 0.09);
    hand.rotateZ(h === 0 ? 0.8 : -0.55);
    hand.rotateY(yaw); hand.translate(cx, cy, cz);
    b.add(hand, C.iron);
  }
  const pin = new THREE.CircleGeometry(r * 0.14, 10);
  pin.translate(0, 0, 0.12); pin.rotateY(yaw); pin.translate(cx, cy, cz);
  b.add(pin, C.gold);
}


/**
 * Subdivide an XZ ground geometry and conform every vertex to the active terrain.
 * Used for the Kremlin interior plaza / lawns so the legacy interior floor and gardens
 * step down the Borovitsky hill with the terrain-following walls instead of hovering on
 * the south/river slope. `ground(x,z)` returns local y (metres) for raw V-frame x/z.
 */
function conformTerrainMesh(srcGeo: THREE.BufferGeometry, ground: (x: number, z: number) => number, lift: number, maxEdge = 24): THREE.BufferGeometry {
  const src = srcGeo.index ? srcGeo.toNonIndexed() : srcGeo;
  const p = src.getAttribute('position');
  const outPos: number[] = [];
  const outNorm: number[] = [];
  const groundPt = (b: number[], A: number[], B: number[], Cc: number[]) => {
    const x = (A[0] * b[0] + B[0] * b[1] + Cc[0] * b[2]);
    const z = (A[1] * b[0] + B[1] * b[1] + Cc[1] * b[2]);
    return [x, ground(x, z) + lift, z] as [number, number, number];
  };
  const addTri = (p0: number[], p1: number[], p2: number[]) => {
    // Orient every triangle so its normal points up (+Y).
    const ny = (p1[2] - p0[2]) * (p2[0] - p0[0]) - (p1[0] - p0[0]) * (p2[2] - p0[2]);
    if (ny < 0) { const t = p1; p1 = p2; p2 = t; }
    outPos.push(p0[0], p0[1], p0[2], p1[0], p1[1], p1[2], p2[0], p2[1], p2[2]);
    outNorm.push(0, 1, 0, 0, 1, 0, 0, 1, 0);
  };
  for (let i = 0; i < p.count; i += 3) {
    const A = [p.getX(i), p.getZ(i)], B = [p.getX(i + 1), p.getZ(i + 1)], Cc = [p.getX(i + 2), p.getZ(i + 2)];
    const e = Math.max(Math.hypot(B[0] - A[0], B[1] - A[1]), Math.hypot(Cc[0] - B[0], Cc[1] - B[1]), Math.hypot(A[0] - Cc[0], A[1] - Cc[1]));
    const n = Math.max(1, Math.ceil(e / maxEdge));
    const P = (ii: number, jj: number): [number, number, number] => groundPt([(n - ii - jj) / n, ii / n, jj / n], A, B, Cc);
    for (let ii = 0; ii < n; ii++) {
      for (let jj = 0; jj < n - ii; jj++) {
        addTri(P(ii, jj), P(ii + 1, jj), P(ii, jj + 1));
        if (ii + jj + 2 <= n) addTri(P(ii + 1, jj), P(ii + 1, jj + 1), P(ii, jj + 1));
      }
    }
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(outPos, 3));
  g.setAttribute('normal', new THREE.Float32BufferAttribute(normToFloat(outNorm), 3));
  g.computeBoundingSphere();
  if (src !== srcGeo) src.dispose();
  srcGeo.dispose();
  return g;
}
function normToFloat(a: number[]): Float32Array { return new Float32Array(a); }

function buildKremlin(b: Builder, rng: Rng): void {
  // Real OSM relation 1360641 perimeter (simplified to 17 corners), local metres from the landmark origin.
  const V: Array<[number, number]> = [
    [-108.2, -395.2], [-35.5, -325.6], [-14.5, -336.6], [-4.9, -327.2], [-20.2, -311.1],
    [198.2, -103.1], [221.8, -108.0], [211.1, -91.5], [327.6, 212.0], [-77.6, 263.3],
    [-286.6, 399.4], [-358.3, 314.1], [-347.9, 242.1], [-226.5, -48.5], [-246.3, -70.1],
    [-244.1, -100.1], [-207.6, -111.8],
  ];

  // Terrain datum shared with redSquareKremlin / kremlinPerimeter: the landmark's raw
  // V-frame maps to world as (V + SHIFT), and local y=0 is terrain at the landmark anchor.
  // Sampling the active SRTM terrain here lets the interior plaza, lawns and legacy trees
  // step down the 23 m Borovitsky hill toward the Moskva River instead of hovering.
  const kTerrain = getActiveTerrain();
  const K_E: [number, number] = [34.602224, 465.351411];
  const K_SHIFT_X = 50.750, K_SHIFT_Z = 465.691;
  const kBaseT = kTerrain ? kTerrain.heightAt(K_E[0], K_E[1]) : 0;
  const kGround = (vx: number, vz: number): number => (kTerrain ? kTerrain.heightAt(vx + K_SHIFT_X, vz + K_SHIFT_Z) - kBaseT : 0);
  const kOffMin = (vx: number, vz: number, hw: number, hd = hw): number => {
    let m = kGround(vx, vz);
    for (const [ux, uz] of [[-1, -1], [1, -1], [-1, 1], [1, 1], [1, 0], [-1, 0], [0, 1], [0, -1]] as [number, number][]) {
      m = Math.min(m, kGround(vx + ux * hw, vz + uz * hd));
    }
    return m;
  };

  // Paved interior footprint (shape follows the wall polygon), conformed to terrain.
  const baseShape = new THREE.Shape();
  V.forEach(([x, z], i) => { if (i === 0) baseShape.moveTo(x, -z); else baseShape.lineTo(x, -z); });
  baseShape.closePath();
  const baseGeoFlat = new THREE.ShapeGeometry(baseShape, 1);
  baseGeoFlat.rotateX(-PI / 2);
  b.add(conformTerrainMesh(baseGeoFlat, kGround, 0.055, 26), C.plaza);

  // South / west / north perimeter wall (river side, Alexander Garden, north-west) and the
  // 12 remaining towers (Troitskaya, Kutafya, Borovitskaya, Vodovzvodnaya, Srednyaya
  // Arsenalnaya, Komendantskaya, Oruzheynaya, Blagoveshchenskaya, Taynitskaya, 1-ya/2-ya
  // Bezymyannye, Petrovskaya) are built by the detailed, terrain-following kremlinPerimeter
  // module below (same V-frame; bases follow the SRTM slope down to the Moskva River).
  for (const part of kremlinPerimeterParts()) b.add(part.geo, part.mat);

  // Detailed Red Square-facing wall + Spasskaya, Nikolskaya, Senatskaya, Corner Arsenalnaya,
  // Tsarskaya, Nabatnaya, Konstantino-Eleninskaya and Beklemishevskaya towers.
  for (const part of redSquareKremlinParts()) b.add(part.geo, part.mat);

  // ---- Interior: detailed Cathedral Square ensemble (Dormition, Annunciation, Archangel, Ivan the Great Bell Tower).
  buildKremlinCathedrals(b);
  // Faceted Chamber, Patriarch's Palace and the Saviour-on-Bor (Terem) church.
  buildKremlinSquareExtra(b);

  // Detailed, terrain-fitted palaces: Grand Kremlin Palace, Senate Palace, Arsenal.
  buildKremlinPalaces(b, kGround);

  // Green lawns and legacy trees inside the walls, all terrain-conformed.
  const lawn = (rx: number, rz: number, x: number, z: number, mat: Mat): void => {
    const g = new THREE.CircleGeometry(1, 28);
    g.rotateX(-PI / 2);
    g.scale(rx, 1, rz);
    g.translate(x, 0, z);
    b.add(conformTerrainMesh(g, kGround, 0.17, 22), mat);
  };
  lawn(38, 135, -255, 45, C.grassDark);
  lawn(58, 46, 25, 322, C.grass);
  lawn(88, 44, -102, -335, C.grassDark);
  lawn(46, 40, -88, 258, C.grass);
  const kTree = (x: number, z: number, s: number, tint: number): void => addTree(b, x, z, s, tint, kGround(x, z) + 0.02);
  for (let i = 0; i < 11; i++) kTree(-252 + (i % 2) * 5, -105 + i * 31, 0.95, i);
  for (let i = 0; i < 7; i++) kTree(-65 + i * 26, 322, 1.05, i + 2);
  for (let i = 0; i < 7; i++) kTree(-160 + i * 30, -334, 0.95, i + 1);
  for (let i = 0; i < 4; i++) kTree(-100 + i * 13, 258, 0.8, i);
  kTree(42, 142, 1.0, 5);
  kTree(44, 95, 0.9, 6);
  kTree(74, 138, 0.9, 7);
}

// ---------------------------------------------------------------- dispatcher

/**
 * Create one procedural Moscow landmark.
 * @param kind which landmark to build
 * @param opts seed (deterministic variation) and uniform scale multiplier
 * @returns THREE.Group centred at the origin, ground at y=0, front toward +Z
 */
export function createLandmark(kind: LandmarkKind, opts: LandmarkOptions = {}): THREE.Group {
  if (kind === 'leninMausoleum' || kind === 'lobnoyeMesto' || kind === 'mininPozharsky') return createRedSquareSouth(kind, opts);
  // Detailed, textured, self-contained module for the State Historical Museum (Red Square north end).
  if (kind === 'historicalMuseum') return createHistoricalMuseum(opts);
  if (kind === 'bolshoi') return createBolshoi(opts);
  // Manezhnaya Square edge: detailed Hotel Moskva + low Okhotny Ryad glass dome.
  if (kind === 'hotelMoskva') return createHotelMoskva(opts);
  if (kind === 'okhotnyRyad') return createOkhotnyRyad(opts);
  // High-fidelity Moscow City skyscraper cluster (real OSM tower positions, glass curtain walls).
  if (kind === 'moscowCity') return createMoscowCity(opts);
  if (kind === 'manege') return createManege(opts);
  if (kind === 'msu') return createMsu(opts);
  if (kind === 'sevenSisters') return createSevenSisters(opts);
  // Detailed textured GUM arcade (east side of Red Square).
  if (kind === 'gum') return createRedSquareGum(opts);
  if (kind === 'middleRows') return createMiddleRows(opts);
  // High-poly Cathedral of Christ the Saviour (less angular, smooth ribbed gold domes).
  if (kind === 'christSaviour') return createChristSaviour(opts);
  // Lane 7 high-fidelity rebuilds: VDNKh main entrance, Ostankino Tower, Luzhniki Stadium.
  if (kind === 'vdnkh') return createVdnkhArch(opts);
  if (kind === 'ostankino') return createOstankinoTower(opts);
  if (kind === 'luzhniki') return createLuzhnikiArena(opts);
  const seed = (opts.seed === undefined ? hashString(kind) : (Number(opts.seed) >>> 0)) >>> 0;
  const rng = mulberry32(seed);
  const b = new Builder();
  switch (kind) {
    case 'saintBasil': buildSaintBasil(b); break;
    case 'kremlin': buildKremlin(b, rng); break;
    case 'zaryadye': buildZaryadye(b, rng); break;
    case 'kazanCathedral': buildKazanCathedral(b, rng); break;
    case 'resurrectionGates': buildResurrectionGates(b, rng); break;
    case 'iberianChapel': buildIberianChapel(b, rng); break;
    case 'genericChurch': buildGenericChurch(b, rng); break;
    default: throw new Error('Unknown landmark kind: ' + String(kind));
  }
  const group = b.finish(kind, kind === 'kremlin');
  group.userData.kind = kind;
  group.userData.seed = seed;
  // Large terrain-following model: its parts sample SRTM themselves and span a 23 m hill, so the
  // landmark must be seated at its entry ground height (not at the min terrain under its huge bbox).
  if (kind === 'kremlin') group.userData.followTerrain = true;
  const rawScale = opts.scale === undefined ? 1 : Number(opts.scale);
  const scale = Number.isFinite(rawScale) && rawScale > 0 ? rawScale : 1;
  group.userData.unscaledHeight = group.userData.height;
  group.userData.scale = scale;
  if (scale !== 1) {
    const fp = group.userData.footprint as number[];
    group.scale.setScalar(scale);
    group.userData.height = Math.round((group.userData.height as number) * scale * 100) / 100;
    group.userData.footprint = [Math.round(fp[0] * scale), Math.round(fp[1] * scale)];
  }
  return group;
}

