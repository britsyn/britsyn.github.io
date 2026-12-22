/**
 * BIKE MOSCOW 2.0 — Red Square granite sett (брусчатка) paving.
 *
 * A dedicated, faithful paving surface for the Red Square plaza instead of the
 * generic beige ground noise. Everything is procedural and deterministic:
 *   - polygon from OpenStreetMap relation 1577673 ("Красная площадь",
 *     area:highway=pedestrian, surface=sett, ODbL), outer ring + one inner hole,
 *     projected to world metres with the app's latLonToWorld();
 *   - 1024² granite-sett albedo/normal/roughness maps repeated every 6 m,
 *     rows aligned to the square's long axis;
 *   - non-repeating macro overlay: contact shading along the surrounding walls
 *     (GUM, Kremlin wall, Historical Museum), trodden central lane, stains.
 *
 * No external assets; pure procedural textures generated once into DataTextures.
 * Hooked into WorldStream for tile 0_0 (the whole square lies inside tile 0_0).
 */

import * as THREE from 'three';
import type { TerrainSampler } from './terrain';
import { latLonToWorld } from '../geo/coords';

export type Ring = ReadonlyArray<readonly [number, number]>;

/** OSM relation 1577673 outer ring (world metres, x east / z south), simplified to 0.6 m. */
export const RED_SQUARE_OUTER: Ring = [
  [375.2, 320.5], [369.2, 329.2], [357.4, 323.6], [341.2, 318.8], [327.2, 319.0], [315.0, 326.4],
  [314.2, 328.0], [314.5, 331.3], [343.7, 409.7], [301.2, 423.2], [275.9, 353.7], [270.3, 357.9],
  [262.3, 351.0], [261.1, 349.4], [267.9, 340.7], [242.0, 317.8], [254.6, 303.3], [246.7, 296.4],
  [249.6, 293.1], [205.9, 254.9], [211.3, 248.7], [154.9, 199.4], [148.9, 206.4], [89.3, 154.3],
  [86.4, 157.7], [78.3, 150.6], [75.1, 154.2], [70.9, 150.5], [68.1, 153.7], [47.0, 135.3],
  [45.7, 136.8], [39.3, 130.8], [52.7, 116.7], [57.7, 116.4], [60.6, 114.1], [107.6, 65.0],
  [118.4, 73.5], [184.9, 131.9], [187.4, 131.8], [254.8, 191.9], [256.0, 195.6], [303.2, 237.6],
  [307.5, 240.9], [310.7, 241.9], [318.5, 239.3], [316.3, 242.6], [322.3, 253.9], [348.9, 286.0],
];

/** OSM relation 1577673 inner ring: the Lobnoye Mesto island cut out of the paving. */
export const RED_SQUARE_HOLES: Ring[] = [[
  [332.1, 285.8], [331.0, 289.1], [328.3, 291.3], [323.7, 291.2], [322.6, 293.4], [319.2, 290.6],
  [321.2, 289.1], [320.2, 286.9], [320.6, 283.4], [323.9, 280.2], [326.1, 279.8], [329.5, 280.8],
  [331.6, 283.5],
]];

export const PAVING_LIFT = 0.028;
const APRON_LIFT = PAVING_LIFT + 0.001;

// ------------------------------------------------------------------ St Basil apron
/** World centre of Saint Basil's Cathedral (matches src/data/landmarks.ts st-basil). */
export const ST_BASIL_CENTER: [number, number] = latLonToWorld(55.75253, 37.62314);
const APRON_INNER = 24; // safely under the 64x54 m podium (inscribed radius ~27 m)
const APRON_OUTER = 82; // granite surround around the cathedral
const CORRIDOR_HALF = 16; // corridor covering the Красная площадь loop road facing the cathedral
/** OSM road 7 ("Красная площадь", cls 4) centreline around the north/east side of the cathedral. */
const APRON_CORRIDOR: [number, number][] = [
  [328, 240], [326, 244], [326, 250], [327, 254], [330, 258], [334, 263], [343, 276], [349, 283], [357, 293], [369, 308],
  [393, 338], [401, 349], [407, 359], [411, 367], [418, 382], [420, 388],
];

function distToPolyline(px: number, pz: number, pts: ReadonlyArray<readonly [number, number]>): number {
  let best = Infinity;
  for (let i = 0; i < pts.length - 1; i++) {
    best = Math.min(best, distToSegment(px, pz, pts[i][0], pts[i][1], pts[i + 1][0], pts[i + 1][1]));
  }
  return best;
}

/** True inside the granite apron that surrounds Saint Basil's podium and the adjacent road loop. */
export function inStBasilApron(x: number, z: number): boolean {
  const dx = x - ST_BASIL_CENTER[0], dz = z - ST_BASIL_CENTER[1];
  if (dx * dx + dz * dz <= APRON_OUTER * APRON_OUTER) return true;
  return distToPolyline(x, z, APRON_CORRIDOR) <= CORRIDOR_HALF;
}

// ------------------------------------------------------------------ Kremlin-wall strip
/**
 * Necropolis strip along the eastern Kremlin wall (Corner Arsenalnaya/Nikolskaya ->
 * Spasskaya -> Beklemishevskaya). The OSM Red Square pedestrian polygon stops ~50 m
 * short of the wall here, leaving OSM grass slivers and footway ribbons as a flat
 * band in front of the wall. This strip paves from the wall base (tucked 10 m behind
 * the wall line) out 60 m across the necropolis/Mausoleum terrace.
 */
const WALL_STRIP: [number, number][] = [[30, 147], [269, 357], [305, 468]];
const WALL_STRIP_BACK = 10;
const WALL_STRIP_WIDTH = 60;

/** NE (square-side) unit normal of a strip segment; picks the side facing the square. */
function stripNormal(ax: number, az: number, bx: number, bz: number): [number, number] {
  const dx = bx - ax, dz = bz - az; const len = Math.hypot(dx, dz) || 1;
  let nx = dz / len, nz = -dx / len;
  // Reference point inside Red Square; the normal must point towards it.
  const mx = (ax + bx) / 2, mz = (az + bz) / 2;
  if (nx * (230 - mx) + nz * (240 - mz) < 0) { nx = -nx; nz = -nz; }
  return [nx, nz];
}

/** True inside the granite strip along the Kremlin wall between the wall and the square. */
export function inKremlinWallStrip(x: number, z: number): boolean {
  for (let i = 0; i < WALL_STRIP.length - 1; i++) {
    const a = WALL_STRIP[i], b = WALL_STRIP[i + 1];
    const dx = b[0] - a[0], dz = b[1] - a[1]; const l2 = dx * dx + dz * dz;
    const t = l2 > 1e-9 ? ((x - a[0]) * dx + (z - a[1]) * dz) / l2 : 0;
    if (t < 0 || t > 1) continue;
    const qx = a[0] + dx * t, qz = a[1] + dz * t;
    const n = stripNormal(a[0], a[1], b[0], b[1]);
    const signed = (x - qx) * n[0] + (z - qz) * n[1];
    if (signed >= -WALL_STRIP_BACK && signed <= WALL_STRIP_WIDTH) return true;
  }
  return false;
}

// ------------------------------------------------------------------ GUM arcade strip
/**
 * Sidewalk strip between the GUM SW facade and the OSM Red Square pedestrian polygon.
 * The relation 1577673 outer ring stops ~8-10 m short of the arcade, leaving a flat
 * beige band at the foot of GUM (visible from the mausoleum/north views). Pave from
 * 2 m inside the arcade line (hidden under the building) out 20 m across the gap;
 * overlaps the OSM paving slightly with the same texture/UV so no seam shows.
 */
const GUM_STRIP_A: [number, number] = [133.9, 71.6];
const GUM_STRIP_B: [number, number] = [296.5, 223.8];
const GUM_STRIP_BACK = 2;
const GUM_STRIP_OUT = 20;

function gumStripNormal(): [number, number] {
  return stripNormal(GUM_STRIP_A[0], GUM_STRIP_A[1], GUM_STRIP_B[0], GUM_STRIP_B[1]);
}

/** True inside the granite strip that joins the square paving to the GUM arcade. */
export function inGumStrip(x: number, z: number): boolean {
  const ax = GUM_STRIP_A[0], az = GUM_STRIP_A[1];
  const dx = GUM_STRIP_B[0] - ax, dz = GUM_STRIP_B[1] - az; const l2 = dx * dx + dz * dz;
  const t = l2 > 1e-9 ? ((x - ax) * dx + (z - az) * dz) / l2 : 0;
  if (t < 0 || t > 1) return false;
  const qx = ax + dx * t, qz = az + dz * t;
  const n = gumStripNormal();
  const signed = (x - qx) * n[0] + (z - qz) * n[1];
  return signed >= -GUM_STRIP_BACK && signed <= GUM_STRIP_OUT;
}

const OVERLAY_LIFT = 0.004;
const TILE_M = 6; // metres per cobble texture repeat
const TEX_SIZE = 1024;
const ROWS = 64; // 9.375 cm rows
const COLS = 32; // 18.75 cm setts, running bond
const ROW_H = TEX_SIZE / ROWS;
const COL_W = TEX_SIZE / COLS;
const SUBDIVIDE_M = 12; // max triangle edge for terrain fit
const AXIS_ANGLE = Math.atan2(170, 150); // square long axis (NW -> SE), ~48.6°

const BOUNDS = (() => {
  let minX = Infinity, maxX = -Infinity, minZ = Infinity, maxZ = -Infinity;
  for (const [x, z] of RED_SQUARE_OUTER) {
    minX = Math.min(minX, x); maxX = Math.max(maxX, x);
    minZ = Math.min(minZ, z); maxZ = Math.max(maxZ, z);
  }
  return { minX, maxX, minZ, maxZ };
})();

// ------------------------------------------------------------------ helpers

function hash2(x: number, y: number, salt: number): number {
  let h = Math.imul(x | 0, 374761393) ^ Math.imul(y | 0, 668265263) ^ Math.imul(salt | 0, 2147483647);
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}

function smoothstep(a: number, b: number, x: number): number {
  const t = Math.min(1, Math.max(0, (x - a) / (b - a)));
  return t * t * (3 - 2 * t);
}

/** Smooth value noise in [0,1) on an integer lattice; periodic not required. */
function valueNoise(x: number, y: number, salt: number): number {
  const ix = Math.floor(x), iy = Math.floor(y);
  const fx = x - ix, fy = y - iy;
  const ux = fx * fx * (3 - 2 * fx), uy = fy * fy * (3 - 2 * fy);
  const a = hash2(ix, iy, salt), b = hash2(ix + 1, iy, salt);
  const c = hash2(ix, iy + 1, salt), d = hash2(ix + 1, iy + 1, salt);
  return (a + (b - a) * ux) * (1 - uy) + (c + (d - c) * ux) * uy;
}

function fbm(x: number, y: number, salt: number, octaves = 4): number {
  let v = 0, amp = 0.5, f = 1, norm = 0;
  for (let i = 0; i < octaves; i++) {
    v += amp * valueNoise(x * f, y * f, salt + i * 17);
    norm += amp; amp *= 0.5; f *= 2.03;
  }
  return v / norm;
}

function polyArea(ring: Ring): number {
  let a = 0;
  for (let i = 0, j = ring.length - 1; i < ring.length; j = i++) a += ring[j][0] * ring[i][1] - ring[i][0] * ring[j][1];
  return a * 0.5;
}

export function pointInRing(x: number, z: number, ring: Ring): boolean {
  let inside = false;
  for (let i = 0, j = ring.length - 1; i < ring.length; j = i++) {
    const xi = ring[i][0], zi = ring[i][1], xj = ring[j][0], zj = ring[j][1];
    if ((zi > z) !== (zj > z) && x < ((xj - xi) * (z - zi)) / (zj - zi) + xi) inside = !inside;
  }
  return inside;
}

export function pointInRedSquare(x: number, z: number): boolean {
  if (!pointInRing(x, z, RED_SQUARE_OUTER)) return false;
  for (const h of RED_SQUARE_HOLES) if (pointInRing(x, z, h)) return false;
  return true;
}

function distToSegment(px: number, pz: number, ax: number, az: number, bx: number, bz: number): number {
  const dx = bx - ax, dz = bz - az; const l2 = dx * dx + dz * dz;
  let t = l2 > 1e-9 ? ((px - ax) * dx + (pz - az) * dz) / l2 : 0;
  t = Math.max(0, Math.min(1, t));
  return Math.hypot(px - (ax + dx * t), pz - (az + dz * t));
}

function distToRings(x: number, z: number): number {
  let d = Infinity;
  const visit = (ring: Ring): void => {
    for (let i = 0; i < ring.length; i++) {
      const a = ring[i], b = ring[(i + 1) % ring.length];
      d = Math.min(d, distToSegment(x, z, a[0], a[1], b[0], b[1]));
    }
  };
  visit(RED_SQUARE_OUTER); for (const h of RED_SQUARE_HOLES) visit(h);
  return d;
}

// ------------------------------------------------------------- textures

interface PavingTextures { map: THREE.DataTexture; normalMap: THREE.DataTexture; roughnessMap: THREE.DataTexture; }

/**
 * Generates the three 1024² granite-sett maps. Pure + deterministic: only uses
 * integer hashes, so it also runs in Node unit tests.
 */
export function generatePavingTextures(): PavingTextures {
  const n = TEX_SIZE * TEX_SIZE;
  const mapData = new Uint8Array(n * 4);
  const roughData = new Uint8Array(n * 4);
  const heights = new Float32Array(n);

  // Granite palette in sRGB [r,g,b] — warm-grey Moscow setts.
  const palette: [number, number, number][] = [
    [120, 113, 102], [128, 121, 109], [112, 106, 97], [134, 126, 114],
    [104, 98, 90], [124, 114, 102], [138, 130, 118], [96, 91, 86],
    [126, 116, 104], [116, 110, 102],
  ];

  // Irregular running rows of granite setts: each row is partitioned into
  // 9.4–20 cm long stones (16–34 px) with a per-row random phase, periodic in x
  // so the 6 m tile repeats seamlessly but never reads as a brick grid.
  const MINW = 16, MAXW = 34;
  const colOf = new Int16Array(ROWS * TEX_SIZE);
  const lxOf = new Uint16Array(ROWS * TEX_SIZE);
  const bwOf = new Uint16Array(ROWS * TEX_SIZE);
  for (let r = 0; r < ROWS; r++) {
    const widths: number[] = [];
    let x = 0, k = 0;
    while (TEX_SIZE - x > MAXW + MINW) {
      let w = MINW + Math.floor(hash2(r, k, 401) * (MAXW - MINW + 1));
      if (TEX_SIZE - (x + w) < MINW) w = TEX_SIZE - x - MINW;
      if (w < MINW) w = MINW;
      widths.push(w); x += w; k++;
    }
    widths.push(TEX_SIZE - x);
    const offset = Math.floor(hash2(r, 3, 211) * TEX_SIZE);
    let cx = 0;
    for (let b = 0; b < widths.length; b++) {
      const w = widths[b];
      for (let i = 0; i < w; i++) {
        const xa = (offset + cx + i) % TEX_SIZE;
        const idx = r * TEX_SIZE + xa;
        colOf[idx] = b; lxOf[idx] = i; bwOf[idx] = w;
      }
      cx += w;
    }
  }

  for (let y = 0; y < TEX_SIZE; y++) {
    const row = Math.floor(y / ROW_H);
    const ly = y - row * ROW_H;
    // Slight row-to-row tonal drift (real setts came from different batches).
    const rowDrift = (hash2(row, 7, 91) - 0.5) * 8;
    for (let x = 0; x < TEX_SIZE; x++) {
      const ridx = row * TEX_SIZE + x;
      const col = colOf[ridx];
      const lx = lxOf[ridx];
      const bw = bwOf[ridx];
      const idx = y * TEX_SIZE + x;

      // Slight raggedness of the hand-cut joints.
      const ragged = (hash2(col * 131 + row, 71, 409) - 0.5) * 1.4;
      const edge = Math.min(lx, bw - 1 - lx, ly, ROW_H - 1 - ly) + ragged; // px from block boundary
      const jointW = 1.15;
      const joint = smoothstep(jointW - 0.55, jointW + 0.55, edge); // 0 in joint, 1 on stone
      const bevel = smoothstep(0.8, 3.6, edge);

      const h1 = hash2(col + row * 131, row, 11), h2 = hash2(col + row * 131, row, 23), h3 = hash2(col + row * 131, row, 37), h4 = hash2(col + row * 131, row, 53);
      const pal = palette[Math.floor(h1 * palette.length) % palette.length];
      const tone = 0.94 + h2 * 0.12;

      // Per-pixel granite grain + a medium mottle so stones are not flat fills.
      const grain = (hash2(x, y, 5) - 0.5) * 10;
      const mottle = (valueNoise(x / 7.5, y / 7.5, 71 + ((col * 31 + row * 17) & 1023)) - 0.5) * 13;
      const crystal = hash2(x, y, 97) > 0.972 ? 14 : 0;

      let r = pal[0] * tone + rowDrift + grain + mottle + crystal;
      let g = pal[1] * tone + rowDrift + grain + mottle + crystal;
      let b = pal[2] * tone + rowDrift + grain + mottle + crystal - 3;
      // Joints: dark, damp mortar/dirt.
      const jr = 47 + grain * 0.35, jg = 44 + grain * 0.35, jb = 40 + grain * 0.35;
      r = jr + (r - jr) * joint; g = jg + (g - jg) * joint; b = jb + (b - jb) * joint;
      mapData[idx * 4] = Math.max(0, Math.min(255, r));
      mapData[idx * 4 + 1] = Math.max(0, Math.min(255, g));
      mapData[idx * 4 + 2] = Math.max(0, Math.min(255, b));
      mapData[idx * 4 + 3] = 255;

      // Photoreal roughness: mostly rough granite, a few rain-polished setts, rough joints.
      const polished = h3 > 0.90 ? 0.5 : 0.74 + h4 * 0.18;
      const rough = 0.96 + (polished - 0.96) * bevel;
      const rv = Math.round(Math.max(0, Math.min(1, rough)) * 255);
      roughData[idx * 4] = rv; roughData[idx * 4 + 1] = rv; roughData[idx * 4 + 2] = rv; roughData[idx * 4 + 3] = 255;

      // Relief: flat-ish rounded stone tops, bevels down to the joints.
      const top = 0.72 + h4 * 0.28;
      const micro = (hash2(x, y, 61) - 0.5) * 0.05;
      heights[idx] = 0.18 + joint * bevel * top + micro;
    }
  }

  // Normal map from finite differences of the height field.
  const normData = new Uint8Array(n * 4);
  const strength = 2.4;
  for (let y = 0; y < TEX_SIZE; y++) {
    const y0 = (y + TEX_SIZE - 1) % TEX_SIZE, y1 = (y + 1) % TEX_SIZE;
    for (let x = 0; x < TEX_SIZE; x++) {
      const x0 = (x + TEX_SIZE - 1) % TEX_SIZE, x1 = (x + 1) % TEX_SIZE;
      // Repeating texture: seams must wrap, so sample with modulo.
      const dx = (heights[y * TEX_SIZE + x1] - heights[y * TEX_SIZE + x0]) * strength;
      const dy = (heights[y1 * TEX_SIZE + x] - heights[y0 * TEX_SIZE + x]) * strength;
      let nx = -dx, ny = -dy, nz = 1;
      const il = 1 / Math.hypot(nx, ny, nz); nx *= il; ny *= il; nz *= il;
      const idx = (y * TEX_SIZE + x) * 4;
      normData[idx] = Math.round((nx * 0.5 + 0.5) * 255);
      normData[idx + 1] = Math.round((ny * 0.5 + 0.5) * 255);
      normData[idx + 2] = Math.round((nz * 0.5 + 0.5) * 255);
      normData[idx + 3] = 255;
    }
  }

  const make = (data: Uint8Array, srgb: boolean): THREE.DataTexture => {
    const t = new THREE.DataTexture(data, TEX_SIZE, TEX_SIZE, THREE.RGBAFormat, THREE.UnsignedByteType);
    t.wrapS = THREE.RepeatWrapping; t.wrapT = THREE.RepeatWrapping;
    t.magFilter = THREE.LinearFilter; t.minFilter = THREE.LinearMipmapLinearFilter;
    t.generateMipmaps = true; t.anisotropy = 8;
    if (srgb) t.colorSpace = THREE.SRGBColorSpace;
    t.needsUpdate = true;
    return t;
  };
  return { map: make(mapData, true), normalMap: make(normData, false), roughnessMap: make(roughData, false) };
}

// ------------------------------------------------------------- macro overlay

const OVERLAY_SIZE = 512;
interface OverlayData { data: Uint8Array; width: number; height: number; }

/** Non-repeating contact shading, trodden lane and stains over the square bbox. */
export function generateMacroOverlay(outsideOnly: boolean = false): OverlayData {
  const W = OVERLAY_SIZE, H = OVERLAY_SIZE;
  const data = new Uint8Array(W * H * 4);
  const spanX = BOUNDS.maxX - BOUNDS.minX, spanZ = BOUNDS.maxZ - BOUNDS.minZ;
  // Central walking axis from NW (Historical Museum) to SE (St Basil's side).
  const ax0x = 150, ax0z = 110, ax1x = 345, ax1z = 400;
  const alx = ax1x - ax0x, alz = ax1z - ax0z, al2 = alx * alx + alz * alz;

  for (let py = 0; py < H; py++) {
    const z = BOUNDS.minZ + (py + 0.5) / H * spanZ;
    for (let px = 0; px < W; px++) {
      const x = BOUNDS.minX + (px + 0.5) / W * spanX;
      const idx = (py * W + px) * 4;
      const inside = pointInRedSquare(x, z);
      // Default: macro overlay only over the OSM square polygon. outsideOnly: complementary
      // mask for the apron strips (GUM arcade / wall strip / St Basil) so overlays never stack.
      if (outsideOnly ? inside : !inside) { data[idx + 3] = 0; continue; }

      // Contact shade near walls/edges: 5–7 m falloff, darker along the north-east (GUM) side.
      const d = distToRings(x, z);
      const contact = 1 - smoothstep(0.4, 7.5, d);
      // Micro-occlusion in joints/pits baked as gentle grime (fbm, two scales).
      const grime = fbm(x / 26, z / 26, 301, 3);
      const patch = fbm(x / 7, z / 7, 419, 2);

      // Trodden lane: slightly lighter, slightly polished-looking wear along the axis.
      const t = Math.max(0, Math.min(1, ((x - ax0x) * alx + (z - ax0z) * alz) / al2));
      const qx = ax0x + alx * t, qz = ax0z + alz * t;
      const laneDist = Math.hypot(x - qx, z - qz);
      const lane = (1 - smoothstep(8, 34, laneDist)) * smoothstep(0, 0.12, t) * (1 - smoothstep(0.88, 1, t));

      // Compose one RGBA overlay: dark grime/contact (rgb dark), wear lane (rgb warm light).
      const dark = contact * 0.72 + (grime > 0.54 ? (grime - 0.54) * 0.9 : 0) + (patch > 0.62 ? (patch - 0.62) * 0.45 : 0);
      const light = lane * 0.16 + (patch < 0.36 ? (0.36 - patch) * 0.3 : 0);

      let r = 34, g = 30, b = 26, a = Math.min(0.7, dark);
      if (light > 0 && light >= dark * 0.5) {
        // Warm sunlit / worn granite along the lane: blend toward pale stone.
        r = 200; g = 190; b = 172; a = Math.min(0.32, light);
      }
      data[idx] = r; data[idx + 1] = g; data[idx + 2] = b; data[idx + 3] = Math.round(a * 255);
    }
  }
  return { data, width: W, height: H };
}

// ------------------------------------------------------------- geometry

type Tri = [number, number, number];

/** Triangulate the outer ring with holes, then subdivide long edges so the surface follows terrain. */
export function triangulateRedSquare(): { pts: [number, number][]; tris: Tri[] } {
  const outer = RED_SQUARE_OUTER.map(p => [p[0], p[1]] as [number, number]);
  const holeRings = RED_SQUARE_HOLES.map(h => h.map(p => [p[0], p[1]] as [number, number]));
  // THREE.ShapeUtils expects a consistently-oriented contour and opposite holes.
  const ensureCCW = (r: [number, number][]): [number, number][] => (polyArea(r) < 0 ? r.slice().reverse() : r);
  const ensureCW = (r: [number, number][]): [number, number][] => (polyArea(r) > 0 ? r.slice().reverse() : r);
  const contour = ensureCCW(outer);
  const holes = holeRings.map(ensureCW);
  const cv = contour.map(p => new THREE.Vector2(p[0], p[1]));
  const hv = holes.map(h => h.map(p => new THREE.Vector2(p[0], p[1])));
  let faces: number[][] = [];
  try { faces = THREE.ShapeUtils.triangulateShape(cv, hv); } catch { faces = []; }
  const allPts: [number, number][] = contour.concat(...holes);
  if (!faces.length) {
    // Fallback: fan of the outer ring (holes ignored, still renders).
    for (let i = 1; i < contour.length - 1; i++) faces.push([0, i, i + 1]);
  }
  const tris: Tri[] = [];
  for (const f of faces) {
    const a = allPts[f[0]], b = allPts[f[1]], c = allPts[f[2]];
    if (a && b && c) tris.push([a[0], a[1], b[0], b[1], c[0], c[1]] as unknown as Tri);
  }
  // Subdivide for terrain fit, sharing midpoints through a cache.
  const midCache = new Map<string, [number, number]>();
  const midpoint = (a: [number, number], b: [number, number]): [number, number] => {
    const k = a[0] < b[0] || (a[0] === b[0] && a[1] <= b[1]) ? `${a[0]},${a[1]}|${b[0]},${b[1]}` : `${b[0]},${b[1]}|${a[0]},${a[1]}`;
    let m = midCache.get(k);
    if (!m) { m = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2]; midCache.set(k, m); }
    return m;
  };
  let queue: [number, number, number, number, number, number][] = tris as unknown as [number, number, number, number, number, number][];
  const out: [number, number, number, number, number, number][] = [];
  const maxLen = SUBDIVIDE_M;
  while (queue.length) {
    const t = queue.pop()!;
    const a: [number, number] = [t[0], t[1]], b: [number, number] = [t[2], t[3]], c: [number, number] = [t[4], t[5]];
    const ab = Math.hypot(a[0] - b[0], a[1] - b[1]), bc = Math.hypot(b[0] - c[0], b[1] - c[1]), ca = Math.hypot(c[0] - a[0], c[1] - a[1]);
    if (Math.max(ab, bc, ca) > maxLen && out.length + queue.length < 20000) {
      const mab = midpoint(a, b), mbc = midpoint(b, c), mca = midpoint(c, a);
      queue.push(
        [a[0], a[1], mab[0], mab[1], mca[0], mca[1]],
        [mab[0], mab[1], b[0], b[1], mbc[0], mbc[1]],
        [mca[0], mca[1], mbc[0], mbc[1], c[0], c[1]],
        [mab[0], mab[1], mbc[0], mbc[1], mca[0], mca[1]],
      );
    } else out.push(t);
  }
  // Return as {pts, tris} for tests: build vertex list from unique rounded coords.
  const vmap = new Map<string, number>();
  const pts: [number, number][] = [];
  const itris: Tri[] = [];
  for (const t of out) {
    const ids: number[] = [];
    for (let k = 0; k < 3; k++) {
      const x = t[k * 2], z = t[k * 2 + 1];
      const key = x.toFixed(2) + ',' + z.toFixed(2);
      let id = vmap.get(key);
      if (id === undefined) { id = pts.length; vmap.set(key, id); pts.push([x, z]); }
      ids.push(id);
    }
    if (ids[0] !== ids[1] && ids[1] !== ids[2] && ids[0] !== ids[2]) itris.push([ids[0], ids[1], ids[2]]);
  }
  return { pts, tris: itris };
}

function buildGeometry(
  pts: [number, number][], tris: Tri[], terrain: TerrainSampler, lift: number,
  uvOf: (x: number, z: number) => [number, number],
): THREE.BufferGeometry {
  const pos = new Float32Array(pts.length * 3);
  const nor = new Float32Array(pts.length * 3);
  const uv = new Float32Array(pts.length * 2);
  for (let i = 0; i < pts.length; i++) {
    const [x, z] = pts[i];
    pos[i * 3] = x; pos[i * 3 + 1] = terrain.heightAt(x, z) + lift; pos[i * 3 + 2] = z;
    nor[i * 3 + 1] = 1;
    const [u, v] = uvOf(x, z); uv[i * 2] = u; uv[i * 2 + 1] = v;
  }
  // Winding: make sure each triangle faces up (+Y) for our x-east / z-south plane.
  const idx: number[] = [];
  for (const [a, b, c] of tris) {
    const ax = pts[a][0], az = pts[a][1], bx = pts[b][0], bz = pts[b][1], cx = pts[c][0], cz = pts[c][1];
    // Top face normal +Y requires clockwise order when viewed from above with x right, z down:
    // (b-a) x (c-a) has y component = (bz-az)*(cx-ax) - (bx-ax)*(cz-az); flip if negative.
    const cross = (bz - az) * (cx - ax) - (bx - ax) * (cz - az);
    if (cross >= 0) idx.push(a, b, c); else idx.push(a, c, b);
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  g.setAttribute('normal', new THREE.BufferAttribute(nor, 3));
  g.setAttribute('uv', new THREE.BufferAttribute(uv, 2));
  g.setIndex(idx);
  g.computeBoundingSphere(); g.computeBoundingBox();
  return g;
}

// ------------------------------------------------------------- materials / entry

let sharedPaving: THREE.MeshStandardMaterial | null = null;
let sharedOverlay: THREE.MeshBasicMaterial | null = null;
let sharedApronOverlay: THREE.MeshBasicMaterial | null = null;
let sharedTextures: PavingTextures | null = null;
let sharedTri: { pts: [number, number][]; tris: Tri[] } | null = null;

export function getRedSquareTriangulation(): { pts: [number, number][]; tris: Tri[] } {
  if (!sharedTri) sharedTri = triangulateRedSquare();
  return sharedTri;
}

function pavingMaterial(): THREE.MeshStandardMaterial {
  if (!sharedPaving) {
    sharedTextures = generatePavingTextures();
    sharedPaving = new THREE.MeshStandardMaterial({
      map: sharedTextures.map,
      normalMap: sharedTextures.normalMap,
      normalScale: new THREE.Vector2(1.0, 1.0),
      roughnessMap: sharedTextures.roughnessMap,
      roughness: 1.0,
      metalness: 0.0,
      color: 0xffffff,
      dithering: true,
    });
    sharedPaving.name = 'red_square_paving';
  }
  return sharedPaving;
}

function overlayMaterial(outsideOnly: boolean = false): THREE.MeshBasicMaterial {
  if (outsideOnly) {
    if (!sharedApronOverlay) {
      const ov = generateMacroOverlay(true);
      const t = new THREE.DataTexture(ov.data, ov.width, ov.height, THREE.RGBAFormat, THREE.UnsignedByteType);
      t.magFilter = THREE.LinearFilter; t.minFilter = THREE.LinearMipmapLinearFilter; t.generateMipmaps = true;
      t.colorSpace = THREE.SRGBColorSpace; t.needsUpdate = true;
      sharedApronOverlay = new THREE.MeshBasicMaterial({
        map: t, transparent: true, depthWrite: false, toneMapped: true,
        polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2,
      });
      sharedApronOverlay.name = 'red_square_apron_macro';
      sharedApronOverlay.userData.sharedOverlayTexture = t;
    }
    return sharedApronOverlay;
  }
  if (!sharedOverlay) {
    const ov = generateMacroOverlay();
    const t = new THREE.DataTexture(ov.data, ov.width, ov.height, THREE.RGBAFormat, THREE.UnsignedByteType);
    t.magFilter = THREE.LinearFilter; t.minFilter = THREE.LinearMipmapLinearFilter; t.generateMipmaps = true;
    t.colorSpace = THREE.SRGBColorSpace; t.needsUpdate = true;
    sharedOverlay = new THREE.MeshBasicMaterial({
      map: t, transparent: true, depthWrite: false, toneMapped: true,
      polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2,
    });
    sharedOverlay.name = 'red_square_paving_macro';
    sharedOverlay.userData.sharedOverlayTexture = t;
  }
  return sharedOverlay;
}

export interface RedSquarePaving { group: THREE.Group; triangles: number; stats: { triangles: number; vertices: number } }
export interface RingPoly { o: Ring }

/** Build the granite apron around Saint Basil's podium + the Красная площадь loop road corridor. */
export function buildApronGeometry(
  terrain: TerrainSampler, uvCobble: (x: number, z: number) => [number, number],
  water: ReadonlyArray<RingPoly> = [], lift: number = APRON_LIFT,
): THREE.BufferGeometry {
  const pos: number[] = [], nor: number[] = [], uv: number[] = [], idx: number[] = [];
  let vcount = 0;
  const addVert = (x: number, z: number): number => {
    const i = vcount++;
    pos.push(x, terrain.heightAt(x, z) + lift, z); nor.push(0, 1, 0);
    const [u, v] = uvCobble(x, z); uv.push(u, v);
    return i;
  };
  // OSM grass polygons inside the apron (small slivers around the podium) are paved
  // over: this terrace is granite in reality. Only water bodies are left uncovered.
  const blocked = (x: number, z: number): boolean => {
    for (const w of water) if (w.o.length >= 3 && pointInRing(x, z, w.o)) return true;
    return false;
  };
  const addTri = (ax: number, az: number, bx: number, bz: number, cx: number, cz: number): void => {
    const mx = (ax + bx + cx) / 3, mz = (az + bz + cz) / 3;
    if (blocked(mx, mz)) return;
    const cross = (bz - az) * (cx - ax) - (bx - ax) * (cz - az);
    const a = addVert(ax, az);
    const b = addVert(bx, bz);
    const c = addVert(cx, cz);
    if (cross >= 0) idx.push(a, b, c); else idx.push(a, c, b);
  };

  // 1) Annulus around the cathedral podium (inner radius tucked under the podium).
  const SEG = 96, RINGS = 10;
  const cx = ST_BASIL_CENTER[0], cz = ST_BASIL_CENTER[1];
  const ringPt = (ri: number, si: number): [number, number] => {
    const r = APRON_INNER + (APRON_OUTER - APRON_INNER) * (ri / RINGS);
    const a = ((si % SEG) / SEG) * Math.PI * 2;
    return [cx + r * Math.cos(a), cz + r * Math.sin(a)];
  };
  for (let ri = 0; ri < RINGS; ri++) for (let si = 0; si < SEG; si++) {
    const a = ringPt(ri, si), b = ringPt(ri, si + 1), c = ringPt(ri + 1, si + 1), d = ringPt(ri + 1, si);
    addTri(a[0], a[1], b[0], b[1], c[0], c[1]);
    addTri(a[0], a[1], c[0], c[1], d[0], d[1]);
  }

  // 2) Mitered corridor along the road loop that borders the cathedral on the north/east.
  const pts = APRON_CORRIDOR;
  const L: [number, number][] = [], R: [number, number][] = [];
  for (let i = 0; i < pts.length; i++) {
    const p = pts[i], a = pts[Math.max(0, i - 1)], b = pts[Math.min(pts.length - 1, i + 1)];
    let dx = b[0] - a[0], dz = b[1] - a[1]; const dl = Math.hypot(dx, dz) || 1; dx /= dl; dz /= dl;
    let nx = dz, nz = -dx;
    if (i > 0 && i < pts.length - 1) {
      const dx2 = pts[i + 1][0] - p[0], dz2 = pts[i + 1][1] - p[1]; const dl2 = Math.hypot(dx2, dz2) || 1;
      const nx2 = dz2 / dl2, nz2 = -dx2 / dl2;
      let mx = nx + nx2, mz = nz + nz2; const ml = Math.hypot(mx, mz);
      if (ml > 1e-4) { mx /= ml; mz /= ml; const dot = Math.max(0.35, mx * nx + mz * nz); nx = mx / dot; nz = mz / dot; }
    }
    L.push([p[0] + nx * CORRIDOR_HALF, p[1] + nz * CORRIDOR_HALF]);
    R.push([p[0] - nx * CORRIDOR_HALF, p[1] - nz * CORRIDOR_HALF]);
  }
  for (let i = 0; i < pts.length - 1; i++) {
    addTri(L[i][0], L[i][1], R[i][0], R[i][1], R[i + 1][0], R[i + 1][1]);
    addTri(L[i][0], L[i][1], R[i + 1][0], R[i + 1][1], L[i + 1][0], L[i + 1][1]);
  }

  // 3) Granite strip along the eastern Kremlin wall (necropolis / Mausoleum terrace).
  const stripLine: [number, number][] = [];
  for (let i = 0; i < WALL_STRIP.length - 1; i++) {
    const a = WALL_STRIP[i], b = WALL_STRIP[i + 1];
    const len = Math.hypot(b[0] - a[0], b[1] - a[1]); const n = Math.max(1, Math.round(len / 6));
    for (let k = 0; k < n; k++) stripLine.push([a[0] + (b[0] - a[0]) * (k / n), a[1] + (b[1] - a[1]) * (k / n)]);
  }
  stripLine.push(WALL_STRIP[WALL_STRIP.length - 1]);
  const SRINGS = 12;
  const grid: [number, number][][] = [];
  const snorm = stripLine.map((p, i) => {
    const a = stripLine[Math.max(0, i - 1)], b = stripLine[Math.min(stripLine.length - 1, i + 1)];
    return stripNormal(a[0], a[1], b[0], b[1]);
  });
  for (let i = 0; i < stripLine.length; i++) {
    const row: [number, number][] = [];
    for (let j = 0; j <= SRINGS; j++) {
      const off = -WALL_STRIP_BACK + (WALL_STRIP_WIDTH + WALL_STRIP_BACK) * (j / SRINGS);
      row.push([stripLine[i][0] + snorm[i][0] * off, stripLine[i][1] + snorm[i][1] * off]);
    }
    grid.push(row);
  }
  for (let i = 0; i < grid.length - 1; i++) for (let j = 0; j < SRINGS; j++) {
    const a = grid[i][j], b = grid[i + 1][j], c = grid[i + 1][j + 1], d = grid[i][j + 1];
    addTri(a[0], a[1], b[0], b[1], c[0], c[1]);
    addTri(a[0], a[1], c[0], c[1], d[0], d[1]);
  }

  // 4) Granite strip joining the square to the GUM arcade (closes the bare band
  // between the OSM polygon NE edge and the GUM SW facade).
  {
    const gdx = GUM_STRIP_B[0] - GUM_STRIP_A[0], gdz = GUM_STRIP_B[1] - GUM_STRIP_A[1];
    const glen = Math.hypot(gdx, gdz); const gn = Math.max(1, Math.round(glen / 6));
    const gnorm = gumStripNormal();
    const GRINGS = 6;
    const gg: [number, number][][] = [];
    for (let i = 0; i <= gn; i++) {
      const t = i / gn;
      const px = GUM_STRIP_A[0] + gdx * t, pz = GUM_STRIP_A[1] + gdz * t;
      const row: [number, number][] = [];
      for (let j = 0; j <= GRINGS; j++) {
        const off = -GUM_STRIP_BACK + (GUM_STRIP_OUT + GUM_STRIP_BACK) * (j / GRINGS);
        row.push([px + gnorm[0] * off, pz + gnorm[1] * off]);
      }
      gg.push(row);
    }
    for (let i = 0; i < gg.length - 1; i++) for (let j = 0; j < GRINGS; j++) {
      const a = gg[i][j], b = gg[i + 1][j], c = gg[i + 1][j + 1], d = gg[i][j + 1];
      addTri(a[0], a[1], b[0], b[1], c[0], c[1]);
      addTri(a[0], a[1], c[0], c[1], d[0], d[1]);
    }
  }

  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3));
  g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
  g.setIndex(idx); g.computeBoundingSphere(); g.computeBoundingBox();
  return g;
}

/**
 * Build the Red Square paving group (cobblestone mesh + macro overlay + St Basil
 * apron) in world coordinates. Intended for tile 0_0, which covers the whole square.
 */
export function buildRedSquarePaving(
  terrain: TerrainSampler, water: ReadonlyArray<RingPoly> = [],
): THREE.Group {
  const group = new THREE.Group();
  group.name = 'red_square_paving';
  const { pts, tris } = getRedSquareTriangulation();
  const cos = Math.cos(AXIS_ANGLE), sin = Math.sin(AXIS_ANGLE);
  // Rotate cobble rows onto the square's long axis, repeated every TILE_M metres.
  const uvCobble = (x: number, z: number): [number, number] => {
    const s = x * cos + z * sin, t = -x * sin + z * cos;
    return [s / TILE_M, t / TILE_M];
  };
  const cobble = new THREE.Mesh(buildGeometry(pts, tris, terrain, PAVING_LIFT, uvCobble), pavingMaterial());
  cobble.name = 'red_square_cobble'; cobble.receiveShadow = true; cobble.castShadow = false;
  group.add(cobble);

  const spanX = BOUNDS.maxX - BOUNDS.minX, spanZ = BOUNDS.maxZ - BOUNDS.minZ;
  const uvMacro = (x: number, z: number): [number, number] => [
    (x - BOUNDS.minX) / spanX, (z - BOUNDS.minZ) / spanZ,
  ];
  const overlay = new THREE.Mesh(buildGeometry(pts, tris, terrain, PAVING_LIFT + OVERLAY_LIFT, uvMacro), overlayMaterial());
  overlay.name = 'red_square_cobble_macro'; overlay.renderOrder = 1;
  group.add(overlay);

  const apron = new THREE.Mesh(buildApronGeometry(terrain, uvCobble, water), pavingMaterial());
  apron.name = 'red_square_apron_stbasil'; apron.receiveShadow = true; apron.castShadow = false;
  group.add(apron);
  // Same macro overlay (contact AO / trodden lane / grime) over the apron strips so the
  // GUM-arcade, Kremlin-wall and St Basil aprons match the cobble square seamlessly.
  const apronMacro = new THREE.Mesh(buildApronGeometry(terrain, uvMacro, water, APRON_LIFT + OVERLAY_LIFT), overlayMaterial(true));
  apronMacro.name = 'red_square_apron_macro'; apronMacro.renderOrder = 1;
  group.add(apronMacro);

  group.userData.redSquarePaving = { triangles: tris.length, vertices: pts.length };
  return group;
}

export function getRedSquareBounds(): { minX: number; maxX: number; minZ: number; maxZ: number } { return { ...BOUNDS }; }
