import * as THREE from 'three';

/** Style codes are shared with the tile schema. */
export const STYLE_NAMES = ['historic', 'stalin', 'soviet', 'modern', 'industrial', 'civic', 'church', 'glass'] as const;

export const STYLE_PALETTES: string[][] = [
  ['#d7b88a', '#d9c4a0', '#c89b7e', '#b98f6d', '#e0d1b8', '#c7a59b', '#b5bbb4', '#d6a879', '#e4c497', '#b89474'],
  ['#c9b89c', '#b7a68c', '#d2c4a9', '#a99c86', '#c5b397', '#ddd0bb'],
  ['#b2b1ab', '#a5aaa9', '#c0b8a7', '#9fa2a0', '#bcb3a4', '#aeb6b5', '#c7c2b4'],
  ['#b3bfc8', '#a4b5c2', '#c5cccb', '#97adba', '#cfcfc8', '#a8a6a0', '#b7c6cb'],
  ['#9b6554', '#8d6f5a', '#a17f63', '#7f776d', '#987d6a', '#8b8277'],
  ['#d0c3a7', '#c6b490', '#bbc1bc', '#dacfbb', '#bda888', '#d8d0be'],
  ['#f1e9d5', '#ece1c9', '#f2e9d8', '#decfb4'],
  ['#6f97b0', '#7ea6bd', '#5d8ba9', '#88abbe', '#6e9bb3', '#90adba'],
];

const TINT_CACHE: [number, number, number][][] = STYLE_PALETTES.map(p => p.map(hex => { const c = new THREE.Color(hex); return [c.r, c.g, c.b]; }));

export function hash32(a: number, b: number, c: number): number {
  let h = (a * 374761393 + b * 668265263 + c * 2147483647) | 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return (h ^ (h >>> 16)) >>> 0;
}

/** Deterministic linear-RGB tint for a building. */
export function pickBuildingTint(style: number, tx: number, tz: number, index: number): [number, number, number] {
  const pal = TINT_CACHE[Math.max(0, Math.min(TINT_CACHE.length - 1, style | 0))];
  return pal[hash32(tx, tz, index) % pal.length];
}

function canvas2d(size = 512): CanvasRenderingContext2D {
  const c = document.createElement('canvas'); c.width = size; c.height = size;
  const ctx = c.getContext('2d');
  if (!ctx) throw new Error('2D canvas unavailable');
  return ctx;
}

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

type Ctx = CanvasRenderingContext2D;

interface FacadeTextures { color: THREE.CanvasTexture; bump: THREE.CanvasTexture }

/**
 * Build a 512px 4x4-bay facade atlas (12 m x 12 m per repeat) plus a matching
 * grayscale relief map. The colour map stays near-white so the per-building
 * vertex tint from STYLE_PALETTES supplies the actual wall colour; the bump
 * map gives windows real recesses, frames, sills, brick mortar and cornices
 * that catch the low sun instead of flat painted rectangles.
 */
function facadeTexture(style: number): FacadeTextures {
  const S = 512, CELL = 128;
  const c = document.createElement('canvas'); c.width = S; c.height = S;
  const b = document.createElement('canvas'); b.width = S; b.height = S;
  const ctx = c.getContext('2d')!, bt = b.getContext('2d')!;
  if (!ctx || !bt) throw new Error('2D canvas unavailable');
  const rnd = mulberry32((0x9e3779b9 ^ Math.imul(style + 1, 2654435761)) >>> 0);

  // --- plaster / concrete grain on both maps ---
  const cimg = ctx.createImageData(S, S), bimg = bt.createImageData(S, S);
  for (let i = 0; i < S * S; i++) {
    const n = (rnd() - 0.5) * 16;
    const warm = (rnd() - 0.5) * 5;
    cimg.data[i * 4] = 240 + n + warm;
    cimg.data[i * 4 + 1] = 238 + n;
    cimg.data[i * 4 + 2] = 232 + n - warm;
    cimg.data[i * 4 + 3] = 255;
    const bn = 118 + (rnd() - 0.5) * 26;
    bimg.data[i * 4] = bn; bimg.data[i * 4 + 1] = bn; bimg.data[i * 4 + 2] = bn; bimg.data[i * 4 + 3] = 255;
  }
  ctx.putImageData(cimg, 0, 0); bt.putImageData(bimg, 0, 0);

  const path = (cx: Ctx, x: number, y: number, w: number, h: number, arch: boolean) => {
    cx.beginPath();
    if (arch) {
      cx.moveTo(x, y + h); cx.lineTo(x, y + w / 2);
      cx.arc(x + w / 2, y + w / 2, w / 2, Math.PI, 0);
      cx.lineTo(x + w, y + h); cx.closePath();
    } else cx.rect(x, y, w, h);
  };

  interface WinOpts { arch?: boolean; glassTop?: string; glassMid?: string; glassBot?: string; frame?: string; trim?: string; sill?: boolean; curtain?: boolean; blinds?: boolean }

  function windowAt(x: number, y: number, w: number, h: number, o: WinOpts = {}) {
    const arch = !!o.arch;
    const trim = o.trim ?? '#f7f2e6';
    const frame = o.frame ?? '#ece7da';
    // recess shadow (colour) behind the surround
    ctx.save();
    ctx.fillStyle = 'rgba(28,26,22,0.34)';
    if (arch) { path(ctx, x - 6, y - 6, w + 12, h + 12, true); ctx.fill(); }
    else ctx.fillRect(x - 6, y - 6, w + 12, h + 12);
    // raised stone surround
    ctx.strokeStyle = trim; ctx.lineWidth = 6; path(ctx, x, y, w, h, arch); ctx.stroke();
    ctx.restore();
    // glass gradient: sky reflection at the top, dark room at the bottom
    const g = ctx.createLinearGradient(0, y, 0, y + h);
    g.addColorStop(0, o.glassTop ?? '#8ea7b8');
    g.addColorStop(0.48, o.glassMid ?? '#566b77');
    g.addColorStop(1, o.glassBot ?? '#252f36');
    ctx.fillStyle = g; path(ctx, x, y, w, h, arch); ctx.fill();
    // diagonal reflection sheen
    ctx.save(); path(ctx, x, y, w, h, arch); ctx.clip();
    ctx.fillStyle = 'rgba(235,245,250,0.14)';
    ctx.beginPath(); ctx.moveTo(x, y + h * 0.86); ctx.lineTo(x + w * 0.9, y); ctx.lineTo(x + w * 1.3, y); ctx.lineTo(x + w * 0.25, y + h); ctx.lineTo(x, y + h); ctx.closePath(); ctx.fill();
    if (o.curtain) {
      ctx.fillStyle = 'rgba(214,201,176,0.62)';
      ctx.fillRect(x, y + h * 0.42, w, h * 0.58);
      ctx.strokeStyle = 'rgba(120,106,84,0.35)'; ctx.lineWidth = 1.5;
      for (let k = 1; k < 5; k++) { ctx.beginPath(); ctx.moveTo(x + (w * k) / 5, y + h * 0.44); ctx.lineTo(x + (w * k) / 5 + 2, y + h); ctx.stroke(); }
    }
    if (o.blinds) {
      ctx.fillStyle = 'rgba(226,220,207,0.62)';
      ctx.fillRect(x + 2, y + (arch ? w / 2 : 0), w - 4, h * 0.55);
      ctx.strokeStyle = 'rgba(120,116,108,0.45)'; ctx.lineWidth = 1.5;
      for (let yy = y + (arch ? w / 2 : 0) + 5; yy < y + h * 0.55; yy += 7) { ctx.beginPath(); ctx.moveTo(x + 3, yy); ctx.lineTo(x + w - 3, yy); ctx.stroke(); }
    }
    ctx.restore();
    // frame + mullions
    ctx.strokeStyle = frame; ctx.lineWidth = 3.5; path(ctx, x + 1.5, y + 1.5, w - 3, h - 3, arch); ctx.stroke();
    ctx.lineWidth = 2.6;
    ctx.beginPath(); ctx.moveTo(x + w / 2, y + (arch ? w / 2 : 2)); ctx.lineTo(x + w / 2, y + h - 2); ctx.stroke();
    if (h > 48) { ctx.beginPath(); ctx.moveTo(x + 2, y + h * 0.44); ctx.lineTo(x + w - 2, y + h * 0.44); ctx.stroke(); }
    // sill + drop shadow
    ctx.fillStyle = '#f8f3e6'; ctx.fillRect(x - 7, y + h + 1, w + 14, 5);
    ctx.fillStyle = 'rgba(24,21,17,0.36)'; ctx.fillRect(x - 7, y + h + 6, w + 14, 3);

    // ---- bump map: windows are recessed, surrounds/frames/sills are raised ----
    bt.fillStyle = '#3c3c3c'; path(bt, x - 1, y - 1, w + 2, h + 2, arch); bt.fill();
    bt.strokeStyle = '#e2e2e2'; bt.lineWidth = 5; path(bt, x + 1, y + 1, w - 2, h - 2, arch); bt.stroke();
    bt.strokeStyle = '#c8c8c8'; bt.lineWidth = 2.4; path(bt, x - 5, y - 5, w + 10, h + 10, arch); bt.stroke();
    bt.fillStyle = '#efefef'; bt.fillRect(x - 6, y + h + 1, w + 12, 5);
    if (o.curtain || o.blinds) { bt.fillStyle = '#5a5a5a'; bt.fillRect(x + 3, y + h * 0.44, w - 6, h * 0.52); }
  }

  const cornice = (y: number, strength = 1) => {
    ctx.fillStyle = `rgba(255,252,244,${0.55 * strength})`; ctx.fillRect(0, y, S, 6);
    ctx.fillStyle = `rgba(40,36,30,${0.24 * strength})`; ctx.fillRect(0, y + 6, S, 4);
    ctx.fillStyle = `rgba(255,252,244,${0.28 * strength})`; ctx.fillRect(0, y - 5, S, 3);
    bt.fillStyle = '#e0e0e0'; bt.fillRect(0, y, S, 7);
    bt.fillStyle = '#585858'; bt.fillRect(0, y + 7, S, 5);
  };
  const pilaster = (x: number, w = 10, strength = 1) => {
    ctx.fillStyle = `rgba(255,252,244,${0.5 * strength})`; ctx.fillRect(x, 0, w, S);
    ctx.fillStyle = `rgba(40,36,30,${0.18 * strength})`; ctx.fillRect(x + w, 0, 3, S);
    ctx.fillStyle = `rgba(40,36,30,${0.12 * strength})`; ctx.fillRect(x - 2, 0, 2, S);
    bt.fillStyle = '#d6d6d6'; bt.fillRect(x, 0, w, S);
    bt.fillStyle = '#5e5e5e'; bt.fillRect(x + w, 0, 3, S);
  };

  if (style === 0) {
    // historic Moscow: warm stucco, pilasters, tall windows, carved lintels
    for (let r = 0; r < 4; r++) {
      cornice(r * CELL, 0.9);
      for (let k = 0; k < 4; k++) {
        const x = k * CELL + 35, y = r * CELL + 18;
        ctx.fillStyle = 'rgba(255,252,244,0.45)'; ctx.fillRect(x - 8, y - 14, 70, 8);
        ctx.fillStyle = 'rgba(40,36,30,0.22)'; ctx.fillRect(x - 8, y - 6, 70, 2);
        bt.fillStyle = '#dcdcdc'; bt.fillRect(x - 8, y - 14, 70, 8);
        windowAt(x, y, 58, 82, { arch: (r + k) % 3 === 0, curtain: rnd() < 0.34, blinds: rnd() < 0.22 });
      }
    }
    for (let k = 0; k <= 4; k++) pilaster(k * CELL - 6, 12, 0.9);
  } else if (style === 1) {
    // Stalinist: monumental pilasters, cornices, tall framed windows
    for (let r = 0; r < 4; r++) {
      cornice(r * CELL, 1.0);
      cornice(r * CELL + 14, 0.45);
      for (let k = 0; k < 4; k++) {
        const x = k * CELL + 30, y = r * CELL + 22;
        ctx.fillStyle = 'rgba(252,248,238,0.55)'; ctx.fillRect(x - 7, y - 12, 78, 7);
        ctx.fillStyle = 'rgba(40,36,30,0.25)'; ctx.fillRect(x - 7, y - 5, 78, 3);
        bt.fillStyle = '#e4e4e4'; bt.fillRect(x - 7, y - 12, 78, 7);
        windowAt(x, y, 64, 78, { curtain: rnd() < 0.28, blinds: rnd() < 0.18 });
        // decorative rosette between floors
        ctx.strokeStyle = 'rgba(255,252,244,0.5)'; ctx.lineWidth = 3;
        ctx.beginPath(); ctx.arc(k * CELL + 64, r * CELL + 114, 7, 0, Math.PI * 2); ctx.stroke();
      }
    }
    for (let k = 0; k <= 4; k++) pilaster(k * CELL - 9, 18, 1.0);
  } else if (style === 2) {
    // Soviet panel: panel seams, balconies, loggias
    for (let r = 0; r < 4; r++) for (let k = 0; k < 4; k++) {
      const x = k * CELL, y = r * CELL;
      const shade = rnd(), light = Math.round(238 + shade * 12);
      ctx.fillStyle = `rgb(${light},${light - 1},${light - 4})`; ctx.fillRect(x + 2, y + 2, CELL - 4, CELL - 4);
      ctx.fillStyle = 'rgba(35,38,38,0.32)'; ctx.fillRect(x, y, 4, CELL); ctx.fillRect(x, y, CELL, 4);
      ctx.fillStyle = 'rgba(255,255,255,0.22)'; ctx.fillRect(x + 4, y + 4, CELL - 8, 2);
      bt.fillStyle = '#6e6e6e'; bt.fillRect(x, y, 4, CELL); bt.fillRect(x, y, CELL, 4);
      const cw = x + 33, wy = y + 16;
      const hasBalcony = rnd() < 0.42;
      windowAt(cw, wy, 62, 46, { glassTop: '#93acbc', glassMid: '#5a707c', glassBot: '#2a353c', curtain: !hasBalcony && rnd() < 0.3, blinds: rnd() < 0.3 });
      if (hasBalcony) {
        // slab
        ctx.fillStyle = '#d7d3c8'; ctx.fillRect(x + 14, y + 82, 100, 10);
        ctx.fillStyle = 'rgba(25,25,23,0.35)'; ctx.fillRect(x + 14, y + 92, 100, 4);
        bt.fillStyle = '#e6e6e6'; bt.fillRect(x + 14, y + 82, 100, 10);
        // railing / enclosed loggia
        const enclosed = rnd() < 0.4;
        if (enclosed) {
          ctx.fillStyle = 'rgba(196,210,216,0.66)'; ctx.fillRect(x + 16, y + 46, 96, 36);
          ctx.strokeStyle = '#efece2'; ctx.lineWidth = 3; ctx.strokeRect(x + 16, y + 46, 96, 36);
          ctx.beginPath(); ctx.moveTo(x + 64, y + 46); ctx.lineTo(x + 64, y + 82); ctx.stroke();
          bt.fillStyle = '#bcbcbc'; bt.fillRect(x + 16, y + 46, 96, 36);
        } else {
          ctx.strokeStyle = 'rgba(74,82,78,0.78)'; ctx.lineWidth = 2;
          for (let bx = x + 18; bx <= x + 108; bx += 8) { ctx.beginPath(); ctx.moveTo(bx, y + 50); ctx.lineTo(bx, y + 82); ctx.stroke(); }
          ctx.beginPath(); ctx.moveTo(x + 14, y + 50); ctx.lineTo(x + 114, y + 50); ctx.stroke();
          bt.strokeStyle = '#a8a8a8'; bt.lineWidth = 2;
          for (let bx = x + 18; bx <= x + 108; bx += 8) { bt.beginPath(); bt.moveTo(bx, y + 50); bt.lineTo(bx, y + 82); bt.stroke(); }
        }
      }
    }
  } else if (style === 3) {
    // Modern residential / office: light cladding panels, large glazing
    for (let r = 0; r < 4; r++) for (let k = 0; k < 4; k++) {
      const x = k * CELL, y = r * CELL;
      const v = Math.round(234 + rnd() * 14);
      ctx.fillStyle = `rgb(${v},${v},${v - 3})`; ctx.fillRect(x + 1, y + 1, CELL - 2, CELL - 2);
      ctx.fillStyle = 'rgba(40,42,42,0.3)'; ctx.fillRect(x, y + 72, CELL, 4); ctx.fillRect(x + 48, y, 4, 72);
      bt.fillStyle = '#646464'; bt.fillRect(x, y + 72, CELL, 4);
      windowAt(x + 14, y + 12, 100, 62, { glassTop: '#a9c4d6', glassMid: '#6d8897', glassBot: '#3a4a54', frame: '#dcd9d0', blinds: rnd() < 0.35, curtain: rnd() < 0.2 });
      ctx.fillStyle = 'rgba(28,34,38,0.35)'; ctx.fillRect(x + 16, y + 76, 96, 34);
      ctx.fillStyle = 'rgba(200,212,218,0.36)'; ctx.fillRect(x + 18, y + 78, 92, 30);
      bt.fillStyle = '#505050'; bt.fillRect(x + 16, y + 76, 96, 34);
    }
  } else if (style === 4) {
    // Industrial red brick: running bond, brick piers, steel-framed windows
    for (let y = 0; y < S; y += 9) {
      const off = (Math.floor(y / 9) % 2) * 11;
      ctx.fillStyle = 'rgba(255,250,240,0.2)'; ctx.fillRect(0, y, S, 1.5);
      ctx.fillStyle = 'rgba(40,24,18,0.14)'; ctx.fillRect(0, y + 7.5, S, 1.5);
      bt.fillStyle = '#585858'; bt.fillRect(0, y, S, 2);
      for (let x = -off; x < S; x += 22) {
        const a = (rnd() - 0.5) * 0.16;
        ctx.fillStyle = a > 0 ? `rgba(255,240,225,${a})` : `rgba(30,18,14,${-a})`;
        ctx.fillRect(x, y, 21, 8);
        ctx.fillStyle = 'rgba(40,24,18,0.13)'; ctx.fillRect(x, y, 1.2, 9);
      }
    }
    for (let r = 0; r < 4; r++) {
      for (let k = 0; k < 4; k++) {
        windowAt(k * CELL + 34, r * CELL + 22, 60, 54, { arch: true, glassTop: '#9bb2be', glassMid: '#5e727c', glassBot: '#2c363b', frame: '#cfcbc0', trim: '#e6dfd0', blinds: rnd() < 0.3 });
      }
      ctx.fillStyle = 'rgba(230,224,212,0.55)'; ctx.fillRect(0, r * CELL + 108, S, 6);
      ctx.fillStyle = 'rgba(30,22,18,0.28)'; ctx.fillRect(0, r * CELL + 114, S, 4);
    }
    for (let k = 0; k < 4; k++) {
      ctx.fillStyle = 'rgba(255,246,232,0.16)'; ctx.fillRect(k * CELL, 0, 14, S);
      bt.fillStyle = '#8c8c8c'; bt.fillRect(k * CELL, 0, 14, S);
    }
  } else if (style === 5) {
    // Civic / administrative: pale stucco, rustication, arched windows
    ctx.fillStyle = 'rgba(60,56,48,0.1)';
    for (let y = 0; y < S; y += 22) ctx.fillRect(0, y, S, 2);
    for (let r = 0; r < 4; r++) {
      cornice(r * CELL, 1.0);
      for (let k = 0; k < 4; k++) {
        const x = k * CELL + 36, y = r * CELL + 20;
        windowAt(x, y, 54, 80, { arch: true, glassTop: '#96aebd', glassMid: '#5a6f7a', glassBot: '#273238', curtain: rnd() < 0.2, blinds: rnd() < 0.2 });
      }
    }
    for (let k = 0; k <= 4; k++) pilaster(k * CELL - 8, 16, 1.0);
  } else if (style === 6) {
    // Church / old Moscow white stone: arched windows, blind arcades, pilaster strips
    for (let r = 0; r < 4; r++) {
      ctx.fillStyle = 'rgba(255,253,248,0.5)'; ctx.fillRect(0, r * CELL, S, 8);
      ctx.fillStyle = 'rgba(45,40,32,0.18)'; ctx.fillRect(0, r * CELL + 8, S, 3);
      for (let k = 0; k < 4; k++) {
        // blind arcade band
        ctx.strokeStyle = 'rgba(255,252,244,0.45)'; ctx.lineWidth = 3;
        ctx.beginPath(); ctx.arc(k * CELL + 64, r * CELL + 16, 42, Math.PI, 0); ctx.stroke();
        bt.strokeStyle = '#d0d0d0'; bt.lineWidth = 4;
        bt.beginPath(); bt.arc(k * CELL + 64, r * CELL + 16, 42, Math.PI, 0); bt.stroke();
        windowAt(k * CELL + 43, r * CELL + 28, 42, 78, { arch: true, glassTop: '#8497a0', glassMid: '#4d5d66', glassBot: '#222a2f', frame: '#e4ddcc' });
      }
    }
    for (let k = 0; k <= 4; k++) pilaster(k * CELL - 7, 14, 0.85);
  } else {
    // Glass curtain wall: graded sky reflections, varied blinds, dark mullion grid
    for (let r = 0; r < 4; r++) for (let k = 0; k < 4; k++) {
      const x = k * CELL, y = r * CELL;
      for (let sy = 0; sy < 2; sy++) for (let sx = 0; sx < 2; sx++) {
        const px = x + 5 + sx * 60, py = y + 5 + sy * 60, pw = 58, ph = 58;
        const tone = 0.82 + rnd() * 0.18;
        const g = ctx.createLinearGradient(0, py, 0, py + ph);
        g.addColorStop(0, `rgba(${Math.round(214 * tone)},${Math.round(232 * tone)},${Math.round(243 * tone)},0.95)`);
        g.addColorStop(0.55, `rgba(${Math.round(154 * tone)},${Math.round(184 * tone)},${Math.round(202 * tone)},0.95)`);
        g.addColorStop(1, `rgba(${Math.round(92 * tone)},${Math.round(118 * tone)},${Math.round(136 * tone)},0.95)`);
        ctx.fillStyle = g; ctx.fillRect(px, py, pw, ph);
        if (rnd() < 0.3) { ctx.fillStyle = 'rgba(226,222,212,0.5)'; ctx.fillRect(px, py, pw, ph * (0.3 + rnd() * 0.35)); }
        ctx.fillStyle = 'rgba(255,255,255,0.14)';
        ctx.beginPath(); ctx.moveTo(px, py + ph * 0.8); ctx.lineTo(px + pw * 0.8, py); ctx.lineTo(px + pw * 0.45, py); ctx.lineTo(px, py + ph * 0.45); ctx.closePath(); ctx.fill();
        bt.fillStyle = '#5c5c5c'; bt.fillRect(px, py, pw, ph);
      }
      // spandrel band below each floor
      ctx.fillStyle = 'rgba(58,74,86,0.78)'; ctx.fillRect(x + 3, y + 124, CELL - 6, 8);
      bt.fillStyle = '#bcbcbc'; bt.fillRect(x + 3, y + 124, CELL - 6, 8);
    }
    // mullion grid
    ctx.fillStyle = 'rgba(226,232,236,0.85)';
    for (let k = 0; k <= 4; k++) ctx.fillRect(k * CELL - 2, 0, 5, S);
    for (let r = 0; r <= 4; r++) ctx.fillRect(0, r * CELL - 2, S, 5);
    bt.fillStyle = '#d8d8d8';
    for (let k = 0; k <= 4; k++) bt.fillRect(k * CELL - 2, 0, 5, S);
    for (let r = 0; r <= 4; r++) bt.fillRect(0, r * CELL - 2, S, 5);
    ctx.fillStyle = 'rgba(70,90,104,0.75)';
    for (let k = 0; k < 4; k++) ctx.fillRect(k * CELL + 62, 0, 3, S);
    for (let r = 0; r < 4; r++) ctx.fillRect(0, r * CELL + 62, S, 3);
  }

  const color = new THREE.CanvasTexture(c);
  color.colorSpace = THREE.SRGBColorSpace;
  color.wrapS = color.wrapT = THREE.RepeatWrapping;
  color.anisotropy = facadeAnisotropy;
  color.needsUpdate = true;

  const bump = new THREE.CanvasTexture(b);
  bump.colorSpace = THREE.NoColorSpace;
  bump.wrapS = bump.wrapT = THREE.RepeatWrapping;
  bump.anisotropy = facadeAnisotropy;
  bump.needsUpdate = true;
  return { color, bump };
}

let facadeAnisotropy = 4;
const facadeMats = new Map<number, THREE.MeshStandardMaterial>();
export function getFacadeMaterial(style: number): THREE.MeshStandardMaterial {
  const s = Math.max(0, Math.min(7, style | 0));
  let m = facadeMats.get(s);
  if (!m) {
    const maps = facadeTexture(s);
    m = new THREE.MeshStandardMaterial({
      map: maps.color,
      bumpMap: maps.bump,
      bumpScale: 0.55,
      vertexColors: true,
      roughness: s === 7 ? 0.26 : 0.9,
      metalness: s === 7 ? 0.32 : 0.0,
    });
    if (s === 7) m.envMapIntensity = 0.6;
    facadeMats.set(s, m);
  }
  return m;
}

export function setFacadeAnisotropy(max: number): void {
  facadeAnisotropy = Math.max(1, Math.min(8, Number.isFinite(max) ? max : 4));
  facadeMats.forEach(m => {
    if (m.map) { m.map.anisotropy = facadeAnisotropy; m.map.needsUpdate = true; }
    if (m.bumpMap) { m.bumpMap.anisotropy = facadeAnisotropy; m.bumpMap.needsUpdate = true; }
  });
}

// ---------------------------------------------------------------- ground-floor shopfronts & trim

function makeCanvasWH(w: number, h: number): { c: HTMLCanvasElement; ctx: CanvasRenderingContext2D } | null {
  if (typeof document === 'undefined') return null;
  const c = document.createElement('canvas'); c.width = w; c.height = h;
  const ctx = c.getContext('2d');
  return ctx ? { c, ctx } : null;
}

/**
 * Build an 8 m x 4 m ground-floor shopfront band (3 bays, 64 px/m).
 * kind 0 = historic/classic (awnings, warm vitrines, green/burgundy signs),
 * kind 1 = modern glass shopfronts (cool wide glazing, dark frames),
 * kind 2 = soviet/industrial (concrete piers, simple signs, shutters).
 * Returns diffuse + emissive canvases (canvas y = top of band is y=0).
 */
function shopfrontCanvases(kind: number): { diff: HTMLCanvasElement; emis: HTMLCanvasElement } | null {
  const a = makeCanvasWH(512, 256), b = makeCanvasWH(512, 256);
  if (!a || !b) return null;
  const ctx = a.ctx, ex = b.ctx;
  const rng = mulberry32(0x5a0f00 + kind * 131);
  const W = 512, H = 256;
  const yM = (m: number) => H - m * 64; // metres above ground -> canvas y
  // Emissive canvas starts black.
  ex.fillStyle = '#000'; ex.fillRect(0, 0, W, H);
  // Base wall colour between the glazed bays.
  ctx.fillStyle = kind === 1 ? '#8f9498' : kind === 2 ? '#a6a198' : '#c9bfa8';
  ctx.fillRect(0, 0, W, H);
  // Grime / stone grain.
  for (let k = 0; k < 900; k++) {
    const x = rng() * W, y = rng() * H, w = 2 + rng() * 10, h = 1 + rng() * 4;
    ctx.fillStyle = rng() > 0.5 ? 'rgba(255,250,240,0.06)' : 'rgba(40,36,30,0.06)';
    ctx.fillRect(x, y, w, h);
  }
  // Granite plinth 0..0.45 m.
  ctx.fillStyle = '#413f3b'; ctx.fillRect(0, yM(0.45), W, H - yM(0.45));
  ctx.fillStyle = 'rgba(255,255,255,0.14)'; ctx.fillRect(0, yM(0.45), W, 2);
  // Top cornice 3.72..4.0 m.
  ctx.fillStyle = '#e2dbc9'; ctx.fillRect(0, 0, W, yM(3.72));
  ctx.fillStyle = 'rgba(50,45,38,0.28)'; ctx.fillRect(0, yM(3.72), W, 3);
  ctx.fillStyle = 'rgba(255,252,244,0.35)'; ctx.fillRect(0, 1, W, 2);
  // Sign band 3.10..3.70 m.
  const signColors = kind === 1 ? ['#2f363b', '#3d4448', '#283236']
    : kind === 2 ? ['#5c5850', '#4f5b52', '#6a4a45']
    : ['#3c4c3a', '#5a2d2c', '#33404f', '#4a3b2c'];
  ctx.fillStyle = kind === 1 ? '#343a3e' : kind === 2 ? '#5e5b53' : '#3d4637';
  ctx.fillRect(0, yM(3.70), W, yM(3.08) - yM(3.70));
  ctx.fillStyle = 'rgba(255,255,255,0.10)'; ctx.fillRect(0, yM(3.70), W, 2);
  ctx.fillStyle = 'rgba(20,18,16,0.35)'; ctx.fillRect(0, yM(3.08) - 2, W, 2);

  const bayW = 170, gap = 1;
  for (let bay = 0; bay < 3; bay++) {
    const x0 = bay * bayW + 4, w = bayW - 8;
    const isDoor = bay === 1;
    // Sign panel + lettering blocks.
    const sc = signColors[Math.floor(rng() * signColors.length)];
    ctx.fillStyle = sc; ctx.fillRect(x0 + 14, yM(3.62), w - 28, yM(3.16) - yM(3.62));
    ctx.fillStyle = 'rgba(255,255,255,0.1)'; ctx.fillRect(x0 + 14, yM(3.62), w - 28, 2);
    const letters = 3 + Math.floor(rng() * 4);
    for (let l = 0; l < letters; l++) {
      const lx = x0 + 26 + l * ((w - 52) / letters), lw = 10 + rng() * 12;
      ctx.fillStyle = kind === 1 ? 'rgba(230,235,235,0.85)' : 'rgba(238,222,170,0.88)';
      ctx.fillRect(lx, yM(3.50), lw, 9);
    }
    // Glazed bay / door.
    const gy0 = yM(3.02), gh = yM(0.50) - yM(3.02);
    const gx = x0, gw = w;
    // Stone/bronze surround.
    ctx.fillStyle = kind === 2 ? '#6f6b62' : '#3a352d';
    ctx.fillRect(gx - 3, gy0 - 3, gw + 6, gh + 7);
    // Glass gradient: sky tint top -> dark interior bottom.
    const grad = ctx.createLinearGradient(0, gy0, 0, gy0 + gh);
    if (kind === 1) { grad.addColorStop(0, '#a9c2d2'); grad.addColorStop(0.5, '#60798a'); grad.addColorStop(1, '#2f3d47'); }
    else if (kind === 2) { grad.addColorStop(0, '#8c9ba3'); grad.addColorStop(0.55, '#4d5b62'); grad.addColorStop(1, '#232b30'); }
    else { grad.addColorStop(0, '#98a8ad'); grad.addColorStop(0.5, '#5a6668'); grad.addColorStop(1, '#2a2e2c'); }
    ctx.fillStyle = grad; ctx.fillRect(gx, gy0, gw, gh);
    // Diagonal sky reflection.
    ctx.save(); ctx.beginPath(); ctx.rect(gx, gy0, gw, gh); ctx.clip();
    ctx.fillStyle = 'rgba(235,246,252,0.16)';
    ctx.beginPath(); ctx.moveTo(gx, gy0 + gh * 0.85); ctx.lineTo(gx + gw * 0.85, gy0); ctx.lineTo(gx + gw, gy0); ctx.lineTo(gx + gw * 0.25, gy0 + gh); ctx.closePath(); ctx.fill();
    // Interior display shapes + lights (warm classic, cool modern).
    const lit = kind === 2 ? rng() < 0.35 : rng() < 0.8;
    if (lit) {
      for (let k = 0; k < 4; k++) {
        const dx = gx + 8 + rng() * (gw - 30), dy = gy0 + gh * 0.35 + rng() * gh * 0.4;
        const dw = 10 + rng() * 24, dh = 8 + rng() * 26;
        const warm = kind === 1 ? 'rgba(226,240,248,0.62)' : 'rgba(255,214,142,0.72)';
        ctx.fillStyle = warm; ctx.fillRect(dx, dy, dw, dh);
        ex.fillStyle = kind === 1 ? 'rgba(190,220,240,0.65)' : 'rgba(255,196,110,0.72)';
        ex.fillRect(dx, dy, dw, dh);
      }
      // warm floor glow
      const g2 = ctx.createLinearGradient(0, gy0 + gh * 0.62, 0, gy0 + gh);
      g2.addColorStop(0, 'rgba(255,200,120,0)');
      g2.addColorStop(1, kind === 1 ? 'rgba(190,220,240,0.28)' : 'rgba(255,200,120,0.32)');
      ctx.fillStyle = g2; ctx.fillRect(gx, gy0 + gh * 0.62, gw, gh * 0.38);
      ex.fillStyle = kind === 1 ? 'rgba(160,200,230,0.25)' : 'rgba(255,180,90,0.28)';
      ex.fillRect(gx, gy0 + gh * 0.62, gw, gh * 0.38);
    }
    // Kind 2 shutters / closed bays.
    if (kind === 2 && !isDoor && rng() < 0.4) {
      ctx.fillStyle = '#7a756a'; ctx.fillRect(gx, gy0, gw, gh);
      ctx.strokeStyle = 'rgba(40,38,34,0.35)'; ctx.lineWidth = 2;
      for (let yy = gy0 + 4; yy < gy0 + gh; yy += 9) { ctx.beginPath(); ctx.moveTo(gx, yy); ctx.lineTo(gx + gw, yy); ctx.stroke(); }
      ex.fillStyle = '#000'; ex.fillRect(gx, gy0, gw, gh);
    }
    // Frames / mullions / door.
    ctx.strokeStyle = kind === 1 ? '#262b2e' : kind === 0 ? '#332d24' : '#4e4a42';
    ctx.lineWidth = 5; ctx.strokeRect(gx, gy0, gw, gh);
    if (isDoor) {
      // Recessed double door: dark bronze, glazing strip, handle, transom.
      ctx.fillStyle = kind === 1 ? '#2c3338' : '#2b241d';
      ctx.fillRect(gx + gw * 0.18, gy0 + 8, gw * 0.64, gh - 8);
      ctx.fillStyle = 'rgba(150,180,195,0.35)';
      ctx.fillRect(gx + gw * 0.23, gy0 + 16, gw * 0.54, gh * 0.45);
      ctx.fillStyle = 'rgba(220,222,220,0.5)';
      ctx.fillRect(gx + gw * 0.5 - 1, gy0 + 20, 2, gh - 26);
      ctx.fillStyle = '#c7b071'; ctx.fillRect(gx + gw * 0.45, gy0 + gh * 0.55, 4, 16);
      ctx.fillRect(gx + gw * 0.54, gy0 + gh * 0.55, 4, 16);
      ctx.fillStyle = '#211c16'; ctx.fillRect(gx + gw * 0.18, gy0 + gh * 0.78, gw * 0.64, gh * 0.22);
      ex.fillStyle = 'rgba(255,196,110,0.35)'; ex.fillRect(gx + gw * 0.23, gy0 + 16, gw * 0.54, gh * 0.2);
    } else {
      // Shop window mullions.
      ctx.lineWidth = 4;
      const split = rng() < 0.5 ? 0.5 : 0.34;
      ctx.beginPath(); ctx.moveTo(gx + gw * split, gy0); ctx.lineTo(gx + gw * split, gy0 + gh); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(gx, gy0 + gh * 0.3); ctx.lineTo(gx + gw, gy0 + gh * 0.3); ctx.stroke();
    }
    // Kind 0 awning over some bays.
    if (kind === 0 && rng() < 0.65) {
      const ay = yM(2.98), ah = 20;
      const cols = rng() < 0.5 ? ['#7d3a31', '#e6dcc2'] : ['#355a49', '#e6dcc2'];
      for (let s = 0; s < 8; s++) {
        ctx.fillStyle = cols[s % 2];
        ctx.beginPath();
        const ax0 = gx - 4 + (gw + 8) * (s / 8), ax1 = gx - 4 + (gw + 8) * ((s + 1) / 8);
        ctx.moveTo(ax0, ay); ctx.lineTo(ax1, ay); ctx.lineTo(ax1 + 3, ay + ah); ctx.lineTo(ax0 + 3, ay + ah); ctx.closePath(); ctx.fill();
      }
      ctx.fillStyle = 'rgba(20,16,12,0.30)'; ctx.fillRect(gx - 4, ay + ah, gw + 14, 4);
    }
  }
  return { diff: a.c, emis: b.c };
}

const shopMats = new Map<number, THREE.MeshStandardMaterial>();
export function getShopfrontMaterial(kind = 0): THREE.MeshStandardMaterial {
  const k = Math.max(0, Math.min(2, kind | 0));
  let m = shopMats.get(k);
  if (m) return m;
  const canv = shopfrontCanvases(k);
  let map: THREE.CanvasTexture | null = null, emissiveMap: THREE.CanvasTexture | null = null;
  if (canv) {
    map = new THREE.CanvasTexture(canv.diff); map.colorSpace = THREE.SRGBColorSpace;
    map.wrapS = THREE.RepeatWrapping; map.wrapT = THREE.ClampToEdgeWrapping; map.anisotropy = facadeAnisotropy;
    emissiveMap = new THREE.CanvasTexture(canv.emis); emissiveMap.colorSpace = THREE.SRGBColorSpace;
    emissiveMap.wrapS = THREE.RepeatWrapping; emissiveMap.wrapT = THREE.ClampToEdgeWrapping; emissiveMap.anisotropy = facadeAnisotropy;
  }
  m = new THREE.MeshStandardMaterial({
    color: map ? 0xffffff : (k === 1 ? 0x6b7a85 : k === 2 ? 0x7e7a72 : 0x8a7f6d),
    roughness: k === 1 ? 0.42 : 0.58,
    metalness: k === 1 ? 0.12 : 0.02,
  });
  if (map) {
    m.map = map;
    if (emissiveMap) { m.emissiveMap = emissiveMap; m.emissive.set(0xffffff); m.emissiveIntensity = 0.32; }
  }
  m.name = 'shopfront_' + k;
  shopMats.set(k, m);
  return m;
}

let buildingTrimMat: THREE.MeshStandardMaterial | null = null;
export function getBuildingTrimMaterial(): THREE.MeshStandardMaterial {
  if (!buildingTrimMat) {
    buildingTrimMat = new THREE.MeshStandardMaterial({ color: 0xd8d1c0, roughness: 0.87, metalness: 0 });
    buildingTrimMat.name = 'building_trim';
  }
  return buildingTrimMat;
}

let roofMat: THREE.MeshStandardMaterial | null = null;
export function getRoofMaterial(): THREE.MeshStandardMaterial {
  if (!roofMat) {
    // Slightly mottled tar/bitumen sheet; colour is a warm slate so roofs read
    // as separate planes from the aerial camera instead of near-black holes.
    const ctx = canvas2d(256);
    const img = ctx.createImageData(256, 256);
    const rnd = mulberry32(0x5eed1234);
    for (let i = 0; i < 256 * 256; i++) {
      const n = 198 + (rnd() - 0.5) * 34;
      img.data[i * 4] = n; img.data[i * 4 + 1] = n - 1; img.data[i * 4 + 2] = n - 4; img.data[i * 4 + 3] = 255;
    }
    ctx.putImageData(img, 0, 0);
    const tex = new THREE.CanvasTexture(ctx.canvas);
    tex.colorSpace = THREE.SRGBColorSpace; tex.wrapS = tex.wrapT = THREE.RepeatWrapping; tex.anisotropy = facadeAnisotropy;
    roofMat = new THREE.MeshStandardMaterial({ color: 0xffffff, map: tex, vertexColors: true, roughness: 0.94, metalness: 0.0 });
  }
  return roofMat;
}

function periodicNoise(x: number, y: number, p: number, seed: number): number {
  const xi = Math.floor(x), yi = Math.floor(y);
  const tx = x - xi, ty = y - yi;
  const sx = tx * tx * (3 - 2 * tx), sy = ty * ty * (3 - 2 * ty);
  const h = (ix: number, iy: number): number => {
    let n = Math.imul(((ix % p) + p) % p + 1, 374761393) ^ Math.imul(((iy % p) + p) % p + 1, 668265263) ^ Math.imul(seed + 1, 2147483647);
    n = Math.imul(n ^ (n >>> 13), 1274126177);
    return ((n ^ (n >>> 16)) >>> 0) / 4294967295;
  };
  const a = h(xi, yi), b = h(xi + 1, yi), c = h(xi, yi + 1), d = h(xi + 1, yi + 1);
  return (a + (b - a) * sx) + ((c + (d - c) * sx) - (a + (b - a) * sx)) * sy;
}

let groundMat: THREE.MeshLambertMaterial | null = null;
/**
 * Base ground material for uncovered urban ground (courtyards, soil, old paving).
 * 256² seamless sRGB texture: neutral warm-grey aggregate with multi-scale mottling
 * (large patches + mid blotches + fine grain) so the aerial view no longer reads as a
 * flat olive/beige sheet. Repeats every 16 m (tileGeometry sets uv = x/16, z/16).
 */
export function getGroundMaterial(): THREE.MeshLambertMaterial {
  if (!groundMat) {
    const S = 256;
    const ctx = canvas2d(S);
    const img = ctx.createImageData(S, S);
    for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) {
      const u = x / S, v = y / S;
      const big = periodicNoise(u * 4, v * 4, 4, 11);
      const mid = periodicNoise(u * 13, v * 13, 13, 23);
      const fine = periodicNoise(u * 41, v * 41, 41, 37);
      // deterministic per-pixel grit
      let n = Math.imul(x + 1, 374761393) ^ Math.imul(y + 1, 668265263) ^ 0x9e3779b9;
      n = Math.imul(n ^ (n >>> 13), 1274126177);
      const grit = ((n ^ (n >>> 16)) >>> 0) / 4294967295;
      // Luminance: soft large patches, mid mottling, fine stone grain.
      const lum = 0.935 + (big - 0.5) * 0.13 + (mid - 0.5) * 0.085 + (fine - 0.5) * 0.055 + (grit - 0.5) * 0.075;
      // Colour drift: warmer earth in some patches, cooler grey in others.
      const warm = (periodicNoise(u * 6 + 0.3, v * 6 + 0.7, 6, 53) - 0.5) * 0.10 + (mid - 0.5) * 0.05;
      const r = Math.max(0, Math.min(255, Math.round(177 * lum * (1 + warm * 0.55))));
      const g = Math.max(0, Math.min(255, Math.round(171 * lum * (1 + warm * 0.22))));
      const b = Math.max(0, Math.min(255, Math.round(160 * lum * (1 - warm * 0.35))));
      const i = (y * S + x) * 4;
      img.data[i] = r; img.data[i + 1] = g; img.data[i + 2] = b; img.data[i + 3] = 255;
    }
    ctx.putImageData(img, 0, 0);
    const tex = new THREE.CanvasTexture(ctx.canvas);
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
    tex.anisotropy = 4;
    tex.generateMipmaps = true;
    tex.needsUpdate = true;
    groundMat = new THREE.MeshLambertMaterial({ color: 0xffffff, map: tex });
  }
  return groundMat;
}

let roadMat: THREE.MeshLambertMaterial | null = null;
export function getRoadMaterial(): THREE.MeshLambertMaterial {
  if (!roadMat) roadMat = new THREE.MeshLambertMaterial({ vertexColors: true });
  return roadMat;
}

let greenMat: THREE.MeshLambertMaterial | null = null;
export function getGreenMaterial(): THREE.MeshLambertMaterial {
  if (!greenMat) greenMat = new THREE.MeshLambertMaterial({ vertexColors: true });
  return greenMat;
}

let markingMat: THREE.MeshBasicMaterial | null = null;
export function getMarkingMaterial(): THREE.MeshBasicMaterial {
  if (!markingMat) markingMat = new THREE.MeshBasicMaterial({ color: 0xf4edda, transparent: true, opacity: 0.82, depthWrite: false, toneMapped: false });
  return markingMat;
}

let treeMat: THREE.MeshLambertMaterial | null = null;
export function getTreeMaterial(): THREE.MeshLambertMaterial {
  if (!treeMat) treeMat = new THREE.MeshLambertMaterial({ vertexColors: true });
  return treeMat;
}

export const ROAD_COLORS: [number, number, number][] = [
  [0.115, 0.125, 0.135], [0.13, 0.14, 0.15], [0.145, 0.155, 0.165], [0.16, 0.17, 0.18],
  [0.18, 0.185, 0.19], [0.21, 0.21, 0.21], [0.255, 0.245, 0.23], [0.28, 0.265, 0.235],
  [0.43, 0.39, 0.33], [0.65, 0.61, 0.53], [0.23, 0.42, 0.38], [0.54, 0.49, 0.4], [0.3, 0.29, 0.27],
];
export const SIDEWALK_COLOR: [number, number, number] = [0.63, 0.58, 0.5];
export const GREEN_COLORS: [number, number, number][] = [
  [0.24, 0.39, 0.19], [0.17, 0.32, 0.16], [0.38, 0.5, 0.25], [0.27, 0.41, 0.22], [0.33, 0.43, 0.29], [0.3, 0.38, 0.27],
];
