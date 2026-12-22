/* BIKE MOSCOW 2.0 — Zaryadye Park architecture + Varvarka historic row (tile 0_0, world coords).
 *
 * Owner: @bike-07 (lane: Kitay-Gorod / Zaryadye / Varvarka). Replaces a set of flat OSM
 * extrusions with higher-poly, textured original-procedural models placed on the real OSM
 * footprints (tile 0_0 building centroids / PCA axes) and terrain:
 *   - Концертный зал «Зарядье» (OSM #181): glass-curtain hall on a stone podium with the
 *     iconic folded sloping glass "crust" roof + steel ribs.
 *   - Медиацентр «Зарядье» (#141): glass pavilion with sloped green roof and stone plinth.
 *   - Парящий мост (OSM way 480821442): V-shaped cantilever footbridge with two arms
 *     meeting at a round viewing deck, wooden deck, glass balustrades, steel struts.
 *   - Varvarka historic row: Храм Варвары Великомученицы (#223), Старый Английский двор
 *     (#222), Палаты бояр Романовых (#229), Знаменский монастырь — собор (#224) +
 *     братский корпус (#227), Храм Максима Блаженного (#225), Церковь Георгия
 *     Победоносца (#226), Церковь Рождества Иоанна Предтечи (#228) and Церковь Зачатия
 *     Анны (#147): white-stone/brick churches with drums, onion domes, crosses, kokoshnik
 *     gables and tent-roof bell towers; brick/stone chambers with steep green roofs.
 *
 * All geometry is deterministic, merged by material and terrain-fitted (foundation skirts
 * extend below the local ground so nothing hovers on the Zaryadye/Varvarka slopes).
 * Replaced OSM buildings are hidden through EXCLUSION_CIRCLES in data/landmarks.ts.
 */

import * as THREE from 'three';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import type { TerrainSampler } from './terrain';

const PI = Math.PI;
const TAU = PI * 2;

// ------------------------------------------------------------------ materials

interface ZMats {
  brick: THREE.MeshStandardMaterial;
  brickDark: THREE.MeshStandardMaterial;
  stone: THREE.MeshStandardMaterial;
  stoneWarm: THREE.MeshStandardMaterial;
  glass: THREE.MeshStandardMaterial;
  glassBlue: THREE.MeshStandardMaterial;
  roofGreen: THREE.MeshStandardMaterial;
  roofDark: THREE.MeshStandardMaterial;
  metal: THREE.MeshStandardMaterial;
  gold: THREE.MeshStandardMaterial;
  concrete: THREE.MeshStandardMaterial;
  wood: THREE.MeshStandardMaterial;
  paint: THREE.MeshStandardMaterial; // generic accent (green tents, trims)
}

let cached: ZMats | null = null;

function hash(x: number, y: number, s: number): number {
  let n = Math.imul(x | 0, 374761393) ^ Math.imul(y | 0, 668265263) ^ Math.imul(s | 0, 2246822519);
  n = Math.imul(n ^ (n >>> 13), 1274126177);
  return ((n ^ (n >>> 16)) >>> 0) / 4294967296;
}

function canvasTex(w: number, h: number, draw: (c: CanvasRenderingContext2D, w: number, h: number) => void): THREE.Texture | null {
  if (typeof document === 'undefined') return null;
  const cv = document.createElement('canvas'); cv.width = w; cv.height = h;
  const ctx = cv.getContext('2d'); if (!ctx) return null;
  draw(ctx, w, h);
  const t = new THREE.CanvasTexture(cv);
  t.wrapS = t.wrapT = THREE.RepeatWrapping; t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; t.needsUpdate = true;
  return t;
}

function brickTex(): THREE.Texture | null {
  return canvasTex(128, 64, (c, w, h) => {
    c.fillStyle = '#c7b6a3'; c.fillRect(0, 0, w, h);
    const cols = 4, rows = 8, bw = w / cols, bh = h / rows;
    for (let r = 0; r < rows; r++) for (let j = -1; j < cols + 1; j++) {
      const n = hash(j + 17, r + 5, 3);
      const x = j * bw + (r % 2) * bw * 0.5 + 1, y = r * bh + 1;
      c.fillStyle = `rgb(${130 + n * 40 | 0},${56 + n * 22 | 0},${44 + n * 16 | 0})`;
      c.fillRect(x, y, bw - 2, bh - 2);
    }
  });
}

function stoneTex(): THREE.Texture | null {
  return canvasTex(128, 64, (c, w, h) => {
    c.fillStyle = '#b8ad97'; c.fillRect(0, 0, w, h);
    const cols = 4, rows = 4, bw = w / cols, bh = h / rows;
    for (let r = 0; r < rows; r++) for (let j = -1; j < cols + 1; j++) {
      const n = hash(j + 29, r + 7, 13);
      const v = 205 + n * 28;
      c.fillStyle = `rgb(${v | 0},${(v - 10) | 0},${(v - 28) | 0})`;
      c.fillRect(j * bw + (r % 2) * bw * 0.5 + 1, r * bh + 1, bw - 2, bh - 2);
    }
  });
}

function glassTex(): THREE.Texture | null {
  return canvasTex(64, 64, (c, w, h) => {
    const g = c.createLinearGradient(0, 0, 0, h);
    g.addColorStop(0, '#7fa6bd'); g.addColorStop(0.5, '#97bccf'); g.addColorStop(1, '#5d7f96');
    c.fillStyle = g; c.fillRect(0, 0, w, h);
    c.fillStyle = 'rgba(28,40,50,0.85)';
    for (let i = 0; i <= 4; i++) c.fillRect(i * (w / 4) - 1, 0, 2, h);
    for (let j = 0; j <= 4; j++) c.fillRect(0, j * (h / 4) - 1, w, 2);
    // faint sky reflections
    for (let i = 0; i < 5; i++) { c.fillStyle = 'rgba(235,245,250,0.16)'; c.fillRect(hash(i, 2, 9) * w, 0, 4, h); }
  });
}

function roofTex(): THREE.Texture | null {
  return canvasTex(64, 64, (c, w, h) => {
    c.fillStyle = '#3d6354'; c.fillRect(0, 0, w, h);
    for (let i = 0; i < 8; i++) {
      c.fillStyle = i % 2 ? 'rgba(20,42,34,0.35)' : 'rgba(120,160,140,0.18)';
      c.fillRect(0, i * (h / 8), w, h / 16);
    }
    c.fillStyle = 'rgba(20,40,32,0.45)';
    for (let i = 0; i <= 8; i++) c.fillRect(i * (w / 8) - 1, 0, 2, h);
  });
}

function woodTex(): THREE.Texture | null {
  return canvasTex(64, 64, (c, w, h) => {
    c.fillStyle = '#8a6a4c'; c.fillRect(0, 0, w, h);
    for (let i = 0; i < 12; i++) {
      const n = hash(i, 3, 17);
      c.fillStyle = `rgb(${120 + n * 40 | 0},${92 + n * 30 | 0},${64 + n * 22 | 0})`;
      c.fillRect(i * (w / 12) + 1, 0, w / 12 - 2, h);
    }
  });
}

function makeMats(): ZMats {
  if (cached) return cached;
  const brick = brickTex(), stone = stoneTex(), glass = glassTex(), roof = roofTex(), wood = woodTex();
  const mk = (name: string, color: number, o: THREE.MeshStandardMaterialParameters = {}) => {
    const m = new THREE.MeshStandardMaterial({ color, roughness: 0.85, metalness: 0, ...o });
    m.name = 'zv_' + name; return m;
  };
  const m: ZMats = {
    brick: mk('brick', brick ? 0xffffff : 0x8f3f30, { map: brick }),
    brickDark: mk('brickDark', brick ? 0xb59a8c : 0x6f2c22, { map: brick }),
    stone: mk('stone', stone ? 0xffffff : 0xd8ceb8, { map: stone, roughness: 0.82 }),
    stoneWarm: mk('stoneWarm', stone ? 0xf4ead4 : 0xe8dcc2, { map: stone, roughness: 0.82 }),
    glass: mk('glass', glass ? 0xffffff : 0x8fb4c8, { map: glass, metalness: 0.35, roughness: 0.18, side: THREE.DoubleSide }),
    glassBlue: mk('glassBlue', 0x5f8ba3, { metalness: 0.4, roughness: 0.15 }),
    roofGreen: mk('roofGreen', roof ? 0xffffff : 0x3b6152, { map: roof, roughness: 0.72 }),
    roofDark: mk('roofDark', 0x2c4038, { roughness: 0.75 }),
    metal: mk('metal', 0x39444b, { metalness: 0.55, roughness: 0.42 }),
    gold: mk('gold', 0xd4a63e, { metalness: 0.72, roughness: 0.28, emissive: 0x241703, emissiveIntensity: 0.35 }),
    concrete: mk('concrete', 0xb8b5aa, { roughness: 0.9 }),
    wood: mk('wood', wood ? 0xffffff : 0x8a6a4c, { map: wood, roughness: 0.82 }),
    paint: mk('paint', 0x3f6a56, { roughness: 0.82 }),
  };
  m.brick.userData.tu = 2.4; m.brick.userData.tv = 1.2;
  m.brickDark.userData.tu = 2.4; m.brickDark.userData.tv = 1.2;
  m.stone.userData.tu = 1.6; m.stone.userData.tv = 0.8;
  m.stoneWarm.userData.tu = 1.6; m.stoneWarm.userData.tv = 0.8;
  m.roofGreen.userData.tu = 1.5; m.glass.userData.tu = 3.2; m.glass.userData.tv = 3.2;
  m.wood.userData.tu = 1.2; m.wood.userData.tv = 1.2;
  cached = m;
  return m;
}

// ------------------------------------------------------------------ merged builder

interface ZPart { geo: THREE.BufferGeometry; mat: THREE.Material }

class MB {
  layers = new Map<THREE.Material, THREE.BufferGeometry[]>();
  add(geo: THREE.BufferGeometry, mat: THREE.Material, mode: 'v' | 'xz' | 'keep' = 'keep'): void {
    if (!geo.getAttribute('normal')) geo.computeVertexNormals();
    const pos = geo.getAttribute('position');
    let uv = geo.getAttribute('uv') as THREE.BufferAttribute | undefined;
    if (!uv || uv.count !== pos.count) { uv = new THREE.BufferAttribute(new Float32Array(pos.count * 2), 2); geo.setAttribute('uv', uv); }
    if (mode === 'v') {
      const tu = (mat.userData.tu as number) || 2.4, tv = (mat.userData.tv as number) || 1.2;
      for (let i = 0; i < pos.count; i++) uv.setXY(i, (pos.getX(i) + pos.getZ(i)) / tu, pos.getY(i) / tv);
      uv.needsUpdate = true;
    } else if (mode === 'xz') {
      const tu = (mat.userData.tu as number) || 3.2, tv = (mat.userData.tv as number) || 3.2;
      for (let i = 0; i < pos.count; i++) uv.setXY(i, pos.getX(i) / tu, pos.getZ(i) / tv);
      uv.needsUpdate = true;
    }
    const ng = geo.index ? geo.toNonIndexed() : geo;
    if (ng !== geo) geo.dispose();
    const bucket = this.layers.get(mat);
    if (bucket) bucket.push(ng); else this.layers.set(mat, [ng]);
  }
  parts(): ZPart[] {
    const out: ZPart[] = [];
    for (const [mat, geos] of this.layers) out.push({ geo: mergeGeometries(geos, false) as THREE.BufferGeometry, mat });
    this.layers.clear();
    return out;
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

function box(gb: MB, mat: THREE.Material, w: number, h: number, d: number, x: number, y0: number, z: number, yaw = 0, mode: 'v' | 'xz' | 'keep' = 'v'): void {
  const g = new THREE.BoxGeometry(w, h, d);
  if (yaw) g.rotateY(yaw);
  g.translate(x, y0 + h / 2, z);
  gb.add(g, mat, mode);
}

function cyl(gb: MB, mat: THREE.Material, rT: number, rB: number, h: number, x: number, y0: number, z: number, seg = 12, mode: 'v' | 'keep' = 'keep'): void {
  const g = new THREE.CylinderGeometry(rT, rB, h, seg, 1, false);
  g.translate(x, y0 + h / 2, z);
  gb.add(g, mat, mode);
}

function cone(gb: MB, mat: THREE.Material, r: number, h: number, x: number, y0: number, z: number, seg = 8, rotY = 0, mode: 'v' | 'keep' = 'v'): void {
  const g = new THREE.CylinderGeometry(0.02, r, h, seg, 1, true);
  if (rotY) g.rotateY(rotY);
  g.translate(x, y0 + h / 2, z);
  gb.add(g, mat, mode);
}

function sphere(gb: MB, mat: THREE.Material, r: number, x: number, y: number, z: number, ws = 10, hs = 7): void {
  const g = new THREE.SphereGeometry(r, ws, hs);
  g.translate(x, y, z); gb.add(g, mat, 'keep');
}

function archShape(w: number, h: number): THREE.Shape {
  const r = Math.min(w / 2, h);
  const sh = new THREE.Shape();
  sh.moveTo(-w / 2, 0); sh.lineTo(w / 2, 0); sh.lineTo(w / 2, h - r);
  sh.absarc(0, h - r, r, 0, PI, false);
  sh.lineTo(-w / 2, 0);
  return sh;
}

function faceBox(gb: MB, mat: THREE.Material, w: number, h: number, x: number, y0: number, z: number, yaw: number, depth = 0.16): void {
  box(gb, mat, w, h, depth, x, y0, z, yaw, 'keep');
}

function archOnFace(gb: MB, frame: THREE.Material, pane: THREE.Material | null, w: number, h: number, x: number, y0: number, z: number, yaw: number): void {
  const fg = new THREE.ExtrudeGeometry(archShape(w + 0.7, h + 0.55), { depth: 0.2, bevelEnabled: false, curveSegments: 6 });
  fg.translate(0, 0, -0.1); fg.rotateY(yaw); fg.translate(x, y0 - 0.2, z);
  gb.add(fg, frame, 'keep');
  if (pane) {
    const pg = new THREE.ExtrudeGeometry(archShape(w, h), { depth: 0.12, bevelEnabled: false, curveSegments: 6 });
    const nx = Math.sin(yaw), nz = Math.cos(yaw);
    pg.translate(0, 0, -0.06); pg.rotateY(yaw); pg.translate(x + nx * 0.09, y0, z + nz * 0.09);
    gb.add(pg, pane, 'keep');
  }
}

// ------------------------------------------------------------------ onion dome + cross

const ONION: Array<[number, number]> = [
  [0, 0], [0.42, 0.012], [0.72, 0.07], [0.92, 0.17], [1.02, 0.29], [1.04, 0.40],
  [0.96, 0.51], [0.78, 0.62], [0.55, 0.72], [0.34, 0.81], [0.19, 0.89], [0.09, 0.95], [0.03, 0.985], [0, 1],
];
function onion(gb: MB, mat: THREE.Material, r: number, h: number, x: number, y0: number, z: number, seg = 20): void {
  const pts = ONION.map(([px, py]) => new THREE.Vector2(px * r, py * h));
  const g = new THREE.LatheGeometry(pts, seg);
  g.translate(x, y0, z); gb.add(g, mat, 'keep');
}
function cross(gb: MB, mat: THREE.Material, x: number, y0: number, z: number, size = 2.2): void {
  const t = Math.max(0.08, size * 0.075);
  box(gb, mat, t, size, t, x, y0, z, 0, 'keep');
  box(gb, mat, size * 0.32, t, t, x, y0 + size * 0.78, z, 0, 'keep');
  box(gb, mat, size * 0.56, t, t, x, y0 + size * 0.62, z, 0, 'keep');
  const sg = new THREE.BoxGeometry(size * 0.34, t, t); sg.rotateZ(0.55); sg.translate(x, y0 + size * 24 / 100, z);
  gb.add(sg, mat, 'keep');
}

// ------------------------------------------------------------------ transformed building helpers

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

function terrainBase(terrain: TerrainSampler, x: number, z: number, rotY: number, hw: number, hd: number): number {
  let m = terrain.heightAt(x, z);
  const c = Math.cos(rotY), s = Math.sin(rotY);
  for (const [ux, uz] of [[-1, -1], [1, -1], [-1, 1], [1, 1], [0, 1], [0, -1], [1, 0], [-1, 0]] as [number, number][]) {
    const lx = ux * hw, lz = uz * hd;
    m = Math.min(m, terrain.heightAt(x + lx * c + lz * s, z - lx * s + lz * c));
  }
  return m;
}

// ------------------------------------------------------------------ Russian church

interface ChurchOpts {
  L: number; W: number; bodyH: number; domeR: number; domeH: number; drumH: number;
  domeMat: 'gold' | 'green'; wall: 'stone' | 'stoneWarm' | 'brick' | 'cream';
  bell?: boolean; apse?: boolean; small?: boolean; name?: string;
}

function buildChurch(g: MB, M: ZMats, o: ChurchOpts, baseY: number): void {
  const wallMat = o.wall === 'brick' ? M.brick : o.wall === 'cream' ? M.stoneWarm : o.wall === 'stoneWarm' ? M.stoneWarm : M.stone;
  const L = o.L, W = o.W, H = o.bodyH;
  const hw = L / 2 - 2, hd = W / 2 - 1.5;
  // foundation skirt + plinth
  box(g, M.concrete, L - 2, 3.2, W - 2, 0, baseY - 2.6, 0, 0, 'v');
  box(g, M.stoneWarm, L - 3, 1.1, W - 3, 0, baseY, 0, 0, 'v');
  // main nave
  box(g, wallMat, hw * 2, H, hd * 2, 0, baseY + 0.6, 0, 0, 'v');
  // corner pilasters + string course + cornice
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) box(g, M.stoneWarm, 0.9, H, 0.9, sx * (hw - 0.2), baseY + 0.6, sz * (hd - 0.2), 0, 'v');
  box(g, M.stoneWarm, hw * 2 + 0.5, 0.4, hd * 2 + 0.5, 0, baseY + 0.6 + H * 0.58, 0, 0, 'v');
  box(g, M.stoneWarm, hw * 2 + 0.7, 0.55, hd * 2 + 0.7, 0, baseY + 0.6 + H - 0.6, 0, 0, 'v');
  // arched windows on the long sides (z faces) and gable ends (x faces)
  const nWin = Math.max(2, Math.floor(hw * 2 / 4.2));
  for (let i = 0; i < nWin; i++) {
    const wx = -hw + 2.2 + (i / Math.max(1, nWin - 1)) * (hw * 2 - 4.4);
    for (const sz of [-1, 1]) {
      const yaw = sz > 0 ? 0 : PI;
      const zz = sz * (hd + 0.02);
      archOnFace(g, M.stoneWarm, M.glassBlue, 1.15, Math.min(3.2, H * 0.36), wx, baseY + 0.6 + H * 0.24, zz, yaw);
    }
  }
  for (const sx of [-1, 1]) {
    const yaw = sx > 0 ? PI / 2 : -PI / 2;
    archOnFace(g, M.stoneWarm, M.glassBlue, 1.3, Math.min(3.4, H * 0.38), sx * (hw + 0.02), baseY + 0.6 + H * 0.32, 0, yaw);
  }
  // zakomary (semicircular gables) along the top of the long walls
  for (let i = 0; i < nWin; i++) {
    const wx = -hw + 2.2 + (i / Math.max(1, nWin - 1)) * (hw * 2 - 4.4);
    for (const sz of [-1, 1]) {
      const fg = new THREE.ExtrudeGeometry(archShape(3.2, 1.5), { depth: 0.4, bevelEnabled: false, curveSegments: 8 });
      fg.translate(wx, baseY + 0.6 + H, sz * hd - (sz > 0 ? 0.36 : 0.04));
      g.add(fg, wallMat, 'v');
    }
  }
  // roof slab behind zakomary
  box(g, M.roofGreen, hw * 2 - 1.2, 0.7, hd * 2 - 1.2, 0, baseY + 0.6 + H, 0, 0, 'xz');
  // apse (east end, +X)
  if (o.apse !== false) {
    const ar = Math.min(hd * 0.72, 4.4);
    const ag = new THREE.CylinderGeometry(ar, ar, H * 0.8, 16, 1, false, -PI / 2, PI);
    ag.rotateY(PI / 2); ag.translate(hw + ar * 0.45, baseY + 0.5 + H * 0.4, 0);
    g.add(ag, wallMat, 'v');
    const ah = new THREE.SphereGeometry(ar, 16, 6, 0, TAU, 0, PI / 2);
    ah.scale(1, 0.45, 1); ah.translate(hw + ar * 0.45, baseY + 0.5 + H * 0.8, 0);
    g.add(ah, M.roofGreen, 'xz');
  }
  // octagonal drum + onion dome + cross
  const dr = Math.max(2.2, o.domeR * 0.74);
  const drumY = baseY + 0.6 + H;
  cyl(g, wallMat, dr, dr, o.drumH, 0, drumY, 0, 16, 'v');
  cyl(g, M.stoneWarm, dr + 0.22, dr + 0.22, 0.4, 0, drumY + o.drumH - 0.35, 0, 16);
  for (let k = 0; k < 8; k++) {
    const a = (k * TAU) / 8;
    faceBox(g, M.stoneWarm, 0.95, Math.min(2.6, o.drumH * 0.62), Math.sin(a) * (dr + 0.02), drumY + o.drumH * 0.18, Math.cos(a) * (dr + 0.02), a, 0.14);
    faceBox(g, M.glassBlue, 0.5, Math.min(1.9, o.drumH * 0.46), Math.sin(a) * (dr + 0.12), drumY + o.drumH * 0.22, Math.cos(a) * (dr + 0.12), a, 0.09);
  }
  const domeMat = o.domeMat === 'gold' ? M.gold : M.roofGreen;
  onion(g, domeMat, o.domeR, o.domeH, 0, drumY + o.drumH, 0, 22);
  sphere(g, M.gold, Math.max(0.14, o.domeR * 0.07), 0, drumY + o.drumH + o.domeH + 0.05, 0, 8, 6);
  cross(g, M.gold, 0, drumY + o.drumH + o.domeH + 0.1, 0, Math.max(1.7, o.domeH * 0.36));
  // tent-roof bell tower at the west end (-X)
  if (o.bell) {
    const bx = -hw - 1.6, bh = Math.min(H * 1.15, 14);
    box(g, wallMat, 5.0, bh, 5.0, bx, baseY + 0.4, 0, 0, 'v');
    box(g, M.stoneWarm, 5.4, 1.6, 5.4, bx, baseY + 0.2, 0, 0, 'v');
    box(g, M.stoneWarm, 5.3, 0.45, 5.3, bx, baseY + bh - 0.3, 0, 0, 'v');
    for (let k = 0; k < 4; k++) {
      const a = (k * PI) / 2, nx = Math.sin(a), nz = Math.cos(a);
      faceBox(g, M.stoneWarm, 1.5, 2.8, bx + nx * 2.52, baseY + bh - 4.4, nz * 2.52, a, 0.16);
      faceBox(g, M.glassBlue, 0.85, 2.0, bx + nx * 2.62, baseY + bh - 4.0, nz * 2.62, a, 0.1);
    }
    box(g, wallMat, 4.0, 2.2, 4.0, bx, baseY + bh + 0.15, 0, 0, 'v');
    box(g, M.stoneWarm, 4.3, 0.35, 4.3, bx, baseY + bh + 2.25, 0, 0, 'v');
    cone(g, M.roofGreen, 3.0, 7.5, bx, baseY + bh + 2.6, 0, 8, PI / 8);
    for (let k = 0; k < 8; k++) {
      const a = (k * TAU) / 8 + PI / 8;
      const rib = new THREE.CylinderGeometry(0.06, 0.16, 7.6, 5);
      rib.translate(0, 3.8, 0); rib.rotateX(-0.36); rib.rotateY(a);
      rib.translate(bx + Math.sin(a) * 1.2, baseY + bh + 2.6, Math.cos(a) * 1.2);
      g.add(rib, M.gold, 'keep');
    }
    cyl(g, M.gold, 0.08, 0.2, 2.0, bx, baseY + bh + 9.8, 0, 8);
    sphere(g, M.gold, 0.24, bx, baseY + bh + 11.9, 0, 8, 6);
    cross(g, M.gold, bx, baseY + bh + 12.0, 0, 1.6);
  }
  // small entrance porch on +Z
  box(g, wallMat, 3.6, 3.4, 2.2, 0, baseY + 0.5, hd + 1.1, 0, 'v');
  archOnFace(g, M.stoneWarm, M.glassBlue, 1.5, 2.6, 0, baseY + 0.5, hd + 2.22, 0);
  box(g, M.roofGreen, 4.4, 0.5, 2.9, 0, baseY + 3.8, hd + 1.2, 0, 'xz');
}

// ------------------------------------------------------------------ chambers (Old English Court / Romanov Chambers / Brotherhood)

interface ChambersOpts { L: number; W: number; h: number; wall: 'brick' | 'stone' | 'stoneWarm'; roofH: number; porch?: boolean; chimneys?: number; name?: string }

function buildChambers(g: MB, M: ZMats, o: ChambersOpts, baseY: number): void {
  const wallMat = o.wall === 'brick' ? M.brick : o.wall === 'stone' ? M.stone : M.stoneWarm;
  const hw = o.L / 2 - 0.5, hd = o.W / 2 - 0.5, H = o.h;
  box(g, M.concrete, o.L - 2, 2.6, o.W - 2, 0, baseY - 2.2, 0, 0, 'v');
  // ground podklet (stone) + upper brick/stone storey
  box(g, M.stoneWarm, hw * 2, H * 0.45, hd * 2, 0, baseY, 0, 0, 'v');
  box(g, M.stoneWarm, hw * 2 + 0.35, 0.4, hd * 2 + 0.35, 0, baseY + H * 0.45 - 0.2, 0, 0, 'v');
  box(g, wallMat, hw * 2 - 0.3, H * 0.6, hd * 2 - 0.3, 0, baseY + H * 0.45 + 0.2, 0, 0, 'v');
  box(g, M.stoneWarm, hw * 2 + 0.3, 0.45, hd * 2 + 0.3, 0, baseY + H * 1.05, 0, 0, 'v');
  // small rectangular windows with white surrounds, two rows
  const nW = Math.max(3, Math.floor(hw * 2 / 3.6));
  for (let i = 0; i < nW; i++) {
    const wx = -hw + 1.6 + (i / Math.max(1, nW - 1)) * (hw * 2 - 3.2);
    for (const sz of [-1, 1]) {
      const yaw = sz > 0 ? 0 : PI;
      faceBox(g, M.stoneWarm, 1.25, 1.7, wx, baseY + H * 0.62, sz * (hd - 0.12), yaw, 0.16);
      faceBox(g, M.glassBlue, 0.72, 1.2, wx, baseY + H * 0.64, sz * (hd - 0.12 + 0.09), yaw, 0.1);
      faceBox(g, M.stoneWarm, 1.0, 0.8, wx, baseY + H * 0.14, sz * (hd - 0.12), yaw, 0.14);
      faceBox(g, M.glassBlue, 0.56, 0.5, wx, baseY + H * 0.16, sz * (hd - 0.12 + 0.08), yaw, 0.08);
    }
  }
  // steep green gable roof (ridge along X)
  const rh = o.roofH;
  const shape = new THREE.Shape();
  shape.moveTo(-hd - 0.5, 0); shape.lineTo(hd + 0.5, 0); shape.lineTo(0, rh); shape.closePath();
  const rg = new THREE.ExtrudeGeometry(shape, { depth: hw * 2 + 0.8, bevelEnabled: false, curveSegments: 1 });
  rg.rotateY(PI / 2); rg.translate(-hw - 0.4, baseY + H * 1.1, 0);
  g.add(rg, M.roofGreen, 'v');
  // roof ridge + chimneys
  box(g, M.roofDark, hw * 2 + 0.8, 0.28, 0.5, 0, baseY + H * 1.1 + rh - 0.1, 0, 0, 'v');
  for (let i = 0; i < (o.chimneys ?? 0); i++) {
    const cx = -hw + 4 + i * (hw * 2 - 8) / Math.max(1, (o.chimneys ?? 1) - 1);
    box(g, M.brick, 1.2, rh * 0.9 + 1.8, 1.2, cx, baseY + H * 1.1 + rh * 0.4, -hd * 0.35, 0, 'v');
    box(g, M.stoneWarm, 1.45, 0.3, 1.45, cx, baseY + H * 1.1 + rh * 0.4 + rh * 0.9 + 1.8, -hd * 0.35, 0, 'v');
  }
  // porch (крыльцо): steps + small tent roof on +Z side
  if (o.porch) {
    const px = hw * 0.35, pz = hd + 2.3;
    box(g, M.stoneWarm, 5.2, 1.0, 3.2, px, baseY - 0.4, pz, 0, 'v');
    box(g, M.stoneWarm, 4.4, 1.0, 2.6, px, baseY + 0.6, pz - 0.3, 0, 'v');
    box(g, wallMat, 3.6, 3.4, 2.6, px, baseY + 1.6, pz - 0.5, 0, 'v');
    for (const sx of [-1, 1]) box(g, M.stoneWarm, 0.5, 3.6, 0.5, px + sx * 1.5, baseY + 1.6, pz + 0.7, 0, 'v');
    faceBox(g, M.glassBlue, 1.3, 2.4, px, baseY + 1.9, pz + 0.84, 0, 0.12);
    cone(g, M.roofGreen, 2.9, 3.8, px, baseY + 5.2, pz - 0.2, 4, PI / 4);
    sphere(g, M.gold, 0.16, px, baseY + 9.1, pz - 0.2, 6, 4);
  }
}

// ------------------------------------------------------------------ Concert Hall (glass crust)

function buildConcertHall(g: MB, M: ZMats, terrain: TerrainSampler): void {
  const cx = 863.9, cz = 512.5, rotY = 1.44; // PCA long axis (ang -1.44)
  const L = 128, W = 80;
  const yb = terrainBase(terrain, cx, cz, rotY, L / 2, W / 2);
  const sub = new MB();
  // local coordinates: x along L (-64..64), z along W (-40..40), y=0 at base datum yb
  // foundation + stone podium
  box(sub, M.concrete, L - 4, 4.0, W - 4, 0, -3.2, 0, 0, 'v');
  box(sub, M.stone, L - 8, 4.2, W - 8, 0, 0, 0, 0, 'v');
  box(sub, M.stoneWarm, L - 6, 0.5, W - 6, 0, 4.0, 0, 0, 'v');
  // main glass volume
  const bodyH = 15;
  box(sub, M.glass, L - 22, bodyH, W - 20, 0, 4.2, 0, 0, 'v');
  // vertical steel fins on the glass curtain walls
  for (let i = 0; i <= 14; i++) {
    const fx = -(L - 22) / 2 + i * (L - 22) / 14;
    for (const sz of [-1, 1]) box(sub, M.metal, 0.45, bodyH, 0.55, fx, 4.2, sz * ((W - 20) / 2 + 0.15), 0, 'v');
  }
  for (let j = 0; j <= 8; j++) {
    const fz = -(W - 20) / 2 + j * (W - 20) / 8;
    for (const sx of [-1, 1]) box(sub, M.metal, 0.55, bodyH, 0.45, sx * ((L - 22) / 2 + 0.15), 4.2, fz, 0, 'v');
  }
  // horizontal mullion bands
  for (const yy of [9.2, 14.2]) {
    box(sub, M.metal, L - 21.6, 0.35, 0.35, 0, yy, (W - 20) / 2 + 0.15, 0, 'v');
    box(sub, M.metal, L - 21.6, 0.35, 0.35, 0, yy, -(W - 20) / 2 - 0.15, 0, 'v');
  }
  // iconic folded sloping glass "crust" roof: rises from the front (+z) low edge to the back
  {
    const x0 = -(L - 26) / 2, x1 = (L - 26) / 2;
    const zLow = (W - 20) / 2 - 1, zHigh = -(W - 20) / 2 + 4;
    const nu = 14, nv = 7;
    const pos: number[] = [], uv: number[] = [];
    const hAt = (u: number, v: number): number => {
      const fold = Math.sin(u * PI * 5) * 1.9 * (0.35 + 0.65 * v);
      return 4.2 + bodyH + 1.0 + v * 11.5 + fold;
    };
    for (let i = 0; i < nu; i++) for (let j = 0; j < nv; j++) {
      const u0 = i / nu, u1 = (i + 1) / nu, v0 = j / nv, v1 = (j + 1) / nv;
      const P = (u: number, v: number): [number, number, number] => [
        x0 + (x1 - x0) * u, hAt(u, v), zLow + (zHigh - zLow) * v,
      ];
      const a = P(u0, v0), b = P(u1, v0), c = P(u1, v1), d = P(u0, v1);
      pos.push(...a, ...b, ...c, ...a, ...c, ...d);
      const S = 0.28;
      uv.push(u0 * 40 * S, v0 * 36 * S, u1 * 40 * S, v0 * 36 * S, u1 * 40 * S, v1 * 36 * S, u0 * 40 * S, v0 * 36 * S, u1 * 40 * S, v1 * 36 * S, u0 * 40 * S, v1 * 36 * S);
    }
    const rg = new THREE.BufferGeometry();
    rg.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
    rg.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
    rg.computeVertexNormals();
    sub.add(rg, M.glass, 'keep');
    // steel ribs along the folds (constant u) + edge beams
    for (let i = 0; i <= nu; i += 1) {
      const u = i / nu, px = x0 + (x1 - x0) * u;
      let prev: [number, number, number] | null = null;
      for (let j = 0; j <= nv; j++) {
        const v = j / nv, p: [number, number, number] = [px, hAt(u, v) + 0.18, zLow + (zHigh - zLow) * v];
        if (prev) {
          const ax = p[0] - prev[0], ay = p[1] - prev[1], az = p[2] - prev[2];
          const len = Math.hypot(ax, ay, az);
          const rib = new THREE.CylinderGeometry(0.14, 0.14, len, 5);
          const q = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), new THREE.Vector3(ax, ay, az).normalize());
          rib.applyQuaternion(q);
          rib.translate((p[0] + prev[0]) / 2, (p[1] + prev[1]) / 2, (p[2] + prev[2]) / 2);
          sub.add(rib, M.metal, 'keep');
        }
        prev = p;
      }
    }
    // side closure walls under the shell (stone end walls)
    for (const sx of [-1, 1]) {
      box(sub, M.stone, 1.2, 12, W - 22, sx * ((L - 26) / 2), 4.2, 2, 0, 'v');
    }
    // low front canopy
    box(sub, M.metal, L - 30, 0.5, 7, 0, 4.4, (W - 20) / 2 + 3.2, 0, 'v');
    for (let i = 0; i < 6; i++) box(sub, M.metal, 0.3, 4.3, 0.3, -(L - 34) / 2 + i * (L - 34) / 5, 0.2, (W - 20) / 2 + 6.2, 0, 'v');
  }
  // entrance stair podium on the park side (+z)
  for (let i = 0; i < 4; i++) box(sub, M.stoneWarm, 44 - i * 2, 0.45, 2.0, 0, 0.0 + i * 0.42, W / 2 - 2 + i * 1.4, 0, 'v');
  mergeInto(g, sub, cx, yb, cz, rotY);
}

// ------------------------------------------------------------------ Media Center (glass + green roof)

function buildMediaCenter(g: MB, M: ZMats, terrain: TerrainSampler): void {
  const cx = 607.5, cz = 480.7, rotY = -0.5;
  const L = 52, W = 30;
  const yb = terrainBase(terrain, cx, cz, rotY, L / 2, W / 2);
  const s = new MB();
  box(s, M.concrete, L - 3, 3.2, W - 3, 0, -2.6, 0, 0, 'v');
  box(s, M.stone, L - 5, 2.4, W - 5, 0, 0, 0, 0, 'v');
  box(s, M.stoneWarm, L - 4, 0.4, W - 4, 0, 2.4, 0, 0, 'v');
  // glazed pavilion
  box(s, M.glass, L - 10, 8.5, W - 9, 0, 2.8, 0, 0, 'v');
  for (let i = 0; i <= 9; i++) {
    const fx = -(L - 10) / 2 + i * (L - 10) / 9;
    for (const sz of [-1, 1]) box(s, M.metal, 0.35, 8.5, 0.45, fx, 2.8, sz * ((W - 9) / 2 + 0.12), 0, 'v');
  }
  for (const sx of [-1, 1]) box(s, M.metal, 0.45, 8.5, 0.35, sx * ((L - 10) / 2 + 0.12), 2.8, 0, 0, 'v');
  // sloped green roof with white fascia (rises toward the back)
  {
    const rh0 = 11.6, rh1 = 15.2;
    const zF = (W - 8) / 2, zB = -(W - 8) / 2;
    const xF = (L - 8) / 2;
    const pos: number[] = [];
    const A: [number, number, number] = [-xF, rh1, zF], B: [number, number, number] = [xF, rh1, zF];
    const C: [number, number, number] = [xF, rh0 + 2.2, zB], D: [number, number, number] = [-xF, rh0 + 2.2, zB];
    pos.push(...A, ...D, ...C, ...A, ...C, ...B);
    const rg = new THREE.BufferGeometry();
    rg.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
    rg.computeVertexNormals();
    s.add(rg, M.roofGreen, 'xz');
    box(s, M.stoneWarm, L - 6, 0.45, 0.5, 0, rh0 + 2.0, zB - 0.2, 0, 'v');
    box(s, M.stoneWarm, L - 6, 0.45, 0.5, 0, rh1 - 0.2, zF + 0.1, 0, 'v');
    for (const sx of [-1, 1]) box(s, M.stoneWarm, 0.5, 1.2, W - 8, sx * (xF + 0.2), rh0 + 1.5, 0, 0, 'v');
  }
  mergeInto(g, s, cx, yb, cz, rotY);
}

// ------------------------------------------------------------------ Floating bridge (парящий мост)

const BRIDGE_A: [number, number] = [811.6, 589.2];
const BRIDGE_B: [number, number] = [729.5, 606.9];
const BRIDGE_TIP: [number, number] = [755.4, 702.8];
const BRIDGE_MID_A: [number, number] = [786.2, 646.2];
const BRIDGE_MID_B: [number, number] = [742.2, 654.5];

function buildFloatingBridge(g: MB, M: ZMats, terrain: TerrainSampler): void {
  const deckY = Math.max(terrain.heightAt(BRIDGE_A[0], BRIDGE_A[1]), terrain.heightAt(BRIDGE_B[0], BRIDGE_B[1])) + 3.9;
  const tipY = deckY - 0.5;
  const arm = (root: [number, number], mid: [number, number]) => {
    const pts: Array<[number, number, number]> = [
      [root[0], root[1], deckY + 0.25], [mid[0], mid[1], (deckY + tipY) / 2], [BRIDGE_TIP[0], BRIDGE_TIP[1], tipY],
    ];
    for (let i = 0; i < pts.length - 1; i++) {
      const a = pts[i], b = pts[i + 1];
      const dx = b[0] - a[0], dz = b[1] - a[1], len = Math.hypot(dx, dz);
      const tx = dx / len, tz = dz / len, nx = tz, nz = -tx;
      const w = 3.4;
      const yA = a[2], yB = b[2];
      // deck top quad (wood), deck slab underside (concrete), glass balustrades + steel rails
      const P = (px: number, py: number, pz: number, off: number): [number, number, number] => [px + nx * off, py, pz + nz * off];
      const quad = (mat: THREE.Material, off1: number, off2: number, yo: number, yb2: number, mode: 'v' | 'xz' | 'keep') => {
        const A1 = P(a[0], yA + yo, a[1], off1), A2 = P(a[0], yA + yo, a[1], off2);
        const B1 = P(b[0], yB + yb2, b[1], off1), B2 = P(b[0], yB + yb2, b[1], off2);
        const pos = [...A1, ...A2, ...B2, ...A1, ...B2, ...B1];
        const geo = new THREE.BufferGeometry();
        geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
        geo.computeVertexNormals();
        g.add(geo, mat, mode);
      };
      quad(M.wood, -w, w, 0, 0, 'xz'); // deck surface
      quad(M.concrete, -w, w, -0.85, -0.85, 'v'); // soffit
      quad(M.concrete, -w, -w, 0, -0.85, 'v'); quad(M.concrete, w, w, 0, -0.85, 'v');
      // balustrades: glass panels + steel top rail on both edges, with posts
      for (const side of [-1, 1]) {
        const off = side * (w - 0.08);
        quad(M.glass, off, off, 1.25, 1.25, 'keep');
        const A = P(a[0], yA + 1.25, a[1], off), B = P(b[0], yB + 1.25, b[1], off);
        const rail = new THREE.CylinderGeometry(0.07, 0.07, len, 6);
        const q = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), new THREE.Vector3(B[0] - A[0], B[1] - A[1], B[2] - A[2]).normalize());
        rail.applyQuaternion(q); rail.translate((A[0] + B[0]) / 2, (A[1] + B[1]) / 2, (A[2] + B[2]) / 2);
        g.add(rail, M.metal, 'keep');
        const nPosts = Math.max(2, Math.round(len / 4));
        for (let k = 0; k <= nPosts; k++) {
          const t = k / nPosts;
          const px = a[0] + dx * t + nx * off, pz = a[1] + dz * t + nz * off, py = yA + (yB - yA) * t;
          box(g, M.metal, 0.12, 1.3, 0.12, px, py - 0.05, pz, 0, 'keep');
        }
      }
      // support struts down to terrain
      const nSup = Math.max(1, Math.round(len / 22));
      for (let k = 0; k <= nSup; k++) {
        const t = k / nSup; if (k === 0 && i === 0) continue;
        const px = a[0] + dx * t, pz = a[1] + dz * t, topY = yA + (yB - yA) * t - 0.8;
        const gy = terrain.heightAt(px, pz) - 0.3;
        const hh = topY - gy; if (hh < 0.3) continue;
        box(g, M.concrete, 1.0, hh, 1.0, px, gy, pz, Math.atan2(tx, tz), 'v');
        box(g, M.metal, 1.7, 0.45, 1.7, px, topY - 0.4, pz, 0, 'keep');
      }
    }
  };
  arm(BRIDGE_A, BRIDGE_MID_A);
  arm(BRIDGE_B, BRIDGE_MID_B);
  // round viewing deck at the tip + glass parapet
  const dg = new THREE.CylinderGeometry(8.4, 8.4, 0.9, 32, 1, false);
  dg.translate(BRIDGE_TIP[0], tipY - 0.45, BRIDGE_TIP[1]);
  g.add(dg, M.wood, 'xz');
  const dg2 = new THREE.CylinderGeometry(8.55, 8.55, 1.5, 32, 1, true);
  dg2.translate(BRIDGE_TIP[0], tipY + 0.7, BRIDGE_TIP[1]);
  g.add(dg2, M.glass, 'keep');
  const rail = new THREE.TorusGeometry(8.5, 0.09, 6, 32);
  rail.rotateX(PI / 2); rail.translate(BRIDGE_TIP[0], tipY + 1.45, BRIDGE_TIP[1]);
  g.add(rail, M.metal, 'keep');
  // foundation column under the viewing deck
  const gy = terrain.heightAt(BRIDGE_TIP[0], BRIDGE_TIP[1]) - 0.4;
  box(g, M.concrete, 3.4, Math.max(0.5, tipY - 1.0 - gy), 3.4, BRIDGE_TIP[0], gy, BRIDGE_TIP[1], 0, 'v');
}

// ------------------------------------------------------------------ main builder

const CHURCHES: Array<{ x: number; z: number; ang: number; o: ChurchOpts }> = [
  { x: 539.0, z: 388.2, ang: -0.24, o: { L: 22, W: 16, bodyH: 11, domeR: 3.0, domeH: 5.6, drumH: 4.6, domeMat: 'gold', wall: 'cream', bell: true } }, // Варвара
  { x: 716.6, z: 377.2, ang: 0.06, o: { L: 46, W: 24, bodyH: 13, domeR: 3.6, domeH: 6.4, drumH: 5.2, domeMat: 'gold', wall: 'stone', bell: true } }, // Знаменский собор
  { x: 623.5, z: 367.6, ang: 0.06, o: { L: 26, W: 16, bodyH: 8.5, domeR: 2.5, domeH: 4.6, drumH: 3.8, domeMat: 'gold', wall: 'stoneWarm', bell: false, small: true } }, // Максим Блаженный
  { x: 831.4, z: 355.3, ang: -0.55, o: { L: 28, W: 17, bodyH: 10, domeR: 2.7, domeH: 5.0, drumH: 4.2, domeMat: 'gold', wall: 'stone', bell: true } }, // Георгий
  { x: 935.4, z: 285.4, ang: -0.42, o: { L: 24, W: 16, bodyH: 10, domeR: 2.6, domeH: 4.8, drumH: 4.0, domeMat: 'green', wall: 'stone', bell: true } }, // Рождество Иоанна
  { x: 850.2, z: 628.8, ang: 0.39, o: { L: 22, W: 15, bodyH: 9, domeR: 2.5, domeH: 4.6, drumH: 4.0, domeMat: 'green', wall: 'stoneWarm', bell: true, small: true } }, // Зачатие Анны
];

export function buildZaryadyeVarvarka(terrain: TerrainSampler): THREE.Group {
  const M = makeMats();
  const g = new MB();

  buildConcertHall(g, M, terrain);
  buildMediaCenter(g, M, terrain);
  buildFloatingBridge(g, M, terrain);

  for (const c of CHURCHES) {
    const s = new MB();
    const yb = terrainBase(terrain, c.x, c.z, -c.ang, c.o.L / 2, c.o.W / 2);
    buildChurch(s, M, c.o, yb);
    mergeInto(g, s, c.x, 0, c.z, -c.ang);
  }

  // Chambers: Old English Court, Romanov Chambers, Znamensky Brotherhood building
  const chambers: Array<{ x: number; z: number; ang: number; o: ChambersOpts }> = [
    { x: 597.5, z: 390.6, ang: 0.26, o: { L: 24, W: 15, h: 7.2, wall: 'stone', roofH: 5.4, porch: true, chimneys: 2 } }, // Старый Английский двор
    { x: 735.5, z: 338.9, ang: 0.26, o: { L: 24, W: 13, h: 7.6, wall: 'brick', roofH: 5.2, porch: true, chimneys: 2 } }, // Палаты Романовых
    { x: 708.8, z: 349.6, ang: 0.01, o: { L: 30, W: 12, h: 8.0, wall: 'stoneWarm', roofH: 4.6, porch: false, chimneys: 1 } }, // Братский корпус
  ];
  for (const c of chambers) {
    const s = new MB();
    const yb = terrainBase(terrain, c.x, c.z, -c.ang, c.o.L / 2, c.o.W / 2);
    buildChambers(s, M, c.o, yb);
    mergeInto(g, s, c.x, 0, c.z, -c.ang);
  }

  return g.group('zaryadye_varvarka');
}
