/* BIKE MOSCOW 2.0 — Seven Sisters (сталинские высотки), high-fidelity rebuild.
 *
 * Parametric Stalinist skyscraper family with per-seed silhouettes matched to the real
 * buildings: Hotel Ukraina (21), Kotelnicheskaya Embankment (22), Kudrinskaya Square (23),
 * Hotel Leningradskaya (24), Ministry of Foreign Affairs (25), Red Gates (26).
 * Each model: rusticated granite base + deep foundation skirt, tiered central tower with
 * corner ribs/cornices/balustrades, detailed window grids, bronze sculpture groups, grand
 * columned entrance, corner turrets with tents and finials, octagonal drum + ribbed spire
 * + radiating gold star; variant-specific wings/pavilions/porticoes.
 * Materials use lm_* names for the CC0 photo-PBR pass. Deterministic, Node-safe.
 */

import * as THREE from 'three';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';

const PI = Math.PI;
const TAU = Math.PI * 2;

export interface SevenSistersOptions { seed?: number; scale?: number; }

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
      if (!merged) throw new Error('Seven Sisters geometry merge failed: ' + name);
      for (const g of geos) g.dispose();
      const mesh = new THREE.Mesh(merged, material);
      mesh.name = name + ':' + material.name;
      mesh.castShadow = true; mesh.receiveShadow = true; group.add(mesh);
    }
    const box = new THREE.Box3().setFromObject(group);
    const cx = (box.min.x + box.max.x) / 2, cz = (box.min.z + box.max.z) / 2;
    // Keep the architectural base at y = 0 and let the granite foundation skirt extend
    // below ground (streaming seats the landmark at the terrain anchor height).
    for (const child of group.children) {
      const mesh = child as THREE.Mesh;
      mesh.geometry.translate(-cx, 0, -cz);
      mesh.geometry.computeBoundingBox(); mesh.geometry.computeBoundingSphere();
    }
    group.userData.height = Math.round(box.max.y * 100) / 100;
    group.userData.footprint = [Math.round((box.max.x - box.min.x) * 100) / 100, Math.round((box.max.z - box.min.z) * 100) / 100];
    group.userData.triangles = Math.round(this.triangles);
    return group;
  }
}

type MSet = {
  wall: THREE.MeshStandardMaterial; trim: THREE.MeshStandardMaterial; white: THREE.MeshStandardMaterial;
  granite: THREE.MeshStandardMaterial; glass: THREE.MeshStandardMaterial; glassWarm: THREE.MeshStandardMaterial;
  roof: THREE.MeshStandardMaterial; gold: THREE.MeshStandardMaterial; goldLight: THREE.MeshStandardMaterial;
  bronze: THREE.MeshStandardMaterial; dark: THREE.MeshStandardMaterial;
};
let matCache: MSet | null = null;
function getMaterials(): MSet {
  if (matCache) return matCache;
  const std = (name: string, color: number, o: Partial<THREE.MeshStandardMaterialParameters> = {}): THREE.MeshStandardMaterial => {
    const m = new THREE.MeshStandardMaterial({ color, roughness: 0.88, metalness: 0, ...o }); m.name = name; return m;
  };
  matCache = {
    wall: std('lm_ochre', 0xc29a55, { roughness: 0.9 }),
    trim: std('lm_stalinLight', 0xe9dcc0, { roughness: 0.84 }),
    white: std('lm_white', 0xf1ead9, { roughness: 0.82 }),
    granite: std('lm_granite', 0x7a7771, { roughness: 0.8 }),
    glass: std('lm_window', 0xffffff, { metalness: 0.2, roughness: 0.25 }),
    glassWarm: std('lm_windowWarm', 0xffffff, { metalness: 0.15, roughness: 0.28 }),
    roof: std('lm_roofDark', 0xffffff, { roughness: 0.78 }),
    gold: std('hm_gold', 0xd8a83a, { metalness: 0.72, roughness: 0.28 }),
    goldLight: std('hm_goldLight', 0xf0c85e, { metalness: 0.68, roughness: 0.25 }),
    bronze: std('hm_bronze', 0x6a5942, { metalness: 0.42, roughness: 0.52 }),
    dark: std('hm_dark', 0x2a2c2e, { roughness: 0.82 }),
  };
  return matCache;
}

function addBox(b: Builder, mat: THREE.Material, w: number, h: number, d: number, x: number, y0: number, z: number): void {
  const g = new THREE.BoxGeometry(w, h, d); g.translate(x, y0 + h / 2, z); b.add(g, mat);
}
function addCyl(b: Builder, mat: THREE.Material, rTop: number, rBot: number, h: number, x: number, y0: number, z: number, seg = 16): void {
  const g = new THREE.CylinderGeometry(rTop, rBot, h, seg, 2, false); g.translate(x, y0 + h / 2, z); b.add(g, mat);
}
function addCone(b: Builder, mat: THREE.Material, r: number, h: number, x: number, y0: number, z: number, seg = 16): void {
  const g = new THREE.ConeGeometry(r, h, seg, 1, false); g.translate(x, y0 + h / 2, z); b.add(g, mat);
}
function addSphere(b: Builder, mat: THREE.Material, r: number, x: number, y: number, z: number, seg = 12): void {
  const g = new THREE.SphereGeometry(r, seg, Math.max(8, Math.round(seg * 0.66))); g.translate(x, y, z); b.add(g, mat);
}
function addPyramid(b: Builder, mat: THREE.Material, halfW: number, h: number, x: number, y0: number, z: number): void {
  const g = new THREE.ConeGeometry(halfW * Math.SQRT2, h, 4, 1, false); g.rotateY(PI / 4); g.translate(x, y0 + h / 2, z); b.add(g, mat);
}
function addCone4(b: Builder, mat: THREE.Material, halfW: number, h: number, x: number, y0: number, z: number): void {
  addPyramid(b, mat, halfW, h, x, y0, z);
}
function archShape(w: number, h: number): THREE.Shape {
  const r = Math.min(w / 2, h);
  const sh = new THREE.Shape();
  sh.moveTo(-w / 2, 0); sh.lineTo(w / 2, 0); sh.lineTo(w / 2, h - r);
  sh.absarc(0, h - r, r, 0, PI, false); sh.lineTo(-w / 2, 0); return sh;
}
function addArch(b: Builder, mat: THREE.Material, w: number, h: number, x: number, y0: number, z: number, yaw = 0, depth = 0.4): void {
  const g = new THREE.ExtrudeGeometry(archShape(w, h), { depth, bevelEnabled: false, curveSegments: 10 });
  if (yaw) g.rotateY(yaw); g.translate(x, y0, z); b.add(g, mat);
}
function addWin(b: Builder, M: MSet, w: number, h: number, x: number, y0: number, z: number, yaw = 0, warm = false): void {
  const nx = Math.sin(yaw), nz = Math.cos(yaw);
  addBox(b, M.trim, w + 0.85, h + 0.85, 0.26, x + nx * 0.02, y0 - 0.42, z + nz * 0.02);
  addBox(b, warm ? M.glassWarm : M.glass, w, h, 0.14, x + nx * 0.2, y0, z + nz * 0.2);
  addBox(b, M.white, 0.12, h, 0.1, x + nx * 0.29, y0, z + nz * 0.29);
  addBox(b, M.white, w + 1.2, 0.26, 0.5, x + nx * 0.22, y0 - 0.68, z + nz * 0.22);
}
function addColumn(b: Builder, M: MSet, x: number, y0: number, z: number, h: number, r: number): void {
  addBox(b, M.trim, r * 2.6, 0.5, r * 2.6, x, y0, z);
  addCyl(b, M.trim, r * 1.25, r * 1.4, 0.32, x, y0 + 0.5, z, 16);
  addCyl(b, M.trim, r * 0.84, r, h - 1.5, x, y0 + 0.82, z, 16);
  addCyl(b, M.trim, r * 1.28, r * 0.86, 0.36, x, y0 + h - 0.68, z, 16);
  addBox(b, M.white, r * 2.6, 0.4, r * 2.6, x, y0 + h - 0.32, z);
}
function addBronzeFigure(b: Builder, M: MSet, x: number, y0: number, z: number, s = 1): void {
  addBox(b, M.granite, 2.0 * s, 1.0 * s, 2.0 * s, x, y0, z);
  addCyl(b, M.bronze, 0.38 * s, 0.55 * s, 2.4 * s, x, y0 + 1.0 * s, z, 12);
  addSphere(b, M.bronze, 0.38 * s, x, y0 + 3.7 * s, z, 12);
}
function addStar(b: Builder, M: MSet, r: number, x: number, y: number, z: number, yaw = 0): void {
  const core = new THREE.OctahedronGeometry(r * 0.62, 0); core.rotateY(PI / 4); core.translate(x, y, z); b.add(core, M.gold);
  for (let k = 0; k < 5; k++) {
    const a = (k / 5) * TAU + yaw;
    const ray = new THREE.ConeGeometry(r * 0.22, r * 0.95, 6);
    ray.rotateZ(PI / 2); ray.rotateY(-a); ray.translate(x + Math.cos(a) * r * 0.85, y + Math.sin(a) * r * 0.85, z);
    b.add(ray, M.goldLight);
  }
}
function addBalustrade(b: Builder, M: MSet, hw: number, z0: number, z1: number, y: number, step = 2.6): void {
  addBox(b, M.trim, hw * 2, 0.2, 0.26, 0, y + 0.9, z1); addBox(b, M.trim, hw * 2, 0.2, 0.26, 0, y + 0.9, z0);
  addBox(b, M.trim, 0.26, 0.2, z1 - z0, hw, y + 0.9, (z0 + z1) / 2); addBox(b, M.trim, 0.26, 0.2, z1 - z0, -hw, y + 0.9, (z0 + z1) / 2);
  for (let x = -hw; x <= hw + 0.01; x += step) {
    addBox(b, M.white, 0.22, 0.9, 0.22, x, y, z1); addBox(b, M.white, 0.22, 0.9, 0.22, x, y, z0);
  }
  for (let z = z0; z <= z1 + 0.01; z += step) {
    addBox(b, M.white, 0.22, 0.9, 0.22, -hw, y, z); addBox(b, M.white, 0.22, 0.9, 0.22, hw, y, z);
  }
}
/** Detailed small tent turret at a corner. */
function addTurret(b: Builder, M: MSet, x: number, y0: number, z: number, half: number, tiltH: number, tentH: number): void {
  addBox(b, M.trim, half * 2, tiltH, half * 2, x, y0, z);
  addBox(b, M.white, half * 2 + 0.6, 0.42, half * 2 + 0.6, x, y0 + tiltH - 0.42, z);
  addPyramid(b, M.roof, half * 1.28, tentH, x, y0 + tiltH, z);
  addSphere(b, M.gold, 0.3, x, y0 + tiltH + tentH + 0.2, z, 10);
  addCyl(b, M.goldLight, 0.07, 0.07, tentH * 0.35, x, y0 + tiltH + tentH + 0.2, z, 8);
}
/** Rusticated base storey with vertical piers, cornice and arcuated windows. */
function addBase(b: Builder, M: MSet, hw: number, z0: number, z1: number, y0: number, y1: number, skirt: number): void {
  const d = z1 - z0, zc = (z0 + z1) / 2;
  addBox(b, M.granite, hw * 2 + 1.0, y1 - y0, d + 1.0, 0, y0, zc);
  addBox(b, M.granite, hw * 2 - 2.0, Math.abs(skirt), d - 2.0, 0, skirt, zc);
  addBox(b, M.trim, hw * 2 + 0.8, 0.7, d + 0.8, 0, y1 - 0.7, zc);
  // granite piers and tall base windows
  const cols = Math.max(3, Math.round(hw * 2 / 9));
  for (let k = 0; k <= cols; k++) {
    const x = -hw + k * (hw * 2 / cols);
    addBox(b, M.trim, 1.4, y1 - y0 - 1.2, 0.7, x, y0 + 0.4, z1 + 0.35);
    addBox(b, M.trim, 1.4, y1 - y0 - 1.2, 0.7, x, y0 + 0.4, z0 - 0.35);
  }
  for (let k = 0; k < cols; k++) {
    const x = -hw + (k + 0.5) * (hw * 2 / cols);
    addWin(b, M, 3.0, y1 - y0 - 4.2, x, y0 + 2.4, z1, 0, k % 3 === 0);
    addWin(b, M, 3.0, y1 - y0 - 4.2, x, y0 + 2.4, z0, PI);
  }
}

// ---------------------------------------------------------------- variant builder

function buildSisters(b: Builder, seed: number): void {
  const M = getMaterials();
  const variant = seed === 21 ? 0 : seed === 22 ? 1 : seed === 23 ? 2 : seed === 24 ? 3 : seed === 25 ? 4 : seed === 26 ? 5 : seed % 6;
  // Unscaled heights chosen so that the LANDMARKS entry `scale` produces real-world heights:
  // 21 Ukraina 206 m, 22 Kotelnicheskaya 176, 23 Kudrinskaya 194, 24 Leningradskaya 159,
  // 25 MFA 172, 26 Red Gates 138.
  const baseH = [217, 191, 226, 189, 181, 160][variant];
  const H = baseH;
  const SKIRT = -5;

  const L1 = H * 0.26, L2 = H * 0.47, L3 = H * 0.63, L4 = H * 0.75, L5 = H * 0.85, L6 = H * 0.9;
  const tiers: { hw: number; y0: number; y1: number }[] = [
    { hw: 26, y0: 0, y1: L1 },
    { hw: 21, y0: L1, y1: L2 },
    { hw: 16.5, y0: L2, y1: L3 },
    { hw: 12.5, y0: L3, y1: L4 },
    { hw: 8.8, y0: L4, y1: L5 },
    { hw: 5.8, y0: L5, y1: L6 },
  ];
  // Tie the core tower deeper into the base for wide variants; MFA has a slab instead.
  for (let i = 0; i < tiers.length; i++) {
    const t = tiers[i];
    addBox(b, M.wall, t.hw * 2, t.y1 - t.y0, t.hw * 2, 0, t.y0, 0);
    // Cornices and balustrades at each setback.
    addBox(b, M.trim, t.hw * 2 + 2.0, 0.95, t.hw * 2 + 2.0, 0, t.y1 - 0.95, 0);
    addBox(b, M.white, t.hw * 2 + 2.7, 0.45, t.hw * 2 + 2.7, 0, t.y1 - 0.42, 0);
    if (i < tiers.length - 1) {
      addBox(b, M.roof, t.hw * 2 + 0.8, 0.3, t.hw * 2 + 0.8, 0, t.y1 + 0.05, 0);
      addBalustrade(b, M, t.hw + 0.5, -t.hw - 0.8, t.hw + 0.8, t.y1 + 0.3);
    }
    // Corner pilasters ("ribs") and face pilasters.
    for (const sx of [-1, 1]) for (const sz of [-1, 1]) {
      addBox(b, M.trim, 2.2, t.y1 - t.y0 - 1.6, 2.2, sx * (t.hw - 0.7), t.y0 + 0.8, sz * (t.hw - 0.7));
    }
    const cols = Math.max(3, Math.round((t.hw * 2) / 8.2));
    if (i <= 3) for (let k = 0; k <= cols; k++) {
      const x = -t.hw + 1.0 + (k / cols) * (t.hw * 2 - 2.0);
      if (Math.abs(x) < 2.2) continue;
      addBox(b, M.trim, 0.8, t.y1 - t.y0 - 2.0, 0.4, x, t.y0 + 0.9, t.hw + 0.2);
      addBox(b, M.trim, 0.8, t.y1 - t.y0 - 2.0, 0.4, x, t.y0 + 0.9, -t.hw - 0.2);
    }
    // Window grids on all four faces.
    const fh = i === 0 ? (L1 - 10) / 3 : i === 1 ? 8.2 : 6.8;
    const rows = Math.max(1, Math.floor((t.y1 - t.y0 - 2.5) / fh));
    const ww = i === 0 ? 2.8 : 2.2, wh = i === 0 ? 4.8 : i === 1 ? 4.2 : 3.5;
    for (let r = 0; r < rows; r++) {
      const y = t.y0 + (i === 0 ? 9.5 : 2.2) + r * fh;
      if (y + wh > t.y1 - 1.3) continue;
      const n = Math.max(2, Math.round((t.hw * 2) / 7.4));
      for (let k = 0; k < n; k++) {
        const x = -t.hw + (k + 0.5) * ((t.hw * 2) / n);
        const warm = ((r * 5 + k * 3 + i + variant) % 10) === 0;
        addWin(b, M, ww, wh, x, y, t.hw, 0, warm);
        addWin(b, M, ww, wh, x, y, -t.hw, PI, warm);
        addWin(b, M, ww, wh, t.hw, y, x, PI / 2, warm);
        addWin(b, M, ww, wh, -t.hw, y, x, -PI / 2, warm);
      }
    }
  }

  // ---- base storey + grand entrance --------------------------------------
  addBase(b, M, 28, -28, 28, 0, 8.2, SKIRT);
  // Front portico: 4 columns + entablature + relief medallion + arch + steps.
  for (let k = 0; k < 4; k++) addColumn(b, M, -6.9 + k * 4.6, 2.0, 30.0, 8.6, 0.72);
  addBox(b, M.trim, 15.2, 0.8, 3.2, 0, 10.6, 29.6);
  addBox(b, M.wall, 14.2, 1.1, 2.6, 0, 11.4, 29.6);
  addBox(b, M.trim, 16.2, 0.6, 3.8, 0, 12.5, 29.6);
  const med = new THREE.CylinderGeometry(0.95, 0.95, 0.24, 20); med.rotateX(PI / 2); med.translate(0, 11.95, 31.0); b.add(med, M.bronze);
  addArch(b, M.white, 5.4, 8.2, 0, 2.0, 28.15, 0, 0.35);
  addArch(b, M.glassWarm, 4.2, 7.1, 0, 2.2, 28.5, 0, 0.12);
  for (let k = 0; k < 5; k++) addBox(b, M.granite, 21 - k * 0.7, 0.45, 1.3, 0, 2.0 - (k + 1) * 0.45, 31.4 + k * 1.05);
  for (const sx of [-1, 1]) {
    addBox(b, M.granite, 3.0, 4.2, 3.0, sx * 12.6, 0, 31.4);
    addBronzeFigure(b, M, sx * 12.6, 4.2, 31.4, 1.25);
    addBronzeFigure(b, M, sx * (tiers[1].hw - 1.1), L2 + 0.5, (tiers[1].hw - 1.1), 1.0);
    addBronzeFigure(b, M, sx * (tiers[1].hw - 1.1), L2 + 0.5, -(tiers[1].hw - 1.1), 1.0);
  }

  // ---- variant-specific silhouettes --------------------------------------
  if (variant === 0) {
    // Hotel Ukraina: long symmetrical side wings with end pavilions and low turrets.
    for (const sx of [-1, 1]) {
      addBox(b, M.wall, 26, H * 0.27, 40, sx * 41.5, 0, 2);
      addBox(b, M.granite, 27, 6.2, 41, sx * 41.5, 0, 2);
      addBox(b, M.granite, 24, SKIRT, 38, sx * 41.5, SKIRT, 2);
      addBox(b, M.wall, 20, H * 0.045, 32, sx * 41.5, H * 0.27, 2);
      addBox(b, M.trim, 27, 0.75, 41, sx * 41.5, H * 0.27 - 0.75, 2);
      addBox(b, M.trim, 27.6, 0.5, 41.6, sx * 41.5, H * 0.27 - 0.1, 2);
      for (let k = 0; k < 3; k++) for (let r = 0; r < 5; r++) {
        addWin(b, M, 2.4, 4.0, sx * (35 + k * 7), 9 + r * 8.0, 22.05, 0, (k + r) % 7 === 0);
        addWin(b, M, 2.4, 4.0, sx * (35 + k * 7), 9 + r * 8.0, -18.05, PI, (k + r) % 8 === 0);
      }
      for (let k = 0; k < 5; k++) for (let r = 0; r < 5; r++) addWin(b, M, 2.3, 3.8, sx * 54.55, 9 + r * 8.0, -14 + k * 8, sx * PI / 2);
      // End pavilion with tent turret.
      addBox(b, M.wall, 16, H * 0.31, 16, sx * 58.5, 0, 24);
      addBox(b, M.granite, 17, 5.5, 17, sx * 58.5, 0, 24);
      addBox(b, M.trim, 16.8, 0.7, 16.8, sx * 58.5, H * 0.31 - 0.7, 24);
      addTurret(b, M, sx * 58.5, H * 0.31, 24, 5.6, 3.6, 9.5);
      for (const sy of [-1, 1]) addBox(b, M.trim, 5.5, 10.5, 42, sx * 41.5, H * 0.19, 2 + sy * 20);
    }
    addBox(b, M.wall, 22, H * 0.18, 24, 0, 0, -35);
    addBox(b, M.trim, 23, 0.7, 25, 0, H * 0.18 - 0.7, -35);
  } else if (variant === 1) {
    // Kotelnicheskaya: long residential wings + corner turrets on shoulder pavilions.
    for (const sx of [-1, 1]) {
      addBox(b, M.wall, 42, H * 0.22, 20, sx * 48, 0, 0);
      addBox(b, M.granite, 43, 5.8, 21, sx * 48, 0, 0);
      addBox(b, M.granite, 40, SKIRT, 18, sx * 48, SKIRT, 0);
      addBox(b, M.trim, 43, 0.7, 21, sx * 48, H * 0.22 - 0.7, 0);
      addBox(b, M.trim, 43.6, 0.45, 21.6, sx * 48, H * 0.22 - 0.1, 0);
      addBalustrade(b, M, 21.2, -10.6, 10.6, H * 0.22 + 0.2, 3.0);
      for (let k = 0; k < 5; k++) for (let r = 0; r < 4; r++) {
        addWin(b, M, 2.3, 3.8, sx * (31 + k * 8), 8.5 + r * 7.8, 10.05, 0, (k + r) % 8 === 0);
        addWin(b, M, 2.3, 3.8, sx * (31 + k * 8), 8.5 + r * 7.8, -10.05, PI, (k + r) % 9 === 0);
      }
      // Shoulder pavilions with corner turrets (front only on Kotelnicheskaya).
      addBox(b, M.wall, 16, H * 0.29, 17, sx * 24.5, 0, 21);
      addBox(b, M.granite, 17, 5.8, 18, sx * 24.5, 0, 21);
      addBox(b, M.trim, 16.8, 0.7, 17.8, sx * 24.5, H * 0.29 - 0.7, 21);
      addTurret(b, M, sx * 24.5, H * 0.29, 21, 5.8, 3.8, 10.5);
      addBox(b, M.wall, 20, H * 0.16, 26, 0, 0, -35);
      addBox(b, M.trim, 21, 0.6, 27, 0, H * 0.16 - 0.6, -35);
      addTurret(b, M, 0, H * 0.16, -35, 5.0, 3.2, 8.0);
    }
  } else if (variant === 2) {
    // Kudrinskaya: 4 prominent tier-corner turrets + side wings + front portico towers.
    for (const sx of [-1, 1]) {
      addBox(b, M.wall, 22, H * 0.24, 32, sx * 32, 0, 2);
      addBox(b, M.granite, 23, 5.8, 33, sx * 32, 0, 2);
      addBox(b, M.granite, 20, SKIRT, 30, sx * 32, SKIRT, 2);
      addBox(b, M.trim, 23, 0.7, 33, sx * 32, H * 0.24 - 0.7, 2);
      addBox(b, M.trim, 23.6, 0.45, 33.6, sx * 32, H * 0.24 - 0.1, 2);
      for (const sz of [-1, 1]) {
        addTurret(b, M, sx * (tiers[1].hw - 1.2), L2, sz * (tiers[1].hw - 1.2), 4.6, H * 0.06, H * 0.055);
        addTurret(b, M, sx * 42.2, H * 0.24, 2 + sz * 15.2, 4.4, H * 0.05, H * 0.05);
      }
      for (let k = 0; k < 4; k++) for (let r = 0; r < 4; r++) {
        addWin(b, M, 2.3, 3.9, sx * 26.6, 8.5 + r * 8.6, -6 + k * 6.2, 0);
        addWin(b, M, 2.3, 3.9, sx * 37.5, 8.5 + r * 8.6, 2 + (k % 2) * 10, sx * PI / 2);
      }
      // Front entrance wing/pavilion.
      addBox(b, M.wall, 12, H * 0.17, 12, sx * 17, 0, 28.5);
      addBox(b, M.granite, 13, 5.0, 13, sx * 17, 0, 28.5);
      addBox(b, M.trim, 12.8, 0.6, 12.8, sx * 17, H * 0.17 - 0.6, 28.5);
      addTurret(b, M, sx * 17, H * 0.17, 28.5, 4.2, 3.0, 7.5);
    }
  } else if (variant === 3) {
    // Hotel Leningradskaya: compact tower with crenellated wings + corner pavilions.
    for (const sx of [-1, 1]) {
      addBox(b, M.wall, 17, H * 0.2, 26, sx * 30, 0, 0);
      addBox(b, M.granite, 18, 5.6, 27, sx * 30, 0, 0);
      addBox(b, M.granite, 15, SKIRT, 24, sx * 30, SKIRT, 0);
      addBox(b, M.trim, 18, 0.65, 27, sx * 30, H * 0.2 - 0.65, 0);
      // Crenellated parapet along the wing roof.
      for (let k = 0; k < 8; k++) {
        addBox(b, M.trim, 1.3, 0.8, 1.7, sx * (22 + k * 2.4), H * 0.2, 12.6);
        addBox(b, M.trim, 1.3, 0.8, 1.7, sx * (22 + k * 2.4), H * 0.2, -12.6);
      }
      addTurret(b, M, sx * 26.5, L2, 17.8, 4.4, H * 0.055, H * 0.05);
      addTurret(b, M, sx * 26.5, L2, -17.8, 4.4, H * 0.055, H * 0.05);
      addBox(b, M.wall, 20, H * 0.15, 18, 0, 0, -33);
      addBox(b, M.trim, 21, 0.6, 19, 0, H * 0.15 - 0.6, -33);
      for (let k = 0; k < 3; k++) for (let r = 0; r < 3; r++) addWin(b, M, 2.3, 3.7, sx * 24 + (k - 1) * 5.0, 8.5 + r * 8.0, 13.05, 0, (k + r) % 6 === 0);
    }
    // Low shoulder blocks flanking the tower front.
    for (const sx of [-1, 1]) {
      addBox(b, M.wall, 9, H * 0.12, 14, sx * 18.5, 0, 19);
      addBox(b, M.granite, 10, 4.6, 15, sx * 18.5, 0, 19);
      addBox(b, M.trim, 9.7, 0.55, 14.7, sx * 18.5, H * 0.12 - 0.55, 19);
    }
  } else if (variant === 4) {
    // Ministry of Foreign Affairs: wide monumental slab with a central stepped tower + spire.
    addBox(b, M.wall, 88, H * 0.32, 34, 0, 0, 0);
    addBox(b, M.granite, 89, 6.5, 35, 0, 0, 0);
    addBox(b, M.granite, 84, SKIRT, 32, 0, SKIRT, 0);
    addBox(b, M.trim, 90, 0.9, 36, 0, H * 0.32 - 0.9, 0);
    addBox(b, M.trim, 91.2, 0.6, 37.2, 0, H * 0.32 - 0.1, 0);
    addBox(b, M.roof, 88.5, 0.35, 34.5, 0, H * 0.32 + 0.4, 0);
    // stepped shoulders above the slab
    addBox(b, M.wall, 58, H * 0.045, 30, 0, H * 0.32, 0);
    addBox(b, M.trim, 59.2, 0.7, 31.2, 0, H * 0.32 + H * 0.045 - 0.7, 0);
    for (const sx of [-1, 1]) {
      // corner pylons
      addBox(b, M.wall, 11, H * 0.38, 13, sx * 37, 0, 3);
      addBox(b, M.granite, 12, 5.8, 14, sx * 37, 0, 3);
      addBox(b, M.trim, 11.8, 0.7, 13.8, sx * 37, H * 0.38 - 0.7, 3);
      addPyramid(b, M.roof, 5.8, H * 0.035, sx * 37, H * 0.38, 3);
      addSphere(b, M.gold, 0.32, sx * 37, H * 0.38 + H * 0.035 + 0.2, 3, 10);
    }
    // Windows across the long slab (two faces)
    for (let k = 0; k < 17; k++) {
      const x = -40 + k * 5.0;
      for (let r = 0; r < 7; r++) {
        addWin(b, M, 2.5, 3.9, x, 9 + r * 7.4, 17.05, 0, (k + r) % 11 === 0);
        addWin(b, M, 2.5, 3.9, x, 9 + r * 7.4, -17.05, PI, (k + r) % 12 === 0);
      }
    }
    for (let k = 0; k < 3; k++) for (let r = 0; r < 4; r++) addWin(b, M, 2.3, 3.8, 42.05, 9 + r * 8.4, -9 + k * 9, PI / 2);
    // Side end facade windows.
    for (let k = 0; k < 7; k++) for (let r = 0; r < 7; r++) addWin(b, M, 2.4, 3.8, -40 + k * 5.0, 9 + r * 7.4, 0, 0);
  } else {
    // Red Gates: T-shaped tower with side wings + rear wing and corner turrets.
    for (const sx of [-1, 1]) {
      addBox(b, M.wall, 26, H * 0.25, 30, sx * 37, 0, 0);
      addBox(b, M.granite, 27, 5.8, 31, sx * 37, 0, 0);
      addBox(b, M.granite, 24, SKIRT, 28, sx * 37, SKIRT, 0);
      addBox(b, M.trim, 27, 0.7, 31, sx * 37, H * 0.25 - 0.7, 0);
      addBox(b, M.trim, 27.6, 0.45, 31.6, sx * 37, H * 0.25 - 0.1, 0);
      addTurret(b, M, sx * 46.5, H * 0.25, 0, 4.8, 3.2, 8.5);
      for (let k = 0; k < 3; k++) for (let r = 0; r < 4; r++) {
        addWin(b, M, 2.4, 3.8, sx * (31 + k * 7), 8.5 + r * 8.0, 15.05, 0);
        addWin(b, M, 2.4, 3.8, sx * (31 + k * 7), 8.5 + r * 8.0, -15.05, PI);
      }
    }
    addBox(b, M.wall, 26, H * 0.2, 30, 0, 0, -38);
    addBox(b, M.granite, 27, 5.4, 31, 0, 0, -38);
    addBox(b, M.trim, 27, 0.6, 31, 0, H * 0.2 - 0.6, -38);
    addTurret(b, M, 0, H * 0.2, -38, 5.2, 3.2, 8.0);
    for (let k = 0; k < 3; k++) for (let r = 0; r < 3; r++) addWin(b, M, 2.3, 3.7, -8 + k * 8, 8 + r * 8.0, -53.05, PI);
  }

  // ---- turrets on the second/third tier corners (common) ------------------
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) {
    addTurret(b, M, sx * (tiers[2].hw - 0.8), L3, sz * (tiers[2].hw - 0.8), 3.5, H * 0.04, H * 0.055);
    addTurret(b, M, sx * (tiers[3].hw - 0.7), L4, sz * (tiers[3].hw - 0.7), 2.8, H * 0.032, H * 0.04);
  }

  // ---- octagonal drum, ribbed spire, gold star ---------------------------
  addCyl(b, M.trim, 5.0, 6.6, 3.6, 0, L6, 0, 24);
  addCyl(b, M.white, 6.9, 6.9, 0.55, 0, L6 - 0.1, 0, 24);
  addCyl(b, M.trim, 3.6, 5.0, 2.4, 0, L6 + 3.6, 0, 24);
  const starR = Math.max(4.2, H * 0.03);
  const spireH = H - L6 - 6.0 - starR - 1.4;
  addCone(b, M.trim, 3.9, spireH, 0, L6 + 6.0, 0, 24);
  for (let k = 0; k < 8; k++) {
    const a = (k / 8) * TAU;
    const rib = new THREE.BoxGeometry(0.14, spireH * 0.95, 0.14);
    rib.rotateZ(0.11 * Math.sin(a)); rib.rotateX(-0.11 * Math.cos(a));
    rib.translate(Math.sin(a) * 1.75, L6 + 6.0 + spireH / 2, Math.cos(a) * 1.75);
    b.add(rib, M.white);
  }
  addSphere(b, M.gold, 0.65, 0, H - starR - 1.0, 0, 14);
  addCyl(b, M.goldLight, 0.09, 0.22, 1.6, 0, H - starR - 0.8, 0, 8);
  addStar(b, M, starR, 0, H - starR * 0.72, 0, PI / 10);
}

export function createSevenSisters(opts: SevenSistersOptions = {}): THREE.Group {
  const seed = opts.seed === undefined ? 21 : (Number(opts.seed) >>> 0);
  const b = new Builder();
  buildSisters(b, seed);
  const group = b.finish('sevenSisters');
  group.userData.kind = 'sevenSisters';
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

export const SEVEN_SISTERS_APPROX_HEIGHT = 218;
