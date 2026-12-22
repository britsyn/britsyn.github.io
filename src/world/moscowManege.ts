/* BIKE MOSCOW 2.0 — Moscow Manege (Московский Манеж), Manezhnaya / Kremlin west side.
 *
 * Replaces the flat 176 x 54 m style-5 OSM extrusion (tile -1_0 #217) with an original
 * detailed neoclassical riding-hall model matched to the real OSM footprint:
 * ochre stucco walls with white pilasters/string courses, rusticated granite plinth,
 * high-relief 8-column portico with pediment and attic, tall arched upper windows,
 * arched ground windows, low green-metal roof with a central glazed skylight, and
 * proper side/rear facades so it reads from every angle in the cover/landing views.
 *
 * LandmarkKind 'manege' is added to the early-return dispatcher in landmarks.ts.
 * Contract matches createLandmark(): centred X/Z over the footprint, ground y = 0,
 * front (+Z) = the 8-column portico facing east-southeast, deterministic, Node-safe.
 * Main materials use lm_* names so applyLandmarkPhotoMaterials() swaps in CC0 PBR
 * brick/stucco/granite/glass/green-metal maps.
 */

import * as THREE from 'three';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';

const PI = Math.PI;
const TAU = Math.PI * 2;
const SEG = 20; // column / pilaster shaft segments

export interface ManegeOptions { seed?: number; scale?: number; }

class Builder {
  private layers = new Map<THREE.Material, THREE.BufferGeometry[]>();
  triangles = 0;
  add(geo: THREE.BufferGeometry, mat: THREE.Material): void {
    const g = geo.index ? geo.toNonIndexed() : geo;
    if (!g.getAttribute('normal')) g.computeVertexNormals();
    if (!g.getAttribute('uv')) {
      const n = g.getAttribute('position').count;
      g.setAttribute('uv', new THREE.Float32BufferAttribute(new Float32Array(n * 2), 2));
    }
    let list = this.layers.get(mat); if (!list) { list = []; this.layers.set(mat, list); }
    list.push(g); this.triangles += g.getAttribute('position').count / 3;
  }
  finish(name: string): THREE.Group {
    const group = new THREE.Group(); group.name = 'landmark:' + name;
    for (const [material, geos] of this.layers) {
      const merged = mergeGeometries(geos, false);
      if (!merged) throw new Error('Manege geometry merge failed: ' + name);
      for (const g of geos) g.dispose();
      const mesh = new THREE.Mesh(merged, material);
      mesh.name = name + ':' + material.name;
      mesh.castShadow = true; mesh.receiveShadow = true; group.add(mesh);
    }
    const box = new THREE.Box3().setFromObject(group);
    const cx = (box.min.x + box.max.x) / 2, cz = (box.min.z + box.max.z) / 2, by = box.min.y;
    for (const child of group.children) {
      const mesh = child as THREE.Mesh;
      mesh.geometry.translate(-cx, -by, -cz);
      mesh.geometry.computeBoundingBox(); mesh.geometry.computeBoundingSphere();
    }
    group.userData.height = Math.round((box.max.y - box.min.y) * 100) / 100;
    group.userData.footprint = [Math.round((box.max.x - box.min.x) * 100) / 100, Math.round((box.max.z - box.min.z) * 100) / 100];
    group.userData.triangles = Math.round(this.triangles);
    return group;
  }
}

type MSet = {
  ochre: THREE.MeshStandardMaterial; ochreDark: THREE.MeshStandardMaterial;
  white: THREE.MeshStandardMaterial; whiteWarm: THREE.MeshStandardMaterial;
  granite: THREE.MeshStandardMaterial; glass: THREE.MeshStandardMaterial; glassWarm: THREE.MeshStandardMaterial;
  roof: THREE.MeshStandardMaterial; roofDark: THREE.MeshStandardMaterial;
  gold: THREE.MeshStandardMaterial; bronze: THREE.MeshStandardMaterial; dark: THREE.MeshStandardMaterial;
};
let matCache: MSet | null = null;
function getMaterials(): MSet {
  if (matCache) return matCache;
  const std = (name: string, color: number, o: Partial<THREE.MeshStandardMaterialParameters> = {}): THREE.MeshStandardMaterial => {
    const m = new THREE.MeshStandardMaterial({ color, roughness: 0.88, metalness: 0, ...o });
    m.name = name; return m;
  };
  matCache = {
    ochre: std('lm_ochre', 0xd9b26a, { roughness: 0.9 }),
    ochreDark: std('lm_ochre', 0xc79d55, { roughness: 0.92 }),
    white: std('lm_white', 0xf1ead9, { roughness: 0.82 }),
    whiteWarm: std('lm_whiteWarm', 0xf4eede, { roughness: 0.84 }),
    granite: std('lm_granite', 0x7d7a74, { roughness: 0.8 }),
    glass: std('lm_window', 0xffffff, { metalness: 0.2, roughness: 0.25 }),
    glassWarm: std('lm_windowWarm', 0xffffff, { metalness: 0.15, roughness: 0.28 }),
    roof: std('lm_roofGreen', 0xffffff, { roughness: 0.7 }),
    roofDark: std('hm_roofDark', 0x4e5a57, { roughness: 0.72 }),
    gold: std('lm_gold', 0xd6a63c, { metalness: 0.7, roughness: 0.3 }),
    bronze: std('lm_bronze', 0x6b5a45, { metalness: 0.4, roughness: 0.55 }),
    dark: std('hm_dark', 0x24272a, { roughness: 0.8 }),
  };
  return matCache;
}

// ---------------------------------------------------------------- primitives

function uvBox(w: number, h: number, d: number, uvs = 4): THREE.BoxGeometry {
  const g = new THREE.BoxGeometry(w, h, d);
  const uv = g.getAttribute('uv');
  const dims: [number, number][] = [[d, h], [d, h], [w, d], [w, d], [w, h], [w, h]];
  for (let f = 0; f < 6; f++) for (let k = 0; k < 4; k++) {
    const i = f * 4 + k; if (i >= uv.count) continue;
    uv.setXY(i, uv.getX(i) * dims[f][0] / uvs, uv.getY(i) * dims[f][1] / uvs);
  }
  return g;
}
function addBox(b: Builder, mat: THREE.Material, w: number, h: number, d: number, x: number, y0: number, z: number, ry = 0, uvs = 4): void {
  const g = uvBox(w, h, d, uvs); if (ry) g.rotateY(ry); g.translate(x, y0 + h / 2, z); b.add(g, mat);
}
function addCyl(b: Builder, mat: THREE.Material, rTop: number, rBot: number, h: number, x: number, y0: number, z: number, seg = SEG): void {
  const g = new THREE.CylinderGeometry(rTop, rBot, h, seg, 2, false);
  g.translate(x, y0 + h / 2, z); b.add(g, mat);
}
function addSphere(b: Builder, mat: THREE.Material, r: number, x: number, y: number, z: number, seg = 16): void {
  const g = new THREE.SphereGeometry(r, seg, Math.max(8, Math.round(seg * 0.66))); g.translate(x, y, z); b.add(g, mat);
}
function addCone4(b: Builder, mat: THREE.Material, halfW: number, h: number, x: number, y0: number, z: number): void {
  const g = new THREE.ConeGeometry(halfW * Math.SQRT2, h, 4, 1, false); g.rotateY(PI / 4); g.translate(x, y0 + h / 2, z); b.add(g, mat);
}
function archShape(w: number, h: number): THREE.Shape {
  const r = Math.min(w / 2, h);
  const sh = new THREE.Shape();
  sh.moveTo(-w / 2, 0); sh.lineTo(w / 2, 0); sh.lineTo(w / 2, h - r);
  sh.absarc(0, h - r, r, 0, PI, false); sh.lineTo(-w / 2, 0);
  return sh;
}
function addArch(b: Builder, mat: THREE.Material, w: number, h: number, x: number, y0: number, z: number, yaw = 0, depth = 0.3): void {
  const g = new THREE.ExtrudeGeometry(archShape(w, h), { depth, bevelEnabled: false, curveSegments: 10 });
  if (yaw) g.rotateY(yaw); g.translate(x, y0, z); b.add(g, mat);
}
/** Arched window: stone surround, glass, mullions and keystone. */
function addArchWindow(b: Builder, M: MSet, w: number, h: number, x: number, y0: number, z: number, yaw = 0, warm = false): void {
  const nx = Math.sin(yaw), nz = Math.cos(yaw);
  addArch(b, M.white, w + 0.95, h + 0.85, x, y0 - 0.42, z + nz * 0.02, yaw, 0.26);
  addArch(b, warm ? M.glassWarm : M.glass, w, h, x + nx * 0.3, y0, z + nz * 0.3, yaw, 0.12);
  const gz = z + nz * 0.43, gx = x + nx * 0.43;
  addBox(b, M.whiteWarm, 0.11, h, 0.08, gx, y0, gz, yaw, 2);
  for (let i = 1; i < Math.max(2, Math.round(h / 1.7)); i++) addBox(b, M.whiteWarm, w, 0.1, 0.08, gx, y0 + (h * i) / Math.max(2, Math.round(h / 1.7)), gz, yaw, 2);
  addBox(b, M.white, w * 0.22, 0.5, 0.4, x + nx * 0.36, y0 + h + 0.12, z + nz * 0.36, yaw, 2);
}
function addRectWindow(b: Builder, M: MSet, w: number, h: number, x: number, y0: number, z: number, yaw = 0, warm = false): void {
  const nx = Math.sin(yaw), nz = Math.cos(yaw);
  addBox(b, M.white, w + 0.75, h + 0.75, 0.24, x + nx * 0.08, y0 - 0.38, z + nz * 0.08, yaw, 2.5);
  addBox(b, warm ? M.glassWarm : M.glass, w, h, 0.12, x + nx * 0.26, y0, z + nz * 0.26, yaw, 2);
  addBox(b, M.whiteWarm, 0.1, h, 0.08, x + nx * 0.4, y0, z + nz * 0.4, yaw, 2);
  addBox(b, M.whiteWarm, w, 0.1, 0.08, x + nx * 0.4, y0 + h * 0.62, z + nz * 0.4, yaw, 2);
  addBox(b, M.white, w * 0.32, 0.34, 0.34, x + nx * 0.28, y0 + h + 0.1, z + nz * 0.28, yaw, 2);
}
/** Classical column with base, tapered shaft, capital and volutes. */
function addColumn(b: Builder, M: MSet, x: number, y0: number, z: number, h: number, r: number): void {
  addBox(b, M.white, r * 2.7, 0.55, r * 2.7, x, y0, z, 0, 2);
  addCyl(b, M.white, r * 1.28, r * 1.42, 0.35, x, y0 + 0.55, z);
  addCyl(b, M.white, r * 0.86, r, h - 1.6, x, y0 + 0.9, z);
  addCyl(b, M.white, r * 1.28, r * 0.88, 0.38, x, y0 + h - 0.7, z);
  addBox(b, M.whiteWarm, r * 2.6, 0.42, r * 2.6, x, y0 + h - 0.32, z, 0, 2);
  // Ionic volutes on the front/back of the capital.
  for (const dz of [-1, 1]) {
    for (const dx of [-1, 1]) {
      const v = new THREE.CylinderGeometry(r * 0.28, r * 0.28, r * 2.7, 12, 1);
      v.rotateZ(PI / 2); v.translate(x + dx * r * 1.1, y0 + h - 0.55, z + dz * r * 0.9);
      b.add(v, M.whiteWarm);
    }
  }
}
/** Triangular pediment (extruded face) with raking cornice trim. */
function addPediment(b: Builder, mat: THREE.Material, width: number, h: number, depth: number, x: number, y0: number, zCenter: number): void {
  const sh = new THREE.Shape();
  sh.moveTo(-width / 2, 0); sh.lineTo(width / 2, 0); sh.lineTo(0, h); sh.closePath();
  const g = new THREE.ExtrudeGeometry(sh, { depth, bevelEnabled: false, curveSegments: 1 });
  g.translate(x, y0, zCenter - depth / 2);
  b.add(g, mat);
  // Raking cornice bars along both slopes.
  const slope = Math.hypot(width / 2, h), ang = Math.atan2(h, width / 2);
  for (const sx of [-1, 1]) {
    const bar = new THREE.BoxGeometry(slope + 0.5, 0.52, depth + 0.5);
    bar.rotateZ(-sx * ang);
    bar.translate(x + sx * width / 4, y0 + h / 2 + 0.26, zCenter);
    b.add(bar, mat);
  }
  addBox(b, mat, width + 0.8, 0.55, depth + 0.5, x, y0 - 0.1, zCenter, 0, 2.5);
}

// ---------------------------------------------------------------- building

function buildManege(b: Builder): void {
  const M = getMaterials();
  const HW = 88;          // half length along X (176 m)
  const HD = 27;          // half depth along Z (54 m)
  const WALL_Y = 0.0;
  const TOP = 15.8;       // cornice top of main walls
  const FRONT = HD;       // +Z portico facade
  const BACK = -HD;

  // ---- plinth + main body ------------------------------------------------
  addBox(b, M.granite, HW * 2 + 1.2, 1.8, HD * 2 + 1.2, 0, 0, 0, 0, 2.4);
  addBox(b, M.ochre, HW * 2, TOP - 1.6, HD * 2, 0, 1.6, 0, 0, 4.2);
  // Rusticated ground-floor band: projecting slightly, alternating granite/white ledges.
  addBox(b, M.ochreDark, HW * 2 + 0.35, 4.0, HD * 2 + 0.35, 0, 1.8, 0, 0, 3.5);
  for (const y of [2.35, 3.35, 4.35, 5.35]) {
    addBox(b, M.white, HW * 2 + 0.6, 0.2, HD * 2 + 0.6, 0, y, 0, 0, 2.8);
  }
  // White string course above the rusticated band and main entablature/cornice.
  addBox(b, M.white, HW * 2 + 0.7, 0.55, HD * 2 + 0.7, 0, 5.85, 0, 0, 2.8);
  addBox(b, M.white, HW * 2 + 1.0, 0.85, HD * 2 + 1.0, 0, 14.05, 0, 0, 2.8);
  addBox(b, M.ochre, HW * 2 + 0.45, 0.95, HD * 2 + 0.45, 0, 14.9, 0, 0, 3.5); // attic frieze
  addBox(b, M.white, HW * 2 + 1.5, 0.95, HD * 2 + 1.5, 0, TOP - 0.55, 0, 0, 2.8); // top cornice
  // Dentils under the main cornice on all four sides.
  for (let x = -HW + 1.2; x <= HW - 1.2; x += 0.95) {
    addBox(b, M.whiteWarm, 0.38, 0.42, 0.34, x, TOP - 1.15, FRONT + 0.82, 0, 2);
    addBox(b, M.whiteWarm, 0.38, 0.42, 0.34, x, TOP - 1.15, BACK - 0.82, 0, 2);
  }
  for (let z = -HD + 1.2; z <= HD - 1.2; z += 0.95) {
    addBox(b, M.whiteWarm, 0.34, 0.42, 0.38, HW + 0.82, TOP - 1.15, z, 0, 2);
    addBox(b, M.whiteWarm, 0.34, 0.42, 0.38, -HW - 0.82, TOP - 1.15, z, 0, 2);
  }

  // ---- long front facade (+Z, 8-column portico) --------------------------
  // Central 8-column portico (0.9 m radius, 11.4 m tall) on high granite steps.
  const colX = [-15.75, -11.25, -6.75, -2.25, 2.25, 6.75, 11.25, 15.75];
  for (const cx of colX) addColumn(b, M, cx, 2.4, FRONT + 3.4, 11.2, 0.88);
  // Portico floor and wide granite steps.
  addBox(b, M.granite, 39, 0.7, 7.0, 0, 1.7, FRONT + 2.6, 0, 2.4);
  for (let i = 0; i < 4; i++) addBox(b, M.granite, 41 - i * 0.9, 0.42, 1.15, 0, 1.7 - (i + 1) * 0.42, FRONT + 6.3 + i * 1.0, 0, 2.4);
  // Portico entablature: architrave, frieze with panels, projecting cornice.
  addBox(b, M.white, 39.5, 0.85, 5.4, 0, 13.6, FRONT + 2.4, 0, 2.6);
  addBox(b, M.ochre, 38.4, 1.05, 4.6, 0, 14.45, FRONT + 2.4, 0, 3.4);
  for (let i = 0; i < 7; i++) addBox(b, M.whiteWarm, 3.3, 0.55, 0.3, -14.4 + i * 4.8, 14.7, FRONT + 4.8, 0, 2);
  addBox(b, M.white, 41.0, 0.8, 6.2, 0, 15.5, FRONT + 2.4, 0, 2.6);
  // Pediment + tympanum relief (gold star in a laurel ring, bronze framing).
  addPediment(b, M.white, 39.5, 5.4, 4.6, 0, 16.3, FRONT + 2.4);
  const star = new THREE.CircleGeometry(1.12, 10); star.translate(0, 18.75, FRONT + 4.73); b.add(star, M.gold);
  const ring = new THREE.TorusGeometry(1.5, 0.14, 10, 28); ring.translate(0, 18.75, FRONT + 4.72); b.add(ring, M.gold);
  // Relief medallions in the pediment corners.
  for (const sx of [-1, 1]) { const d = new THREE.CircleGeometry(0.62, 16); d.translate(sx * 12.8, 18.0, FRONT + 4.72); b.add(d, M.bronze); }
  // Pediment acroteria: corner plinths + central pedestal with bronze ornament.
  for (const sx of [-1, 1]) {
    addBox(b, M.white, 1.5, 0.9, 1.5, sx * 18.6, 16.2, FRONT + 2.3, 0, 2);
    addSphere(b, M.bronze, 0.55, sx * 18.6, 17.6, FRONT + 2.3, 14);
  }
  addBox(b, M.white, 2.2, 1.1, 1.8, 0, 21.4, FRONT + 2.3, 0, 2);
  addSphere(b, M.bronze, 0.7, 0, 22.8, FRONT + 2.3, 16);
  // Recessed central wall behind the colonnade: three tall glazed entrance arches.
  addBox(b, M.ochre, 36.5, 13.8, 0.6, 0, 1.8, FRONT - 0.2, 0, 4.2);
  for (const cx of [-10.4, 0, 10.4]) {
    addArch(b, M.white, 5.4, 9.4, cx, 2.2, FRONT + 0.12, 0, 0.3);
    addArch(b, cx === 0 ? M.glassWarm : M.glass, 4.5, 8.5, cx, 2.6, FRONT + 0.4, 0, 0.14);
    addBox(b, M.whiteWarm, 0.16, 8.4, 0.1, cx, 2.7, FRONT + 0.58, 0, 2);
    for (const yy of [5.0, 7.2]) addBox(b, M.whiteWarm, 4.5, 0.12, 0.1, cx, yy, FRONT + 0.58, 0, 2);
  }
  // Two bronze wall sconces flanking the central door.
  for (const sx of [-1, 1]) {
    addBox(b, M.bronze, 0.45, 1.1, 0.6, sx * 6.9, 5.4, FRONT + 0.55, 0, 2);
    addSphere(b, M.gold, 0.22, sx * 6.9, 6.7, FRONT + 0.7, 12);
  }

  // Wing bays of the front facade: 2 tiers of windows separated by white pilasters.
  // Recessed flat panels (blind arcade) give depth between window bays.
  const baysX: number[] = [];
  for (let x = 21.5; x <= 84; x += 5.2) baysX.push(x);
  for (const sx of [-1, 1]) {
    for (const ax of baysX) {
      if (ax > 84.6) continue;
      const x = sx * ax;
      addArchWindow(b, M, 2.65, 5.5, x, 7.6, FRONT + 0.12, 0, true);
      addRectWindow(b, M, 2.15, 2.65, x, 2.95, FRONT + 0.12, 0, ax < 30);
      addBox(b, M.white, 0.6, 12.0, 0.42, x + 2.55, 2.2, FRONT + 0.24, 0, 2.5);
    }
    // End pavilion pilasters and corner emphasis.
    addBox(b, M.white, 1.1, 12.9, 0.6, sx * (HW - 1.15), 1.9, FRONT + 0.34, 0, 2.5);
    addBox(b, M.white, 0.75, 12.9, 0.5, sx * (HW - 4.4), 1.9, FRONT + 0.32, 0, 2.5);
    // End pavilion upper niche with relief.
    addArch(b, M.white, 2.6, 5.4, sx * 80.6, 8.0, FRONT + 0.14, 0, 0.3);
    addArch(b, M.glass, 2.0, 4.7, sx * 80.6, 8.5, FRONT + 0.38, 0, 0.12);
  }
  // Balustrade along the attic cornice (front): posts + rail.
  addBox(b, M.white, HW * 2, 0.24, 0.32, 0, TOP + 0.95, FRONT + 0.72, 0, 2.5);
  for (let x = -HW + 1.0; x <= HW - 1.0; x += 2.2) {
    addBox(b, M.whiteWarm, 0.24, 0.95, 0.24, x, TOP, FRONT + 0.72, 0, 2);
  }

  // ---- rear facade (-Z) and side facades (±X) ----------------------------
  for (let x = -HW + 6.0; x <= HW - 6.0; x += 5.2) {
    addArchWindow(b, M, 2.35, 4.9, x, 8.0, BACK - 0.12, PI);
    addRectWindow(b, M, 1.95, 2.5, x, 2.95, BACK - 0.12, PI);
    addBox(b, M.white, 0.55, 11.4, 0.4, x + 2.55, 2.4, BACK - 0.24, 0, 2.5);
  }
  for (const sx of [-1, 1]) {
    const fx = sx * (HW + 0.1), yaw = sx * PI / 2;
    for (const z of [-18, -9, 0, 9, 18]) {
      addArchWindow(b, M, 2.35, 5.0, fx, 7.9, z, yaw, z > -12);
      addRectWindow(b, M, 2.0, 2.55, fx, 2.95, z, yaw);
      addBox(b, M.white, 0.55, 11.6, 0.4, fx + sx * 0.14, 2.3, z + 2.6, 0, 2.5);
    }
    addBox(b, M.white, 0.55, 12.9, 1.15, fx + sx * 0.22, 1.9, FRONT - 1.15, 0, 2.5);
    addBox(b, M.white, 0.55, 12.9, 1.15, fx + sx * 0.22, 1.9, BACK + 1.15, 0, 2.5);
  }

  // ---- roof: low hipped green-metal roof with a central glazed skylight -----
  const roofBase = TOP + 0.1;
  const hip = 6.2; // low hipped roof height
  // Build a hip roof as a 4-sided frustum-like prism: ridge along X from -60..60 at y=roofBase+hip.
  const mkQuad = (pts: [number, number, number][]): THREE.BufferGeometry => {
    const g = new THREE.BufferGeometry();
    const pos: number[] = [];
    // two triangles (0,1,2)(0,2,3), outward normals by winding order supplied
    for (const idx of [0, 1, 2, 0, 2, 3]) pos.push(pts[idx][0], pts[idx][1], pts[idx][2]);
    g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
    g.computeVertexNormals();
    return g;
  };
  const ridgeY = roofBase + hip, ridgeX = 57, eX = HW + 1.4, eZ = HD + 1.4;
  // Front slope (+Z): front eave edge from (-eX,roofBase,eZ) to (eX,roofBase,eZ), ridge from (-ridgeX,ridgeY,0) to (ridgeX,ridgeY,0).
  b.add(mkQuad([[-eX, roofBase, eZ], [eX, roofBase, eZ], [ridgeX, ridgeY, 0], [-ridgeX, ridgeY, 0]]), M.roof);
  // Rear slope (-Z).
  b.add(mkQuad([[eX, roofBase, -eZ], [-eX, roofBase, -eZ], [-ridgeX, ridgeY, 0], [ridgeX, ridgeY, 0]]), M.roof);
  // East and west hip ends (triangles).
  const mkTri = (pts: [number, number, number][]): THREE.BufferGeometry => {
    const g = new THREE.BufferGeometry();
    const pos: number[] = []; for (const i of [0, 1, 2]) pos.push(pts[i][0], pts[i][1], pts[i][2]);
    g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.computeVertexNormals(); return g;
  };
  b.add(mkTri([[eX, roofBase, eZ], [eX, roofBase, -eZ], [ridgeX, ridgeY, 0]]), M.roof);
  b.add(mkTri([[-eX, roofBase, -eZ], [-eX, roofBase, eZ], [-ridgeX, ridgeY, 0]]), M.roof);
  // Eave fascia and ridge cap.
  addBox(b, M.roofDark, eX * 2 + 0.4, 0.35, 0.5, 0, roofBase - 0.15, eZ, 0, 2.5);
  addBox(b, M.roofDark, eX * 2 + 0.4, 0.35, 0.5, 0, roofBase - 0.15, -eZ, 0, 2.5);
  addBox(b, M.roofDark, ridgeX * 2 + 1.0, 0.45, 0.7, 0, ridgeY - 0.15, 0, 0, 2.5);
  // Central glazed skylight lantern along the ridge.
  addBox(b, M.roofDark, 74, 0.55, 7.6, 0, ridgeY + 0.15, 0, 0, 2.8);
  addBox(b, M.glass, 70, 1.7, 4.8, 0, ridgeY + 0.7, 0, 0, 2.2);
  for (let x = -35; x <= 35; x += 5.0) {
    addBox(b, M.whiteWarm, 0.22, 1.85, 5.3, x, ridgeY + 0.65, 0, 0, 2);
    addBox(b, M.whiteWarm, 0.16, 0.18, 5.6, x, ridgeY + 2.45, 0, 0, 2);
  }
  addBox(b, M.roofDark, 72, 0.35, 5.6, 0, ridgeY + 2.45, 0, 0, 2.5);
  addBox(b, M.roofDark, 72, 0.32, 5.2, 0, ridgeY + 2.75, 0, 0, 2.5);
  // Roof vents / small chimneys.
  for (const x of [-46, -24, 24, 46]) {
    addBox(b, M.whiteWarm, 1.3, 2.0, 1.3, x, roofBase + 3.2, -6.5, 0, 2.5);
    addBox(b, M.roofDark, 1.6, 0.35, 1.6, x, roofBase + 5.2, -6.5, 0, 2.5);
    addBox(b, M.whiteWarm, 1.3, 2.0, 1.3, x, roofBase + 3.2, 6.5, 0, 2.5);
    addBox(b, M.roofDark, 1.6, 0.35, 1.6, x, roofBase + 5.2, 6.5, 0, 2.5);
  }

  // ---- side/rear plinth steps and entrance lamps --------------------------
  for (const x of [-18.5, 18.5]) {
    addBox(b, M.granite, 1.1, 0.9, 1.1, x, 1.2, FRONT + 2.9, 0, 2.2);
    addBox(b, M.bronze, 0.32, 0.32, 0.32, x, 2.1, FRONT + 2.9, 0, 2);
  }
  void WALL_Y;
}

export function createManege(opts: ManegeOptions = {}): THREE.Group {
  const seed = opts.seed === undefined ? 51 : (Number(opts.seed) >>> 0);
  const b = new Builder();
  buildManege(b);
  const group = b.finish('manege');
  group.userData.kind = 'manege';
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

export const MANEGE_APPROX_HEIGHT = 26;
