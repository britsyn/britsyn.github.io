/* BIKE MOSCOW 2.0 — Kremlin palaces ensemble (Grand Kremlin Palace, Senate Palace, Arsenal).
 *
 * Owner: @bike-04 (coordinator lane 3). Self-contained, original procedural models that
 * replace the three remaining crude interior blocks in buildKremlin with higher-poly,
 * less angular, terrain-fitted buildings:
 *   - Grand Kremlin Palace: 140 m yellow-ochre facade on a rusticated white-stone
 *     basement, three window tiers, 16 white half-column pilasters, dentil cornice,
 *     green gable roof with dormers + gilded ridge, central risalit with 6 engaged
 *     columns, arched portal, balcony with balusters, pediment + gold medallion, end
 *     pavilions with pediments, two gold palace-church cupolas on drums;
 *   - Senate Palace: elongated 92 m block on the existing Spasskaya-rotated axis with
 *     rusticated plinth, two storeys of arched windows, pilaster colonnade, dentil
 *     cornice, green roof, central attic + circular colonnaded drum, ribbed green dome,
 *     lantern and gilded spire, central portico;
 *   - Arsenal: 92 x 26 m elongated block rotated parallel to the west wall at the OSM
 *     centroid, white-stone plinth, two tiers of small arched windows, pilaster strips,
 *     dentil cornice, green hipped roof with dormers, central tower porch with pediment
 *     and arched gate.
 * All three sit on a terrain-following stone plinth computed from the active SRTM
 * terrain in the same V-frame datum used by kremlinPerimeter / buildKremlin
 * (world = V + SHIFT, local y = terrain - anchorTerrain), so the river-side (south)
 * bases ground instead of hovering over the Borovitsky hill slope.
 * Geometry uses the shared Builder/C materials (lm_*), so the photo-PBR pass applies.
 */

import * as THREE from 'three';
import {
  type Builder,
  C,
  addBox, addCyl, addCone, addSphere, addHemi, addPyramid, addGableRoof,
  addArchedWindow, addWindow, addOnion, addCross, archAt,
} from './landmarks';
import { getActiveTerrain } from './terrain';

const PI = Math.PI;
const TAU = PI * 2;

// Same V-frame datum as kremlinPerimeter.ts / buildKremlin (see landmarks.ts buildKremlin).
const K_E: [number, number] = [34.602224, 465.351411];
const SHIFT_X = 50.750;
const SHIFT_Z = 465.691;

type GroundFn = (vx: number, vz: number) => number;

function makeGround(): GroundFn {
  const t = getActiveTerrain();
  const baseT = t ? t.heightAt(K_E[0], K_E[1]) : 0;
  return (vx, vz) => (t ? t.heightAt(vx + SHIFT_X, vz + SHIFT_Z) - baseT : 0);
}

// ---------------------------------------------------------------- local helpers

function localToV(lx: number, lz: number, tx: number, tz: number, yaw: number): [number, number] {
  const c = Math.cos(yaw), s = Math.sin(yaw);
  return [tx + lx * c + lz * s, tz - lx * s + lz * c];
}

/** Triangular pediment (extruded), ridge parallel to local X, facing ±Z. */
function addPediment(b: Builder, mat: THREE.Material, w: number, h: number, depth: number, x: number, y0: number, z: number, yaw = 0): void {
  const sh = new THREE.Shape();
  sh.moveTo(-w / 2, 0); sh.lineTo(w / 2, 0); sh.lineTo(0, h); sh.closePath();
  const g = new THREE.ExtrudeGeometry(sh, { depth, bevelEnabled: false, curveSegments: 1 });
  g.translate(0, 0, -depth / 2);
  if (yaw) g.rotateY(yaw);
  g.translate(x, y0, z);
  b.add(g, mat);
}

/** Gold disc medallion facing +Z. */
function addMedallionZ(b: Builder, mat: THREE.Material, r: number, x: number, y: number, z: number, depth = 0.3): void {
  const g = new THREE.CylinderGeometry(r, r, depth, 28);
  g.rotateX(PI / 2);
  g.translate(x, y, z);
  b.add(g, mat);
}

/** Half-column engaged on a facade (shaft + base + capital), facing ±Z. */
function addPilaster(b: Builder, x: number, y0: number, z: number, h: number, r = 0.42, yaw = 0): void {
  const nx = Math.sin(yaw), nz = Math.cos(yaw);
  const seg = 12;
  addCyl(b, C.white, r * 0.92, r, h - 1.1, x, y0 + 0.55, z, seg);
  addBox(b, C.white, r * 2.1, 0.55, r * 1.5, x + nx * 0.05, y0, z + nz * 0.05, yaw);
  addBox(b, C.white, r * 2.35, 0.6, r * 1.7, x + nx * 0.05, y0 + h - 0.6, z + nz * 0.05, yaw);
  addBox(b, C.whiteWarm, r * 2.6, 0.22, r * 1.9, x + nx * 0.08, y0 + h - 0.02, z + nz * 0.08, yaw);
}

/** Balustrade of small turned balusters along X, at (x0..x1, y0, z). */
function addBalustrade(b: Builder, x0: number, x1: number, y0: number, z: number, h = 1.0, yaw = 0): void {
  const nx = Math.sin(yaw), nz = Math.cos(yaw);
  const len = x1 - x0, n = Math.max(2, Math.floor(len / 0.52));
  for (let i = 0; i < n; i++) {
    const x = x0 + (i + 0.5) * len / n;
    addCyl(b, C.white, 0.075, 0.12, h, x, y0, z, 6);
    addSphere(b, C.white, 0.14, x, y0 + h * 0.5, z, 6, 4);
  }
  addBox(b, C.white, len + 0.3, 0.24, 0.34, (x0 + x1) / 2, y0 + h, z, yaw);
  addBox(b, C.white, len + 0.3, 0.22, 0.3, (x0 + x1) / 2, y0 - 0.05, z, yaw);
  void nx; void nz;
}

/** Row of white dentil blocks below a cornice along a facade facing ±Z. */
function addDentils(b: Builder, mat: THREE.Material, halfLen: number, y: number, z: number, yaw = 0, step = 1.45): void {
  const n = Math.max(2, Math.floor((halfLen * 2) / step));
  for (let i = 0; i < n; i++) {
    const x = -halfLen + (i + 0.5) * (halfLen * 2 / n);
    addBox(b, mat, 0.62, 0.38, 0.42, x, y, z, yaw);
  }
}

/** Terrain-following pale-stone plinth around a rotated rectangular footprint. */
function addTerrainPlinth(b: Builder, ground: GroundFn, tx: number, tz: number, yaw: number, hw: number, hd: number, y0: number, mat: THREE.Material): void {
  const EX = 0.55; // plinth projects beyond the facade
  const ex = hw + EX, ez = hd + EX;
  const corners: [number, number][] = [[-ex, -ez], [ex, -ez], [ex, ez], [-ex, ez]];
  const pts: Array<[number, number]> = [];
  for (let e = 0; e < 4; e++) {
    const a = corners[e], c = corners[(e + 1) % 4];
    const len = Math.hypot(c[0] - a[0], c[1] - a[1]);
    const n = Math.max(1, Math.ceil(len / 5));
    for (let k = 0; k < n; k++) {
      const t = k / n;
      pts.push(localToV(a[0] + (c[0] - a[0]) * t, a[1] + (c[1] - a[1]) * t, tx, tz, yaw));
    }
  }
  const centre = localToV(0, 0, tx, tz, yaw);
  const pos: number[] = [];
  const tri = (p: number[], q: number[], r: number[], outX: number, outZ: number) => {
    // Orient so the horizontal normal points away from the building centre.
    const ax = q[0] - p[0], az = q[2] - p[2], bx = r[0] - p[0], bz = r[2] - p[2];
    let nx = az * (r[1] - p[1]) - (q[1] - p[1]) * bz;
    let nz = (q[1] - p[1]) * bx - ax * (r[1] - p[1]);
    const flip = nx * outX + nz * outZ < 0;
    if (flip) pos.push(p[0], p[1], p[2], r[0], r[1], r[2], q[0], q[1], q[2]);
    else pos.push(p[0], p[1], p[2], q[0], q[1], q[2], r[0], r[1], r[2]);
  };
  const topY = y0 + 0.22;
  for (let i = 0; i < pts.length; i++) {
    const A = pts[i], B = pts[(i + 1) % pts.length];
    const yA = Math.min(topY - 0.1, ground(A[0], A[1]) - 0.45);
    const yB = Math.min(topY - 0.1, ground(B[0], B[1]) - 0.45);
    if (yA >= topY - 0.2 && yB >= topY - 0.2) continue;
    const mx = (A[0] + B[0]) / 2 - centre[0], mz = (A[1] + B[1]) / 2 - centre[1];
    const ml = Math.hypot(mx, mz) || 1;
    const aT = [A[0], topY, A[1]], bT = [B[0], topY, B[1]];
    const aB = [A[0], yA, A[1]], bB = [B[0], yB, B[1]];
    tri(aT, aB, bT, mx / ml, mz / ml);
    tri(bT, aB, bB, mx / ml, mz / ml);
  }
  if (!pos.length) return;
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  const uv = new Float32Array((pos.length / 3) * 2);
  for (let i = 0, j = 0; i < pos.length; i += 3, j += 2) { uv[j] = (pos[i] + pos[i + 2]) / 2.0; uv[j + 1] = pos[i + 1] / 2.0; }
  g.setAttribute('uv', new THREE.BufferAttribute(uv, 2));
  g.computeVertexNormals();
  b.add(g, mat);
}

interface Frame { sb: Builder; y0: number; }

/** Set up a local frame (rotated/translated to the V-frame) with terrain-fitted base y0. */
function frameFor(b: Builder, ground: GroundFn, tx: number, tz: number, yaw: number, hw: number, hd: number, plinthMat: THREE.Material): Frame {
  // Highest ground under the footprint decides the terrace datum; plinth reaches down to terrain everywhere.
  let y0 = -Infinity;
  for (const sx of [-1, 0, 1]) for (const sz of [-1, 0, 1]) {
    const [vx, vz] = localToV(sx * hw, sz * hd, tx, tz, yaw);
    y0 = Math.max(y0, ground(vx, vz));
  }
  y0 += 0.06;
  addTerrainPlinth(b, ground, tx, tz, yaw, hw, hd, y0, plinthMat);
  const sb = {
    add(geo: THREE.BufferGeometry, mat: THREE.Material) {
      if (yaw) geo.rotateY(yaw);
      geo.translate(tx, y0, tz);
      b.add(geo, mat);
    },
  } as unknown as Builder;
  return { sb, y0 };
}

// ---------------------------------------------------------------- Grand Kremlin Palace

function buildGrandPalace(b: Builder, ground: GroundFn): void {
  const L = 140, D = 20, hw = L / 2, hd = D / 2;
  const tx = 130, tz = 210;
  const { sb } = frameFor(b, ground, tx, tz, 0, hw, hd, C.whiteWarm);

  // Rusticated two-storey white-stone basement + ochre main body.
  addBox(sb, C.creamLight, L + 1.0, 3.6, D + 1.0, 0, 0, 0);
  addBox(sb, C.whiteWarm, L + 1.5, 0.45, D + 1.5, 0, 0, 0);
  for (let y of [1.2, 2.4]) {
    addBox(sb, C.cream, L + 1.08, 0.14, D + 1.08, 0, y, 0);
  }
  addBox(sb, C.ochre, L, 15.8, D, 0, 3.6, 0);
  // White stone string course between first and second floor.
  addBox(sb, C.white, L + 0.5, 0.42, D + 0.5, 0, 10.9, 0);
  // Cornice + dentils.
  addBox(sb, C.white, L + 1.3, 0.75, D + 1.3, 0, 18.7, 0);
  addBox(sb, C.whiteWarm, L + 1.65, 0.3, D + 1.65, 0, 19.45, 0);
  for (const side of [1, -1]) {
    const zf = side * (hd + 0.62);
    addDentils(sb, C.white, hw + 0.1, 19.02, zf, side === 1 ? 0 : PI);
  }

  // Green gable roof, gilded ridge, dormers and chimneys.
  addGableRoof(sb, C.roofGreen, L + 0.8, D + 0.8, 4.8, 0, 19.75, 0);
  addBox(sb, C.gold, L + 0.5, 0.28, 0.45, 0, 24.35, 0);
  addBox(sb, C.roofDark, L + 0.5, 0.25, D + 0.5, 0, 19.62, 0);
  for (let i = 0; i < 9; i++) {
    const x = -64 + i * 16;
    if (Math.abs(x) < 16) continue;
    addBox(sb, C.white, 2.2, 1.5, 1.1, x, 21.1, 4.3);
    addPyramid(sb, C.roofGreen, 1.25, 1.1, x, 22.6, 4.3);
    addBox(sb, C.glassBlue, 1.1, 1.0, 0.14, x, 21.35, 4.9);
  }
  for (const x of [-46, -22, 22, 46]) {
    addBox(sb, C.whiteWarm, 1.3, 3.0, 1.3, x, 22.6, -3.6);
    addBox(sb, C.white, 1.55, 0.3, 1.55, x, 25.5, -3.6);
  }

  // Rhythmic bays on the front (south, +Z) facade.
  const bayX: number[] = [];
  for (let i = 0; i < 15; i++) bayX.push(-63 + i * 9);
  bayX.forEach((x, bi) => {
    if (Math.abs(x) < 15) return; // central risalit bay handled below
    // ground floor small arched window on the basement face
    addArchedWindow(sb, C.white, C.window, 1.7, 2.3, x, 0.85, hd + 0.52);
    // piano nobile tall arched window + second floor window
    addArchedWindow(sb, C.white, C.window, 2.55, 4.9, x, 4.9, hd + 0.03);
    addWindow(sb, C.white, C.window, 2.3, 3.4, x, 11.4, hd + 0.03);
    // rear (north / Cathedral Square side) facade: two rows of framed windows + pilasters
    addWindow(sb, C.white, C.window, 2.2, 3.5, x, 5.3, -hd - 0.02, PI);
    addWindow(sb, C.white, C.window, 2.1, 3.0, x, 11.5, -hd - 0.02, PI);
    addWindow(sb, C.white, C.window, 1.8, 2.4, x, 0.8, -hd - 0.52, PI);
    void bi;
  });
  // White half-column pilasters flanking every bay (front) and alternate bays (rear).
  for (let i = 0; i <= 15; i++) {
    const x = -67.5 + i * 9;
    if (Math.abs(x) < 15.5) continue;
    addPilaster(sb, x, 4.2, hd + 0.12, 14.6, 0.42, 0);
    addPilaster(sb, x, 4.2, -hd - 0.12, 14.6, 0.4, PI);
  }
  // End pavilions: slightly projecting blocks with pediments and pilasters.
  for (const sx of [-1, 1]) {
    const ex = sx * 65;
    addBox(sb, C.ochre, 11, 16.6, 1.2, ex, 3.6, hd + 0.35);
    addBox(sb, C.white, 11.6, 0.55, 1.6, ex, 19.8, hd + 0.35);
    addPediment(sb, C.white, 12.5, 3.2, 1.1, ex, 20.3, hd + 0.55);
    addWindow(sb, C.white, C.window, 2.4, 4.8, ex, 5.2, hd + 0.98);
    addWindow(sb, C.white, C.window, 2.3, 3.4, ex, 11.4, hd + 0.98);
    addPilaster(sb, ex - sx * 4.6, 4.2, hd + 1.0, 14.8, 0.44, 0);
    addPilaster(sb, ex + sx * 4.6, 4.2, hd + 1.0, 14.8, 0.44, 0);
    addSphere(sb, C.gold, 0.42, ex, 23.9, hd + 0.55, 10, 8);
    addCyl(sb, C.gold, 0.1, 0.16, 1.6, ex, 24.1, hd + 0.55, 6);
  }

  // Central projecting risalit with colonnade, portal, balcony, pediment and medallion.
  addBox(sb, C.ochre, 32, 16.9, 1.8, 0, 3.6, hd + 0.75);
  addBox(sb, C.white, 32.8, 0.6, 2.3, 0, 19.4, hd + 0.75);
  addPediment(sb, C.white, 30, 4.4, 1.5, 0, 20.0, hd + 0.9);
  addBox(sb, C.white, 26, 0.32, 1.7, 0, 20.0, hd + 0.9);
  addMedallionZ(sb, C.gold, 1.9, 0, 22.3, hd + 1.72, 0.34);
  addMedallionZ(sb, C.goldDark, 2.25, 0, 22.3, hd + 1.66, 0.22);
  // Six engaged columns across the risalit.
  for (const x of [-11.5, -7, -2.35, 2.35, 7, 11.5]) {
    addCyl(sb, C.white, 0.42, 0.48, 13.4, x, 4.4, hd + 1.55, 12);
    addBox(sb, C.white, 1.25, 0.55, 1.0, x, 4.0, hd + 1.55);
    addBox(sb, C.white, 1.45, 0.62, 1.15, x, 17.8, hd + 1.55);
    addBox(sb, C.whiteWarm, 1.7, 0.24, 1.35, x, 18.4, hd + 1.55);
  }
  // Portal arch + doors, balcony and balustrade.
  archAt(sb, C.whiteWarm, 6.6, 9.2, 0, 0.35, hd + 1.66, 0, 0.4, 10);
  archAt(sb, C.windowWarm, 4.9, 7.6, 0, 0.9, hd + 1.9, 0, 0.3, 10);
  addBox(sb, C.white, 13.5, 0.42, 2.2, 0, 9.25, hd + 1.9);
  addBalustrade(sb, -6.2, 6.2, 9.67, hd + 2.72);
  addBox(sb, C.white, 14.0, 0.28, 0.55, 0, 8.98, hd + 2.9);
  // Two white pilasters flanking the portal.
  for (const sx of [-1, 1]) addPilaster(sb, sx * 9.3, 4.1, hd + 1.5, 14.6, 0.48, 0);

  // Two golden palace-church cupolas on octagonal drums behind the roof ridge.
  for (const x of [-34, 34]) {
    addCyl(sb, C.white, 2.5, 2.7, 3.4, x, 23.9, -4.4, 8);
    addCyl(sb, C.whiteWarm, 2.8, 2.8, 0.36, x, 27.2, -4.4, 8);
    for (let k = 0; k < 8; k++) {
      const a = (k / 8) * TAU + PI / 8;
      addBox(sb, C.window, 0.5, 1.5, 0.14, x + Math.sin(a) * 2.58, 24.8, -4.4 + Math.cos(a) * 2.58, a);
    }
    addOnion(sb, C.gold, 2.35, 3.8, x, 27.55, -4.4, 24);
    addSphere(sb, C.goldLight, 0.2, x, 31.35, -4.4, 8, 6);
    addCross(sb, C.goldLight, x, 31.5, -4.4, 1.9);
  }
}

// ---------------------------------------------------------------- Senate Palace

function buildSenatePalace(b: Builder, ground: GroundFn): void {
  const L = 92, D = 21, hw = L / 2, hd = D / 2;
  const tx = 141.3, tz = -137.5, yaw = 2.381;
  const { sb } = frameFor(b, ground, tx, tz, yaw, hw, hd, C.whiteWarm);

  // Rusticated basement + ochre body + cornice.
  addBox(sb, C.creamLight, L + 1.0, 3.4, D + 1.0, 0, 0, 0);
  addBox(sb, C.whiteWarm, L + 1.5, 0.45, D + 1.5, 0, 0, 0);
  addBox(sb, C.cream, L + 1.08, 0.14, D + 1.08, 0, 1.7, 0);
  addBox(sb, C.ochre, L, 16.0, D, 0, 3.4, 0);
  addBox(sb, C.white, L + 0.5, 0.4, D + 0.5, 0, 11.4, 0);
  addBox(sb, C.white, L + 1.3, 0.72, D + 1.3, 0, 18.8, 0);
  addBox(sb, C.whiteWarm, L + 1.6, 0.28, D + 1.6, 0, 19.52, 0);
  for (const side of [1, -1]) {
    addDentils(sb, C.white, hw + 0.08, 19.05, side * (hd + 0.62), side === 1 ? 0 : PI);
  }
  addGableRoof(sb, C.roofGreen, L + 0.8, D + 0.8, 4.2, 0, 19.8, 0);
  addBox(sb, C.roofDark, L + 0.5, 0.24, D + 0.5, 0, 19.68, 0);

  // 11 bays: ground arched windows on the basement, tall arched windows above, pilasters.
  for (let i = 0; i < 11; i++) {
    const x = -40 + i * 8;
    for (const side of [1, -1]) {
      const yawW = side === 1 ? 0 : PI;
      addArchedWindow(sb, C.white, C.window, 1.9, 2.4, x, 0.5, side * (hd + 0.52), yawW);
      addArchedWindow(sb, C.white, C.window, 2.35, 4.2, x, 5.6, side * (hd + 0.03), yawW);
      if (i % 2 === 0) addWindow(sb, C.white, C.window, 2.0, 2.6, x, 12.6, side * (hd + 0.03), yawW);
    }
  }
  for (let i = 0; i <= 11; i++) {
    const x = -44 + i * 8;
    if (Math.abs(x) < 7.5) continue; // central portico zone
    for (const side of [1, -1]) addPilaster(sb, x, 4.0, side * (hd + 0.12), 14.8, 0.38, side === 1 ? 0 : PI);
  }
  // End pavilions + central portico (interior-facing side −Z) with columns and pediment.
  for (const sx of [-1, 1]) {
    addBox(sb, C.ochre, 8, 16.4, D + 1.0, sx * 42, 3.4, 0);
    addBox(sb, C.white, 8.6, 0.5, D + 1.6, sx * 42, 19.6, 0);
    addPediment(sb, C.white, 8.8, 2.8, 1.0, sx * 42, 20.1, 0, PI / 2);
  }
  // Central portico on -Z side: 4 columns, entablature, pediment, door.
  addBox(sb, C.ochre, 16, 16.6, 1.5, 0, 3.4, -hd - 0.4);
  addBox(sb, C.white, 17.2, 0.65, 2.4, 0, 19.2, -hd - 1.2);
  addPediment(sb, C.white, 18.0, 4.0, 1.4, 0, 19.85, -hd - 1.2, PI);
  for (const x of [-6.6, -2.3, 2.3, 6.6]) {
    addCyl(sb, C.white, 0.38, 0.44, 14.2, x, 4.2, -hd - 1.35, 12);
    addBox(sb, C.white, 1.2, 0.5, 1.0, x, 3.8, -hd - 1.35);
    addBox(sb, C.white, 1.4, 0.55, 1.15, x, 18.4, -hd - 1.35);
  }
  archAt(sb, C.whiteWarm, 4.2, 6.8, 0, 0.6, -hd - 0.95, PI, 0.34, 10);
  archAt(sb, C.windowWarm, 2.9, 5.6, 0, 1.1, -hd - 1.12, PI, 0.26, 10);

  // Central attic + circular colonnaded drum, ribbed green dome, lantern and gilded spire.
  addBox(sb, C.whiteWarm, 22, 2.4, 22, 0, 22.6, 0);
  addBox(sb, C.white, 23, 0.45, 23, 0, 22.6, 0);
  addBox(sb, C.white, 22.8, 0.5, 22.8, 0, 24.7, 0);
  addCyl(sb, C.white, 8.0, 8.3, 5.4, 0, 25.2, 0, 24);
  addCyl(sb, C.white, 8.75, 8.9, 0.55, 0, 30.3, 0, 24);
  for (let k = 0; k < 16; k++) {
    const a = (k / 16) * TAU;
    const px = Math.sin(a) * 8.45, pz = Math.cos(a) * 8.45;
    addCyl(sb, C.white, 0.24, 0.27, 4.6, px, 25.6, pz, 8);
    addBox(sb, C.whiteWarm, 0.62, 0.3, 0.62, px, 25.2, pz, a);
    addBox(sb, C.whiteWarm, 0.7, 0.32, 0.7, px, 29.9, pz, a);
  }
  for (let k = 0; k < 8; k++) {
    const a = (k / 8) * TAU + PI / 8;
    addArchedWindow(sb, C.white, C.window, 1.5, 3.0, Math.sin(a) * 8.05, 26.1, Math.cos(a) * 8.05, a);
  }
  // Ribbed green dome (hemisphere + ribs), lantern, gold finial and spire.
  addHemi(sb, C.roofGreen, 8.55, 0, 30.85, 0, 24, 10, 0.86);
  for (let k = 0; k < 12; k++) {
    const a = (k / 12) * TAU;
    const rib = new THREE.CylinderGeometry(0.08, 0.14, 8.6, 6);
    // approximate meridian rib by a thin tilted cylinder resting on the dome surface
    rib.translate(0, 3.7, 0);
    rib.rotateX(-0.62);
    rib.rotateY(a);
    rib.translate(Math.sin(a) * 3.9, 31.0, Math.cos(a) * 3.9);
    sb.add(rib, C.roofDark);
  }
  addCyl(sb, C.white, 1.5, 1.7, 1.7, 0, 37.5, 0, 12);
  addHemi(sb, C.roofGreen, 1.75, 0, 39.2, 0, 16, 6, 0.85);
  addSphere(sb, C.gold, 0.5, 0, 40.6, 0, 12, 8);
  addCyl(sb, C.goldLight, 0.07, 0.15, 4.6, 0, 40.8, 0, 8);
  addSphere(sb, C.gold, 0.2, 0, 45.4, 0, 8, 6);
}

// ---------------------------------------------------------------- Arsenal

function buildArsenal(b: Builder, ground: GroundFn): void {
  const L = 92, D = 26, hw = L / 2, hd = D / 2;
  const tx = -128, tz = -237, yaw = 1.173;
  const { sb } = frameFor(b, ground, tx, tz, yaw, hw, hd, C.whiteWarm);

  // Rusticated plinth, ochre body, cornice and green hipped roof.
  addBox(sb, C.creamLight, L + 0.8, 3.0, D + 0.8, 0, 0, 0);
  addBox(sb, C.whiteWarm, L + 1.3, 0.42, D + 1.3, 0, 0, 0);
  addBox(sb, C.ochre, L, 15.2, D, 0, 3.0, 0);
  addBox(sb, C.white, L + 0.5, 0.38, D + 0.5, 0, 10.8, 0);
  addBox(sb, C.white, L + 1.2, 0.68, D + 1.2, 0, 18.0, 0);
  addBox(sb, C.whiteWarm, L + 1.5, 0.26, D + 1.5, 0, 18.68, 0);
  for (const side of [1, -1]) addDentils(sb, C.white, hw + 0.06, 18.25, side * (hd + 0.58), side === 1 ? 0 : PI);
  addGableRoof(sb, C.roofGreen, L + 0.8, D + 0.8, 4.4, 0, 18.95, 0);
  addBox(sb, C.roofDark, L + 0.5, 0.24, D + 0.5, 0, 18.85, 0);

  // 15 bays: two tiers of small arched windows, white pilaster strips, dormers.
  for (let i = 0; i < 15; i++) {
    const x = -42 + i * 6;
    for (const side of [1, -1]) {
      const yawW = side === 1 ? 0 : PI;
      addArchedWindow(sb, C.white, C.window, 1.55, 2.2, x, 0.4, side * (hd + 0.42), yawW);
      addWindow(sb, C.white, C.window, 1.7, 2.9, x, 5.2, side * (hd + 0.03), yawW);
      addWindow(sb, C.white, C.window, 1.55, 2.1, x, 12.0, side * (hd + 0.03), yawW);
    }
    if (i % 3 === 0) {
      addBox(sb, C.white, 2.0, 1.4, 0.9, x, 20.4, 5.6);
      addPyramid(sb, C.roofGreen, 1.15, 1.1, x, 21.8, 5.6);
      addBox(sb, C.glassBlue, 1.0, 0.9, 0.14, x, 20.6, 6.12);
    }
  }
  for (let i = 0; i <= 15; i++) {
    const x = -45 + i * 6;
    if (Math.abs(x) < 7) continue;
    for (const side of [1, -1]) addPilaster(sb, x, 3.4, side * (hd + 0.1), 14.8, 0.32, side === 1 ? 0 : PI);
  }
  // Central projecting porch: pediment, pilasters, arched gate, gold spire + double-headed eagle hint.
  for (const side of [1, -1]) {
    const zf = side * (hd + 0.6);
    const yawF = side === 1 ? 0 : PI;
    addBox(sb, C.ochre, 14, 15.6, 1.4, 0, 3.0, zf);
    addBox(sb, C.white, 15, 0.55, 2.0, 0, 18.4, zf);
    addPediment(sb, C.white, 15.5, 3.6, 1.3, 0, 18.95, zf + side * 0.1, yawF);
    addPilaster(sb, -5.6, 3.5, zf + side * 0.75, 14.6, 0.4, yawF);
    addPilaster(sb, -1.9, 3.5, zf + side * 0.75, 14.6, 0.4, yawF);
    addPilaster(sb, 1.9, 3.5, zf + side * 0.75, 14.6, 0.4, yawF);
    addPilaster(sb, 5.6, 3.5, zf + side * 0.75, 14.6, 0.4, yawF);
    archAt(sb, C.whiteWarm, 4.8, 8.4, 0, 0.3, zf + side * 0.82, yawF, 0.34, 10);
    archAt(sb, C.window, 3.3, 7.0, 0, 1.0, zf + side * 1.0, yawF, 0.24, 10);
    addSphere(sb, C.gold, 0.34, 0, 23.4, zf + side * 0.1, 10, 8);
    addCyl(sb, C.gold, 0.07, 0.13, 2.2, 0, 23.6, zf + side * 0.1, 6);
  }
  // Small corner turret at the south end.
  addCyl(sb, C.ochre, 2.4, 2.6, 5.0, 38, 19.0, -6, 12);
  addCyl(sb, C.white, 2.75, 2.75, 0.4, 38, 23.8, -6, 12);
  addConical(sb, C.roofGreen, 2.8, 4.2, 38, 24.2, -6);
  addSphere(sb, C.gold, 0.28, 38, 28.6, -6, 8, 6);
}

function addConical(b: Builder, mat: THREE.Material, r: number, h: number, x: number, y0: number, z: number, seg = 16): void {
  addCone(b, mat, r, h, x, y0, z, seg);
}

// ---------------------------------------------------------------- entry point

/** Replace the old flat Grand Palace / Senate / Arsenal blocks in buildKremlin. */
export function buildKremlinPalaces(b: Builder, ground?: GroundFn): void {
  const g = ground ?? makeGround();
  buildGrandPalace(b, g);
  buildSenatePalace(b, g);
  buildArsenal(b, g);
}
