/* BIKE MOSCOW 2.0 — detailed Kremlin Red Square facade (east wall + its towers).
 *
 * Owner: @bike-07. Geometry is an original procedural model placed at measured OSM
 * coordinates (relations in the Kremlin bbox, converted to the kremlin landmark's local
 * frame: +X east, +Z south, metres). Local origin is the `kremlin` LANDMARKS entry
 * (55.75162 N, 37.61812 E), so the village of towers sits on the real wall line:
 *   Угловая Арсенальная (-99.7,-391.4) -> Никольская (-19.3,-322.0) ->
 *   Сенатская (90.5,-209.3) -> Спасская (204.1,-101.1) -> Царская (214.6,-69.0) ->
 *   Набатная (233.3,-21.6) -> Константино-Еленинская (263.4,50.4) ->
 *   Беклемишевская (318.1,210.6).
 *
 * The module is self-contained: it returns merged-by-material geometry parts in the
 * kremlin landmark local frame; `landmarks.ts` `buildKremlin` adds them to its Builder.
 * Materials use deterministic procedural canvas textures (brick courses, limestone,
 * green tent tiles) so there is no external asset dependency. In a non-DOM context
 * (unit tests) the materials fall back to plain colours.
 */

import * as THREE from 'three';
import { getActiveTerrain } from './terrain';

const PI = Math.PI;
const TAU = Math.PI * 2;

export interface KremlinPart { geo: THREE.BufferGeometry; mat: THREE.Material }

// ---------------------------------------------------------------- materials

interface KremlinMats {
  brick: THREE.MeshStandardMaterial;
  brickDark: THREE.MeshStandardMaterial;
  brickLight: THREE.MeshStandardMaterial;
  stone: THREE.MeshStandardMaterial;
  stoneWarm: THREE.MeshStandardMaterial;
  roof: THREE.MeshStandardMaterial;
  roofDark: THREE.MeshStandardMaterial;
  gold: THREE.MeshStandardMaterial;
  goldDark: THREE.MeshStandardMaterial;
  star: THREE.MeshStandardMaterial;
  dial: THREE.MeshStandardMaterial;
  iron: THREE.MeshStandardMaterial;
  glass: THREE.MeshStandardMaterial;
}

let cachedMats: KremlinMats | null = null;

function makeCanvas(w: number, h: number, draw: (c: CanvasRenderingContext2D, w: number, h: number) => void): HTMLCanvasElement | null {
  if (typeof document === 'undefined') return null;
  const cv = document.createElement('canvas');
  cv.width = w; cv.height = h;
  const ctx = cv.getContext('2d');
  if (!ctx) return null;
  draw(ctx, w, h);
  return cv;
}

function texFromCanvas(cv: HTMLCanvasElement | null, srgb = true): THREE.Texture | null {
  if (!cv) return null;
  const t = new THREE.CanvasTexture(cv);
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.colorSpace = srgb ? THREE.SRGBColorSpace : THREE.NoColorSpace;
  t.anisotropy = 8;
  t.needsUpdate = true;
  return t;
}

/** Small deterministic hash so the procedural textures are identical on every run. */
function h2(x: number, y: number): number {
  let n = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
  n = Math.imul(n ^ (n >>> 13), 1274126177);
  return ((n ^ (n >>> 16)) >>> 0) / 4294967296;
}

function brickCanvas(dark: boolean): HTMLCanvasElement | null {
  // One canvas tile == 2.4 m x 1.2 m of wall = 6 bricks x 9 courses (0.40 x 0.133 m).
  // High mortar/tone contrast and per-brick colour spread so the brickwork still reads
  // from Red Square (~100-150 m) instead of averaging to one flat red.
  return makeCanvas(1024, 512, (ctx, w, h) => {
    ctx.fillStyle = dark ? '#55473c' : '#8a7c6e'; // recessed lime mortar
    ctx.fillRect(0, 0, w, h);
    const cols = 6, rows = 9;
    const bw = w / cols, bh = h / rows;
    const gapX = 3.2, gapY = 3.2;
    for (let r = 0; r < rows; r++) {
      const off = (r % 2) * bw * 0.5;
      for (let c = -1; c < cols + 1; c++) {
        const x = c * bw + off + gapX, y = r * bh + gapY;
        const n = h2(c + 100, r + 50);
        const n2 = h2(c * 3 + 7, r * 5 + 11);
        const n3 = h2(c * 7 + 3, r * 13 + 5);
        let rr: number, gg: number, bb: number;
        // Tuned against the afternoon lighting: warmer, less saturated, ~1.5x the old mean
        // luminance so the wall keeps the photo's red-brown read instead of crushing to maroon.
        if (n3 < 0.07) { rr = 110 + n * 24; gg = 66 + n * 16; bb = 60 + n * 12; } // burnt / soot brick
        else if (n3 > 0.93) { rr = 215 + n * 20; gg = 150 + n * 16; bb = 130 + n * 14; } // pale lime-washed brick
        else { rr = 160 + n * 52 + n2 * 14; gg = 100 + n * 44 + n2 * 10; bb = 88 + n * 34; }
        if (dark) { rr *= 0.58; gg *= 0.60; bb *= 0.62; }
        ctx.fillStyle = `rgb(${rr | 0},${gg | 0},${bb | 0})`;
        ctx.fillRect(x, y, bw - gapX * 2, bh - gapY * 2);
        // Top bevel highlight, bottom/right shadow -> reads as raised masonry.
        ctx.fillStyle = 'rgba(255,214,176,0.22)';
        ctx.fillRect(x, y, bw - gapX * 2, Math.max(1.5, bh * 0.055));
        ctx.fillStyle = 'rgba(30,10,7,0.34)';
        ctx.fillRect(x, y + bh - gapY * 2 - Math.max(2, bh * 0.075), bw - gapX * 2, Math.max(2, bh * 0.075));
        ctx.fillStyle = 'rgba(30,10,7,0.20)';
        ctx.fillRect(x + bw - gapX * 2 - 2, y, 2, bh - gapY * 2);
      }
    }
    // Lime mortar speckle + large soft grime patches (deterministic).
    for (let i = 0; i < 260; i++) {
      ctx.fillStyle = `rgba(226,214,192,${0.05 + h2(i, 41) * 0.12})`;
      ctx.fillRect(h2(i, 71) * w, h2(i, 83) * h, 1 + h2(i, 97) * 3, 1 + h2(i, 101) * 2);
    }
    for (let i = 0; i < 26; i++) {
      const x = h2(i + 3, 13) * w, y = h2(i + 7, 29) * h;
      const rad = 30 + h2(i, 7) * 80;
      const g = ctx.createRadialGradient(x, y, 0, x, y, rad);
      g.addColorStop(0, `rgba(26,12,8,${0.08 + h2(i, 31) * 0.09})`); g.addColorStop(1, 'rgba(26,12,8,0)');
      ctx.fillStyle = g; ctx.fillRect(x - rad, y - rad, rad * 2, rad * 2);
    }
    for (let i = 0; i < 8; i++) {
      const x = h2(i + 23, 5) * w;
      const g = ctx.createLinearGradient(0, 0, 0, h);
      g.addColorStop(0, 'rgba(20,12,9,0.14)'); g.addColorStop(0.6, 'rgba(20,12,9,0.05)'); g.addColorStop(1, 'rgba(20,12,9,0)');
      ctx.fillStyle = g; ctx.fillRect(x, 0, 4 + h2(i, 9) * 12, h);
    }
  });
}

/** Normal map from the same 6 x 9 brick layout: raised brick faces, recessed mortar. */
function brickNormalCanvas(): HTMLCanvasElement | null {
  if (typeof document === 'undefined') return null;
  const W = 512, H = 256;
  const cv = document.createElement('canvas'); cv.width = W; cv.height = H;
  const ctx = cv.getContext('2d'); if (!ctx) return null;
  const img = ctx.createImageData(W, H);
  const cols = 6, rows = 9, bw = W / cols, bh = H / rows;
  const heightAt = (x: number, y: number): number => {
    const r = Math.floor(y / bh) % rows;
    const off = (r % 2) * bw * 0.5;
    let xx = (x - off) % bw; if (xx < 0) xx += bw;
    const yy = y % bh;
    const gx = 2.2, gy = 2.2;
    if (xx <= gx || xx >= bw - gx || yy <= gy || yy >= bh - gy) return 0;
    const edge = Math.min(xx - gx, bw - gx - xx, yy - gy, bh - gy - yy);
    const bev = Math.min(1, edge / 3.5);
    const n = h2(Math.floor((x - off) / bw) + 31, r + 7);
    return 0.55 + 0.25 * bev + n * 0.2;
  };
  const str = 2.6;
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    const dx = heightAt((x + 1 + W) % W, y) - heightAt((x - 1 + W) % W, y);
    const dy = heightAt(x, (y + 1 + H) % H) - heightAt(x, (y - 1 + H) % H);
    let nx = -dx * str, ny = dy * str, nz = 1;
    const l = Math.hypot(nx, ny, nz); nx /= l; ny /= l; nz /= l;
    const i = (y * W + x) * 4;
    img.data[i] = (nx * 0.5 + 0.5) * 255;
    img.data[i + 1] = (ny * 0.5 + 0.5) * 255;
    img.data[i + 2] = (nz * 0.5 + 0.5) * 255;
    img.data[i + 3] = 255;
  }
  ctx.putImageData(img, 0, 0);
  return cv;
}

function brickBump(): HTMLCanvasElement | null {
  return makeCanvas(256, 128, (ctx, w, h) => {
    ctx.fillStyle = '#3a3a3a'; ctx.fillRect(0, 0, w, h); // mortar recessed
    const cols = 8, rows = 12, bw = w / cols, bh = h / rows;
    for (let r = 0; r < rows; r++) {
      const off = (r % 2) * bw * 0.5;
      for (let c = -1; c < cols + 1; c++) {
        ctx.fillStyle = `rgb(${170 + (h2(c, r) * 80) | 0},${170 + (h2(c, r) * 80) | 0},${170 + (h2(c, r) * 80) | 0})`;
        ctx.fillRect(c * bw + off + 1, r * bh + 1, bw - 2, bh - 2);
      }
    }
  });
}

function stoneCanvas(): HTMLCanvasElement | null {
  // tile == 1.8 m x 0.9 m of limestone blocks (4 blocks x 3 courses).
  return makeCanvas(256, 128, (ctx, w, h) => {
    ctx.fillStyle = '#a39681'; ctx.fillRect(0, 0, w, h);
    const cols = 4, rows = 3, bw = w / cols, bh = h / rows;
    for (let r = 0; r < rows; r++) {
      const off = (r % 2) * bw * 0.5;
      for (let c = -1; c < cols + 1; c++) {
        const n = h2(c + 17, r + 31);
        const n2 = h2(c * 5 + 3, r * 7 + 2);
        const v = 198 + n * 28;
        ctx.fillStyle = `rgb(${v | 0},${(v - 12) | 0},${(v - 34) | 0})`;
        ctx.fillRect(c * bw + off + 1.2, r * bh + 1.2, bw - 2.4, bh - 2.4);
        ctx.fillStyle = 'rgba(255,250,235,0.22)';
        ctx.fillRect(c * bw + off + 1.2, r * bh + 1.2, bw - 2.4, 1.2);
        ctx.fillStyle = 'rgba(60,45,28,0.22)';
        ctx.fillRect(c * bw + off + 1.2, r * bh + bh - 2.6, bw - 2.4, 1.4);
        if (n2 > 0.78) { ctx.fillStyle = 'rgba(90,70,45,0.13)'; ctx.fillRect(c * bw + off + 2, r * bh + 2, bw - 4, bh - 4); }
      }
    }
    for (let i = 0; i < 40; i++) {
      ctx.fillStyle = `rgba(90,74,52,${0.04 + h2(i, 3) * 0.06})`;
      ctx.fillRect(h2(i, 5) * w, h2(i, 9) * h, 2 + h2(i, 11) * 6, 2 + h2(i, 13) * 4);
    }
  });
}

function roofCanvas(): HTMLCanvasElement | null {
  // tile == 1.5 m x 1.5 m of glazed tent tiles: overlapping scale rows, green dominant
  // with occasional pale / terracotta checker tiles like the Spasskaya tent.
  return makeCanvas(256, 256, (ctx, w, h) => {
    ctx.fillStyle = '#203b31'; ctx.fillRect(0, 0, w, h);
    const rows = 8, rh = h / rows, cols = 8, cw = w / cols;
    const pal: [number, number, number][] = [
      [48, 96, 68], [40, 86, 60], [56, 108, 76], [34, 78, 58],
      [58, 104, 84], [44, 90, 70], [186, 172, 128], [148, 62, 46],
    ];
    for (let r = 0; r < rows; r++) {
      const off = (r % 2) * cw * 0.5;
      for (let c = -1; c < cols + 1; c++) {
        const n = h2(c + 3, r + 19);
        const pick = h2(c * 5 + 11, r * 3 + 7);
        let col = pal[Math.floor(n * 6) % 6];
        if (pick > 0.9) col = pal[6]; else if (pick > 0.8) col = pal[7];
        const shade = 0.85 + n * 0.3;
        ctx.fillStyle = `rgb(${(col[0] * shade) | 0},${(col[1] * shade) | 0},${(col[2] * shade) | 0})`;
        const x = c * cw + off, y = r * rh;
        ctx.beginPath();
        ctx.moveTo(x + 1, y + rh - 1);
        ctx.lineTo(x + cw / 2, y + 1);
        ctx.lineTo(x + cw - 1, y + rh - 1);
        ctx.closePath(); ctx.fill();
        ctx.strokeStyle = 'rgba(18,34,28,0.55)'; ctx.lineWidth = 1; ctx.stroke();
      }
    }
    const g = ctx.createLinearGradient(0, 0, 0, h);
    g.addColorStop(0, 'rgba(255,255,235,0.10)'); g.addColorStop(1, 'rgba(0,0,0,0.10)');
    ctx.fillStyle = g; ctx.fillRect(0, 0, w, h);
  });
}

/** Black Spasskaya clock face: gold Roman numerals, minute track and rings (512 px). */
function dialCanvas(): HTMLCanvasElement | null {
  return makeCanvas(512, 512, (ctx, w, h) => {
    const cx = w / 2, cy = h / 2, R = w / 2;
    ctx.fillStyle = '#0b0d10'; ctx.fillRect(0, 0, w, h);
    const grad = ctx.createRadialGradient(cx, cy, R * 0.08, cx, cy, R);
    grad.addColorStop(0, '#262b31'); grad.addColorStop(0.72, '#171b20'); grad.addColorStop(1, '#0a0c0f');
    ctx.fillStyle = grad; ctx.beginPath(); ctx.arc(cx, cy, R * 0.99, 0, TAU); ctx.fill();
    ctx.strokeStyle = '#d9b25a'; ctx.lineWidth = R * 0.032;
    ctx.beginPath(); ctx.arc(cx, cy, R * 0.955, 0, TAU); ctx.stroke();
    ctx.strokeStyle = '#8d6f2e'; ctx.lineWidth = R * 0.008;
    ctx.beginPath(); ctx.arc(cx, cy, R * 0.895, 0, TAU); ctx.stroke();
    ctx.strokeStyle = '#b89646'; ctx.lineWidth = R * 0.010;
    ctx.beginPath(); ctx.arc(cx, cy, R * 0.235, 0, TAU); ctx.stroke();
    for (let i = 0; i < 60; i++) {
      const a = (i * TAU) / 60 - PI / 2;
      const big = i % 5 === 0;
      ctx.strokeStyle = big ? '#efd37f' : '#a98c47';
      ctx.lineWidth = big ? R * 0.017 : R * 0.007;
      const r0 = big ? R * 0.845 : R * 0.86, r1 = R * 0.89;
      ctx.beginPath();
      ctx.moveTo(cx + Math.cos(a) * r0, cy + Math.sin(a) * r0);
      ctx.lineTo(cx + Math.cos(a) * r1, cy + Math.sin(a) * r1);
      ctx.stroke();
    }
    const nums = ['XII', 'I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII', 'IX', 'X', 'XI'];
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    for (let i = 0; i < 12; i++) {
      const a = (i * TAU) / 12;
      ctx.save();
      ctx.translate(cx, cy); ctx.rotate(a);
      const arc = (TAU * R * 0.66) / 12;
      let fs = R * 0.185;
      ctx.font = `bold ${Math.round(fs)}px "Times New Roman", Georgia, serif`;
      const tw = ctx.measureText(nums[i]).width;
      if (tw > arc * 0.84) { fs *= (arc * 0.84) / tw; ctx.font = `bold ${Math.round(fs)}px "Times New Roman", Georgia, serif`; }
      ctx.fillStyle = '#f0cf7a';
      ctx.fillText(nums[i], 0, -R * 0.66);
      ctx.restore();
    }
  });
}

function makeMats(): KremlinMats {
  if (cachedMats) return cachedMats;
  const brickMap = texFromCanvas(brickCanvas(false));
  const brickDarkMap = texFromCanvas(brickCanvas(true));
  const stoneMap = texFromCanvas(stoneCanvas());
  const roofMap = texFromCanvas(roofCanvas());
  const brickNorm = texFromCanvas(brickNormalCanvas(), false);
  const dialMap = texFromCanvas(dialCanvas());
  const mk = (name: string, color: number, opts: THREE.MeshStandardMaterialParameters = {}) => {
    const m = new THREE.MeshStandardMaterial({ color, roughness: 0.9, metalness: 0, ...opts });
    m.name = 'rs_kremlin_' + name;
    return m;
  };
  const brick = mk('brick', brickMap ? 0xffffff : 0x8e3a2c, { map: brickMap, normalMap: brickNorm, normalScale: new THREE.Vector2(0.9, 0.9), vertexColors: true, roughness: 0.93 });
  brick.userData.tu = 2.4; brick.userData.tv = 1.2;
  const brickDark = mk('brickDark', brickDarkMap ? 0xffffff : 0x6f291f, { map: brickDarkMap, normalMap: brickNorm, normalScale: new THREE.Vector2(0.9, 0.9), vertexColors: true, roughness: 0.94 });
  brickDark.userData.tu = 2.4; brickDark.userData.tv = 1.2;
  const brickLight = mk('brickLight', brickMap ? 0xffe6d8 : 0xa94d39, { map: brickMap, normalMap: brickNorm, normalScale: new THREE.Vector2(0.9, 0.9), vertexColors: true, roughness: 0.92 });
  brickLight.userData.tu = 2.4; brickLight.userData.tv = 1.2;
  const stone = mk('stone', stoneMap ? 0xffffff : 0xd8cdb6, { map: stoneMap, roughness: 0.86 });
  stone.userData.tu = 1.8; stone.userData.tv = 0.9;
  const stoneWarm = mk('stoneWarm', stoneMap ? 0xf0e6d0 : 0xe4d9c2, { map: stoneMap, roughness: 0.85 });
  stoneWarm.userData.tu = 1.8; stoneWarm.userData.tv = 0.9;
  const roof = mk('roof', roofMap ? 0xffffff : 0x3e6553, { map: roofMap, roughness: 0.78 });
  roof.userData.tu = 1.5; roof.userData.tv = 1.5;
  const roofDark = mk('roofDark', 0x2b473d, { roughness: 0.82 });
  const gold = mk('gold', 0xd8ad45, { metalness: 0.78, roughness: 0.28, emissive: 0x2a1c04, emissiveIntensity: 0.35 });
  const goldDark = mk('goldDark', 0xa57a2d, { metalness: 0.72, roughness: 0.36 });
  const star = mk('star', 0xb31624, { metalness: 0.45, roughness: 0.24, emissive: 0x5e0b13, emissiveIntensity: 0.9, vertexColors: true });
  const dial = mk('dial', dialMap ? 0xffffff : 0x15171a, { map: dialMap ?? null, metalness: 0.2, roughness: 0.5 });
  const iron = mk('iron', 0x2f3134, { metalness: 0.4, roughness: 0.55 });
  const glass = mk('glass', 0x1c2830, { metalness: 0.25, roughness: 0.35 });
  cachedMats = { brick, brickDark, brickLight, stone, stoneWarm, roof, roofDark, gold, goldDark, star, dial, iron, glass };
  return cachedMats;
}

// ---------------------------------------------------------------- geometry helpers

class GB {
  parts: KremlinPart[] = [];
  add(geo: THREE.BufferGeometry, mat: THREE.Material, uv: 'v' | 'keep' = 'keep'): THREE.BufferGeometry {
    if (!geo.getAttribute('normal')) geo.computeVertexNormals();
    // Every part gets a colour attribute (white = no change); brick materials enable
    // vertexColors and a handful of wall/tower pieces bake a weathering gradient in.
    if (!geo.getAttribute('color')) {
      const n = geo.getAttribute('position').count;
      const c = new Float32Array(n * 3); c.fill(1);
      geo.setAttribute('color', new THREE.BufferAttribute(c, 3));
    }
    if (!geo.getAttribute('uv')) {
      const n = geo.getAttribute('position').count;
      geo.setAttribute('uv', new THREE.BufferAttribute(new Float32Array(n * 2), 2));
    }
    if (uv === 'v') {
      const tu = (mat.userData.tu as number) || 2.4;
      const tv = (mat.userData.tv as number) || 1.2;
      uvFromPos(geo, tu, tv);
    }
    this.parts.push({ geo, mat });
    return geo;
  }
}

function uvFromPos(g: THREE.BufferGeometry, tu: number, tv: number): void {
  const p = g.getAttribute('position');
  let uv = g.getAttribute('uv') as THREE.BufferAttribute | undefined;
  if (!uv || uv.count !== p.count) { uv = new THREE.BufferAttribute(new Float32Array(p.count * 2), 2); g.setAttribute('uv', uv); }
  for (let i = 0; i < p.count; i++) uv.setXY(i, (p.getX(i) + p.getZ(i)) / tu, p.getY(i) / tv);
  uv.needsUpdate = true;
}

/** Multiply the colour attribute by a linear, height-dependent weathering factor. */
function gradeByY(g: THREE.BufferGeometry, y0: number, y1: number, lo: number, hi: number, gain = 1): void {
  const p = g.getAttribute('position');
  const c = g.getAttribute('color');
  if (!c) return;
  const span = Math.max(0.001, y1 - y0);
  for (let i = 0; i < p.count; i++) {
    let t = (p.getY(i) - y0) / span;
    t = t < 0 ? 0 : t > 1 ? 1 : t;
    const f = (lo + (hi - lo) * t) * gain;
    c.setXYZ(i, f, f, f);
  }
  c.needsUpdate = true;
}

/** Flat colour-attribute multiplier for one geometry (deterministic weathering variation). */
function tintGeo(g: THREE.BufferGeometry, f: number): void {
  const c = g.getAttribute('color');
  if (!c) return;
  for (let i = 0; i < c.count; i++) c.setXYZ(i, f, f, f);
  c.needsUpdate = true;
}

function scaleUV(g: THREE.BufferGeometry, su: number, sv: number): THREE.BufferGeometry {
  const uv = g.getAttribute('uv');
  if (!uv) return g;
  for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) * su, uv.getY(i) * sv);
  uv.needsUpdate = true;
  return g;
}

function box(gb: GB, mat: THREE.Material, w: number, h: number, d: number, x: number, y0: number, z: number, yaw = 0, uv: 'v' | 'keep' = 'v'): THREE.BufferGeometry {
  const g = new THREE.BoxGeometry(w, h, d);
  if (yaw) g.rotateY(yaw);
  g.translate(x, y0 + h / 2, z);
  return gb.add(g, mat, uv);
}

function cyl(gb: GB, mat: THREE.Material, rT: number, rB: number, h: number, x: number, y0: number, z: number, seg = 12, rotY = 0): THREE.BufferGeometry {
  const g = new THREE.CylinderGeometry(rT, rB, h, seg, 1, false);
  const tu = (mat.userData.tu as number) || 2.4, tv = (mat.userData.tv as number) || 1.2;
  scaleUV(g, (TAU * (rT + rB) * 0.5) / tu, h / tv);
  if (rotY) g.rotateY(rotY);
  g.translate(x, y0 + h / 2, z);
  return gb.add(g, mat, 'keep');
}

function cone(gb: GB, mat: THREE.Material, r: number, h: number, x: number, y0: number, z: number, seg = 8, rotY = 0): THREE.BufferGeometry {
  const g = new THREE.CylinderGeometry(0.02, r, h, seg, 1, true);
  const tu = (mat.userData.tu as number) || 1.5, tv = (mat.userData.tv as number) || 1.5;
  scaleUV(g, (TAU * r) / tu, h / tv);
  if (rotY) g.rotateY(rotY);
  g.translate(x, y0 + h / 2, z);
  return gb.add(g, mat, 'keep');
}

function sphere(gb: GB, mat: THREE.Material, r: number, x: number, y: number, z: number, ws = 10, hs = 6): void {
  const g = new THREE.SphereGeometry(r, ws, hs);
  g.translate(x, y, z);
  gb.add(g, mat, 'keep');
}

function torus(gb: GB, mat: THREE.Material, r: number, tube: number, radial = 6, tubular = 24): THREE.BufferGeometry {
  const g = new THREE.TorusGeometry(r, tube, radial, tubular);
  return gb.add(g, mat, 'keep');
}

/** Rectangular tile facing a direction (yaw = atan2(nx,nz)). */
function faceBox(gb: GB, mat: THREE.Material, w: number, h: number, x: number, y0: number, z: number, yaw: number, depth = 0.18): void {
  box(gb, mat, w, h, depth, x, y0, z, yaw);
}

function archShape(w: number, h: number): THREE.Shape {
  const r = Math.min(w / 2, h);
  const sh = new THREE.Shape();
  sh.moveTo(-w / 2, 0); sh.lineTo(w / 2, 0); sh.lineTo(w / 2, h - r);
  sh.absarc(0, h - r, r, 0, PI, false);
  sh.lineTo(-w / 2, 0);
  return sh;
}

/** Arched opening facing +Z in tower-local coords, with a pale stone archivolt and dark recess. */
function archOpening(gb: GB, M: KremlinMats, w: number, h: number, x: number, y0: number, z: number, frame: THREE.Material = M.stone, yaw = 0, mw = 1.1, mh = 0.9, cs = 3): void {
  const fg = new THREE.ExtrudeGeometry(archShape(w + mw, h + mh), { depth: 0.26, bevelEnabled: false, curveSegments: cs });
  const pg = new THREE.ExtrudeGeometry(archShape(w, h), { depth: 0.2, bevelEnabled: false, curveSegments: cs });
  const nx = Math.sin(yaw), nz = Math.cos(yaw);
  for (const [g, mat, dz] of [[fg, frame, 0.02], [pg, M.glass, 0.22]] as [THREE.BufferGeometry, THREE.Material, number][]) {
    if (yaw) g.rotateY(yaw);
    g.translate(x + nx * dz, y0, z + nz * dz);
    uvFromPos(g, 1.8, 0.9);
    gb.add(g, mat, 'keep');
  }
}

function transformParts(gb: GB, tx: number, tz: number, yaw = 0, ty = 0): KremlinPart[] {
  for (const p of gb.parts) {
    if (yaw) p.geo.rotateY(yaw);
    p.geo.translate(tx, ty, tz);
  }
  return gb.parts;
}

/** Place a tower at (tx,tz) with terrain offset ty; ground-standing towers get a buried foundation skirt. */
function placeTower(gb: GB, M: KremlinMats, tx: number, tz: number, yaw: number, ty: number): KremlinPart[] {
  let minY = 1e9, minX = 1e9, maxX = -1e9, minZ = 1e9, maxZ = -1e9;
  for (const p of gb.parts) {
    const pos = p.geo.getAttribute('position');
    for (let i = 0; i < pos.count; i++) {
      const x = pos.getX(i), y = pos.getY(i), z = pos.getZ(i);
      if (y < minY) minY = y;
      if (x < minX) minX = x; if (x > maxX) maxX = x;
      if (z < minZ) minZ = z; if (z > maxZ) maxZ = z;
    }
  }
  if (minY < 2.5) {
    const w = Math.max(2.5, maxX - minX - 1.4), d = Math.max(2.5, maxZ - minZ - 1.4);
    const g = new THREE.BoxGeometry(w, 3.6, d);
    g.translate((minX + maxX) / 2, -1.55, (minZ + maxZ) / 2);
    gb.add(g, M.brickDark, 'v');
  }
  return transformParts(gb, tx, tz, yaw, ty);
}

// ---------------------------------------------------------------- details

/** Faceted 3D five-point star in the XY plane facing +Z, extruded/double-pyramid with gold backing. */
function starGeo(R: number, depth: number): THREE.BufferGeometry {
  const rim: THREE.Vector3[] = [];
  for (let i = 0; i < 10; i++) {
    const a = PI / 2 + (i * PI) / 5;
    const rr = i % 2 === 0 ? R : R * 0.40;
    rim.push(new THREE.Vector3(Math.cos(a) * rr, Math.sin(a) * rr, 0));
  }
  const front = new THREE.Vector3(0, 0, depth);
  const back = new THREE.Vector3(0, 0, -depth * 0.35);
  const pos: number[] = [];
  const col: number[] = [];
  const push = (a: THREE.Vector3, b: THREE.Vector3, c: THREE.Vector3) => { pos.push(a.x, a.y, a.z, b.x, b.y, b.z, c.x, c.y, c.z); };
  for (let i = 0; i < 10; i++) {
    const a = rim[i], b = rim[(i + 1) % 10];
    push(front, a, b);
    const f = i % 2 === 0 ? 1.0 : 0.74;
    col.push(f, f, f, f, f, f, f, f, f);
    push(back, b, a);
    col.push(0.42, 0.42, 0.42, 0.42, 0.42, 0.42, 0.42, 0.42, 0.42);
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3));
  g.computeVertexNormals();
  const n = pos.length / 3;
  const uv = new Float32Array(n * 2);
  for (let i = 0; i < n; i++) { uv[i * 2] = pos[i * 3] * 0.2; uv[i * 2 + 1] = pos[i * 3 + 1] * 0.2; }
  g.setAttribute('uv', new THREE.BufferAttribute(uv, 2));
  return g;
}

function addStar(gb: GB, M: KremlinMats, R: number, x: number, y: number, z: number, yaw = 0): void {
  // Two crossed volumetric stars so the ruby star reads from every direction (not edge-on).
  for (const dyaw of [0, PI / 2]) {
    const backing = starGeo(R * 1.16, 0.14);
    backing.translate(0, 0, -0.1);
    backing.rotateY(yaw + dyaw); backing.translate(x, y, z);
    gb.add(backing, M.gold, 'keep');
    const ruby = starGeo(R, 0.34);
    ruby.rotateY(yaw + dyaw); ruby.translate(x, y, z);
    gb.add(ruby, M.star, 'keep');
  }
  // Rotating axis rod under the star.
  const rod = new THREE.CylinderGeometry(0.09, 0.12, R * 0.9, 6);
  rod.translate(x, y - R * 0.95, z);
  gb.add(rod, M.goldDark, 'keep');
}

/** Tapered clock hand (pivot at origin, pointing +Y) built as a thin extruded spade. */
function clockHand(len: number, wid: number, depth: number, hour: boolean): THREE.BufferGeometry {
  const s = new THREE.Shape();
  if (hour) {
    s.moveTo(-wid * 0.55, -len * 0.16);
    s.lineTo(-wid * 0.55, len * 0.46);
    s.lineTo(-wid * 1.35, len * 0.62);
    s.lineTo(0, len);
    s.lineTo(wid * 1.35, len * 0.62);
    s.lineTo(wid * 0.55, len * 0.46);
    s.lineTo(wid * 0.55, -len * 0.16);
  } else {
    s.moveTo(-wid * 0.5, -len * 0.22);
    s.lineTo(-wid * 0.5, len * 0.68);
    s.lineTo(-wid * 1.5, len * 0.78);
    s.lineTo(0, len);
    s.lineTo(wid * 1.5, len * 0.78);
    s.lineTo(wid * 0.5, len * 0.68);
    s.lineTo(wid * 0.5, -len * 0.22);
  }
  s.closePath();
  return new THREE.ExtrudeGeometry(s, { depth, bevelEnabled: false, curveSegments: 1 });
}

/** Clock face on one wall; (cx,cy,cz) is the centre of the dial, yaw=0 faces +Z. */
function addClock(gb: GB, M: KremlinMats, cx: number, cy: number, cz: number, r: number, yaw = 0): void {
  const parts: [THREE.BufferGeometry, THREE.Material][] = [];
  // Textured dial face: gold Roman numerals, minute track and rings (see dialCanvas).
  parts.push([new THREE.CircleGeometry(r, 48), M.dial]);
  // white stone ring, gold bezel, dark outer casing
  parts.push([new THREE.RingGeometry(r + 0.02, r + 0.62, 40), M.stone]);
  parts.push([new THREE.TorusGeometry(r + 0.26, 0.17, 6, 40), M.gold]);
  parts.push([new THREE.TorusGeometry(r + 0.58, 0.09, 5, 36), M.goldDark]);
  // Hour hand ~10, minute hand ~2 (classic clock-tower display), shaped spades.
  const hour = clockHand(r * 0.62, r * 0.085, 0.13, true);
  hour.rotateZ(1.05); hour.translate(0, 0, 0.22); parts.push([hour, M.gold]);
  const minute = clockHand(r * 0.95, r * 0.062, 0.13, false);
  minute.rotateZ(-0.55); minute.translate(0, 0, 0.28); parts.push([minute, M.gold]);
  const boss = new THREE.CylinderGeometry(r * 0.10, r * 0.10, 0.2, 12);
  boss.rotateX(PI / 2); boss.translate(0, 0, 0.34); parts.push([boss, M.goldDark]);
  const boss2 = new THREE.CylinderGeometry(r * 0.05, r * 0.05, 0.22, 10);
  boss2.rotateX(PI / 2); boss2.translate(0, 0, 0.36); parts.push([boss2, M.gold]);
  for (const [g, mat] of parts) {
    if (yaw) g.rotateY(yaw);
    g.translate(cx, cy, cz);
    gb.add(g, mat, 'keep');
  }
}

/** Kokoshnik-shaped pointed gable (flat in XY, extruded along +Z). */
function gableShape(w: number, h: number): THREE.Shape {
  const s = new THREE.Shape();
  s.moveTo(-w / 2, 0);
  s.lineTo(w / 2, 0);
  s.lineTo(w / 2, h * 0.34);
  s.quadraticCurveTo(w * 0.34, h * 0.42, w * 0.25, h * 0.62);
  s.quadraticCurveTo(w * 0.12, h * 0.86, 0, h);
  s.quadraticCurveTo(-w * 0.12, h * 0.86, -w * 0.25, h * 0.62);
  s.quadraticCurveTo(-w * 0.34, h * 0.42, -w / 2, h * 0.34);
  s.closePath();
  return s;
}

/** One white-stone kokoshnik gable on the face of a tier (yaw = outward face normal). */
function addGable(gb: GB, M: KremlinMats, w: number, h: number, y0: number, faceDist: number, yaw: number, mat: THREE.Material = M.stone): void {
  const g = new THREE.ExtrudeGeometry(gableShape(w, h), { depth: 0.24, bevelEnabled: false, curveSegments: 3 });
  if (yaw) g.rotateY(yaw);
  g.translate(Math.sin(yaw) * faceDist, y0, Math.cos(yaw) * faceDist);
  gb.add(g, mat, 'v');
}

/** Common stone/merlon decoration around a square tower's body. */
function towerBand(gb: GB, M: KremlinMats, half: number, y: number, h = 0.42, mat: THREE.Material = M.stone): void {
  box(gb, mat, half * 2 + 0.7, h, half * 2 + 0.7, 0, y, 0);
}

function cornerPilasters(gb: GB, M: KremlinMats, half: number, y0: number, h: number, w = 1.0, mat: THREE.Material = M.stone): void {
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) {
    box(gb, mat, w, h, w, sx * (half - 0.1), y0, sz * (half - 0.1));
  }
}

/** Slit loopholes (dark recesses with stone surrounds) on the four faces of a square tower. */
function loopholes(gb: GB, M: KremlinMats, half: number, y: number, h = 1.9, w = 0.55): void {
  for (let k = 0; k < 4; k++) {
    const a = (k * PI) / 2;
    const nx = Math.sin(a), nz = Math.cos(a);
    const px = nx * (half + 0.03), pz = nz * (half + 0.03);
    faceBox(gb, M.stone, w + 0.55, h + 0.5, px, y - 0.25, pz, a, 0.14);
    faceBox(gb, M.glass, w, h, px + nx * 0.14, y, pz + nz * 0.14, a, 0.1);
  }
}

/** White stone block decorations following a wall segment on its outward face (dentils). */
function wallDentils(gb: GB, M: KremlinMats, ax: number, az: number, dx: number, dz: number, nx: number, nz: number, len: number, y: number): void {
  const n = Math.max(1, Math.floor(len / 1.2));
  const yaw = Math.atan2(nx, nz);
  for (let k = 0; k < n; k++) {
    const t = (k + 0.5) / n;
    const px = ax + dx * t + nx * 2.96, pz = az + dz * t + nz * 2.96;
    box(gb, M.stone, 0.52, 0.3, 0.34, px, y, pz, yaw);
  }
}

// ---------------------------------------------------------------- wall

const WALL_H = 18.2;
const WALL_T = 5.6;
const SQUARE_REF: [number, number] = [250, -90];

function merlonShape(): THREE.BufferGeometry {
  const msh = new THREE.Shape();
  msh.moveTo(-1.04, 0); msh.lineTo(1.04, 0); msh.lineTo(1.04, 2.55);
  msh.lineTo(0, 1.42); msh.lineTo(-1.04, 2.55); msh.closePath();
  const g = new THREE.ExtrudeGeometry(msh, { depth: 0.68, bevelEnabled: false, curveSegments: 1 });
  g.translate(0, 0, -0.34);
  return g;
}

/** Chevron white-stone coping following the two slope edges of a swallow-tail merlon. */
function merlonCoping(gb: GB, M: KremlinMats, px: number, pz: number, mtop: number, yawM: number): void {
  for (const s of [-1, 1]) {
    const cg = new THREE.BoxGeometry(1.66, 0.2, 0.82);
    cg.rotateZ(s * 0.826);
    cg.translate(s * 0.48, 2.03, 0);
    cg.rotateY(yawM);
    cg.translate(px, mtop, pz);
    gb.add(cg, M.stone, 'v');
  }
}

/**
 * One terrain-following wall run: ~6 m pieces whose crest follows the SRTM terrain
 * (the east wall descends from Spasskaya ~150 m to Beklemishevskaya ~128 m at the river),
 * with merlons, stone caps, dentils, embrasures and loopholes anchored per piece.
 */
function addRedSquareWall(gb: GB, M: KremlinMats, a: [number, number], b: [number, number], off: (x: number, z: number) => number): void {
  const dx = b[0] - a[0], dz = b[1] - a[1];
  const len = Math.hypot(dx, dz);
  if (len < 0.5) return;
  const ang = Math.atan2(dx, dz);
  const tx = dx / len, tz = dz / len;
  const mx = (a[0] + b[0]) / 2, mz = (a[1] + b[1]) / 2;
  let nx = tz, nz = -tx;
  if (nx * (SQUARE_REF[0] - mx) + nz * (SQUARE_REF[1] - mz) < 0) { nx = -nx; nz = -nz; }
  const yawN = Math.atan2(nx, nz);
  const yawM = Math.atan2(-dz, dx);
  const proto = merlonShape();
  const np = Math.max(1, Math.ceil(len / 6));
  for (let k = 0; k < np; k++) {
    const t0 = k / np, t1 = (k + 1) / np, tm = (t0 + t1) / 2;
    const p0x = a[0] + dx * t0, p0z = a[1] + dz * t0;
    const pmx = a[0] + dx * tm, pmz = a[1] + dz * tm;
    const p1x = a[0] + dx * t1, p1z = a[1] + dz * t1;
    const gmin = Math.min(off(p0x, p0z), off(pmx, pmz), off(p1x, p1z));
    const topY = gmin + WALL_H;
    const pl = len / np;
    const segVar = 0.94 + h2(k * 13 + 7, Math.round(a[0] + a[1])) * 0.10;

    // White-stone plinth ~1.2 m above ground, slightly proud of the brick face,
    // with a limestone cap (the reference wall has a pale socle, not a dark band).
    box(gb, M.stone, WALL_T + 0.5, 3.36, pl + 0.14, pmx, gmin - 2.2, pmz, ang);
    box(gb, M.stoneWarm, WALL_T + 0.68, 0.24, pl + 0.14, pmx, gmin + 1.12, pmz, ang);

    // Brick curtain from plinth top to parapet: vertex-colour weathering gradient
    // (risen damp at the base -> sun-bleached top) + per-piece variation.
    const brickBase = gmin + 1.34;
    const wallGeo = box(gb, M.brick, WALL_T, topY - brickBase, pl + 0.14, pmx, brickBase, pmz, ang);
    gradeByY(wallGeo, gmin + 1.4, topY, 0.80, 1.05, segVar);

    // White-stone cornice right under the merlons + projecting corbel table.
    box(gb, M.stone, WALL_T + 0.62, 0.44, pl + 0.14, pmx, topY - 0.46, pmz, ang);
    const nC = Math.max(1, Math.round(pl / 1.12));
    for (let j = 0; j < nC; j++) {
      const tt = t0 + ((j + 0.5) / nC) * (t1 - t0);
      const px = a[0] + dx * tt + nx * (WALL_T / 2 + 0.2), pz = a[1] + dz * tt + nz * (WALL_T / 2 + 0.2);
      box(gb, M.stoneWarm, 0.44, 0.56, 0.5, px, topY - 1.02, pz, yawN);
    }

    // Upper row of narrow loopholes: slim stone surround + dark slit. Cheap boxes
    // (the 250 openings would blow the 280k kremlin triangle budget as extrusions).
    const nL = Math.max(1, Math.round(pl / 3.0));
    for (let j = 0; j < nL; j++) {
      const tt = t0 + ((j + 0.5) / nL) * (t1 - t0);
      const px = a[0] + dx * tt + nx * (WALL_T / 2 + 0.02), pz = a[1] + dz * tt + nz * (WALL_T / 2 + 0.02);
      faceBox(gb, M.stone, 0.62, 1.72, px, topY - 3.58, pz, yawN, 0.16);
      faceBox(gb, M.glass, 0.3, 1.4, px + nx * 0.13, topY - 3.42, pz + nz * 0.13, yawN, 0.1);
    }

    // One lower slit loophole per piece.
    {
      const px = pmx + nx * (WALL_T / 2 + 0.03), pz = pmz + nz * (WALL_T / 2 + 0.03);
      faceBox(gb, M.stone, 0.5, 1.34, px, topY - 9.55, pz, yawN, 0.14);
      faceBox(gb, M.glass, 0.26, 1.04, px + nx * 0.13, topY - 9.38, pz + nz * 0.13, yawN, 0.09);
    }

    // Swallow-tail merlons with chevron stone coping and a central musket slot.
    const nM = Math.max(1, Math.round(pl / 2.55));
    for (let j = 0; j < nM; j++) {
      const tt = t0 + ((j + 0.5) / nM) * (t1 - t0);
      const px = a[0] + dx * tt, pz = a[1] + dz * tt;
      const mtop = off(px, pz) + WALL_H;
      const g = proto.clone();
      g.rotateY(yawM); g.translate(px, mtop, pz);
      tintGeo(g, 0.93 + h2(j + 31, k * 7 + 3) * 0.10);
      gb.add(g, M.brick, 'v');
      merlonCoping(gb, M, px, pz, mtop, yawM);
      faceBox(gb, M.glass, 0.26, 1.0, px + nx * 0.37, mtop + 1.2, pz + nz * 0.37, yawN, 0.08);
    }
  }
  proto.dispose();
}

// ---------------------------------------------------------------- towers

function buildCornerArsenalnaya(gb: GB, M: KremlinMats, tx: number, tz: number, parts: KremlinPart[], ty: number): void {
  const r = 8.5;
  cyl(gb, M.brickDark, r + 0.9, r + 1.0, 2.1, 0, 0, 0, 16);
  cyl(gb, M.brick, r - 0.2, r, 22.5, 0, 2.1, 0, 16);
  // white stone belt courses
  cyl(gb, M.stone, r + 0.02, r + 0.02, 0.55, 0, 12.0, 0, 16);
  cyl(gb, M.stone, r + 0.35, r + 0.35, 0.55, 0, 23.3, 0, 16);
  // machicolation ring
  cyl(gb, M.brickDark, r + 0.35, r - 0.2, 2.0, 0, 24.05, 0, 16);
  for (let k = 0; k < 16; k++) {
    const a = (k * TAU) / 16;
    box(gb, M.stone, 1.15, 0.48, 0.55, Math.sin(a) * (r + 0.34), 26.0, Math.cos(a) * (r + 0.34), a);
  }
  // upper octagonal neck
  cyl(gb, M.brick, 6.0, 6.9, 10.5, 0, 26.2, 0, 8);
  cyl(gb, M.stone, 6.15, 6.15, 0.5, 0, 32.0, 0, 8);
  for (let k = 0; k < 8; k++) {
    const a = (k * TAU) / 8;
    const rr = 6.35;
    faceBox(gb, M.stone, 1.55, 2.6, Math.sin(a) * rr, 28.2, Math.cos(a) * rr, a, 0.2);
    faceBox(gb, M.glass, 0.9, 1.9, Math.sin(a) * (rr + 0.08), 28.55, Math.cos(a) * (rr + 0.08), a, 0.14);
  }
  // green tent roof with ribs
  cone(gb, M.roof, 6.3, 19.0, 0, 36.7, 0, 8, PI / 8);
  for (let k = 0; k < 8; k++) {
    const a = (k * TAU) / 8 + PI / 8;
    // tilt the rib inward along the cone slope (~18.5 deg)
    const rib = new THREE.CylinderGeometry(0.08, 0.3, 19.4, 5);
    rib.translate(0, 9.7, 0);
    rib.rotateX(-0.30);
    rib.rotateY(a);
    rib.translate(Math.sin(a) * 2.5, 36.7, Math.cos(a) * 2.5);
    gb.add(rib, M.roofDark, 'keep');
  }
  // gold spire
  cyl(gb, M.gold, 0.16, 0.42, 5.2, 0, 55.4, 0, 8);
  sphere(gb, M.gold, 0.42, 0, 60.8, 0, 8, 6);
  cyl(gb, M.goldDark, 0.05, 0.14, 1.6, 0, 61.1, 0, 6);
  // loopholes on the round base
  for (let k = 0; k < 8; k++) {
    const a = (k * TAU) / 8 + PI / 8;
    const rr = r - 0.02;
    faceBox(gb, M.stone, 1.35, 2.3, Math.sin(a) * rr, 9.0, Math.cos(a) * rr, a, 0.2);
    faceBox(gb, M.glass, 0.8, 1.75, Math.sin(a) * (rr + 0.07), 9.3, Math.cos(a) * (rr + 0.07), a, 0.14);
  }
  parts.push(...placeTower(gb, M, tx, tz, 0, ty));
}

function buildNikolskaya(gb: GB, M: KremlinMats, tx: number, tz: number, parts: KremlinPart[], yaw: number, ty: number): void {
  // Square lower tier 15 x 15 m, 25 m high, with the famous white-stone corner turrets.
  const hw = 7.4;
  box(gb, M.brickDark, hw * 2 + 1.0, 2.0, hw * 2 + 1.0, 0, 0, 0);
  box(gb, M.brick, hw * 2, 25, hw * 2, 0, 2.0, 0);
  cornerPilasters(gb, M, hw, 2.0, 23.0, 1.35);
  towerBand(gb, M, hw, 24.4, 0.6);
  towerBand(gb, M, hw, 26.4, 0.45);
  loopholes(gb, M, hw, 10.5, 2.6, 0.65);
  loopholes(gb, M, hw, 18.0, 2.0, 0.5);
  // Gate arch facing Red Square (+Z local).
  archOpening(gb, M, 5.0, 8.2, 0, 0, hw, M.stone);
  // four white corner pinnacles with tiny green tents
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) {
    const px = sx * (hw - 0.6), pz = sz * (hw - 0.6);
    box(gb, M.stone, 2.0, 3.4, 2.0, px, 26.6, pz);
    box(gb, M.stoneWarm, 1.7, 0.35, 1.7, px, 29.9, pz);
    cone(gb, M.roof, 1.25, 4.0, px, 30.2, pz, 4, PI / 4);
    sphere(gb, M.gold, 0.16, px, 34.3, pz, 6, 4);
  }
  // octagonal middle tier
  cyl(gb, M.brick, 4.7, 5.4, 12.0, 0, 26.8, 0, 8);
  cyl(gb, M.stone, 5.05, 5.05, 0.42, 0, 37.8, 0, 8);
  for (let k = 0; k < 8; k++) {
    const a = (k * TAU) / 8;
    faceBox(gb, M.glass, 1.1, 3.2, Math.sin(a) * 4.9, 31.5, Math.cos(a) * 4.9, a, 0.16);
    faceBox(gb, M.stone, 1.65, 3.8, Math.sin(a) * 4.84, 31.2, Math.cos(a) * 4.84, a, 0.2);
  }
  // tent roof with lucarnes
  cone(gb, M.roof, 5.0, 15.0, 0, 38.2, 0, 8, PI / 8);
  for (let k = 0; k < 8; k++) {
    const a = (k * TAU) / 8 + PI / 8;
    box(gb, M.stone, 1.1, 1.5, 0.7, Math.sin(a) * 4.2, 39.8, Math.cos(a) * 4.2, a);
    cone(gb, M.roof, 0.85, 1.3, Math.sin(a) * 4.2, 41.3, Math.cos(a) * 4.2, 4, a);
    // gold edge rib
    const rib = new THREE.CylinderGeometry(0.09, 0.22, 15.2, 5);
    rib.translate(0, 7.6, 0); rib.rotateX(-0.32); rib.rotateY(a);
    rib.translate(Math.sin(a) * 1.7, 38.2, Math.cos(a) * 1.7);
    gb.add(rib, M.goldDark, 'keep');
  }
  cyl(gb, M.gold, 0.14, 0.36, 4.6, 0, 53.0, 0, 8);
  sphere(gb, M.gold, 0.38, 0, 57.8, 0, 8, 6);
  addStar(gb, M, 2.3, 0, 62.4, 0, 0);
  parts.push(...placeTower(gb, M, tx, tz, yaw, ty));
}

function buildSenatskaya(gb: GB, M: KremlinMats, tx: number, tz: number, parts: KremlinPart[], yaw: number, ty: number): void {
  const hw = 6.0;
  box(gb, M.brickDark, hw * 2 + 0.8, 1.6, hw * 2 + 0.8, 0, 0, 0);
  box(gb, M.brick, hw * 2, 21.5, hw * 2, 0, 1.6, 0);
  cornerPilasters(gb, M, hw, 1.6, 20.0, 1.0);
  towerBand(gb, M, hw, 21.1, 0.55);
  loopholes(gb, M, hw, 9.5, 2.2, 0.55);
  loopholes(gb, M, hw, 15.0, 1.8, 0.45);
  // upper square tier with twin arched windows
  const uh = hw * 0.84;
  box(gb, M.brick, uh * 2, 7.2, uh * 2, 0, 22.4, 0);
  cornerPilasters(gb, M, uh, 22.4, 6.8, 0.85, M.stone);
  towerBand(gb, M, uh, 29.1, 0.45);
  for (let k = 0; k < 4; k++) {
    const a = (k * PI) / 2;
    const nx = Math.sin(a), nz = Math.cos(a);
    for (const off of [-2.0, 2.0]) {
      const px = nx * (uh + 0.02) + Math.cos(a) * off;
      const pz = nz * (uh + 0.02) - Math.sin(a) * off;
      faceBox(gb, M.stone, 1.3, 2.6, px, 24.3, pz, a, 0.14);
      faceBox(gb, M.glass, 0.78, 2.0, px + nx * 0.13, 24.6, pz + nz * 0.13, a, 0.1);
    }
  }
  // four white stone corner pinnacles with little green tents
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) {
    const px = sx * (uh - 0.35), pz = sz * (uh - 0.35);
    box(gb, M.stone, 1.35, 3.0, 1.35, px, 29.5, pz);
    cone(gb, M.roof, 0.9, 2.9, px, 32.5, pz, 4, PI / 4);
    sphere(gb, M.gold, 0.12, px, 35.5, pz, 6, 4);
  }
  // green tent roof with lucarnes and gold ribs
  cone(gb, M.roof, uh * 0.98, 9.8, 0, 29.6, 0, 4, PI / 4);
  for (let k = 0; k < 4; k++) {
    const a = (k * PI) / 2 + PI / 4;
    const rib = new THREE.CylinderGeometry(0.07, 0.2, 10.0, 5);
    rib.translate(0, 5.0, 0); rib.rotateX(-0.47); rib.rotateY(a);
    rib.translate(Math.sin(a) * 1.5, 29.6, Math.cos(a) * 1.5);
    gb.add(rib, M.goldDark, 'keep');
  }
  cyl(gb, M.gold, 0.1, 0.28, 2.8, 0, 39.2, 0, 6);
  sphere(gb, M.gold, 0.26, 0, 42.2, 0, 8, 6);
  parts.push(...placeTower(gb, M, tx, tz, yaw, ty));
}

function buildSpasskaya(gb: GB, M: KremlinMats, tx: number, tz: number, parts: KremlinPart[], yaw: number, ty: number): void {
  // --- lower quadrangular tier: 0..27 m, 19 x 19 m, with the gate arch.
  const hw = 9.4;
  // white-stone socle, then the brick shaft (weathering gradient baked in vertex colours)
  box(gb, M.stone, hw * 2 + 1.1, 2.2, hw * 2 + 1.1, 0, 0, 0);
  box(gb, M.stoneWarm, hw * 2 + 1.24, 0.32, hw * 2 + 1.24, 0, 2.2, 0);
  const lower = box(gb, M.brick, hw * 2, 22.7, hw * 2, 0, 2.3, 0);
  gradeByY(lower, 2.4, 25.0, 0.84, 1.03, 1.0);
  cornerPilasters(gb, M, hw, 2.2, 22.8, 1.45, M.stone);
  towerBand(gb, M, hw, 24.5, 0.62);
  towerBand(gb, M, hw, 26.6, 0.5);

  // white stone arcade of small kokoshnik arches under the clock tier (5 per face)
  for (let k = 0; k < 4; k++) {
    const a = (k * PI) / 2;
    const nx = Math.sin(a), nz = Math.cos(a);
    for (let j = -2; j <= 2; j++) {
      const px = nx * (hw + 0.02) + Math.cos(a) * j * 2.3;
      const pz = nz * (hw + 0.02) - Math.sin(a) * j * 2.3;
      archOpening(gb, M, 0.86, 1.32, px, 22.8, pz, M.stone, a);
    }
  }

  // main gate arches on the Red Square face (+Z local) and the Kremlin side (-Z).
  archOpening(gb, M, 6.2, 10.4, 0, 0, hw, M.stone, 0);
  archOpening(gb, M, 6.2, 10.4, 0, 0, -hw, M.stone, PI);
  // stone keystone, hood moulding and a moulded belt across the gate tier
  for (const yw of [0, PI]) {
    box(gb, M.stoneWarm, 0.95, 1.05, 0.42, 0, 9.55, Math.cos(yw) * (hw + 0.27), yw);
    box(gb, M.stone, 7.4, 0.42, 0.5, 0, 10.72, Math.cos(yw) * (hw + 0.2), yw);
  }
  towerBand(gb, M, hw, 20.72, 0.5);
  towerBand(gb, M, hw, 21.28, 0.22);
  // narrow arched windows on the gate tier (three on the lower row, two above)
  for (let k = 0; k < 4; k++) {
    const a = (k * PI) / 2;
    const nx = Math.sin(a), nz = Math.cos(a);
    for (const [yy, offs] of [[14.5, [-4.0, 0, 4.0]], [18.2, [-4.0, 4.0]]] as [number, number[]][]) {
      for (const o of offs) {
        const px = nx * (hw + 0.02) + Math.cos(a) * o;
        const pz = nz * (hw + 0.02) - Math.sin(a) * o;
        archOpening(gb, M, 0.8, 1.5, px, yy, pz, M.stone, a);
      }
    }
  }

  // --- clock tier: 27..41.5 m, 14.6 x 14.6 m.
  const cw = 7.3;
  box(gb, M.brick, cw * 2, 14.5, cw * 2, 0, 27.0, 0);
  cornerPilasters(gb, M, cw, 27.0, 14.0, 1.25, M.stone);
  towerBand(gb, M, cw, 40.9, 0.55);
  towerBand(gb, M, cw, 27.3, 0.32);
  // four clock faces (6.1 m dials) at y=34.6
  const clockR = 3.05;
  addClock(gb, M, 0, 34.6, cw + 0.08, clockR, 0);
  addClock(gb, M, 0, 34.6, -cw - 0.08, clockR, PI);
  addClock(gb, M, cw + 0.08, 34.6, 0, clockR, PI / 2);
  addClock(gb, M, -cw - 0.08, 34.6, 0, clockR, -PI / 2);
  // white kokoshnik gable + tile inlay above every clock, flanked by white colonnettes
  for (let k = 0; k < 4; k++) {
    const a = (k * PI) / 2;
    const nx = Math.sin(a), nz = Math.cos(a);
    addGable(gb, M, 6.4, 3.0, 38.2, cw + 0.14, a);
    addGable(gb, M, 3.2, 1.55, 38.9, cw + 0.42, a, M.roof);
    for (const s of [-1, 1]) {
      const ox = Math.cos(a) * s * 3.62, oz = -Math.sin(a) * s * 3.62;
      box(gb, M.stone, 0.46, 6.3, 0.46, nx * (cw + 0.2) + ox, 31.0, nz * (cw + 0.2) + oz, a);
      box(gb, M.stoneWarm, 0.62, 0.28, 0.58, nx * (cw + 0.23) + ox, 31.0, nz * (cw + 0.23) + oz, a);
      box(gb, M.stoneWarm, 0.62, 0.28, 0.58, nx * (cw + 0.23) + ox, 37.0, nz * (cw + 0.23) + oz, a);
    }
  }
  // four corner pinnacles with little green tents
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) {
    const px = sx * (cw - 0.4), pz = sz * (cw - 0.4);
    box(gb, M.stone, 1.9, 3.8, 1.9, px, 41.0, pz);
    box(gb, M.stoneWarm, 1.65, 0.3, 1.65, px, 44.8, pz);
    cone(gb, M.roof, 1.25, 4.4, px, 45.1, pz, 4, PI / 4);
    sphere(gb, M.gold, 0.16, px, 49.6, pz, 6, 4);
  }

  // --- octagonal belfry tier: 41.5..49.5 m — white-columned bell arcade.
  cyl(gb, M.brick, 4.55, 5.25, 8.0, 0, 41.5, 0, 8);
  cyl(gb, M.stone, 5.35, 5.35, 0.45, 0, 49.2, 0, 8);
  // low white balustrade around the belfry floor
  cyl(gb, M.stone, 5.28, 5.28, 0.2, 0, 41.62, 0, 8);
  cyl(gb, M.stone, 5.22, 5.22, 0.18, 0, 42.52, 0, 8);
  for (let k = 0; k < 24; k++) {
    const a = (k * TAU) / 24;
    box(gb, M.stone, 0.18, 0.82, 0.18, Math.sin(a) * 5.2, 41.76, Math.cos(a) * 5.2, a);
  }
  for (let k = 0; k < 8; k++) {
    const a = (k * TAU) / 8;
    archOpening(gb, M, 1.45, 3.5, Math.sin(a) * 4.86, 43.3, Math.cos(a) * 4.86, M.stone, a);
    // white colonnettes either side of the bell arch
    for (const s of [-1, 1]) {
      const ox = Math.cos(a) * s * 1.08, oz = -Math.sin(a) * s * 1.08;
      box(gb, M.stone, 0.3, 4.2, 0.3, Math.sin(a) * 5.34 + ox, 42.8, Math.cos(a) * 5.34 + oz, a);
    }
    // bronze bell hanging in the opening
    const bx = Math.sin(a) * 5.36, bz = Math.cos(a) * 5.36;
    const bell = new THREE.CylinderGeometry(0.26, 0.58, 0.9, 8, 1, true);
    bell.translate(bx, 44.35, bz); gb.add(bell, M.goldDark, 'keep');
    const bellTop = new THREE.SphereGeometry(0.28, 8, 5);
    bellTop.translate(bx, 44.82, bz); gb.add(bellTop, M.goldDark, 'keep');
  }
  // white kokoshnik gables around the base of the tent (one per octagon face)
  for (let k = 0; k < 8; k++) {
    const a = (k * TAU) / 8;
    addGable(gb, M, 2.7, 1.7, 49.15, 5.2, a);
  }

  // --- green tent roof: 49.5..61 m with white ribs and lucarnes.
  cone(gb, M.roof, 5.15, 12.5, 0, 49.5, 0, 8, PI / 8);
  for (let k = 0; k < 8; k++) {
    const a = (k * TAU) / 8 + PI / 8;
    const rib = new THREE.CylinderGeometry(0.1, 0.26, 12.8, 5);
    rib.translate(0, 6.4, 0); rib.rotateX(-0.39); rib.rotateY(a);
    rib.translate(Math.sin(a) * 1.75, 49.5, Math.cos(a) * 1.75);
    gb.add(rib, M.stone, 'keep');
    box(gb, M.stone, 1.15, 1.6, 0.7, Math.sin(a) * 4.25, 51.0, Math.cos(a) * 4.25, a);
    cone(gb, M.roof, 0.85, 1.35, Math.sin(a) * 4.25, 52.6, Math.cos(a) * 4.25, 4, a);
  }
  // gold spire with collars, ball and faceted ruby star (top ~71 m).
  cyl(gb, M.gold, 0.14, 0.42, 5.6, 0, 61.0, 0, 8);
  for (const [ry, rr] of [[61.7, 0.46], [63.0, 0.38]] as [number, number][]) {
    const tr = new THREE.TorusGeometry(rr, 0.07, 5, 14); tr.rotateX(PI / 2); tr.translate(0, ry, 0); gb.add(tr, M.goldDark, 'keep');
  }
  for (let k = 0; k < 3; k++) {
    const rr = 0.4 - k * 0.09;
    const g = new THREE.SphereGeometry(rr, 8, 5); g.translate(0, 63.4 + k * 0.9, 0);
    gb.add(g, M.gold, 'keep');
  }
  addStar(gb, M, 3.0, 0, 67.8, 0, 0);
  parts.push(...placeTower(gb, M, tx, tz, yaw, ty));
}

function buildTsarskaya(gb: GB, M: KremlinMats, tx: number, tz: number, parts: KremlinPart[], yaw: number, ty: number): void {
  // Small tented turret standing on the wall top (OSM height 16 m; the wall at this
  // stretch is ~18 m, so the turret body rises from the wall walk and reads against the sky).
  const hw = 2.45;
  const baseY = 15.2;
  box(gb, M.brick, hw * 2, 5.3, hw * 2, 0, baseY, 0);
  cornerPilasters(gb, M, hw, baseY, 5.2, 0.5, M.stone);
  towerBand(gb, M, hw, 20.4, 0.4);
  // open arched belvedere: four white stone piers with dark openings between
  for (let k = 0; k < 4; k++) {
    const a = (k * PI) / 2;
    const nx = Math.sin(a), nz = Math.cos(a);
    for (const sx of [-1, 1]) for (const sz of [-1, 1]) {
      box(gb, M.stone, 0.62, 2.5, 0.62, sx * (hw - 0.3), 20.8, sz * (hw - 0.3));
    }
    faceBox(gb, M.glass, 1.8, 2.1, nx * (hw + 0.01), 20.95, nz * (hw + 0.01), a, 0.12);
  }
  box(gb, M.stone, hw * 2 + 0.4, 0.45, hw * 2 + 0.4, 0, 23.25, 0);
  // tent roof, gold finial
  cone(gb, M.roof, hw * 1.18, 4.9, 0, 23.7, 0, 4, PI / 4);
  for (let k = 0; k < 4; k++) {
    const a = (k * PI) / 2 + PI / 4;
    const rib = new THREE.CylinderGeometry(0.06, 0.16, 5.0, 5);
    rib.translate(0, 2.5, 0); rib.rotateX(-0.85); rib.rotateY(a);
    rib.translate(Math.sin(a) * 0.95, 23.7, Math.cos(a) * 0.95);
    gb.add(rib, M.goldDark, 'keep');
  }
  cyl(gb, M.gold, 0.06, 0.16, 1.2, 0, 28.55, 0, 6);
  sphere(gb, M.gold, 0.17, 0, 29.9, 0, 6, 4);
  parts.push(...placeTower(gb, M, tx, tz, yaw, ty));
}

function buildNabatnaya(gb: GB, M: KremlinMats, tx: number, tz: number, parts: KremlinPart[], yaw: number, ty: number): void {
  const hw = 5.6;
  box(gb, M.brickDark, hw * 2 + 0.8, 1.6, hw * 2 + 0.8, 0, 0, 0);
  box(gb, M.brick, hw * 2, 21.5, hw * 2, 0, 1.6, 0);
  cornerPilasters(gb, M, hw, 1.6, 20.4, 0.9);
  towerBand(gb, M, hw, 21.2, 0.5);
  loopholes(gb, M, hw, 9.5, 2.1, 0.55);
  loopholes(gb, M, hw, 15.2, 1.7, 0.45);
  box(gb, M.brick, hw * 1.7, 6.4, hw * 1.7, 0, 22.2, 0);
  towerBand(gb, M, hw * 0.85, 28.1, 0.42);
  const g = new THREE.CylinderGeometry(0.05, hw * 0.92, 8.8, 4, 1, true);
  scaleUV(g, (TAU * hw * 0.92) / 1.5, 8.8 / 1.5);
  g.rotateY(PI / 4); g.translate(0, 28.95, 0);
  gb.add(g, M.roof, 'keep');
  cyl(gb, M.gold, 0.09, 0.26, 2.2, 0, 33.2, 0, 6);
  sphere(gb, M.gold, 0.24, 0, 35.6, 0, 8, 6);
  parts.push(...placeTower(gb, M, tx, tz, yaw, ty));
}

function buildKonstantinoEleninskaya(gb: GB, M: KremlinMats, tx: number, tz: number, parts: KremlinPart[], yaw: number, ty: number): void {
  const hw = 6.2;
  box(gb, M.brickDark, hw * 2 + 0.8, 1.6, hw * 2 + 0.8, 0, 0, 0);
  box(gb, M.brick, hw * 2, 20.0, hw * 2, 0, 1.6, 0);
  cornerPilasters(gb, M, hw, 1.6, 19.0, 0.95);
  towerBand(gb, M, hw, 19.7, 0.5);
  loopholes(gb, M, hw, 9.2, 2.2, 0.55);
  loopholes(gb, M, hw, 14.4, 1.7, 0.45);
  archOpening(gb, M, 4.4, 7.2, 0, 0, hw, M.stone);
  box(gb, M.brick, hw * 1.7, 7.0, hw * 1.7, 0, 20.4, 0);
  towerBand(gb, M, hw * 0.85, 27.0, 0.45);
  const g = new THREE.CylinderGeometry(0.05, hw * 0.93, 8.6, 4, 1, true);
  scaleUV(g, (TAU * hw * 0.93) / 1.5, 8.6 / 1.5);
  g.rotateY(PI / 4); g.translate(0, 27.8, 0);
  gb.add(g, M.roof, 'keep');
  cyl(gb, M.gold, 0.09, 0.26, 2.4, 0, 32.4, 0, 6);
  sphere(gb, M.gold, 0.24, 0, 35.0, 0, 8, 6);
  parts.push(...placeTower(gb, M, tx, tz, yaw, ty));
}

function buildBeklemishevskaya(gb: GB, M: KremlinMats, tx: number, tz: number, parts: KremlinPart[], ty: number): void {
  // Round south-east corner tower (Москворецкая): cylinder + tent roof, 46 m.
  const r = 5.2;
  cyl(gb, M.brickDark, r + 0.7, r + 0.8, 1.8, 0, 0, 0, 16);
  cyl(gb, M.brick, r - 0.3, r, 24.0, 0, 1.8, 0, 16);
  cyl(gb, M.stone, r + 0.02, r + 0.02, 0.5, 0, 12.5, 0, 16);
  cyl(gb, M.stone, r + 0.28, r + 0.28, 0.5, 0, 24.6, 0, 16);
  // machicolation ring
  cyl(gb, M.brickDark, r + 0.32, r - 0.15, 1.9, 0, 25.3, 0, 16);
  for (let k = 0; k < 16; k++) {
    const a = (k * TAU) / 16;
    box(gb, M.stone, 0.95, 0.42, 0.5, Math.sin(a) * (r + 0.31), 27.2, Math.cos(a) * (r + 0.31), a);
  }
  // upper octagonal drum
  cyl(gb, M.brick, 3.9, 4.5, 5.4, 0, 27.4, 0, 8);
  cyl(gb, M.stone, 4.6, 4.6, 0.42, 0, 32.3, 0, 8);
  for (let k = 0; k < 8; k++) {
    const a = (k * TAU) / 8;
    faceBox(gb, M.glass, 1.1, 2.4, Math.sin(a) * 4.45, 29.2, Math.cos(a) * 4.45, a, 0.16);
  }
  cone(gb, M.roof, 4.55, 9.6, 0, 32.7, 0, 8, PI / 8);
  for (let k = 0; k < 8; k++) {
    const a = (k * TAU) / 8 + PI / 8;
    const rib = new THREE.CylinderGeometry(0.08, 0.22, 9.8, 5);
    rib.translate(0, 4.9, 0); rib.rotateX(-0.43); rib.rotateY(a);
    rib.translate(Math.sin(a) * 1.55, 32.7, Math.cos(a) * 1.55);
    gb.add(rib, M.goldDark, 'keep');
  }
  cyl(gb, M.gold, 0.1, 0.3, 3.0, 0, 42.2, 0, 6);
  sphere(gb, M.gold, 0.28, 0, 45.5, 0, 8, 6);
  for (let k = 0; k < 8; k++) {
    const a = (k * TAU) / 8 + PI / 8;
    const rr = r - 0.04;
    faceBox(gb, M.stone, 1.3, 2.2, Math.sin(a) * rr, 9.5, Math.cos(a) * rr, a, 0.2);
    faceBox(gb, M.glass, 0.78, 1.68, Math.sin(a) * (rr + 0.07), 9.75, Math.cos(a) * (rr + 0.07), a, 0.14);
  }
  parts.push(...placeTower(gb, M, tx, tz, 0, ty));
}

// ---------------------------------------------------------------- export

/** World mapping / terrain datum shared with kremlinPerimeter.ts (V-frame -> world). */
const KREMLIN_ANCHOR_E: [number, number] = [34.602224, 465.351411];
const KREMLIN_SHIFT_X = 50.750;
const KREMLIN_SHIFT_Z = 465.691;

/**
 * Detailed Red Square-facing east wall + its towers, in the kremlin landmark local frame.
 * Bases follow the active SRTM terrain so the southern stretch down to Beklemishevskaya
 * (terrain ~128 m vs anchor ~150 m) rests on the hillside instead of floating.
 */
export function redSquareKremlinParts(): KremlinPart[] {
  const M = makeMats();
  const out: KremlinPart[] = [];
  const terrain = getActiveTerrain();
  const tBase = terrain ? terrain.heightAt(KREMLIN_ANCHOR_E[0], KREMLIN_ANCHOR_E[1]) : 0;
  const off = (x: number, z: number): number => terrain ? terrain.heightAt(x + KREMLIN_SHIFT_X, z + KREMLIN_SHIFT_Z) - tBase : 0;
  const offMin = (x: number, z: number, rad: number): number => {
    let m = off(x, z);
    for (const [dx, dz] of [[rad, 0], [-rad, 0], [0, rad], [0, -rad], [rad * 0.7, rad * 0.7], [-rad * 0.7, rad * 0.7], [rad * 0.7, -rad * 0.7], [-rad * 0.7, -rad * 0.7]] as [number, number][]) {
      m = Math.min(m, off(x + dx, z + dz));
    }
    return m;
  };

  const CA: [number, number] = [-99.7, -391.4]; // Corner Arsenalnaya
  const NI: [number, number] = [-19.3, -322.0]; // Nikolskaya
  const SE: [number, number] = [90.5, -209.3];  // Senatskaya
  const SP: [number, number] = [204.1, -101.1]; // Spasskaya
  const TS: [number, number] = [214.6, -69.0];  // Tsarskaya
  const NA: [number, number] = [233.3, -21.6];  // Nabatnaya
  const KE: [number, number] = [263.4, 50.4];   // Konstantino-Eleninskaya
  const BE: [number, number] = [318.1, 210.6];  // Beklemishevskaya (round, south-east corner)

  const chain: [number, number][] = [CA, NI, SE, SP, TS, NA, KE, BE];
  const wb = new GB();
  for (let i = 0; i < chain.length - 1; i++) addRedSquareWall(wb, M, chain[i], chain[i + 1], off);
  out.push(...wb.parts);

  const g1 = new GB(); buildCornerArsenalnaya(g1, M, CA[0], CA[1], out, offMin(CA[0], CA[1], 9));
  const g2 = new GB(); buildNikolskaya(g2, M, NI[0], NI[1], out, 1.30, offMin(NI[0], NI[1], 8));
  const g3 = new GB(); buildSenatskaya(g3, M, SE[0], SE[1], out, 1.62, offMin(SE[0], SE[1], 6.5));
  const g4 = new GB(); buildSpasskaya(g4, M, SP[0], SP[1], out, 1.95, offMin(SP[0], SP[1], 10));
  const g5 = new GB(); buildTsarskaya(g5, M, TS[0], TS[1], out, 1.95, offMin(TS[0], TS[1], 4));
  const g6 = new GB(); buildNabatnaya(g6, M, NA[0], NA[1], out, 1.85, offMin(NA[0], NA[1], 6));
  const g7 = new GB(); buildKonstantinoEleninskaya(g7, M, KE[0], KE[1], out, 1.9, offMin(KE[0], KE[1], 6.5));
  const g8 = new GB(); buildBeklemishevskaya(g8, M, BE[0], BE[1], out, offMin(BE[0], BE[1], 6));
  return out;
}
