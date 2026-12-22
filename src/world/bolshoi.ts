/* BIKE MOSCOW 2.0 — Bolshoi Theatre (Большой театр), Theatre Square.
 *
 * Self-contained high-fidelity procedural rebuild replacing the old buildBolshoi
 * stub in landmarks.ts. Original geometry, no external assets:
 *   - rusticated ground floor, cream upper walls with pilasters, two/three tiers
 *     of arched and rectangular windows, medallions and dentil cornices;
 *   - projecting 8-column Ionic portico with fluted entasis shafts (custom
 *     32-segment fluted geometry), torus bases, volute capitals and abacus;
 *   - entablature with architrave fasciae, frieze with wreaths, modillion
 *     cornice, pediment with raking cornice and bas-relief figures;
 *   - Apollo's quadriga: four rearing horses with articulated legs, necks,
 *     heads, manes and tails, spoked chariot wheels and Apollo with lyre;
 *   - side elevations with pilaster rhythm and two tiers of arches, rear
 *     portico with six columns + pediment and apse;
 *   - hipped dark roof with ridge skylight, balustrade along the main cornice;
 *   - steps and stylobate with cheek blocks.
 *
 * Contract matches createLandmark(): THREE.Group centred on X/Z, ground at
 * y = 0, deterministic, userData { kind, seed, scale, height, footprint, triangles }.
 * Uses landmarks.ts C materials (lm_*) so the photo-PBR pass applies.
 */

import * as THREE from 'three';
import {
  Builder,
  C,
  addBox, addCyl, addCone, addSphere, addPyramid, addGableRoof,
  addArchedWindow, addWindow, addStrut, addCross,
} from './landmarks';

const TAU = Math.PI * 2;
const PI = Math.PI;

export interface BolshoiOptions {
  seed?: number;
  scale?: number;
}

type Mat = THREE.Material;

// ---------------------------------------------------------------- helpers

function addEllipsoid(b: Builder, mat: Mat, rx: number, ry: number, rz: number, x: number, y: number, z: number, ws = 16, hs = 10): void {
  const g = new THREE.SphereGeometry(1, ws, hs);
  g.scale(rx, ry, rz);
  g.translate(x, y, z);
  b.add(g, mat);
}

function addTorus(b: Builder, mat: Mat, r: number, tube: number, x: number, y: number, z: number, ry = 0, rx = 0, radial = 8, tubular = 24): void {
  const g = new THREE.TorusGeometry(r, tube, radial, tubular);
  if (rx !== 0) g.rotateX(rx);
  if (ry !== 0) g.rotateY(ry);
  g.translate(x, y, z);
  b.add(g, mat);
}

/** Fluted entasis column shaft: 32 angular segments, 10 height rings, subtle swelling. */
function flutedShaft(rBot: number, rTop: number, h: number, x: number, y0: number, z: number, flutes = 16): THREE.BufferGeometry {
  const S = flutes * 2, R = 10;
  const pos: number[] = [], uv: number[] = [], idx: number[] = [];
  for (let j = 0; j <= R; j++) {
    const t = j / R;
    const base = rBot + (rTop - rBot) * t;
    const ent = 1 + 0.018 * Math.sin(PI * t);
    for (let i = 0; i < S; i++) {
      const a = (i / S) * TAU;
      const flute = i % 2 === 0 ? 1.0 : 0.962;
      const r = base * ent * flute;
      pos.push(x + Math.sin(a) * r, y0 + t * h, z + Math.cos(a) * r);
      uv.push(i / S, t);
    }
  }
  for (let j = 0; j < R; j++) for (let i = 0; i < S; i++) {
    const a = j * S + i, b0 = j * S + ((i + 1) % S);
    const c = (j + 1) * S + i, d = (j + 1) * S + ((i + 1) % S);
    idx.push(a, b0, d, a, d, c);
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
  g.setIndex(idx);
  g.computeVertexNormals();
  return g;
}

/** Classical column: plinth, torus base, fluted entasis shaft, Ionic capital with volutes. */
function addColumn(b: Builder, x: number, y0: number, z: number, h = 13.2, r = 0.9, mat: Mat = C.white, matAccent: Mat = C.whiteWarm): void {
  // Plinth + two torus rings at the base.
  addBox(b, matAccent, r * 2.5, 0.42, r * 2.5, x, y0, z);
  addTorus(b, mat, r * 1.16, 0.15, x, y0 + 0.57, z, 0, PI / 2, 8, 28);
  addTorus(b, mat, r * 1.05, 0.12, x, y0 + 0.76, z, 0, PI / 2, 8, 28);
  addCyl(b, mat, r * 0.98, r * 1.04, 0.22, x, y0 + 0.56, z, 24);
  // Fluted shaft with entasis.
  const shaftY = y0 + 0.86, shaftH = h - 1.86;
  b.add(flutedShaft(r * 0.98, r * 0.84, shaftH, x, shaftY, z, 16), mat);
  // Astragal ring at the top of the shaft.
  addTorus(b, matAccent, r * 0.9, 0.09, x, shaftY + shaftH, z, 0, PI / 2, 6, 24);
  const capY = shaftY + shaftH;
  // Echinus + Ionic volutes on the front face and a smaller pair at the back.
  addCyl(b, mat, r * 1.12, r * 0.92, 0.32, x, capY + 0.12, z, 20);
  for (const sx of [-1, 1]) {
    addTorus(b, matAccent, r * 0.34, 0.11, x + sx * r * 0.88, capY + 0.4, z + r * 0.42, 0, 0, 8, 18);
    addSphere(b, matAccent, r * 0.16, x + sx * r * 0.88, capY + 0.4, z + r * 0.42, 10, 7);
  }
  // Abacus slab.
  addBox(b, mat, r * 2.55, 0.34, r * 2.55, x, capY + 0.58, z);
  addBox(b, matAccent, r * 2.7, 0.14, r * 2.7, x, capY + 0.9, z);
}

/** Row of dentil blocks under a cornice along X at given z (supports a yaw rotation). */
function addDentils(b: Builder, mat: Mat, width: number, x: number, y: number, z: number, count: number, proj = 0.34, ry = 0, depth = 0.34): void {
  const dx = width / count;
  for (let i = 0; i < count; i++) {
    const lx = -width / 2 + dx * (i + 0.5);
    if (ry === 0) addBox(b, mat, dx * 0.48, 0.3, depth, x + lx, y, z);
    else {
      // Rotate position manually around the given centre (used for side elevations).
      const c = Math.cos(ry), s = Math.sin(ry);
      addBox(b, mat, depth, 0.3, dx * 0.48, x + lx * c, y, z - lx * s, ry);
    }
  }
  void proj;
}

/** Balustrade: row of small turned posts with top rail. */
function addBalustrade(b: Builder, mat: Mat, width: number, x: number, y: number, z: number, ry = 0, step = 1.7): void {
  const n = Math.max(2, Math.round(width / step));
  const mag = width / n;
  const c = Math.cos(ry), s = Math.sin(ry);
  for (let i = 0; i < n; i++) {
    const lx = -width / 2 + mag * (i + 0.5);
    const px = x + lx * c, pz = z - lx * s;
    if (ry === 0) addBox(b, mat, 0.26, 1.0, 0.26, px, y, pz, ry);
    else addBox(b, mat, 0.26, 1.0, 0.26, px, y, pz, ry);
  }
  // Top and bottom rails.
  addBox(b, mat, width, 0.2, 0.34, x, y + 0.98, z, ry);
  addBox(b, mat, width, 0.16, 0.3, x, y, z, ry);
}

/** Triangular pediment: tympanum wall, raking cornice and bas-relief figures. */
function addPedimentBlock(b: Builder, cx: number, y0: number, zFront: number, width: number, height: number, depth: number): void {
  // Tympanum triangle (extruded prism).
  const sh = new THREE.Shape();
  sh.moveTo(-width / 2, 0); sh.lineTo(width / 2, 0); sh.lineTo(0, height); sh.closePath();
  const face = new THREE.ExtrudeGeometry(sh, { depth: 0.6, bevelEnabled: false, curveSegments: 1 });
  face.translate(cx, y0, zFront - 0.3);
  b.add(face, C.whiteWarm);
  // Recessed tympanum panel.
  const inner = new THREE.Shape();
  inner.moveTo(-width / 2 + 1.6, 0.35); inner.lineTo(width / 2 - 1.6, 0.35); inner.lineTo(0, height - 1.1); inner.closePath();
  const panel = new THREE.ExtrudeGeometry(inner, { depth: 0.2, bevelEnabled: false, curveSegments: 1 });
  panel.translate(cx, y0, zFront + 0.31);
  b.add(panel, C.cream);
  // Raking cornice bars following both roof slopes.
  const slopeLen = Math.hypot(width / 2, height);
  const ang = Math.atan2(height, width / 2);
  for (const sx of [-1, 1]) {
    const bar = new THREE.BoxGeometry(slopeLen + 0.4, 0.55, depth + 1.2);
    bar.rotateZ(-sx * ang);
    bar.translate(cx + sx * width / 4, y0 + height / 2 + 0.28, zFront + depth / 2 - 0.6);
    b.add(bar, C.white);
    const inner2 = new THREE.BoxGeometry(slopeLen * 0.96, 0.28, depth + 1.5);
    inner2.rotateZ(-sx * ang);
    inner2.translate(cx + sx * width / 4, y0 + height / 2 + 0.66, zFront + depth / 2 - 0.6);
    b.add(inner2, C.whiteWarm);
  }
  // Tympanum bas-relief figures arranged to follow the triangle.
  const n = 9;
  for (let i = 0; i < n; i++) {
    const t = (i + 0.5) / n;
    const fx = cx - width / 2 + 4.5 + t * (width - 9);
    const localMax = Math.max(0.8, (1 - Math.abs(fx - cx) / (width / 2)) * (height - 1.6));
    const fh = Math.min(2.1, Math.max(0.9, localMax * 0.75));
    const fy = y0 + 0.5;
    addSphere(b, C.white, 0.28 * (fh / 1.5), fx, fy + fh * 0.86, zFront + 0.55, 10, 8); // head
    addCyl(b, C.white, 0.16 * (fh / 1.5), 0.3 * (fh / 1.5), fh * 0.62, fx, fy, zFront + 0.55, 10); // body
    addCyl(b, C.whiteWarm, 0.1, 0.16, fh * 0.42, fx, fy + fh * 0.52, zFront + 0.55, 8); // neck/shoulders
    // Arms: one raised, one lowered, alternating.
    const up = i % 2 === 0 ? 1 : -1;
    addStrut(b, C.white, 0.08, fx - 0.25, fy + fh * 0.55, zFront + 0.55, fx - 0.55, fy + fh * (0.55 + 0.35 * up), zFront + 0.55, 6);
    addStrut(b, C.white, 0.08, fx + 0.25, fy + fh * 0.55, zFront + 0.55, fx + 0.65, fy + fh * (0.55 - 0.25 * up), zFront + 0.55, 6);
  }
}

/** Detailed rearing horse, facing +Z, local origin under the body centre near the ground. */
function addQuadrigaHorse(b: Builder, x: number, y0: number, z: number, s = 1, mat: Mat = C.bronze, matLight: Mat = C.bronzeLight): void {
  const P = (px: number, py: number, pz: number): [number, number, number] => [x + px * s, y0 + py * s, z + pz * s];
  // Torso, chest and hindquarters.
  addEllipsoid(b, mat, 0.74 * s, 0.6 * s, 1.2 * s, x, y0 + 1.92 * s, z, 18, 12);
  addEllipsoid(b, mat, 0.62 * s, 0.56 * s, 0.62 * s, ...P(0, 2.02, 0.78), 16, 10);
  addEllipsoid(b, matLight, 0.66 * s, 0.64 * s, 0.68 * s, ...P(0, 1.9, -0.8), 16, 10);
  // Neck: two struts rising forward, with a mane ridge.
  const [nx1, ny1, nz1] = P(0, 2.32, 0.7), [nx2, ny2, nz2] = P(0, 3.18, 1.32);
  addStrut(b, mat, 0.32 * s, nx1, ny1, nz1, nx2, ny2, nz2, 12);
  addStrut(b, mat, 0.24 * s, ...P(0, 2.42, 0.86), ...P(0, 3.03, 1.34), 12);
  for (let k = 0; k < 5; k++) {
    const t = k / 4;
    addEllipsoid(b, matLight, 0.09 * s, 0.2 * s, 0.14 * s, x, y0 + (2.55 + 0.66 * t) * s, z + (0.78 + 0.6 * t) * s, 8, 6);
  }
  // Head, muzzle, ears and brow.
  addEllipsoid(b, mat, 0.19 * s, 0.24 * s, 0.44 * s, ...P(0, 3.18, 1.6), 14, 10);
  addEllipsoid(b, matLight, 0.14 * s, 0.15 * s, 0.22 * s, ...P(0, 3.02, 1.97), 12, 8);
  for (const ex of [-0.12, 0.12]) addCone(b, mat, 0.07 * s, 0.24 * s, x + ex * s, y0 + 3.4 * s, z + 1.44 * s, 8);
  addSphere(b, matLight, 0.055 * s, ...P(-0.16, 3.24, 1.62), 8, 6);
  addSphere(b, matLight, 0.055 * s, ...P(0.16, 3.24, 1.62), 8, 6);
  // Forelegs: raised and bent (rearing).
  for (const sx of [-1, 1]) {
    const [sx1, sy1, sz1] = P(sx * 0.36, 2.02, 0.82);
    const [kx, ky, kz] = P(sx * 0.38, 2.42, 1.42);
    const [fx, fy, fz] = P(sx * 0.4, 1.88, 1.86);
    addStrut(b, mat, 0.145 * s, sx1, sy1, sz1, kx, ky, kz, 10);
    addSphere(b, matLight, 0.14 * s, kx, ky, kz, 10, 7);
    addStrut(b, mat, 0.095 * s, kx, ky, kz, fx, fy, fz, 10);
    addCyl(b, C.dark, 0.11 * s, 0.13 * s, 0.16 * s, fx, fy - 0.12 * s, fz, 10);
    // Mane tuft / fetlock.
    addSphere(b, matLight, 0.1 * s, kx, ky - 0.02 * s, kz + 0.08 * s, 8, 6);
  }
  // Hind legs: planted, bent at the hock.
  for (const sx of [-1, 1]) {
    const [hx1, hy1, hz1] = P(sx * 0.36, 1.82, -0.86);
    const [hkx, hky, hkz] = P(sx * 0.38, 1.02, -1.08);
    const [hfx, hfy, hfz] = P(sx * 0.38, 0.16, -0.76);
    addStrut(b, mat, 0.17 * s, hx1, hy1, hz1, hkx, hky, hkz, 10);
    addSphere(b, matLight, 0.15 * s, hkx, hky, hkz, 10, 7);
    addStrut(b, mat, 0.105 * s, hkx, hky, hkz, hfx, hfy, hfz, 10);
    addCyl(b, C.dark, 0.11 * s, 0.14 * s, 0.16 * s, hfx, hfy - 0.16 * s, hfz, 10);
  }
  // Tail: three-segment curved flow with a tuft.
  addStrut(b, mat, 0.1 * s, ...P(0, 2.12, -1.46), ...P(-0.16, 1.52, -1.92), 8);
  addStrut(b, mat, 0.085 * s, ...P(-0.16, 1.52, -1.92), ...P(-0.26, 1.02, -1.98), 8);
  addEllipsoid(b, matLight, 0.13 * s, 0.24 * s, 0.14 * s, ...P(-0.28, 0.84, -1.94), 8, 6);
}

/** Apollo's quadriga above the pediment: four horses, spoked chariot, Apollo with lyre. */
function addQuadriga(b: Builder, baseY: number, z: number): void {
  // Pedestal / plinth supporting the group on the pediment apex.
  addBox(b, C.white, 15.4, 0.55, 4.6, 0, baseY, z - 0.4);
  addBox(b, C.whiteWarm, 14.2, 0.35, 4.0, 0, baseY + 0.55, z - 0.4);
  const y0 = baseY + 0.9;
  const scale = 1.42;
  for (let i = 0; i < 4; i++) addQuadrigaHorse(b, -4.85 + i * 3.22, y0, z + 0.35, scale);
  // Chariot body behind the horses.
  const cz = z - 2.3;
  addBox(b, C.bronze, 2.9, 1.25, 1.7, 0, y0 + 1.25, cz);
  addBox(b, C.bronzeLight, 3.15, 0.3, 1.95, 0, y0 + 2.35, cz);
  addTorus(b, C.bronzeLight, 0.72, 0.11, 0, y0 + 2.0, cz + 0.92, 0, PI / 2, 6, 20);
  // Two large spoked wheels either side of the chariot.
  for (const sx of [-1.35, 1.35]) {
    const wy = y0 + 1.15, wz = cz;
    addTorus(b, C.bronze, 1.02, 0.13, sx, wy, wz, PI / 2, 0, 10, 28);
    addTorus(b, C.bronzeLight, 0.98, 0.05, sx, wy, wz, PI / 2, 0, 6, 24);
    addCyl(b, C.bronze, 0.2, 0.24, 0.34, sx, wy - 0.17, wz, 12);
    for (let k = 0; k < 8; k++) {
      const a = (k / 8) * TAU;
      addStrut(b, C.bronzeLight, 0.045, sx, wy, wz, sx, wy + Math.cos(a) * 0.96, wz + Math.sin(a) * 0.96, 6);
    }
  }
  // Axle connecting the wheels.
  addStrut(b, C.bronze, 0.11, -1.35, y0 + 1.15, cz, 1.35, y0 + 1.15, cz, 10);
  // Apollo: torso, head, legs, raised arm with laurel/torch and lyre.
  const ay = y0 + 2.5, az = cz - 0.15;
  addCyl(b, C.bronze, 0.36, 0.52, 1.5, 0, ay, az, 16); // robe / lower body
  addEllipsoid(b, C.bronzeLight, 0.44, 0.52, 0.36, 0, ay + 1.62, az, 16, 10);
  addSphere(b, C.bronzeLight, 0.28, 0, ay + 2.32, az, 16, 12);
  addSphere(b, C.gold, 0.33, 0, ay + 2.42, az - 0.06, 12, 8, 0.5); // laurel/wreath halo
  // Left arm raised with torch/laurel; right arm holding the lyre.
  addStrut(b, C.bronze, 0.13, -0.4, ay + 1.88, az, -0.95, ay + 2.58, az + 0.18, 10);
  addStrut(b, C.bronze, 0.11, -0.95, ay + 2.58, az + 0.18, -1.2, ay + 3.25, az + 0.3, 10);
  addCyl(b, C.bronzeLight, 0.07, 0.1, 0.65, -1.2, ay + 3.25, az + 0.3, 10);
  addStrut(b, C.bronze, 0.13, 0.4, ay + 1.86, az, 0.92, ay + 2.1, az + 0.42, 10);
  addStrut(b, C.bronze, 0.11, 0.92, ay + 2.1, az + 0.42, 1.05, ay + 2.45, az + 0.62, 10);
  addTorus(b, C.gold, 0.5, 0.08, 1.12, ay + 2.78, az + 0.66, 0, 0, 6, 18);
  addBox(b, C.goldLight, 0.08, 0.9, 0.08, 1.12, ay + 2.4, az + 0.66);
  for (const lx of [-0.16, 0.16]) addStrut(b, C.goldLight, 0.02, 1.12 + lx, ay + 2.4, az + 0.66, 1.12 + lx * 1.4, ay + 3.1, az + 0.66, 4);
  // Drapery sweep behind the chariot.
  addEllipsoid(b, C.bronze, 1.5, 0.5, 0.32, 0, y0 + 2.4, cz - 1.0, 14, 8);
}

// ---------------------------------------------------------------- building

function buildBolshoiTheatre(b: Builder): void {
  // ---- Main volume: rusticated ground floor + cream upper walls (92 x 46 m, front z=15, rear z=-31).
  addBox(b, C.cream, 93.2, 7.2, 47.2, 0, 0, -8);
  addBox(b, C.creamLight, 92, 20.0, 46, 0, 7.2, -8);
  // Rustication bands wrapping the ground floor (front, sides, rear).
  for (let k = 0; k < 4; k++) {
    const y = 1.35 + k * 1.45;
    addBox(b, C.creamLight, 93.5, 0.16, 0.22, 0, y, 15.62);
    addBox(b, C.creamLight, 93.5, 0.16, 0.22, 0, y, -31.62);
    addBox(b, C.creamLight, 0.22, 0.16, 47.5, 46.62, y, -8);
    addBox(b, C.creamLight, 0.22, 0.16, 47.5, -46.62, y, -8);
  }
  // String courses, main cornice and attic parapet.
  addBox(b, C.white, 93.6, 0.55, 47.6, 0, 6.95, -8);
  addBox(b, C.white, 93.2, 0.42, 47.2, 0, 14.1, -8);
  addBox(b, C.white, 94.8, 0.85, 48.8, 0, 26.1, -8);
  addBox(b, C.whiteWarm, 94.0, 0.42, 48.0, 0, 26.95, -8);
  addBox(b, C.cream, 93.2, 1.0, 47.2, 0, 27.35, -8);
  addBox(b, C.white, 93.8, 0.35, 47.8, 0, 28.35, -8);
  // Modillion / dentil rows under the main cornice (front, rear and sides).
  addDentils(b, C.whiteWarm, 92.4, 0, 25.58, 16.66, 96, 0.34, 0, 0.4);
  addDentils(b, C.whiteWarm, 92.4, 0, 25.58, -32.66, 96, 0.34, 0, 0.4);
  addDentils(b, C.whiteWarm, 46.4, 47.68, 25.58, -8, 48, 0.34, PI / 2, 0.4);
  addDentils(b, C.whiteWarm, 46.4, -47.68, 25.58, -8, 48, 0.34, PI / 2, 0.4);

  // ---- Portico back wall (z=15): three grand entrance portals + upper arched windows.
  for (const dx of [-13, 0, 13]) {
    const w = dx === 0 ? 4.0 : 3.2;
    addArchedWindow(b, C.white, C.window, w, 6.6, dx, 2.5, 15.12, 0);
    addBox(b, C.white, 0.5, 1.2, 0.42, dx, 9.0, 15.24); // keystone
    addBox(b, C.whiteWarm, w + 1.4, 0.32, 2.0, dx, 2.35, 15.35); // threshold
  }
  for (const wx of [-18.0, -6.5, 6.5, 18.0]) {
    addArchedWindow(b, C.white, C.window, 2.2, 5.4, wx, 10.6, 15.12, 0);
    addBox(b, C.white, 0.4, 0.9, 0.36, wx, 15.95, 15.22);
  }
  for (const px of [-19.5, -6.5, 6.5, 19.5]) {
    addBox(b, C.white, 0.95, 14.8, 0.5, px, 2.9, 15.16);
    addBox(b, C.whiteWarm, 1.25, 0.4, 0.68, px, 17.3, 15.2);
  }
  addBox(b, C.whiteWarm, 46.0, 0.42, 0.46, 0, 9.6, 15.18);

  // ---- Front wings either side of the portico: pilasters, two tiers of windows, end pavilions.
  for (const sx of [-1, 1]) {
    // End pavilion projecting slightly.
    addBox(b, C.creamLight, 7.4, 26.6, 1.8, sx * 44.2, 0.2, 16.0);
    addBox(b, C.white, 8.0, 0.55, 2.2, sx * 45.3, 6.95, 16.0);
    addBox(b, C.white, 8.2, 0.8, 2.4, sx * 44.2, 26.1, 16.0);
    addBox(b, C.white, 7.8, 0.36, 2.2, sx * 44.2, 27.35, 16.0);
    // Windows on the wing bays.
    for (const wx of [29.2, 35.8, 42.4]) {
      addArchedWindow(b, C.white, C.window, 2.3, 4.9, sx * wx, 1.55, 15.55, 0);
      addArchedWindow(b, C.white, C.window, 2.55, 6.4, sx * wx, 9.6, 15.55, 0);
      addWindow(b, C.white, C.window, 2.2, 3.3, sx * wx, 19.4, 15.55, 0);
      // White stone surrounds + keystones on the upper arches.
      addBox(b, C.white, 0.42, 1.0, 0.34, sx * wx, 16.6, 15.62);
      addBox(b, C.whiteWarm, 3.5, 0.32, 2.4, sx * wx, 8.95, 15.62);
    }
    // Pilasters framing the bays with capitals.
    for (const px of [25.8, 32.5, 39.1, 45.0]) {
      addBox(b, C.white, 1.05, 19.0, 0.55, sx * px, 7.3, 15.42);
      addBox(b, C.whiteWarm, 1.35, 0.42, 0.72, sx * px, 25.78, 15.48);
      addBox(b, C.whiteWarm, 1.3, 0.28, 0.72, sx * px, 7.3, 15.48);
    }
    // Frieze medallions (muses) on the wing frieze band.
    for (let i = 0; i < 4; i++) {
      const mx = sx * (28.2 + i * 4.3);
      addCyl(b, C.gold, 0.62, 0.62, 0.18, mx, 25.0, 15.7, 20);
      addCyl(b, C.whiteWarm, 0.46, 0.46, 0.22, mx, 25.0, 15.72, 20);
    }
  }

  // ---- Projecting portico body (returns) and stylobate.
  for (const sx of [-1, 1]) {
    addBox(b, C.creamLight, 2.4, 22.0, 13.0, sx * 24.2, 0, 20.0);
    addBox(b, C.white, 2.8, 0.5, 13.4, sx * 24.2, 6.95, 20.0);
    addBox(b, C.white, 2.8, 0.42, 13.4, sx * 24.2, 14.1, 20.0);
    // Return elevation: arched niche + upper windows.
    addArchedWindow(b, C.white, C.window, 1.8, 4.4, sx * 25.42, 9.9, 17.5, sx * PI / 2);
    addArchedWindow(b, C.white, C.window, 1.8, 4.4, sx * 25.42, 9.9, 22.2, sx * PI / 2);
    addArchedWindow(b, C.white, C.window, 1.9, 4.2, sx * 25.42, 1.7, 19.8, sx * PI / 2);
    addBox(b, C.whiteWarm, 0.65, 19.2, 1.05, sx * 25.2, 7.3, 16.0);
    addBox(b, C.whiteWarm, 0.65, 19.2, 1.05, sx * 25.2, 7.3, 24.6);
  }
  addBox(b, C.whiteWarm, 56, 2.2, 17.5, 0, 0, 20.4);
  addBox(b, C.white, 54, 0.5, 15.5, 0, 2.2, 20.2);
  addBox(b, C.whiteWarm, 56.6, 0.42, 18.1, 0, 0, 20.4);
  // Broad flight of steps in front of the stylobate.
  for (let i = 0; i < 6; i++) {
    const top = 0.37 * (i + 1);
    addBox(b, i % 2 === 0 ? C.white : C.whiteWarm, 46 + (5 - i) * 1.5, top, 1.0, 0, 0, 29.4 + i * 0.95);
  }
  // Cheek blocks flanking the steps.
  for (const sx of [-1, 1]) {
    addBox(b, C.granite, 2.2, 2.6, 7.4, sx * 26.5, 0, 31.4);
    addBox(b, C.white, 2.6, 0.4, 7.8, sx * 26.5, 2.6, 31.4);
    addSphere(b, C.bronze, 0.5, sx * 26.5, 3.3, 33.4, 16, 12);
    addBox(b, C.granite, 1.0, 0.8, 1.0, sx * 26.5, 2.8, 33.4);
  }

  // ---- Eight-column Ionic portico (columns along x at z=23.4, on the stylobate).
  const colY = 2.7, colZ = 23.4, colH = 13.2;
  for (let i = 0; i < 8; i++) addColumn(b, -21 + i * 6, colY, colZ, colH, 0.92);
  // Two rear antae pilasters near the wall.
  for (const sx of [-1, 1]) {
    addBox(b, C.white, 1.7, 15.6, 1.0, sx * 24.5, colY, 16.0);
    addBox(b, C.whiteWarm, 2.0, 0.4, 1.3, sx * 24.5, colY + 15.4, 16.0);
  }
  // Architrave with three fasciae.
  const entY = colY + colH;
  addBox(b, C.whiteWarm, 48.6, 0.5, 12.6, 0, entY, 20.4);
  addBox(b, C.white, 48.2, 0.55, 12.2, 0, entY + 0.5, 20.4);
  addBox(b, C.white, 47.8, 0.55, 11.8, 0, entY + 1.05, 20.4);
  // Frieze band with wreaths and relief blocks.
  addBox(b, C.whiteWarm, 47.4, 1.65, 11.4, 0, entY + 1.6, 20.4);
  for (let i = 0; i < 14; i++) {
    const fx = -22.2 + i * 3.42;
    addTorus(b, C.white, 0.46, 0.1, fx, entY + 2.42, 26.12, 0, 0, 6, 18);
    addSphere(b, C.white, 0.14, fx, entY + 2.42, 26.12, 8, 6);
  }
  addBox(b, C.white, 48.2, 0.35, 12.0, 0, entY + 3.25, 20.4);
  // Modillion cornice.
  addDentils(b, C.whiteWarm, 47.0, 0, entY + 3.52, 26.55, 54, 0.4, 0, 0.5);
  addBox(b, C.white, 50.4, 0.8, 14.2, 0, entY + 3.85, 20.4);
  addBox(b, C.whiteWarm, 51.4, 0.32, 15.0, 0, entY + 4.65, 20.4);
  // Frieze inscription blocks on the side walls under the entablature.
  for (const sx of [-1, 1]) addBox(b, C.white, 12.4, 0.3, 0.4, sx * 25.4, entY + 3.2, 20.4);

  // ---- Pediment over the portico (base y ≈ entY+4.9) with bas-relief.
  const pedY = entY + 4.97;
  addPedimentBlock(b, 0, pedY, 26.6, 48.4, 7.3, 1.2);
  // Pediment roof behind the face.
  addGableRoof(b, C.roofDark, 47.4, 11.2, 7.0, 0, pedY + 0.2, 20.4);
  // Gold acroteria at the pediment corners and apex.
  for (const sx of [-1, 0, 1]) addGoldAcroterion(b, sx * (sx === 0 ? 0.0 : 24.2), pedY + (sx === 0 ? 7.3 : 0.4), 26.4);

  // ---- Apollo quadriga on the pediment apex.
  addQuadriga(b, pedY + 7.15, 21.0);

  // ---- Side elevations: pilaster rhythm and two tiers of arched windows.
  for (const sx of [-1, 1]) {
    const x = sx * 46.25, yaw = sx * PI / 2;
    for (let i = 0; i < 8; i++) {
      const pz = -29.5 + i * 6.0;
      addBox(b, C.white, 0.55, 19.0, 1.05, x, 7.3, pz, yaw);
      addBox(b, C.whiteWarm, 0.72, 0.42, 1.35, x + sx * 0.06, 25.78, pz, yaw);
    }
    for (let i = 0; i < 7; i++) {
      const wz = -26.5 + i * 6.0;
      addArchedWindow(b, C.white, C.window, 2.2, 4.7, x, 1.6, wz, yaw);
      addArchedWindow(b, C.white, C.window, 2.4, 6.0, x, 9.8, wz, yaw);
      addWindow(b, C.white, C.window, 2.0, 3.0, x, 19.6, wz, yaw);
    }
    // Roof balustrade along the main cornice (front only; sides get low parapet).
    addBox(b, C.white, 0.5, 0.5, 46.0, sx * 45.8, 28.5, -8);
  }
  // Front balustrade above the main cornice either side of the portico.
  addBalustrade(b, C.white, 20.5, -36.0, 28.65, 16.0);
  addBalustrade(b, C.white, 20.5, 36.0, 28.65, 16.0);

  // ---- Rear facade: windows, apse and six-column rear portico with pediment.
  for (const wx of [-36, -28, 28, 36]) {
    addArchedWindow(b, C.white, C.window, 2.1, 4.6, wx, 1.7, -31.35, PI);
    addArchedWindow(b, C.white, C.window, 2.3, 6.0, wx, 9.8, -31.35, PI);
    addWindow(b, C.white, C.window, 2.0, 3.0, wx, 19.4, -31.35, PI);
  }
  // Semicircular apse/auditorium volume projecting to the rear.
  addCyl(b, C.creamLight, 12.5, 12.8, 24.0, 0, 0, -31.0, 32);
  addCyl(b, C.white, 13.1, 13.1, 0.6, 0, 6.9, -31.0, 32);
  addCyl(b, C.white, 13.0, 13.0, 0.7, 0, 25.9, -31.0, 32);
  addCyl(b, C.roofDark, 4.0, 13.0, 3.4, 0, 28.2, -31.0, 32);
  for (const a of [-1.05, -0.52, 0, 0.52, 1.05]) {
    const ax = Math.sin(a) * 12.6 * -1, az = -31.0 - Math.cos(a) * 12.6;
    addArchedWindow(b, C.white, C.window, 2.1, 5.4, ax, 15.2, az, PI - a);
    addArchedWindow(b, C.white, C.window, 2.1, 4.4, ax, 7.6, az, PI - a);
  }
  // Rear portico: podium, 6 columns, entablature and pediment.
  addBox(b, C.whiteWarm, 38, 2.0, 9.5, 0, 0, -35.0);
  for (let i = 0; i < 6; i++) addColumn(b, -13.75 + i * 5.5, 2.0, -36.3, 11.6, 0.82);
  addBox(b, C.white, 35.0, 1.25, 7.6, 0, 13.6, -35.2);
  addBox(b, C.whiteWarm, 34.4, 1.15, 7.2, 0, 14.85, -35.2);
  addDentils(b, C.whiteWarm, 34.0, 0, 16.3, -38.95, 40, 0.32, 0, 0.4);
  addBox(b, C.white, 37.0, 0.62, 9.6, 0, 16.0, -35.2);
  addPedimentBlock(b, 0, 16.62, -39.4, 35.4, 5.2, 1.0);
  addGableRoof(b, C.roofDark, 34.6, 9.4, 4.9, 0, 16.8, -35.2);
  for (const sx of [-1, 1]) addBox(b, C.white, 2.4, 1.2, 8.4, sx * 17.2, 12.4, -35.2);

  // ---- Hipped dark roof with raised ridge skylight and vents.
  addGableRoof(b, C.roofDark, 91, 45, 5.2, 0, 28.5, -8);
  addBox(b, C.slate, 52, 2.6, 18, 0, 31.2, -8);
  addGableRoof(b, C.roofDark, 53, 19.5, 2.4, 0, 33.8, -8);
  addBox(b, C.whiteWarm, 27, 0.35, 0.34, 0, 36.22, -8);
  for (const vx of [-34, -22, 22, 34]) {
    addBox(b, C.slate, 4.2, 1.8, 4.2, vx, 31.2, -8);
    addPyramid(b, C.roofDark, 3.0, 1.4, vx, 33.0, -8);
  }
  // Roof balustrade posts along the front roof edge; small corner finials.
  addBalustrade(b, C.white, 88, 0, 28.65, 15.9, 0, 2.1);
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) {
    addBox(b, C.white, 1.4, 1.5, 1.4, sx * 46.2, 28.5, -8 + sz * 23.2);
    addCone(b, C.gold, 0.6, 1.6, sx * 46.2, 30.0, -8 + sz * 23.2, 8);
  }
}

function addGoldAcroterion(b: Builder, x: number, y: number, z: number): void {
  addBox(b, C.white, 1.5, 0.7, 1.5, x, y, z);
  addSphere(b, C.gold, 0.46, x, y + 1.05, z, 14, 10);
  addCone(b, C.goldLight, 0.26, 1.1, x, y + 1.4, z, 10);
}

// ---------------------------------------------------------------- public API

/** Build the Bolshoi Theatre landmark (Theatre Square). */
export function createBolshoi(opts: BolshoiOptions = {}): THREE.Group {
  const seed = opts.seed === undefined ? 6 : (Number(opts.seed) >>> 0);
  const b = new Builder();
  buildBolshoiTheatre(b);
  const group = b.finish('bolshoi');
  group.userData.kind = 'bolshoi';
  group.userData.seed = seed;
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
