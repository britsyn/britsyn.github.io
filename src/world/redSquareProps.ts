/* BIKE MOSCOW 2.0 — Red Square plaza furniture & lighting (self-contained module).
 *
 * Adds the human-scale street furniture that the generic per-tile furniture pass
 * cannot place on Red Square (the square is a pedestrian area with no class-0–4
 * roads or green polygons): ornate double-arm cast-iron lamps along the GUM and
 * Kremlin-wall edges, small warm ground floodlights washing the Kremlin wall,
 * cast-iron bollards by the Spasskaya gate approach, benches and litter bins.
 *
 * Coordinates are real OSM-derived world metres (relation 1577673 Red Square,
 * GUM footprint way centroid/facade, tower coordinates from tile 0_0). All
 * props fall inside tile 0_0; other tiles return null with zero cost.
 *
 * Deterministic: no RNG, fixed placement tables. Shared prototypes + one merged
 * opaque mesh and one merged emissive glass mesh => 2 draw calls for the square.
 * No collision registration: furniture is deliberately decorative and passable.
 */

import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { TILE_SIZE } from '../config';
import type { TerrainSampler } from './terrain';

type RGB = [number, number, number];

const IRON: RGB = [0.105, 0.115, 0.125];
const IRON_LIGHT: RGB = [0.24, 0.25, 0.26];
const GOLD: RGB = [0.62, 0.47, 0.2];
const GRANITE: RGB = [0.28, 0.28, 0.29];
const GRANITE_LIGHT: RGB = [0.42, 0.42, 0.43];
const WOOD: RGB = [0.45, 0.28, 0.15];
const WOOD_DARK: RGB = [0.36, 0.22, 0.12];
const BIN_GREEN: RGB = [0.18, 0.23, 0.2];

// ---------------------------------------------------------------------------
// Geometry helpers
// ---------------------------------------------------------------------------

function painted(geometry: THREE.BufferGeometry, color: RGB): THREE.BufferGeometry {
  const g = geometry.index ? geometry.toNonIndexed() : geometry;
  const pos = g.getAttribute('position');
  const colors = new Float32Array(pos.count * 3);
  for (let i = 0; i < pos.count; i++) {
    colors[i * 3] = color[0]; colors[i * 3 + 1] = color[1]; colors[i * 3 + 2] = color[2];
  }
  g.setAttribute('color', new THREE.BufferAttribute(colors, 3));
  return g;
}

function merge(parts: THREE.BufferGeometry[]): THREE.BufferGeometry {
  const g = mergeGeometries(parts, false);
  if (!g) throw new Error('redSquareProps: mergeGeometries failed');
  return g;
}

function box(w: number, h: number, d: number, color: RGB, x: number, y: number, z: number, rotY = 0): THREE.BufferGeometry {
  const g = new THREE.BoxGeometry(w, h, d);
  if (rotY) g.rotateY(rotY);
  g.translate(x, y, z);
  return painted(g, color);
}

function cyl(rt: number, rb: number, h: number, seg: number, color: RGB, x: number, y: number, z: number, rotY = 0): THREE.BufferGeometry {
  const g = new THREE.CylinderGeometry(rt, rb, h, seg);
  if (rotY) g.rotateY(rotY);
  g.translate(x, y, z);
  return painted(g, color);
}

function sphere(r: number, color: RGB, x: number, y: number, z: number): THREE.BufferGeometry {
  const g = new THREE.SphereGeometry(r, 8, 6);
  g.translate(x, y, z);
  return painted(g, color);
}

function cone(r: number, h: number, seg: number, color: RGB, x: number, y: number, z: number): THREE.BufferGeometry {
  const g = new THREE.ConeGeometry(r, h, seg);
  g.translate(x, y, z);
  return painted(g, color);
}

// ---------------------------------------------------------------------------
// Prototypes (built once, cloned + placed into the merged tile batches)
// ---------------------------------------------------------------------------

interface LampProto { opaque: THREE.BufferGeometry; glass: THREE.BufferGeometry; }

let lampProto: LampProto | null = null;

/** Ornate Moscow cast-iron square lamp: granite plinth, fluted shaft, two scroll
 *  arms with hanging hexagonal lanterns and a taller central crown lantern (~7.6 m). */
function getLampProto(): LampProto {
  if (lampProto) return lampProto;
  const parts: THREE.BufferGeometry[] = [];
  // Octagonal granite plinth + cast-iron base.
  parts.push(cyl(0.42, 0.58, 0.34, 8, GRANITE, 0, 0.17, 0));
  parts.push(cyl(0.34, 0.42, 0.16, 8, GRANITE_LIGHT, 0, 0.42, 0));
  parts.push(cyl(0.22, 0.35, 0.78, 8, IRON, 0, 0.89, 0));
  parts.push(cyl(0.29, 0.29, 0.1, 8, GOLD, 0, 1.32, 0));
  parts.push(cyl(0.17, 0.23, 0.14, 8, IRON_LIGHT, 0, 1.44, 0));
  // Fluted shaft with decorative collars.
  parts.push(cyl(0.075, 0.155, 4.3, 8, IRON, 0, 3.65, 0));
  parts.push(cyl(0.125, 0.125, 0.11, 8, GOLD, 0, 2.25, 0));
  parts.push(cyl(0.105, 0.105, 0.1, 8, GOLD, 0, 4.35, 0));
  parts.push(cyl(0.2, 0.14, 0.2, 8, IRON_LIGHT, 0, 5.62, 0));
  // Ornate scroll arms (mirrored) reaching out to the hanging lanterns.
  for (const s of [-1, 1]) {
    const pts = [
      new THREE.Vector3(s * 0.05, 5.55, 0),
      new THREE.Vector3(s * 0.34, 5.94, 0),
      new THREE.Vector3(s * 0.7, 6.08, 0),
      new THREE.Vector3(s * 1.0, 6.0, 0),
      new THREE.Vector3(s * 1.16, 5.79, 0),
    ];
    const arm = new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 10, 0.045, 5, false);
    parts.push(painted(arm, IRON));
    // Scroll curl under each arm.
    const curl = new THREE.TorusGeometry(0.19, 0.03, 5, 10, Math.PI * 1.35);
    curl.rotateZ(s > 0 ? -0.5 : Math.PI - 1.0);
    curl.translate(s * 0.46, 5.68, 0);
    parts.push(painted(curl, IRON_LIGHT));
    // Hanging lantern ironwork at x = s * 1.16.
    const lx = s * 1.16;
    parts.push(cyl(0.1, 0.16, 0.12, 6, IRON, lx, 5.76, 0));
    parts.push(cyl(0.27, 0.21, 0.08, 6, IRON, lx, 5.24, 0));
    parts.push(cone(0.29, 0.26, 6, IRON_LIGHT, lx, 5.88, 0));
    parts.push(cone(0.045, 0.24, 6, GOLD, lx, 6.1, 0));
    for (let k = 0; k < 6; k++) {
      const a = (k * Math.PI) / 3;
      const rib = new THREE.BoxGeometry(0.022, 0.5, 0.035);
      rib.translate(0.225, 5.48, 0); rib.rotateY(a); rib.translate(lx, 0, 0);
      parts.push(painted(rib, IRON));
    }
  }
  // Central stem + crown lantern.
  parts.push(cyl(0.055, 0.08, 0.62, 8, IRON, 0, 6.02, 0));
  parts.push(sphere(0.11, GOLD, 0, 5.86, 0));
  parts.push(cyl(0.32, 0.26, 0.1, 6, IRON, 0, 6.28, 0));
  parts.push(cone(0.35, 0.36, 6, IRON_LIGHT, 0, 7.01, 0));
  parts.push(cone(0.05, 0.55, 6, GOLD, 0, 7.45, 0));
  for (let k = 0; k < 6; k++) {
    const a = (k * Math.PI) / 3;
    const rib = new THREE.BoxGeometry(0.025, 0.6, 0.04);
    rib.translate(0.27, 6.58, 0); rib.rotateY(a);
    parts.push(painted(rib, IRON));
  }

  const glassParts: THREE.BufferGeometry[] = [];
  for (const s of [-1, 1]) {
    const g = new THREE.CylinderGeometry(0.17, 0.255, 0.5, 6);
    g.translate(s * 1.16, 5.51, 0);
    glassParts.push(g.index ? g.toNonIndexed() : g);
  }
  const crownGlass = new THREE.CylinderGeometry(0.19, 0.29, 0.6, 6);
  crownGlass.translate(0, 6.6, 0);
  glassParts.push(crownGlass.index ? crownGlass.toNonIndexed() : crownGlass);

  lampProto = { opaque: merge(parts), glass: merge(glassParts) };
  return lampProto;
}

let bollardProto: THREE.BufferGeometry | null = null;

/** Cast-iron Moscow bollard: stepped base, fluted tapered shaft, bronze collar, ball cap. */
function getBollardProto(): THREE.BufferGeometry {
  if (bollardProto) return bollardProto;
  const parts: THREE.BufferGeometry[] = [];
  parts.push(cyl(0.2, 0.25, 0.12, 10, GRANITE, 0, 0.06, 0));
  parts.push(cyl(0.135, 0.17, 0.62, 10, IRON, 0, 0.43, 0));
  parts.push(cyl(0.15, 0.15, 0.08, 10, GOLD, 0, 0.74, 0));
  parts.push(cyl(0.105, 0.135, 0.18, 10, IRON, 0, 0.87, 0));
  parts.push(sphere(0.12, IRON_LIGHT, 0, 1.0, 0));
  parts.push(cone(0.035, 0.1, 8, GOLD, 0, 1.14, 0));
  bollardProto = merge(parts);
  return bollardProto;
}

let benchProto: THREE.BufferGeometry | null = null;

/** Classic Moscow park bench: cast-iron ends + armrests, wooden slats, 1.9 m wide. */
function getBenchProto(): THREE.BufferGeometry {
  if (benchProto) return benchProto;
  const parts: THREE.BufferGeometry[] = [];
  for (let i = 0; i < 3; i++) {
    parts.push(box(1.9, 0.055, 0.125, i % 2 === 0 ? WOOD : WOOD_DARK, 0, 0.455, -0.16 + i * 0.155));
  }
  for (let i = 0; i < 3; i++) {
    parts.push(box(1.9, 0.115, 0.05, i % 2 === 0 ? WOOD_DARK : WOOD, 0, 0.64 + i * 0.155, -0.265));
  }
  for (const sx of [-0.78, 0.78]) {
    parts.push(box(0.075, 0.45, 0.46, IRON, sx, 0.225, 0));
    parts.push(box(0.075, 0.64, 0.06, IRON, sx, 0.63, -0.265));
    parts.push(box(0.095, 0.055, 0.54, IRON_LIGHT, sx, 0.61, 0));
    parts.push(box(0.14, 0.05, 0.6, IRON, sx, 0.025, 0));
    // Decorative scroll arm support.
    const scroll = new THREE.TorusGeometry(0.12, 0.022, 4, 8, Math.PI * 1.4);
    scroll.rotateY(Math.PI / 2); scroll.translate(sx, 0.5, 0.24);
    parts.push(painted(scroll, IRON_LIGHT));
  }
  parts.push(box(1.64, 0.05, 0.055, IRON, 0, 0.405, 0));
  benchProto = merge(parts);
  return benchProto;
}

let binProto: THREE.BufferGeometry | null = null;

/** Ornate cast-iron litter bin with bronze rim. */
function getBinProto(): THREE.BufferGeometry {
  if (binProto) return binProto;
  const parts: THREE.BufferGeometry[] = [];
  parts.push(cyl(0.27, 0.31, 0.12, 8, IRON, 0, 0.1, 0));
  parts.push(cyl(0.25, 0.21, 0.62, 8, BIN_GREEN, 0, 0.48, 0));
  parts.push(cyl(0.29, 0.26, 0.13, 8, GOLD, 0, 0.855, 0));
  parts.push(cyl(0.205, 0.205, 0.03, 8, IRON, 0, 0.93, 0));
  const lid = new THREE.TorusGeometry(0.25, 0.025, 4, 10);
  lid.rotateX(Math.PI / 2); lid.translate(0, 0.945, 0);
  parts.push(painted(lid, GOLD));
  binProto = merge(parts);
  return binProto;
}

interface FloodProto { opaque: THREE.BufferGeometry; lens: THREE.BufferGeometry; }

let floodProto: FloodProto | null = null;

/** Small ground-mounted warm floodlight aimed up at the Kremlin wall. */
function getFloodProto(): FloodProto {
  if (floodProto) return floodProto;
  const parts: THREE.BufferGeometry[] = [];
  parts.push(box(0.42, 0.05, 0.3, IRON, 0, 0.025, 0)); // base plate
  // Tilted housing (~55 deg up toward the wall): local -z is the wall side.
  const body = new THREE.BoxGeometry(0.32, 0.16, 0.26);
  body.rotateX(-0.95);
  body.translate(0, 0.22, -0.03);
  parts.push(painted(body, IRON_LIGHT));
  const bracket = new THREE.BoxGeometry(0.05, 0.2, 0.24);
  bracket.translate(0, 0.14, 0);
  parts.push(painted(bracket, IRON));
  const lens = new THREE.PlaneGeometry(0.27, 0.13);
  lens.rotateX(-0.95 - Math.PI / 2);
  lens.translate(0, 0.3, -0.12);
  floodProto = { opaque: merge(parts), lens: lens.index ? lens.toNonIndexed() : lens };
  return floodProto;
}

// ---------------------------------------------------------------------------
// Placement tables (world metres; tile 0_0 => tile-local == world)
// ---------------------------------------------------------------------------

interface Placement { x: number; z: number; rot: number; scale?: number; }

function lerp(a: number[], b: number[], t: number): [number, number] {
  return [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];
}
function yawAlong(dx: number, dz: number): number { return Math.atan2(-dz, dx); }

/** GUM main (SW) facade runs ~(134,72) -> (296,224); lamps 9 m out into the square. */
const GUM_LINE: [number[], number[]] = [[128.1, 78.8], [290.1, 230.8]];
/** kremlin east wall: Nikolskaya (31,142) -> Senatskaya (140,255) -> Spasskaya (253,363). */
const WALL_NIK_SEN: [number[], number[]] = [[31, 142], [140, 255]];
const WALL_SEN_SPA: [number[], number[]] = [[140, 255], [253, 363]];

function buildPlacements(): {
  lamps: Placement[]; bollards: Placement[]; benches: Placement[]; bins: Placement[]; floods: Placement[];
} {
  const lamps: Placement[] = [];
  const benches: Placement[] = [];
  const bins: Placement[] = [];
  const bollards: Placement[] = [];
  const floods: Placement[] = [];

  // 10 ornate lamps along the GUM side, arms parallel to the facade.
  const gumDir = [GUM_LINE[1][0] - GUM_LINE[0][0], GUM_LINE[1][1] - GUM_LINE[0][1]];
  const gumYaw = yawAlong(gumDir[0], gumDir[1]);
  // Inward normal into the square (SW of the GUM facade).
  const gumN = [-0.66, 0.75];
  for (let i = 0; i < 10; i++) {
    const t = (i + 0.5) / 10;
    const [x, z] = lerp(GUM_LINE[0], GUM_LINE[1], t);
    lamps.push({ x, z, rot: gumYaw });
  }
  // 4 benches + bins between lamps, set 4.5 m further into the square, facing the square.
  const benchYaw = Math.atan2(gumN[0], gumN[1]);
  for (const t of [0.16, 0.39, 0.62, 0.85]) {
    const [lx, lz] = lerp(GUM_LINE[0], GUM_LINE[1], t);
    const bx = lx + gumN[0] * 4.8, bz = lz + gumN[1] * 4.8;
    benches.push({ x: bx, z: bz, rot: benchYaw });
    if (t !== 0.62) bins.push({ x: bx - gumN[0] * 1.5 + 1.55, z: bz - gumN[1] * 1.5 - 1.4, rot: 0.4 });
  }
  // 3 benches on the St Basil side of the square facing the cathedral.
  const stBasilBenches: Array<[number, number]> = [[292, 300], [300, 322], [310, 345]];
  for (const [x, z] of stBasilBenches) benches.push({ x, z, rot: Math.atan2(0.66, 0.75) + 0.15 });
  bins.push({ x: 296, z: 336, rot: 1.1 });

  // Lamps on the Kremlin-wall side (avoiding the Lenin Mausoleum footprint).
  const wallNormal = [0.73, -0.68]; // NE, into the square
  const wallLampOff = 9;
  for (const d of [25, 55, 85, 115]) {
    const segLen = 157;
    const [x0, z0] = lerp(WALL_NIK_SEN[0], WALL_NIK_SEN[1], d / segLen);
    lamps.push({ x: x0 + wallNormal[0] * wallLampOff, z: z0 + wallNormal[1] * wallLampOff, rot: yawAlong(0.68, 0.73) });
  }
  for (const d of [45, 80, 115]) {
    const segLen = 160;
    const [x0, z0] = lerp(WALL_SEN_SPA[0], WALL_SEN_SPA[1], d / segLen);
    lamps.push({ x: x0 + wallNormal[0] * wallLampOff, z: z0 + wallNormal[1] * wallLampOff, rot: yawAlong(0.66, 0.75) });
  }
  // Two lamps flanking the Vasilyevsky Spusk descent toward St Basil.
  lamps.push({ x: 296, z: 342, rot: yawAlong(0.7, 0.7) });
  lamps.push({ x: 276, z: 314, rot: yawAlong(0.7, 0.7) });

  // Ground floodlights washing the Kremlin wall (between the wall and the lamps).
  const floodOff = 2.6;
  const floodTimes: Array<[string, number]> = [
    ['a', 0.1], ['a', 0.28], ['a', 0.46], ['a', 0.64], ['a', 0.82],
    ['b', 0.08], ['b', 0.24], ['b', 0.4], ['b', 0.56], ['b', 0.72], ['b', 0.88],
  ];
  for (const [seg, t] of floodTimes) {
    const [ax, az] = seg === 'a' ? WALL_NIK_SEN[0] : WALL_SEN_SPA[0];
    const [bx, bz] = seg === 'a' ? WALL_NIK_SEN[1] : WALL_SEN_SPA[1];
    const [x0, z0] = lerp([ax, az], [bx, bz], t);
    const fx = x0 + wallNormal[0] * floodOff, fz = z0 + wallNormal[1] * floodOff;
    // Skip floodlights that would sit inside the Mausoleum footprint.
    if (fx > 128 && fx < 195 && fz > 198 && fz < 264) continue;
    // Local -z must face the wall => rotation so local -z maps to -wallNormal.
    floods.push({ x: fx, z: fz, rot: Math.atan2(wallNormal[0], wallNormal[1]) + Math.PI });
  }

  // Granite/iron bollards framing the Spasskaya gate approach.
  const gateArc: Array<[number, number]> = [
    [224, 334], [232, 327], [241, 322], [251, 318], [261, 317], [271, 319], [280, 324],
  ];
  for (const [x, z] of gateArc) bollards.push({ x, z, rot: 0 });
  // Short row on the Vasilyevsky Spusk edge near Lobnoye Mesto.
  for (const [x, z] of [[298, 305], [308, 313], [318, 321], [328, 330], [338, 340]]) {
    bollards.push({ x, z, rot: 0 });
  }

  return { lamps, bollards, benches, bins, floods };
}

// ---------------------------------------------------------------------------
// Batch assembly (tile-local coordinates)
// ---------------------------------------------------------------------------

function placed(proto: THREE.BufferGeometry, p: Placement, ox: number, oz: number, terrain: TerrainSampler): THREE.BufferGeometry {
  const g = proto.clone();
  const s = p.scale ?? 1;
  const m = new THREE.Matrix4().compose(
    new THREE.Vector3(p.x - ox, terrain.heightAt(p.x, p.z), p.z - oz),
    new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0, 1, 0), p.rot),
    new THREE.Vector3(s, s, s),
  );
  g.applyMatrix4(m);
  return g;
}

export interface RedSquarePropsStats { lamps: number; bollards: number; benches: number; bins: number; floodlights: number; drawCalls: number; }

let opaqueMat: THREE.MeshStandardMaterial | null = null;
let glassMat: THREE.MeshStandardMaterial | null = null;

function getOpaqueMat(): THREE.MeshStandardMaterial {
  if (!opaqueMat) opaqueMat = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.56, metalness: 0.42 });
  return opaqueMat;
}
function getGlassMat(): THREE.MeshStandardMaterial {
  if (!glassMat) glassMat = new THREE.MeshStandardMaterial({
    color: 0xfff0cf, roughness: 0.28, metalness: 0.05,
    emissive: 0xffc26e, emissiveIntensity: 1.15,
  });
  return glassMat;
}

/** Only tile (0,0) contains the Red Square placements (x 30..310, z 70..360). */
export function buildRedSquareProps(tx: number, tz: number, terrain: TerrainSampler): THREE.Group | null {
  if (tx !== 0 || tz !== 0) return null;
  const ox = tx * TILE_SIZE, oz = tz * TILE_SIZE;
  const placement = buildPlacements();
  const group = new THREE.Group();
  group.name = 'red_square_props';

  const opaqueParts: THREE.BufferGeometry[] = [];
  const glassParts: THREE.BufferGeometry[] = [];

  const lamp = getLampProto();
  for (const p of placement.lamps) {
    opaqueParts.push(placed(lamp.opaque, p, ox, oz, terrain));
    glassParts.push(placed(lamp.glass, p, ox, oz, terrain));
  }
  const bollard = getBollardProto();
  for (const p of placement.bollards) opaqueParts.push(placed(bollard, p, ox, oz, terrain));
  const bench = getBenchProto();
  for (const p of placement.benches) opaqueParts.push(placed(bench, p, ox, oz, terrain));
  const bin = getBinProto();
  for (const p of placement.bins) opaqueParts.push(placed(bin, p, ox, oz, terrain));
  const flood = getFloodProto();
  for (const p of placement.floods) {
    opaqueParts.push(placed(flood.opaque, p, ox, oz, terrain));
    // Lens sits ~0.15 m above the fixture; approximate with a small upward translate after placement.
    const lensGeo = placed(flood.lens, p, ox, oz, terrain);
    lensGeo.translate(0, 0.02, 0);
    glassParts.push(lensGeo);
  }

  let drawCalls = 0;
  if (opaqueParts.length) {
    const opaque = new THREE.Mesh(merge(opaqueParts), getOpaqueMat());
    opaque.name = 'red_square_props_opaque';
    opaque.castShadow = true; opaque.receiveShadow = true;
    opaque.userData.sharedGeometry = true;
    group.add(opaque); drawCalls++;
  }
  if (glassParts.length) {
    const glass = new THREE.Mesh(merge(glassParts), getGlassMat());
    glass.name = 'red_square_props_lanterns';
    glass.castShadow = false; glass.receiveShadow = false;
    glass.userData.sharedGeometry = true;
    group.add(glass); drawCalls++;
  }

  const stats: RedSquarePropsStats = {
    lamps: placement.lamps.length, bollards: placement.bollards.length,
    benches: placement.benches.length, bins: placement.bins.length,
    floodlights: placement.floods.length, drawCalls,
  };
  group.userData.redSquareProps = stats;
  return group;
}

export function disposeRedSquareProps(group: THREE.Group): void {
  group.traverse((o) => {
    const m = o as THREE.Mesh;
    if (m.isMesh && m.userData.sharedGeometry) m.geometry.dispose();
  });
  group.clear();
  group.removeFromParent();
}

/** Expose placement tables for tests/QA without building geometry. */
export function redSquarePropPlacements(): ReturnType<typeof buildPlacements> { return buildPlacements(); }
