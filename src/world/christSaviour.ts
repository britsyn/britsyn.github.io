/* BIKE MOSCOW 2.0 — Cathedral of Christ the Saviour (Храм Христа Спасителя), high-poly rebuild.
 *
 * Self-contained original procedural landmark replacing the angular 2010-era box/drum model.
 * Modelled after the 1995–2000 reconstructed cathedral: white stone/plaster Byzantine-Revival
 * massing on a stepped stylobate, four grand facades with arched gables (zakomary), giant
 * semicolumns, arched windows with archivolts/keystones/mullions, colonnaded porticos, four
 * corner domes and the great central ribbed gold onion dome (105 m to the cross tip).
 *
 * Local frame matches landmarks.ts: metres; +X east, +Z front/south, +Y up; footprint centred
 * on X/Z, grounded at y = 0. Deterministic, no external assets.
 */

import * as THREE from 'three';
import {
  Builder,
  C, paint,
  addBox, addCyl, addSphere, addCross, archAt, onionPts,
} from './landmarks';

const TAU = Math.PI * 2;
const PI = Math.PI;

export interface ChristSaviourOptions {
  seed?: number;
  scale?: number;
  /** Uniform footprint multiplier (kept for API compatibility). */
  quality?: 'high';
}

type Mat = THREE.Material;

// Local material names. Several reuse the lm_* photo-PBR keys (white stone, granite, gold
// glass) and one warm limestone for archivolt relief; unknown lm_cs* names stay colour-only.
function csMat(name: string, color: number, o: { roughness?: number; metalness?: number; emissive?: number; emissiveIntensity?: number } = {}): THREE.MeshStandardMaterial {
  // paint() caches by name and prefixes lm_, matching the landmark material resolver.
  const m = paint(name.startsWith('cs_') ? name : 'cs_' + name, color, o);
  return m;
}

function materials() {
  return {
    wall: C.white,
    wallWarm: C.whiteWarm,
    wallCool: C.whiteCool,
    trim: csMat('cs_trim', 0xf1ebdf, { roughness: 0.72 }),
    shadow: csMat('cs_shadow', 0xc9c1b2, { roughness: 0.85 }),
    gold: C.gold,
    goldLight: C.goldLight,
    goldDark: C.goldDark,
    granite: C.granite,
    glass: C.window,
    glassWarm: C.windowWarm,
    bronze: C.bronze,
    roof: C.roofGreen,
  };
}

// ---------------------------------------------------------------- geometry helpers

/** Smooth onion profile generated from the shared normalised onion curve. */
function smoothOnionProfile(r: number, h: number, steps = 30): THREE.Vector2[] {
  const base = onionPts(r, h, 0, 13); // 14 shared profile points (13 spans)
  const curve = new THREE.SplineCurve(base);
  return curve.getPoints(steps);
}

function addSmoothOnion(b: Builder, mat: Mat, r: number, h: number, x: number, y0: number, z: number, seg = 48, steps = 30): void {
  const pts = smoothOnionProfile(r, h, steps);
  const g = new THREE.LatheGeometry(pts, seg);
  g.translate(x, y0, z);
  b.add(g, mat);
}

/** Thin raised meridian ribs along the onion profile, for a less plastic gold dome. */
function addOnionRibs(b: Builder, mat: Mat, r: number, h: number, x: number, y0: number, z: number, count = 16, thickness = 0.11): void {
  const pts2 = smoothOnionProfile(r * 1.006, h, 18).filter((p, i) => i > 0 && i < 18);
  for (let k = 0; k < count; k++) {
    const a = (k * TAU) / count;
    const ca = Math.cos(a), sa = Math.sin(a);
    const pts = pts2.map(p => new THREE.Vector3(x + p.x * ca, y0 + p.y, z + p.x * sa));
    if (pts.length < 2) continue;
    const curve = new THREE.CatmullRomCurve3(pts);
    const tube = new THREE.TubeGeometry(curve, 14, thickness, 4, false);
    b.add(tube, mat);
  }
}

/** Arch-shaped (zakomara) gable panel extruded toward +Z, centred at x and bottom y0. */
function addArchGable(b: Builder, mat: Mat, w: number, h: number, depth: number, x: number, y0: number, z: number, yaw = 0, curve = 12): void {
  const g = new THREE.ExtrudeGeometry(archShape(w, h), { depth, bevelEnabled: false, curveSegments: curve });
  if (yaw !== 0) g.rotateY(yaw);
  g.translate(x, y0, z);
  b.add(g, mat);
}

function archShape(w: number, h: number): THREE.Shape {
  const r = Math.min(w / 2, h);
  const sh = new THREE.Shape();
  sh.moveTo(-w / 2, 0);
  sh.lineTo(w / 2, 0);
  sh.lineTo(w / 2, h - r);
  sh.absarc(0, h - r, r, 0, PI, false);
  sh.lineTo(-w / 2, 0);
  return sh;
}

/** High-resolution layered arched window: archivolt, inset frame, glazing, mullions, sill, keystone. */
function addGrandWindow(
  b: Builder, frameMat: Mat, paneMat: Mat, m: { trim: Mat; shadow: Mat },
  w: number, h: number, x: number, y0: number, z: number, yaw: number,
): void {
  const nx = Math.sin(yaw), nz = Math.cos(yaw);
  // Layers must each protrude slightly further than the one before, otherwise the
  // solid extruded outer arch occludes the glazing behind it.
  archAt(b, frameMat, w + 1.35, h + 0.95, x, y0 - 0.42, z, yaw, 0.5, 14);
  archAt(b, m.trim, w + 0.72, h + 0.5, x + nx * 0.28, y0 - 0.18, z + nz * 0.28, yaw, 0.36, 14);
  archAt(b, paneMat, w, h, x + nx * 0.5, y0, z + nz * 0.5, yaw, 0.16, 12);
  // Stone sill + keystone.
  addBox(b, frameMat, w + 1.8, 0.38, 0.62, x + nx * 0.38, y0 - 0.82, z + nz * 0.38, yaw);
  addBox(b, m.trim, 0.62, 0.92, 0.72, x + nx * 0.5, y0 + h * 0.9, z + nz * 0.5, yaw);
  // Iron/stone mullion grid over the glazing.
  const out = 0.64;
  addBox(b, m.trim, 0.16, h * 0.84, 0.16, x + nx * out, y0 + h * 0.04, z + nz * out, yaw);
  for (const frac of [0.34, 0.6]) {
    addBox(b, m.trim, w * 0.88, 0.15, 0.15, x + nx * out, y0 + h * frac, z + nz * out, yaw);
  }
  // Hood moulding over the arch head.
  addBox(b, m.shadow, w + 0.25, 0.18, 0.28, x + nx * 0.6, y0 + h - 0.38, z + nz * 0.6, yaw);
}

/** Round medallion facing outward at yaw. */
function addMedallion(b: Builder, mat: Mat, r: number, x: number, y: number, z: number, yaw = 0): void {
  const g = new THREE.CircleGeometry(r, 24);
  g.rotateY(yaw);
  g.translate(x, y, z);
  b.add(g, mat);
  const ring = new THREE.RingGeometry(r * 1.08, r * 1.3, 28);
  ring.rotateY(yaw);
  ring.translate(x, y, z);
  b.add(ring, mat);
}

/** Fluted-looking engaged column (smooth 14-sided shaft + base + capital). */
function addEngagedColumn(b: Builder, mat: Mat, trim: Mat, r: number, h: number, x: number, y0: number, z: number, yaw = 0): void {
  const nx = Math.sin(yaw), nz = Math.cos(yaw);
  // Square plinth + torus-like base.
  addBox(b, trim, r * 2.6, 0.55, r * 2.6, x, y0, z, yaw);
  addCyl(b, trim, r * 1.18, r * 1.35, 0.42, x, y0 + 0.55, z, 12);
  // Shaft with subtle entasis (three stacked tapered drums) + fine flutes implied by ribs.
  const h1 = h - 1.75;
  addCyl(b, mat, r * 0.91, r, h1 * 0.5, x, y0 + 0.97, z, 14);
  addCyl(b, mat, r * 0.85, r * 0.91, h1 * 0.5, x, y0 + 0.97 + h1 * 0.5, z, 14);
  // Vertical flute ribs (6 shallow cylinders) for depth in raking light.
  for (let k = 0; k < 6; k++) {
    const a = (k * TAU) / 6 + 0.26;
    const fx = x + Math.cos(a) * r * 0.93 + nx * 0.02, fz = z + Math.sin(a) * r * 0.93 + nz * 0.02;
    addCyl(b, trim, r * 0.055, r * 0.065, h1 * 0.94, fx, y0 + 1.05, fz, 5);
  }
  // Capital: necking ring, echinus, abacus slab.
  addCyl(b, trim, r * 1.06, r * 0.9, 0.35, x, y0 + h - 0.78, z, 12);
  addCyl(b, trim, r * 1.34, r * 1.06, 0.4, x, y0 + h - 0.43, z, 12);
  addBox(b, trim, r * 3.0, 0.42, r * 3.0, x, y0 + h - 0.03, z, yaw);
}

// ---------------------------------------------------------------- cathedral assembly

function buildCathedral(b: Builder): void {
  const M = materials();
  const HW = 29, HD = 23; // main body half-width / half-depth
  const FLOOR = 4.5;
  const BODY_TOP = 46.0;

  // ---------- stepped stylobate / plinth and processional staircases.
  addBox(b, M.granite, 80, 1.25, 68, 0, 0, 0);
  addBox(b, M.wallWarm, 77, 1.1, 65, 0, 1.25, 0);
  addBox(b, M.wallCool, 74, 1.1, 62, 0, 2.35, 0);
  addBox(b, M.wall, 70, 1.05, 58, 0, 3.45, 0);
  // Basement rustication bands around the stylobate.
  for (let i = 0; i < 4; i++) {
    addBox(b, M.shadow, 78.2 - i * 0.8, 0.16, 66.2 - i * 0.8, 0, 0.55 + i * 1.1, 0);
  }
  // Grand south (+Z) staircase: 9 steps, 30 m wide.
  for (let i = 0; i < 9; i++) {
    const top = FLOOR - 0.05 - i * 0.48;
    addBox(b, M.wallWarm, 32 - i * 0.5, top, 1.32, 0, 0, 34.0 + i * 1.2 + 0.66);
  }
  // North (-Z) staircase, 8 steps, 26 m wide.
  for (let i = 0; i < 8; i++) {
    const top = FLOOR - 0.05 - i * 0.52;
    addBox(b, M.wallWarm, 26 - i * 0.5, top, 1.32, 0, 0, -34.0 - i * 1.2 - 0.66);
  }
  // East / west side stairs.
  for (const sx of [-1, 1]) {
    for (let i = 0; i < 6; i++) {
      const top = FLOOR - 0.05 - i * 0.6;
      addBox(b, M.wallWarm, 1.32, top, 15 - i * 0.6, sx * (40.0 + i * 1.1 + 0.66), 0, 0);
    }
  }
  // Stylobate balustrade: posts and rails along the terrace edge (front/back/sides leaving stairs open).
  for (const z of [30.2, -30.2]) {
    for (let i = -9; i <= 9; i++) {
      const x = i * 3.4;
      if (Math.abs(x) < (z > 0 ? 16.5 : 13.5)) continue; // stair opening
      addBox(b, M.trim, 0.42, 1.05, 0.42, x, FLOOR, z);
      addCyl(b, M.trim, 0.18, 0.24, 1.25, x, FLOOR, z, 8);
    }
    for (const seg of [[-33.8, z > 0 ? -17.0 : -14.0], [z > 0 ? 17.0 : 14.0, 33.8]]) {
      const len = seg[1] - seg[0];
      if (len <= 0) continue;
      addBox(b, M.trim, len, 0.2, 0.28, (seg[0] + seg[1]) / 2, FLOOR + 0.78, z);
      addBox(b, M.trim, len, 0.16, 0.22, (seg[0] + seg[1]) / 2, FLOOR + 1.2, z);
    }
  }

  // ---------- main white stone volume.
  addBox(b, M.wall, HW * 2, BODY_TOP - FLOOR, HD * 2, 0, FLOOR, 0);
  // Slightly proud corner piers give the massing four solid corners instead of a plain box.
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) {
    addBox(b, M.wall, 4.6, BODY_TOP - FLOOR, 4.6, sx * 27.4, FLOOR, sz * 21.4);
    for (let k = 0; k < 12; k++) {
      addBox(b, M.trim, 4.75, 0.22, 4.75, sx * 27.4, FLOOR + 2.6 + k * 3.1, sz * 21.4);
    }
  }

  // Projecting horizontal cornices / string courses wrapping the body.
  for (const [y, w, d, h] of [
    [9.6, 59.4, 47.4, 0.36],
    [17.3, 60.0, 48.0, 0.42],
    [34.6, 60.4, 48.4, 0.42],
    [43.2, 61.0, 49.0, 0.62],
    [44.2, 62.2, 50.2, 0.72],
    [45.2, 63.4, 51.4, 0.72],
  ] as Array<[number, number, number, number]>) {
    addBox(b, M.wallWarm, w, h, d, 0, y, 0);
  }
  // Dentil course under the main cornice (small repeated blocks on all four facades).
  const dentY = 44.9;
  for (const side of ['front', 'back', 'right', 'left'] as const) {
    const span = side === 'front' || side === 'back' ? 29.5 : 23.5;
    const step = 1.32;
    for (let u = -span; u <= span + 0.01; u += step) {
      const p = wallPoint(side, u, 0.36);
      addBox(b, M.trim, 0.62, 0.58, 0.52, p.x, dentY, p.z, p.yaw);
    }
  }

  // Large semicolumns (engaged columns) on every facade.
  const pilH = 39.4;
  for (const side of ['front', 'back'] as const) {
    for (const u of [-27.2, -12.4, 12.4, 27.2]) {
      const p = wallPoint(side, u, 0.42);
      addEngagedColumn(b, M.wall, M.trim, 0.64, pilH, p.x, FLOOR + 0.2, p.z, p.yaw);
    }
  }
  for (const side of ['right', 'left'] as const) {
    for (const u of [-21.3, -6.7, 6.7, 21.3]) {
      const p = wallPoint(side, u, 0.42);
      addEngagedColumn(b, M.wall, M.trim, 0.64, pilH, p.x, FLOOR + 0.2, p.z, p.yaw);
    }
  }

  // ---------- facades: two tiers of grand arched windows.
  for (const side of ['front', 'back'] as const) {
    for (const u of [-18.4, -6.2, 6.2, 18.4]) {
      const p = wallPoint(side, u, 0);
      addGrandWindow(b, M.wall, M.glass, M, 6.7, 15.2, p.x, 24.4, p.z, p.yaw);
      addGrandWindow(b, M.wall, M.glass, M, 6.4, 8.4, p.x, 7.4, p.z, p.yaw);
    }
  }
  for (const side of ['right', 'left'] as const) {
    for (const u of [-13.8, 0, 13.8]) {
      const p = wallPoint(side, u, 0);
      addGrandWindow(b, M.wall, M.glass, M, 6.2, 14.4, p.x, 24.8, p.z, p.yaw);
      addGrandWindow(b, M.wall, M.glass, M, 6.0, 8.0, p.x, 7.6, p.z, p.yaw);
    }
  }

  // ---------- four colonnaded porticos with arched gables and bronze doors.
  for (const side of ['front', 'back'] as const) {
    const sgn = side === 'front' ? 1 : -1;
    const yaw = side === 'front' ? 0 : PI;
    const zEnt = sgn * 26.2;
    const zWall = sgn * HD;
    // Portico platform & steps lip.
    addBox(b, M.wallWarm, 22.4, 0.5, 5.6, 0, FLOOR - 0.3, sgn * 25.8);
    // Six columns, two rows deep at the outer edge? A shallow hexastyle front.
    for (const u of [-9.4, -6.0, -2.7, 2.7, 6.0, 9.4]) {
      addEngagedColumn(b, M.wall, M.trim, 0.66, 19.6, u, FLOOR, sgn * 27.6, yaw);
    }
    // Entablature + cornice over the columns.
    addBox(b, M.wall, 22.8, 1.25, 5.8, 0, 23.7, sgn * 26.2);
    addBox(b, M.wallWarm, 23.6, 0.62, 6.6, 0, 24.95, sgn * 26.2);
    addBox(b, M.wallWarm, 24.6, 0.55, 7.4, 0, 25.57, sgn * 26.2);
    // Arched gable above the entablature.
    addArchGable(b, M.wall, 21.5, 7.0, 2.2, 0, 26.1, sgn * 25.4, yaw, 16);
    archAt(b, M.trim, 14.2, 5.2, 0, 26.8, sgn * 27.35, yaw, 0.34, 14);
    addMedallion(b, M.gold, 1.55, 0, 29.8, sgn * 27.78, yaw);
    addCross(b, M.goldLight, 0, 32.4, sgn * 27.65, 2.1, yaw);
    // Giant portal arch and bronze doors.
    archAt(b, M.trim, 10.4, 14.6, 0, FLOOR - 0.2, zWall, yaw, 0.52, 14);
    archAt(b, M.wallWarm, 8.8, 13.0, 0, FLOOR, sgn * (HD + 0.2), yaw, 0.34, 14);
    archAt(b, M.bronze, 7.6, 11.6, 0, FLOOR + 0.15, sgn * (HD + 0.4), yaw, 0.22, 12);
    // Door seam, transom and warm tympanum ornament.
    addBox(b, M.goldDark, 0.26, 10.8, 0.2, 0, FLOOR + 0.3, sgn * (HD + 0.63));
    addBox(b, M.goldDark, 7.2, 0.22, 0.2, 0, FLOOR + 5.4, sgn * (HD + 0.63));
    addBox(b, M.glassWarm, 5.6, 2.6, 0.12, 0, FLOOR + 7.6, sgn * (HD + 0.63));
    addMedallion(b, M.gold, 0.9, 0, FLOOR + 12.3, sgn * (HD + 0.56), yaw);
  }
  for (const side of ['right', 'left'] as const) {
    const sgn = side === 'right' ? 1 : -1;
    const yaw = side === 'right' ? PI / 2 : -PI / 2;
    // Four-column side portico depth 4.2 m.
    addBox(b, M.wallWarm, 4.6, 0.5, 16.0, sgn * 30.4, FLOOR - 0.3, 0);
    for (const u of [-5.6, -2.5, 2.5, 5.6]) {
      addEngagedColumn(b, M.wall, M.trim, 0.56, 16.4, sgn * 32.1, FLOOR, u, yaw);
    }
    addBox(b, M.wall, 4.8, 1.05, 15.2, sgn * 30.6, 20.9, 0);
    addBox(b, M.wallWarm, 5.4, 0.5, 16.0, sgn * 30.6, 21.95, 0);
    addArchGable(b, M.wall, 15.6, 5.8, 2.0, sgn * 29.9, 22.45, 0, yaw, 14);
    archAt(b, M.trim, 9.8, 4.0, sgn * 31.72, 23.0, 0, yaw, 0.3, 12);
    archAt(b, M.wallCool, 7.6, 3.0, sgn * 31.86, 23.4, 0, yaw, 0.18, 12);
    addMedallion(b, M.gold, 1.15, sgn * 32.08, 25.4, 0, yaw);
    // Side portal arch + doors (each layer protrudes past the previous one).
    archAt(b, M.trim, 8.8, 12.2, sgn * HW, FLOOR - 0.2, 0, yaw, 0.42, 14);
    archAt(b, M.wallWarm, 7.4, 10.8, sgn * (HW + 0.28), FLOOR - 0.04, 0, yaw, 0.28, 14);
    archAt(b, M.bronze, 6.4, 9.8, sgn * (HW + 0.46), FLOOR + 0.15, 0, yaw, 0.22, 12);
    addBox(b, M.goldDark, 0.24, 9.0, 0.18, sgn * (HW + 0.7), FLOOR + 0.3, 0);
    addBox(b, M.goldDark, 0.18, 0.2, 6.0, sgn * (HW + 0.7), FLOOR + 4.7, 0);
  }

  // ---------- arched gables (zakomary) crowning every facade.
  for (const side of ['front', 'back'] as const) {
    const sgn = side === 'front' ? 1 : -1;
    const yaw = side === 'front' ? 0 : PI;
    for (const u of [-21.0, -7.0, 7.0, 21.0]) {
      const p = wallPoint(side, u, 0);
      addArchGable(b, M.wall, 12.0, 9.0, 2.0, p.x, 44.4, sgn * (HD + 0.55), yaw, 16);
      archAt(b, M.trim, 8.4, 6.0, p.x, 45.0, sgn * (HD + 2.4), yaw, 0.32, 14);
      archAt(b, M.wallCool, 6.6, 4.4, p.x, 45.7, sgn * (HD + 2.55), yaw, 0.2, 12);
      addMedallion(b, M.gold, 1.15, p.x, 48.8, sgn * (HD + 2.79), yaw);
      // small gilded finial on each gable apex
      addSphere(b, M.gold, 0.22, p.x, 53.7, sgn * (HD + 1.4), 8, 6);
      addCyl(b, M.goldDark, 0.06, 0.1, 1.3, p.x, 53.9, sgn * (HD + 1.4), 6);
    }
  }
  for (const side of ['right', 'left'] as const) {
    const sgn = side === 'right' ? 1 : -1;
    const yaw = side === 'right' ? PI / 2 : -PI / 2;
    for (const u of [-14.0, 0, 14.0]) {
      const p = wallPoint(side, u, 0);
      addArchGable(b, M.wall, 11.2, 8.6, 2.0, sgn * (HW + 0.55), 44.4, p.z, yaw, 16);
      archAt(b, M.trim, 7.8, 5.6, sgn * (HW + 2.4), 45.0, p.z, yaw, 0.32, 14);
      archAt(b, M.wallCool, 6.0, 4.0, sgn * (HW + 2.55), 45.7, p.z, yaw, 0.2, 12);
      addMedallion(b, M.gold, 1.05, sgn * (HW + 2.79), 48.5, p.z, yaw);
      addSphere(b, M.gold, 0.2, sgn * (HW + 1.4), 53.2, p.z, 8, 6);
    }
  }

  // Low green roofs behind the gables and around the drum pedestal.
  addBox(b, M.roof, 56, 1.2, 44, 0, 45.9, 0);
  addBox(b, M.trim, 57.4, 0.3, 45.4, 0, 46.5, 0);

  // ---------- four corner domes on elaborate drums.
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) {
    const x = sx * 20.4, z = sz * 14.4;
    // square pedestal transitioning to the round drum
    addBox(b, M.wall, 10.4, 2.6, 10.4, x, 46.7, z);
    addBox(b, M.wallWarm, 11.0, 0.5, 11.0, x, 49.3, z);
    addCyl(b, M.wall, 4.7, 4.95, 8.4, x, 49.8, z, 24);
    addCyl(b, M.wallWarm, 5.0, 5.0, 0.45, x, 49.8, z, 24);
    addCyl(b, M.gold, 5.02, 5.02, 0.3, x, 57.9, z, 24);
    // engaged columns and arched windows around each corner drum
    for (let k = 0; k < 8; k++) {
      const a = (k * TAU) / 8 + PI / 8;
      addCyl(b, M.trim, 0.26, 0.3, 7.3, x + Math.cos(a) * 4.95, 50.3, z + Math.sin(a) * 4.95, 8);
      addBox(b, M.trim, 0.7, 0.5, 0.7, x + Math.cos(a) * 4.95, 57.3, z + Math.sin(a) * 4.95, -a);
    }
    for (let k = 0; k < 8; k++) {
      const a = (k * TAU) / 8;
      const wx = x + Math.sin(a) * 4.83, wz = z + Math.cos(a) * 4.83;
      archAt(b, M.trim, 1.55, 4.3, wx, 52.0, wz, a, 0.26, 10);
      archAt(b, M.glass, 1.15, 3.65, wx + Math.sin(a) * 0.16, 52.3, wz + Math.cos(a) * 0.16, a, 0.12, 8);
    }
    addSmoothOnion(b, M.gold, 5.45, 8.0, x, 58.2, z, 40, 26);
    addOnionRibs(b, M.goldDark, 5.45, 8.0, x, 58.2, z, 10, 0.065);
    addSphere(b, M.goldLight, 0.24, x, 66.3, z, 10, 7);
    addCross(b, M.goldLight, x, 66.55, z, 4.4);
  }

  // ---------- central drum: stepped pedestal, ring of 16 windows and 32 colonnettes.
  addCyl(b, M.wall, 17.0, 17.8, 2.9, 0, 46.0, 0, 40);
  addCyl(b, M.wallWarm, 17.9, 17.9, 0.55, 0, 46.0, 0, 40);
  addCyl(b, M.trim, 16.9, 17.6, 0.5, 0, 48.5, 0, 40);
  addCyl(b, M.wall, 14.8, 15.2, 15.2, 0, 48.9, 0, 48);
  addCyl(b, M.wallWarm, 15.3, 15.3, 0.6, 0, 48.9, 0, 48);
  // gold cornice rings
  addCyl(b, M.gold, 15.65, 15.65, 0.55, 0, 62.4, 0, 48);
  addCyl(b, M.wallWarm, 16.0, 16.0, 0.7, 0, 62.95, 0, 48);
  addCyl(b, M.gold, 16.35, 16.1, 0.5, 0, 63.65, 0, 48);
  // 32 colonnettes between the 16 windows
  for (let k = 0; k < 32; k++) {
    const a = (k * TAU) / 32;
    if (k % 2 === 0) {
      // engaged column
      const cx = Math.sin(a) * 15.1, cz = Math.cos(a) * 15.1;
      addCyl(b, M.wall, 0.27, 0.31, 13.4, cx, 49.4, cz, 8);
      addBox(b, M.trim, 0.8, 0.45, 0.8, cx, 49.4, cz, -a);
      addBox(b, M.trim, 0.85, 0.5, 0.85, cx, 62.15, cz, -a);
    }
  }
  for (let k = 0; k < 16; k++) {
    const a = (k * TAU) / 16 + PI / 16;
    const wx = Math.sin(a) * 15.02, wz = Math.cos(a) * 15.02;
    archAt(b, M.trim, 2.75, 9.4, wx, 51.3, wz, a, 0.34, 12);
    archAt(b, M.trim, 2.15, 8.6, wx + Math.sin(a) * 0.16, 51.65, wz + Math.cos(a) * 0.16, a, 0.22, 12);
    archAt(b, M.glass, 1.85, 8.2, wx + Math.sin(a) * 0.3, 51.8, wz + Math.cos(a) * 0.3, a, 0.12, 10);
    // mullion
    addBox(b, M.trim, 0.12, 7.2, 0.12, wx + Math.sin(a) * 0.43, 52.0, wz + Math.cos(a) * 0.43, a);
    // decorative hood over the window
    addBox(b, M.shadow, 3.2, 0.24, 0.36, wx + Math.sin(a) * 0.3, 60.8, wz + Math.cos(a) * 0.3, a);
  }

  // ---------- great central onion dome with ribs, lantern, small onion and 10 m cross.
  addCyl(b, M.gold, 15.9, 16.5, 0.6, 0, 64.1, 0, 48);
  addSmoothOnion(b, M.gold, 17.8, 20.0, 0, 64.6, 0, 64, 34);
  addOnionRibs(b, M.goldDark, 17.8, 20.0, 0, 64.6, 0, 16, 0.11);
  // Lantern: base ring, eight colonnettes with arched lights, cornice.
  addCyl(b, M.wallWarm, 3.9, 4.4, 1.1, 0, 84.2, 0, 24);
  addCyl(b, M.wall, 3.05, 3.25, 4.9, 0, 85.2, 0, 24);
  for (let k = 0; k < 8; k++) {
    const a = (k * TAU) / 8;
    const cx = Math.sin(a) * 3.2, cz = Math.cos(a) * 3.2;
    addCyl(b, M.wallWarm, 0.2, 0.24, 4.8, cx, 85.3, cz, 8);
    archAt(b, M.trim, 1.35, 3.6, cx * 0.92, 85.7, cz * 0.92, a, 0.26, 10);
    archAt(b, M.glassWarm, 0.95, 3.1, Math.sin(a) * 2.9, 85.95, Math.cos(a) * 2.9, a, 0.12, 8);
  }
  addCyl(b, M.gold, 4.05, 3.7, 0.55, 0, 89.9, 0, 32);
  addCyl(b, M.wallWarm, 4.25, 4.25, 0.45, 0, 90.35, 0, 32);
  addSmoothOnion(b, M.gold, 4.15, 5.2, 0, 90.7, 0, 40, 26);
  addOnionRibs(b, M.goldDark, 4.15, 5.2, 0, 90.7, 0, 10, 0.055);
  addSphere(b, M.goldLight, 0.42, 0, 96.15, 0, 12, 8);
  addCyl(b, M.goldLight, 0.12, 0.18, 1.2, 0, 96.4, 0, 8);
  addSphere(b, M.gold, 0.35, 0, 97.5, 0, 10, 7);
  addCross(b, M.goldLight, 0, 97.2, 0, 8.6);

  // A few stone urns / lamp finials on the stylobate corners for silhouette detail.
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) {
    const x = sx * 34.5, z = sz * 29.5;
    addBox(b, M.wallWarm, 1.8, 1.2, 1.8, x, FLOOR, z);
    addCyl(b, M.trim, 0.55, 0.72, 1.4, x, FLOOR + 1.2, z, 10);
    addSphere(b, M.gold, 0.38, x, FLOOR + 2.95, z, 10, 7);
  }
}

/** Map a facade coordinate (u along the wall, out along its outward normal) to local X/Z. */
function wallPoint(side: 'front' | 'back' | 'right' | 'left', u: number, out: number): { x: number; z: number; yaw: number } {
  const HW = 29, HD = 23;
  if (side === 'front') return { x: u, z: HD + out, yaw: 0 };
  if (side === 'back') return { x: u, z: -HD - out, yaw: PI };
  if (side === 'right') return { x: HW + out, z: u, yaw: PI / 2 };
  return { x: -HW - out, z: u, yaw: -PI / 2 };
}

/** Build the high-poly Cathedral of Christ the Saviour as a THREE.Group. */
export function createChristSaviour(opts: ChristSaviourOptions = {}): THREE.Group {
  const b = new Builder();
  buildCathedral(b);
  const group = b.finish('christSaviour');
  const seed = (opts.seed === undefined ? 5 : (Number(opts.seed) >>> 0)) >>> 0;
  group.userData.kind = 'christSaviour';
  group.userData.seed = seed;
  group.userData.height = Math.round(((group.userData.height as number) || 0) * 100) / 100;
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
