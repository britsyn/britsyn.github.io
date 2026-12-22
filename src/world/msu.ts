/* BIKE MOSCOW 2.0 — Moscow State University main building (Главное здание МГУ).
 *
 * High-fidelity Stalinist skyscraper rebuild: seven stepped central tiers with corner
 * pilasters, cornices, balustrades, bronze sculpture groups and window grids; front and
 * rear wings with end towers and gold-star spires; eight-column giant portico with pediment,
 * relief medallion and grand stairs; octagonal drum, ribbed 60 m spire and radiating gold star.
 * Footprint ~ 182 x 250 m, height ~ 300 m (matches the original landmark slot).
 * Materials use lm_* names for the CC0 Poly Haven photo-PBR pass; a 10 m granite
 * foundation skirt embeds the base into the Kremlin-hill / Vorobyovy Gory slope.
 */

import * as THREE from 'three';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';

const PI = Math.PI;
const TAU = Math.PI * 2;
const SEG = 20;

export interface MsuOptions { seed?: number; scale?: number; }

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
      if (!merged) throw new Error('MSU geometry merge failed: ' + name);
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
    wall: std('lm_ochre', 0xc9a05a, { roughness: 0.9 }),
    trim: std('lm_stalinLight', 0xeadfc4, { roughness: 0.84 }),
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
function addCyl(b: Builder, mat: THREE.Material, rTop: number, rBot: number, h: number, x: number, y0: number, z: number, seg = SEG): void {
  const g = new THREE.CylinderGeometry(rTop, rBot, h, seg, 2, false); g.translate(x, y0 + h / 2, z); b.add(g, mat);
}
function addCone(b: Builder, mat: THREE.Material, r: number, h: number, x: number, y0: number, z: number, seg = 16): void {
  const g = new THREE.ConeGeometry(r, h, seg, 1, false); g.translate(x, y0 + h / 2, z); b.add(g, mat);
}
function addSphere(b: Builder, mat: THREE.Material, r: number, x: number, y: number, z: number, seg = 16): void {
  const g = new THREE.SphereGeometry(r, seg, Math.max(8, Math.round(seg * 0.66))); g.translate(x, y, z); b.add(g, mat);
}
function addPyramid(b: Builder, mat: THREE.Material, halfW: number, h: number, x: number, y0: number, z: number): void {
  const g = new THREE.ConeGeometry(halfW * Math.SQRT2, h, 4, 1, false); g.rotateY(PI / 4); g.translate(x, y0 + h / 2, z); b.add(g, mat);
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
/** Window = stone frame + glass pane + sill + lintel (3-4 boxes, 36-48 tris). */
function addWin(b: Builder, M: MSet, w: number, h: number, x: number, y0: number, z: number, yaw = 0, warm = false): void {
  const nx = Math.sin(yaw), nz = Math.cos(yaw);
  addBox(b, M.trim, w + 0.85, h + 0.85, 0.26, x + nx * 0.02, y0 - 0.42, z + nz * 0.02);
  addBox(b, warm ? M.glassWarm : M.glass, w, h, 0.14, x + nx * 0.2, y0, z + nz * 0.2);
  // vertical mullion + sill
  addBox(b, M.white, 0.12, h, 0.1, x + nx * 0.29, y0, z + nz * 0.29);
  addBox(b, M.white, w + 1.25, 0.28, 0.55, x + nx * 0.22, y0 - 0.7, z + nz * 0.22);
}
function addColumn(b: Builder, M: MSet, x: number, y0: number, z: number, h: number, r: number): void {
  addBox(b, M.trim, r * 2.6, 0.55, r * 2.6, x, y0, z);
  addCyl(b, M.trim, r * 1.25, r * 1.4, 0.34, x, y0 + 0.55, z);
  addCyl(b, M.trim, r * 0.86, r, h - 1.6, x, y0 + 0.9, z);
  addCyl(b, M.trim, r * 1.3, r * 0.88, 0.38, x, y0 + h - 0.7, z);
  addBox(b, M.white, r * 2.6, 0.42, r * 2.6, x, y0 + h - 0.32, z);
}
/** Bronze sculpture figure (stylised) for tier corners and pylons. */
function addStatue(b: Builder, M: MSet, x: number, y0: number, z: number, s = 1): void {
  addBox(b, M.granite, 2.4 * s, 1.1 * s, 2.4 * s, x, y0, z);
  addCyl(b, M.bronze, 0.42 * s, 0.62 * s, 2.6 * s, x, y0 + 1.1 * s, z, 12);
  addSphere(b, M.bronze, 0.42 * s, x, y0 + 4.0 * s, z, 12);
  // raised arm / attribute
  const arm = new THREE.BoxGeometry(0.28 * s, 1.6 * s, 0.3 * s); arm.rotateZ(0.5); arm.translate(x + 0.65 * s, y0 + 3.4 * s, z); b.add(arm, M.bronze);
  addBox(b, M.bronze, 0.26 * s, 1.8 * s, 0.3 * s, x - 0.6 * s, y0 + 1.4 * s, z);
}
/** Gold five-pointed tower star with radiating rays. */
function addStar(b: Builder, M: MSet, r: number, x: number, y: number, z: number, yaw = 0): void {
  const core = new THREE.OctahedronGeometry(r * 0.62, 0); core.rotateY(PI / 4); core.translate(x, y, z); b.add(core, M.gold);
  for (let k = 0; k < 5; k++) {
    const a = (k / 5) * TAU + yaw;
    const ray = new THREE.ConeGeometry(r * 0.22, r * 0.95, 6);
    ray.rotateZ(PI / 2); ray.rotateY(-a); ray.translate(x + Math.cos(a) * r * 0.85, y + Math.sin(a) * r * 0.85, z);
    b.add(ray, M.goldLight);
  }
}
/** Balustrade around a rectangular roof edge. */
function addBalustrade(b: Builder, M: MSet, hw: number, z0: number, z1: number, y: number, step = 2.4): void {
  const x0 = -hw, x1 = hw;
  // rails
  addBox(b, M.trim, x1 - x0, 0.22, 0.28, 0, y + 0.95, z1); addBox(b, M.trim, x1 - x0, 0.22, 0.28, 0, y + 0.95, z0);
  addBox(b, M.trim, 0.28, 0.22, z1 - z0, x1, y + 0.95, (z0 + z1) / 2); addBox(b, M.trim, 0.28, 0.22, z1 - z0, x0, y + 0.95, (z0 + z1) / 2);
  for (let x = x0; x <= x1 + 0.01; x += step) {
    addBox(b, M.white, 0.24, 0.95, 0.24, x, y, z1); addBox(b, M.white, 0.24, 0.95, 0.24, x, y, z0);
  }
  for (let z = z0; z <= z1 + 0.01; z += step) {
    addBox(b, M.white, 0.24, 0.95, 0.24, x0, y, z); addBox(b, M.white, 0.24, 0.95, 0.24, x1, y, z);
  }
}

// ---------------------------------------------------------------- the building

function buildMsu(b: Builder): void {
  const M = getMaterials();
  const SKIRT = -10; // granite foundation embedded in the Vorobyovy Gory slope

  // ---- central tower tiers ----------------------------------------------
  type Tier = { hw: number; z0: number; z1: number; y0: number; y1: number };
  const tiers: Tier[] = [
    { hw: 31, z0: -44, z1: 34, y0: 0, y1: 78 },
    { hw: 26.5, z0: -37, z1: 27, y0: 78, y1: 126 },
    { hw: 22, z0: -31, z1: 21, y0: 126, y1: 166 },
    { hw: 17.5, z0: -25, z1: 15, y0: 166, y1: 198 },
    { hw: 13.5, z0: -20, z1: 10, y0: 198, y1: 226 },
    { hw: 9.5, z0: -15, z1: 5, y0: 226, y1: 248 },
    { hw: 6.5, z0: -11, z1: 1, y0: 248, y1: 264 },
  ];
  for (let i = 0; i < tiers.length; i++) {
    const t = tiers[i];
    const w = t.hw * 2, d = t.z1 - t.z0, zc = (t.z0 + t.z1) / 2;
    // Main brick/stucco massing.
    addBox(b, M.wall, w, t.y1 - t.y0, d, 0, t.y0, zc);
    // Rusticated granite base on tier 0, plus a deep foundation skirt.
    if (i === 0) {
      addBox(b, M.granite, w + 1.4, 6.5, d + 1.4, 0, 0, zc);
      addBox(b, M.granite, w - 2.0, -SKIRT, d - 2.0, 0, SKIRT, zc);
    }
    // Heavy cornices: dark accent band + pale projecting slab + dentil/corbel row.
    addBox(b, M.trim, w + 1.2, i === 0 ? 1.6 : 1.0, d + 1.2, 0, t.y0, zc);
    addBox(b, M.trim, w + 2.4, 1.15, d + 2.4, 0, t.y1 - 1.15, zc);
    addBox(b, M.white, w + 3.0, 0.55, d + 3.0, 0, t.y1 - 0.5, zc);
    if (i < tiers.length - 1) {
      // roof terrace + balustrade between setbacks
      addBox(b, M.roof, w + 1.0, 0.35, d + 1.0, 0, t.y1 + 0.05, zc);
      addBalustrade(b, M, t.hw + 0.6, t.z0 - 0.9, t.z1 + 0.9, t.y1 + 0.3);
    }
    // Corner ribs and vertical pilaster strips on the four faces.
    for (const sx of [-1, 1]) for (const sz of [-1, 1]) {
      addBox(b, M.trim, 2.6, t.y1 - t.y0 - 1.8, 2.6, sx * (t.hw - 0.8), t.y0 + 0.9, zc + sz * (d / 2 - 0.8));
    }
    const cols = Math.max(3, Math.round(w / 8.5));
    for (let k = 0; k <= cols; k++) {
      const x = -t.hw + 1.4 + (k / cols) * (w - 2.8);
      if (Math.abs(x) < 2.2) continue;
      addBox(b, M.trim, 0.9, t.y1 - t.y0 - 2.2, 0.45, x, t.y0 + 1.0, t.z1 + 0.22);
      addBox(b, M.trim, 0.9, t.y1 - t.y0 - 2.2, 0.45, x, t.y0 + 1.0, t.z0 - 0.22);
    }
    // Window rows on all four faces.
    const floorH = i === 0 ? 10.5 : i === 1 ? 8.6 : 7.0;
    const rows = Math.max(1, Math.floor((t.y1 - t.y0 - 3) / floorH));
    const winW = i === 0 ? 3.1 : 2.5, winH = i === 0 ? 5.6 : i === 1 ? 4.6 : 3.8;
    for (let r = 0; r < rows; r++) {
      const y = t.y0 + 2.2 + r * floorH;
      if (y + winH > t.y1 - 1.2) continue;
      for (let k = 0; k < cols; k++) {
        const x = -t.hw + (k + 0.5) * (w / cols);
        const warm = ((r * 7 + k * 3 + i) % 11) === 0;
        addWin(b, M, winW, winH, x, y, t.z1, 0, warm);
        addWin(b, M, winW, winH, x, y, t.z0, PI, warm);
      }
      const zcols = Math.max(3, Math.round(d / 8.5));
      for (let k = 0; k < zcols; k++) {
        const z = t.z0 + (k + 0.5) * (d / zcols);
        if (Math.abs(z - (-6)) < 3.5 && i === 0) continue;
        addWin(b, M, winW * 0.95, winH, t.hw, y, z, PI / 2);
        addWin(b, M, winW * 0.95, winH, -t.hw, y, z, -PI / 2);
      }
    }
  }

  // ---- corner turrets and sculpture groups on the upper tiers ------------
  const turretTiers: [number, number, number, number][] = [
    [2, 26.2, 126, 5.2], [3, 21.7, 166, 4.6], [4, 17.6, 198, 3.8], [5, 13.5, 226, 3.0],
  ];
  for (const [idx, off, y0, size] of turretTiers) {
    const t = tiers[idx];
    const zc = (t.z0 + t.z1) / 2;
    for (const sx of [-1, 1]) for (const sz of [-1, 1]) {
      const cx = sx * off, cz = zc + sz * (t.z1 - t.z0) / 2 + sz * -1.2;
      addBox(b, M.trim, size, 8.5, size, cx, y0, cz);
      addBox(b, M.white, size + 0.6, 0.5, size + 0.6, cx, y0 + 8.3, cz);
      addPyramid(b, M.roof, size * 0.66, 4.6, cx, y0 + 8.8, cz);
      addCone(b, M.gold, 0.22, 2.6, cx, y0 + 13.4, cz, 10);
      addSphere(b, M.gold, 0.34, cx, y0 + 15.8, cz, 12);
    }
  }
  // Bronze sculpture groups at the corners of the first terrace.
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) {
    addStatue(b, M, sx * (tiers[1].hw - 1.2), 126.6, (tiers[1].z0 + tiers[1].z1) / 2 + sz * ((tiers[1].z1 - tiers[1].z0) / 2 - 1.2), 1.05);
  }

  // ---- grand front portico (tower base, +Z) -------------------------------
  const PZ = 34;
  addBox(b, M.granite, 43, 2.2, 8.0, 0, 0, PZ + 3.2);
  addBox(b, M.wall, 37, 13.5, 3.4, 0, 2.0, PZ + 1.4);
  for (let k = 0; k < 8; k++) {
    const cx = -15.4 + k * 4.4;
    addColumn(b, M, cx, 2.2, PZ + 4.4, 24.5, 1.15);
  }
  // Portico entablature, frieze panels and pediment.
  addBox(b, M.trim, 38.6, 1.0, 5.2, 0, 26.7, PZ + 3.6);
  addBox(b, M.wall, 37.4, 1.8, 4.4, 0, 27.7, PZ + 3.6);
  for (let k = 0; k < 7; k++) addBox(b, M.trim, 3.6, 0.9, 0.32, -13.8 + k * 4.6, 28.1, PZ + 5.8);
  addBox(b, M.trim, 40.2, 1.0, 6.2, 0, 29.5, PZ + 3.6);
  // Pediment triangle.
  const ped = new THREE.Shape(); ped.moveTo(-19.5, 0); ped.lineTo(19.5, 0); ped.lineTo(0, 5.4); ped.closePath();
  const pg = new THREE.ExtrudeGeometry(ped, { depth: 4.0, bevelEnabled: false, curveSegments: 1 }); pg.translate(0, 30.5, PZ + 1.6); b.add(pg, M.trim);
  // Tympanum relief: bronze medallion with gold star.
  const med = new THREE.CylinderGeometry(1.55, 1.55, 0.32, 26); med.rotateX(PI / 2); med.translate(0, 32.6, PZ + 5.7); b.add(med, M.bronze);
  addStar(b, M, 1.15, 0, 32.6, PZ + 6.0, PI / 10);
  for (const sx of [-1, 1]) {
    addBox(b, M.trim, 1.7, 1.0, 1.6, sx * 18.7, 30.2, PZ + 3.6);
    addSphere(b, M.bronze, 0.62, sx * 18.7, 31.9, PZ + 3.6, 14);
  }
  // Grand arched entrance behind the columns + bronze doors.
  addArch(b, M.white, 9.0, 14.5, 0, 2.2, PZ + 3.12, 0, 0.45);
  addArch(b, M.glassWarm, 7.6, 13.2, 0, 2.4, PZ + 3.55, 0, 0.16);
  addBox(b, M.trim, 0.3, 13.0, 0.2, 0, 2.5, PZ + 3.78);
  for (const yy of [8.0, 11.0]) addBox(b, M.trim, 7.6, 0.2, 0.2, 0, yy, PZ + 3.78);
  // Monumental stairs: 12 wide granite steps descending toward the esplanade.
  for (let k = 0; k < 12; k++) {
    addBox(b, M.granite, 48 - k * 0.8, 0.55, 2.0, 0, 2.0 - (k + 1) * 0.55, PZ + 9.0 + k * 1.55);
  }
  // Flanking granite pylons with bronze statues.
  for (const sx of [-1, 1]) {
    addBox(b, M.granite, 6.0, 7.0, 6.0, sx * 26.0, 0, PZ + 9.5);
    addBox(b, M.trim, 6.6, 0.7, 6.6, sx * 26.0, 6.6, PZ + 9.5);
    addStatue(b, M, sx * 26.0, 7.3, PZ + 9.5, 1.55);
  }

  // ---- front wings (x = ±30..90, z = -18..118) ----------------------------
  for (const sx of [-1, 1]) {
    const wx = sx * 59, wLen = 58, wDepth = 134, wZ = 49.5, wH = 46;
    addBox(b, M.wall, wLen, wH, wDepth, wx, 0, wZ);
    addBox(b, M.granite, wLen + 0.8, 6.0, wDepth + 0.8, wx, 0, wZ);
    addBox(b, M.granite, wLen - 2, -SKIRT, wDepth - 2, wx, SKIRT, wZ);
    // stepped upper attic over the inner half
    addBox(b, M.wall, 40, 12, 86, sx * 53, wH, wZ + 8);
    addBox(b, M.trim, 41.2, 1.1, 87.2, sx * 53, wH + 11, wZ + 8);
    addBox(b, M.trim, 42, 0.6, 88, sx * 53, wH + 12.1, wZ + 8);
    addBox(b, M.roof, 40.6, 0.3, 86.6, sx * 53, wH + 12.7, wZ + 8);
    // cornices + parapet
    addBox(b, M.trim, wLen + 1.2, 0.7, wDepth + 1.2, wx, wH - 1.3, wZ);
    addBox(b, M.trim, wLen + 1.8, 1.1, wDepth + 1.8, wx, wH - 0.6, wZ);
    addBox(b, M.roof, wLen + 0.4, 0.3, wDepth + 0.4, wx, wH + 0.15, wZ);
    addBalustrade(b, M, wLen / 2 + 0.4, wZ - wDepth / 2 - 0.6, wZ + wDepth / 2 + 0.6, wH + 0.45);
    // vertical pilaster strips + windows on the long outer face (x = ±88)
    const outerX = wx + sx * (wLen / 2);
    for (let k = 0; k < 12; k++) {
      const z = wZ - wDepth / 2 + 6 + k * 11.2;
      addBox(b, M.trim, 0.55, wH - 7.5, 1.3, outerX + sx * 0.22, 6.6, z + 5.3);
      for (let r = 0; r < 5; r++) addWin(b, M, 2.5, 4.1, outerX, 7.4 + r * 7.4, z, sx * PI / 2, (k + r) % 9 === 0);
    }
    // south end face (z = 116.5)
    for (let k = 0; k < 6; k++) {
      const x = sx * (34 + k * 9.6);
      addBox(b, M.trim, 1.0, wH - 7.5, 0.5, x + sx * 4.6, 6.6, wZ + wDepth / 2 + 0.22);
      for (let r = 0; r < 5; r++) addWin(b, M, 2.5, 4.1, x, 7.4 + r * 7.4, wZ + wDepth / 2, 0, (k + r) % 8 === 0);
    }
    // inner long face toward the courtyard (x = ±30)
    const innerX = wx - sx * (wLen / 2);
    for (let k = 0; k < 10; k++) {
      const z = wZ - wDepth / 2 + 8 + k * 12.5;
      for (let r = 0; r < 5; r++) addWin(b, M, 2.3, 3.9, innerX, 7.4 + r * 7.4, z, -sx * PI / 2);
    }
    // front corner tower at the wing end (x = ±80, z = 100)
    const tx = sx * 80, tz = 99;
    addBox(b, M.wall, 17, 70, 17, tx, 0, tz);
    addBox(b, M.granite, 17.8, 6.0, 17.8, tx, 0, tz);
    addBox(b, M.granite, 15, -SKIRT, 15, tx, SKIRT, tz);
    addBox(b, M.trim, 18.2, 1.2, 18.2, tx, 68.6, tz);
    addBox(b, M.wall, 13, 16, 13, tx, 70, tz);
    addBox(b, M.trim, 14, 1.0, 14, tx, 85.4, tz);
    addBox(b, M.wall, 9, 12, 9, tx, 86.4, tz);
    addBox(b, M.trim, 9.8, 0.8, 9.8, tx, 97.8, tz);
    addCyl(b, M.trim, 4.2, 6.0, 4.0, tx, 98.6, tz, 16);
    addCone(b, M.trim, 5.4, 14.5, tx, 102.6, tz, 16);
    addSphere(b, M.gold, 0.7, tx, 117.6, tz, 12);
    addCyl(b, M.goldLight, 0.12, 0.12, 5.0, tx, 117.6, tz, 8);
    for (const dx of [-4.2, 4.2]) for (let r = 0; r < 6; r++) {
      addWin(b, M, 2.1, 3.7, tx + dx, 8 + r * 10.2, tz + 8.55, 0, (r + dx) % 7 === 0);
      addWin(b, M, 2.1, 3.7, tx + dx, 8 + r * 10.2, tz - 8.55, PI);
    }
    for (const dz of [-4.2, 4.2]) for (let r = 0; r < 6; r++) {
      addWin(b, M, 2.1, 3.7, tx + sx * 8.55, 8 + r * 10.2, tz + dz, sx * PI / 2);
    }
  }

  // ---- rear wings (x = ±31..73, z = -125..-44) ----------------------------
  for (const sx of [-1, 1]) {
    const wx = sx * 51, wLen = 40, wDepth = 94, wZ = -77.5, wH = 38;
    addBox(b, M.wall, wLen, wH, wDepth, wx, 0, wZ);
    addBox(b, M.granite, wLen + 0.8, 5.5, wDepth + 0.8, wx, 0, wZ);
    addBox(b, M.granite, wLen - 2, -SKIRT, wDepth - 2, wx, SKIRT, wZ);
    addBox(b, M.wall, 28, 8, 66, wx, wH, wZ);
    addBox(b, M.trim, 29.2, 0.9, 67.2, wx, wH + 8, wZ);
    addBox(b, M.trim, 41, 0.7, 95, wx, wH - 1.3, wZ);
    addBox(b, M.trim, 41.6, 1.0, 95.6, wx, wH - 0.6, wZ);
    addBox(b, M.roof, 40.4, 0.3, 94.4, wx, wH + 0.15, wZ);
    addBalustrade(b, M, wLen / 2 + 0.3, wZ - wDepth / 2 - 0.5, wZ + wDepth / 2 + 0.5, wH + 0.45);
    for (let k = 0; k < 6; k++) {
      const x = sx * (38 + k * 6.6);
      for (let r = 0; r < 4; r++) addWin(b, M, 2.3, 3.8, x, 8 + r * 7.4, wZ - wDepth / 2, PI, (k + r) % 8 === 0);
    }
    for (let k = 0; k < 9; k++) {
      const z = wZ - wDepth / 2 + 6 + k * 10.4;
      for (let r = 0; r < 4; r++) addWin(b, M, 2.2, 3.7, wx + sx * wLen / 2, 8 + r * 7.4, z, sx * PI / 2);
    }
    // rear corner turret
    addBox(b, M.trim, 7.5, 6.0, 7.5, sx * 68, wH, -122);
    addPyramid(b, M.roof, 5.4, 7.0, sx * 68, wH + 6.0, -122);
    addSphere(b, M.gold, 0.32, sx * 68, wH + 13.2, -122, 10);
  }
  // rear central block + small spire
  addBox(b, M.wall, 48, 60, 34, 0, 0, -62);
  addBox(b, M.granite, 49, 6, 35, 0, 0, -62);
  addBox(b, M.granite, 46, -SKIRT, 32, 0, SKIRT, -62);
  addBox(b, M.trim, 50.2, 1.2, 36.2, 0, 58.8, -62);
  addBox(b, M.wall, 34, 14, 26, 0, 60, -62);
  addBox(b, M.trim, 35.2, 1.0, 27.2, 0, 73.4, -62);
  addCyl(b, M.trim, 3.4, 5.4, 3.2, 0, 74.4, -62, 16);
  addCone(b, M.trim, 5.0, 13.5, 0, 77.6, -62, 16);
  addSphere(b, M.gold, 0.6, 0, 91.8, -62, 12);
  addCyl(b, M.goldLight, 0.08, 0.08, 2.6, 0, 91.8, -62, 8);
  for (let r = 0; r < 5; r++) for (let k = 0; k < 5; k++) {
    addWin(b, M, 2.4, 4.0, -16 + k * 8, 8 + r * 10.2, -79, PI, (k + r) % 9 === 0);
  }

  // ---- top drum, ribbed spire and gold star (to ~300 m) -------------------
  addCyl(b, M.trim, 5.6, 7.4, 5.0, 0, 264, -5, 24);
  addCyl(b, M.white, 7.8, 7.8, 0.6, 0, 263.4, -5, 24);
  addCyl(b, M.trim, 4.4, 5.8, 2.2, 0, 269, -5, 24);
  // Spire shaft: tapered, 24-sided, with 12 white/steel ribs.
  const spireH = 28;
  addCone(b, M.trim, 4.4, spireH, 0, 271.2, -5, 24);
  for (let k = 0; k < 12; k++) {
    const a = (k / 12) * TAU;
    const rib = new THREE.BoxGeometry(0.16, spireH * 0.96, 0.16);
    rib.rotateZ(0.145 * Math.sin(a)); rib.rotateX(-0.145 * Math.cos(a));
    rib.translate(Math.sin(a) * 2.15, 271.2 + spireH / 2, -5 + Math.cos(a) * 2.15);
    b.add(rib, M.white);
  }
  addSphere(b, M.gold, 0.95, 0, 299.2, -5, 18);
  addCyl(b, M.goldLight, 0.1, 0.2, 2.2, 0, 299.5, -5, 10);
  // Radiating gold star at the very top (~304 m).
  addStar(b, M, 4.1, 0, 303.2, -5, PI / 10);
}

export function createMsu(opts: MsuOptions = {}): THREE.Group {
  const seed = opts.seed === undefined ? 7 : (Number(opts.seed) >>> 0);
  const b = new Builder();
  buildMsu(b);
  const group = b.finish('msu');
  group.userData.kind = 'msu';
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

export const MSU_APPROX_HEIGHT = 304;
