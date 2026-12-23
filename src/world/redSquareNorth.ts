/* BIKE MOSCOW — north end of Red Square: Kazan Cathedral, Resurrection Gates, Iberian Chapel.
 *
 * Original procedural models built from measured OSM footprints (relation 7624254
 * Kazan Cathedral, 1932724 Resurrection Gates, 21104374 Iberian Chapel) and public
 * photographic references of the buildings. No external assets; deterministic.
 *
 * Local frame convention (matches createLandmark / landmarks.ts):
 *   metres, +Y up, +Z is the front facade, +X is the building's right-hand side.
 * Positions/headings are set in src/data/landmarks.ts; the module only builds geometry.
 *
 * Exports: buildKazanCathedral, buildResurrectionGates, buildIberianChapel (used by landmarks.ts).
 */

import * as THREE from 'three';
import {
  type Builder, type Rng,
  addBox, addCyl, addCone, addSphere, addCross, addStrut,
  addGableRoof, archGeo, addOnion,
} from './landmarks';

const TAU = Math.PI * 2;
const PI = Math.PI;
const SQRT2 = Math.SQRT2;

// ---------------------------------------------------------------- materials

type PaintOpts = { roughness?: number; metalness?: number; side?: THREE.Side; emissive?: number; emissiveIntensity?: number };
const rsnMaterials = new Map<string, THREE.MeshStandardMaterial>();
function mat(name: string, color: number, o: PaintOpts = {}): THREE.MeshStandardMaterial {
  const key = 'rsn_' + name;
  const hit = rsnMaterials.get(key);
  if (hit) return hit;
  const m = new THREE.MeshStandardMaterial({
    color, roughness: o.roughness ?? 0.88, metalness: o.metalness ?? 0,
    emissive: o.emissive ?? 0x000000, emissiveIntensity: o.emissiveIntensity ?? 0,
    side: o.side ?? THREE.FrontSide,
  });
  m.name = key;
  rsnMaterials.set(key, m);
  return m;
}

/** Palette sampled from photographs of the three buildings. */
const M = {
  terracotta: mat('terracotta', 0xc96f52, { roughness: 0.9 }),        // Kazan walls (salmon-pink plaster)
  terracottaDark: mat('terracottaDark', 0xa4573f, { roughness: 0.92 }),
  terracottaLight: mat('terracottaLight', 0xda8b6c, { roughness: 0.88 }),
  gateBrick: mat('gateBrick', 0x9f4236, { roughness: 0.9 }),         // Resurrection Gates red brick
  gateBrickDark: mat('gateBrickDark', 0x7c3028, { roughness: 0.92 }),
  white: mat('white', 0xf0e9dc, { roughness: 0.82 }),
  cream: mat('cream', 0xe2d5bd, { roughness: 0.85 }),
  stone: mat('stone', 0xc9c2b4, { roughness: 0.9 }),
  stoneDark: mat('stoneDark', 0xa7a093, { roughness: 0.92 }),
  greenRoof: mat('greenRoof', 0x3c6a55, { roughness: 0.78 }),
  greenRoofDark: mat('greenRoofDark', 0x2c5041, { roughness: 0.8 }),
  greenRoofLight: mat('greenRoofLight', 0x4f8168, { roughness: 0.76 }),
  gold: mat('gold', 0xd8a63c, { metalness: 0.62, roughness: 0.3 }),
  goldBright: mat('goldBright', 0xf1c65c, { metalness: 0.55, roughness: 0.25 }),
  goldDim: mat('goldDim', 0xa87c2c, { metalness: 0.55, roughness: 0.4 }),
  frameGreen: mat('frameGreen', 0x2d5a46, { roughness: 0.7 }),
  glass: mat('glass', 0x3a5450, { metalness: 0.3, roughness: 0.28 }),
  glassWarm: mat('glassWarm', 0x6e6342, { metalness: 0.25, roughness: 0.32 }),
  glassBlue: mat('glassBlue', 0x4a6a76, { metalness: 0.35, roughness: 0.25 }),
  iron: mat('iron', 0x272b2d, { metalness: 0.5, roughness: 0.55 }),
  door: mat('door', 0x3b2619, { roughness: 0.62 }),
  doorGreen: mat('doorGreen', 0x1e3f36, { roughness: 0.58 }),
  vault: mat('vault', 0x5f463a, { roughness: 0.96, side: THREE.BackSide }),
  vaultDark: mat('vaultDark', 0x2e2622, { roughness: 0.96 }),
  mint: mat('mint', 0x8fc4a6, { roughness: 0.82 }),                  // Iberian Chapel walls
  mintDark: mat('mintDark', 0x6fa88a, { roughness: 0.84 }),
  chapelBlue: mat('chapelBlue', 0x2e79ad, { roughness: 0.42, metalness: 0.15 }),
  starGold: mat('starGold', 0xf0c24d, { metalness: 0.6, roughness: 0.28, emissive: 0x3a2a06, emissiveIntensity: 0.25 }),
  iconGold: mat('iconGold', 0x9a7428, { metalness: 0.5, roughness: 0.4 }),
  iconDark: mat('iconDark', 0x3c2a1c, { roughness: 0.7 }),
};

// ---------------------------------------------------------------- local geometry helpers

/** Extruded arch ring (white stone surround / frame) with an open bottom so the passage stays clear. */
function archRingGeo(openW: number, openH: number, ring: number, depth: number, curve = 6): THREE.ExtrudeGeometry {
  const rI = openW / 2;
  const rO = rI + ring;
  const spring = openH - rI;
  const sh = new THREE.Shape();
  sh.moveTo(-rO, 0);
  sh.lineTo(-rO, spring);
  sh.absarc(0, spring, rO, PI, 0, true);
  sh.lineTo(rO, 0);
  sh.lineTo(rI, 0);
  sh.lineTo(rI, spring);
  sh.absarc(0, spring, rI, 0, PI, false);
  sh.lineTo(-rI, 0);
  sh.closePath();
  return new THREE.ExtrudeGeometry(sh, { depth, bevelEnabled: false, curveSegments: curve });
}

/** Ring in front of a wall face (z = wall face, yaw = face normal yaw), centered on the extrusion depth. */
function addArchRing(b: Builder, material: THREE.Material, openW: number, openH: number, ring: number, x: number, y0: number, z: number, yaw = 0, depth = 0.3, curve = 6): void {
  const g = archRingGeo(openW, openH, ring, depth, curve);
  g.translate(0, 0, -depth / 2);
  if (yaw !== 0) g.rotateY(yaw);
  g.translate(x, y0, z);
  b.add(g, material);
}

/** Filled arch panel (glass / door / icon) mounted on a wall face. */
function addArchPanel(b: Builder, material: THREE.Material, w: number, h: number, depth: number, x: number, y0: number, z: number, yaw = 0, curve = 6): void {
  const g = archGeo(w, h, depth, curve);
  if (yaw !== 0) g.rotateY(yaw);
  g.translate(x, y0, z);
  b.add(g, material);
}

/** Big Kazan-style arched window: white stone ring, green frame, glazed pane, green mullions. */
function addKazanWindow(b: Builder, x: number, y0: number, z: number, yaw: number, w: number, h: number): void {
  const nx = Math.sin(yaw), nz = Math.cos(yaw);
  const tx = Math.cos(yaw), tz = -Math.sin(yaw);
  // glazing
  addArchPanel(b, M.glassWarm, w, h, 0.10, x + nx * 0.04, y0, z + nz * 0.04, yaw);
  // green frame ring
  addArchRing(b, M.frameGreen, w + 0.26, h + 0.13, 0.17, x + nx * 0.12, y0, z + nz * 0.12, yaw, 0.16);
  // broad white stone surround (photo: thick pale arch frames are the dominant facade motif)
  addArchRing(b, M.white, w + 0.86, h + 0.43, 0.44, x + nx * 0.1, y0, z + nz * 0.1, yaw, 0.26);
  // white sill band + white kokoshnik hood over the arch (white shell, salmon infill)
  addBox(b, M.white, w + 1.62, 0.26, 0.42, x + nx * 0.14, y0 - 0.36, z + nz * 0.14, yaw);
  addArchPanel(b, M.white, w + 1.28, (w + 1.28) / 2, 0.18, x + nx * 0.05, y0 + h + 0.14, z + nz * 0.05, yaw);
  addArchPanel(b, M.terracottaLight, w + 0.7, (w + 0.7) / 2, 0.1, x + nx * 0.15, y0 + h + 0.2, z + nz * 0.15, yaw);
  // green lattice: three vertical + two horizontal bars
  for (const off of [-w * 0.26, 0, w * 0.26]) {
    addBox(b, M.frameGreen, 0.11, h - 0.22, 0.1, x + nx * 0.17 + tx * off, y0 + 0.06, z + nz * 0.17 + tz * off, yaw);
  }
  for (const fy of [0.34, 0.62]) {
    const bh = Math.min(h - 0.3, (h - w * 0.42) * fy + 0.2);
    addBox(b, M.frameGreen, w - 0.2, 0.1, 0.1, x + nx * 0.175, y0 + bh, z + nz * 0.175, yaw);
  }
}

/** Small white-framed rectangular window with dark glazing. */
function addSmallWindow(b: Builder, x: number, y0: number, z: number, yaw: number, w: number, h: number, frame: THREE.Material = M.white, pane: THREE.Material = M.glass): void {
  const nx = Math.sin(yaw), nz = Math.cos(yaw);
  addBox(b, frame, w + 0.42, h + 0.36, 0.18, x, y0 - 0.18, z, yaw);
  addBox(b, pane, w, h, 0.14, x + nx * 0.1, y0, z + nz * 0.1, yaw);
  // cross mullion
  addBox(b, frame, 0.07, h, 0.08, x + nx * 0.17, y0, z + nz * 0.17, yaw);
  addBox(b, frame, w, 0.07, 0.08, x + nx * 0.17, y0 + h * 0.55, z + nz * 0.17, yaw);
}

/** Flat round white stone rosette mounted on a wall face. */
function addRosette(b: Builder, x: number, y: number, z: number, yaw: number, r = 0.34): void {
  const g = new THREE.CylinderGeometry(r, r, 0.12, 14);
  g.rotateX(PI / 2);
  g.rotateY(yaw);
  g.translate(x + Math.sin(yaw) * 0.08, y, z + Math.cos(yaw) * 0.08);
  b.add(g, M.white);
  const g2 = new THREE.CylinderGeometry(r * 0.45, r * 0.45, 0.16, 10);
  g2.rotateX(PI / 2);
  g2.rotateY(yaw);
  g2.translate(x + Math.sin(yaw) * 0.11, y, z + Math.cos(yaw) * 0.11);
  b.add(g2, M.stone);
}

/** Kokoshnik gable: white outer semicircle + coloured inner semicircle, mounted on a wall top. */
function addKokoshnik(b: Builder, x: number, y0: number, z: number, yaw: number, w: number, inner: THREE.Material = M.terracotta): void {
  const nx = Math.sin(yaw), nz = Math.cos(yaw);
  addArchPanel(b, M.white, w + 0.38, (w + 0.38) / 2, 0.36, x, y0, z, yaw);
  addArchPanel(b, inner, w, w / 2, 0.28, x + nx * 0.1, y0, z + nz * 0.1, yaw);
  // small white boss in the centre of the gable
  addSphere(b, M.white, w * 0.085, x + nx * 0.42, y0 + w * 0.26, z + nz * 0.42, 8, 5);
}

/** Four-sided frustum (hipped roof / tier) aligned to the X/Z axes. */
function addFrustum4(b: Builder, material: THREE.Material, botHalf: number, topHalf: number, h: number, x: number, y0: number, z: number): void {
  const g = new THREE.CylinderGeometry(topHalf * SQRT2, botHalf * SQRT2, h, 4, 1);
  g.rotateY(PI / 4);
  g.translate(x, y0 + h / 2, z);
  b.add(g, material);
}

/** Octagonal tent roof with shingle colour, small gold ribs and a finial. */
function addTent(b: Builder, rBot: number, rTop: number, h: number, x: number, y0: number, z: number, material: THREE.Material = M.greenRoof, seg = 8): void {
  addCyl(b, material, rTop, rBot, h, x, y0, z, seg);
  // hip ribs
  for (let k = 0; k < seg; k++) {
    const a = (k * TAU) / seg;
    const bx = x + Math.sin(a) * (rBot + 0.02), bz = z + Math.cos(a) * (rBot + 0.02);
    const txp = x + Math.sin(a) * (rTop * 0.9 + 0.05), tzp = z + Math.cos(a) * (rTop * 0.9 + 0.05);
    addStrut(b, M.goldDim, Math.max(0.045, rBot * 0.022), bx, y0, bz, txp, y0 + h, tzp, 4);
  }
  // eaves band
  addCyl(b, M.white, rBot + 0.16, rBot + 0.22, Math.max(0.16, h * 0.045), x, y0 - 0.02, z, seg);
}

/** Barrel vault ceiling of a passage whose axis runs along Z. */
function addBarrelVault(b: Builder, r: number, len: number, x: number, ySpring: number, z: number, material: THREE.Material = M.vault): void {
  const g = new THREE.CylinderGeometry(r, r, len, 14, 1, true, -PI / 2, PI);
  g.rotateX(-PI / 2);
  g.translate(x, ySpring, z);
  b.add(g, material);
}

/** Wall-with-arch-opening panel (real opening through the thickness). */
function addArchWallPanel(b: Builder, material: THREE.Material, width: number, height: number, openW: number, openH: number, thickness: number, x: number, y0: number, z: number, yaw = 0, curve = 8): void {
  const r = openW / 2;
  const spring = openH - r;
  const sh = new THREE.Shape();
  sh.moveTo(-width / 2, 0);
  sh.lineTo(-width / 2, height);
  sh.lineTo(width / 2, height);
  sh.lineTo(width / 2, 0);
  sh.lineTo(r, 0);
  sh.lineTo(r, spring);
  sh.absarc(0, spring, r, 0, PI, false);
  sh.lineTo(-r, 0);
  sh.closePath();
  const g = new THREE.ExtrudeGeometry(sh, { depth: thickness, bevelEnabled: false, curveSegments: curve });
  g.translate(0, 0, -thickness / 2);
  if (yaw !== 0) g.rotateY(yaw);
  g.translate(x, y0, z);
  b.add(g, material);
}

/** Simple double-headed eagle crest in gold (extruded silhouette, readable from all sides). */
function addEagle(b: Builder, x: number, y0: number, z: number, s = 1): void {
  const gold = M.goldBright;
  const sh = new THREE.Shape();
  // right wing (mirrored for the left via negative X scale clone)
  const wing: [number, number][] = [
    [0.1, 0.34], [0.52, 0.62], [0.98, 0.86], [0.9, 0.6], [1.06, 0.54], [0.84, 0.38],
    [0.98, 0.26], [0.66, 0.16], [0.74, 0.0], [0.42, -0.04], [0.16, -0.16],
  ];
  sh.moveTo(wing[0][0], wing[0][1]);
  for (let i = 1; i < wing.length; i++) sh.lineTo(wing[i][0], wing[i][1]);
  sh.closePath();
  const g = new THREE.ExtrudeGeometry(sh, { depth: 0.1, bevelEnabled: false });
  g.translate(0, 0, -0.05);
  const g1 = g.clone();
  const g2 = g.clone(); g2.scale(-1, 1, 1);
  const rot = g.clone(); rot.rotateY(PI / 2);
  const rot2 = g2.clone(); rot2.rotateY(PI / 2);
  for (const geo of [g1, g2, rot, rot2]) {
    geo.scale(s, s, s);
    geo.translate(x, y0, z);
    b.add(geo, gold);
  }
  // body, tails, necks/heads, crown and base orb
  addSphere(b, gold, 0.3 * s, x, y0 + 0.42 * s, z, 8, 6);
  addCone(b, gold, 0.22 * s, 0.42 * s, x, y0 - 0.08 * s, z, 6);
  for (const sx of [-1, 1]) {
    const hx = x + sx * 0.24 * s, hy = y0 + 0.78 * s;
    addSphere(b, gold, 0.13 * s, hx, hy, z, 8, 6);
    const beak = new THREE.ConeGeometry(0.06 * s, 0.2 * s, 6);
    beak.rotateZ(-sx * PI / 2);
    beak.translate(hx + sx * 0.18 * s, hy + 0.02 * s, z);
    b.add(beak, gold);
  }
  addCone(b, gold, 0.14 * s, 0.26 * s, x, y0 + 0.9 * s, z, 6);
  addSphere(b, gold, 0.2 * s, x, y0 - 0.28 * s, z, 8, 6);
}

/** Wrought-iron gate leaf folded open against the inside of a gate passage. */
function addOpenGateLeaf(b: Builder, x: number, z: number, side: 1 | -1, len = 2.6): void {
  // leaf lies along Z at the passage jamb, offset slightly toward the passage centre
  const zc = z + side * len / 2;
  const w = 0.12;
  addBox(b, M.iron, 0.14, 5.4, w, x, 0.15, z + side * 0.1);              // hinge stile
  addBox(b, M.iron, 0.14, 5.4, w, x, 0.15, z + side * (len - 0.1));      // outer stile
  addBox(b, M.iron, 0.13, w, len, x, 5.5, zc);                            // top rail
  addBox(b, M.iron, 0.13, w, len, x, 2.8, zc);                            // mid rail
  addBox(b, M.iron, 0.13, w, len, x, 0.15, zc);                           // bottom rail
  for (let i = 1; i <= 6; i++) {
    const zz = z + side * (0.1 + (len - 0.2) * (i / 7));
    addBox(b, M.iron, 0.1, 5.4, 0.09, x, 0.15, zz);
  }
  // spear points
  for (let i = 1; i <= 6; i++) {
    const zz = z + side * (0.1 + (len - 0.2) * (i / 7));
    addCone(b, M.iron, 0.09, 0.3, x, 5.55, zz, 5);
  }
}

// ================================================================ Kazan Cathedral

/**
 * Kazan Cathedral (Cathedral of Our Lady of Kazan) on the corner of Red Square and Nikolskaya.
 * Built in the measured OSM footprint: 25.5 m wide (X) x 22 m deep (Z), bell tower on the
 * front-left corner, apse to the rear, golden onion dome over a tall drum, green roofs,
 * terracotta walls with white stone trim and green-framed arched windows.
 */
export function buildKazanCathedral(b: Builder, _rng: Rng): void {
  const HW = 11.5;            // body half width (23 m)
  const HD = 10.5;            // body half depth (21 m)
  const WALL_TOP = 8.3;

  // -- plinth and main body -------------------------------------------------
  addBox(b, M.stoneDark, 2 * HW + 0.5, 1.25, 2 * HD + 0.5, 0, -1.2, 0);
  addBox(b, M.white, 2 * HW + 0.7, 1.15, 2 * HD + 0.7, 0, 0, 0);
  addBox(b, M.stone, 2 * HW + 0.95, 0.28, 2 * HD + 0.95, 0, 0, 0);
  addBox(b, M.terracotta, 2 * HW, WALL_TOP - 1.0, 2 * HD, 0, 1.0, 0);
  addBox(b, M.terracotta, 2 * HW + 0.12, 0.5, 2 * HD + 0.12, 0, 0.95, 0);
  // white string courses
  addBox(b, M.white, 2 * HW + 0.36, 0.42, 2 * HD + 0.36, 0, WALL_TOP - 0.45, 0);
  // (the old mid-height white band crossed the window glazing; the per-window sills replace it)
  // corner white pilasters
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) {
    addBox(b, M.white, 0.85, WALL_TOP - 1.1, 0.85, sx * (HW - 0.2), 1.1, sz * (HD - 0.2));
  }
  // white pilasters on the front facade (between the bays)
  for (const px of [-6.7, -1.95, 2.65, 6.65, 10.55]) {
    addBox(b, M.white, 0.72, WALL_TOP - 1.15, 0.26, px, 1.1, HD + 0.12);
  }
  // and on the right/left/back sides
  for (const sz of [-6.4, -1.4, 3.6, 8.2]) {
    addBox(b, M.white, 0.26, WALL_TOP - 1.15, 0.72, HW + 0.12, 1.1, sz);
    if (sz < 3.5) addBox(b, M.white, 0.26, WALL_TOP - 1.15, 0.72, -(HW + 0.12), 1.1, sz);
  }
  for (const px of [-6.4, -1.4, 3.6]) {
    addBox(b, M.white, 0.72, WALL_TOP - 1.15, 0.26, px, 1.1, -(HD + 0.12));
  }

  // -- front facade (faces +Z) ---------------------------------------------
  const zF = HD;
  // main portal, slightly left of centre (immediately right of the bell tower)
  const DOOR_X = -4.0;
  addArchPanel(b, M.doorGreen, 2.3, 4.7, 0.12, DOOR_X, 1.15, zF + 0.05, 0);
  addArchPanel(b, M.iconDark, 0.82, 1.15, 0.08, DOOR_X, 3.65, zF + 0.2, 0); // icon over the door
  addArchRing(b, M.goldDim, 0.82, 1.15, 0.11, DOOR_X, 3.65, zF + 0.23, 0, 0.16);
  addArchRing(b, M.frameGreen, 2.55, 4.95, 0.2, DOOR_X, 1.15, zF + 0.14, 0, 0.2);
  addArchRing(b, M.white, 3.3, 5.55, 0.34, DOOR_X, 1.05, zF + 0.1, 0, 0.32);
  // portal columns
  for (const sx of [-1.62, 1.62]) {
    addCyl(b, M.white, 0.2, 0.24, 4.3, DOOR_X + sx, 1.15, zF + 0.5, 10);
    addBox(b, M.white, 0.62, 0.3, 0.5, DOOR_X + sx, 5.35, zF + 0.45);
    addBox(b, M.white, 0.72, 0.34, 0.58, DOOR_X + sx, 0.9, zF + 0.45);
  }
  // green porch gable over the door
  addBox(b, M.white, 4.4, 0.34, 1.3, DOOR_X, 5.7, zF + 0.55);
  addGableRoof(b, M.greenRoof, 3.9, 1.5, 1.35, DOOR_X, 6.05, zF + 0.55, 0);
  // small gold onion over the porch gable
  addCyl(b, M.goldDim, 0.17, 0.23, 0.42, DOOR_X, 7.42, zF + 0.55, 8);
  addOnion(b, M.gold, 0.52, 0.95, DOOR_X, 7.8, zF + 0.55, 16);
  addSphere(b, M.goldBright, 0.13, DOOR_X, 8.79, zF + 0.55, 8, 5);
  addCross(b, M.goldBright, DOOR_X, 8.85, zF + 0.55, 0.8);

  // three large arched windows right of the portal
  for (const wx of [0.7, 4.7, 8.65]) addKazanWindow(b, wx, 1.75, zF + 0.02, 0, 2.5, 4.35);
  // flat white stone rosettes between the windows
  for (const wx of [2.65, 6.65]) addRosette(b, wx, 7.35, zF, 0, 0.36);

  // right (SE) side facade: three large windows
  for (const wz of [-6.2, -1.3, 3.6]) addKazanWindow(b, HW, 1.75, wz, PI / 2, 2.45, 4.3);
  // left (NW) side facade: windows on the rear part (front part hidden by the bell tower)
  for (const wz of [-6.6, -1.8]) addKazanWindow(b, -HW, 1.75, wz, -PI / 2, 2.45, 4.3);
  // back facade: windows + apse arches
  for (const wx of [-5.6, 5.5]) addKazanWindow(b, wx, 2.4, -HD - 0.02, PI, 2.2, 3.6);

  // -- rear apses (two rounded volumes on the NE back wall) ------------------
  const apse1 = new THREE.CylinderGeometry(3.1, 3.1, 7.4, 16, 1, false, PI, PI); // half cylinder bulging -Z
  apse1.rotateY(-PI / 2);
  apse1.translate(1.2, 4.8, -HD);
  b.add(apse1, M.terracotta);
  const apse1Roof = new THREE.CylinderGeometry(3.35, 3.35, 0.5, 16, 1, false, PI, PI);
  apse1Roof.rotateY(-PI / 2);
  apse1Roof.translate(1.2, 8.6, -HD);
  b.add(apse1Roof, M.white);
  const apse2 = new THREE.CylinderGeometry(2.4, 2.4, 6.4, 14, 1, false, PI, PI);
  apse2.rotateY(-PI / 2);
  apse2.translate(-7.2, 4.2, -HD);
  b.add(apse2, M.terracotta);
  const apse2Roof = new THREE.CylinderGeometry(2.62, 2.62, 0.45, 14, 1, false, PI, PI);
  apse2Roof.rotateY(-PI / 2);
  apse2Roof.translate(-7.2, 7.45, -HD);
  b.add(apse2Roof, M.white);
  // narrow arched windows on the apses (facing -Z, angled)
  for (const a of [-0.4, 0, 0.4]) {
    const ax = 1.2 + Math.sin(a) * 3.05;
    const az = -HD - Math.cos(a) * 3.05;
    addKazanWindow(b, ax, 2.0, az, PI - a, 0.8, 2.8);
  }

  // -- kokoshnik gables and hipped roof behind them -------------------------
  addFrustum4(b, M.greenRoof, 11.2, 4.4, 4.7, 0, 8.0, 0);
  // front tier 1 + tier 2
  for (const kx of [-8.0, -2.7, 2.6, 7.9]) addKokoshnik(b, kx, 8.5, zF + 0.28, 0, 3.9);
  for (const kx of [-5.4, 0, 5.4]) addKokoshnik(b, kx, 10.3, zF + 0.02, 0, 3.2, M.greenRoofLight);
  for (const kx of [-2.7, 2.7]) addKokoshnik(b, kx, 11.75, zF - 0.5, 0, 2.1, M.white);
  // right side
  for (const kz of [-7.4, -2.5, 2.5, 7.4]) addKokoshnik(b, HW + 0.28, 8.5, kz, PI / 2, 3.9);
  for (const kz of [-5.0, 0, 5.0]) addKokoshnik(b, HW + 0.02, 10.3, kz, PI / 2, 3.1, M.greenRoofLight);
  for (const kz of [-2.5, 2.5]) addKokoshnik(b, HW - 0.5, 11.75, kz, PI / 2, 2.0, M.white);
  // left side (rear part)
  for (const kz of [-7.4, -2.5]) addKokoshnik(b, -(HW + 0.28), 8.5, kz, -PI / 2, 3.9);
  for (const kz of [-5.0]) addKokoshnik(b, -(HW + 0.02), 10.3, kz, -PI / 2, 3.1, M.greenRoofLight);
  // back side
  for (const kx of [-8.0, -2.7, 2.6, 7.9]) addKokoshnik(b, kx, 8.5, -(HD + 0.28), PI, 3.9);
  for (const kx of [-5.4, 0, 5.4]) addKokoshnik(b, kx, 10.3, -(HD + 0.02), PI, 3.1, M.greenRoofLight);
  // Crown of small white/green kokoshniks around the drum base.
  for (let k = 0; k < 8; k++) {
    const a = (k * TAU) / 8;
    addKokoshnik(b, Math.sin(a) * 4.55, 11.5, Math.cos(a) * 4.55, a, 2.0, M.greenRoofLight);
  }

  // -- drum and golden dome -------------------------------------------------
  const DRUM_Y = 12.4, DRUM_H = 5.4, DRUM_R = 4.05;
  addCyl(b, M.white, DRUM_R + 0.35, DRUM_R + 0.5, 0.55, 0, DRUM_Y - 0.55, 0, 24);
  addCyl(b, M.cream, DRUM_R, DRUM_R, DRUM_H, 0, DRUM_Y, 0, 24);
  addCyl(b, M.white, DRUM_R + 0.32, DRUM_R + 0.32, 0.5, 0, DRUM_Y + DRUM_H - 0.25, 0, 24);
  // eight tall narrow arched windows round the drum
  for (let k = 0; k < 8; k++) {
    const a = (k * TAU) / 8;
    const wx = Math.sin(a) * (DRUM_R - 0.02), wz = Math.cos(a) * (DRUM_R - 0.02);
    addArchPanel(b, M.glassBlue, 0.78, 2.5, 0.12, wx, DRUM_Y + 1.2, wz, a);
    addArchRing(b, M.white, 0.86, 2.72, 0.18, wx, DRUM_Y + 1.14, wz, a, 0.18);
    // white pilaster strips between the windows
    const pa = a + TAU / 16;
    addBox(b, M.white, 0.26, DRUM_H - 0.7, 0.22, Math.sin(pa) * (DRUM_R + 0.04), DRUM_Y + 0.35, Math.cos(pa) * (DRUM_R + 0.04), pa);
  }
  // golden onion dome
  const DOME_Y = DRUM_Y + DRUM_H;
  addCyl(b, M.goldDim, 4.35, 4.7, 0.5, 0, DOME_Y - 0.1, 0, 20);
  addOnion(b, M.gold, 4.75, 7.1, 0, DOME_Y + 0.3, 0, 24);
  addSphere(b, M.goldBright, 0.5, 0, DOME_Y + 7.55, 0, 10, 6);
  addCross(b, M.goldBright, 0, DOME_Y + 7.72, 0, 3.5);

  // -- small side-chapel domes (green) at the rear corners -------------------
  for (const [dx, dz, r, dr] of [[7.6, -7.4, 1.7, 1.25], [-7.4, -7.6, 1.5, 1.1]] as [number, number, number, number][]) {
    addCyl(b, M.white, dr, dr, 2.5, dx, 10.6, dz, 8);
    addCyl(b, M.white, dr + 0.2, dr + 0.24, 0.3, dx, 12.9, dz, 8);
    addOnion(b, M.greenRoofLight, r, r * 1.55, dx, 13.15, dz, 16);
    addSphere(b, M.goldBright, 0.16, dx, 13.15 + r * 1.55 + 0.05, dz, 8, 5);
    addCross(b, M.goldBright, dx, 13.2 + r * 1.55, dz, 1.5);
  }

  // -- bell tower on the front-left (NW) corner ------------------------------
  const BX = -10.45, BZ = 7.35;      // tower axis
  const BW = 5.9, BD = 6.2;
  addBox(b, M.white, BW + 0.45, 1.1, BD + 0.45, BX, 0, BZ);
  addBox(b, M.stone, BW + 0.65, 0.26, BD + 0.65, BX, 0, BZ);
  addBox(b, M.terracotta, BW, 8.3, BD, BX, 1.0, BZ);
  // white corner pilasters + bands
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) {
    addBox(b, M.white, 0.72, 8.0, 0.72, BX + sx * (BW / 2 - 0.15), 1.0, BZ + sz * (BD / 2 - 0.15));
  }
  addBox(b, M.white, BW + 0.32, 0.42, BD + 0.32, BX, 4.9, BZ);
  addBox(b, M.white, BW + 0.38, 0.48, BD + 0.38, BX, 8.85, BZ);
  // tower door (front) + narrow arched windows
  addArchPanel(b, M.doorGreen, 1.9, 3.6, 0.12, BX, 1.1, BZ + BD / 2 + 0.05, 0);
  addArchRing(b, M.frameGreen, 2.14, 3.84, 0.16, BX, 1.1, BZ + BD / 2 + 0.13, 0, 0.16);
  addArchRing(b, M.white, 2.7, 4.35, 0.28, BX, 1.0, BZ + BD / 2 + 0.1, 0, 0.26);
  addGableRoof(b, M.greenRoof, 3.1, 1.0, 0.95, BX, 5.55, BZ + BD / 2 + 0.36, 0);
  addKazanWindow(b, BX, 5.65, BZ + BD / 2 + 0.02, 0, 1.25, 2.55);
  addKazanWindow(b, BX - BW / 2, 5.65, BZ, -PI / 2, 1.25, 2.55);
  addKazanWindow(b, BX + BW / 2, 5.65, BZ, PI / 2, 1.25, 2.55);
  // belfry tier (open arches)
  addBox(b, M.terracotta, 4.7, 4.1, 4.7, BX, 9.3, BZ);
  addBox(b, M.white, 5.05, 0.42, 5.05, BX, 9.25, BZ);
  addBox(b, M.white, 5.15, 0.46, 5.15, BX, 13.2, BZ);
  for (let k = 0; k < 4; k++) {
    const a = (k * PI) / 2;
    const nx = Math.sin(a), nz = Math.cos(a);
    const off = 2.36;
    addArchPanel(b, M.vaultDark, 1.35, 2.5, 0.1, BX + nx * off, 10.3, BZ + nz * off, a);
    addArchRing(b, M.white, 1.62, 2.78, 0.24, BX + nx * (off + 0.02), 10.28, BZ + nz * (off + 0.02), a, 0.24);
    addBox(b, M.white, 0.42, 3.7, 0.42, BX + Math.sin(a + PI / 4) * 3.1, 9.6, BZ + Math.cos(a + PI / 4) * 3.1, a + PI / 4);
  }
  // slender octagonal tent + gold cupola
  addTent(b, 2.85, 0.52, 7.7, BX, 13.66, BZ, M.greenRoof, 8);
  addCyl(b, M.white, 0.6, 0.7, 0.5, BX, 21.35, BZ, 8);
  addOnion(b, M.gold, 1.05, 1.9, BX, 21.85, BZ, 16);
  addSphere(b, M.goldBright, 0.17, BX, 23.85, BZ, 8, 5);
  addCross(b, M.goldBright, BX, 23.92, BZ, 2.3);

  // -- wide stone steps in front of the portal -------------------------------
  for (let i = 0; i < 4; i++) {
    const w = 10.6 - i * 0.5, z = HD + 0.62 + i * 0.72, h = 0.62 - i * 0.15;
    addBox(b, M.stone, w, h, 0.78, -3.4, 0, z);
    addBox(b, M.white, w + 0.1, 0.07, 0.8, -3.4, h - 0.07, z);
  }
  // low stone balustrade blocks at the step ends
  for (const sx of [-1, 1]) {
    addBox(b, M.white, 0.5, 0.85, 2.9, -3.4 + sx * 5.35, 0, HD + 1.7);
    addSphere(b, M.stone, 0.22, -3.4 + sx * 5.35, 1.05, HD + 3.15, 8, 5);
  }
}

// ================================================================ Resurrection Gates

/**
 * Resurrection (Iberian) Gates — the two-arched red-brick gatehouse of the Kitay-gorod wall
 * between Red Square and Manezhnaya Square, with twin octagonal tent towers.
 * Footprint: 34 m along X (incl. the low side wings), 12 m deep along Z; twin arches are
 * real passable openings through the full depth, central pier carries the gate icons.
 */
export function buildResurrectionGates(b: Builder, _rng: Rng): void {
  const HW = 12;         // main block half width (24 m)
  const HD = 6;          // half depth
  const H = 11.2;        // wall height
  const ARCH_W = 4.7, ARCH_H = 7.5;
  const ARCH_X = 5.55;   // arch bay centres (-5.55, +5.55)
  const BAY_W = 6.3;     // arch bay width between piers
  const PIER_C = 2.4;    // central pier half width (4.8 m)

  // -- piers (full depth) ---------------------------------------------------
  // left / right outer piers
  for (const sx of [-1, 1]) {
    addBox(b, M.gateBrick, HW - (ARCH_X + BAY_W / 2), H, 2 * HD, sx * (HW + ARCH_X + BAY_W / 2) / 2, 0, 0);
  }
  // central pier
  addBox(b, M.gateBrick, 2 * PIER_C, H, 2 * HD, 0, 0, 0);

  // -- arch bays with real openings -----------------------------------------
  for (const sx of [-1, 1]) {
    const cx = sx * ARCH_X;
    // front & back wall panels with arch opening (1.1 m thick each)
    addArchWallPanel(b, M.gateBrick, BAY_W, H, ARCH_W, ARCH_H, 1.1, cx, 0, HD - 0.55);
    addArchWallPanel(b, M.gateBrick, BAY_W, H, ARCH_W, ARCH_H, 1.1, cx, 0, -(HD - 0.55));
    // white stone arch surround on both faces
    for (const sz of [1, -1]) {
      addArchRing(b, M.white, ARCH_W, ARCH_H, 0.42, cx, 0, sz * (HD + 0.06), sz > 0 ? 0 : PI, 0.34, 8);
      // white impost blocks at the springing
      for (const s2 of [-1, 1]) {
        addBox(b, M.white, 0.68, 0.36, 0.42, cx + s2 * (ARCH_W / 2 + 0.2), ARCH_H - ARCH_W / 2 - 0.18, sz * (HD + 0.12));
      }
      // keystone
      addBox(b, M.white, 0.62, 0.55, 0.4, cx, ARCH_H - 0.08, sz * (HD + 0.12));
    }
    // barrel vault ceiling of the passage (springline at ARCH_H - ARCH_W/2)
    addBarrelVault(b, ARCH_W / 2, 2 * HD - 2.2, cx, ARCH_H - ARCH_W / 2, 0);
    // vault end trim (white arch soffit band just inside the faces)
    addBarrelVault(b, ARCH_W / 2 + 0.02, 0.35, cx, ARCH_H - ARCH_W / 2, HD - 1.32, M.white);
    addBarrelVault(b, ARCH_W / 2 + 0.02, 0.35, cx, ARCH_H - ARCH_W / 2, -(HD - 1.32), M.white);
    // iron gate leaves folded open against the inner jambs
    addOpenGateLeaf(b, cx - (ARCH_W / 2 - 0.18), 0.2, 1, 2.7);
    addOpenGateLeaf(b, cx + (ARCH_W / 2 - 0.18), 0.2, -1, 2.7);
  }

  // -- low side wings (connect to the neighbouring buildings) ----------------
  for (const sx of [-1, 1]) {
    const x0 = sx * HW, x1 = sx * 17;
    const cx = (x0 + x1) / 2, w = Math.abs(x1 - x0);
    addBox(b, M.gateBrick, w, 7.6, 8.4, cx, 0, 1.0);
    addBox(b, M.white, w + 0.2, 0.9, 8.6, cx, 0, 1.0);
    addBox(b, M.white, w + 0.3, 0.42, 8.7, cx, 7.25, 1.0);
    addBox(b, M.white, w + 0.5, 0.3, 8.9, cx, 7.62, 1.0);
    addSmallWindow(b, cx, 3.4, 5.22, 0, 0.95, 1.5);
    addSmallWindow(b, cx, 3.4, -3.22, PI, 0.95, 1.5);
    // White hood + sill over the wing window (both faces), and a blind arcature frieze.
    addKokoshnik(b, cx, 5.3, 5.24, 0, 1.45);
    addKokoshnik(b, cx, 5.3, -3.24, PI, 1.45);
    addBox(b, M.white, 1.5, 0.22, 0.3, cx, 3.05, 5.25);
    addBox(b, M.white, 1.5, 0.22, 0.3, cx, 3.05, -3.25);
    for (let k = 0; k < 4; k++) {
      addArchPanel(b, M.white, 0.62, 0.6, 0.12, cx - 1.62 + k * 1.08, 1.9, 5.22, 0);
      addArchPanel(b, M.white, 0.62, 0.6, 0.12, cx - 1.62 + k * 1.08, 1.9, -3.22, PI);
    }
    // white corner pilaster at the outer end
    addBox(b, M.white, 0.6, 7.0, 0.28, sx * 16.8, 0.9, 5.15);
    // flat dark cap
    addBox(b, M.stoneDark, w + 0.4, 0.12, 8.8, cx, 7.9, 1.0);
  }

  // -- white plinth, string courses, pilasters on main block ----------------
  for (const sz of [1, -1]) {
    const zf = sz * (HD + 0.06);
    const yaw = sz > 0 ? 0 : PI;
    // plinth (only on piers, never across the arches)
    addBox(b, M.white, 2 * (HW - (ARCH_X + BAY_W / 2)), 0.95, 0.3, sz * 0 + (ARCH_X + BAY_W / 2 + HW) / 2, 0, zf);
    addBox(b, M.white, 2 * (HW - (ARCH_X + BAY_W / 2)), 0.95, 0.3, -(ARCH_X + BAY_W / 2 + HW) / 2, 0, zf);
    addBox(b, M.white, 2 * PIER_C, 0.95, 0.3, 0, 0, zf);
    // cornice + frieze
    addBox(b, M.white, 2 * HW + 0.5, 0.42, 0.55, 0, H - 0.4, zf);
    addBox(b, M.white, 2 * HW + 0.8, 0.34, 0.8, 0, H + 0.02, zf);
    addBox(b, M.white, 2 * HW + 0.1, 0.22, 0.3, 0, 6.65, zf);
    // white pilasters
    for (const px of [-(HW - 0.3), -(ARCH_X + BAY_W / 2 + 0.15), -(PIER_C + 0.2), PIER_C + 0.2, ARCH_X + BAY_W / 2 + 0.15, HW - 0.3]) {
      addBox(b, M.white, 0.58, H - 1.7, 0.24, px, 0.95, zf);
    }
    // row of small white-framed windows above the arches
    for (let k = 0; k < 8; k++) {
      const wx = -10.25 + k * 2.93;
      addSmallWindow(b, wx, 8.55, zf, yaw, 0.95, 1.45);
    }
    // white arcature frieze (поребрик) beneath the window row
    for (let k = 0; k < 25; k++) {
      addArchPanel(b, M.white, 0.62, 0.62, 0.14, -11.4 + k * 0.95, 6.95, zf + sz * 0.08, yaw);
    }
    // dentil course below the cornice
    for (let k = 0; k < 31; k++) {
      addBox(b, M.white, 0.3, 0.3, 0.24, -11.55 + k * 0.77, 10.28, zf + sz * 0.13);
    }
    // icons over the central pier and side piers
    addArchPanel(b, M.iconDark, 1.15, 1.85, 0.1, 0, 4.35, zf + sz * 0.1, yaw);
    addArchRing(b, M.goldDim, 1.15, 1.85, 0.14, 0, 4.35, zf + sz * 0.14, yaw, 0.18);
    for (const px of [-10.6, 10.6]) {
      addArchPanel(b, M.iconDark, 0.95, 1.55, 0.1, px, 5.45, zf + sz * 0.1, yaw);
      addArchRing(b, M.goldDim, 0.95, 1.55, 0.12, px, 5.45, zf + sz * 0.14, yaw, 0.18);
    }
  }

  // -- attic between the towers ---------------------------------------------
  addBox(b, M.gateBrick, 14.6, 1.15, 8.0, 0, H + 0.36, 0);
  addBox(b, M.white, 14.9, 0.3, 8.3, 0, H + 1.45, 0);
  addBox(b, M.white, 14.2, 0.3, 7.7, 0, H + 0.36, 0);
  // small central decorative gable on the front of the attic
  addArchPanel(b, M.white, 3.2, 1.75, 0.26, 0, H + 0.4, HD - 0.05, 0);
  addArchPanel(b, M.gateBrick, 2.3, 1.35, 0.3, 0, H + 0.4, HD + 0.02, 0);
  addSmallWindow(b, 0, H + 0.65, HD + 0.12, 0, 0.9, 0.95);
  // low hipped cap behind the attic parapet
  addBox(b, M.gateBrickDark, 14.0, 0.5, 7.4, 0, H + 1.6, 0);

  // -- twin towers ----------------------------------------------------------
  for (const sx of [-1, 1]) {
    const TX = sx * 5.95;
    const TW = 7.0;
    // square brick tier
    addBox(b, M.gateBrick, TW, 6.7, TW, TX, H + 0.4, 0);
    addBox(b, M.gateBrickDark, TW + 0.25, 0.7, TW + 0.25, TX, H + 0.4, 0);
    addBox(b, M.white, TW + 0.5, 0.5, TW + 0.5, TX, H + 1.5, 0);
    addBox(b, M.white, TW + 0.55, 0.55, TW + 0.55, TX, H + 6.55, 0);
    addBox(b, M.white, TW + 0.3, 0.26, TW + 0.3, TX, H + 4.15, 0);
    // corner pilasters
    for (const ax of [-1, 1]) for (const az of [-1, 1]) {
      addBox(b, M.white, 0.62, 6.2, 0.62, TX + ax * (TW / 2 - 0.12), H + 0.8, az * (TW / 2 - 0.12));
    }
    // windows on all four faces
    for (let k = 0; k < 4; k++) {
      const yaw = (k * PI) / 2;
      const nx = Math.sin(yaw), nz = Math.cos(yaw);
      const fx = TX + nx * (TW / 2 + 0.01), fz = nz * (TW / 2 + 0.01);
      for (const off of [-1.35, 1.35]) {
        const px = fx + Math.cos(yaw) * off, pz = fz - Math.sin(yaw) * off;
        addSmallWindow(b, px, H + 2.6, pz, yaw, 1.0, 1.75);
        addSmallWindow(b, px, H + 4.75, pz, yaw, 0.85, 0.75);
      }
      // brick relief band / decorative arcature under the cornice
      addBox(b, M.white, 0.34, 0.3, 0.12, fx, H + 5.9, fz, yaw);
    }
    // small white pinnacles at the corners of the square tier
    for (const ax of [-1, 1]) for (const az of [-1, 1]) {
      addBox(b, M.white, 0.72, 1.5, 0.72, TX + ax * (TW / 2 - 0.3), H + 7.0, az * (TW / 2 - 0.3));
      addCone(b, M.white, 0.52, 1.3, TX + ax * (TW / 2 - 0.3), H + 8.5, az * (TW / 2 - 0.3), 4);
      addSphere(b, M.gold, 0.14, TX + ax * (TW / 2 - 0.3), H + 9.9, az * (TW / 2 - 0.3), 6, 4);
    }
    // octagonal belfry tier with arched openings
    const BEL_Y = H + 7.1;
    addCyl(b, M.gateBrick, 3.35, 3.55, 3.1, TX, BEL_Y, 0, 8);
    addCyl(b, M.white, 3.75, 3.85, 0.38, TX, BEL_Y - 0.1, 0, 8);
    addCyl(b, M.white, 3.85, 3.95, 0.45, TX, BEL_Y + 2.85, 0, 8);
    for (let k = 0; k < 8; k++) {
      const a = (k * TAU) / 8 + TAU / 16;
      const off = 3.28;
      addArchPanel(b, M.vaultDark, 1.25, 2.15, 0.1, TX + Math.sin(a) * off, BEL_Y + 0.35, Math.cos(a) * off, a);
      addArchRing(b, M.white, 1.5, 2.38, 0.2, TX + Math.sin(a) * (off + 0.02), BEL_Y + 0.32, Math.cos(a) * (off + 0.02), a, 0.2);
    }
    // white colonnettes between the belfry arches + kokoshnik crown under the tent
    for (let k = 0; k < 8; k++) {
      const a = (k * TAU) / 8;
      addCyl(b, M.white, 0.13, 0.17, 2.75, TX + Math.sin(a) * 3.24, BEL_Y + 0.3, Math.cos(a) * 3.24, 8);
      addKokoshnik(b, TX + Math.sin(a) * 3.56, BEL_Y + 2.62, Math.cos(a) * 3.56, a, 1.8);
    }
    // tall octagonal tent roof
    const TENT_Y = BEL_Y + 3.3;
    addTent(b, 3.55, 0.42, 8.7, TX, TENT_Y, 0, M.greenRoof, 8);
    // green glazed bands / gold ribs are already on addTent; add gold finial + eagle
    addCyl(b, M.goldDim, 0.28, 0.36, 0.7, TX, TENT_Y + 8.7, 0, 8);
    addSphere(b, M.goldBright, 0.36, TX, TENT_Y + 9.55, 0, 8, 6);
    addEagle(b, TX, TENT_Y + 10.25, 0, 1.05);
  }
}

// ================================================================ Iberian Chapel

/**
 * Iberian Chapel of the Theotokos — the small mint-green chapel with gold columns, blue
 * star-spangled dome and gold angel, standing against the north side of the Resurrection
 * Gates. Footprint 5.5 x 5.5 m; front (entrance) faces local +Z.
 */
export function buildIberianChapel(b: Builder, _rng: Rng): void {
  const HW = 2.55;        // half width (5.1 m wall block)
  const HD = 2.55;

  // -- steps (4 broad stone steps in front, +Z) -----------------------------
  for (let i = 0; i < 4; i++) {
    const w = 6.0 - i * 0.15;
    const z0 = HD + 0.05 + i * 0.62;
    const h = 0.88 - i * 0.22;
    addBox(b, M.stone, w, h, 0.66, 0, 0, z0 + 0.33);
    addBox(b, M.white, w + 0.04, 0.06, 0.68, 0, h - 0.06, z0 + 0.33);
  }

  // -- plinth + mint walls ---------------------------------------------------
  // foundation skirt: the chapel sits on the gentle garden slope; a 1.2 m buried stone base
  // closes the ~0.5 m downhill gap reported by the landmark base audit.
  addBox(b, M.stoneDark, 2 * HW + 0.55, 1.25, 2 * HD + 0.55, 0, -1.2, 0);
  addBox(b, M.white, 2 * HW + 0.7, 1.05, 2 * HD + 0.7, 0, 0, 0);
  addBox(b, M.stone, 2 * HW + 0.92, 0.2, 2 * HD + 0.92, 0, 0, 0);
  addBox(b, M.mint, 2 * HW, 3.1, 2 * HD, 0, 1.05, 0);
  addBox(b, M.white, 2 * HW + 0.34, 0.3, 2 * HD + 0.34, 0, 4.05, 0);

  // white corner pilasters + gold engaged columns
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) {
    addBox(b, M.white, 0.42, 3.0, 0.42, sx * (HW - 0.14), 1.05, sz * (HD - 0.14));
  }
  for (const sx of [-1, 1]) {
    addCyl(b, M.gold, 0.2, 0.23, 2.85, sx * 1.85, 1.1, HD + 0.12, 12);
    addBox(b, M.goldBright, 0.58, 0.18, 0.5, sx * 1.85, 3.95, HD + 0.12);
    addBox(b, M.goldBright, 0.62, 0.22, 0.54, sx * 1.85, 1.05, HD + 0.12);
    // side engaged columns
    addCyl(b, M.gold, 0.17, 0.2, 2.85, sx * (HW + 0.12), 1.1, 0.9, 12);
    addCyl(b, M.gold, 0.17, 0.2, 2.85, sx * (HW + 0.12), 1.1, -0.9, 12);
  }

  // -- entrance door + fanlight (front +Z) -----------------------------------
  addArchPanel(b, M.doorGreen, 1.55, 2.95, 0.12, 0, 1.15, HD + 0.05, 0);
  addBox(b, M.goldBright, 0.12, 2.3, 0.12, 0, 1.25, HD + 0.18);
  // gold cross on the door
  addCross(b, M.goldBright, 0, 2.15, HD + 0.2, 0.55);
  // white + gold arch frame
  addArchRing(b, M.white, 1.62, 3.05, 0.3, 0, 1.12, HD + 0.12, 0, 0.3);
  addArchRing(b, M.gold, 1.95, 3.45, 0.12, 0, 1.15, HD + 0.22, 0, 0.2);
  // fanlight sunburst above the door
  addArchPanel(b, M.glassWarm, 1.4, 1.2, 0.08, 0, 2.78, HD + 0.18, 0);
  for (let k = 0; k < 7; k++) {
    const a = (-PI * 0.38) + (k * PI * 0.76) / 6;
    addBox(b, M.goldBright, 0.055, 0.62, 0.05, Math.sin(a) * 0.3, 3.1 + Math.cos(a) * 0.02, HD + 0.24, 0);
  }
  // gold statue niches left / right of the door
  for (const sx of [-1, 1]) {
    const px = sx * 1.25, pz = HD + 0.14;
    // gold rosette medallion above
    addCyl(b, M.gold, 0.34, 0.34, 0.1, px, 3.6, pz, 14);
    const rot = new THREE.TorusGeometry(0.34, 0.055, 6, 16);
    rot.translate(px, 3.98, pz);
    b.add(rot, M.goldBright);
    // standing gold figure on a pedestal
    addBox(b, M.white, 0.46, 0.38, 0.32, px, 1.08, pz);
    addCyl(b, M.goldBright, 0.15, 0.2, 0.95, px, 1.46, pz, 8);
    addSphere(b, M.goldBright, 0.15, px, 2.52, pz, 8, 6);
    addCyl(b, M.gold, 0.17, 0.17, 0.12, px, 2.72, pz, 8);
  }

  // -- entablature (white with gold trim and dentils) ------------------------
  addBox(b, M.white, 2 * HW + 0.7, 0.62, 2 * HD + 0.7, 0, 4.35, 0);
  addBox(b, M.goldBright, 2 * HW + 0.78, 0.14, 2 * HD + 0.78, 0, 4.35, 0);
  addBox(b, M.white, 2 * HW + 0.86, 0.24, 2 * HD + 0.86, 0, 4.97, 0);
  for (let k = 0; k < 9; k++) {
    const dx = -2.4 + k * 0.6;
    addBox(b, M.goldBright, 0.2, 0.16, 0.2, dx, 4.82, HD + 0.46);
    addBox(b, M.goldBright, 0.2, 0.16, 0.2, dx, 4.82, -(HD + 0.46));
  }
  // corner gold finials / lanterns
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) {
    addCyl(b, M.gold, 0.14, 0.18, 0.7, sx * (HW + 0.2), 5.2, sz * (HD + 0.2), 8);
    addSphere(b, M.goldBright, 0.24, sx * (HW + 0.2), 6.05, sz * (HD + 0.2), 8, 6);
    addCone(b, M.gold, 0.1, 0.35, sx * (HW + 0.2), 6.25, sz * (HD + 0.2), 6);
  }

  // -- blue dome with gold stars ---------------------------------------------
  const DRUM_Y = 5.2;
  addCyl(b, M.white, 2.15, 2.3, 0.42, 0, DRUM_Y, 0, 20);
  // curved blue dome (half-ellipsoid)
  const dome = new THREE.SphereGeometry(2.28, 24, 10, 0, TAU, 0, PI / 2);
  dome.scale(1, 0.72, 1);
  dome.translate(0, DRUM_Y + 0.42, 0);
  b.add(dome, M.chapelBlue);
  addCyl(b, M.goldBright, 2.32, 2.36, 0.12, 0, DRUM_Y + 0.34, 0, 24);
  // gold stars sprinkled over the dome (deterministic golden-angle spiral)
  for (let i = 0; i < 34; i++) {
    const t = (i + 0.5) / 34;
    const polar = Math.acos(1 - t * 0.94);                    // 0 = apex .. ~70 deg
    const az = i * 2.399963229728653;
    const r = 2.28 * Math.sin(polar), y = DRUM_Y + 0.42 + 2.28 * 0.72 * Math.cos(polar);
    const sx = Math.sin(az) * r, sz = Math.cos(az) * r;
    const star = new THREE.OctahedronGeometry(0.13, 0);
    star.scale(1, 1, 0.4);
    star.rotateY(az);
    star.translate(sx, y, sz);
    b.add(star, M.starGold);
  }
  // gold angel finial above the dome
  const AY = DRUM_Y + 0.42 + 2.28 * 0.72;
  addCyl(b, M.gold, 0.16, 0.22, 0.5, 0, AY, 0, 8);
  addSphere(b, M.goldBright, 0.2, 0, AY + 0.62, 0, 8, 6);
  addCyl(b, M.goldBright, 0.1, 0.16, 0.75, 0, AY + 0.76, 0, 8);
  addSphere(b, M.goldBright, 0.12, 0, AY + 1.6, 0, 8, 6);
  // wings
  for (const sx of [-1, 1]) {
    const wing = new THREE.ConeGeometry(0.14, 0.95, 5);
    wing.rotateZ(-sx * 0.95);
    wing.translate(sx * 0.34, AY + 1.12, 0);
    b.add(wing, M.goldBright);
  }
  addCross(b, M.goldBright, 0, AY + 1.78, 0, 0.7);
}
