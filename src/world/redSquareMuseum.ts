/* BIKE MOSCOW 2.0 — State Historical Museum (Исторический музей), Red Square north end.
 *
 * Self-contained, original procedural model in Russian Revival style: red-brick walls with
 * white-stone trim, two landmark tent towers with gold double-headed eagle finials, flanking
 * turrets, triple-arch windows, kokoshnik gables, portal, mosaic frieze and a steep green roof.
 *
 * Contract matches createLandmark(): returns THREE.Group centred on X/Z over the footprint,
 * grounded at y = 0, front facade facing +Z, deterministic, with userData
 * { kind, seed, scale, height, unbeautified..., footprint, triangles }.
 *
 * Textures are generated procedurally at runtime on <canvas> (no external assets); in a
 * non-DOM environment (Node unit tests) plain colour materials are used instead.
 */

import * as THREE from 'three';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';

const TAU = Math.PI * 2;
const PI = Math.PI;

export interface MuseumOptions {
  seed?: number;
  scale?: number;
}

// ---------------------------------------------------------------- deterministic rng

function mulberry32(seed: number): () => number {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

// ---------------------------------------------------------------- procedural textures

type TexSet = {
  brick: THREE.CanvasTexture | null;
  brickDark: THREE.CanvasTexture | null;
  brickBump: THREE.CanvasTexture | null;
  white: THREE.CanvasTexture | null;
  roof: THREE.CanvasTexture | null;
  mosaic: THREE.CanvasTexture | null;
  wood: THREE.CanvasTexture | null;
};

let texCache: TexSet | null = null;

function makeCanvas(size: number): HTMLCanvasElement | null {
  if (typeof document === 'undefined') return null;
  const c = document.createElement('canvas');
  c.width = size; c.height = size;
  return c;
}

function finishTex(c: HTMLCanvasElement, renderer?: unknown): THREE.CanvasTexture | null {
  if (typeof document === 'undefined') return null;
  const t = new THREE.CanvasTexture(c);
  t.wrapS = THREE.RepeatWrapping; t.wrapT = THREE.RepeatWrapping;
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 4;
  void renderer;
  return t;
}

function makeBrick(dark = false): THREE.CanvasTexture | null {
  const S = 512; const c = makeCanvas(S); if (!c) return null;
  const ctx = c.getContext('2d'); if (!ctx) return null;
  const rng = mulberry32(dark ? 0x51a2b3 : 0x51a2b1);
  // 4 m x 4 m tile: 12 bricks across, 24 courses -> ~0.33 x 0.17 m bricks (readable at distance).
  ctx.fillStyle = dark ? '#8a7a6c' : '#b5a795'; ctx.fillRect(0, 0, S, S);
  const cols = 10, rows = 20;
  const bw = S / cols, bh = S / rows;
  const palette = dark
    ? ['#6e2c21', '#7a3025', '#63251c', '#83382a', '#6b2a20', '#762e22']
    : ['#a24330', '#ae4c37', '#923b2a', '#bd5b42', '#9b422e', '#ac4a35', '#c46349', '#8d3828'];
  for (let r = 0; r < rows; r++) {
    const off = (r % 2) * (bw / 2) + (rng() - 0.5) * 1.2;
    for (let i = -1; i <= cols; i++) {
      const x = i * bw + off;
      const y = r * bh;
      const col = palette[Math.floor(rng() * palette.length)];
      ctx.fillStyle = col;
      ctx.fillRect(x + 1, y + 1, bw - 2, bh - 2);
      // Slight top highlight / bottom shade for relief.
      ctx.fillStyle = 'rgba(255,228,204,0.20)';
      ctx.fillRect(x + 1, y + 1, bw - 2, 1.6);
      ctx.fillStyle = 'rgba(30,8,4,0.34)';
      ctx.fillRect(x + 1, y + bh - 2.8, bw - 2, 1.9);
      // Weathering speckles.
      for (let k = 0; k < 3; k++) {
        const px = x + 2 + rng() * (bw - 5), py = y + 2 + rng() * (bh - 5);
        ctx.fillStyle = rng() > 0.5 ? 'rgba(40,12,8,0.18)' : 'rgba(255,210,180,0.12)';
        ctx.fillRect(px, py, 1 + rng() * 2.5, 1 + rng() * 1.6);
      }
      // Occasional pale fire-brick and soot-dark brick break up the field at distance.
      if (rng() < 0.045) { ctx.fillStyle = 'rgba(228,176,128,0.32)'; ctx.fillRect(x + 2, y + 2, bw - 5, bh - 5); }
      if (rng() < 0.045) { ctx.fillStyle = 'rgba(46,22,16,0.30)'; ctx.fillRect(x + 2, y + 2, bw - 5, bh - 5); }
    }
  }
  // Soft rain / soot streaks (deterministic) so the tiled field reads weathered, not uniform.
  for (let k = 0; k < 8; k++) {
    const x = rng() * S;
    const g = ctx.createLinearGradient(x, 0, x + 20, 0);
    g.addColorStop(0, 'rgba(26,14,10,0)'); g.addColorStop(0.5, 'rgba(26,14,10,0.15)'); g.addColorStop(1, 'rgba(26,14,10,0)');
    ctx.fillStyle = g; ctx.fillRect(x, 0, 22, S);
  }
  return finishTex(c);
}

/** Greyscale mortar/brick relief for bump mapping (same layout as makeBrick; not colour-managed). */
function makeBrickBump(): THREE.CanvasTexture | null {
  const S = 256; const c = makeCanvas(S); if (!c) return null;
  const ctx = c.getContext('2d'); if (!ctx) return null;
  const rng = mulberry32(0x51a2b9);
  ctx.fillStyle = '#e2e2e2'; ctx.fillRect(0, 0, S, S); // raised lime mortar
  const cols = 10, rows = 20, bw = S / cols, bh = S / rows;
  for (let r = 0; r < rows; r++) {
    const off = (r % 2) * (bw / 2);
    for (let i = -1; i <= cols; i++) {
      const v = 86 + Math.floor(rng() * 42);
      ctx.fillStyle = 'rgb(' + v + ',' + v + ',' + v + ')';
      ctx.fillRect(i * bw + off + 1, r * bh + 1, bw - 2, bh - 2);
      ctx.fillStyle = 'rgba(255,255,255,0.30)';
      ctx.fillRect(i * bw + off + 1, r * bh + 1, bw - 2, 1.6);
    }
  }
  const t = new THREE.CanvasTexture(c);
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.anisotropy = 4;
  return t;
}

function makeWhiteStone(): THREE.CanvasTexture | null {
  const S = 256; const c = makeCanvas(S); if (!c) return null;
  const ctx = c.getContext('2d'); if (!ctx) return null;
  const rng = mulberry32(0x77aa11);
  ctx.fillStyle = '#e8e0cf'; ctx.fillRect(0, 0, S, S);
  // Subtle ashlar blocks (2 m tile, 4 rows).
  const rows = 4, rh = S / rows;
  for (let r = 0; r < rows; r++) {
    for (let i = -1; i < 3; i++) {
      const w = S / 2, x = i * w + (r % 2) * w / 2;
      ctx.fillStyle = rng() > 0.5 ? '#eee7d8' : '#e3dac7';
      ctx.fillRect(x + 1, r * rh + 1, w - 2, rh - 2);
      ctx.strokeStyle = 'rgba(135,120,100,0.28)'; ctx.lineWidth = 1.4;
      ctx.strokeRect(x + 0.7, r * rh + 0.7, w - 1.4, rh - 1.4);
    }
  }
  for (let k = 0; k < 240; k++) {
    ctx.fillStyle = rng() > 0.5 ? 'rgba(90,75,60,0.07)' : 'rgba(255,255,245,0.10)';
    ctx.fillRect(rng() * S, rng() * S, 1 + rng() * 3, 1 + rng() * 2);
  }
  return finishTex(c);
}

function makeRoof(): THREE.CanvasTexture | null {
  const S = 256; const c = makeCanvas(S); if (!c) return null;
  const ctx = c.getContext('2d'); if (!ctx) return null;
  const rng = mulberry32(0x3199ab);
  ctx.fillStyle = '#557468'; ctx.fillRect(0, 0, S, S);
  // Standing-seam / scale strips with vertical ribs and patina variation (2 m tile).
  const strips = 8, sw = S / strips;
  for (let i = 0; i < strips; i++) {
    const shade = ['#53736a', '#5a7c70', '#4c6c62', '#62867a', '#507167'][Math.floor(rng() * 5)];
    ctx.fillStyle = shade; ctx.fillRect(i * sw, 0, sw, S);
    ctx.fillStyle = 'rgba(20,35,30,0.35)'; ctx.fillRect(i * sw, 0, 2.2, S);
    ctx.fillStyle = 'rgba(200,230,215,0.10)'; ctx.fillRect(i * sw + 2.2, 0, 2, S);
    for (let k = 0; k < 26; k++) {
      ctx.fillStyle = rng() > 0.5 ? 'rgba(190,215,195,0.08)' : 'rgba(25,45,38,0.10)';
      ctx.fillRect(i * sw + rng() * sw, rng() * S, 2 + rng() * 4, 2 + rng() * 5);
    }
  }
  return finishTex(c);
}

function makeMosaic(): THREE.CanvasTexture | null {
  const S = 128; const c = makeCanvas(S); if (!c) return null;
  const ctx = c.getContext('2d'); if (!ctx) return null;
  ctx.fillStyle = '#e8dfc8'; ctx.fillRect(0, 0, S, S);
  const n = 4, s = S / n;
  for (let r = 0; r < n; r++) for (let i = 0; i < n; i++) {
    const cx = i * s + s / 2, cy = r * s + s / 2;
    const col = (r + i) % 2 === 0 ? '#9c2f22' : '#2f6b54';
    ctx.fillStyle = col;
    ctx.beginPath();
    ctx.moveTo(cx, cy - s * 0.36); ctx.lineTo(cx + s * 0.36, cy); ctx.lineTo(cx, cy + s * 0.36); ctx.lineTo(cx - s * 0.36, cy);
    ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#e9c264';
    ctx.beginPath(); ctx.arc(cx, cy, s * 0.12, 0, TAU); ctx.fill();
  }
  return finishTex(c);
}

function makeWood(): THREE.CanvasTexture | null {
  const S = 128; const c = makeCanvas(S); if (!c) return null;
  const ctx = c.getContext('2d'); if (!ctx) return null;
  const rng = mulberry32(0x1234ab);
  ctx.fillStyle = '#35221a'; ctx.fillRect(0, 0, S, S);
  for (let i = 0; i < 5; i++) {
    ctx.fillStyle = i % 2 ? '#3b261c' : '#2f1e16';
    ctx.fillRect(i * S / 5, 0, S / 5 - 2, S);
    ctx.fillStyle = 'rgba(0,0,0,0.55)'; ctx.fillRect(i * S / 5 + S / 5 - 2, 0, 2, S);
  }
  for (let k = 0; k < 90; k++) {
    ctx.fillStyle = rng() > 0.5 ? 'rgba(255,220,180,0.05)' : 'rgba(0,0,0,0.12)';
    ctx.fillRect(rng() * S, rng() * S, 1, 4 + rng() * 14);
  }
  return finishTex(c);
}

function getTextures(): TexSet {
  if (texCache) return texCache;
  texCache = {
    brick: makeBrick(false),
    brickDark: makeBrick(true),
    brickBump: makeBrickBump(),
    white: makeWhiteStone(),
    roof: makeRoof(),
    mosaic: makeMosaic(),
    wood: makeWood(),
  };
  return texCache;
}

// ---------------------------------------------------------------- materials

type MSet = {
  brick: THREE.MeshStandardMaterial;
  brickDark: THREE.MeshStandardMaterial;
  brickWarm: THREE.MeshStandardMaterial;
  white: THREE.MeshStandardMaterial;
  whiteWarm: THREE.MeshStandardMaterial;
  roof: THREE.MeshStandardMaterial;
  roofDark: THREE.MeshStandardMaterial;
  gold: THREE.MeshStandardMaterial;
  goldLight: THREE.MeshStandardMaterial;
  glass: THREE.MeshStandardMaterial;
  glassWarm: THREE.MeshStandardMaterial;
  mosaic: THREE.MeshStandardMaterial;
  wood: THREE.MeshStandardMaterial;
  dark: THREE.MeshStandardMaterial;
  green: THREE.MeshStandardMaterial;
};

let matCache: MSet | null = null;

function getMaterials(): MSet {
  if (matCache) return matCache;
  const tx = getTextures();
  const std = (name: string, color: number, o: Partial<THREE.MeshStandardMaterialParameters> = {}, pbrName?: string): THREE.MeshStandardMaterial => {
    const m = new THREE.MeshStandardMaterial({ color, roughness: 0.9, metalness: 0, ...o });
    m.name = pbrName || ('hm_' + name);
    return m;
  };
  // The lm_* material names opt the main masonry/glazing/roof materials into
  // applyLandmarkPhotoMaterials() (CC0 Poly Haven brick/stucco/glass/greenmetal);
  // mosaic, carved white work, gold and wood keep their bespoke procedural maps.
  // The brick fields are intentionally kept on our own warm canvas map (hm_*) so the
  // museum reads as red-brick next to the Kremlin wall instead of the dark photo brick.
  matCache = {
    brick: std('brick', 0xffffff, tx.brick ? { map: tx.brick, bumpMap: tx.brickBump, bumpScale: 0.05 } : { color: 0x9c3b2b }, 'hm_brick'),
    brickDark: std('brickDark', 0xffffff, tx.brickDark ? { map: tx.brickDark, bumpMap: tx.brickBump, bumpScale: 0.05 } : { color: 0x752a1d }, 'hm_brickDark'),
    brickWarm: std('brickWarm', 0xf2d0c0, tx.brick ? { map: tx.brick, bumpMap: tx.brickBump, bumpScale: 0.045 } : { color: 0xa8432f }, 'hm_brickWarm'),
    white: std('white', 0xf2ebdc, tx.white ? { map: tx.white } : { color: 0xe8e0cf }, 'lm_white'),
    whiteWarm: std('whiteWarm', 0xf4ecdc, { roughness: 0.84 }, 'lm_whiteWarm'),
    roof: std('roof', 0xffffff, tx.roof ? { map: tx.roof } : { color: 0x557468 }, 'lm_roofGreen'),
    roofDark: std('roofDark', 0x47645a, { roughness: 0.72 }),
    gold: std('gold', 0xd9a93e, { metalness: 0.72, roughness: 0.28 }, 'lm_gold'),
    goldLight: std('goldLight', 0xf2cc63, { metalness: 0.65, roughness: 0.25 }, 'lm_goldLight'),
    glass: std('glass', 0x1a262d, { metalness: 0.2, roughness: 0.22 }, 'lm_window'),
    glassWarm: std('glassWarm', 0x4a3a28, { metalness: 0.15, roughness: 0.26 }, 'lm_windowWarm'),
    mosaic: std('mosaic', 0xffffff, tx.mosaic ? { map: tx.mosaic } : { color: 0xb14a32 }),
    wood: std('wood', 0xffffff, tx.wood ? { map: tx.wood } : { color: 0x3a251b }),
    dark: std('dark', 0x241d19, { roughness: 0.85 }),
    green: std('green', 0x3f6656, { roughness: 0.8 }),
  };
  return matCache;
}

// ---------------------------------------------------------------- geometry accumulator

class LayerBuilder {
  private layers = new Map<THREE.Material, THREE.BufferGeometry[]>();
  triangles = 0;

  add(geo: THREE.BufferGeometry, mat: THREE.Material): void {
    const g = geo.index ? geo.toNonIndexed() : geo;
    if (!g.getAttribute('normal')) g.computeVertexNormals();
    if (!g.getAttribute('uv')) {
      const n = g.getAttribute('position').count;
      g.setAttribute('uv', new THREE.Float32BufferAttribute(new Float32Array(n * 2), 2));
    }
    let list = this.layers.get(mat);
    if (!list) { list = []; this.layers.set(mat, list); }
    list.push(g);
    this.triangles += g.getAttribute('position').count / 3;
  }

  finish(name: string): THREE.Group {
    const group = new THREE.Group();
    group.name = 'landmark:' + name;
    for (const [material, geos] of this.layers) {
      const merged = mergeGeometries(geos, false);
      if (!merged) throw new Error('Historical Museum geometry merge failed: ' + name);
      for (const g of geos) g.dispose();
      const mesh = new THREE.Mesh(merged, material);
      mesh.name = name + ':' + material.name;
      mesh.castShadow = true; mesh.receiveShadow = true;
      group.add(mesh);
    }
    const box = new THREE.Box3().setFromObject(group);
    const cx = (box.min.x + box.max.x) / 2;
    const cz = (box.min.z + box.max.z) / 2;
    const by = box.min.y;
    for (const child of group.children) {
      const mesh = child as THREE.Mesh;
      mesh.geometry.translate(-cx, -by, -cz);
      mesh.geometry.computeBoundingBox();
      mesh.geometry.computeBoundingSphere();
    }
    group.userData.height = Math.round((box.max.y - box.min.y) * 100) / 100;
    group.userData.footprint = [
      Math.round((box.max.x - box.min.x) * 100) / 100,
      Math.round((box.max.z - box.min.z) * 100) / 100,
    ];
    group.userData.triangles = Math.round(this.triangles);
    return group;
  }
}

type LB = LayerBuilder;
type Mat = THREE.Material;

/** BoxGeometry with UVs scaled to world metres so the brick/stone texture keeps its scale. */
function boxGeo(w: number, h: number, d: number, uvs = 4): THREE.BoxGeometry {
  const g = new THREE.BoxGeometry(w, h, d);
  const uv = g.getAttribute('uv');
  // BoxGeometry face order: +X, -X, +Y, -Y, +Z, -Z (4 vertices each, 0..23 for 1 segment).
  const dims: [number, number][] = [[d, h], [d, h], [w, d], [w, d], [w, h], [w, h]];
  for (let f = 0; f < 6; f++) {
    for (let k = 0; k < 4; k++) {
      const i = f * 4 + k;
      if (i >= uv.count) continue;
      uv.setXY(i, uv.getX(i) * dims[f][0] / uvs, uv.getY(i) * dims[f][1] / uvs);
    }
  }
  uv.needsUpdate = true;
  return g;
}

function addBox(b: LB, mat: Mat, w: number, h: number, d: number, x: number, y0: number, z: number, uv = 4, ry = 0): void {
  const g = boxGeo(w, h, d, uv);
  if (ry !== 0) g.rotateY(ry);
  g.translate(x, y0 + h / 2, z);
  b.add(g, mat);
}

function addCyl(b: LB, mat: Mat, rTop: number, rBot: number, h: number, x: number, y0: number, z: number, seg = 12, uvs = 3): void {
  const g = new THREE.CylinderGeometry(rTop, rBot, h, seg, 1, false);
  const uv = g.getAttribute('uv');
  for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) * (TAU * Math.max(rTop, rBot)) / uvs, uv.getY(i) * h / uvs);
  g.translate(x, y0 + h / 2, z);
  b.add(g, mat);
}

function addCone(b: LB, mat: Mat, r: number, h: number, x: number, y0: number, z: number, seg = 8, uvs = 3): void {
  const g = new THREE.ConeGeometry(r, h, seg, 1, false);
  const uv = g.getAttribute('uv');
  for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) * (TAU * r) / uvs, uv.getY(i) * h / uvs);
  g.translate(x, y0 + h / 2, z);
  b.add(g, mat);
}

function addSphere(b: LB, mat: Mat, r: number, x: number, y: number, z: number): void {
  const g = new THREE.SphereGeometry(r, 16, 12);
  g.translate(x, y, z);
  b.add(g, mat);
}

/** Half-round dome/cap. */
function addDome(b: LB, mat: Mat, r: number, x: number, y: number, z: number, sy = 1): void {
  const g = new THREE.SphereGeometry(r, 24, 12, 0, TAU, 0, PI / 2);
  if (sy !== 1) g.scale(1, sy, 1);
  g.translate(x, y, z);
  b.add(g, mat);
}

/** Gable roof ridge along X. */
function addGableRoof(b: LB, mat: Mat, width: number, depth: number, h: number, x: number, y0: number, z: number): void {
  const sh = new THREE.Shape();
  sh.moveTo(-depth / 2, 0); sh.lineTo(depth / 2, 0); sh.lineTo(0, h); sh.closePath();
  const g = new THREE.ExtrudeGeometry(sh, { depth: width, bevelEnabled: false, curveSegments: 1 });
  const uv = g.getAttribute('uv');
  for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) / 3, uv.getY(i) / 3);
  g.rotateY(PI / 2); g.translate(-width / 2, 0, 0); g.translate(x, y0, z);
  b.add(g, mat);
}

/** Arch shape with bottom centre at (0,0), extruded depth along +Z. */
function archShape(w: number, h: number): THREE.Shape {
  const r = Math.min(w / 2, h);
  const sh = new THREE.Shape();
  sh.moveTo(-w / 2, 0); sh.lineTo(w / 2, 0); sh.lineTo(w / 2, h - r);
  sh.absarc(0, h - r, r, 0, PI, false);
  sh.lineTo(-w / 2, 0);
  return sh;
}

function addArch(b: LB, mat: Mat, w: number, h: number, x: number, y0: number, z: number, yaw = 0, depth = 0.35): void {
  const g = new THREE.ExtrudeGeometry(archShape(w, h), { depth, bevelEnabled: false, curveSegments: 10 });
  if (yaw !== 0) g.rotateY(yaw);
  g.translate(x, y0, z);
  b.add(g, mat);
}

/** Arched window: pale stone surround, dark glazing, cross mullions. */
function addArchWindow(b: LB, M: MSet, w: number, h: number, x: number, y0: number, z: number, yaw = 0, warm = false, ornate = true): void {
  const nx = Math.sin(yaw), nz = Math.cos(yaw);
  const tx = Math.cos(yaw), tz = -Math.sin(yaw);
  addArch(b, M.white, w + 1.0, h + 0.9, x, y0 - 0.45, z + nz * 0.02, yaw, 0.30);
  // Glass sits 2 cm proud of the solid stone arch face so it is never occluded by the frame.
  addArch(b, warm ? M.glassWarm : M.glass, w, h, x + nx * 0.34, y0, z + nz * 0.34, yaw, 0.10);
  // Mullions (thin white bars) laid over the glass.
  const gz = z + nz * 0.455;
  const gx = x + nx * 0.455;
  addBox(b, M.whiteWarm, 0.10, h, 0.08, gx, y0, gz, 2, yaw);
  const bars = Math.max(2, Math.round(h / 1.5));
  for (let i = 1; i < bars; i++) addBox(b, M.whiteWarm, w, 0.09, 0.08, gx, y0 + (h * i) / bars, gz, 2, yaw);
  // Keystone / arch hood.
  addBox(b, M.white, w * 0.24, 0.5, 0.42, x + nx * 0.26, y0 + h + 0.16, z + nz * 0.26, 2, yaw);
  if (ornate) {
    // White sill slab + imposts at the springing (the museum's carved-story window dressings).
    addBox(b, M.white, w + 1.5, 0.3, 0.58, x + nx * 0.2, y0 - 0.74, z + nz * 0.2, 2.5, yaw);
    const springY = y0 + h - Math.min(w / 2, h) - 0.26;
    for (const s2 of [-1, 1]) {
      addBox(b, M.white, 0.32, 0.3, 0.46, x + nx * 0.26 + tx * s2 * (w / 2 + 0.2), springY, z + nz * 0.26 + tz * s2 * (w / 2 + 0.2), 2, yaw);
    }
    // Slender white colonnettes framing the larger windows.
    if (w >= 1.7) {
      for (const s2 of [-1, 1]) {
        addCyl(b, M.white, 0.085, 0.115, h * 0.82, x + nx * 0.24 + tx * s2 * (w / 2 + 0.6), y0 + 0.12, z + nz * 0.24 + tz * s2 * (w / 2 + 0.6), 8, 2);
      }
    }
  }
}

/** Small pointed kokoshnik gable (extruded pentagon) facing +Z. */
function addKokoshnik(b: LB, mat: Mat, w: number, h: number, x: number, y0: number, z: number, depth = 0.4, yaw = 0, cheap = false): void {
  const sh = new THREE.Shape();
  sh.moveTo(-w / 2, 0);
  sh.lineTo(-w / 2, h * 0.45);
  sh.quadraticCurveTo(-w * 0.32, h * 0.72, 0, h);
  sh.quadraticCurveTo(w * 0.32, h * 0.72, w / 2, h * 0.45);
  sh.lineTo(w / 2, 0);
  sh.closePath();
  const g = new THREE.ExtrudeGeometry(sh, cheap
    ? { depth, bevelEnabled: false, curveSegments: 2 }
    : { depth, bevelEnabled: true, bevelThickness: 0.06, bevelSize: 0.06, bevelSegments: 1, curveSegments: 8 });
  if (yaw !== 0) g.rotateY(yaw);
  g.translate(x, y0, z);
  b.add(g, mat);
}

/** Gold double-headed eagle finial approximated by silhouette wings + body. */
function addEagle(b: LB, M: MSet, x: number, y: number, z: number, s = 1): void {
  addSphere(b, M.gold, 0.34 * s, x, y, z);
  for (const sx of [-1, 1]) {
    const wg = new THREE.BoxGeometry(1.3 * s, 0.16 * s, 0.28 * s);
    wg.rotateZ(sx * 0.72);
    wg.translate(x + sx * 0.7 * s, y + 0.55 * s, z);
    b.add(wg, M.gold);
    const wg2 = new THREE.BoxGeometry(0.95 * s, 0.14 * s, 0.22 * s);
    wg2.rotateZ(sx * 0.35);
    wg2.translate(x + sx * 0.5 * s, y + 0.2 * s, z);
    b.add(wg2, M.goldLight);
  }
  for (const sx of [-1, 1]) {
    const wg3 = new THREE.BoxGeometry(0.7 * s, 0.12 * s, 0.18 * s);
    wg3.rotateZ(sx * 1.05);
    wg3.translate(x + sx * 0.95 * s, y + 0.85 * s, z);
    b.add(wg3, M.gold);
    const wg4 = new THREE.BoxGeometry(0.55 * s, 0.11 * s, 0.18 * s);
    wg4.rotateZ(sx * 0.18);
    wg4.translate(x + sx * 0.32 * s, y - 0.08 * s, z);
    b.add(wg4, M.goldLight);
  }
  addBox(b, M.gold, 0.14 * s, 0.6 * s, 0.14 * s, x, y - 0.55 * s, z, 1);
  addBox(b, M.goldLight, 0.42 * s, 0.1 * s, 0.16 * s, x, y + 1.12 * s, z, 1);
}

/** Small gold two-bar cross with slanted foot bar. */
function addSpire(b: LB, M: MSet, x: number, y0: number, z: number, h: number, r = 0.14): void {
  addCyl(b, M.gold, r * 0.55, r, h, x, y0, z, 6, 2);
  addSphere(b, M.gold, r * 1.35, x, y0 + h * 0.42, z);
}

/** White-stone corbel arcade band along front facade. */
function addArcadeBand(b: LB, M: MSet, x0: number, x1: number, y: number, z: number, step = 1.7): void {
  addBox(b, M.white, x1 - x0, 0.42, 0.42, (x0 + x1) / 2, y, z, 3);
  addBox(b, M.white, x1 - x0, 0.32, 0.34, (x0 + x1) / 2, y + 1.15, z, 3);
  for (let x = x0 + step / 2; x < x1; x += step) {
    addArch(b, M.white, step * 0.62, 0.9, x, y + 0.34, z + 0.06, 0, 0.24);
  }
}

// ---------------------------------------------------------------- the building

function buildMuseum(b: LB, seed: number): void {
  const M = getMaterials();
  const rng = mulberry32(seed || 4);
  void rng;

  const W2 = 34;          // half facade width (68 m total)
  const FRONT = 22;       // front main wall plane z
  const BACK = -24;       // back of main block
  const DEPTH = FRONT - BACK;

  // ---- main body ---------------------------------------------------------
  addBox(b, M.brick, W2 * 2, 23.4, DEPTH, 0, 0, (FRONT + BACK) / 2, 4);
  // White stone plinth.
  addBox(b, M.white, W2 * 2 + 0.7, 1.5, DEPTH + 0.7, 0, 0, (FRONT + BACK) / 2 + 0.1, 2.5);
  addBox(b, M.brickDark, W2 * 2 + 0.45, 0.32, DEPTH + 0.45, 0, 1.5, (FRONT + BACK) / 2 + 0.05, 3);
  // Main cornice + white fret band under it.
  addBox(b, M.white, W2 * 2 + 1.4, 0.85, DEPTH + 1.4, 0, 22.2, (FRONT + BACK) / 2, 2.5);
  addBox(b, M.brickDark, W2 * 2 + 1.0, 0.5, DEPTH + 1.0, 0, 22.0, (FRONT + BACK) / 2, 3);
  // Mid-tier cornice.
  addBox(b, M.white, W2 * 2 + 0.5, 0.45, DEPTH + 0.5, 0, 12.15, (FRONT + BACK) / 2, 2.5);
  // Mosaic frieze band between tiers (visible, colourful).
  addBox(b, M.mosaic, W2 * 2 - 1.4, 0.86, 0.1, 0, 21.0, FRONT + 0.07, 1.6);

  // ---- corner pavilions and white pilasters ------------------------------
  for (const sx of [-1, 1]) {
    // Corner pilaster strips on the facade.
    addBox(b, M.white, 0.82, 21.0, 0.5, sx * (W2 - 0.9), 1.5, FRONT + 0.22, 2.5);
    addBox(b, M.white, 0.68, 21.0, 0.45, sx * (W2 - 6.0), 1.5, FRONT + 0.2, 2.5);
    addBox(b, M.white, 0.6, 21.0, 0.45, sx * 21.8, 1.5, FRONT + 0.2, 2.5);
    // Brick pilaster strips (liseny) between the window bays, with white capitals.
    for (const bx of [23.15, 28.5, 32.4]) {
      addBox(b, M.brickWarm, 0.6, 8.6, 0.26, sx * bx, 3.0, FRONT + 0.16, 3);
      addBox(b, M.brickWarm, 0.6, 7.2, 0.26, sx * bx, 13.3, FRONT + 0.16, 3);
      addBox(b, M.white, 0.82, 0.34, 0.4, sx * bx, 11.72, FRONT + 0.2, 2.5);
      addBox(b, M.white, 0.82, 0.34, 0.4, sx * bx, 20.62, FRONT + 0.2, 2.5);
    }
    // Small blind arcature (поребрик) below the ground-tier windows.
    for (let ax = 22.15; ax <= 32.9; ax += 0.86) {
      addArch(b, M.white, 0.5, 0.6, sx * ax, 2.28, FRONT + 0.16, 0, 0.12);
    }
    // Side facade corner strips (east/west).
    addBox(b, M.white, 0.55, 20.4, 1.0, sx * (W2 + 0.12), 1.5, FRONT - 1.2, 2.5);
    addBox(b, M.white, 0.55, 20.4, 1.0, sx * (W2 + 0.12), 1.5, BACK + 1.2, 2.5);
  }

  // ---- ground tier windows (y 3.4..10.2) ---------------------------------
  for (const sx of [-1, 1]) {
    // Outer wing: two tall arched windows.
    addArchWindow(b, M, 2.35, 5.9, sx * 26.0, 3.7, FRONT + 0.12);
    addArchWindow(b, M, 1.75, 4.6, sx * 30.8, 4.2, FRONT + 0.12);
    // Bay between wing and tower.
    addArchWindow(b, M, 2.35, 5.9, sx * 19.4, 3.7, FRONT + 0.12);
    // Small paired lower windows under the mid cornice.
    addBox(b, M.white, 4.8, 0.3, 0.4, sx * 26.0, 10.82, FRONT + 0.22, 2.5);
    // Kokoshnik hoods over the ground-tier windows (white outer, brick inner).
    for (const [wx, ww, yy] of [[26.0, 2.35, 9.72], [30.8, 1.75, 8.95], [19.4, 2.35, 9.72]] as [number, number, number][]) {
      addKokoshnik(b, M.white, ww + 1.15, 1.05, sx * wx, yy, FRONT + 0.28, 0.28, 0, true);
      addKokoshnik(b, M.brickWarm, ww + 0.72, 0.76, sx * wx, yy + 0.1, FRONT + 0.54, 0.16, 0, true);
    }
  }

  // ---- upper tier windows (y 14..20.4) -----------------------------------
  for (const sx of [-1, 1]) {
    addArchWindow(b, M, 1.85, 4.4, sx * 26.1, 14.4, FRONT + 0.12);
    addArchWindow(b, M, 1.85, 4.4, sx * 30.9, 14.4, FRONT + 0.12, 0, true);
    // Paired arched windows on the outer bays.
    addArchWindow(b, M, 1.35, 3.7, sx * 24.0, 14.7, FRONT + 0.12, 0, true);
    addArchWindow(b, M, 1.35, 3.7, sx * 28.1, 14.7, FRONT + 0.12, 0, true);
  }
  // Decorative arcade band under the upper cornice across the wings.
  addArcadeBand(b, M, -W2 + 1.6, -21.6, 20.35, FRONT + 0.12);
  addArcadeBand(b, M, 21.6, W2 - 1.6, 20.35, FRONT + 0.12);
  // Corbel dentils along the lower part of the facade.
  for (let x = -W2 + 1.4; x <= W2 - 1.4; x += 1.15) {
    addBox(b, M.white, 0.42, 0.5, 0.3, x, 11.6, FRONT + 0.16, 2.5);
  }

  // ---- central risalit (x -10..10) ----------------------------------------
  addBox(b, M.brick, 20.0, 27.5, 2.4, 0, 0, FRONT + 1.0, 4);
  addBox(b, M.white, 20.8, 1.4, 2.9, 0, 0, FRONT + 1.0, 2.5); // plinth
  addBox(b, M.white, 21.0, 0.5, 2.8, 0, 12.1, FRONT + 1.1, 2.5);
  addBox(b, M.white, 21.2, 0.8, 2.9, 0, 26.9, FRONT + 1.0, 2.5);
  // Vertical white pilasters framing the risalit.
  for (const sx of [-1, 1]) {
    addBox(b, M.white, 0.95, 25.2, 0.55, sx * 9.1, 1.5, FRONT + 2.35, 2.5);
    addBox(b, M.white, 0.75, 25.2, 0.5, sx * 5.2, 1.5, FRONT + 2.3, 2.5);
  }
  // Triple tall lower windows.
  for (const x of [-7.0, 0, 7.0]) addArchWindow(b, M, x === 0 ? 2.6 : 2.25, 6.3, x, 3.2, FRONT + 2.35, 0, x !== 0);
  // Portal in the middle: white stone surround + ogee arch + dark doors + steps.
  addBox(b, M.white, 6.4, 8.2, 0.85, 0, 0, FRONT + 2.55, 2.5);
  addKokoshnik(b, M.white, 6.8, 3.4, 0, 7.9, FRONT + 2.55, 0.6);
  addArch(b, M.brickDark, 4.2, 6.2, 0, 0.1, FRONT + 2.98, 0, 0.26);
  addBox(b, M.wood, 3.5, 5.4, 0.22, 0, 0.4, FRONT + 3.16, 1.6);
  addBox(b, M.dark, 0.12, 5.3, 0.16, 0, 0.45, FRONT + 3.24, 1.6);
  for (const sx of [-1, 1]) {
    addCyl(b, M.white, 0.34, 0.38, 4.8, sx * 2.35, 0.9, FRONT + 3.2, 10, 2);
    addBox(b, M.white, 0.95, 0.42, 0.95, sx * 2.35, 5.55, FRONT + 3.2, 2);
    addCyl(b, M.white, 0.25, 0.3, 1.2, sx * 2.35, 5.95, FRONT + 3.2, 10, 2);
  }
  // Steps down to the square.
  for (let i = 0; i < 3; i++) addBox(b, M.white, 9.4 - i * 0.9, 0.22, 1.1, 0, 0.0 - i * 0.0, FRONT + 3.55 + i * 0.75, 2.5);
  // Upper tier: three arched windows + mosaic spandrel band.
  for (const x of [-6.4, 0, 6.4]) addArchWindow(b, M, 2.3, 4.8, x, 13.6, FRONT + 2.35, 0, x === 0);
  addBox(b, M.mosaic, 18.2, 0.62, 0.12, 0, 21.9, FRONT + 2.45, 1.6);
  // White kokoshnik hoods over the risalit windows (both tiers).
  for (const [wx, ww, yy] of [[-6.4, 2.3, 19.1], [0, 2.3, 19.1], [6.4, 2.3, 19.1]] as [number, number, number][]) {
    addKokoshnik(b, M.white, ww + 1.2, 1.1, wx, yy, FRONT + 2.52, 0.3, 0, true);
    addKokoshnik(b, M.brickWarm, ww + 0.75, 0.8, wx, yy + 0.1, FRONT + 2.78, 0.18, 0, true);
  }
  for (const [wx, ww, yy] of [[-7.0, 2.25, 9.62], [0, 2.6, 9.62], [7.0, 2.25, 9.62]] as [number, number, number][]) {
    addKokoshnik(b, M.white, ww + 1.15, 1.05, wx, yy, FRONT + 2.52, 0.3, 0, true);
    addKokoshnik(b, M.brickWarm, ww + 0.72, 0.76, wx, yy + 0.1, FRONT + 2.78, 0.18, 0, true);
  }
  // Blind arcature strip at the risalit base.
  for (let ax = -9.0; ax <= 9.0; ax += 0.86) addArch(b, M.white, 0.5, 0.62, ax, 2.28, FRONT + 2.5, 0, 0.12);
  // Big central triple-arch kokoshnik gable over the risalit.
  addBox(b, M.brick, 14.4, 4.2, 1.7, 0, 27.5, FRONT + 0.8, 4);
  addKokoshnik(b, M.white, 14.8, 4.6, 0, 27.3, FRONT + 1.55, 0.55);
  addKokoshnik(b, M.brick, 11.2, 3.5, 0, 28.6, FRONT + 1.95, 0.35);
  for (const sx of [-1, 1]) addArchWindow(b, M, 1.55, 3.2, sx * 4.4, 28.2, FRONT + 2.1, 0, true);
  // Icon in the gable niche.
  addArch(b, M.gold, 1.1, 1.8, 0, 29.7, FRONT + 2.3, 0, 0.16);
  // Central hipped roof (weathered green metal) behind the great kokoshnik gable.
  addBox(b, M.roofDark, 17.6, 0.9, 11.0, 0, 31.6, FRONT - 4.4, 3);
  addGableRoof(b, M.roof, 17.6, 11.4, 6.4, 0, 31.95, FRONT - 4.4);
  // Saw-tooth ridge cresting, gold finials (the metal roof's silhouette against the sky).
  for (let x = -7.7; x <= 7.7; x += 0.62) addBox(b, M.whiteWarm, 0.14, 0.8, 0.14, x, 38.35, FRONT - 4.4, 1.5);
  addBox(b, M.whiteWarm, 15.8, 0.16, 0.22, 0, 38.92, FRONT - 4.4, 2);
  for (const fx of [-4.6, 4.6]) addSpire(b, M, fx, 38.95, FRONT - 4.4, 1.8, 0.1);

  // ---- two main tent towers (x = ±13.8) -----------------------------------
  for (const sx of [-1, 1]) {
    const tx = sx * 13.8, tz = FRONT + 1.6;
    addBox(b, M.brick, 9.2, 33.0, 9.2, tx, 0, tz, 4);
    addBox(b, M.white, 9.9, 1.5, 9.9, tx, 0, tz, 2.5);
    // White belt courses.
    for (const y of [11.6, 21.6, 30.2]) addBox(b, M.white, 10.0, y === 11.6 ? 0.6 : 0.5, 10.0, tx, y, tz, 2.5);
    // Corner pilasters.
    for (const ax of [-1, 1]) for (const az of [-1, 1]) {
      addBox(b, M.white, 0.75, 31.2, 0.75, tx + ax * 4.45, 1.5, tz + az * 4.45, 2.5);
    }
    // Arcaded belt near the top of the tower.
    addArcadeBand(b, M, tx - 4.4, tx + 4.4, 30.5, tz + 4.62, 1.45);
    // Windows: tall arch on the lower level, paired arches on the upper level.
    addArchWindow(b, M, 2.25, 5.7, tx, 3.5, tz + 4.62, 0, true);
    addArchWindow(b, M, 1.25, 3.3, tx - 1.35, 14.2, tz + 4.62, 0);
    addArchWindow(b, M, 1.25, 3.3, tx + 1.35, 14.2, tz + 4.62, 0);
    addArchWindow(b, M, 1.55, 3.1, tx, 23.2, tz + 4.62, 0, true);
    // Kokoshnik hoods over the tower windows.
    addKokoshnik(b, M.white, 3.5, 1.1, tx, 9.65, tz + 4.72, 0.3, 0, true);
    addKokoshnik(b, M.brickWarm, 2.95, 0.8, tx, 9.77, tz + 4.98, 0.18, 0, true);
    for (const hx of [tx - 1.35, tx + 1.35]) addKokoshnik(b, M.white, 2.15, 0.95, hx, 17.72, tz + 4.72, 0.26, 0, true);
    addKokoshnik(b, M.white, 2.6, 1.05, tx, 26.5, tz + 4.72, 0.28, 0, true);
    addKokoshnik(b, M.brickWarm, 2.1, 0.76, tx, 26.6, tz + 4.98, 0.16, 0, true);
    // Side faces of the tower.
    addArchWindow(b, M, 1.3, 3.6, tx + sx * 4.62, 14.4, tz, sx * PI / 2);
    // Upper octagonal belfry tier: arched openings on all eight faces + white ribs.
    addBox(b, M.white, 8.2, 0.6, 8.2, tx, 32.9, tz, 2.5);
    const drum = new THREE.CylinderGeometry(3.55, 4.3, 3.4, 8, 1, false);
    drum.rotateY(PI / 8);
    drum.translate(tx, 35.2, tz);
    b.add(drum, M.brick);
    for (let k = 0; k < 8; k++) {
      const a = (k / 8) * TAU;
      addArchWindow(b, M, 1.05, 2.05, tx + Math.sin(a) * 3.78, 34.05, tz + Math.cos(a) * 3.78, a, true, false);
      const ac = a + PI / 8;
      addCyl(b, M.white, 0.16, 0.2, 3.2, tx + Math.sin(ac) * 4.02, 33.5, tz + Math.cos(ac) * 4.02, 8, 2);
    }
    addCyl(b, M.white, 3.85, 4.0, 0.5, tx, 36.9, tz, 20, 2.5);
    // Crown of small white kokoshniks below the tent (one per octagon face).
    for (let k = 0; k < 8; k++) {
      const a = (k / 8) * TAU;
      addKokoshnik(b, M.white, 1.7, 1.25, tx + Math.sin(a) * 4.1, 36.3, tz + Math.cos(a) * 4.1, 0.26, a, true);
    }
    // Octagonal green tent roof with gold ribs and spire.
    const tent = new THREE.ConeGeometry(4.15, 11.2, 16, 1, false);
    const uv = tent.getAttribute('uv');
    for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) * 6, uv.getY(i) * 3.2);
    tent.translate(tx, 37.4 + 5.6, tz);
    b.add(tent, M.roof);
    for (let k = 0; k < 8; k++) {
      const a = (k / 8) * TAU;
      const rib = new THREE.BoxGeometry(0.16, 11.0, 0.16);
      rib.rotateZ(0.33 * Math.sin(a)); rib.rotateX(-0.33 * Math.cos(a));
      rib.translate(tx + Math.sin(a) * 2.35, 43.0, tz + Math.cos(a) * 2.35);
      b.add(rib, M.whiteWarm);
    }
    addCyl(b, M.gold, 0.14, 0.26, 3.4, tx, 48.6, tz, 12, 2);
    addSphere(b, M.gold, 0.32, tx, 50.6, tz);
    addEagle(b, M, tx, 53.6, tz, 1.0);
  }

  // ---- outer flanking turrets (x = ±28.6) ---------------------------------
  for (const sx of [-1, 1]) {
    const tx = sx * 28.6, tz = FRONT - 2.2;
    addBox(b, M.brick, 6.6, 27.0, 6.6, tx, 0, tz, 4);
    addBox(b, M.white, 7.2, 1.5, 7.2, tx, 0, tz, 2.5);
    addBox(b, M.white, 7.2, 0.55, 7.2, tx, 21.4, tz, 2.5);
    for (const ax of [-1, 1]) for (const az of [-1, 1]) {
      addBox(b, M.white, 0.6, 25.4, 0.6, tx + ax * 3.15, 1.5, tz + az * 3.15, 2.5);
    }
    addArcadeBand(b, M, tx - 3.1, tx + 3.1, 25.0, tz + 3.33, 1.35);
    addArchWindow(b, M, 1.75, 4.6, tx, 4.0, tz + 3.32, 0, true);
    addArchWindow(b, M, 1.35, 3.2, tx, 14.6, tz + 3.32, 0);
    addKokoshnik(b, M.white, 2.9, 1.05, tx, 8.85, tz + 3.42, 0.28, 0, true);
    addKokoshnik(b, M.brickWarm, 2.3, 0.76, tx, 8.96, tz + 3.68, 0.16, 0, true);
    addKokoshnik(b, M.white, 2.4, 0.95, tx, 18.05, tz + 3.42, 0.26, 0, true);
    addCyl(b, M.brick, 2.65, 3.1, 2.4, tx, 27.0, tz, 16, 3);
    addCyl(b, M.white, 2.85, 2.9, 0.45, tx, 29.2, tz, 20, 2.5);
    for (let k = 0; k < 8; k++) {
      const a = (k / 8) * TAU;
      addKokoshnik(b, M.white, 1.4, 1.0, tx + Math.sin(a) * 2.95, 29.15, tz + Math.cos(a) * 2.95, 0.24, a, true);
    }
    addCone(b, M.roof, 3.05, 7.4, tx, 29.5, tz, 16, 3);
    addSpire(b, M, tx, 36.7, tz, 2.6, 0.11);
    addEagle(b, M, tx, 39.9, tz, 0.6);
  }

  // ---- low outer gables / porches at the far ends -------------------------
  for (const sx of [-1, 1]) {
    const x = sx * 31.0;
    addBox(b, M.brick, 5.0, 13.5, 2.2, x, 0, FRONT + 0.6, 3.5);
    addBox(b, M.white, 5.4, 0.5, 2.5, x, 11.2, FRONT + 0.6, 2.5);
    addKokoshnik(b, M.brick, 4.6, 2.9, x, 13.5, FRONT + 1.4, 0.45);
    addKokoshnik(b, M.white, 4.9, 2.4, x, 13.6, FRONT + 1.72, 0.3);
    addArchWindow(b, M, 1.6, 3.6, x, 2.4, FRONT + 1.72, 0);
    // Small green tent roof behind the gable.
    addCone(b, M.roof, 2.3, 4.2, x, 15.2, FRONT - 0.6, 4, 3);
  }

  // ---- main steep green roof ----------------------------------------------
  addGableRoof(b, M.roof, 62, DEPTH + 2.6, 11.5, 0, 23.2, (FRONT + BACK) / 2);
  addBox(b, M.roofDark, 62.6, 0.7, DEPTH + 3.0, 0, 23.1, (FRONT + BACK) / 2, 3);
  // Brick kokoshnik gables breaking the wing roofline against the sky.
  for (const sx of [-1, 1]) {
    for (const kx of [23.0, 25.9, 28.8, 31.7]) {
      addKokoshnik(b, M.white, 2.7, 1.75, sx * kx, 23.3, FRONT - 0.2, 0.3, 0, true);
      addKokoshnik(b, M.brick, 2.15, 1.4, sx * kx, 23.4, FRONT + 0.06, 0.3, 0, true);
    }
  }
  // Roof ridge cresting.
  addBox(b, M.whiteWarm, 50, 0.35, 0.35, 0, 34.6, (FRONT + BACK) / 2, 2.5);
  // Two small tented dormers on the roof front slope.
  for (const sx of [-1, 1]) {
    addBox(b, M.brick, 3.6, 3.2, 2.6, sx * 17.0, 25.2, FRONT - 2.4, 3.5);
    addKokoshnik(b, M.white, 3.8, 1.7, sx * 17.0, 28.3, FRONT - 1.1, 0.3);
    addCone(b, M.roof, 2.5, 4.8, sx * 17.0, 28.4, FRONT - 2.4, 4, 3);
  }

  // ---- side facades (east / west): rows of windows ------------------------
  for (const sx of [-1, 1]) {
    const fx = sx * (W2 + 0.12);
    const yaw = sx * PI / 2;
    for (const z of [FRONT - 4.0, FRONT - 9.4, FRONT - 14.8, FRONT - 20.2, BACK + 17.8, BACK + 12.4, BACK + 7.0, BACK + 1.8]) {
      addArchWindow(b, M, 1.75, 4.6, fx, 3.6, z, yaw, z > 0);
      addArchWindow(b, M, 1.65, 3.8, fx, 14.6, z, yaw);
      addKokoshnik(b, M.white, 2.7, 1.05, fx + sx * 0.18, 19.05, z, 0.28, yaw, true);
    }
    // Brick liseny between the side bays + a white belt course.
    for (let z = FRONT - 6.7; z >= BACK + 2; z -= 5.4) {
      addBox(b, M.brickWarm, 0.24, 20.6, 0.62, sx * (W2 + 0.16), 1.5, z, 3.5);
      addBox(b, M.white, 0.34, 0.3, 0.82, sx * (W2 + 0.22), 11.72, z, 2.5);
    }
    // Side arcade band + cornice already wrap the body; add white corner quoins.
    addBox(b, M.white, 0.5, 21.2, 0.85, sx * (W2 + 0.25), 1.5, FRONT - 0.6, 2.5);
    addBox(b, M.white, 0.5, 21.2, 0.85, sx * (W2 + 0.25), 1.5, BACK + 0.6, 2.5);
  }

  // ---- rear wing and back facade ------------------------------------------
  addBox(b, M.brick, 44, 19.5, 28, 0, 0, BACK - 14, 4);
  addBox(b, M.white, 44.7, 1.4, 28.4, 0, 0, BACK - 14, 2.5);
  addBox(b, M.white, 45.1, 0.65, 28.8, 0, 19.2, BACK - 14, 2.5);
  addGableRoof(b, M.roof, 45, 29.5, 6.8, 0, 19.8, BACK - 14);
  for (const x of [-16, -8, 0, 8, 16]) {
    addArchWindow(b, M, 1.7, 4.2, x, 11.2, BACK - 28.1, PI);
    addArchWindow(b, M, 1.6, 3.4, x, 3.4, BACK - 28.1, PI);
  }
  // Rear stairs / low porch.
  addBox(b, M.brick, 12, 12, 5, 0, 0, BACK - 30.5, 3.5);
  addBox(b, M.white, 12.6, 0.5, 5.5, 0, 11.8, BACK - 30.5, 2.5);
  addGableRoof(b, M.roof, 12.6, 5.8, 3.0, 0, 12.3, BACK - 30.5);

  // ---- ornamental v2 details: hoods, dentils, roof dormers, cresting -------
  // Keel kokoshnik hoods over the upper-tier windows on both wings.
  for (const sx of [-1, 1]) {
    for (const [wx, w] of [[26.1, 1.85], [30.9, 1.85], [24.0, 1.35], [28.1, 1.35]] as [number, number][]) {
      addKokoshnik(b, M.white, w + 0.95, 1.15, sx * wx, 19.35, FRONT + 0.26, 0.34);
      addKokoshnik(b, M.brickWarm, w + 0.55, 0.8, sx * wx, 19.45, FRONT + 0.58, 0.2);
    }
    // White string course below the ground-tier windows.
    addBox(b, M.white, 12.2, 0.28, 0.35, sx * 27.4, 2.95, FRONT + 0.16, 2.5);
  }
  // Dentil rows under the main cornice and the risalit cornice.
  for (let x = -W2 + 1.2; x <= W2 - 1.2; x += 0.82) {
    addBox(b, M.white, 0.34, 0.4, 0.3, x, 21.78, FRONT + 0.24, 2.5);
  }
  for (let x = -9.4; x <= 9.4; x += 0.82) {
    addBox(b, M.white, 0.34, 0.42, 0.34, x, 26.45, FRONT + 2.42, 2.5);
  }
  for (const sx of [-1, 1]) {
    for (let z = FRONT - 1.5; z >= BACK + 1.5; z -= 0.9) {
      addBox(b, M.white, 0.3, 0.4, 0.34, sx * (W2 + 0.3), 21.78, z, 2.5);
    }
  }
  // Four extra roof dormers with kokoshnik gables and green tent caps.
  for (const dx of [-25.0, -8.0, 8.0, 25.0]) {
    addBox(b, M.brick, 3.3, 3.0, 2.4, dx, 25.0, FRONT - 2.6, 3.5);
    addBox(b, M.white, 3.6, 0.35, 2.7, dx, 27.85, FRONT - 2.6, 2.5);
    addKokoshnik(b, M.white, 3.5, 1.6, dx, 28.15, FRONT - 1.35, 0.3);
    const cap = new THREE.ConeGeometry(2.35, 4.4, 4, 1, false);
    cap.rotateY(PI / 4);
    cap.translate(dx, 28.3 + 2.2, FRONT - 2.6);
    b.add(cap, M.roof);
    addSpire(b, M, dx, 32.6, FRONT - 2.6, 1.7, 0.09);
  }
  // Ridge cresting: pale metal bars and small finials along the main roof ridge.
  const ridgeZ = (FRONT + BACK) / 2;
  for (let x = -24; x <= 24; x += 4) {
    addBox(b, M.whiteWarm, 0.16, 0.85, 0.16, x, 34.55, ridgeZ, 1.5);
  }
  addBox(b, M.whiteWarm, 49, 0.16, 0.24, 0, 34.95, ridgeZ, 2);
  for (const x of [-32, -16, 0, 16, 32]) addSpire(b, M, x, 34.7, ridgeZ, 1.6, 0.12);
  // Portal door furniture: bronze handles and panel bands on the oak doors.
  for (const sx of [-1, 1]) {
    addBox(b, M.wood, 1.5, 5.2, 0.08, sx * 0.85, 0.5, FRONT + 3.3, 1.4);
    addCyl(b, M.gold, 0.06, 0.06, 0.7, sx * 0.32, 2.2, FRONT + 3.42, 8, 1);
    addBox(b, M.gold, 0.28, 0.12, 0.16, sx * 0.32, 2.85, FRONT + 3.4, 1);
  }
  // Brick-and-white window surrounds on the rear wing upper windows.
  for (const x of [-16, -8, 0, 8, 16]) {
    addKokoshnik(b, M.white, 2.5, 1.1, x, 15.55, BACK - 28.15, 0.3);
  }

  // ---- small details: flagpole? none. Bollards handled elsewhere. ---------
}

// ---------------------------------------------------------------- public API

/**
 * Build the State Historical Museum landmark.
 * Contract compatible with `createLandmark('historicalMuseum', opts)`.
 */
export function createHistoricalMuseum(opts: MuseumOptions = {}): THREE.Group {
  const seed = opts.seed === undefined ? 4 : (Number(opts.seed) >>> 0);
  const b = new LayerBuilder();
  buildMuseum(b, seed);
  const group = b.finish('historicalMuseum');
  group.userData.kind = 'historicalMuseum';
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
  // Horizontal fit to the measured OSM block (diamond (0,62.5)-(42.5,103.5)-(85,72.6)-(43.1,30.9),
  // ~85 x 81 m with its rotation): the raw 69.4 x 86.1 m massing rotated 36 deg spans 107 x 110 m
  // and reached north into the Resurrection Gates. A 0.75 XZ squeeze maps it onto the OSM
  // footprint while keeping the full tower height (54.6 m, Y untouched, towers stay square).
  const fitXZ = 0.75;
  group.scale.set(group.scale.x * fitXZ, group.scale.y, group.scale.z * fitXZ);
  const fpFit = group.userData.footprint as number[];
  group.userData.footprint = [Math.round(fpFit[0] * fitXZ), Math.round(fpFit[1] * fitXZ)];
  return group;
}
