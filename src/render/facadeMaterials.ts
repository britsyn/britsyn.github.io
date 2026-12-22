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

function canvas2d(size = 256): CanvasRenderingContext2D {
  const c = document.createElement('canvas'); c.width = size; c.height = size;
  const ctx = c.getContext('2d');
  if (!ctx) throw new Error('2D canvas unavailable');
  return ctx;
}

function facadeTexture(style: number): THREE.CanvasTexture {
  const ctx = canvas2d(256);
  const col = 64, row = 64;
  // Texture is deliberately near-white: per-building vertex tint supplies the actual Moscow colour.
  ctx.fillStyle = '#efede7'; ctx.fillRect(0, 0, 256, 256);
  const windowFill = (x: number, y: number, w: number, h: number, arch = false) => {
    ctx.beginPath();
    if (arch) {
      ctx.moveTo(x, y + h); ctx.lineTo(x, y + w / 2); ctx.arc(x + w / 2, y + w / 2, w / 2, Math.PI, 0); ctx.lineTo(x + w, y + h); ctx.closePath();
    } else ctx.rect(x, y, w, h);
    ctx.fillStyle = '#45535b'; ctx.fill();
    ctx.strokeStyle = 'rgba(247,244,236,.86)'; ctx.lineWidth = 4; ctx.stroke();
    ctx.beginPath(); ctx.moveTo(x + w / 2, y + (arch ? w / 2 : 0)); ctx.lineTo(x + w / 2, y + h); ctx.strokeStyle = 'rgba(235,233,223,.7)'; ctx.lineWidth = 2; ctx.stroke();
    ctx.fillStyle = 'rgba(255,255,255,.15)'; ctx.fillRect(x + 4, y + (arch ? 22 : 4), Math.max(2, w / 2 - 6), Math.max(2, h * 0.32));
    ctx.fillStyle = 'rgba(20,26,26,.35)'; ctx.fillRect(x - 3, y + h, w + 6, 3);
  };
  if (style === 0) {
    for (let r = 0; r < 4; r++) {
      ctx.fillStyle = 'rgba(255,255,255,.33)'; ctx.fillRect(0, r * row + 57, 256, 3);
      ctx.fillStyle = 'rgba(30,33,31,.15)'; ctx.fillRect(0, r * row + 60, 256, 2);
      for (let c = 0; c < 4; c++) windowFill(c * col + 17, r * row + 9, 30, 44);
      ctx.fillStyle = 'rgba(255,255,255,.25)'; ctx.fillRect(0, r * row + 6, 256, 2);
    }
  } else if (style === 1) {
    for (let r = 0; r < 4; r++) {
      ctx.fillStyle = 'rgba(255,255,255,.28)'; ctx.fillRect(0, r * row + 59, 256, 5);
      ctx.fillStyle = 'rgba(40,42,38,.12)'; ctx.fillRect(0, r * row + 64, 256, 2);
      for (let c = 0; c < 4; c++) {
        ctx.fillStyle = 'rgba(255,255,255,.26)'; ctx.fillRect(c * col, r * row, 5, 64);
        windowFill(c * col + 15, r * row + 7, 34, 47);
      }
    }
  } else if (style === 2) {
    ctx.fillStyle = 'rgba(34,39,40,.24)';
    for (let i = 0; i < 4; i++) { ctx.fillRect(i * col, 0, 2, 256); ctx.fillRect(0, i * row, 256, 2); }
    for (let r = 0; r < 4; r++) for (let c = 0; c < 4; c++) {
      windowFill(c * col + 12, r * row + 8, 40, 30);
      if ((c + r) % 2 === 0) { ctx.fillStyle = 'rgba(46,58,54,.45)'; ctx.fillRect(c * col + 8, r * row + 40, 48, 11); ctx.strokeStyle = 'rgba(250,248,238,.6)'; ctx.lineWidth = 2; ctx.strokeRect(c * col + 8, r * row + 40, 48, 11); }
    }
  } else if (style === 3) {
    for (let r = 0; r < 4; r++) for (let c = 0; c < 4; c++) {
      const x = c * col, y = r * row;
      ctx.fillStyle = ['#dad9d3', '#d3d8da', '#e2ddd2', '#cfd5d7'][(c + r * 2) % 4]; ctx.fillRect(x + 2, y + 2, 60, 44);
      ctx.fillStyle = 'rgba(45,64,75,.78)'; ctx.fillRect(x + 6, y + 6, 52, 36);
      ctx.fillStyle = 'rgba(255,255,255,.2)'; ctx.fillRect(x + 9, y + 9, 18, 16);
      ctx.fillStyle = 'rgba(50,50,48,.24)'; ctx.fillRect(x, y + 48, 64, 16);
    }
  } else if (style === 4) {
    ctx.strokeStyle = 'rgba(70,48,40,.22)'; ctx.lineWidth = 1;
    for (let y = 0; y < 256; y += 8) { ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(256, y); ctx.stroke(); }
    ctx.strokeStyle = 'rgba(255,255,255,.12)';
    for (let y = 0; y < 256; y += 16) for (let x = ((y / 16) % 2) * 16; x < 256; x += 32) { ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x, y + 8); ctx.stroke(); }
    for (let r = 0; r < 4; r++) for (let c = 0; c < 4; c++) {
      ctx.fillStyle = '#48565b'; ctx.fillRect(c * col + 17, r * row + 14, 30, 26);
      ctx.strokeStyle = 'rgba(230,224,210,.58)'; ctx.lineWidth = 3; ctx.strokeRect(c * col + 17, r * row + 14, 30, 26);
      ctx.fillStyle = 'rgba(255,255,255,.11)'; ctx.fillRect(c * col + 20, r * row + 17, 9, 12);
    }
  } else if (style === 5) {
    for (let c = 0; c < 4; c++) { ctx.fillStyle = 'rgba(255,255,255,.4)'; ctx.fillRect(c * col, 0, 7, 256); ctx.fillStyle = 'rgba(40,40,34,.12)'; ctx.fillRect(c * col + 61, 0, 3, 256); }
    for (let r = 0; r < 4; r++) {
      ctx.fillStyle = 'rgba(255,255,255,.28)'; ctx.fillRect(0, r * row + 56, 256, 4);
      for (let c = 0; c < 4; c++) windowFill(c * col + 17, r * row + 8, 28, 44, true);
    }
  } else if (style === 6) {
    for (let r = 0; r < 4; r++) {
      ctx.fillStyle = 'rgba(255,255,255,.4)'; ctx.fillRect(0, r * row + 58, 256, 4);
      for (let c = 0; c < 4; c++) {
        ctx.beginPath(); ctx.moveTo(c * col + 22, r * row + 52); ctx.lineTo(c * col + 22, r * row + 24); ctx.arc(c * col + 32, r * row + 24, 10, Math.PI, 0); ctx.lineTo(c * col + 42, r * row + 52); ctx.closePath();
        ctx.fillStyle = '#425567'; ctx.fill(); ctx.strokeStyle = 'rgba(255,250,235,.85)'; ctx.lineWidth = 4; ctx.stroke();
        ctx.beginPath(); ctx.moveTo(c * col + 32, r * row + 14); ctx.lineTo(c * col + 32, r * row + 52); ctx.lineWidth = 2; ctx.stroke();
      }
    }
  } else {
    for (let r = 0; r < 4; r++) for (let c = 0; c < 4; c++) {
      const x = c * col, y = r * row;
      ctx.fillStyle = 'rgba(185,215,232,.68)'; ctx.fillRect(x + 3, y + 3, 58, 58);
      ctx.fillStyle = 'rgba(240,250,254,.34)'; ctx.fillRect(x + 5, y + 5, 15, 54);
      ctx.fillStyle = 'rgba(238,244,244,.9)'; ctx.fillRect(x, y, 3, 64); ctx.fillRect(x, y, 64, 3);
      ctx.fillStyle = 'rgba(46,63,72,.55)'; ctx.fillRect(x, y + 48, 64, 15);
    }
  }
  const tex = new THREE.CanvasTexture(ctx.canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
  tex.anisotropy = facadeAnisotropy;
  tex.needsUpdate = true;
  return tex;
}

let facadeAnisotropy = 4;
const facadeMats = new Map<number, THREE.MeshStandardMaterial>();
export function getFacadeMaterial(style: number): THREE.MeshStandardMaterial {
  const s = Math.max(0, Math.min(7, style | 0));
  let m = facadeMats.get(s);
  if (!m) {
    m = new THREE.MeshStandardMaterial({ map: facadeTexture(s), vertexColors: true, roughness: s === 7 ? 0.28 : 0.92, metalness: s === 7 ? 0.3 : 0.0 });
    if (s === 7) m.envMapIntensity = 0.6;
    facadeMats.set(s, m);
  }
  return m;
}

export function setFacadeAnisotropy(max: number): void {
  facadeAnisotropy = Math.max(1, Math.min(8, Number.isFinite(max) ? max : 4));
  facadeMats.forEach(m => { if (m.map) { m.map.anisotropy = facadeAnisotropy; m.map.needsUpdate = true; } });
}

let roofMat: THREE.MeshStandardMaterial | null = null;
export function getRoofMaterial(): THREE.MeshStandardMaterial {
  if (!roofMat) roofMat = new THREE.MeshStandardMaterial({ color: 0x575d5b, roughness: 0.96, metalness: 0.0 });
  return roofMat;
}

/** Seamless periodic value noise (period p lattice cells) for tiling ground texture. */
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
