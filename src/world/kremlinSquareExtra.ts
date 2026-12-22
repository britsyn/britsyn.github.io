/* BIKE MOSCOW 2.0 — Cathedral Square extra ensemble (Kremlin interior), owner @bike-03.
 *
 * Adds the remaining prominent buildings around Cathedral Square that were still missing
 * from the interior, placed at measured OSM relation centres in the kremlin build-local
 * frame (world = local + (50.750, 465.691)):
 *   - Faceted Chamber (Грановитая палата, OSM rel: world -39.9,588.3 -> local -90.65,122.6):
 *     42x26 m white-stone hall with diamond-faceted east facade, upper arched windows,
 *     pilasters, cornices, hipped green roof and the Red Porch staircase;
 *   - Patriarch's Palace (Патриаршие палаты, OSM rel: world -38.3,517.3 -> local -89.05,51.6):
 *     white-stone chambers with paired arched windows, pilasters, hipped roofs and the
 *     Church of the Twelve Apostles wing (drum + gold onion + cross);
 *   - Saviour on Bor / Terem palace church (Верхоспасский собор, OSM rel: world -68.5,566.8 ->
 *     local -119.25,101.1): compact white church with kokoshnik tiers, five small gold
 *     onions and crosses.
 *
 * Built at local y = 0 (the shared streaming terrain-conform grounds interior meshes).
 * Uses the shared Builder/C materials so lm_* photo-PBR applies automatically.
 */

import * as THREE from 'three';
import {
  type Builder, C,
  addBox, addCyl, addCone, addSphere, addGableRoof,
  addArchedWindow, addWindow, addOnion, addCross,
} from './landmarks';
import { getActiveTerrain } from './terrain';

const PI = Math.PI;
const TAU = Math.PI * 2;

// Same V-frame terrain datum as buildKremlin's kGround(): local V-frame maps to world as
// V + (50.750, 465.691) and local y=0 is terrain at the kremlin anchor. The generic
// streaming conform skips the whole Kremlin group, so interior modules terrain-fit here.
const K_E: [number, number] = [34.602224, 465.351411];
const K_SHIFT_X = 50.750, K_SHIFT_Z = 465.691;
function makeGround(): (vx: number, vz: number) => number {
  const terr = getActiveTerrain();
  if (!terr) return () => 0;
  const base = terr.heightAt(K_E[0], K_E[1]);
  return (vx, vz) => terr.heightAt(vx + K_SHIFT_X, vz + K_SHIFT_Z) - base;
}
function groundRange(kg: (vx: number, vz: number) => number, cx: number, cz: number, hw: number, hd: number): { min: number; max: number } {
  let min = kg(cx, cz), max = min;
  for (const ux of [-1, 0, 1]) for (const uz of [-1, 0, 1]) {
    const g = kg(cx + ux * hw, cz + uz * hd);
    if (g < min) min = g; if (g > max) max = g;
  }
  return { min, max };
}
/** Builder proxy that shifts every added geometry vertically by dy (metres). */
function shifted(b: Builder, dy: number): Builder {
  if (!dy) return b;
  return { add(geo: THREE.BufferGeometry, mat: THREE.Material): void { geo.translate(0, dy, 0); b.add(geo, mat); } } as unknown as Builder;
}

/** Flat keel-shaped gable panel facing +Z before yaw. */
function keelShape(w: number, h: number): THREE.Shape {
  const sh = new THREE.Shape();
  sh.moveTo(-w / 2, 0); sh.lineTo(w / 2, 0); sh.lineTo(w / 2, h * 0.36);
  sh.quadraticCurveTo(w * 0.46, h * 0.76, 0, h);
  sh.quadraticCurveTo(-w * 0.46, h * 0.76, -w / 2, h * 0.36);
  sh.closePath();
  return sh;
}

function addKeelGable(b: Builder, mat: THREE.Material, w: number, h: number, x: number, y0: number, z: number, yaw = 0, depth = 0.4): void {
  const g = new THREE.ExtrudeGeometry(keelShape(w, h), { depth, bevelEnabled: false, curveSegments: 7 });
  g.translate(0, 0, -depth / 2);
  if (yaw) g.rotateY(yaw);
  g.translate(x, y0, z);
  b.add(g, mat);
}

/** A diamond boss (faceted rustication stone) pointing outward along the face normal. */
function addDiamond(b: Builder, mat: THREE.Material, half: number, depth: number, x: number, y: number, z: number, face: 'E' | 'W' | 'N' | 'S'): void {
  const g = new THREE.ConeGeometry(half * Math.SQRT2, depth, 4, 1);
  g.rotateY(PI / 4);
  // Cone points +Y; turn it to the face outward normal.
  if (face === 'E') g.rotateZ(-PI / 2);
  else if (face === 'W') g.rotateZ(PI / 2);
  else if (face === 'S') g.rotateX(PI / 2);
  else g.rotateX(-PI / 2);
  const off = depth / 2 - 0.02;
  const dx = face === 'E' ? off : face === 'W' ? -off : 0;
  const dz = face === 'S' ? off : face === 'N' ? -off : 0;
  g.translate(x + dx, y, z + dz);
  b.add(g, mat);
}

// ---------------------------------------------------------------- Faceted Chamber

function buildFacetedChamber(b: Builder, dy: number, foundationBottom: number): void {
  b = shifted(b, dy);
  const cx = -90.65, cz = 122.6;
  const W = 42, D = 26, H = 15.5;
  // Foundation plinth (extends down to the lowest local ground) + white walls.
  addBox(b, C.whiteWarm, W + 1.6, 1.4 - foundationBottom, D + 1.6, cx, foundationBottom, cz);
  addBox(b, C.whiteWarm, W + 1.0, 3.2, D + 1.0, cx, 1.4, cz);
  addBox(b, C.white, W, H - 1.4, D, cx, 1.4, cz);
  // String courses + cornice.
  addBox(b, C.whiteWarm, W + 0.9, 0.5, D + 0.9, cx, 4.7, cz);
  addBox(b, C.whiteWarm, W + 0.8, 0.45, D + 0.8, cx, 9.2, cz);
  addBox(b, C.whiteWarm, W + 1.6, 0.85, D + 1.6, cx, H - 1.0, cz);
  addBox(b, C.white, W + 2.2, 0.4, D + 2.2, cx, H - 0.2, cz);

  // East facade (faces Cathedral Square, +X): diamond-faceted rustication on 5 tiers,
  // 14 columns wide, from y=3.4 to y=10.8.
  const eastX = cx + W / 2;
  const zSpan = D - 3, cols = 14, cells = 5;
  const cellZ = zSpan / cols, cellY = 1.45;
  for (let r = 0; r < cells; r++) {
    for (let c = 0; c < cols; c++) {
      const z = cz - zSpan / 2 + cellZ * (c + 0.5) + ((r % 2) ? cellZ / 2 : 0);
      if (z > cz + zSpan / 2 - 0.2) continue;
      const y = 4.15 + r * cellY;
      addDiamond(b, C.white, Math.min(cellZ, cellY) * 0.52, 0.55, eastX, y, z, 'E');
    }
  }
  // Upper tier: tall arched windows with white surrounds + keystones; paired rhythm.
  for (let i = 0; i < 7; i++) {
    const z = cz - 9.5 + i * 3.15;
    addArchedWindow(b, C.whiteWarm, C.window, 1.75, 4.3, eastX, 11.0, z, PI / 2);
    addBox(b, C.white, 0.4, 0.7, 0.55, eastX + 0.22, 14.6, z);
  }
  // West facade: simpler diamond field + windows.
  const westX = cx - W / 2;
  for (let r = 0; r < 4; r++) for (let c = 0; c < 10; c++) {
    const z = cz - 10 + c * 2.2 + ((r % 2) ? 1.1 : 0);
    if (z > cz + 10.8) continue;
    addDiamond(b, C.white, 0.72, 0.45, westX, 4.5 + r * 1.5, z, 'W');
  }
  for (let i = 0; i < 5; i++) addArchedWindow(b, C.whiteWarm, C.window, 1.7, 4.0, westX, 11.0, cz - 8 + i * 4, -PI / 2);
  // North / south facades: pilasters + two tiers of windows.
  for (const face of ['N', 'S'] as const) {
    const z = face === 'S' ? cz + D / 2 : cz - D / 2;
    const yaw = face === 'S' ? 0 : PI;
    for (let i = 0; i < 8; i++) {
      const x = cx - W / 2 + 3 + i * 5.15;
      addArchedWindow(b, C.whiteWarm, C.window, 1.9, 4.4, x, 10.8, z, yaw);
      addWindow(b, C.whiteWarm, C.window, 1.8, 2.6, x, 5.4, z, yaw);
    }
    for (let i = 0; i <= 8; i++) addBox(b, C.whiteWarm, 0.7, 12.5, 0.36, cx - W / 2 + 0.4 + i * 5.6, 3.2, z + (face === 'S' ? 0.16 : -0.16));
  }
  // East facade pilaster strips framing the diamond field.
  for (const sx of [-1, 1]) addBox(b, C.whiteWarm, 0.45, 12.9, 0.95, eastX + 0.18, 3.4, cz + sx * (D / 2 - 0.35));
  // East portal (Cathedral Square entrance) with arched surround + steps.
  addArchedWindow(b, C.whiteWarm, C.window, 3.2, 5.2, eastX, 1.5, cz - 1.5, PI / 2);
  addBox(b, C.white, 4.6, 0.55, 1.3, eastX + 0.6, 1.2, cz - 1.5);
  for (let s = 0; s < 3; s++) addBox(b, C.whiteWarm, 4.6, 0.25, 1.1, eastX + 1.6 + s * 1.0, 1.2 - s * 0.32, cz - 1.5);

  // Red Porch (Красное крыльцо): ceremonial staircase + porch on the east facade south corner.
  const pz = cz + D / 2 - 4.5, px = eastX + 3.6;
  addBox(b, C.whiteWarm, 7.6, 1.2, 6.6, px, 0, pz);
  addBox(b, C.white, 7.0, 0.5, 6.0, px, 5.6, pz);           // upper landing
  for (const fz of [-2.4, 2.4]) for (const fx of [-2.6, 2.6]) {
    addCyl(b, C.white, 0.42, 0.5, 4.6, px + fx, 1.0, pz + fz, 16);
    addBox(b, C.white, 1.15, 0.34, 1.15, px + fx, 1.0, pz + fz);
    addBox(b, C.white, 1.2, 0.36, 1.2, px + fx, 5.35, pz + fz);
  }
  addBox(b, C.white, 7.4, 0.8, 6.4, px, 6.1, pz);
  addGableRoof(b, C.roofGreen, 7.0, 6.2, 2.2, px, 6.9, pz);
  addBox(b, C.gold, 1.0, 0.45, 1.0, px, 9.05, pz);
  addCone(b, C.roofGreen, 0.85, 1.7, px, 9.5, pz, 8);
  addSphere(b, C.gold, 0.28, px, 11.3, pz, 10, 7);
  // Broad stone stairs descending east from the porch landing.
  for (let s = 0; s < 7; s++) {
    addBox(b, C.whiteWarm, 1.35, 0.42, 5.6, px + 4.3 + s * 1.15, 0, pz);
    // stepped down by stacking shorter blocks
    addBox(b, C.whiteWarm, 1.35, 0.36 * (7 - s), 5.6, px + 4.3 + s * 1.15, 0, pz);
  }

  // Hipped dark-green roof with ridge + small gables over east windows.
  addBox(b, C.roofGreen, W + 0.9, 0.35, D + 0.9, cx, H - 0.05, cz);
  addGableRoof(b, C.roofGreen, D + 1.6, W + 1.6, 3.6, cx, H + 0.3, cz, PI / 2);
  addBox(b, C.roofGreen, W * 0.52, 0.4, 1.0, cx, H + 3.85, cz);
  addBox(b, C.goldDark, W * 0.52, 0.22, 0.55, cx, H + 4.25, cz);
  for (const dz of [-10, -5, 0, 5, 10]) {
    addKeelGable(b, C.white, 4.0, 2.0, eastX + 0.25, H - 0.1, cz + dz, PI / 2, 0.4);
    addKeelGable(b, C.white, 4.0, 2.0, westX - 0.25, H - 0.1, cz + dz, -PI / 2, 0.4);
  }
  // Chimneys / vents on the roof.
  for (const sx of [-12, 0, 12]) addBox(b, C.whiteWarm, 1.1, 2.3, 1.1, cx + sx, H + 1.2, cz - 4.2);
}

// ---------------------------------------------------------------- Patriarch's Palace

function buildPatriarchsPalace(b: Builder, dy: number, foundationBottom: number): void {
  b = shifted(b, dy);
  const cx = -89.05, cz = 51.6;
  const W = 58, D = 24, H = 13.2;
  addBox(b, C.whiteWarm, W + 1.6, 1.5 - foundationBottom, D + 1.6, cx, foundationBottom, cz);
  // Foundation under the western church wing, south porch and rear ranges.
  addBox(b, C.whiteWarm, 20, 1.5 - foundationBottom, 26, cx - W / 2 - 4.5, foundationBottom, cz - 2);
  addBox(b, C.whiteWarm, 14, 1.5 - foundationBottom, 10, cx - W / 2 + 8, foundationBottom, cz + D / 2 + 3.6);
  addBox(b, C.white, W, H, D, cx, 0, cz);
  addBox(b, C.whiteWarm, W + 0.8, 0.5, D + 0.8, cx, H - 0.9, cz);
  addBox(b, C.whiteWarm, W + 1.5, 0.55, D + 1.5, cx, H - 0.35, cz);
  addBox(b, C.whiteWarm, W + 0.7, 0.42, D + 0.7, cx, 6.6, cz);
  addBox(b, C.whiteWarm, W + 0.9, 0.7, D + 0.9, cx, 2.6, cz);
  // Two tiers of paired arched windows + pilasters on the south (Cathedral Square) facade.
  const frontZ = cz + D / 2;
  for (let i = 0; i < 12; i++) {
    const x = cx - W / 2 + 3.2 + i * 4.65;
    // upper paired arches
    for (const dx of [-0.9, 0.9]) addArchedWindow(b, C.whiteWarm, C.window, 1.15, 2.9, x + dx, 7.7, frontZ, 0);
    for (const dx of [-0.9, 0.9]) addWindow(b, C.whiteWarm, C.window, 1.05, 2.2, x + dx, 3.6, frontZ, 0);
    addBox(b, C.white, 2.9, 0.25, 0.4, x, 10.8, frontZ + 0.1);
  }
  for (let i = 0; i <= 12; i++) {
    const x = cx - W / 2 + 0.45 + i * 4.9;
    addBox(b, C.whiteWarm, 0.68, H - 1.6, 0.42, x, 1.4, frontZ + 0.16);
  }
  // Rear (north) facade: simpler rhythm of windows + pilasters.
  const backZ = cz - D / 2;
  for (let i = 0; i < 9; i++) {
    const x = cx - W / 2 + 4 + i * 6.25;
    addArchedWindow(b, C.whiteWarm, C.window, 1.7, 3.4, x, 7.2, backZ, PI);
    addWindow(b, C.whiteWarm, C.window, 1.6, 2.4, x, 3.5, backZ, PI);
  }
  for (let i = 0; i <= 9; i++) addBox(b, C.whiteWarm, 0.7, H - 1.4, 0.4, cx - W / 2 + 0.6 + i * 6.6, 1.4, backZ - 0.15);
  // End facades (east/west): windows + corner pilasters.
  for (const sx of [-1, 1]) {
    const x = cx + sx * W / 2;
    for (const wz of [-7, 0, 7]) {
      addArchedWindow(b, C.whiteWarm, C.window, 1.6, 3.2, x, 7.4, cz + wz, sx * PI / 2);
      addWindow(b, C.whiteWarm, C.window, 1.5, 2.4, x, 3.6, cz + wz, sx * PI / 2);
    }
    for (const sz of [-1, 1]) addBox(b, C.whiteWarm, 1.0, H - 1.2, 1.0, cx + sx * (W / 2 - 0.35), 1.0, cz + sz * (D / 2 - 0.35));
  }
  // Central east risalit with a keel-gable + arched portal (front towards square = south? east gate).
  const rx = cx + W / 2 - 2;
  addBox(b, C.white, 12.5, H + 2.2, D + 1.8, rx, 0, cz);
  addBox(b, C.whiteWarm, 13.1, 0.55, D + 2.4, rx, H + 1.7, cz);
  addKeelGable(b, C.white, 9.0, 3.6, rx, H + 1.8, frontZ + 1.0, 0, 0.5);
  addKeelGable(b, C.white, 9.0, 3.6, rx, H + 1.8, backZ - 1.0, PI, 0.5);
  // Painted red-brick porch/stair on the south-west side (characteristic Patriarch's Palace entry).
  const px = cx - W / 2 + 8, pz = frontZ + 2.8;
  addBox(b, C.brickRose, 9.5, 3.0, 5.0, px, 0, pz);
  addBox(b, C.whiteWarm, 10.1, 0.4, 5.6, px, 3.0, pz);
  addBox(b, C.white, 6.0, 3.4, 3.4, px, 3.4, pz);
  addGableRoof(b, C.roofGreen, 6.0, 3.4, 1.8, px, 6.8, pz);
  for (const s of [-1, 1]) addCyl(b, C.white, 0.34, 0.4, 3.3, px + s * 2.2, 3.3, pz + 1.4, 14);
  addArchedWindow(b, C.whiteWarm, C.window, 2.4, 4.4, px, 3.4, pz + 1.72, 0);
  for (let s = 0; s < 5; s++) addBox(b, C.whiteWarm, 8.8, 0.35 * (5 - s), 0.95, px, 0, pz + 3.0 + s * 0.9);
  // Hipped green roofs over the main ranges.
  addBox(b, C.roofGreen, W + 0.8, 0.34, D + 0.8, cx, H + 0.05, cz);
  addGableRoof(b, C.roofGreen, D + 1.4, W + 1.4, 3.4, cx, H + 0.35, cz, PI / 2);
  addGableRoof(b, C.roofGreen, 12.5, D + 1.8, 2.2, rx, H + 3.0, cz, PI / 2);
  // Roof chimneys + dormers.
  for (const dx of [-22, -10, 4, 18]) addBox(b, C.whiteWarm, 1.0, 2.2, 1.0, cx + dx, H + 1.3, cz - 5.2);
  for (const dx of [-20, 0, 20]) {
    addKeelGable(b, C.white, 3.0, 1.6, cx + dx, H + 0.1, frontZ + 0.3, 0, 0.34);
    addKeelGable(b, C.white, 3.0, 1.6, cx + dx, H + 0.1, backZ - 0.3, PI, 0.34);
  }

  // Church of the Twelve Apostles wing (west end, north side): taller white volume,
  // drum + gold onion + cross, apse and small kokoshnik gable.
  const chx = cx - W / 2 - 5.5, chz = cz - 1.5;
  addBox(b, C.whiteWarm, 13.5, 1.5, 21.5, chx, 0, chz);
  addBox(b, C.white, 12.2, 17.5, 20.0, chx, 0, chz);
  addBox(b, C.whiteWarm, 12.9, 0.55, 20.7, chx, 16.8, chz);
  addBox(b, C.whiteWarm, 12.8, 0.45, 20.6, chx, 8.2, chz);
  addArchedWindow(b, C.whiteWarm, C.window, 1.7, 3.6, chx, 11.5, chz + 10.0, 0);
  addArchedWindow(b, C.whiteWarm, C.window, 1.7, 3.6, chx, 11.5, chz - 10.0, PI);
  addArchedWindow(b, C.whiteWarm, C.window, 1.7, 3.6, chx - 6.1, 11.5, chz, -PI / 2);
  for (const dz of [-7, 0, 7]) addArchedWindow(b, C.whiteWarm, C.window, 1.4, 3.0, chx + 6.1, 11.8, chz + dz, PI / 2);
  addCyl(b, C.white, 2.35, 2.35, 6.2, chx, 17.5, chz, 20);
  addCyl(b, C.whiteWarm, 2.8, 2.8, 0.45, chx, 23.4, chz, 20);
  addOnion(b, C.gold, 2.8, 4.6, chx, 23.8, chz, 28);
  addCross(b, C.goldLight, chx, 28.5, chz, 2.2);
  // Eastern apse of the church wing.
  addCyl(b, C.white, 3.1, 3.3, 9.5, chx + 5.2, 0, chz + 3.0, 18);
  addCyl(b, C.roofGreen, 0.4, 3.3, 1.8, chx + 5.2, 9.5, chz + 3.0, 18);
  for (let i = 0; i < 5; i++) addKeelGable(b, C.white, 2.4, 1.5, chx, 17.9, chz - 8.5 + i * 4.2, PI / 2, 0.3);
  addGableRoof(b, C.roofGreen, 12.2, 20.0, 2.6, chx, 17.4, chz, PI / 2);
}

// ---------------------------------------------------------------- Terem / Saviour on Bor church

function buildTeremChurch(b: Builder, dy: number, foundationBottom: number): void {
  b = shifted(b, dy);
  const cx = -119.25, cz = 101.1;
  const W = 13.5, D = 24, H = 17.5;
  addBox(b, C.whiteWarm, W + 1.4, 1.4 - foundationBottom, D + 1.4, cx, foundationBottom, cz);
  addBox(b, C.white, W, H - 0, D, cx, 0, cz);
  addBox(b, C.whiteWarm, W + 0.8, 0.5, D + 0.8, cx, 6.4, cz);
  addBox(b, C.whiteWarm, W + 1.2, 0.55, D + 1.2, cx, H - 0.8, cz);
  // Pilasters + narrow arched windows (two tiers).
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) addBox(b, C.whiteWarm, 0.85, H - 1.0, 0.85, cx + sx * (W / 2 - 0.3), 0.8, cz + sz * (D / 2 - 0.3));
  for (const face of ['E', 'W'] as const) {
    const x = face === 'E' ? cx + W / 2 : cx - W / 2; const yaw = face === 'E' ? PI / 2 : -PI / 2;
    for (let i = 0; i < 5; i++) {
      const z = cz - 8.5 + i * 4.25;
      addArchedWindow(b, C.whiteWarm, C.window, 1.35, 3.2, x, 7.8, z, yaw);
      addWindow(b, C.whiteWarm, C.window, 1.1, 2.2, x, 3.2, z, yaw);
    }
  }
  for (const face of ['N', 'S'] as const) {
    const z = face === 'S' ? cz + D / 2 : cz - D / 2; const yaw = face === 'S' ? 0 : PI;
    for (const dx of [-3.0, 0, 3.0]) {
      addArchedWindow(b, C.whiteWarm, C.window, 1.25, 3.1, cx + dx, 7.8, z, yaw);
      addWindow(b, C.whiteWarm, C.window, 1.05, 2.2, cx + dx, 3.2, z, yaw);
    }
    // Kokoshnik gables row under the cornice.
    for (let i = 0; i < 3; i++) addKeelGable(b, C.white, 3.4, 2.0, cx - 4.0 + i * 4.0, H - 0.2, z + (face === 'S' ? 0.25 : -0.25), yaw, 0.4);
  }
  // Two tiers of kokoshnik gables rising to the five domes (tiered roof).
  addBox(b, C.roofGreen, W - 1.6, 0.5, D - 2.0, cx, H + 0.25, cz);
  addBox(b, C.white, W - 3.0, 2.6, D - 4.5, cx, H + 0.5, cz);
  addBox(b, C.whiteWarm, W - 2.6, 0.5, D - 4.1, cx, H + 2.6, cz);
  for (const face of ['E', 'W'] as const) {
    const x = cx + (face === 'E' ? (W - 3.0) / 2 : -(W - 3.0) / 2); const yaw = face === 'E' ? PI / 2 : -PI / 2;
    for (let i = 0; i < 3; i++) addKeelGable(b, C.white, 3.2, 1.8, x + (face === 'E' ? 0.15 : -0.15), H + 2.4, cz - 5.5 + i * 5.5, yaw, 0.35);
  }
  // Five small gold onion domes: central + 4 corners.
  const dome = (dx: number, dz: number, r: number, dH: number, oH: number, ch: number): void => {
    addCyl(b, C.white, r * 0.86, r * 0.88, dH, cx + dx, H + 3.0, cz + dz, 18);
    addCyl(b, C.whiteWarm, r * 1.04, r * 1.04, 0.35, cx + dx, H + 3.0 + dH - 0.45, cz + dz, 18);
    addOnion(b, C.gold, r * 1.12, oH, cx + dx, H + 3.0 + dH - 0.1, cz + dz, 26);
    addCross(b, C.goldLight, cx + dx, H + 3.0 + dH + oH + 0.15, cz + dz, ch);
  };
  dome(0, 0, 1.55, 3.6, 3.0, 1.8);
  for (const [dx, dz] of [[-3.4, -6.2], [3.4, -6.2], [-3.4, 6.2], [3.4, 6.2]] as [number, number][]) dome(dx, dz, 1.05, 2.2, 2.1, 1.3);
  // Tent-roofed porch on the south side towards Cathedral Square.
  addBox(b, C.whiteWarm, 4.2, 1.2, 3.6, cx, 0, cz + D / 2 + 1.6);
  addCyl(b, C.white, 0.34, 0.42, 3.6, cx - 1.3, 1.2, cz + D / 2 + 2.6, 12);
  addCyl(b, C.white, 0.34, 0.42, 3.6, cx + 1.3, 1.2, cz + D / 2 + 2.6, 12);
  addCone(b, C.roofGreen, 1.5, 3.8, cx, 4.8, cz + D / 2 + 1.6, 8);
  addBox(b, C.gold, 0.35, 0.35, 0.35, cx, 8.55, cz + D / 2 + 1.6);
  addCross(b, C.goldLight, cx, 8.85, cz + D / 2 + 1.6, 0.9);
  // Apse on the east side.
  addCyl(b, C.white, 2.4, 2.6, 10.5, cx + W / 2 + 0.4, 0, cz, 18);
  addCyl(b, C.roofGreen, 0.3, 2.6, 1.6, cx + W / 2 + 0.4, 10.5, cz, 18);
}

export interface SquareExtraPlacement {
  name: string;
  cx: number; cz: number;          // kremlin build-local centre
  worldX: number; worldZ: number;  // OSM world centre
  dy: number;                      // vertical shift of the model (local metres)
  foundationBottom: number;        // local Y of the plinth bottom (relative to unshifted model)
  groundCentre: number; groundMin: number; groundMax: number;
}

/**
 * Terrain-fit plan for the three buildings (shared kGround datum: local y=0 is terrain at the
 * kremlin anchor; world = local + (50.750, 465.691)). Each building is lifted by its local
 * ground height minus a small 0.15 m embed, and its foundation plinth extends to 0.5 m below
 * the lowest ground under its footprint so it can neither float on the downhill side nor be
 * buried on the uphill side.
 */
export function kremlinSquareExtraPlacements(kg: (vx: number, vz: number) => number = makeGround()): SquareExtraPlacement[] {
  const defs: [string, number, number, number, number][] = [
    ['faceted-chamber', -90.65, 122.6, 27, 16],
    ['patriarchs-palace', -89.05, 51.6, 38, 16],
    ['saviour-on-bor', -119.25, 101.1, 8, 14],
  ];
  return defs.map(([name, cx, cz, hw, hd]) => {
    const r = groundRange(kg, cx, cz, hw, hd);
    const dy = kg(cx, cz) - 0.15;
    const foundationBottom = Math.min(-1.2, r.min - dy - 0.5);
    return { name, cx, cz, worldX: cx + K_SHIFT_X, worldZ: cz + K_SHIFT_Z, dy, foundationBottom, groundCentre: kg(cx, cz), groundMin: r.min, groundMax: r.max };
  });
}

/** Add Faceted Chamber, Patriarch's Palace and Saviour-on-Bor church to the kremlin Builder. */
export function buildKremlinSquareExtra(b: Builder): void {
  const [faceted, patriarch, terem] = kremlinSquareExtraPlacements();
  buildFacetedChamber(b, faceted.dy, faceted.foundationBottom);
  buildPatriarchsPalace(b, patriarch.dy, patriarch.foundationBottom);
  buildTeremChurch(b, terem.dy, terem.foundationBottom);
}
