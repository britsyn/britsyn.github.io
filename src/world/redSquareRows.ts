/* BIKE MOSCOW 2.0 — Middle Trading Rows (Средние торговые ряды), east side of Red Square.
 *
 * Self-contained, original procedural model replacing the flat pink OSM extrusion of
 * tile 0_0 building #232 (and the overlapping #231). Russian Revival red-brick / white-stone
 * wholesale rows (1889–1893): two-tier arcaded facades with paired upper arches, pilasters,
 * white string courses and dentil cornices, keel gables, corner octagonal tent towers and a
 * central entrance pavilion. The building is a trapezoidal perimeter block matching the OSM
 * footprint (~198 x 111 m, long facade along Red Square) with four wings around a courtyard.
 *
 * Local frame: origin at the footprint bbox centre, +Z = long Red Square facade outward normal,
 * +X = along that facade (towards its south-east end). Placed via landmarks.ts data entry with
 * heading -0.948 rad so local +Z points WSW onto Red Square.
 *
 * Contract matches createLandmark(): returns THREE.Group centred on X/Z over the footprint,
 * grounded at y = 0, deterministic, with userData { kind, seed, scale, height, footprint, triangles }.
 */

import * as THREE from 'three';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';

const TAU = Math.PI * 2;
const PI = Math.PI;

export interface MiddleRowsOptions {
  seed?: number;
  scale?: number;
}

// ---------------------------------------------------------------- procedural textures (DOM only)

/** Near-white modulation texture so the material colour tints it. Tile = 2 m (repeat 0.5). */
function canvasTex(draw: (ctx: CanvasRenderingContext2D, S: number) => void, size = 256): THREE.Texture | null {
  if (typeof document === 'undefined') return null;
  const c = document.createElement('canvas'); c.width = c.height = size;
  const ctx = c.getContext('2d'); if (!ctx) return null;
  draw(ctx, size);
  const t = new THREE.CanvasTexture(c);
  t.wrapS = THREE.RepeatWrapping; t.wrapT = THREE.RepeatWrapping; t.repeat.set(0.5, 0.5);
  t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4;
  return t;
}

function texBrick(): THREE.Texture | null {
  return canvasTex((ctx, S) => {
    let seed = 0x51a7c0de;
    const rnd = (): number => { seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0; return seed / 4294967296; };
    ctx.fillStyle = 'rgb(222,222,222)'; ctx.fillRect(0, 0, S, S);
    const rows = 16, cols = 8, rh = S / rows, cw = S / cols;
    for (let r = 0; r < rows; r++) {
      const off = (r % 2) * cw * 0.5;
      for (let c = -1; c <= cols; c++) {
        const v = 232 + Math.round((rnd() - 0.5) * 36);
        ctx.fillStyle = `rgb(${v},${Math.round(v * 0.96)},${Math.round(v * 0.92)})`;
        ctx.fillRect(c * cw + off + 1, r * rh + 1, cw - 2, rh - 2);
      }
      ctx.fillStyle = 'rgba(150,150,150,0.55)';
      ctx.fillRect(0, r * rh, S, 1);
    }
    // subtle vertical joints + grain
    for (let r = 0; r < rows; r++) {
      const off = (r % 2) * cw * 0.5;
      ctx.fillStyle = 'rgba(170,170,170,0.45)';
      for (let c = 0; c <= cols; c++) ctx.fillRect(c * cw + off, r * rh, 1, rh);
    }
    for (let i = 0; i < 900; i++) {
      const g = 180 + Math.round(rnd() * 60);
      ctx.fillStyle = `rgba(${g},${g},${g},0.10)`;
      ctx.fillRect(rnd() * S, rnd() * S, 1 + rnd() * 2, 1);
    }
  });
}

function texStone(): THREE.Texture | null {
  return canvasTex((ctx, S) => {
    let seed = 0x2c1d39ab;
    const rnd = (): number => { seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0; return seed / 4294967296; };
    ctx.fillStyle = 'rgb(240,240,240)'; ctx.fillRect(0, 0, S, S);
    const rows = 6, rh = S / rows;
    for (let r = 0; r < rows; r++) {
      const cols = 3, cw = S / cols, off = (r % 2) * cw * 0.5;
      for (let c = -1; c <= cols; c++) {
        const v = 238 + Math.round((rnd() - 0.5) * 26);
        ctx.fillStyle = `rgb(${v},${v},${Math.round(v * 0.97)})`;
        ctx.fillRect(c * cw + off + 1, r * rh + 1, cw - 2, rh - 2);
      }
      ctx.fillStyle = 'rgba(165,160,150,0.5)'; ctx.fillRect(0, r * rh, S, 1);
    }
    for (let r = 0; r < rows; r++) {
      const off = (r % 2) * (S / 3) * 0.5;
      ctx.fillStyle = 'rgba(170,165,155,0.35)';
      for (let c = 0; c <= 3; c++) ctx.fillRect(c * (S / 3) + off, r * rh, 1, rh);
    }
    for (let i = 0; i < 700; i++) {
      const g = 190 + Math.round(rnd() * 55);
      ctx.fillStyle = `rgba(${g},${g},${g},0.10)`;
      ctx.fillRect(rnd() * S, rnd() * S, 2 + rnd() * 3, 2);
    }
  });
}

function texRoof(): THREE.Texture | null {
  return canvasTex((ctx, S) => {
    let seed = 0x77c0ffee;
    const rnd = (): number => { seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0; return seed / 4294967296; };
    ctx.fillStyle = 'rgb(236,236,236)'; ctx.fillRect(0, 0, S, S);
    const cols = 12, cw = S / cols;
    for (let c = 0; c < cols; c++) {
      const v = 230 + Math.round((rnd() - 0.5) * 22);
      ctx.fillStyle = `rgb(${v},${v},${v})`; ctx.fillRect(c * cw + 1, 0, cw - 2, S);
      ctx.fillStyle = 'rgba(140,140,140,0.5)'; ctx.fillRect(c * cw, 0, 1, S);
    }
    for (let i = 0; i < 500; i++) {
      const g = 190 + Math.round(rnd() * 50);
      ctx.fillStyle = `rgba(${g},${g},${g},0.10)`;
      ctx.fillRect(rnd() * S, rnd() * S, 3 + rnd() * 4, 1 + rnd() * 2);
    }
  });
}

const TEX_BRICK = texBrick();
const TEX_STONE = texStone();
const TEX_ROOF = texRoof();

// ---------------------------------------------------------------- materials

type PaintOpts = { roughness?: number; metalness?: number; map?: THREE.Texture | null };

const matCache = new Map<string, THREE.MeshStandardMaterial>();
function paint(name: string, color: number, o: PaintOpts = {}): THREE.MeshStandardMaterial {
  const hit = matCache.get(name);
  if (hit) return hit;
  const m = new THREE.MeshStandardMaterial({
    color,
    roughness: o.roughness ?? 0.88,
    metalness: o.metalness ?? 0,
  });
  if (o.map) m.map = o.map;
  m.name = name.startsWith('lm_') ? name : 'mtr_' + name;
  matCache.set(name, m);
  return m;
}

const M = {
  brick: paint('lm_brick', 0x9c4533, { roughness: 0.92, map: TEX_BRICK }),
  brickWarm: paint('lm_brickLight', 0xb35a41, { roughness: 0.91, map: TEX_BRICK }),
  brickDeep: paint('lm_brickDark', 0x7c3224, { roughness: 0.94, map: TEX_BRICK }),
  white: paint('lm_white', 0xf0e7d4, { roughness: 0.82, map: TEX_STONE }),
  whiteWarm: paint('lm_whiteWarm', 0xe2d5b9, { roughness: 0.86, map: TEX_STONE }),
  stoneGrey: paint('stoneGrey', 0x9a9488, { roughness: 0.9, map: TEX_STONE }),
  glass: paint('lm_window', 0x25323a, { roughness: 0.34, metalness: 0.28 }),
  shopGlass: paint('lm_windowWarm', 0x302f2a, { roughness: 0.38, metalness: 0.22 }),
  door: paint('door', 0x3c2a1d, { roughness: 0.72 }),
  bronze: paint('bronze', 0x4a3f32, { roughness: 0.55, metalness: 0.35 }),
  roofGreen: paint('lm_roofGreen', 0x3a6150, { roughness: 0.66, map: TEX_ROOF }),
  roofDark: paint('lm_roofDark', 0x2f4c41, { roughness: 0.7, map: TEX_ROOF }),
  gold: paint('gold', 0xd9ad4c, { roughness: 0.3, metalness: 0.55 }),
  goldLight: paint('goldLight', 0xf0cd76, { roughness: 0.28, metalness: 0.5 }),
  iron: paint('iron', 0x3f4346, { roughness: 0.6, metalness: 0.35 }),
  slate: paint('lm_slate', 0x3b4044, { roughness: 0.8, map: TEX_ROOF }),
};

type Mat = THREE.Material;

// ---------------------------------------------------------------- builder

class LayerBuilder {
  private layers = new Map<THREE.Material, THREE.BufferGeometry[]>();
  public triangles = 0;

  add(geo: THREE.BufferGeometry, material: THREE.Material): void {
    const g = geo.index ? geo.toNonIndexed() : geo;
    if (!g.getAttribute('normal')) g.computeVertexNormals();
    const bucket = this.layers.get(material);
    if (bucket) bucket.push(g); else this.layers.set(material, [g]);
    this.triangles += g.getAttribute('position').count / 3;
  }

  finish(name: string): THREE.Group {
    const group = new THREE.Group();
    group.name = 'landmark:' + name;
    for (const [material, geos] of this.layers) {
      const merged = mergeGeometries(geos, false);
      if (!merged) throw new Error('MiddleRows geometry merge failed');
      for (const g of geos) g.dispose();
      const mesh = new THREE.Mesh(merged, material);
      mesh.name = name + ':' + material.name;
      mesh.castShadow = true;
      mesh.receiveShadow = true;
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

// ---------------------------------------------------------------- primitives

function scaleBoxUV(g: THREE.BoxGeometry, w: number, h: number, d: number): void {
  // BoxGeometry face order: +X, -X, +Y, -Y, +Z, -Z; scale uv from 0..1 to metres.
  const uv = g.getAttribute('uv');
  if (!uv) return;
  const spans: Array<[number, number]> = [[d, h], [d, h], [w, d], [w, d], [w, h], [w, h]];
  for (let f = 0; f < 6; f++) for (let k = 0; k < 4; k++) {
    const i = f * 4 + k;
    uv.setXY(i, uv.getX(i) * spans[f][0], uv.getY(i) * spans[f][1]);
  }
  uv.needsUpdate = true;
}

function addBox(b: LayerBuilder, mat: Mat, w: number, h: number, d: number, x: number, y0: number, z: number, ry = 0): void {
  const g = new THREE.BoxGeometry(w, h, d);
  scaleBoxUV(g, w, h, d);
  if (ry !== 0) g.rotateY(ry);
  g.translate(x, y0 + h / 2, z);
  b.add(g, mat);
}

function addCyl(b: LayerBuilder, mat: Mat, rTop: number, rBot: number, h: number, x: number, y0: number, z: number, seg = 12): void {
  const g = new THREE.CylinderGeometry(rTop, rBot, h, seg, 1, false);
  const uv = g.getAttribute('uv');
  if (uv) {
    const circ = Math.max(0.5, TAU * Math.max(rTop, rBot));
    for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) * circ, uv.getY(i) * h);
    uv.needsUpdate = true;
  }
  g.translate(x, y0 + h / 2, z);
  b.add(g, mat);
}

function addCone(b: LayerBuilder, mat: Mat, r: number, h: number, x: number, y0: number, z: number, seg = 8): void {
  addCyl(b, mat, 0, r, h, x, y0, z, seg);
}

function addSphere(b: LayerBuilder, mat: Mat, r: number, x: number, y: number, z: number, ws = 14, hs = 8): void {
  const g = new THREE.SphereGeometry(r, ws, hs);
  g.translate(x, y, z);
  b.add(g, mat);
}

function addPyramid(b: LayerBuilder, mat: Mat, halfW: number, h: number, x: number, y0: number, z: number, ry = 0): void {
  const g = new THREE.ConeGeometry(halfW * Math.SQRT2, h, 4, 1);
  g.rotateY(PI / 4);
  if (ry !== 0) g.rotateY(ry);
  g.translate(x, y0 + h / 2, z);
  b.add(g, mat);
}

/** Triangular pitched roof, ridge along local X, centred at (x, y0, z). */
function addGableRoof(b: LayerBuilder, mat: Mat, width: number, depth: number, h: number, x: number, y0: number, z: number, ry = 0): void {
  const sh = new THREE.Shape();
  sh.moveTo(-depth / 2, 0);
  sh.lineTo(depth / 2, 0);
  sh.lineTo(0, h);
  sh.closePath();
  const g = new THREE.ExtrudeGeometry(sh, { depth: width, bevelEnabled: false, curveSegments: 1 });
  g.rotateY(PI / 2);
  g.translate(-width / 2, 0, 0);
  if (ry !== 0) g.rotateY(ry);
  g.translate(x, y0, z);
  b.add(g, mat);
}

/** Semi-circular arched opening shape with its bottom centre at (0, 0). */
function archGeo(w: number, h: number, depth: number, curve = 8): THREE.ExtrudeGeometry {
  const r = Math.min(w / 2, h);
  const sh = new THREE.Shape();
  sh.moveTo(-w / 2, 0);
  sh.lineTo(w / 2, 0);
  sh.lineTo(w / 2, h - r);
  sh.absarc(0, h - r, r, 0, PI, false);
  sh.lineTo(-w / 2, 0);
  return new THREE.ExtrudeGeometry(sh, { depth, bevelEnabled: false, curveSegments: curve });
}

function archAt(b: LayerBuilder, mat: Mat, w: number, h: number, x: number, y0: number, z: number, yaw = 0, depth = 0.45, curve = 8): void {
  const g = archGeo(w, h, depth, curve);
  if (yaw !== 0) g.rotateY(yaw);
  g.translate(x, y0, z);
  b.add(g, mat);
}

/** Arched opening with a pale stone surround and dark glazed fill, facing +Z before yaw. */
function addArchWindow(b: LayerBuilder, frameMat: Mat, paneMat: Mat, w: number, h: number, x: number, y0: number, z: number, yaw = 0): void {
  const nx = Math.sin(yaw), nz = Math.cos(yaw);
  archAt(b, frameMat, w + 0.78, h + 0.66, x, y0 - 0.24, z, yaw, 0.42);
  archAt(b, paneMat, w, h, x + nx * 0.33, y0, z + nz * 0.33, yaw, 0.16);
}

/** Keel (ogee) gable panel — the kokoshnik shape used above bays. */
function keelShape(w: number, h: number): THREE.Shape {
  const sh = new THREE.Shape();
  sh.moveTo(-w / 2, 0); sh.lineTo(w / 2, 0); sh.lineTo(w / 2, h * 0.34);
  sh.quadraticCurveTo(w * 0.45, h * 0.74, 0, h);
  sh.quadraticCurveTo(-w * 0.45, h * 0.74, -w / 2, h * 0.34);
  sh.closePath();
  return sh;
}

/** Single keel gable facing +Z before yaw, optional coloured inset. Origin at bottom centre. */
function addKeel(b: LayerBuilder, mat: Mat, innerMat: Mat | null, w: number, h: number, x: number, y0: number, z: number, yaw = 0, depth = 0.42): void {
  const base = new THREE.ExtrudeGeometry(keelShape(w, h), { depth, bevelEnabled: false, curveSegments: 8 });
  base.translate(0, 0, -depth / 2);
  if (yaw !== 0) base.rotateY(yaw);
  base.translate(x, y0, z);
  b.add(base, mat);
  if (innerMat) {
    const inner = new THREE.ExtrudeGeometry(keelShape(w * 0.64, h * 0.68), { depth: 0.18, bevelEnabled: false, curveSegments: 8 });
    inner.translate(0, h * 0.04, depth / 2 - 0.03);
    if (yaw !== 0) inner.rotateY(yaw);
    inner.translate(x, y0, z);
    b.add(inner, innerMat);
  }
}

// ---------------------------------------------------------------- footprint / facade helpers

type Pt = [number, number];

/** Outer footprint quadrilateral, local metres, matching OSM #232/#231 (centroid shifted by heading). */
const CORNERS: Pt[] = [
  [-95, 55],   // A: north end of Red Square facade
  [67, 55],    // B: south end of Red Square facade
  [99, -18],   // C: south-east corner
  [-99, -56],  // D: north-east/back corner
];
const WALL_T = 13.0;
const WALL_H = 12.2;

function wallFrame(a: Pt, c: Pt): { mx: number; mz: number; L: number; ux: number; uz: number; nx: number; nz: number; ry: number } {
  const dx = c[0] - a[0], dz = c[1] - a[1];
  const L = Math.hypot(dx, dz);
  const ux = dx / L, uz = dz / L;
  // Outward normal for the A->B->C->D winding: rotate u clockwise in (x,z).
  const nx = -uz, nz = ux;
  return { mx: (a[0] + c[0]) / 2, mz: (a[1] + c[1]) / 2, L, ux, uz, nx, nz, ry: Math.atan2(-uz, ux) };
}

interface FacadeOpts {
  bays: number;
  lowerW?: number;
  lowerH?: number;
  upperW?: number;
  upperH?: number;
  gableEvery?: number;
  doorBay?: number;
  skipBays?: number[];
}

/** Wall body + plinth/cornice + two-tier arched bays along one outer edge a->c. */
function addFacadeWall(b: LayerBuilder, a: Pt, c: Pt, opts: FacadeOpts): void {
  const { mx, mz, L, ux, uz, nx, nz, ry } = wallFrame(a, c);
  const yaw = Math.atan2(nx, nz);
  const inx = -nx, inz = -nz;
  const cx = mx + inx * WALL_T / 2, cz = mz + inz * WALL_T / 2;
  // Brick wall body
  addBox(b, M.brick, L, WALL_H, WALL_T, cx, 0, cz, ry);
  // White stone plinth, string course and projecting cornice on the outer face.
  const face = (w: number, h: number, d: number, off: number, y0: number, mat: Mat): void => {
    addBox(b, mat, w, h, d, mx + nx * off, y0, mz + nz * off, ry);
  };
  const depthOff = (off: number): number => off + WALL_T / 2; // box centre measured from outer face into wall
  face(L + 0.5, 1.35, 0.55, depthOff(0.18), 0.02, M.white);
  face(L + 0.6, 0.42, 0.5, depthOff(0.2), 6.85, M.white);
  face(L + 0.9, 0.55, 0.75, depthOff(0.28), WALL_H - 0.95, M.white);
  // Brick parapet + white cap above the cornice.
  face(L + 0.4, 0.95, 0.6, depthOff(0.12), WALL_H - 0.42, M.brickWarm);
  face(L + 0.7, 0.26, 0.8, depthOff(0.2), WALL_H + 0.53, M.white);
  // White dentils under the cornice.
  const dentStep = 1.55;
  for (let d = 1.2; d < L - 0.6; d += dentStep) {
    const px = a[0] + ux * d + nx * 0.36, pz = a[1] + uz * d + nz * 0.36;
    addBox(b, M.white, 0.55, 0.34, 0.32, px, WALL_H - 1.34, pz, yaw);
  }

  // Bay rhythm.
  const bays = Math.max(1, opts.bays);
  const bayW = L / bays;
  const lowerW = Math.min(bayW * 0.56, opts.lowerW ?? 4.7);
  const lowerH = opts.lowerH ?? 5.15;
  const upperW = Math.min(bayW * 0.25, opts.upperW ?? 1.85);
  const upperH = opts.upperH ?? 3.15;
  const skip = new Set(opts.skipBays || []);
  for (let i = 0; i < bays; i++) {
    if (skip.has(i)) continue;
    const t = bayW * (i + 0.5);
    const px = a[0] + ux * t + nx * 0.03, pz = a[1] + uz * t + nz * 0.03;
    // Place a thin detail box at tangent offset dt from the bay centre, outward offset off.
    const put = (mat: Mat, w: number, h: number, d: number, dt: number, y0: number, off: number): void => {
      addBox(b, mat, w, h, d, a[0] + ux * (t + dt) + nx * off, y0, a[1] + uz * (t + dt) + nz * off, yaw);
    };
    const isDoor = opts.doorBay === i;
    if (isDoor) {
      const doorW = Math.min(bayW * 0.58, 5.2);
      addArchWindow(b, M.white, M.door, doorW, 6.3, px, 1.25, pz, yaw);
      // Double door: centre seam, transom bar, bronze kick plate and keystone.
      put(M.bronze, 0.09, 4.55, 0.10, 0, 1.4, 0.56);
      put(M.bronze, doorW * 0.86, 0.10, 0.10, 0, 4.0, 0.56);
      put(M.bronze, doorW * 0.92, 0.34, 0.14, 0, 1.3, 0.56);
      put(M.white, 0.52, 0.72, 0.42, 0, 6.55, 0.30);
    } else {
      addArchWindow(b, M.white, M.shopGlass, lowerW, lowerH, px, 1.55, pz, yaw);
      // Shopfront depth: bronze stall riser, iron mullion grid (3 lights) + transoms, stone sill and keystone.
      put(M.bronze, lowerW * 0.94, 0.52, 0.14, 0, 1.55, 0.57);
      for (const dt of [-lowerW * 0.24, 0, lowerW * 0.24]) put(M.iron, 0.085, lowerH * 0.80, 0.10, dt, 1.75, 0.56);
      for (const hy of [2.05, 3.35]) put(M.iron, lowerW * 0.84, 0.09, 0.10, 0, 1.55 + hy, 0.56);
      put(M.white, lowerW + 1.05, 0.22, 0.68, 0, 1.29, 0.34);
      put(M.white, 0.52, 0.74, 0.44, 0, 6.6, 0.30);
    }
    // Paired upper-floor arched windows with iron mullions, transoms, stone sills and keystones.
    const sep = bayW * 0.175;
    for (const s of [-1, 1]) {
      const tx = a[0] + ux * (t + s * sep) + nx * 0.03;
      const tz = a[1] + uz * (t + s * sep) + nz * 0.03;
      addArchWindow(b, M.white, M.glass, upperW, upperH, tx, 7.9, tz, yaw);
      const uOff = (off: number): [number, number] => [a[0] + ux * (t + s * sep) + nx * off, a[1] + uz * (t + s * sep) + nz * off];
      const [mx, mz] = uOff(0.56);
      addBox(b, M.iron, 0.07, upperH * 0.86, 0.09, mx, 8.0, mz, yaw);
      addBox(b, M.iron, upperW * 0.86, 0.07, 0.09, mx, 7.9 + upperH * 0.58, mz, yaw);
      const [sx, sz] = uOff(0.30);
      addBox(b, M.white, upperW + 0.95, 0.20, 0.46, sx, 7.58, sz, yaw);
      addBox(b, M.white, 0.34, 0.42, 0.32, sx, 10.84, sz, yaw);
    }
    // Keel gable accent above selected bays.
    if (opts.gableEvery && i % opts.gableEvery === Math.floor(opts.gableEvery / 2)) {
      const gx = a[0] + ux * t + nx * 0.3, gz = a[1] + uz * t + nz * 0.3;
      addKeel(b, M.white, M.brickWarm, Math.min(bayW * 0.5, 3.6), 2.35, gx, WALL_H + 0.78, gz, yaw);
    }
    // Pilaster at the left boundary of every bay.
    const tx0 = a[0] + ux * (bayW * i) + nx * 0.24;
    const tz0 = a[1] + uz * (bayW * i) + nz * 0.24;
    addBox(b, M.white, 0.62, WALL_H - 1.4, 0.46, tx0, 1.35, tz0, yaw);
  }
  // End pilasters.
  for (const t of [0.28, L - 0.28]) {
    const px = a[0] + ux * t + nx * 0.24, pz = a[1] + uz * t + nz * 0.24;
    addBox(b, M.white, 0.7, WALL_H - 1.4, 0.46, px, 1.35, pz, yaw);
  }
}

/** Octagonal corner tower with tent roof and gold finial. */
function addCornerTower(b: LayerBuilder, x: number, z: number, h = 13.6, r = 3.35): void {
  addCyl(b, M.brick, r * 0.96, r, h, x, 0, z, 16);
  addCyl(b, M.white, r + 0.28, r + 0.34, 1.5, x, 0, z, 16);
  addCyl(b, M.white, r + 0.16, r + 0.16, 0.36, x, 4.6, z, 16);
  addCyl(b, M.white, r + 0.26, r + 0.26, 0.5, x, h - 0.45, z, 16);
  // slit windows on four facets
  for (let k = 0; k < 4; k++) {
    const a = PI / 8 + (k * PI) / 2;
    const d = r * Math.cos(PI / 8) + 0.02;
    addBox(b, M.white, 1.0, 2.2, 0.22, x + Math.sin(a) * d, h - 3.6, z + Math.cos(a) * d, a);
    addBox(b, M.glass, 0.6, 1.8, 0.18, x + Math.sin(a) * (d + 0.12), h - 3.45, z + Math.cos(a) * (d + 0.12), a);
  }
  // upper drum + tent
  const dr = r * 0.74;
  addCyl(b, M.brickWarm, dr, dr * 1.04, 2.9, x, h, z, 16);
  addCyl(b, M.white, dr + 0.24, dr + 0.24, 0.34, x, h + 2.55, z, 16);
  addCone(b, M.roofGreen, dr + 0.55, 5.4, x, h + 2.85, z, 16);
  addCyl(b, M.gold, 0.16, 0.22, 2.1, x, h + 8.1, z, 6);
  addSphere(b, M.goldLight, 0.3, x, h + 8.35, z, 12, 8);
}

function buildMiddleRows(b: LayerBuilder): void {
  // ---- Courtyard floor and four perimeter wings following the OSM trapezoid.
  addBox(b, M.stoneGrey, 162, 0.16, 84, -4, 0, 2);

  const edgeAB: [Pt, Pt] = [CORNERS[0], CORNERS[1]];
  const edgeBC: [Pt, Pt] = [CORNERS[1], CORNERS[2]];
  const edgeCD: [Pt, Pt] = [CORNERS[2], CORNERS[3]];
  const edgeDA: [Pt, Pt] = [CORNERS[3], CORNERS[0]];

  // Front (Red Square) facade: 19 bays, central door bay 9, keel gables every 4 bays.
  addFacadeWall(b, edgeAB[0], edgeAB[1], { bays: 19, gableEvery: 4, skipBays: [8, 9, 10], doorBay: 9 });
  // South-east facade: 9 bays.
  addFacadeWall(b, edgeBC[0], edgeBC[1], { bays: 9, gableEvery: 4 });
  // Back facade (east, along Варварка side): 22 bays, lighter rhythm.
  addFacadeWall(b, edgeCD[0], edgeCD[1], { bays: 22, upperW: 1.7, gableEvery: 0 });
  // North end facade: 13 bays.
  addFacadeWall(b, edgeDA[0], edgeDA[1], { bays: 13, gableEvery: 4 });

  // ---- Pitched green roofs along each wing.
  const roofW = 3.8;
  for (const [a, c] of [edgeAB, edgeBC, edgeCD, edgeDA] as Array<[Pt, Pt]>) {
    const f = wallFrame(a, c);
    const cx = f.mx - f.nx * (WALL_T / 2), cz = f.mz - f.nz * (WALL_T / 2);
    addGableRoof(b, M.roofGreen, f.L + 0.6, WALL_T + 3.0, roofW, cx, WALL_H + 0.5, cz, f.ry);
    // white ridge crest
    addBox(b, M.whiteWarm, f.L + 0.2, 0.3, 0.32, cx, WALL_H + 0.5 + roofW - 0.12, cz, f.ry);
  }
  // Gabled dormers on the Red Square roof slope: brick cheeks, stone surround and glazing.
  for (const x of [-78, -54, -30, 14, 38, 62]) {
    addBox(b, M.brick, 3.0, 2.5, 2.4, x, 13.45, 50.4);
    addBox(b, M.white, 3.4, 0.28, 2.8, x, 15.78, 50.4);
    addArchWindow(b, M.white, M.glass, 1.25, 1.55, x, 13.95, 51.63, 0);
    addGableRoof(b, M.roofGreen, 3.5, 2.9, 1.3, x, 16.02, 50.4);
  }
  // White ridge cresting with posts on the Red Square and south-east roofs.
  for (let wI = 0; wI < 2; wI++) {
    const [a, c] = wI === 0 ? edgeAB : edgeBC;
    const f = wallFrame(a, c);
    const cx = f.mx - f.nx * (WALL_T / 2), cz = f.mz - f.nz * (WALL_T / 2);
    const ridgeY = WALL_H + 0.5 + roofW;
    addBox(b, M.whiteWarm, f.L - 3.0, 0.14, 0.2, cx, ridgeY + 0.44, cz, f.ry);
    for (let d = 1.8; d <= f.L - 1.8; d += 2.8) {
      const px = a[0] + f.ux * d - f.nx * (WALL_T / 2), pz = a[1] + f.uz * d - f.nz * (WALL_T / 2);
      addBox(b, M.whiteWarm, 0.16, 0.6, 0.26, px, ridgeY - 0.08, pz, f.ry);
    }
  }
  // Rooftop chimneys / vents on the front roof.
  for (const x of [-70, -46, 18, 42, 58]) {
    addBox(b, M.brickWarm, 1.7, 2.5, 1.5, x, WALL_H + 3.0, 48.2);
    addBox(b, M.white, 2.0, 0.3, 1.8, x, WALL_H + 5.5, 48.2);
  }

  // ---- Central entrance pavilion on the Red Square facade (bay 9 of the front wall).
  const PCX = -14.0, FZ = 55.0;
  addBox(b, M.brick, 12.5, 15.6, 3.2, PCX, 0, FZ + 0.2);
  addBox(b, M.white, 13.1, 1.45, 3.7, PCX, 0, FZ + 0.25);
  addBox(b, M.white, 13.0, 0.45, 3.8, PCX, 7.0, FZ + 0.25);
  addBox(b, M.white, 13.4, 0.62, 4.0, PCX, 14.9, FZ + 0.3);
  addBox(b, M.brickWarm, 13.0, 1.0, 3.5, PCX, 15.5, FZ + 0.2);
  addBox(b, M.white, 13.5, 0.28, 3.9, PCX, 16.45, FZ + 0.2);
  addArchWindow(b, M.white, M.door, 5.2, 6.8, PCX, 1.35, FZ + 1.83);
  for (const s of [-1, 1]) {
    addArchWindow(b, M.white, M.shopGlass, 2.0, 4.6, PCX + s * 4.6, 1.9, FZ + 1.83);
    addArchWindow(b, M.white, M.glass, 1.55, 2.9, PCX + s * 2.5, 8.8, FZ + 1.83);
  }
  // Triumphal keel gable over the entrance, flanked by smaller gables and a green tent behind.
  addKeel(b, M.white, M.roofGreen, 7.2, 4.0, PCX, 16.6, FZ + 1.95);
  for (const s of [-1, 1]) addKeel(b, M.white, M.brickWarm, 3.1, 2.4, PCX + s * 5.1, 16.6, FZ + 1.95);
  addPyramid(b, M.roofGreen, 4.0, 5.4, PCX, 19.4, FZ - 0.8);
  addCyl(b, M.gold, 0.14, 0.2, 2.4, PCX, 24.7, FZ - 0.8, 6);
  addSphere(b, M.goldLight, 0.34, PCX, 24.95, FZ - 0.8, 8, 6);

  // ---- Four corner towers with tent roofs.
  for (const [x, z] of CORNERS) addCornerTower(b, x, z, 13.4, 3.35);

  // ---- Later additions: low white-stone porch on the south-east side and iron gates.
  for (const t of [0.28, 0.72]) {
    const f = wallFrame(edgeBC[0], edgeBC[1]);
    const px = edgeBC[0][0] + f.ux * f.L * t + f.nx * 1.3;
    const pz = edgeBC[0][1] + f.uz * f.L * t + f.nz * 1.3;
    addBox(b, M.white, 5.2, 5.2, 2.2, px, 0, pz, f.ry);
    addPyramid(b, M.roofGreen, 3.0, 2.8, px, 5.2, pz, f.ry);
    addSphere(b, M.gold, 0.16, px, 8.2, pz, 6, 5);
  }
}

// ---------------------------------------------------------------- public API

/** Build the Middle Trading Rows landmark (Red Square east side). */
export function createMiddleRows(opts: MiddleRowsOptions = {}): THREE.Group {
  const seed = opts.seed === undefined ? 34 : (Number(opts.seed) >>> 0);
  const b = new LayerBuilder();
  buildMiddleRows(b);
  const group = b.finish('middleRows');
  group.userData.kind = 'middleRows';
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
