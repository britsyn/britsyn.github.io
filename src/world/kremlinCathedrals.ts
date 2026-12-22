/* BIKE MOSCOW 2.0 — Kremlin Cathedral Square ensemble (inside the Moscow Kremlin).
 *
 * Replaces the crude box-and-drum interior cathedral stubs of buildKremlin with
 * detailed original procedural models:
 *   - Dormition Cathedral (Успенский собор): 5 gold domes, white-stone walls with
 *     pilasters, two tiers of arched windows, zakomara gables, arcature frieze and
 *     three eastern apses;
 *   - Annunciation Cathedral (Благовещенский собор): 3 gold domes, zakomara gables,
 *     arcature, south gallery/porch with tent roof;
 *   - Archangel Cathedral (Архангельский собор): 5 gold domes, pilasters, two tiers
 *     of arched windows, zakomara gables and arcature frieze;
 *   - Ivan the Great Bell Tower (Колокольня Ивана Великого, ~82 m): six tapering
 *     octagonal white-stone tiers with arcaded belfry openings, pilaster ribs,
 *     cornices, kokoshnik rings, gold neck + onion + cross, plus the adjacent
 *     Assumption Belfry (Успенская звонница) with three bell arches and green roof.
 *
 * Geometry is added to the same Builder/material set as buildKremlin, so the
 * existing lm_* photo-PBR pass applies automatically. Deterministic; no assets.
 * Local coordinates match buildKremlin (metres, origin at the landmark anchor).
 */

import * as THREE from 'three';
import {
  type Builder,
  C,
  addBox, addCyl, addCone, addSphere, addPyramid, addGableRoof,
  addArchedWindow, addWindow, addOnion, addCross,
} from './landmarks';

const TAU = Math.PI * 2;
const PI = Math.PI;

// ---------------------------------------------------------------- local helpers

/** Keel (ogee) gable panel facing +Z before yaw. */
function keelShape(w: number, h: number): THREE.Shape {
  const sh = new THREE.Shape();
  sh.moveTo(-w / 2, 0); sh.lineTo(w / 2, 0); sh.lineTo(w / 2, h * 0.34);
  sh.quadraticCurveTo(w * 0.45, h * 0.74, 0, h);
  sh.quadraticCurveTo(-w * 0.45, h * 0.74, -w / 2, h * 0.34);
  sh.closePath();
  return sh;
}

function addGablePanel(b: Builder, mat: THREE.Material, inner: THREE.Material | null, w: number, h: number, x: number, y0: number, z: number, yaw = 0, depth = 0.36): void {
  const base = new THREE.ExtrudeGeometry(keelShape(w, h), { depth, bevelEnabled: false, curveSegments: 6 });
  base.translate(0, 0, -depth / 2);
  if (yaw !== 0) base.rotateY(yaw);
  base.translate(x, y0, z);
  b.add(base, mat);
  if (inner) {
    const g = new THREE.ExtrudeGeometry(keelShape(w * 0.6, h * 0.64), { depth: 0.14, bevelEnabled: false, curveSegments: 6 });
    g.translate(0, h * 0.05, depth / 2 - 0.03);
    if (yaw !== 0) g.rotateY(yaw);
    g.translate(x, y0, z);
    b.add(g, inner);
  }
}

/** Ring of keel gables standing tangentially around a drum/church base. */
function addKokRing(b: Builder, mat: THREE.Material, inner: THREE.Material | null, cx: number, cy: number, cz: number, r: number, count: number, w: number, h: number, phase = 0, depth = 0.36): void {
  for (let i = 0; i < count; i++) {
    const a = phase + (i / count) * TAU;
    addGablePanel(b, mat, inner, w, h, cx + Math.sin(a) * r, cy, cz + Math.cos(a) * r, a, depth);
  }
}

/** Row of small blind arcature gables along the four wall faces just below the cornice. */
function addArcature(b: Builder, cx: number, cz: number, w: number, d: number, y0: number, step = 1.85, gw = 1.25, gh = 1.0): void {
  const nx = Math.max(2, Math.floor(w / step)), nz = Math.max(2, Math.floor(d / step));
  const sx = w / nx, sz = d / nz;
  for (let i = 0; i < nx; i++) {
    const x = cx - w / 2 + sx * (i + 0.5);
    addGablePanel(b, C.white, null, gw, gh, x, y0, cz + d / 2 + 0.16, 0, 0.22);
    addGablePanel(b, C.white, null, gw, gh, x, y0, cz - d / 2 - 0.16, PI, 0.22);
  }
  for (let i = 0; i < nz; i++) {
    const z = cz - d / 2 + sz * (i + 0.5);
    addGablePanel(b, C.white, null, gw, gh, cx + w / 2 + 0.16, y0, z, PI / 2, 0.22);
    addGablePanel(b, C.white, null, gw, gh, cx - w / 2 - 0.16, y0, z, -PI / 2, 0.22);
  }
}

/** Arched windows on all four faces of an axis-aligned rectangular building. */
function addFacadeArches(b: Builder, cx: number, cz: number, w: number, d: number, y0: number, ww: number, wh: number, nNS: number, nEW: number, frameMat = C.whiteWarm, paneMat = C.window): void {
  const bx = w / (nNS + 1), bz = d / (nEW + 1);
  for (let i = 1; i <= nNS; i++) {
    const x = cx - w / 2 + bx * i;
    addArchedWindow(b, frameMat, paneMat, ww, wh, x, y0, cz + d / 2 + 0.02, 0);
    addArchedWindow(b, frameMat, paneMat, ww, wh, x, y0, cz - d / 2 - 0.02, PI);
  }
  for (let i = 1; i <= nEW; i++) {
    const z = cz - d / 2 + bz * i;
    addArchedWindow(b, frameMat, paneMat, ww, wh, cx + w / 2 + 0.02, y0, z, PI / 2);
    addArchedWindow(b, frameMat, paneMat, ww, wh, cx - w / 2 - 0.02, y0, z, -PI / 2);
  }
}

/** Zakomara gable row along the top of a rectangular wall. */
function addZakomary(b: Builder, cx: number, cz: number, w: number, d: number, y0: number, nNS: number, nEW: number, gh = 3.0): void {
  const sx = w / nNS, sz = d / nEW;
  for (let i = 0; i < nNS; i++) {
    const x = cx - w / 2 + sx * (i + 0.5);
    addGablePanel(b, C.white, C.whiteWarm, sx * 0.86, gh, x, y0, cz + d / 2 + 0.22, 0, 0.42);
    addGablePanel(b, C.white, C.whiteWarm, sx * 0.86, gh, x, y0, cz - d / 2 - 0.22, PI, 0.42);
  }
  for (let i = 0; i < nEW; i++) {
    const z = cz - d / 2 + sz * (i + 0.5);
    addGablePanel(b, C.white, C.whiteWarm, sz * 0.86, gh, cx + w / 2 + 0.22, y0, z, PI / 2, 0.42);
    addGablePanel(b, C.white, C.whiteWarm, sz * 0.86, gh, cx - w / 2 - 0.22, y0, z, -PI / 2, 0.42);
  }
}

/** White pilasters at the four corners plus intermediate wall pilasters. */
function addWallPilasters(b: Builder, cx: number, cz: number, w: number, d: number, h: number, nNS: number, nEW: number): void {
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) {
    addBox(b, C.white, 1.15, h, 1.15, cx + sx * (w / 2 - 0.35), 0, cz + sz * (d / 2 - 0.35));
  }
  const bx = w / (nNS + 1), bz = d / (nEW + 1);
  for (let i = 1; i <= nNS; i++) {
    const x = cx - w / 2 + bx * i;
    addBox(b, C.white, 0.62, h - 1.2, 0.42, x, 1.2, cz + d / 2 + 0.14);
    addBox(b, C.white, 0.62, h - 1.2, 0.42, x, 1.2, cz - d / 2 - 0.14);
  }
  for (let i = 1; i <= nEW; i++) {
    const z = cz - d / 2 + bz * i;
    addBox(b, C.white, 0.42, h - 1.2, 0.62, cx + w / 2 + 0.14, 1.2, z);
    addBox(b, C.white, 0.42, h - 1.2, 0.62, cx - w / 2 - 0.14, 1.2, z);
  }
}

/** Drum + kokoshnik neck + arched drum windows + gold onion + cross. Returns total height above y0. */
function addGoldDome(b: Builder, cx: number, cz: number, y0: number, drumR: number, drumH: number, onionR: number, onionH: number, seg = 24): number {
  addCyl(b, C.white, drumR * 0.96, drumR, drumH, cx, y0, cz, seg);
  addCyl(b, C.whiteWarm, drumR + 0.2, drumR + 0.2, 0.42, cx, y0 + 0.05, cz, seg);
  addCyl(b, C.whiteWarm, drumR + 0.26, drumR + 0.26, 0.42, cx, y0 + drumH - 0.42, cz, seg);
  // Kokoshnik ring around the drum foot.
  addKokRing(b, C.white, C.whiteWarm, cx, y0 - 0.1, cz, drumR + 0.16, 8, Math.max(1.6, drumR * 1.05), Math.max(1.2, drumR * 0.72), PI / 8, 0.32);
  // Arched slit windows around the drum.
  const n = Math.max(8, Math.round(drumR * 2.8));
  for (let k = 0; k < n; k++) {
    const a = (k / n) * TAU + PI / n;
    addArchedWindow(b, C.whiteWarm, C.window, Math.min(1.15, Math.max(0.62, drumR * 0.34)), drumH * 0.46, cx + Math.sin(a) * (drumR * 0.92), y0 + drumH * 0.26, cz + Math.cos(a) * (drumR * 0.92), a);
  }
  addCyl(b, C.gold, drumR * 0.96, drumR * 1.04, 0.34, cx, y0 + drumH, cz, seg);
  addOnion(b, C.gold, onionR, onionH, cx, y0 + drumH + 0.28, cz, Math.max(24, seg));
  const top = y0 + drumH + 0.28 + onionH;
  addSphere(b, C.goldLight, Math.max(0.16, onionR * 0.07), cx, top + 0.08, cz, 10, 7);
  addCross(b, C.goldLight, cx, top + 0.18, cz, Math.max(1.6, onionR * 0.78));
  return top + 0.18 - y0;
}

// ---------------------------------------------------------------- placement

/** Proxy Builder: rotate geometry around Y, then translate into the V-frame position. */
function placed(outer: Builder, tx: number, tz: number, yaw: number, ty = 0): Builder {
  return {
    add(geo: THREE.BufferGeometry, mat: THREE.Material) {
      geo.rotateY(yaw);
      geo.translate(tx, ty, tz);
      outer.add(geo, mat);
    },
  } as unknown as Builder;
}

/** Shared V-frame conversion used by the Kremlin interior modules (world = local + offset). */
export const KREMLIN_V_OFFSET = { x: 50.75, z: 465.69 } as const;

/**
 * Measured OSM placements (V-frame local coordinates, yaw radians, base height in local metres).
 * baseY is the rendered-ground (64 m mesh) maximum under the footprint + 0.05 m minus the
 * Kremlin anchor datum, so no corner is buried; a white-stone podium fills down to the
 * lowest ground under the footprint (skirtBottom, local metres).
 */
export interface CathedralPlacement {
  id: string; x: number; z: number; yaw: number; y: number;
  footprint: [number, number]; skirtBottom: number;
  podium: { x: number; z: number; w: number; d: number };
}
export const CATHEDRAL_PLACEMENTS: CathedralPlacement[] = [
  { id: 'dormition', x: -69.3, z: 74.9, yaw: 0.279, y: 1.42, footprint: [40, 30], skirtBottom: -0.8, podium: { x: 2.0, z: 0, w: 44, d: 31 } },
  { id: 'annunciation', x: -71.5, z: 176.6, yaw: 0.262, y: -1.48, footprint: [30, 32], skirtBottom: -6.2, podium: { x: 0, z: 2.5, w: 34, d: 34 } },
  { id: 'archangel', x: -17.5, z: 155.6, yaw: 0.122, y: -1.12, footprint: [34, 24], skirtBottom: -4.8, podium: { x: 1.5, z: 0, w: 34, d: 25 } },
  { id: 'belltower', x: -7.6, z: 84.2, yaw: 0.31, y: 0.74, footprint: [29, 44], skirtBottom: -1.0, podium: { x: 0, z: 0, w: 30, d: 45 } },
];
const PL = Object.fromEntries(CATHEDRAL_PLACEMENTS.map((p) => [p.id, p])) as Record<string, CathedralPlacement>;

/** Add a white-stone retaining podium under a building footprint down to skirtBottom. */
function addPodium(b: Builder, p: CathedralPlacement): void {
  const y0 = p.skirtBottom - p.y;
  const h = (-p.y + 0.25) - y0;
  addBox(b, C.whiteWarm, p.podium.w, h, p.podium.d, p.podium.x, y0, p.podium.z);
  addBox(b, C.granite, p.podium.w + 0.6, 0.45, p.podium.d + 0.6, p.podium.x, y0 - 0.25, p.podium.z);
}

// ---------------------------------------------------------------- cathedrals

/** Dormition Cathedral (Успенский собор) at its OSM footprint centre (-69.3, 74.9), 41x29 m axis -16 deg. */
function buildDormition(b: Builder): void {
  const p = PL.dormition;
  b = placed(b, p.x, p.z, p.yaw, p.y);
  addPodium(b, p);
  const cx = 0, cz = 0, w = 36, d = 28, H = 24;
  // Plinth + white-stone walls.
  addBox(b, C.whiteWarm, w + 1.4, 1.3, d + 1.4, cx, 0, cz);
  addBox(b, C.white, w, H, d, cx, 0, cz);
  addBox(b, C.whiteWarm, w + 0.8, 0.5, d + 0.8, cx, 6.2, cz);
  addBox(b, C.whiteWarm, w + 1.0, 0.62, d + 1.0, cx, H - 1.2, cz);
  // Corner/intermediate pilasters, two tiers of arched windows, arcature + zakomara gables.
  addWallPilasters(b, cx, cz, w, d, H, 5, 4);
  addFacadeArches(b, cx, cz, w, d, 2.3, 2.05, 5.1, 5, 4);
  addFacadeArches(b, cx, cz, w, d, 10.4, 1.95, 5.0, 5, 4);
  addArcature(b, cx, cz, w, d, H - 2.15, 2.0, 1.35, 1.05);
  addZakomary(b, cx, cz, w, d, H - 0.35, 4, 3, 3.3);
  // Low roof + three eastern apses.
  addBox(b, C.roofGreen, w - 1.4, 0.5, d - 1.4, cx, H + 0.1, cz);
  for (const az of [-8.8, 0, 8.8]) {
    const r = az === 0 ? 3.5 : 2.9;
    addCyl(b, C.white, r, r * 1.04, 13.5, cx + w / 2 + 0.6, 0, cz + az, 20);
    addCyl(b, C.whiteWarm, r + 0.28, r + 0.28, 0.42, cx + w / 2 + 0.6, 5.6, cz + az, 20);
    addCyl(b, C.roofGreen, r * 0.2, r * 0.98, 1.8, cx + w / 2 + 0.6, 13.5, cz + az, 20);
    addArchedWindow(b, C.whiteWarm, C.window, 1.25, 3.6, cx + w / 2 + 0.6 + r * 0.93, 7.2, cz + az, PI / 2);
  }
  // Five gold domes: central + four corner.
  addGoldDome(b, cx, cz, H + 0.55, 3.85, 7.2, 5.2, 8.6, 26);
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) {
    addGoldDome(b, cx + sx * 11.2, cz + sz * 8.2, H + 0.55, 2.0, 4.2, 2.85, 5.2, 20);
  }
}

/** Annunciation Cathedral (Благовещенский собор) at its OSM centre (-71.5, 176.6), axis -15 deg. */
function buildAnnunciation(b: Builder): void {
  const p = PL.annunciation;
  b = placed(b, p.x, p.z, p.yaw, p.y);
  addPodium(b, p);
  const cx = 0, cz = 0, w = 26, d = 21, H = 20;
  addBox(b, C.whiteWarm, w + 1.2, 1.2, d + 1.2, cx, 0, cz);
  addBox(b, C.white, w, H, d, cx, 0, cz);
  addBox(b, C.whiteWarm, w + 0.8, 0.45, d + 0.8, cx, 5.4, cz);
  addBox(b, C.whiteWarm, w + 0.95, 0.56, d + 0.95, cx, H - 1.1, cz);
  addWallPilasters(b, cx, cz, w, d, H, 4, 3);
  addFacadeArches(b, cx, cz, w, d, 2.0, 1.75, 4.4, 4, 3);
  addFacadeArches(b, cx, cz, w, d, 8.9, 1.7, 4.2, 4, 3);
  addArcature(b, cx, cz, w, d, H - 1.95, 1.8, 1.2, 0.92);
  addZakomary(b, cx, cz, w, d, H - 0.3, 3, 2, 2.9);
  addBox(b, C.roofGreen, w - 1.2, 0.45, d - 1.2, cx, H + 0.08, cz);
  // Three gold domes (central larger, two flanking).
  addGoldDome(b, cx, cz, H + 0.5, 2.95, 5.4, 3.7, 6.0, 24);
  for (const sx of [-1, 1]) addGoldDome(b, cx + sx * 7.9, cz, H + 0.5, 1.9, 3.9, 2.45, 4.3, 20);
  // South gallery / porch with arcade and green tent roof.
  addBox(b, C.whiteWarm, 12, 6.2, 4.6, cx, 0, cz + d / 2 + 2.3);
  addBox(b, C.white, 12.6, 0.45, 5.2, cx, 6.1, cz + d / 2 + 2.3);
  for (const ax of [-3.6, 0, 3.6]) addArchedWindow(b, C.white, C.window, 2.1, 4.0, cx + ax, 1.1, cz + d / 2 + 4.62, 0);
  for (const sx of [-1, 1]) addCyl(b, C.white, 0.42, 0.48, 6.0, cx + sx * 5.4, 0, cz + d / 2 + 4.5, 12);
  addPyramid(b, C.roofGreen, 4.2, 4.4, cx, 6.55, cz + d / 2 + 1.9);
  addSphere(b, C.gold, 0.2, cx, 11.1, cz + d / 2 + 1.9, 8, 6);
  addCross(b, C.goldLight, cx, 11.22, cz + d / 2 + 1.9, 1.5);
  // Steps in front of the porch.
  addBox(b, C.whiteWarm, 10, 0.22, 0.9, cx, 0.5, cz + d / 2 + 5.2);
  addBox(b, C.whiteWarm, 11, 0.22, 0.9, cx, 0.26, cz + d / 2 + 5.7);
  // Apse on the east side.
  addCyl(b, C.white, 2.8, 2.95, 11.5, cx + w / 2 + 0.4, 0, cz, 20);
  addCyl(b, C.roofGreen, 0.5, 2.8, 1.5, cx + w / 2 + 0.4, 11.5, cz, 20);
}

/** Archangel Cathedral (Архангельский собор) at its OSM centre (-17.5, 155.6), axis -7 deg. */
function buildArchangel(b: Builder): void {
  const p = PL.archangel;
  b = placed(b, p.x, p.z, p.yaw, p.y);
  addPodium(b, p);
  const cx = 0, cz = 0, w = 28, d = 21, H = 22;
  addBox(b, C.whiteWarm, w + 1.3, 1.25, d + 1.3, cx, 0, cz);
  addBox(b, C.white, w, H, d, cx, 0, cz);
  addBox(b, C.whiteWarm, w + 0.8, 0.48, d + 0.8, cx, 6.0, cz);
  addBox(b, C.whiteWarm, w + 0.95, 0.58, d + 0.95, cx, H - 1.15, cz);
  addWallPilasters(b, cx, cz, w, d, H, 4, 3);
  addFacadeArches(b, cx, cz, w, d, 2.4, 1.78, 4.7, 4, 3);
  addFacadeArches(b, cx, cz, w, d, 9.8, 1.72, 4.5, 4, 3);
  addArcature(b, cx, cz, w, d, H - 2.0, 1.8, 1.2, 0.95);
  addZakomary(b, cx, cz, w, d, H - 0.32, 3, 2, 3.0);
  addBox(b, C.roofGreen, w - 1.2, 0.45, d - 1.2, cx, H + 0.08, cz);
  // Apse on the east.
  addCyl(b, C.white, 2.9, 3.05, 12.5, cx + w / 2 + 0.5, 0, cz, 20);
  addCyl(b, C.whiteWarm, 3.1, 3.1, 0.4, cx + w / 2 + 0.5, 5.2, cz, 20);
  addCyl(b, C.roofGreen, 0.5, 2.9, 1.6, cx + w / 2 + 0.5, 12.5, cz, 20);
  // Five gold domes.
  addGoldDome(b, cx, cz, H + 0.55, 3.2, 5.8, 4.05, 6.7, 26);
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) {
    addGoldDome(b, cx + sx * 8.7, cz + sz * 6.2, H + 0.55, 1.92, 3.55, 2.55, 4.3, 20);
  }
}

/** Ivan the Great Bell Tower (82 m) + Assumption Belfry: OSM footprint centre (-7.6, 84.2), 28x45 m, axis -18 deg.
 *  Real layout: octagonal tower at the northern end, E-W Assumption Belfry wing at the southern end. */
function buildBellTower(b: Builder): void {
  const p = PL.belltower;
  b = placed(b, p.x, p.z, p.yaw, p.y);
  addPodium(b, p);
  const cx = 0, cz = -15;
  // Six tapering octagonal tiers: [y0, y1, rBottom, rTop].
  const tiers: Array<[number, number, number, number]> = [
    [0, 17, 5.65, 5.25],
    [17, 28, 4.75, 4.55],
    [28, 40, 4.05, 3.85],
    [40, 52, 3.65, 3.55],
    [52, 63, 3.05, 2.95],
    [63, 71, 2.6, 2.5],
  ];
  // Base plinth.
  addCyl(b, C.whiteWarm, 5.95, 6.2, 1.4, cx, 0, cz, 8);
  for (let ti = 0; ti < tiers.length; ti++) {
    const [y0, y1, rb, rt] = tiers[ti];
    const h = y1 - y0;
    addCyl(b, C.white, rt, rb, h, cx, y0, cz, 8);
    // White cornice at the top of each tier.
    addCyl(b, C.whiteWarm, rt + 0.24, rt + 0.26, 0.5, cx, y1 - 0.5, cz, 8);
    // Kokoshnik ring at tier transitions (except ground).
    if (ti > 0) {
      addKokRing(b, C.white, C.whiteWarm, cx, y0 + 0.15, cz, rb + 0.18, 8, Math.max(1.8, rb * 1.05), Math.max(1.3, rb * 0.66), PI / 8, 0.34);
    }
    // Vertical pilaster ribs at the octagon corners.
    const ribR = (rb + rt) / 2 * 0.985;
    for (let k = 0; k < 8; k++) {
      const a = (k * PI) / 4;
      addCyl(b, C.whiteWarm, 0.26, 0.3, h - 0.5, cx + Math.sin(a) * ribR, y0 + 0.2, cz + Math.cos(a) * ribR, 6);
    }
    // Openings on each of the eight facets.
    const face = (rb + rt) / 2 * Math.cos(PI / 8) * 0.97;
    const isBelfry = ti === 3;
    const winW = ti === 0 ? 1.5 : isBelfry ? 2.05 : 1.25;
    const winH = ti === 0 ? 5.2 : isBelfry ? 7.2 : ti === 1 || ti === 2 ? 4.6 : 3.2;
    const winY = isBelfry ? y0 + 2.4 : ti === 0 ? y0 + 2.2 : y0 + 1.9;
    for (let k = 0; k < 8; k++) {
      const a = PI / 8 + (k * PI) / 4;
      addArchedWindow(b, C.whiteWarm, C.window, winW, winH, cx + Math.sin(a) * face, winY, cz + Math.cos(a) * face, a);
    }
  }
  // Gold neck ring, onion, ball and cross (~82 m total).
  addCyl(b, C.gold, 2.72, 2.9, 0.46, cx, 71.0, cz, 8);
  addCyl(b, C.whiteWarm, 2.55, 2.72, 0.4, cx, 70.9, cz, 8);
  addOnion(b, C.gold, 3.25, 5.8, cx, 71.45, cz, 28);
  addSphere(b, C.goldLight, 0.24, cx, 77.36, cz, 10, 7);
  addCyl(b, C.goldLight, 0.08, 0.16, 1.1, cx, 77.45, cz, 8);
  addCross(b, C.goldLight, cx, 78.25, cz, 4.0);

  // Linking gallery between the tower and the belfry (lower white block).
  addBox(b, C.whiteWarm, 14.2, 1.2, 16.5, 0, 0, 0.5);
  addBox(b, C.white, 13.0, 12.5, 15.5, 0, 0, 0.5);
  addBox(b, C.whiteWarm, 13.8, 0.5, 16.2, 0, 12.1, 0.5);
  addBox(b, C.roofGreen, 13.2, 1.4, 15.6, 0, 12.6, 0.5);
  for (const sx of [-1, 1]) for (const wz of [-3.5, 0.5, 4.5]) addArchedWindow(b, C.whiteWarm, C.window, 1.5, 3.8, sx * 6.55, 6.8, wz, sx * PI / 2);

  // Assumption Belfry (southern E-W wing): rectangular white block with three bell arches facing south.
  const bx = 0, bz = 15, bw = 26, bd = 11, bh = 17.5;
  addBox(b, C.whiteWarm, bw + 1.0, 1.1, bd + 1.0, bx, 0, bz);
  addBox(b, C.white, bw, bh, bd, bx, 0, bz);
  addBox(b, C.whiteWarm, bw + 0.9, 0.55, bd + 0.9, bx, bh - 1.05, bz);
  addBox(b, C.whiteWarm, bw + 0.6, 0.4, bd + 0.6, bx, 7.0, bz);
  // Three tall arched bell openings on the south (Cathedral Square) side + three on the north.
  for (const ax of [-8.4, 0, 8.4]) {
    addArchedWindow(b, C.whiteWarm, C.window, 3.4, 7.0, bx + ax, 1.4, bz + bd / 2 + 0.02, 0);
    addArchedWindow(b, C.whiteWarm, C.window, 2.6, 4.6, bx + ax, 1.6, bz - bd / 2 - 0.02, PI);
  }
  for (const ax of [-12.4, -4.4, 4.4, 12.4]) addBox(b, C.white, 0.8, bh - 1.4, 0.46, bx + ax, 1.2, bz + bd / 2 + 0.18);
  addBox(b, C.white, 0.8, bh - 1.4, 0.5, bx + bw / 2 - 0.25, 1.2, bz + bd / 2 + 0.16);
  addBox(b, C.white, 0.8, bh - 1.4, 0.5, bx - bw / 2 + 0.25, 1.2, bz + bd / 2 + 0.16);
  addGableRoof(b, C.roofGreen, bw + 0.8, bd + 1.6, 4.6, bx, bh - 0.25, bz);
  addBox(b, C.whiteWarm, bw + 0.2, 0.25, 0.3, bx, bh - 0.25 + 4.6 - 0.1, bz);
  addSphere(b, C.gold, 0.25, bx, bh + 4.6, bz, 8, 6);
  addCyl(b, C.goldLight, 0.07, 0.13, 1.3, bx, bh + 4.65, bz, 6);
  addCross(b, C.goldLight, bx, bh + 4.82, bz, 1.6);
}

// ---------------------------------------------------------------- public entry

/** Add the detailed Cathedral Square ensemble to the Kremlin Builder. */
export function buildKremlinCathedrals(b: Builder): void {
  buildDormition(b);
  buildAnnunciation(b);
  buildArchangel(b);
  buildBellTower(b);
}
