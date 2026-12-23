/* BIKE MOSCOW 2.0 — GUM (Главный универсальный магазин), east side of Red Square.
 *
 * Self-contained, original procedural model: 22-bay Russian Revival trading arcade with
 * genuinely recessed ground-floor shop arches (1.55 m of real reveal depth, lit shop
 * glazing), tall arched second-tier windows with white-stone surrounds/keystones/sills,
 * square third-tier windows, pilasters, string courses, dentil cornice, balustraded
 * parapet, central attic with gold «ГУМ» lettering and triangular pediment, detailed
 * north/south end pavilions with gables, three blue glazed barrel vaults with ribs and
 * lantern cupolas, plus stone plinth, steps, lamps and planter trees along the facade.
 *
 * Contract matches createLandmark(): returns THREE.Group centred on X/Z over the footprint,
 * grounded at y = 0, front facade facing +Z, deterministic, with userData
 * { kind, seed, scale, height, footprint, triangles }.
 *
 * Textures are generated procedurally at runtime on <canvas> (no external assets); in a
 * non-DOM environment (Node unit tests) plain-colour materials are used instead.
 */

import * as THREE from 'three';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';

const PI = Math.PI;
const TAU = Math.PI * 2;

export interface GumOptions {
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

// ---------------------------------------------------------------- dimensions

const HALF_L = 118;        // 236 m long
const WALL_H = 19.2;       // main facade wall height
const BAYS = 22;
const SPAN = 228;          // facade span -114..114
const BAY_W = SPAN / BAYS; // ~10.36 m per bay
const SLAB_Z0 = 15.8;      // back of facade slab
const SLAB_D = 1.8;        // facade slab thickness
const SLAB_Z1 = SLAB_Z0 + SLAB_D; // 17.6 = main front plane
const GLASS_Z = 16.05;     // glazing plane, 1.55 m behind the facade front
const MULLION_Z = 16.45;
const RING_Z = 17.55;
const BACK_Z = -18;
const BODY_FRONT = 15.6;

// ---------------------------------------------------------------- procedural textures

function makeCanvas(size: number): HTMLCanvasElement | null {
  if (typeof document === 'undefined') return null;
  const c = document.createElement('canvas');
  c.width = size; c.height = size;
  return c;
}

function canvasTex(c: HTMLCanvasElement | null, srgb = true): THREE.CanvasTexture | null {
  if (!c || typeof document === 'undefined') return null;
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = srgb ? THREE.SRGBColorSpace : THREE.NoColorSpace;
  t.wrapS = t.wrapT = THREE.ClampToEdgeWrapping;
  t.anisotropy = 4;
  return t;
}

interface TexSet {
  stucco: THREE.CanvasTexture | null;
  stuccoBump: THREE.CanvasTexture | null;
  white: THREE.CanvasTexture | null;
  whiteBump: THREE.CanvasTexture | null;
  slate: THREE.CanvasTexture | null;
  glassCool: THREE.CanvasTexture | null;
  glassWarm: THREE.CanvasTexture | null;
  glassDark: THREE.CanvasTexture | null;
  glassSun: THREE.CanvasTexture | null;
  shop: THREE.CanvasTexture | null;
  glassRoof: THREE.CanvasTexture | null;
  sign: THREE.CanvasTexture | null;
  rustic: THREE.CanvasTexture | null;
  awning: THREE.CanvasTexture | null;
  signs: THREE.CanvasTexture | null;
  vitrine: THREE.CanvasTexture | null;
  banner: THREE.CanvasTexture | null;
  grime: THREE.CanvasTexture | null;
}

let texCache: TexSet | null = null;

function getTextures(): TexSet {
  if (texCache) return texCache;
  const empty: TexSet = {
    stucco: null, stuccoBump: null, white: null, whiteBump: null, slate: null,
    glassCool: null, glassWarm: null, glassDark: null, glassSun: null,
    shop: null, glassRoof: null, sign: null, rustic: null, awning: null,
    signs: null, vitrine: null, banner: null, grime: null,
  };
  if (typeof document === 'undefined') { texCache = empty; return empty; }

  // --- cream stucco (4 m tile): warm plaster with soft mottling, faint vertical streaks
  let c = makeCanvas(512);
  let ctx = c ? c.getContext('2d') : null;
  let stucco: THREE.CanvasTexture | null = null, stuccoBump: THREE.CanvasTexture | null = null;
  if (c && ctx) {
    const rng = mulberry32(0x601d);
    const img = ctx.createImageData(512, 512);
    for (let i = 0; i < 512 * 512; i++) {
      const n = (rng() - 0.5) * 14;
      img.data[i * 4] = 229 + n + 3;
      img.data[i * 4 + 1] = 213 + n;
      img.data[i * 4 + 2] = 174 + n - 5;
      img.data[i * 4 + 3] = 255;
    }
    ctx.putImageData(img, 0, 0);
    for (let k = 0; k < 40; k++) {
      const x = rng() * 512, w = 2 + rng() * 10;
      ctx.fillStyle = rng() < 0.5 ? 'rgba(255,246,226,0.08)' : 'rgba(120,100,70,0.06)';
      ctx.fillRect(x, 0, w, 512);
    }
    for (let k = 0; k < 26; k++) {
      const x = rng() * 512, y = rng() * 512, r = 20 + rng() * 60;
      const g = ctx.createRadialGradient(x, y, 0, x, y, r);
      g.addColorStop(0, rng() < 0.5 ? 'rgba(255,244,220,0.08)' : 'rgba(110,90,62,0.07)');
      g.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.fillStyle = g; ctx.fillRect(x - r, y - r, r * 2, r * 2);
    }
    stucco = canvasTex(c, true); if (stucco) stucco.wrapS = stucco.wrapT = THREE.RepeatWrapping;
    if (stucco) stucco.repeat.set(0.25, 0.25);

    const cb = makeCanvas(512); const bx = cb ? cb.getContext('2d') : null;
    if (cb && bx) {
      const rb = mulberry32(0x601e);
      const img2 = bx.createImageData(512, 512);
      for (let i = 0; i < 512 * 512; i++) {
        const n = 128 + (rb() - 0.5) * 70;
        img2.data[i * 4] = n; img2.data[i * 4 + 1] = n; img2.data[i * 4 + 2] = n; img2.data[i * 4 + 3] = 255;
      }
      bx.putImageData(img2, 0, 0);
      stuccoBump = canvasTex(cb, false); if (stuccoBump) stuccoBump.wrapS = stuccoBump.wrapT = THREE.RepeatWrapping;
      if (stuccoBump) stuccoBump.repeat.set(0.5, 0.5);
    }
  }

  // --- white stone (2 m tile): pale ashlar blocks with soft joints
  c = makeCanvas(256); ctx = c ? c.getContext('2d') : null;
  let white: THREE.CanvasTexture | null = null, whiteBump: THREE.CanvasTexture | null = null;
  if (c && ctx) {
    const rng = mulberry32(0x5510);
    ctx.fillStyle = '#eee6d4'; ctx.fillRect(0, 0, 256, 256);
    const rows = 4, rh = 256 / rows;
    for (let r = 0; r < rows; r++) {
      for (let i = -1; i < 3; i++) {
        const w = 128, x = i * w + (r % 2) * 64;
        ctx.fillStyle = rng() > 0.5 ? '#f2ebdb' : '#e8e0cc';
        ctx.fillRect(x + 1, r * rh + 1, w - 2, rh - 2);
        ctx.strokeStyle = 'rgba(150,136,112,0.28)'; ctx.lineWidth = 1.4;
        ctx.strokeRect(x + 0.7, r * rh + 0.7, w - 1.4, rh - 1.4);
      }
    }
    for (let k = 0; k < 120; k++) {
      ctx.fillStyle = rng() > 0.5 ? 'rgba(255,255,250,0.18)' : 'rgba(120,108,88,0.10)';
      ctx.fillRect(rng() * 256, rng() * 256, 1 + rng() * 3, 1 + rng() * 2);
    }
    white = canvasTex(c, true); if (white) white.wrapS = white.wrapT = THREE.RepeatWrapping;
    if (white) white.repeat.set(0.5, 0.5);

    const cb = makeCanvas(256); const bx = cb ? cb.getContext('2d') : null;
    if (cb && bx) {
      bx.fillStyle = '#c8c8c8'; bx.fillRect(0, 0, 256, 256);
      bx.strokeStyle = '#6e6e6e'; bx.lineWidth = 2;
      for (let r = 0; r < rows; r++) {
        for (let i = -1; i < 3; i++) {
          const w = 128, x = i * w + (r % 2) * 64 + 1, y = r * rh + 1;
          bx.strokeRect(x, y, w - 2, rh - 2);
        }
      }
      whiteBump = canvasTex(cb, false); if (whiteBump) whiteBump.wrapS = whiteBump.wrapT = THREE.RepeatWrapping;
      if (whiteBump) whiteBump.repeat.set(0.5, 0.5);
    }
  }

  // --- dark slate roof (3 m tile)
  c = makeCanvas(256); ctx = c ? c.getContext('2d') : null;
  let slate: THREE.CanvasTexture | null = null;
  if (c && ctx) {
    const rng = mulberry32(0x51a7e);
    const img = ctx.createImageData(256, 256);
    for (let i = 0; i < 256 * 256; i++) {
      const n = 84 + (rng() - 0.5) * 22;
      img.data[i * 4] = n; img.data[i * 4 + 1] = n + 3; img.data[i * 4 + 2] = n + 2; img.data[i * 4 + 3] = 255;
    }
    ctx.putImageData(img, 0, 0);
    slate = canvasTex(c, true); if (slate) slate.wrapS = slate.wrapT = THREE.RepeatWrapping;
    if (slate) slate.repeat.set(1 / 3, 1 / 3);
  }

  // --- window glass: sky reflection gradient (cool and sun-warmed variants, clamped 0..1)
  const makeGlass = (seed: number, top: string, mid: string, bot: string): THREE.CanvasTexture | null => {
    const cc = makeCanvas(128); if (!cc) return null;
    cc.width = 128; cc.height = 256;
    const cx = cc.getContext('2d'); if (!cx) return null;
    const rng = mulberry32(seed);
    const g = cx.createLinearGradient(0, 0, 0, 256);
    g.addColorStop(0, top); g.addColorStop(0.45, mid); g.addColorStop(1, bot);
    cx.fillStyle = g; cx.fillRect(0, 0, 128, 256);
    cx.fillStyle = 'rgba(255,255,255,0.16)';
    cx.beginPath(); cx.moveTo(0, 220); cx.lineTo(100, 0); cx.lineTo(128, 0); cx.lineTo(30, 256); cx.lineTo(0, 256); cx.closePath(); cx.fill();
    for (let k = 0; k < 16; k++) {
      cx.fillStyle = rng() > 0.5 ? 'rgba(240,250,255,0.10)' : 'rgba(28,44,56,0.14)';
      cx.fillRect(rng() * 128, rng() * 256, 14 + rng() * 50, 4 + rng() * 12);
    }
    const t = canvasTex(cc, true); return t;
  };
  const glassCool = makeGlass(0xc001, '#a8c9de', '#5f7f93', '#2c3c48');
  const glassWarm = makeGlass(0xc002, '#c8d3cf', '#7f8b84', '#3a3e3a');
  // two extra glazing moods so the long 22-bay row does not read as a copy-paste grid:
  // a dark, curtained interior and a bright, sky-reflecting pane.
  const glassDark = makeGlass(0xc003, '#55636d', '#313c45', '#161d22');
  const glassSun = makeGlass(0xc004, '#dfedf3', '#a9c3d2', '#678094');

  // --- ground-floor shop glazing: warm lit displays behind dark bronze frames
  let shop: THREE.CanvasTexture | null = null;
  {
    const cc = makeCanvas(128); if (cc) {
      cc.width = 128; cc.height = 256;
      const cx = cc.getContext('2d');
      if (cx) {
        const rng = mulberry32(0x5b0f);
        const g = cx.createLinearGradient(0, 0, 0, 256);
        g.addColorStop(0, '#241f1a'); g.addColorStop(0.55, '#3a2e20'); g.addColorStop(1, '#6a4e2c');
        cx.fillStyle = g; cx.fillRect(0, 0, 128, 256);
        // lit vitrines / displays
        for (let k = 0; k < 13; k++) {
          const x = 8 + rng() * 100, y = 60 + rng() * 150, w = 10 + rng() * 26, h = 8 + rng() * 26;
          const warm = rng();
          cx.fillStyle = warm > 0.45 ? 'rgba(255,214,142,0.74)' : 'rgba(255,236,196,0.52)';
          cx.fillRect(x, y, w, h);
          cx.fillStyle = 'rgba(255,248,224,0.55)';
          cx.fillRect(x + 2, y + 2, Math.max(2, w - 4), Math.max(2, h * 0.35));
        }
        // a few dark silhouettes
        for (let k = 0; k < 6; k++) {
          cx.fillStyle = 'rgba(30,22,16,0.55)';
          cx.fillRect(6 + rng() * 108, 150 + rng() * 70, 4 + rng() * 8, 22 + rng() * 30);
        }
        // horizontal warm glow at the base
        const g2 = cx.createLinearGradient(0, 180, 0, 256);
        g2.addColorStop(0, 'rgba(255,196,110,0)'); g2.addColorStop(1, 'rgba(255,196,110,0.45)');
        cx.fillStyle = g2; cx.fillRect(0, 180, 128, 76);
        shop = canvasTex(cc, true);
      }
    }
  }

  // --- glazed barrel-vault roof: pale blue glass panes with subtle diagonal sheen (tiled)
  let glassRoof: THREE.CanvasTexture | null = null;
  {
    const cc = makeCanvas(256); if (cc) {
      const cx = cc.getContext('2d');
      if (cx) {
        cx.fillStyle = '#b9d9ea'; cx.fillRect(0, 0, 256, 256);
        for (let y = 0; y < 256; y += 32) {
          const g = cx.createLinearGradient(0, y, 0, y + 32);
          g.addColorStop(0, 'rgba(236,248,255,0.8)');
          g.addColorStop(0.5, 'rgba(150,196,222,0.85)');
          g.addColorStop(1, 'rgba(96,146,176,0.9)');
          cx.fillStyle = g; cx.fillRect(0, y, 256, 31);
          cx.fillStyle = 'rgba(250,252,252,0.9)'; cx.fillRect(0, y, 256, 2);
          cx.fillStyle = 'rgba(90,120,140,0.35)'; cx.fillRect(0, y + 31, 256, 1.5);
        }
        for (let x = 0; x < 256; x += 32) {
          cx.fillStyle = 'rgba(244,248,250,0.75)'; cx.fillRect(x, 0, 2, 256);
        }
        glassRoof = canvasTex(cc, true);
        if (glassRoof) glassRoof.wrapS = glassRoof.wrapT = THREE.RepeatWrapping;
        if (glassRoof) glassRoof.repeat.set(1 / 8, 1 / 8);
      }
    }
  }

  // --- gold «ГУМ» sign lettering on the central attic (transparent background)
  let sign: THREE.CanvasTexture | null = null;
  {
    const cc = makeCanvas(1024); if (cc) {
      cc.width = 1024; cc.height = 256;
      const cx = cc.getContext('2d');
      if (cx) {
        cx.clearRect(0, 0, 1024, 256);
        cx.font = 'bold 196px Georgia, "Times New Roman", serif';
        cx.textAlign = 'center'; cx.textBaseline = 'middle';
        // cast shadow (drawn first, offset down-right) — gives the letters real relief
        cx.fillStyle = 'rgba(36,25,8,0.62)';
        cx.fillText('ГУМ', 522, 148);
        // dark bronze rim
        cx.lineWidth = 12; cx.strokeStyle = 'rgba(74,52,16,0.95)';
        cx.strokeText('ГУМ', 512, 140);
        // engraved inner highlight
        cx.lineWidth = 3; cx.strokeStyle = 'rgba(255,244,196,0.75)';
        cx.strokeText('ГУМ', 512, 137);
        // gold face: bright crown, warm mid-tone, deep base
        const g = cx.createLinearGradient(0, 46, 0, 232);
        g.addColorStop(0, '#fbeaa6'); g.addColorStop(0.34, '#e7c463');
        g.addColorStop(0.62, '#c79a35'); g.addColorStop(1, '#8a6520');
        cx.fillStyle = g; cx.fillText('ГУМ', 512, 140);
        // small flanking ornaments (diamond + rules) so the plaque reads as a designed sign
        cx.strokeStyle = 'rgba(110,82,28,0.85)'; cx.lineWidth = 5;
        for (const sx of [-1, 1]) {
          cx.beginPath();
          cx.moveTo(512 + sx * 262, 138); cx.lineTo(512 + sx * 360, 138); cx.stroke();
          cx.beginPath();
          cx.moveTo(512 + sx * 290, 128); cx.lineTo(512 + sx * 304, 138); cx.lineTo(512 + sx * 290, 148); cx.lineTo(512 + sx * 276, 138); cx.closePath();
          cx.fillStyle = 'rgba(150,112,36,0.9)'; cx.fill();
        }
        sign = canvasTex(cc, true);
      }
    }
  }

  // --- rusticated ground-storey stone: warm ashlar with fine mottling; the actual
  // block joints are geometry (projecting courses) so this map only carries grain.
  let rustic: THREE.CanvasTexture | null = null;
  {
    const cc = makeCanvas(256);
    if (cc) {
      const cx = cc.getContext('2d');
      if (cx) {
        const rng = mulberry32(0x2a57);
        const img = cx.createImageData(256, 256);
        for (let i = 0; i < 256 * 256; i++) {
          const n = (rng() - 0.5) * 22;
          img.data[i * 4] = 214 + n; img.data[i * 4 + 1] = 199 + n; img.data[i * 4 + 2] = 160 + n;
          img.data[i * 4 + 3] = 255;
        }
        cx.putImageData(img, 0, 0);
        for (let k = 0; k < 26; k++) {
          cx.fillStyle = rng() > 0.5 ? 'rgba(255,246,218,0.12)' : 'rgba(110,92,60,0.10)';
          cx.fillRect(rng() * 256, rng() * 256, 12 + rng() * 50, 2 + rng() * 6);
        }
        rustic = canvasTex(cc, true);
        if (rustic) { rustic.wrapS = rustic.wrapT = THREE.RepeatWrapping; rustic.repeat.set(0.5, 0.5); }
      }
    }
  }

  // --- red cloth awning with pleat shading (tiles along the fan)
  let awning: THREE.CanvasTexture | null = null;
  {
    const cc = makeCanvas(128);
    if (cc) {
      const cx = cc.getContext('2d');
      if (cx) {
        cx.fillStyle = '#9b211d'; cx.fillRect(0, 0, 128, 128);
        for (let x = 0; x < 128; x += 16) {
          const g = cx.createLinearGradient(x, 0, x + 16, 0);
          g.addColorStop(0, 'rgba(62,8,8,0.5)');
          g.addColorStop(0.46, 'rgba(228,78,54,0.45)');
          g.addColorStop(1, 'rgba(62,8,8,0.5)');
          cx.fillStyle = g; cx.fillRect(x, 0, 16, 128);
        }
        cx.fillStyle = 'rgba(36,4,4,0.32)'; cx.fillRect(0, 112, 128, 16);
        awning = canvasTex(cc, true);
        if (awning) { awning.wrapS = THREE.RepeatWrapping; awning.wrapT = THREE.ClampToEdgeWrapping; }
      }
    }
  }

  // --- shop-name atlas: 22 plaques, 8 per row, 3 rows (4096x192, each slice 512x64)
  let signs: THREE.CanvasTexture | null = null;
  {
    const cc = makeCanvas(4096);
    if (cc) {
      cc.width = 4096; cc.height = 192;
      const cx = cc.getContext('2d');
      if (cx) {
        const names = ['ГАСТРОНОМ', 'КОНДИТЕР', 'ТКАНИ', 'ОБУВЬ', 'ПАРФЮМ', 'ЦВЕТЫ', 'КНИГИ', 'ЧАСЫ',
          'ЮВЕЛИР', 'ИГРУШКИ', 'КОЖА', 'ФОТО', 'МУЗЫКА', 'СПОРТ', 'ПОДАРКИ', 'ХЛЕБ',
          'МОЛОКО', 'ОВОЩИ', 'ФРУКТЫ', 'ПЛАТЬЯ', 'БЕЛЬЁ', 'ШЛЯПЫ'];
        for (let i = 0; i < 22; i++) {
          const col = i % 8, row = Math.floor(i / 8);
          const x0 = col * 512, y0 = row * 64;
          cx.fillStyle = '#1f2c26'; cx.fillRect(x0, y0, 512, 64);
          cx.strokeStyle = 'rgba(201,162,74,0.9)'; cx.lineWidth = 3;
          cx.strokeRect(x0 + 5, y0 + 5, 502, 54);
          let fs = 42;
          for (; fs > 14; fs -= 2) {
            cx.font = 'bold ' + fs + 'px Georgia, "Times New Roman", serif';
            if (cx.measureText(names[i]).width <= 448) break;
          }
          cx.fillStyle = '#e7c46a'; cx.textAlign = 'center'; cx.textBaseline = 'middle';
          cx.fillText(names[i], x0 + 256, y0 + 34);
        }
        signs = canvasTex(cc, true);
      }
    }
  }

  // --- lit shop-display vitrines: four warm window displays side by side (1024x256)
  let vitrine: THREE.CanvasTexture | null = null;
  {
    const cc = makeCanvas(1024);
    if (cc) {
      cc.width = 1024; cc.height = 256;
      const cx = cc.getContext('2d');
      if (cx) {
        const rng = mulberry32(0x71a7);
        for (let v = 0; v < 4; v++) {
          const x0 = v * 256;
          const g = cx.createLinearGradient(0, 0, 0, 256);
          g.addColorStop(0, '#fff4d2'); g.addColorStop(0.42, '#e8c17a'); g.addColorStop(1, '#8b5c2c');
          cx.fillStyle = g; cx.fillRect(x0, 0, 256, 256);
          // glow pools from ceiling spotlights
          for (let s = 0; s < 2; s++) {
            const sx = x0 + 64 + s * 124, sr = 70;
            const rg = cx.createRadialGradient(sx, 24, 2, sx, 24, sr);
            rg.addColorStop(0, 'rgba(255,250,220,0.85)'); rg.addColorStop(1, 'rgba(255,230,170,0)');
            cx.fillStyle = rg; cx.fillRect(sx - sr, 0, sr * 2, sr * 1.6);
          }
          // shelves with small product boxes
          cx.fillStyle = 'rgba(78,52,28,0.75)';
          for (const sy of [70, 124, 178]) cx.fillRect(x0 + 12, sy, 232, 5);
          for (let k = 0; k < 18; k++) {
            const bx = x0 + 16 + rng() * 210, by = [52, 104, 158][k % 3] + rng() * 8;
            const cw = 10 + rng() * 16, ch = 9 + rng() * 13;
            const pal = ['#b6452f', '#3e6b55', '#d3a23d', '#7a3e68', '#2f567a', '#c4703b'];
            cx.fillStyle = pal[Math.floor(rng() * pal.length)];
            cx.fillRect(bx, by, cw, ch);
          }
          // two mannequin silhouettes
          for (let m = 0; m < 2; m++) {
            const mx = x0 + 76 + m * 112 + (rng() - 0.5) * 16;
            cx.fillStyle = 'rgba(44,30,22,0.82)';
            cx.beginPath(); cx.arc(mx, 52, 13, 0, TAU); cx.fill();
            cx.beginPath();
            cx.moveTo(mx - 20, 72); cx.lineTo(mx + 20, 72); cx.lineTo(mx + 27, 162); cx.lineTo(mx - 27, 162);
            cx.closePath(); cx.fill();
            cx.fillStyle = m === 0 ? 'rgba(160,62,48,0.85)' : 'rgba(60,96,126,0.85)';
            cx.beginPath();
            cx.moveTo(mx - 16, 74); cx.lineTo(mx + 16, 74); cx.lineTo(mx + 22, 128); cx.lineTo(mx - 22, 128);
            cx.closePath(); cx.fill();
          }
          // dark mullions framing each display
          cx.fillStyle = 'rgba(28,22,16,0.95)';
          cx.fillRect(x0, 0, 7, 256); cx.fillRect(x0 + 249, 0, 7, 256);
          cx.fillRect(x0, 0, 256, 7);
        }
        vitrine = canvasTex(cc, true);
      }
    }
  }

  // --- crimson lamp-post banner (128x384)
  let banner: THREE.CanvasTexture | null = null;
  {
    const cc = makeCanvas(128);
    if (cc) {
      cc.height = 384;
      const cx = cc.getContext('2d');
      if (cx) {
        cx.fillStyle = '#981c1a'; cx.fillRect(0, 0, 128, 384);
        const g = cx.createLinearGradient(0, 0, 128, 0);
        g.addColorStop(0, 'rgba(50,8,8,0.5)'); g.addColorStop(0.5, 'rgba(220,60,42,0.28)'); g.addColorStop(1, 'rgba(50,8,8,0.5)');
        cx.fillStyle = g; cx.fillRect(0, 0, 128, 384);
        cx.strokeStyle = '#d7b55a'; cx.lineWidth = 6; cx.strokeRect(9, 9, 110, 366);
        cx.fillStyle = '#edcf7a'; cx.textAlign = 'center'; cx.textBaseline = 'middle';
        cx.font = 'bold 78px Georgia, "Times New Roman", serif';
        cx.fillText('Г', 64, 92); cx.fillText('У', 64, 192); cx.fillText('М', 64, 292);
        cx.fillStyle = '#d7b55a';
        for (let k = 0; k < 6; k++) cx.fillRect(12 + k * 17, 372, 9, 12);
        banner = canvasTex(cc, true);
      }
    }
  }

  // --- soot / rain streaks that hang from the cornice band (alpha, top-heavy)
  let grime: THREE.CanvasTexture | null = null;
  {
    const cc = makeCanvas(64);
    if (cc) {
      cc.height = 128;
      const cx = cc.getContext('2d');
      if (cx) {
        const rng = mulberry32(0x9a11);
        const img = cx.createImageData(64, 128);
        const colA: number[] = [];
        for (let x = 0; x < 64; x++) colA.push(0.35 + rng() * 0.65);
        for (let y = 0; y < 128; y++) {
          const fade = Math.pow(1 - y / 127, 1.6);
          for (let x = 0; x < 64; x++) {
            const n = 0.75 + rng() * 0.25;
            const i = (y * 64 + x) * 4;
            img.data[i] = 70; img.data[i + 1] = 58; img.data[i + 2] = 42;
            img.data[i + 3] = Math.round(255 * 0.34 * fade * colA[x] * n);
          }
        }
        cx.putImageData(img, 0, 0);
        grime = canvasTex(cc, true);
      }
    }
  }

  texCache = {
    stucco, stuccoBump, white, whiteBump, slate, glassCool, glassWarm, glassDark, glassSun,
    shop, glassRoof, sign, rustic, awning, signs, vitrine, banner, grime,
  };
  return texCache;
}

// ---------------------------------------------------------------- materials

interface MSet {
  stucco: THREE.MeshStandardMaterial;
  white: THREE.MeshStandardMaterial;
  granite: THREE.MeshStandardMaterial;
  glassCool: THREE.MeshStandardMaterial;
  glassWarm: THREE.MeshStandardMaterial;
  glassDark: THREE.MeshStandardMaterial;
  glassSun: THREE.MeshStandardMaterial;
  shop: THREE.MeshStandardMaterial;
  roof: THREE.MeshStandardMaterial;
  glassRoof: THREE.MeshStandardMaterial;
  frameDark: THREE.MeshStandardMaterial;
  gold: THREE.MeshStandardMaterial;
  sign: THREE.MeshBasicMaterial;
  rustic: THREE.MeshStandardMaterial;
  awning: THREE.MeshStandardMaterial;
  signs: THREE.MeshStandardMaterial;
  vitrine: THREE.MeshStandardMaterial;
  banner: THREE.MeshStandardMaterial;
  blossom: THREE.MeshStandardMaterial;
  tent: THREE.MeshStandardMaterial;
  grime: THREE.MeshBasicMaterial;
  iron: THREE.MeshStandardMaterial;
  globe: THREE.MeshStandardMaterial;
  trunk: THREE.MeshStandardMaterial;
  leaf: THREE.MeshStandardMaterial;
  leafDark: THREE.MeshStandardMaterial;
  leafLight: THREE.MeshStandardMaterial;
  planter: THREE.MeshStandardMaterial;
}

let matCache: MSet | null = null;

function getMaterials(): MSet {
  if (matCache) return matCache;
  const tx = getTextures();
  const std = (name: string, color: number, o: Partial<THREE.MeshStandardMaterialParameters> = {}): THREE.MeshStandardMaterial => {
    const m = new THREE.MeshStandardMaterial({ color, roughness: 0.9, metalness: 0, ...o });
    m.name = 'gum_' + name;
    return m;
  };
  matCache = {
    stucco: std('stucco', tx.stucco ? 0xffffff : 0xe2d1a8, tx.stucco ? { map: tx.stucco, bumpMap: tx.stuccoBump, bumpScale: 0.5 } : {}),
    white: std('white', tx.white ? 0xffffff : 0xeee6d4, tx.white ? { map: tx.white, bumpMap: tx.whiteBump, bumpScale: 0.45 } : {}),
    granite: std('granite', 0x77726a, { roughness: 0.82 }),
    glassCool: std('glassCool', tx.glassCool ? 0xffffff : 0xa8c9de, tx.glassCool ? { map: tx.glassCool } : {}, ),
    glassWarm: std('glassWarm', tx.glassWarm ? 0xffffff : 0xc8d3cf, tx.glassWarm ? { map: tx.glassWarm } : {}),
    glassDark: std('glassDark', tx.glassDark ? 0xffffff : 0x35434d, tx.glassDark ? { map: tx.glassDark } : {}),
    glassSun: std('glassSun', tx.glassSun ? 0xffffff : 0xbcd4e0, tx.glassSun ? { map: tx.glassSun, roughness: 0.42 } : { roughness: 0.42 }),
    shop: std('shop', tx.shop ? 0xffffff : 0x4a3a24, tx.shop ? { map: tx.shop, emissiveMap: tx.shop, emissive: 0xffffff, emissiveIntensity: 0.55 } : { emissive: 0x2a1c0a, emissiveIntensity: 0.4 }),
    roof: std('roof', tx.slate ? 0xffffff : 0x555c5a, tx.slate ? { map: tx.slate } : {}),
    glassRoof: std('glassRoof', tx.glassRoof ? 0xffffff : 0x9cc3dd, tx.glassRoof ? { map: tx.glassRoof, roughness: 0.2, metalness: 0.28 } : { roughness: 0.2, metalness: 0.28 }),
    frameDark: std('frameDark', 0x3a332a, { metalness: 0.45, roughness: 0.48 }),
    gold: std('gold', 0xd9b24a, { metalness: 0.72, roughness: 0.28 }),
    sign: (() => {
      const m = new THREE.MeshBasicMaterial({ transparent: true, depthWrite: false, toneMapped: false, color: tx.sign ? 0xffffff : 0xd9b24a });
      if (tx.sign) m.map = tx.sign;
      m.name = 'gum_sign';
      return m;
    })(),
    rustic: std('rustic', tx.rustic ? 0xffffff : 0xd6c6a0, tx.rustic ? { map: tx.rustic, roughness: 0.88 } : { roughness: 0.88 }),
    awning: std('awning', tx.awning ? 0xffffff : 0x9b211d, tx.awning ? { map: tx.awning, roughness: 0.86, side: THREE.DoubleSide } : { roughness: 0.86, side: THREE.DoubleSide }),
    signs: std('signs', tx.signs ? 0xffffff : 0x24312b, tx.signs ? { map: tx.signs, roughness: 0.62, metalness: 0.08 } : { roughness: 0.62 }),
    vitrine: std('vitrine', tx.vitrine ? 0xffffff : 0xf0c98d, tx.vitrine
      ? { map: tx.vitrine, emissiveMap: tx.vitrine, emissive: 0xffffff, emissiveIntensity: 0.42, roughness: 0.35 }
      : { emissive: 0xf0c98d, emissiveIntensity: 0.5, roughness: 0.35 }),
    banner: std('banner', tx.banner ? 0xffffff : 0x981c1a, tx.banner ? { map: tx.banner, roughness: 0.82, side: THREE.DoubleSide } : { roughness: 0.82, side: THREE.DoubleSide }),
    blossom: std('blossom', 0xd9576a, { roughness: 0.9 }),
    tent: std('tent', tx.slate ? 0x8e9c86 : 0x35432f, tx.slate ? { map: tx.slate, roughness: 0.74, metalness: 0.18 } : { roughness: 0.74, metalness: 0.18 }),
    grime: (() => {
      const m = new THREE.MeshBasicMaterial({ transparent: true, depthWrite: false, color: 0xffffff });
      if (tx.grime) m.map = tx.grime;
      m.name = 'gum_grime';
      return m;
    })(),
    iron: std('iron', 0x2b2c2a, { metalness: 0.55, roughness: 0.55 }),
    globe: std('globe', 0xfff2d2, { emissive: 0xffe3ad, emissiveIntensity: 0.55, roughness: 0.4 }),
    trunk: std('trunk', 0x4a3a2a, { roughness: 0.95 }),
    leaf: std('leaf', 0x557a3e, { roughness: 0.94 }),
    leafDark: std('leafDark', 0x3c5a31, { roughness: 0.95 }),
    leafLight: std('leafLight', 0x6a8f4a, { roughness: 0.93 }),
    planter: std('planter', 0x8d877b, { roughness: 0.9 }),
  };
  return matCache;
}

// ---------------------------------------------------------------- geometry helpers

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
      if (!merged) throw new Error('GUM geometry merge failed: ' + name);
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

function boxGeo(w: number, h: number, d: number): THREE.BoxGeometry {
  const g = new THREE.BoxGeometry(w, h, d);
  // BoxGeometry face order: +X, -X, +Y, -Y, +Z, -Z (4 verts each).
  const uv = g.getAttribute('uv');
  const dims: [number, number][] = [[d, h], [d, h], [w, d], [w, d], [w, h], [w, h]];
  for (let f = 0; f < 6; f++) {
    for (let k = 0; k < 4; k++) {
      const i = f * 4 + k;
      if (i >= uv.count) continue;
      uv.setXY(i, uv.getX(i) * dims[f][0], uv.getY(i) * dims[f][1]);
    }
  }
  return g;
}

function addBox(b: LB, mat: Mat, w: number, h: number, d: number, x: number, y0: number, z: number): void {
  const g = boxGeo(w, h, d);
  g.translate(x, y0 + h / 2, z);
  b.add(g, mat);
}

function normalizeUV(g: THREE.BufferGeometry): void {
  g.computeBoundingBox();
  const bb = g.boundingBox!;
  const pos = g.getAttribute('position');
  const uv = g.getAttribute('uv');
  if (!uv) return;
  const w = Math.max(1e-6, bb.max.x - bb.min.x);
  const h = Math.max(1e-6, bb.max.y - bb.min.y);
  for (let i = 0; i < uv.count; i++) {
    uv.setXY(i, (pos.getX(i) - bb.min.x) / w, (pos.getY(i) - bb.min.y) / h);
  }
  uv.needsUpdate = true;
}

/** Arch path/shape: rectangle up to springY, semicircular head of radius w/2. */
function archShape(w: number, bottom: number, springY: number): THREE.Shape {
  const r = w / 2;
  const s = new THREE.Shape();
  s.moveTo(-r, bottom);
  s.lineTo(-r, springY);
  s.absarc(0, springY, r, PI, 0, true);
  s.lineTo(r, bottom);
  s.closePath();
  return s;
}

function archPath(w: number, bottom: number, springY: number): THREE.Path {
  const r = w / 2;
  const p = new THREE.Path();
  p.moveTo(-r, bottom);
  p.lineTo(-r, springY);
  p.absarc(0, springY, r, PI, 0, true);
  p.lineTo(r, bottom);
  p.closePath();
  return p;
}

function rectShape(w: number, bottom: number, h: number): THREE.Shape {
  const s = new THREE.Shape();
  s.moveTo(-w / 2, bottom);
  s.lineTo(w / 2, bottom);
  s.lineTo(w / 2, bottom + h);
  s.lineTo(-w / 2, bottom + h);
  s.closePath();
  return s;
}

function rectPath(w: number, bottom: number, h: number): THREE.Path {
  const p = new THREE.Path();
  p.moveTo(-w / 2, bottom);
  p.lineTo(w / 2, bottom);
  p.lineTo(w / 2, bottom + h);
  p.lineTo(-w / 2, bottom + h);
  p.closePath();
  return p;
}

/** Raised stone surround ring around an arch opening (outer arch minus inner). */
function archRingGeo(w: number, bottom: number, springY: number, thick: number, depth: number): THREE.ExtrudeGeometry {
  const outer = archShape(w + 2 * thick, bottom - thick, springY);
  outer.holes.push(archPath(w, bottom, springY));
  return new THREE.ExtrudeGeometry(outer, { depth, bevelEnabled: false, curveSegments: 6 });
}

function rectRingGeo(w: number, bottom: number, h: number, thick: number, depth: number): THREE.ExtrudeGeometry {
  const outer = rectShape(w + 2 * thick, bottom - thick, h + 2 * thick);
  outer.holes.push(rectPath(w, bottom, h));
  return new THREE.ExtrudeGeometry(outer, { depth, bevelEnabled: false, curveSegments: 2 });
}

interface OpeningSpec {
  kind: 'arch' | 'rect';
  w: number; bottom: number; h: number; springY?: number;
}

/** Build one facade slab with real openings (holes) extruded to SLAB_D thickness. */
function makeSlab(specs: OpeningSpec[], width: number, height: number, depth: number): THREE.ExtrudeGeometry {
  const s = new THREE.Shape();
  s.moveTo(-width / 2, 0);
  s.lineTo(width / 2, 0);
  s.lineTo(width / 2, height);
  s.lineTo(-width / 2, height);
  s.closePath();
  for (const o of specs) {
    if (o.kind === 'arch') s.holes.push(archPath(o.w, o.bottom, o.springY ?? o.bottom + o.h * 0.7));
    else s.holes.push(rectPath(o.w, o.bottom, o.h));
  }
  return new THREE.ExtrudeGeometry(s, { depth, bevelEnabled: false, curveSegments: 8 });
}

/** Filled glass geometry for one opening, with normalized 0..1 UVs. */
function glassGeo(o: OpeningSpec): THREE.BufferGeometry {
  let g: THREE.BufferGeometry;
  if (o.kind === 'arch') {
    const s = archShape(o.w, o.bottom, o.springY ?? o.bottom + o.h * 0.7);
    g = new THREE.ShapeGeometry(s, 8);
  } else {
    g = new THREE.PlaneGeometry(o.w, o.h);
    g.translate(0, o.bottom + o.h / 2, 0);
  }
  normalizeUV(g);
  return g;
}

function ringGeo(o: OpeningSpec, thick: number, depth: number): THREE.ExtrudeGeometry {
  if (o.kind === 'arch') return archRingGeo(o.w, o.bottom, o.springY ?? o.bottom + o.h * 0.7, thick, depth);
  return rectRingGeo(o.w, o.bottom, o.h, thick, depth);
}

function mullionBars(b: LB, mat: Mat, o: OpeningSpec, cx: number, z: number, barW = 0.11, barD = 0.14): void {
  const top = o.kind === 'arch' ? (o.springY ?? o.bottom + o.h * 0.7) + o.w / 2 : o.bottom + o.h;
  // vertical centre bar
  const vh = Math.max(0.2, top - o.bottom - 0.22);
  addBox(b, mat, barW, vh, barD, cx, o.bottom + 0.11, z);
  // transoms
  if (o.kind === 'arch') {
    const spring = o.springY ?? o.bottom + o.h * 0.7;
    addBox(b, mat, o.w - 0.22, barW, barD, cx, spring - barW / 2, z);
    if (spring - o.bottom > 1.4) addBox(b, mat, o.w - 0.22, barW, barD, cx, o.bottom + (spring - o.bottom) * 0.48, z);
  } else if (o.h > 1.6) {
    addBox(b, mat, o.w - 0.22, barW, barD, cx, o.bottom + o.h * 0.5, z);
  }
}

/** Remap a PlaneGeometry's 0..1 UVs onto slice `i` of a `cols` x `rows` atlas (row 0 = top). */
function sliceAtlasUV(g: THREE.BufferGeometry, i: number, cols: number, rows: number): void {
  const uv = g.getAttribute('uv');
  if (!uv) return;
  const col = i % cols, row = Math.floor(i / cols) % rows;
  for (let k = 0; k < uv.count; k++) {
    uv.setX(k, (col + uv.getX(k)) / cols);
    uv.setY(k, 1 - (row + 1) / rows + uv.getY(k) / rows);
  }
  uv.needsUpdate = true;
}

/** Remap a PlaneGeometry's 0..1 UVs onto one of `n` horizontal slices. */
function sliceColumnUV(g: THREE.BufferGeometry, i: number, n: number): void {
  const uv = g.getAttribute('uv');
  if (!uv) return;
  for (let k = 0; k < uv.count; k++) uv.setX(k, (i + uv.getX(k)) / n);
  uv.needsUpdate = true;
}

/**
 * Red awning canopy: a shallow half-cone whose apex is the crown of the arch
 * (projecting slightly toward the square) and whose rim is the spring line.
 */
function awningFanGeo(w: number, springY: number, apexY: number, zApex: number, zRim: number): THREE.BufferGeometry {
  const seg = 14;
  const r = w / 2;
  const pos: number[] = [0, apexY, zApex];
  const uv: number[] = [0.5, 0];
  for (let i = 0; i <= seg; i++) {
    const a = PI * (1 - i / seg);
    pos.push(Math.cos(a) * r, springY, zRim);
    uv.push((i / seg) * 4, 1);
  }
  const idx: number[] = [];
  for (let i = 1; i <= seg; i++) idx.push(0, i, i + 1);
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
  g.setIndex(idx);
  g.computeVertexNormals();
  return g;
}

/** Pleated valance strip with a zigzag / scalloped lower edge hanging below the awning rim. */
function awningValanceGeo(w: number, yTop: number, drop: number, z: number, tabs = 12): THREE.BufferGeometry {
  const pos: number[] = [], uv: number[] = [], idx: number[] = [];
  for (let i = 0; i <= tabs; i++) {
    const x = -w / 2 + (w * i) / tabs;
    const yb = yTop - drop * (i % 2 === 0 ? 0.5 : 1);
    pos.push(x, yTop, z, x, yb, z);
    uv.push((i / tabs) * 8, 1, (i / tabs) * 8, 0);
    if (i < tabs) {
      const v = i * 2;
      idx.push(v, v + 1, v + 2, v + 1, v + 3, v + 2);
    }
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
  g.setIndex(idx);
  g.computeVertexNormals();
  return g;
}

/** Four-sided pyramidal tent roof (base centred at origin, apex on +Y), outward winding. */
function tentGeo(w: number, d: number, h: number): THREE.BufferGeometry {
  const x = w / 2, z = d / 2;
  const pos: number[] = [
    -x, 0, z,  x, 0, z,  0, h, 0,
    x, 0, z,   x, 0, -z, 0, h, 0,
    x, 0, -z, -x, 0, -z, 0, h, 0,
    -x, 0, -z, -x, 0, z, 0, h, 0,
  ];
  const uv: number[] = [0, 0, 1, 0, 0.5, 1, 0, 0, 1, 0, 0.5, 1, 0, 0, 1, 0, 0.5, 1, 0, 0, 1, 0, 0.5, 1];
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
  g.computeVertexNormals();
  return g;
}

// ---------------------------------------------------------------- facade constants

const GROUND: OpeningSpec = { kind: 'arch', w: 6.2, bottom: 0.55, h: 8.15, springY: 5.6 }; // top 8.7
const MID: OpeningSpec = { kind: 'arch', w: 3.5, bottom: 10.25, h: 4.2, springY: 12.7 };    // top 14.45
const TOP: OpeningSpec = { kind: 'rect', w: 2.9, bottom: 16.15, h: 2.4 };                    // top 18.55

// ---------------------------------------------------------------- front facade

function buildFrontFacade(b: LB, M: MSet): void {
  const slabH = WALL_H;
  const baySpecs: OpeningSpec[] = [GROUND, MID, TOP];
  // varied glazing moods, deterministic by bay index (no two neighbours repeat the same mood)
  const midMats = [M.glassCool, M.glassSun, M.glassCool, M.glassWarm, M.glassDark, M.glassSun, M.glassCool, M.glassWarm, M.glassDark];
  const topMats = [M.glassCool, M.glassWarm, M.glassDark, M.glassSun, M.glassCool, M.glassCool, M.glassWarm];

  for (let i = 0; i < BAYS; i++) {
    const cx = -SPAN / 2 + BAY_W * (i + 0.5);
    // main stucco wall slab with three real openings
    const slab = makeSlab(baySpecs, BAY_W + 0.02, slabH, SLAB_D);
    slab.translate(cx, 0, SLAB_Z0);
    b.add(slab, M.stucco);

    // glazing planes 1.55 m behind the facade front
    const groundGlass = glassGeo(GROUND); groundGlass.translate(cx, 0, GLASS_Z);
    // tile the shop glass map (2.2 x 2.0) so the front reads as many small panes, not one sheet
    {
      const uv = groundGlass.getAttribute('uv') as THREE.BufferAttribute | undefined;
      if (uv) for (let k = 0; k < uv.count; k++) uv.setXY(k, uv.getX(k) * 2.2, uv.getY(k) * 2.0);
    }
    b.add(groundGlass, M.shop);
    const midGlass = glassGeo(MID); midGlass.translate(cx, 0, GLASS_Z);
    b.add(midGlass, midMats[i % midMats.length]);
    const topGlass = glassGeo(TOP); topGlass.translate(cx, 0, GLASS_Z);
    b.add(topGlass, topMats[i % topMats.length]);

    // white-stone surrounds (proud of the slab front by 0.3 m)
    for (const [spec, thick] of [[MID, 0.34], [TOP, 0.28]] as [OpeningSpec, number][]) {
      const ring = ringGeo(spec, thick, 0.36);
      ring.translate(cx, 0, RING_Z);
      b.add(ring, M.white);
    }
    // ground arch archivolt ring (thicker, stone)
    const gRing = ringGeo(GROUND, 0.42, 0.38);
    gRing.translate(cx, 0, RING_Z);
    b.add(gRing, M.white);
    // keystone on ground arch
    addBox(b, M.white, 0.72, 0.95, 0.55, cx, GROUND.springY! + GROUND.w / 2 - 0.18, SLAB_Z1 + 0.18);
    // imposts at spring line
    for (const sx of [-1, 1]) addBox(b, M.white, 0.55, 0.32, 0.5, cx + sx * (GROUND.w / 2 + 0.28), GROUND.springY! - 0.16, SLAB_Z1 + 0.12);

    // sills
    addBox(b, M.white, MID.w + 1.1, 0.24, 0.55, cx, MID.bottom - 0.3, SLAB_Z1 + 0.12);
    addBox(b, M.white, TOP.w + 0.9, 0.22, 0.5, cx, TOP.bottom - 0.28, SLAB_Z1 + 0.12);
    // keystones on mid windows
    addBox(b, M.white, 0.5, 0.7, 0.48, cx, MID.springY! + MID.w / 2 - 0.1, SLAB_Z1 + 0.15);

    // mullions & glazing bars inside the recess
    mullionBars(b, M.frameDark, GROUND, cx, MULLION_Z, 0.16, 0.2);
    // shopfront side jambs
    for (const sx of [-1, 1]) addBox(b, M.frameDark, 0.18, GROUND.springY! - GROUND.bottom, 0.2, cx + sx * (GROUND.w / 2 - 0.1), GROUND.bottom, MULLION_Z);
    mullionBars(b, M.white, MID, cx, MULLION_Z, 0.1, 0.13);
    mullionBars(b, M.white, TOP, cx, MULLION_Z, 0.1, 0.13);

    // --- second-tier triple lights: two white colonnettes split the arch into three lights
    for (const sx of [-1, 1]) {
      const colX = cx + sx * 0.64;
      const cg = new THREE.CylinderGeometry(0.078, 0.1, MID.springY! - MID.bottom, 6, 1);
      cg.translate(colX, (MID.springY! + MID.bottom) / 2, 16.5);
      b.add(cg, M.white);
      addBox(b, M.white, 0.34, 0.16, 0.3, colX, MID.springY! - 0.2, 16.5);
      addBox(b, M.white, 0.3, 0.12, 0.26, colX, MID.bottom, 16.5);
    }

    // --- carved hood band following the arch head (the keystone interrupts it)
    {
      const hood = new THREE.RingGeometry(2.06, 2.4, 12, 1, 0.62, PI - 1.24);
      hood.translate(cx, MID.springY!, 17.94);
      b.add(hood, M.white);
      const boss = new THREE.SphereGeometry(0.17, 6, 4);
      boss.translate(cx, 15.02, 18.0);
      b.add(boss, M.gold);
    }

    // --- rusticated ground storey: projecting ashlar courses on both piers of the bay
    for (const sgn of [-1, 1]) {
      for (let r = 0; r < 8; r++) {
        const bw = r % 2 === 0 ? 1.1 : 0.95;
        const bh = 0.78;
        const y0 = 0.98 + r * 0.93;
        addBox(b, M.rustic, bw, bh, r % 2 === 0 ? 0.2 : 0.13,
          cx + sgn * (4.73 - bw / 2), y0, SLAB_Z1 + (r % 2 === 0 ? 0.1 : 0.065));
      }
    }

    // --- shopfront: stone stall riser, three lit vitrines, name plaque, pendant lamp, awning
    addBox(b, M.frameDark, GROUND.w - 0.3, 0.46, 0.3, cx, 0.56, 16.28);
    addBox(b, M.white, GROUND.w - 0.12, 0.12, 0.42, cx, 1.0, 16.3);
    for (let k = 0; k < 3; k++) {
      const dxv = (k - 1) * 1.83;
      const back = new THREE.PlaneGeometry(1.66, 1.66);
      back.translate(cx + dxv, 2.26, 16.1);
      b.add(back, M.frameDark);
      const vg = new THREE.PlaneGeometry(1.46, 1.46);
      sliceColumnUV(vg, (i + k) % 4, 4);
      vg.translate(cx + dxv, 2.26, 16.15);
      b.add(vg, M.vitrine);
    }
    const sgnPlane = new THREE.PlaneGeometry(4.7, 0.5);
    sliceAtlasUV(sgnPlane, i, 8, 3);
    sgnPlane.translate(cx, 4.93, 16.58);
    b.add(sgnPlane, M.signs);
    addBox(b, M.iron, 0.045, 0.24, 0.045, cx, 4.42, 16.6);
    const pendant = new THREE.SphereGeometry(0.2, 6, 4);
    pendant.translate(cx, 4.3, 16.6);
    b.add(pendant, M.globe);

    // red awning canopy + pleated valance (inside the arcade, behind the stone archivolt)
    const awW = GROUND.w - 0.14;
    b.add(awningFanGeo(awW, GROUND.springY!, GROUND.springY! + awW / 2, 16.78, 17.02).translate(cx, 0, 0), M.awning);
    b.add(awningValanceGeo(awW, GROUND.springY! - 0.02, 0.36, 17.02).translate(cx, 0, 0), M.awning);

    // soot / rain streaks under the cornice on the wall either side of the top window
    for (const sgn of [-1, 1]) {
      const gr = new THREE.PlaneGeometry(0.95, 3.1);
      gr.translate(cx + sgn * 3.3, 17.2, 17.63);
      b.add(gr, M.grime);
    }
  }

  // corner wall sections x=±(114..118)
  for (const sx of [-1, 1]) {
    const cxx = sx * 116;
    const g = boxGeo(4.05, WALL_H, SLAB_D);
    g.translate(cxx, WALL_H / 2, SLAB_Z0 + SLAB_D / 2);
    b.add(g, M.stucco);
  }

  // pilasters between bays and at the corners
  for (let j = 0; j <= BAYS; j++) {
    const x = -SPAN / 2 + BAY_W * j;
    const px = Math.max(-117.8, Math.min(117.8, x));
    addBox(b, M.white, 0.9, 18.3, 0.5, px, 0.75, SLAB_Z1 + 0.05);
    addBox(b, M.white, 1.12, 0.42, 0.62, px, 18.72, SLAB_Z1 + 0.1);
    addBox(b, M.white, 1.16, 0.78, 0.66, px, 0.0, SLAB_Z1 + 0.13);
  }
  // corner quoin strips at the outer ends
  for (const sx of [-1, 1]) {
    addBox(b, M.white, 0.8, 18.4, 0.55, sx * 117.7, 0.75, SLAB_Z1 + 0.05);
  }

  // string courses (continuous stone bands)
  for (const [y, h] of [[9.18, 0.34], [15.32, 0.32], [18.82, 0.34]] as [number, number][]) {
    addBox(b, M.white, 236.4, h, 0.42, 0, y, SLAB_Z1 + 0.02);
  }

  // dentil course under the cornice
  for (let x = -116.5; x <= 116.5; x += 1.05) {
    addBox(b, M.white, 0.46, 0.34, 0.36, x, 18.95, SLAB_Z1 + 0.15);
  }

  // main entablature / cornice, projecting
  addBox(b, M.white, 237.6, 0.34, 0.7, 0, 19.2, SLAB_Z1 - 0.05);
  addBox(b, M.white, 238.6, 0.5, 1.5, 0, 19.54, SLAB_Z1 - 0.55);
  addBox(b, M.white, 239.4, 0.26, 2.3, 0, 20.04, SLAB_Z1 - 0.9);

  // parapet wall with pedestals
  addBox(b, M.white, 238.4, 0.82, 0.42, 0, 20.3, SLAB_Z1 - 0.35);
  addBox(b, M.stucco, 238.4, 0.28, 0.55, 0, 21.12, SLAB_Z1 - 0.35);
  for (let j = 0; j <= BAYS; j += 2) {
    const x = -SPAN / 2 + BAY_W * j;
    addBox(b, M.white, 1.0, 1.35, 0.7, x, 20.3, SLAB_Z1 - 0.35);
    addBox(b, M.white, 1.2, 0.22, 0.86, x, 21.65, SLAB_Z1 - 0.35);
  }

  // plinth
  addBox(b, M.granite, 237.0, 0.72, 0.85, 0, 0, SLAB_Z1 - 0.2);
  addBox(b, M.white, 237.4, 0.16, 0.95, 0, 0.72, SLAB_Z1 - 0.18);

  // central attic, pediment, gold sign, obelisks
  const AX0 = -15.2, AW = 30.4;
  addBox(b, M.stucco, AW, 3.5, 2.3, 0, 20.3, 17.85);
  addBox(b, M.white, AW + 0.7, 0.34, 2.6, 0, 23.8, 17.8);
  for (const px of [-AW / 2 + 0.5, -5.4, 5.4, AW / 2 - 0.5]) {
    addBox(b, M.white, 1.15, 3.2, 0.45, px, 20.35, 19.05);
  }
  // sign plaque
  const sg = new THREE.PlaneGeometry(11.4, 2.85);
  sg.translate(0, 22.0, 19.03);
  b.add(sg, M.sign);
  // gold frame around plaque
  addBox(b, M.gold, 12.2, 0.14, 0.18, 0, 23.5, 19.08);
  addBox(b, M.gold, 12.2, 0.14, 0.18, 0, 20.46, 19.08);
  for (const sx of [-1, 1]) addBox(b, M.gold, 0.16, 3.1, 0.18, sx * 6.08, 20.46, 19.08);
  // gold wreath roundels flanking the plaque on the attic wall
  for (const sx of [-1, 1]) {
    const ring = new THREE.TorusGeometry(0.68, 0.13, 4, 10);
    ring.translate(sx * 9.6, 22.05, 19.09); b.add(ring, M.gold);
    const boss = new THREE.SphereGeometry(0.3, 8, 5);
    boss.translate(sx * 9.6, 22.05, 19.1); b.add(boss, M.gold);
  }

  // triangular pediment
  const ped = new THREE.Shape();
  ped.moveTo(-15.6, 0); ped.lineTo(15.6, 0); ped.lineTo(0, 4.15); ped.closePath();
  const pedG = new THREE.ExtrudeGeometry(ped, { depth: 1.7, bevelEnabled: false, curveSegments: 2 });
  pedG.translate(0, 24.14, 17.5);
  b.add(pedG, M.white);
  // pediment raking cornice
  for (const sx of [-1, 1]) {
    const len = Math.hypot(15.6, 4.15);
    const g = boxGeo(len + 0.4, 0.3, 2.0);
    g.translate(0, 0, 0);
    g.rotateZ(-Math.atan2(4.15, 15.6) * sx);
    g.translate(sx * 7.8, 26.14, 18.4);
    b.add(g, M.white);
  }
  // coat-of-arms roundel in the pediment tympanum
  {
    const medRing = new THREE.TorusGeometry(0.72, 0.14, 4, 12);
    medRing.translate(0, 25.55, 19.26); b.add(medRing, M.gold);
    const medDisc = new THREE.CircleGeometry(0.62, 16);
    medDisc.translate(0, 25.55, 19.25); b.add(medDisc, M.white);
    const medBoss = new THREE.SphereGeometry(0.24, 8, 5);
    medBoss.translate(0, 25.55, 19.38); b.add(medBoss, M.gold);
  }
  // gold finial
  addBox(b, M.white, 1.3, 0.6, 1.3, 0, 28.25, 18.3);
  const fin = new THREE.SphereGeometry(0.52, 12, 8);
  fin.translate(0, 29.2, 18.3); b.add(fin, M.gold);
  const fin2 = new THREE.CylinderGeometry(0.1, 0.16, 1.0, 8);
  fin2.translate(0, 28.8, 18.3); b.add(fin2, M.gold);

  // flanking obelisks on the cornice
  for (const sx of [-1, 1]) {
    const x = sx * 17.8;
    addBox(b, M.white, 1.25, 0.95, 1.25, x, 20.3, 17.9);
    addBox(b, M.white, 0.9, 2.9, 0.9, x, 21.25, 17.9);
    const top = new THREE.ConeGeometry(0.62, 1.5, 6);
    top.translate(x, 24.9, 17.9); b.add(top, M.white);
    const orb = new THREE.SphereGeometry(0.5, 10, 7);
    orb.translate(x, 26.1, 17.9); b.add(orb, M.gold);
  }

  // entrance steps
  addBox(b, M.granite, 30, 0.18, 1.5, 0, 0, SLAB_Z1 + 0.55);
  addBox(b, M.granite, 27, 0.13, 1.4, 0, 0, SLAB_Z1 + 1.55);
  addBox(b, M.white, 31, 0.12, 0.4, 0, 0.18, SLAB_Z1 + 1.0);
  // continuous low granite steps along the whole arcade base
  addBox(b, M.granite, 233.0, 0.15, 0.9, 0, 0, SLAB_Z1 + 0.6);
  addBox(b, M.granite, 229.0, 0.1, 0.7, 0, 0, SLAB_Z1 + 1.25);
}

// ---------------------------------------------------------------- barrel vaults

function buildVaults(b: LB, M: MSet): void {
  // roof deck
  addBox(b, M.roof, 234, 0.32, 32.6, 0, 19.22, -1.7);
  const vaultZ = [-11.4, -1.4, 8.6];
  const R = 5.2, LEN = 200, BASE_Y = 20.5;
  for (const zv of vaultZ) {
    // glazed barrel vault (raised so the glass crest + ribs read over the parapet)
    const g = new THREE.CylinderGeometry(R, R, LEN, 20, 1, true, 0, PI);
    g.rotateZ(PI / 2);
    g.translate(0, BASE_Y, zv);
    b.add(g, M.glassRoof);
    // longitudinal edge beams + ridge beam
    for (const dz of [-R, R]) addBox(b, M.white, LEN + 1.0, 0.42, 0.45, 0, BASE_Y - 0.2, zv + dz);
    addBox(b, M.white, LEN + 0.6, 0.24, 0.28, 0, BASE_Y + R - 0.05, zv);
    // ribs (denser, slightly heavier so the white arcs stand out against the glass)
    for (let x = -96; x <= 96; x += 6.4) {
      const rib = new THREE.TorusGeometry(R + 0.07, 0.15, 4, 12, PI);
      rib.rotateY(PI / 2);
      rib.translate(x, BASE_Y, zv);
      b.add(rib, M.white);
    }
    // row of round glass oculi on the front slope (as in the real GUM glazed vaults)
    for (let k = 2; k < BAYS; k += 2) {
      const ox = -SPAN / 2 + BAY_W * (k + 0.5);
      const th = 0.86;
      const oy = BASE_Y + R * Math.sin(th);
      const oz = zv + R * Math.cos(th);
      // tilt the disc toward the square (not just tangent to the vault) so it reads from eye level
      const tilt = 0.56;
      const ny = Math.sin(tilt), nz = Math.cos(tilt);
      const disc = new THREE.CircleGeometry(0.68, 12);
      disc.rotateX(-tilt);
      disc.translate(ox, oy + ny * 0.3, oz + nz * 0.3);
      b.add(disc, M.glassSun);
      const oring = new THREE.TorusGeometry(0.78, 0.11, 4, 10);
      oring.rotateX(-tilt);
      oring.translate(ox, oy + ny * 0.32, oz + nz * 0.32);
      b.add(oring, M.white);
    }
    // end half-disc glazing + arch frame
    for (const sx of [-1, 1]) {
      const cap = new THREE.CircleGeometry(R - 0.08, 18, 0, PI);
      cap.rotateY(sx * PI / 2);
      cap.translate(sx * (LEN / 2 + 0.05), BASE_Y, zv);
      b.add(cap, M.glassRoof);
      const rim = new THREE.TorusGeometry(R + 0.05, 0.2, 5, 16, PI);
      rim.rotateY(PI / 2);
      rim.translate(sx * (LEN / 2 + 0.06), BASE_Y, zv);
      b.add(rim, M.white);
    }
    // lantern cupolas along the ridge
    for (let x = -70; x <= 70; x += 35) {
      const base = new THREE.CylinderGeometry(1.15, 1.3, 1.15, 8);
      base.translate(x, BASE_Y + R + 0.1, zv); b.add(base, M.white);
      const globe = new THREE.CylinderGeometry(1.05, 1.05, 0.85, 8);
      globe.translate(x, BASE_Y + R + 1.05, zv); b.add(globe, M.glassCool);
      const cap = new THREE.SphereGeometry(1.12, 10, 5, 0, TAU, 0, PI / 2);
      cap.translate(x, BASE_Y + R + 1.45, zv); b.add(cap, M.white);
      const fin = new THREE.CylinderGeometry(0.09, 0.14, 0.9, 6);
      fin.translate(x, BASE_Y + R + 2.9, zv); b.add(fin, M.gold);
      const orb = new THREE.SphereGeometry(0.18, 8, 6);
      orb.translate(x, BASE_Y + R + 3.35, zv); b.add(orb, M.gold);
    }
  }
  // end gables between the vaults and the pediment zone
  for (const sx of [-1, 1]) {
    addBox(b, M.stucco, 6.2, 4.8, 33.2, sx * 114.6, 19.2, -1.7);
    addBox(b, M.white, 6.6, 0.35, 34.0, sx * 114.6, 24.0, -1.7);
  }
}

// ---------------------------------------------------------------- risalit attics + tent roofs

/** Projecting roof-level risalit pavilion with three arched attic lights and a dark-green tent roof. */
function buildRisalitAttic(b: LB, M: MSet, rx: number): void {
  const W = 20.72, D = 2.5, ZC = 18.05, Y0 = 20.3, H = 3.9;
  addBox(b, M.stucco, W, H, D, rx, Y0, ZC);
  addBox(b, M.white, W + 0.7, 0.34, D + 0.5, rx, Y0 - 0.08, ZC + 0.1);
  for (const dx of [-W / 2 + 0.5, -W / 6, W / 6, W / 2 - 0.5]) {
    addBox(b, M.white, 0.95, H - 0.3, 0.4, rx + dx, Y0 + 0.26, ZC + D / 2 + 0.1);
  }
  // three arched attic windows: central one lit warm, outer two sky-cool
  const ww = 2.5, wb = Y0 + 0.95, ws = wb + 1.2; // top = 24.0
  for (const dx of [-6.9, 0, 6.9]) {
    const wg = new THREE.ShapeGeometry(archShape(ww, wb, ws), 8);
    normalizeUV(wg);
    wg.translate(rx + dx, 0, ZC + D / 2 + 0.02);
    b.add(wg, dx === 0 ? M.glassWarm : M.glassSun);
    const rim = archRingGeo(ww, wb, ws, 0.2, 0.16);
    rim.translate(rx + dx, 0, ZC + D / 2 - 0.02);
    b.add(rim, M.white);
    addBox(b, M.white, 0.1, ws - wb, 0.14, rx + dx, wb, ZC + D / 2 + 0.1);
  }
  // cornice blocks
  addBox(b, M.white, W + 0.8, 0.3, D + 0.4, rx, 24.2, ZC + 0.05);
  addBox(b, M.white, W + 1.4, 0.22, D + 0.9, rx, 24.5, ZC + 0.05);
  // steep dark-green tent roof rising above the glass vaults
  b.add(tentGeo(W + 1.4, 5.0, 5.2).translate(rx, 24.72, ZC + 0.05), M.tent);
  // gold finial + orb
  addBox(b, M.gold, 0.16, 0.9, 0.16, rx, 29.62, ZC + 0.05);
  const orb = new THREE.SphereGeometry(0.3, 8, 6);
  orb.translate(rx, 30.42, ZC + 0.05); b.add(orb, M.gold);
  // white corner ribs of the tent (front hips) to catch the light
  for (const sx of [-1, 1]) {
    const len = Math.hypot((W + 1.4) / 2, 5.2);
    const rib = boxGeo(0.12, len, 0.12);
    rib.rotateZ(sx * Math.atan2((W + 1.4) / 2, 5.2));
    rib.translate(rx + sx * (W + 1.4) / 4, 27.32, ZC + 0.05 + 1.25);
    b.add(rib, M.white);
  }
}

// ---------------------------------------------------------------- end pavilions

function buildEndPavilion(b: LB, M: MSet, side: 1 | -1): void {
  // local coords: x across end (-18..18), y up, z outward (0..).
  const endAdd = (g: THREE.BufferGeometry, mat: Mat) => {
    g.rotateY(side * PI / 2);
    g.translate(side * 118.0, 0, 0);
    b.add(g, mat);
  };
  const lbox = (w: number, h: number, d: number, x: number, y0: number, z: number, mat: Mat) => {
    const g = boxGeo(w, h, d);
    g.translate(x, y0 + h / 2, z);
    endAdd(g, mat);
  };

  const W = 36; // building depth
  const specs: OpeningSpec[] = [];
  const centers = [-12, 0, 12];
  const gSpec: OpeningSpec = { kind: 'arch', w: 5.0, bottom: 0.55, h: 7.1, springY: 5.0 }; // top 7.5
  const mSpec: OpeningSpec = { kind: 'arch', w: 3.0, bottom: 10.3, h: 3.7, springY: 12.15 }; // top 13.65
  const tSpec: OpeningSpec = { kind: 'rect', w: 2.6, bottom: 16.15, h: 2.25 };
  for (let i = 0; i < 3; i++) specs.push(gSpec, mSpec, tSpec);
  const slab = makeSlab(specs, W, WALL_H, 1.2);
  endAdd(slab, M.stucco);

  for (let i = 0; i < 3; i++) {
    const cx = centers[i];
    for (const [spec, mat, isShop] of [
      [gSpec, M.shop, true],
      [mSpec, M.glassCool, false],
      [tSpec, i === 1 ? M.glassWarm : M.glassCool, false],
    ] as [OpeningSpec, Mat, boolean][]) {
      const gl = glassGeo(spec); gl.translate(cx, 0, 0.32); endAdd(gl, mat);
      if (!isShop) {
        const ring = ringGeo(spec, 0.32, 0.34); ring.translate(cx, 0, 1.0); endAdd(ring, M.white);
      }
    }
    // mullions (local coords)
    const mull = (o: OpeningSpec, mat: Mat, z: number) => {
      const top = o.kind === 'arch' ? (o.springY ?? 0) + o.w / 2 : o.bottom + o.h;
      const g1 = boxGeo(0.1, Math.max(0.2, top - o.bottom - 0.2), 0.12);
      g1.translate(cx, (o.bottom + top) / 2, z); endAdd(g1, mat);
      const gw = o.w - 0.25;
      const g2 = boxGeo(gw, 0.1, 0.12);
      g2.translate(cx, o.kind === 'arch' ? (o.springY ?? 0) : o.bottom + o.h * 0.5, z); endAdd(g2, mat);
      if (o.kind === 'arch' && (o.springY ?? 0) - o.bottom > 1.2) {
        const g3 = boxGeo(gw, 0.1, 0.12);
        g3.translate(cx, o.bottom + ((o.springY ?? 0) - o.bottom) * 0.48, z); endAdd(g3, mat);
      }
    };
    mull(gSpec, M.frameDark, 0.72);
    mull(mSpec, M.white, 0.72);
    mull(tSpec, M.white, 0.72);
    // sills + keystone
    lbox(mSpec.w + 0.9, 0.22, 0.5, cx, mSpec.bottom - 0.28, 1.05, M.white);
    lbox(tSpec.w + 0.8, 0.2, 0.46, cx, tSpec.bottom - 0.25, 1.02, M.white);
    lbox(0.65, 0.85, 0.42, cx, gSpec.springY! + gSpec.w / 2 - 0.2, 1.18, M.white);
  }

  // pilasters at bay boundaries and ends
  for (const px of [-18, -6, 6, 18]) {
    lbox(0.95, 18.4, 0.5, px, 0.75, 1.02, M.white);
    lbox(1.14, 0.42, 0.62, px, 18.7, 1.05, M.white);
    lbox(1.16, 0.78, 0.66, px, 0.0, 1.08, M.white);
  }
  // string courses
  for (const [y, h] of [[9.18, 0.34], [15.32, 0.32], [18.82, 0.34]] as [number, number][]) {
    lbox(W + 0.4, h, 0.42, 0, y, 1.02, M.white);
  }
  // dentils
  for (let x = -17; x <= 17; x += 1.05) lbox(0.46, 0.34, 0.36, x, 18.95, 1.15, M.white);
  // cornice
  lbox(W + 1.6, 0.34, 0.7, 0, 19.2, 0.95, M.white);
  lbox(W + 2.6, 0.5, 1.5, 0, 19.54, 0.85, M.white);
  lbox(W + 3.4, 0.26, 2.3, 0, 20.04, 0.8, M.white);
  // parapet
  lbox(W + 2.4, 0.82, 0.42, 0, 20.3, 0.55, M.white);
  lbox(W + 2.4, 0.28, 0.55, 0, 21.12, 0.55, M.stucco);
  // gable
  const gable = new THREE.Shape();
  gable.moveTo(-W / 2 - 1.0, 0); gable.lineTo(W / 2 + 1.0, 0); gable.lineTo(0, 5.0); gable.closePath();
  const gg = new THREE.ExtrudeGeometry(gable, { depth: 1.4, bevelEnabled: false, curveSegments: 2 });
  gg.translate(0, 21.4, 0.15);
  endAdd(gg, M.white);
  // gold finial at the gable apex
  const orb = new THREE.SphereGeometry(0.42, 10, 7);
  orb.translate(0, 26.95, 0.85); endAdd(orb, M.gold);
  const spike = new THREE.CylinderGeometry(0.07, 0.11, 1.0, 6);
  spike.translate(0, 26.55, 0.85); endAdd(spike, M.gold);
  // plinth
  lbox(W + 1.0, 0.72, 0.95, 0, 0, 0.7, M.granite);
  lbox(W + 1.4, 0.16, 1.05, 0, 0.72, 0.72, M.white);

  // low wing wall connecting the end pavilion to the bay facade
  const wing = boxGeo(4.1, WALL_H, SLAB_D);
  wing.translate(side * 116, WALL_H / 2, SLAB_Z0 + SLAB_D / 2);
  b.add(wing, M.stucco);
}

// ---------------------------------------------------------------- back facade

function buildBackFacade(b: LB, M: MSet): void {
  // simple ordered window grid on the east (back) side; visible from the city/aerial
  for (let i = 0; i < BAYS; i++) {
    const cx = -SPAN / 2 + BAY_W * (i + 0.5);
    for (const [y, w, h] of [[10.7, 3.1, 4.3], [15.4, 3.1, 3.4]] as [number, number, number][]) {
      const gl = new THREE.PlaneGeometry(w, h);
      gl.rotateY(PI);
      gl.translate(cx, y, BACK_Z - 0.12);
      b.add(gl, (i % 3 === 0) ? M.glassWarm : M.glassCool);
      // white stone frame (four bars)
      addBox(b, M.white, w + 0.5, 0.26, 0.36, cx, y + h / 2, BACK_Z - 0.2);
      addBox(b, M.white, w + 0.5, 0.3, 0.44, cx, y - h / 2 - 0.22, BACK_Z - 0.22);
      for (const sx of [-1, 1]) addBox(b, M.white, 0.26, h + 0.2, 0.34, cx + sx * (w / 2 + 0.2), y - h / 2, BACK_Z - 0.2);
      // centre bar
      addBox(b, M.white, 0.1, h - 0.1, 0.2, cx, y - h / 2 + 0.05, BACK_Z - 0.28);
    }
  }
  // rear wall body (stucco) behind the windows; the core box already covers this, so add
  // a shallow banding course to break up the large rear elevation
  for (const y of [9.15, 14.9, 18.85]) addBox(b, M.white, 236.2, 0.3, 0.34, 0, y, BACK_Z - 0.05);
}

// ---------------------------------------------------------------- street furniture in front

function buildFrontDetails(b: LB, M: MSet): void {
  const rng = mulberry32(0x6017);
  // slender double-globe lamps along the facade
  for (let i = 0; i < 10; i++) {
    const x = -108 + i * 24;
    const z = 22.9;
    addBox(b, M.iron, 0.55, 0.5, 0.55, x, 0, z);
    const pole = new THREE.CylinderGeometry(0.1, 0.16, 4.5, 8);
    pole.translate(x, 2.75, z); b.add(pole, M.iron);
    addBox(b, M.iron, 1.7, 0.09, 0.09, x, 4.92, z);
    for (const sx of [-1, 1]) {
      addBox(b, M.iron, 0.08, 0.34, 0.08, x + sx * 0.82, 4.55, z);
      const globe = new THREE.SphereGeometry(0.24, 10, 7);
      globe.translate(x + sx * 0.82, 4.32, z); b.add(globe, M.globe);
      const cap = new THREE.ConeGeometry(0.3, 0.2, 8);
      cap.translate(x + sx * 0.82, 4.64, z); b.add(cap, M.iron);
    }
    // crimson «ГУМ» banner on a bracket
    const bx = x + 0.74;
    addBox(b, M.iron, 1.2, 0.07, 0.07, bx - 0.52, 4.14, z);
    const bn = new THREE.PlaneGeometry(0.72, 1.86);
    bn.translate(bx, 3.16, z + 0.03);
    b.add(bn, M.banner);
    addBox(b, M.gold, 0.8, 0.05, 0.08, bx, 4.12, z + 0.03);
    addBox(b, M.gold, 0.8, 0.05, 0.08, bx, 2.2, z + 0.03);
    // hanging flower basket on the other side of the pole
    const hx = x - 0.68;
    addBox(b, M.iron, 0.05, 0.56, 0.05, hx, 3.56, z);
    const bowl = new THREE.CylinderGeometry(0.36, 0.14, 0.34, 8);
    bowl.translate(hx, 3.5, z); b.add(bowl, M.planter);
    const green = new THREE.IcosahedronGeometry(0.4, 0);
    green.scale(1.15, 0.8, 1.15);
    green.translate(hx, 3.76, z); b.add(green, M.leaf);
    for (let f = 0; f < 3; f++) {
      const fl = new THREE.IcosahedronGeometry(0.2 + 0.04 * f, 0);
      fl.translate(hx + (f - 1) * 0.25, 3.85 + (f % 2) * 0.1, z + (f === 1 ? 0.2 : -0.02));
      b.add(fl, M.blossom);
    }
  }
  // planter linden trees: irregular multi-cluster crowns (no smooth spheres)
  const treeX = [-90, -54, -18, 18, 54, 90];
  for (let k = 0; k < treeX.length; k++) {
    const x = treeX[k], z = 23.9;
    const tr = mulberry32(0x7000 + k * 131);
    addBox(b, M.planter, 2.3, 0.62, 2.3, x, 0, z);
    addBox(b, M.white, 2.45, 0.14, 2.45, x, 0.62, z);
    // dark soil + rim
    addBox(b, M.trunk, 1.95, 0.08, 1.95, x, 0.72, z);
    const h = 2.15 + tr() * 0.35;
    const trunk = new THREE.CylinderGeometry(0.1, 0.17, h, 7);
    trunk.translate(x, 0.74 + h / 2, z); b.add(trunk, M.trunk);
    // a few branches fanning into the crown
    for (let br = 0; br < 3; br++) {
      const a = (br / 3) * TAU + tr() * 0.8;
      const bl = 0.9 + tr() * 0.5;
      const bg = new THREE.CylinderGeometry(0.045, 0.075, bl, 5);
      bg.rotateZ(0.55 + tr() * 0.25);
      bg.rotateY(a);
      bg.translate(x + Math.sin(a) * 0.3, 0.74 + h + bl * 0.25, z + Math.cos(a) * 0.3);
      b.add(bg, M.trunk);
    }
    // crown: 10 overlapping flattened icosahedra on a slight ellipsoid, seeded per tree
    const cy = 0.74 + h + 0.85;
    const mats = [M.leaf, M.leafDark, M.leafLight, M.leaf, M.leafDark];
    for (let c = 0; c < 9; c++) {
      const a = c * 2.399963 + tr() * 0.5; // golden-angle spiral around the crown
      const tier = c / 8;
      const rr = (0.25 + tier * 1.05) * (0.75 + tr() * 0.35);
      const dy = (0.25 - tier) * 1.55 + (tr() - 0.5) * 0.45;
      const r = 0.55 + tr() * 0.42;
      const g = new THREE.IcosahedronGeometry(r, 2);
      g.scale(1.08 + tr() * 0.18, 0.78 + tr() * 0.2, 0.95 + tr() * 0.2);
      g.rotateY(tr() * TAU);
      g.translate(x + Math.cos(a) * rr, cy + dy, z + Math.sin(a) * rr);
      b.add(g, mats[(c + k) % mats.length]);
    }
    // a darker underside clump to ground the crown
    const under = new THREE.IcosahedronGeometry(0.72, 2);
    under.scale(1.25, 0.6, 1.15);
    under.translate(x + (tr() - 0.5) * 0.5, cy - 0.9, z + (tr() - 0.5) * 0.5);
    b.add(under, M.leafDark);
  }
}

// ---------------------------------------------------------------- public API

/**
 * Build the detailed GUM landmark.
 * Contract compatible with `createLandmark('gum', opts)`.
 */
export function createRedSquareGum(opts: GumOptions = {}): THREE.Group {
  const seed = opts.seed === undefined ? 3 : (Number(opts.seed) >>> 0);
  const M = getMaterials();
  const b = new LayerBuilder();

  // main stucco body: 236 x 33.6 m, back at -18, front at 15.6 (behind the arcade slab)
  const body = boxGeo(2 * HALF_L, WALL_H, BODY_FRONT - BACK_Z);
  body.translate(0, WALL_H / 2, (BODY_FRONT + BACK_Z) / 2);
  b.add(body, M.stucco);

  buildFrontFacade(b, M);
  buildEndPavilion(b, M, 1);
  buildEndPavilion(b, M, -1);
  buildBackFacade(b, M);
  buildVaults(b, M);
  const risalitX = -SPAN / 2 + BAY_W * 17;
  buildRisalitAttic(b, M, risalitX);
  buildRisalitAttic(b, M, -risalitX);
  buildFrontDetails(b, M);

  const group = b.finish('gum');
  group.userData.kind = 'gum';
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
