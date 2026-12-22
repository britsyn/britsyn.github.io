/* BIKE MOSCOW 2.0 — Kitay-Gorod built fabric (tile 0_0, world coords): Гостиный двор + two
 * historic churches. Owner: @bike-07 (Kitay-Gorod / Zaryadye / Varvarka lane).
 *
 * Replaces flat OSM extrusions (excluded via EXCLUSION_CIRCLES in data/landmarks.ts) with
 * higher-poly, textured, terrain-fitted original-procedural models on the real OSM footprints:
 *   - Гостиный двор (OSM #34, 250x137 m perimeter block): two-tier arcaded trading court around
 *     the OSM ring — ground-floor arched gallery, upper arched windows with stone surrounds and
 *     pilasters, string courses, cornice, low green roof strips, projecting portico on Ильинка.
 *   - Храм святителя Николая «Красный звон» (OSM #126, Никольская): white-stone church with
 *     drum, onion dome, cross, zakomary, apse and tent-roof bell tower.
 *   - Церковь Троицы в Никитниках (OSM #21): red-brick / white-stone 17th-century church with
 *     drum + onion, kokoshnik gables, apse and tent bell tower.
 * All geometry deterministic, merged by material, terrain-fitted with buried foundation skirts.
 */

import * as THREE from 'three';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import type { TerrainSampler } from './terrain';

const PI = Math.PI;
const TAU = PI * 2;

// ------------------------------------------------------------------ materials

interface KMats {
  brick: THREE.MeshStandardMaterial;
  brickDark: THREE.MeshStandardMaterial;
  stone: THREE.MeshStandardMaterial;
  stoneWarm: THREE.MeshStandardMaterial;
  glass: THREE.MeshStandardMaterial;
  roofGreen: THREE.MeshStandardMaterial;
  roofDark: THREE.MeshStandardMaterial;
  gold: THREE.MeshStandardMaterial;
  concrete: THREE.MeshStandardMaterial;
  metal: THREE.MeshStandardMaterial;
}

let cached: KMats | null = null;

function hash(x: number, y: number, s: number): number {
  let n = Math.imul(x | 0, 374761393) ^ Math.imul(y | 0, 668265263) ^ Math.imul(s | 0, 2246822519);
  n = Math.imul(n ^ (n >>> 13), 1274126177);
  return ((n ^ (n >>> 16)) >>> 0) / 4294967296;
}

function ctex(w: number, h: number, draw: (c: CanvasRenderingContext2D, w: number, h: number) => void): THREE.Texture | null {
  if (typeof document === 'undefined') return null;
  const cv = document.createElement('canvas'); cv.width = w; cv.height = h;
  const ctx = cv.getContext('2d'); if (!ctx) return null;
  draw(ctx, w, h);
  const t = new THREE.CanvasTexture(cv);
  t.wrapS = t.wrapT = THREE.RepeatWrapping; t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; t.needsUpdate = true;
  return t;
}

function makeMats(): KMats {
  if (cached) return cached;
  const brickTex = ctex(128, 64, (c, w, h) => {
    c.fillStyle = '#c2b09d'; c.fillRect(0, 0, w, h);
    const cols = 4, rows = 8, bw = w / cols, bh = h / rows;
    for (let r = 0; r < rows; r++) for (let j = -1; j < cols + 1; j++) {
      const n = hash(j + 17, r + 5, 3);
      c.fillStyle = `rgb(${130 + n * 40 | 0},${56 + n * 22 | 0},${44 + n * 16 | 0})`;
      c.fillRect(j * bw + (r % 2) * bw * 0.5 + 1, r * bh + 1, bw - 2, bh - 2);
    }
  });
  const stoneTex = ctex(128, 64, (c, w, h) => {
    c.fillStyle = '#b8ad97'; c.fillRect(0, 0, w, h);
    const cols = 4, rows = 4, bw = w / cols, bh = h / rows;
    for (let r = 0; r < rows; r++) for (let j = -1; j < cols + 1; j++) {
      const n = hash(j + 29, r + 7, 13);
      const v = 205 + n * 28;
      c.fillStyle = `rgb(${v | 0},${(v - 10) | 0},${(v - 28) | 0})`;
      c.fillRect(j * bw + (r % 2) * bw * 0.5 + 1, r * bh + 1, bw - 2, bh - 2);
    }
  });
  const roofTex = ctex(64, 64, (c, w, h) => {
    c.fillStyle = '#3d6354'; c.fillRect(0, 0, w, h);
    for (let i = 0; i < 8; i++) { c.fillStyle = i % 2 ? 'rgba(20,42,34,0.35)' : 'rgba(120,160,140,0.18)'; c.fillRect(0, i * (h / 8), w, h / 16); }
    for (let i = 0; i <= 8; i++) { c.fillStyle = 'rgba(20,40,32,0.45)'; c.fillRect(i * (w / 8) - 1, 0, 2, h); }
  });
  const mk = (name: string, color: number, o: THREE.MeshStandardMaterialParameters = {}) => {
    const m = new THREE.MeshStandardMaterial({ color, roughness: 0.85, metalness: 0, ...o }); m.name = 'kg_' + name; return m;
  };
  const m: KMats = {
    brick: mk('brick', brickTex ? 0xffffff : 0x8f3f30, { map: brickTex }),
    brickDark: mk('brickDark', brickTex ? 0xc9a696 : 0x6f2c22, { map: brickTex }),
    stone: mk('stone', stoneTex ? 0xffffff : 0xd8ceb8, { map: stoneTex, roughness: 0.82 }),
    stoneWarm: mk('stoneWarm', stoneTex ? 0xf4ead4 : 0xe8dcc2, { map: stoneTex, roughness: 0.82 }),
    glass: mk('glass', 0x5f8ba3, { metalness: 0.35, roughness: 0.2 }),
    roofGreen: mk('roofGreen', roofTex ? 0xffffff : 0x3b6152, { map: roofTex, roughness: 0.72 }),
    roofDark: mk('roofDark', 0x2c4038, { roughness: 0.75 }),
    gold: mk('gold', 0xd4a63e, { metalness: 0.72, roughness: 0.28, emissive: 0x241703, emissiveIntensity: 0.35 }),
    concrete: mk('concrete', 0xb8b5aa, { roughness: 0.9 }),
    metal: mk('metal', 0x39444b, { metalness: 0.5, roughness: 0.45 }),
  };
  m.brick.userData.tu = 2.4; m.brick.userData.tv = 1.2;
  m.brickDark.userData.tu = 2.4; m.brickDark.userData.tv = 1.2;
  m.stone.userData.tu = 1.6; m.stone.userData.tv = 0.8;
  m.stoneWarm.userData.tu = 1.6; m.stoneWarm.userData.tv = 0.8;
  m.roofGreen.userData.tu = 1.5; m.roofGreen.userData.tv = 1.5;
  cached = m;
  return m;
}

// ------------------------------------------------------------------ merged builder + helpers

class MB {
  layers = new Map<THREE.Material, THREE.BufferGeometry[]>();
  add(geo: THREE.BufferGeometry, mat: THREE.Material, mode: 'v' | 'keep' = 'keep'): void {
    if (!geo.getAttribute('normal')) geo.computeVertexNormals();
    const pos = geo.getAttribute('position');
    let uv = geo.getAttribute('uv') as THREE.BufferAttribute | undefined;
    if (!uv || uv.count !== pos.count) { uv = new THREE.BufferAttribute(new Float32Array(pos.count * 2), 2); geo.setAttribute('uv', uv); }
    if (mode === 'v') {
      const tu = (mat.userData.tu as number) || 2.4, tv = (mat.userData.tv as number) || 1.2;
      for (let i = 0; i < pos.count; i++) uv.setXY(i, (pos.getX(i) + pos.getZ(i)) / tu, pos.getY(i) / tv);
      uv.needsUpdate = true;
    }
    const ng = geo.index ? geo.toNonIndexed() : geo;
    if (ng !== geo) geo.dispose();
    const bucket = this.layers.get(mat);
    if (bucket) bucket.push(ng); else this.layers.set(mat, [ng]);
  }
  group(name: string): THREE.Group {
    const g = new THREE.Group(); g.name = name;
    for (const [mat, geos] of this.layers) {
      const merged = mergeGeometries(geos, false); if (!merged) continue;
      const mesh = new THREE.Mesh(merged, mat); mesh.name = name + ':' + (mat.name || 'mat');
      mesh.castShadow = true; mesh.receiveShadow = true; g.add(mesh);
    }
    return g;
  }
}

function box(gb: MB, mat: THREE.Material, w: number, h: number, d: number, x: number, y0: number, z: number, yaw = 0): void {
  const g = new THREE.BoxGeometry(w, h, d);
  if (yaw) g.rotateY(yaw);
  g.translate(x, y0 + h / 2, z);
  gb.add(g, mat, 'v');
}
function faceBox(gb: MB, mat: THREE.Material, w: number, h: number, x: number, y0: number, z: number, yaw: number, depth = 0.15): void {
  box(gb, mat, w, h, depth, x, y0, z, yaw);
}
function cyl(gb: MB, mat: THREE.Material, rT: number, rB: number, h: number, x: number, y0: number, z: number, seg = 12): void {
  const g = new THREE.CylinderGeometry(rT, rB, h, seg, 1, false); g.translate(x, y0 + h / 2, z); gb.add(g, mat, 'keep');
}
function cone(gb: MB, mat: THREE.Material, r: number, h: number, x: number, y0: number, z: number, seg = 8, rotY = 0): void {
  const g = new THREE.CylinderGeometry(0.02, r, h, seg, 1, true); if (rotY) g.rotateY(rotY); g.translate(x, y0 + h / 2, z); gb.add(g, mat, 'v');
}
function sphere(gb: MB, mat: THREE.Material, r: number, x: number, y: number, z: number, ws = 10, hs = 7): void {
  const g = new THREE.SphereGeometry(r, ws, hs); g.translate(x, y, z); gb.add(g, mat, 'keep');
}
function archShape(w: number, h: number): THREE.Shape {
  const r = Math.min(w / 2, h);
  const sh = new THREE.Shape();
  sh.moveTo(-w / 2, 0); sh.lineTo(w / 2, 0); sh.lineTo(w / 2, h - r);
  sh.absarc(0, h - r, r, 0, PI, false); sh.lineTo(-w / 2, 0); return sh;
}
function archOnFace(gb: MB, frame: THREE.Material, pane: THREE.Material | null, w: number, h: number, x: number, y0: number, z: number, yaw: number): void {
  const fg = new THREE.ExtrudeGeometry(archShape(w + 0.6, h + 0.5), { depth: 0.2, bevelEnabled: false, curveSegments: 6 });
  fg.translate(0, 0, -0.1); fg.rotateY(yaw); fg.translate(x, y0 - 0.18, z); gb.add(fg, frame, 'keep');
  if (pane) {
    const pg = new THREE.ExtrudeGeometry(archShape(w, h), { depth: 0.12, bevelEnabled: false, curveSegments: 6 });
    const nx = Math.sin(yaw), nz = Math.cos(yaw);
    pg.translate(0, 0, -0.06); pg.rotateY(yaw); pg.translate(x + nx * 0.09, y0, z + nz * 0.09); gb.add(pg, pane, 'keep');
  }
}

const ONION: Array<[number, number]> = [
  [0, 0], [0.42, 0.012], [0.72, 0.07], [0.92, 0.17], [1.02, 0.29], [1.04, 0.40],
  [0.96, 0.51], [0.78, 0.62], [0.55, 0.72], [0.34, 0.81], [0.19, 0.89], [0.09, 0.95], [0.03, 0.985], [0, 1],
];
function onion(gb: MB, mat: THREE.Material, r: number, h: number, x: number, y0: number, z: number, seg = 22): void {
  const pts = ONION.map(([px, py]) => new THREE.Vector2(px * r, py * h));
  const g = new THREE.LatheGeometry(pts, seg); g.translate(x, y0, z); gb.add(g, mat, 'keep');
}
function cross(gb: MB, mat: THREE.Material, x: number, y0: number, z: number, size = 2.0): void {
  const t = Math.max(0.08, size * 0.075);
  box(gb, mat, t, size, t, x, y0, z, 0);
  box(gb, mat, size * 0.32, t, t, x, y0 + size * 0.78, z, 0);
  box(gb, mat, size * 0.56, t, t, x, y0 + size * 0.62, z, 0);
  const sg = new THREE.BoxGeometry(size * 0.34, t, t); sg.rotateZ(0.55); sg.translate(x, y0 + size * 0.24, z); gb.add(sg, mat, 'keep');
}
function mergeInto(target: MB, src: MB, x: number, y: number, z: number, rotY = 0): void {
  for (const [mat, geos] of src.layers) {
    for (const g0 of geos) {
      const g = g0.clone();
      if (rotY) g.rotateY(rotY);
      g.translate(x, y, z);
      target.add(g, mat, 'keep');
      g0.dispose();
    }
  }
  src.layers.clear();
}
function baseAt(terrain: TerrainSampler, x: number, z: number, rotY: number, hw: number, hd: number): number {
  let m = terrain.heightAt(x, z);
  const c = Math.cos(rotY), s = Math.sin(rotY);
  for (const [ux, uz] of [[-1, -1], [1, -1], [-1, 1], [1, 1], [1, 0], [-1, 0], [0, 1], [0, -1]] as [number, number][]) {
    m = Math.min(m, terrain.heightAt(x + ux * hw * c + uz * hd * s, z - ux * hw * s + uz * hd * c));
  }
  return m;
}

// ------------------------------------------------------------------ Gostiny Dvor (arcaded trading court)

const GOSTINY_RING: [number, number][] = [
  [440.0, 177.0], [441.0, 185.0], [471.0, 244.0], [518.0, 343.0], [524.0, 351.0], [530.0, 354.0],
  [536.0, 356.0], [544.0, 355.0], [636.0, 333.0], [642.0, 330.0], [646.0, 323.0], [649.0, 316.0],
  [652.0, 302.0], [648.0, 296.0], [594.0, 220.0], [580.0, 198.0], [537.0, 139.0], [529.0, 129.0],
  [523.0, 126.0], [511.0, 127.0], [480.0, 146.0], [448.0, 163.0], [442.0, 171.0],
];
const GOSTINY_C: [number, number] = [543.8, 241.5];

function buildGostinyDvor(g: MB, M: KMats, terrain: TerrainSampler): void {
  const sub = new MB();
  const cx = GOSTINY_C[0], cz = GOSTINY_C[1];
  const yBase = baseAt(terrain, cx, cz, 0, 110, 115) - 1.2;
  const WALL_H = 13.2;
  for (let i = 0; i < GOSTINY_RING.length; i++) {
    const a = GOSTINY_RING[i], b = GOSTINY_RING[(i + 1) % GOSTINY_RING.length];
    const dx = b[0] - a[0], dz = b[1] - a[1], len = Math.hypot(dx, dz);
    if (len < 5) continue;
    const tx = dx / len, tz = dz / len;
    const mx = (a[0] + b[0]) / 2, mz = (a[1] + b[1]) / 2;
    let nx = tz, nz = -tx;
    if (nx * (mx - cx) + nz * (mz - cz) < 0) { nx = -nx; nz = -nz; }
    const yaw = Math.atan2(nx, nz);
    const at = (d: number): [number, number] => [mx + nx * d, mz + nz * d];
    const y0 = yBase;
    // body wall (0.9 m thick, inner face slightly inside the ring) + plinth + string courses + cornice
    { const [x, z] = at(-0.45); box(sub, M.stoneWarm, len, WALL_H, 0.9, x, y0, z, yaw); }
    { const [x, z] = at(-0.45); box(sub, M.stone, len, 1.0, 1.25, x, y0 - 0.9, z, yaw); }
    { const [x, z] = at(-0.45); box(sub, M.stone, len, 0.42, 1.16, x, y0 + 6.0, z, yaw); }
    { const [x, z] = at(-0.45); box(sub, M.stone, len, 0.55, 1.25, x, y0 + WALL_H - 0.95, z, yaw); }
    { const [x, z] = at(-0.45); box(sub, M.stoneWarm, len, 0.5, 1.1, x, y0 + WALL_H - 0.28, z, yaw); }
    // low green roof strip sloping inward from the cornice
    {
      const [xA, zA] = at(-0.6); const [xB, zB] = at(-4.2);
      const yT = y0 + WALL_H, yR = y0 + WALL_H + 2.6;
      const P = (p: [number, number], y: number): [number, number, number] => [p[0], y, p[1]];
      // quad between outer edge along segment and inner ridge line
      const A1 = P([a[0] + nx * -0.6, a[1] + nz * -0.6], yT), B1 = P([b[0] + nx * -0.6, b[1] + nz * -0.6], yT);
      const A2 = P([a[0] + nx * -4.2, a[1] + nz * -4.2], yR), B2 = P([b[0] + nx * -4.2, b[1] + nz * -4.2], yR);
      const pos = [...A1, ...A2, ...B2, ...A1, ...B2, ...B1];
      const rg = new THREE.BufferGeometry();
      rg.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); rg.computeVertexNormals();
      const uv = new Float32Array((pos.length / 3) * 2);
      for (let k = 0; k < pos.length / 3; k++) { uv[k * 2] = pos[k * 3] / 1.5; uv[k * 2 + 1] = pos[k * 3 + 2] / 1.5; }
      rg.setAttribute('uv', new THREE.BufferAttribute(uv, 2));
      sub.add(rg, M.roofGreen, 'keep');
    }
    // bays: two-tier arcade (ground gallery arch + upper arched window) with stone pilasters
    const n = Math.max(1, Math.round(len / 5.3));
    const bw = len / n;
    for (let k = 0; k < n; k++) {
      const s = (k + 0.5) * bw - len / 2;
      const px = mx + tx * s, pz = mz + tz * s;
      const pos = (d: number): [number, number] => [px + nx * d, pz + nz * d];
      // ground-floor gallery arch
      { const [x, z] = pos(0.04); archOnFace(sub, M.stone, M.glass, 2.85, 4.15, x, y0 + 1.15, z, yaw); }
      // upper-floor arched window
      { const [x, z] = pos(0.04); archOnFace(sub, M.stone, M.glass, 1.85, 2.75, x, y0 + 7.3, z, yaw); }
      { const [x, z] = pos(0.08); box(sub, M.stone, 2.4, 0.3, 0.42, x, y0 + 7.0, z, yaw); }
      // stone pilaster at bay boundary
      const sB = k * bw - len / 2;
      const bx = mx + tx * sB + nx * 0.08, bz = mz + tz * sB + nz * 0.08;
      box(sub, M.stone, 0.72, 11.1, 0.42, bx, y0 + 1.15, bz, yaw);
    }
  }
  // Ильинка-side entrance portico on the south-east edge ((544,355) -> (636,333))
  {
    const a: [number, number] = [544, 355], b: [number, number] = [636, 333];
    const dx = b[0] - a[0], dz = b[1] - a[1], len = Math.hypot(dx, dz), tx = dx / len, tz = dz / len;
    let nx = tz, nz = -tx; const mx = (a[0] + b[0]) / 2, mz = (a[1] + b[1]) / 2;
    if (nx * (mx - cx) + nz * (mz - cz) < 0) { nx = -nx; nz = -nz; }
    const yaw = Math.atan2(nx, nz);
    const at = (d: number): [number, number] => [mx + nx * d, mz + nz * d];
    // steps + stylobate
    { const [x, z] = at(3.0); box(sub, M.stone, 19, 1.3, 6.2, x, yBase - 0.8, z, yaw); }
    { const [x, z] = at(2.2); box(sub, M.stoneWarm, 17, 0.6, 4.4, x, yBase + 0.5, z, yaw); }
    // six columns (10-seg) with bases/capitals
    for (let i = 0; i < 6; i++) {
      const s = -6.75 + i * 2.7;
      const px = mx + tx * s + nx * 3.6, pz = mz + tz * s + nz * 3.6;
      box(sub, M.stone, 1.0, 0.4, 1.0, px, yBase + 1.1, pz, yaw);
      cyl(sub, M.stoneWarm, 0.38, 0.46, 8.0, px, yBase + 1.5, pz, 10);
      box(sub, M.stone, 1.0, 0.45, 1.0, px, yBase + 9.5, pz, yaw);
    }
    { const [x, z] = at(3.4); box(sub, M.stone, 17.4, 1.05, 2.9, x, yBase + 9.95, z, yaw); }
    // pediment (extruded triangular prism facing outward)
    {
      const sh = new THREE.Shape(); sh.moveTo(-9.4, 0); sh.lineTo(9.4, 0); sh.lineTo(0, 3.4); sh.closePath();
      const pg = new THREE.ExtrudeGeometry(sh, { depth: 2.6, bevelEnabled: false, curveSegments: 1 });
      pg.translate(0, 0, -1.3);
      pg.rotateY(yaw + PI / 2);
      const [x, z] = at(3.4);
      pg.translate(x, yBase + 11.0, z);
      sub.add(pg, M.stoneWarm, 'v');
      // gold medallion in the tympanum
      const md = new THREE.CylinderGeometry(0.75, 0.75, 0.2, 16); md.rotateX(PI / 2); md.rotateY(yaw);
      md.translate(x + nx * 1.42, yBase + 12.0, z + nz * 1.42);
      sub.add(md, M.gold, 'keep');
    }
  }
  mergeInto(g, sub, 0, 0, 0, 0);
}

// ------------------------------------------------------------------ churches

interface ChurchOpts { L: number; W: number; H: number; domeR: number; domeH: number; drumH: number; wall: 'stone' | 'stoneWarm' | 'brick'; bell?: boolean; name?: string }

function buildChurch(g: MB, M: KMats, o: ChurchOpts, baseY: number): void {
  const wallMat = o.wall === 'brick' ? M.brick : o.wall === 'stoneWarm' ? M.stoneWarm : M.stone;
  const hw = o.L / 2 - 2, hd = o.W / 2 - 1.5, H = o.H;
  box(g, M.concrete, o.L - 2, 3.2, o.W - 2, 0, baseY - 2.4, 0);
  box(g, M.stoneWarm, o.L - 3, 1.1, o.W - 3, 0, baseY, 0);
  box(g, wallMat, hw * 2, H, hd * 2, 0, baseY + 0.6, 0);
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) box(g, M.stoneWarm, 0.9, H, 0.9, sx * (hw - 0.2), baseY + 0.6, sz * (hd - 0.2), 0);
  box(g, M.stoneWarm, hw * 2 + 0.5, 0.4, hd * 2 + 0.5, 0, baseY + 0.6 + H * 0.58, 0);
  box(g, M.stoneWarm, hw * 2 + 0.7, 0.55, hd * 2 + 0.7, 0, baseY + 0.6 + H - 0.6, 0);
  const nWin = Math.max(2, Math.floor(hw * 2 / 4.2));
  for (let i = 0; i < nWin; i++) {
    const wx = -hw + 2.2 + (i / Math.max(1, nWin - 1)) * (hw * 2 - 4.4);
    for (const sz of [-1, 1]) archOnFace(g, M.stoneWarm, M.glass, 1.15, Math.min(3.2, H * 0.36), wx, baseY + 0.6 + H * 0.24, sz * (hd + 0.02), sz > 0 ? 0 : PI);
  }
  for (const sx of [-1, 1]) archOnFace(g, M.stoneWarm, M.glass, 1.3, Math.min(3.4, H * 0.38), sx * (hw + 0.02), baseY + 0.6 + H * 0.32, 0, sx > 0 ? PI / 2 : -PI / 2);
  for (let i = 0; i < nWin; i++) {
    const wx = -hw + 2.2 + (i / Math.max(1, nWin - 1)) * (hw * 2 - 4.4);
    for (const sz of [-1, 1]) {
      const fg = new THREE.ExtrudeGeometry(archShape(3.2, 1.5), { depth: 0.4, bevelEnabled: false, curveSegments: 8 });
      fg.translate(wx, baseY + 0.6 + H, sz * hd - (sz > 0 ? 0.36 : 0.04));
      g.add(fg, wallMat, 'v');
    }
  }
  box(g, M.roofGreen, hw * 2 - 1.2, 0.7, hd * 2 - 1.2, 0, baseY + 0.6 + H, 0);
  // apse (+X)
  {
    const ar = Math.min(hd * 0.72, 4.4);
    const ag = new THREE.CylinderGeometry(ar, ar, H * 0.8, 16, 1, false, -PI / 2, PI);
    ag.rotateY(PI / 2); ag.translate(hw + ar * 0.45, baseY + 0.5 + H * 0.4, 0); g.add(ag, wallMat, 'v');
    const ah = new THREE.SphereGeometry(ar, 16, 6, 0, TAU, 0, PI / 2);
    ah.scale(1, 0.45, 1); ah.translate(hw + ar * 0.45, baseY + 0.5 + H * 0.8, 0); g.add(ah, M.roofGreen, 'v');
  }
  // drum + onion + cross
  const dr = Math.max(2.2, o.domeR * 0.74);
  const drumY = baseY + 0.6 + H;
  cyl(g, wallMat, dr, dr, o.drumH, 0, drumY, 0, 16);
  cyl(g, M.stoneWarm, dr + 0.22, dr + 0.22, 0.4, 0, drumY + o.drumH - 0.35, 0, 16);
  for (let k = 0; k < 8; k++) {
    const a = (k * TAU) / 8;
    faceBox(g, M.stoneWarm, 0.95, Math.min(2.6, o.drumH * 0.62), Math.sin(a) * (dr + 0.02), drumY + o.drumH * 0.18, Math.cos(a) * (dr + 0.02), a, 0.14);
    faceBox(g, M.glass, 0.5, Math.min(1.9, o.drumH * 0.46), Math.sin(a) * (dr + 0.12), drumY + o.drumH * 0.22, Math.cos(a) * (dr + 0.12), a, 0.09);
  }
  onion(g, M.gold, o.domeR, o.domeH, 0, drumY + o.drumH, 0, 22);
  sphere(g, M.gold, Math.max(0.14, o.domeR * 0.07), 0, drumY + o.drumH + o.domeH + 0.05, 0, 8, 6);
  cross(g, M.gold, 0, drumY + o.drumH + o.domeH + 0.1, 0, Math.max(1.7, o.domeH * 0.36));
  // tent bell tower (-X)
  if (o.bell) {
    const bx = -hw - 1.6, bh = Math.min(H * 1.15, 14);
    box(g, wallMat, 5.0, bh, 5.0, bx, baseY + 0.4, 0);
    box(g, M.stoneWarm, 5.4, 1.6, 5.4, bx, baseY + 0.2, 0);
    box(g, M.stoneWarm, 5.3, 0.45, 5.3, bx, baseY + bh - 0.3, 0);
    for (let k = 0; k < 4; k++) {
      const a = (k * PI) / 2;
      faceBox(g, M.stoneWarm, 1.5, 2.8, bx + Math.sin(a) * 2.52, baseY + bh - 4.4, Math.cos(a) * 2.52, a, 0.16);
      faceBox(g, M.glass, 0.85, 2.0, bx + Math.sin(a) * 2.62, baseY + bh - 4.0, Math.cos(a) * 2.62, a, 0.1);
    }
    box(g, wallMat, 4.0, 2.2, 4.0, bx, baseY + bh + 0.15, 0);
    box(g, M.stoneWarm, 4.3, 0.35, 4.3, bx, baseY + bh + 2.25, 0);
    cone(g, M.roofGreen, 3.0, 7.5, bx, baseY + bh + 2.6, 0, 8, PI / 8);
    cyl(g, M.gold, 0.08, 0.2, 2.0, bx, baseY + bh + 9.8, 0, 8);
    sphere(g, M.gold, 0.24, bx, baseY + bh + 11.9, 0, 8, 6);
    cross(g, M.gold, bx, baseY + bh + 12.0, 0, 1.6);
  }
  // porch (+Z)
  box(g, wallMat, 3.6, 3.4, 2.2, 0, baseY + 0.5, hd + 1.1);
  archOnFace(g, M.stoneWarm, M.glass, 1.5, 2.6, 0, baseY + 0.5, hd + 2.22, 0);
  box(g, M.roofGreen, 4.4, 0.5, 2.9, 0, baseY + 3.8, hd + 1.2);
}

// ------------------------------------------------------------------ export

export function buildKitayGorod(terrain: TerrainSampler): THREE.Group {
  const M = makeMats();
  const g = new MB();
  buildGostinyDvor(g, M, terrain);
  const churches: Array<{ x: number; z: number; ang: number; o: ChurchOpts }> = [
    { x: 747.0, z: 225.7, ang: 1.17, o: { L: 24, W: 15, H: 11, domeR: 2.8, domeH: 5.2, drumH: 4.4, wall: 'stoneWarm', bell: true } }, // Никольская «Красный звон»
    { x: 887.4, z: 193.8, ang: 0.51, o: { L: 26, W: 16, H: 10.5, domeR: 2.7, domeH: 5.0, drumH: 4.2, wall: 'brick', bell: true } }, // Троица в Никитниках
  ];
  for (const c of churches) {
    const sub = new MB();
    const yb = baseAt(terrain, c.x, c.z, -c.ang, c.o.L / 2, c.o.W / 2);
    buildChurch(sub, M, c.o, yb);
    mergeInto(g, sub, c.x, 0, c.z, -c.ang);
  }
  return g.group('kitay_gorod');
}
