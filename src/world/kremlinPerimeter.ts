/* BIKE MOSCOW 2.0 — Moscow Kremlin south / west / north perimeter wall + 12 towers.
 *
 * Owner: @bike-10. Complements @bike-07's redSquareKremlin.ts (east wall along Red
 * Square: Corner Arsenalnaya, Nikolskaya, Senatskaya, Spasskaya, Tsarskaya, Nabatnaya,
 * Konstantino-Eleninskaya, Beklemishevskaya). This module replaces the flat generic
 * wall loop (V8->V9->...->V16->V0) and the 8 sampled generic towers inside
 * `buildKremlin` with detailed, terrain-following models in the same kremlin V-frame:
 *
 *   - red-brick curtain wall (5.6 m thick, ~18 m tall) with white-stone plinth, stone
 *     string course and dentil cornice, machicolation corbels, dark loopholes with
 *     stone surrounds, inner parapet and true swallow-tail merlons (extruded);
 *   - Троицкая (Troitskaya, tall gate tower, octagonal tiled tent, red star),
 *     Кутафья (low bridgehead gate tower outside the wall),
 *     Боровицкая (gate, star), Водовзводная (round SW corner tower, star),
 *     Средняя Арсенальная, Комендантская, Оружейная, Благовещенская,
 *     Тайницкая (gate), 1-я Безымянная, 2-я Безымянная, Петровская;
 *   - every wall segment and tower samples the active SRTM terrain, so bases step
 *     down the Borovitsky hill toward the Moskva River instead of floating up to
 *     ~22 m above the ground as the rigid y=0 generic parts did.
 *
 * Materials are procedural canvas textures (red brick, limestone, green tent tiles;
 * DOM-guarded, Node-safe flat-colour fallback) with metre-scaled box UVs. Geometry is
 * merged per material => one part per material returned to buildKremlin's Builder.
 * All coordinates stay inside the existing kremlin bounding box so Builder.finish()'s
 * recentring offset is unchanged (the east wall and interiors keep their placement).
 */

import * as THREE from 'three';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import { getActiveTerrain } from './terrain';

export interface KremlinPart { geo: THREE.BufferGeometry; mat: THREE.Material }

const PI = Math.PI;
const TAU = PI * 2;
const WALL_H = 18.2;

// Kremline landmark placement frame: world = V + SHIFT (derived from the kremlin entry
// 55.751615,37.617853 and the Builder.finish() bbox recentring offset C=(-16.15,-0.34)).
const KREMLIN_E: [number, number] = [34.602224, 465.351411];
const SHIFT_X = 50.750;
const SHIFT_Z = 465.691;
// Interior reference point in the V-frame (used only to decide which wall side is outer).
const IN_X = -20, IN_Z = 20;

// ---------------------------------------------------------------------------
// Materials (lazy, procedural textures; DOM-guarded).
// ---------------------------------------------------------------------------

interface Mats {
  brick: THREE.Material; brickLight: THREE.Material; stone: THREE.Material; roof: THREE.Material;
  gold: THREE.Material; starRed: THREE.Material; starGold: THREE.Material; dark: THREE.Material;
}

function canvasTex(draw: (g: CanvasRenderingContext2D) => void): THREE.CanvasTexture | null {
  if (typeof document === 'undefined') return null;
  const c = document.createElement('canvas'); c.width = c.height = 256;
  const g = c.getContext('2d'); if (!g) return null;
  draw(g);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.wrapS = t.wrapT = THREE.RepeatWrapping; t.anisotropy = 4; t.needsUpdate = true;
  return t;
}

function brickTex(dark: boolean): THREE.CanvasTexture | null {
  return canvasTex((g) => {
    g.fillStyle = dark ? '#6b4a3e' : '#8f6556'; g.fillRect(0, 0, 256, 256); // mortar
    const rows = 16, cols = 8, bh = 256 / rows, bw = 256 / cols;
    let s = dark ? 0x1234567 : 0x7654321;
    const rnd = (): number => { s = (Math.imul(s, 1664525) + 1013904223) >>> 0; return s / 4294967296; };
    for (let r = 0; r < rows; r++) {
      const off = (r % 2) ? bw / 2 : 0;
      for (let c = -1; c <= cols; c++) {
        const v = 0.82 + rnd() * 0.32;
        const R = Math.round((dark ? 116 : 158) * v), G = Math.round((dark ? 62 : 82) * v), B = Math.round((dark ? 50 : 64) * v);
        g.fillStyle = `rgb(${R},${G},${B})`; g.fillRect(c * bw + off + 1, r * bh + 1, bw - 2, bh - 2);
        g.fillStyle = 'rgba(255,255,255,0.06)'; g.fillRect(c * bw + off + 1, r * bh + 1, bw - 2, 2);
        g.fillStyle = 'rgba(0,0,0,0.12)'; g.fillRect(c * bw + off + 1, r * bh + bh - 3, bw - 2, 2);
      }
    }
  });
}

function stoneTex(): THREE.CanvasTexture | null {
  return canvasTex((g) => {
    g.fillStyle = '#d9d2c1'; g.fillRect(0, 0, 256, 256);
    let s = 0x51a7c0de;
    for (let i = 0; i < 2200; i++) {
      s = (Math.imul(s, 1664525) + 1013904223) >>> 0;
      const x = s % 256, y = (s >>> 8) % 256, v = 198 + ((s >>> 16) % 44);
      g.fillStyle = `rgba(${v},${v - 6},${v - 16},0.25)`; g.fillRect(x, y, 2 + (s & 1), 2);
    }
    g.strokeStyle = 'rgba(95,85,68,0.22)'; g.lineWidth = 2;
    for (let y = 42; y < 256; y += 42) { g.beginPath(); g.moveTo(0, y); g.lineTo(256, y); g.stroke(); }
    for (let r = 0; r < 6; r++) for (let x = (r % 2) * 64; x < 256; x += 128) { g.beginPath(); g.moveTo(x, r * 42); g.lineTo(x, r * 42 + 42); g.stroke(); }
  });
}

function roofTex(): THREE.CanvasTexture | null {
  return canvasTex((g) => {
    g.fillStyle = '#3e6b56'; g.fillRect(0, 0, 256, 256);
    for (let r = 0; r < 16; r++) {
      const y = r * 16, off = (r % 2) ? 10 : 0;
      g.fillStyle = 'rgba(14,30,22,0.34)'; g.fillRect(0, y, 256, 2);
      g.fillStyle = 'rgba(255,255,255,0.08)'; g.fillRect(0, y + 2, 256, 2);
      for (let x = off; x < 256; x += 20) { g.fillStyle = 'rgba(14,30,22,0.28)'; g.fillRect(x, y, 2, 16); g.fillStyle = 'rgba(120,170,140,0.12)'; g.fillRect(x + 3, y + 3, 14, 5); }
    }
  });
}

let cached: Mats | null = null;
function M(): Mats {
  if (cached) return cached;
  const std = (name: string, o: THREE.MeshStandardMaterialParameters) => { const m = new THREE.MeshStandardMaterial(o); m.name = name; return m; };
  cached = {
    brick: std('kp_brick', { map: brickTex(false), color: 0xffffff, roughness: 0.92, metalness: 0 }),
    brickLight: std('kp_brickLight', { map: brickTex(false), color: 0xffe9df, roughness: 0.9, metalness: 0 }),
    stone: std('kp_stone', { map: stoneTex(), color: 0xffffff, roughness: 0.88, metalness: 0 }),
    roof: std('kp_roof', { map: roofTex(), color: 0xffffff, roughness: 0.62, metalness: 0.08 }),
    gold: std('kp_gold', { color: 0xd8ae4c, roughness: 0.34, metalness: 0.65 }),
    starRed: std('kp_starRed', { color: 0xb01824, roughness: 0.35, metalness: 0.25, emissive: 0x520a10, emissiveIntensity: 0.7 }),
    starGold: std('kp_starGold', { color: 0xe0b74f, roughness: 0.32, metalness: 0.6, emissive: 0x4a3308, emissiveIntensity: 0.35 }),
    dark: std('kp_dark', { color: 0x1c1a18, roughness: 0.9, metalness: 0 }),
  };
  return cached;
}

// ---------------------------------------------------------------------------
// Geometry helpers.
// ---------------------------------------------------------------------------

function projectUV(g: THREE.BufferGeometry, scale: number): void {
  const p = g.getAttribute('position'); const n = g.getAttribute('normal');
  let uv = g.getAttribute('uv');
  if (!uv) { uv = new THREE.BufferAttribute(new Float32Array(p.count * 2), 2); g.setAttribute('uv', uv); }
  const nrm = n as THREE.BufferAttribute; const uvA = uv as THREE.BufferAttribute;
  for (let i = 0; i < p.count; i++) {
    const nx = nrm.getX(i), ny = nrm.getY(i), nz = nrm.getZ(i);
    const x = p.getX(i), y = p.getY(i), z = p.getZ(i);
    let u: number, v: number;
    if (Math.abs(ny) > 0.72) { u = x; v = z; }
    else if (Math.abs(nx) > Math.abs(nz)) { u = z; v = y; }
    else { u = x; v = y; }
    uvA.setXY(i, u / scale, v / scale);
  }
  uvA.needsUpdate = true;
}

class GB {
  buckets = new Map<THREE.Material, THREE.BufferGeometry[]>();
  add(geo: THREE.BufferGeometry, mat: THREE.Material, uv = 0): void {
    const g = geo.index ? geo.toNonIndexed() : geo;
    if (!g.getAttribute('normal')) g.computeVertexNormals();
    if (uv > 0) projectUV(g, uv);
    const list = this.buckets.get(mat); if (list) list.push(g); else this.buckets.set(mat, [g]);
  }
  transform(x: number, y: number, z: number, yaw = 0): void {
    const m = new THREE.Matrix4().makeRotationY(yaw); m.setPosition(x, y, z);
    for (const geos of this.buckets.values()) for (const g of geos) g.applyMatrix4(m);
  }
  mergeInto(dst: GB): void {
    for (const [mat, geos] of this.buckets) { const d = dst.buckets.get(mat); if (d) d.push(...geos); else dst.buckets.set(mat, geos.slice()); }
  }
}

function box(w: number, h: number, d: number, x: number, y: number, z: number): THREE.BufferGeometry {
  const g = new THREE.BoxGeometry(w, h, d); g.translate(x, y, z); return g;
}
function cyl(rt: number, rb: number, h: number, seg: number, x: number, y: number, z: number): THREE.BufferGeometry {
  const g = new THREE.CylinderGeometry(rt, rb, h, seg); g.translate(x, y, z); return g;
}
function cone(r: number, h: number, seg: number, x: number, y: number, z: number): THREE.BufferGeometry {
  const g = new THREE.ConeGeometry(r, h, seg); g.translate(x, y, z); return g;
}
function archShape(w: number, h: number): THREE.Shape {
  const r = Math.min(w / 2, h); const sh = new THREE.Shape();
  sh.moveTo(-w / 2, 0); sh.lineTo(w / 2, 0); sh.lineTo(w / 2, h - r); sh.absarc(0, h - r, r, 0, PI, false); sh.lineTo(-w / 2, 0); return sh;
}
function archGeo(w: number, h: number, depth: number, curve = 4): THREE.ExtrudeGeometry {
  return new THREE.ExtrudeGeometry(archShape(w, h), { depth, bevelEnabled: false, curveSegments: curve });
}
function archBandGeo(w: number, h: number, t: number, depth: number, curve = 4): THREE.ExtrudeGeometry {
  const outer = archShape(w, h); outer.holes.push(archShape(w - 2 * t, h - t) as unknown as THREE.Path);
  return new THREE.ExtrudeGeometry(outer, { depth, bevelEnabled: false, curveSegments: curve });
}
function starGeo(rOut: number, rIn: number, depth: number): THREE.ExtrudeGeometry {
  const sh = new THREE.Shape();
  for (let i = 0; i < 10; i++) { const a = (i / 10) * TAU - PI / 2; const rr = i % 2 === 0 ? rOut : rIn; const x = Math.cos(a) * rr, y = Math.sin(a) * rr; if (i === 0) sh.moveTo(x, y); else sh.lineTo(x, y); }
  sh.closePath();
  const g = new THREE.ExtrudeGeometry(sh, { depth, bevelEnabled: false }); g.translate(0, 0, -depth / 2); return g;
}

function faceXf(face: number, xoff: number, r: number): { x: number; z: number; ry: number } {
  if (face === 0) return { x: xoff, z: r, ry: 0 };
  if (face === 1) return { x: r, z: -xoff, ry: PI / 2 };
  if (face === 2) return { x: -xoff, z: -r, ry: PI };
  return { x: -r, z: xoff, ry: -PI / 2 };
}
/** Box whose inner face sits at radius d0 from the tower axis on the given face. */
function faceBox(gb: GB, mat: THREE.Material, face: number, xoff: number, y: number, w: number, h: number, d: number, d0: number, uv = 0): void {
  const f = faceXf(face, xoff, d0 + d / 2 - 0.02);
  const g = new THREE.BoxGeometry(w, h, d); g.rotateY(f.ry); g.translate(f.x, y, f.z); gb.add(g, mat, uv);
}
/** Geometry built in the face plane (x lateral, y from 0, z extruded outward) placed on a face. */
function faceGeo(gb: GB, mat: THREE.Material, face: number, xoff: number, yBase: number, d0: number, geo: THREE.BufferGeometry, uv = 0): void {
  const f = faceXf(face, xoff, d0);
  geo.rotateY(f.ry); geo.translate(f.x, yBase, f.z); gb.add(geo, mat, uv);
}

// ---------------------------------------------------------------------------
// Towers (built in tower-local coords: +z = front/outward, ground at gY).
// ---------------------------------------------------------------------------

interface SqCfg {
  x: number; z: number; half: number; bodyH: number; upperHalf: number; upperH: number; tentH: number;
  star?: 'red' | 'gold' | null; gate?: boolean; lanternH?: number; spireH?: number; yawOverride?: number;
}

function buildSquareTower(cfg: SqCfg, gY: number, mat: Mats): GB {
  const t = new GB();
  const h = cfg.half, uh = cfg.upperHalf;
  const base = gY - 2.2;
  const topBody = gY + cfg.bodyH;

  // Stone plinth (buried below ground), brick body, stone bands.
  t.add(box(2 * h + 1.3, gY + 2.4 - base, 2 * h + 1.3, 0, (base + gY + 2.4) / 2, 0), mat.stone, 2.4);
  t.add(box(2 * h, topBody - base, 2 * h, 0, (base + topBody) / 2, 0), mat.brick, 2.4);
  for (const yy of [gY + cfg.bodyH * 0.52, topBody - 0.3]) t.add(box(2 * h + 0.28, 0.34, 2 * h + 0.28, 0, yy, 0), mat.stone, 2.4);

  for (let f = 0; f < 4; f++) {
    // Corner pilasters (lighter brick) framing each face.
    for (const sx of [-1, 1]) faceBox(t, mat.brickLight, f, sx * (h - 0.58), (gY + 0.4 + topBody) / 2, 1.0, cfg.bodyH + 1.4, 0.3, h + 0.02, 2.4);
    // Loopholes: two rows with stone surrounds and dark openings.
    for (const yy of [gY + cfg.bodyH * 0.36, gY + cfg.bodyH * 0.68]) {
      faceBox(t, mat.stone, f, 0, yy, 1.0, 2.2, 0.26, h + 0.02, 2.4);
      faceBox(t, mat.dark, f, 0, yy, 0.5, 1.8, 0.14, h + 0.14);
    }
  }

  // Gate arch on the front (+z) face.
  if (cfg.gate) {
    const gw = Math.min(3.6, h * 0.86);
    faceGeo(t, mat.stone, 0, 0, gY + 0.15, h + 0.02, archBandGeo(gw + 1.1, gw * 1.42, 0.42, 0.34), 2.4);
    faceGeo(t, mat.dark, 0, 0, gY + 0.4, h - 0.1, archGeo(gw, gw * 1.34, 0.12));
    faceBox(t, mat.stone, 0, 0, gY + gw * 1.36 + 0.65, 0.52, 0.72, 0.34, h + 0.2, 2.4);
  }

  // Upper tier with stone cornice, arched openings and parapet.
  const upBase = topBody + 0.55;
  const topUp = upBase + cfg.upperH;
  t.add(box(2 * uh + 0.9, 0.55, 2 * uh + 0.9, 0, topBody + 0.28, 0), mat.stone, 2.4);
  t.add(box(2 * uh, cfg.upperH, 2 * uh, 0, upBase + cfg.upperH / 2, 0), mat.brick, 2.4);
  t.add(box(2 * uh + 0.34, 0.26, 2 * uh + 0.34, 0, upBase + cfg.upperH * 0.5, 0), mat.stone, 2.4);
  const archW = Math.min(1.9, uh * 0.56);
  for (let f = 0; f < 4; f++) {
    for (const ox of (f % 2 === 0 ? [-uh * 0.46, uh * 0.46] : [0])) {
      const y0 = upBase + cfg.upperH * 0.24;
      faceGeo(t, mat.stone, f, ox, y0, uh + 0.02, archBandGeo(archW + 0.5, archW * 1.9, 0.24, 0.2), 2.4);
      faceGeo(t, mat.dark, f, ox, y0 + 0.18, uh + 0.08, archGeo(archW, archW * 1.62, 0.1));
    }
  }
  t.add(box(2 * uh + 0.9, 0.5, 2 * uh + 0.9, 0, topUp + 0.25, 0), mat.stone, 2.4);
  for (let f = 0; f < 4; f++) faceBox(t, mat.brick, f, 0, topUp + 0.5 + 0.45, 2 * uh + 0.2, 0.9, 0.36, uh + 0.08, 2.4);
  // Corner pinnacles with green caps and gold balls.
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) {
    const px = sx * (uh - 0.05), pz = sz * (uh - 0.05);
    t.add(cyl(0.58, 0.68, 2.5, 6, px, topUp + 0.5 + 1.25, pz), mat.brick, 0);
    t.add(cone(0.86, 1.7, 6, px, topUp + 0.5 + 2.5 + 0.85, pz), mat.roof, 2.4);
    t.add(new THREE.SphereGeometry(0.19, 8, 6).translate(px, topUp + 0.5 + 2.5 + 1.8, pz), mat.gold);
  }

  // Green tiled octagonal tent roof, lantern, gold spire and optional star.
  const tentBase = topUp + 0.5;
  const rB = uh * 1.42, rT = Math.max(0.55, uh * 0.34);
  t.add(cyl(rT, rB, cfg.tentH, 8, 0, tentBase + cfg.tentH / 2, 0), mat.roof, 2.4);
  t.add(cyl(rB + 0.16, rB + 0.16, 0.35, 8, 0, tentBase + 0.15, 0), mat.stone, 2.4);
  let yy = tentBase + cfg.tentH;
  const lanH = cfg.lanternH ?? 2.4;
  t.add(cyl(rT * 1.02, rT * 1.18, lanH, 8, 0, yy + lanH / 2, 0), mat.brick, 2.4);
  t.add(cyl(rT * 1.38, rT * 1.38, 0.3, 8, 0, yy + lanH + 0.15, 0), mat.stone, 2.4);
  yy += lanH + 0.3;
  const spireH = cfg.spireH ?? (3.2 + uh * 1.05);
  t.add(cyl(0.15, rT * 0.94, spireH, 8, 0, yy + spireH / 2, 0), mat.gold);
  t.add(new THREE.SphereGeometry(0.34, 10, 8).translate(0, yy + spireH + 0.22, 0), mat.gold);
  if (cfg.star) {
    const sy = yy + spireH + 1.4;
    t.add(cyl(0.09, 0.12, 2.7, 6, 0, yy + spireH + 1.25, 0), mat.gold);
    const st = starGeo(1.95, 0.8, 0.42); st.translate(0, sy + 2.5, 0);
    t.add(st, cfg.star === 'red' ? mat.starRed : mat.starGold);
  }

  // Outward yaw in the V-frame: front (+z) faces away from the interior centre.
  let yaw = cfg.yawOverride;
  if (yaw === undefined) { const ox = cfg.x - IN_X, oz = cfg.z - IN_Z; yaw = Math.atan2(ox, oz); }
  t.transform(cfg.x, 0, cfg.z, yaw);
  return t;
}

interface RoundCfg { x: number; z: number; r: number; bodyH: number; upperH: number; tentH: number; star?: 'red' | 'gold' | null; }

function buildRoundTower(cfg: RoundCfg, gY: number, mat: Mats): GB {
  const t = new GB(); const r = cfg.r; const base = gY - 2.2; const topBody = gY + cfg.bodyH;
  // Stone plinth, slightly tapered brick drum, stone bands.
  t.add(cyl(r + 0.5, r + 0.72, gY + 2.6 - base, 24, 0, (base + gY + 2.6) / 2, 0), mat.stone, 2.4);
  t.add(cyl(r * 0.97, r * 1.07, topBody - base, 24, 0, (base + topBody) / 2, 0), mat.brick, 2.4);
  for (const yy of [gY + cfg.bodyH * 0.52, topBody - 0.3]) t.add(cyl(r + 0.14, r + 0.18, 0.36, 24, 0, yy, 0), mat.stone, 2.4);
  for (const yy of [gY + cfg.bodyH * 0.34, gY + cfg.bodyH * 0.66]) for (let k = 0; k < 8; k++) {
    const a = (k / 8) * TAU;
    const g1 = new THREE.BoxGeometry(1.0, 2.1, 0.26); g1.rotateY(a); g1.translate(Math.sin(a) * (r + 0.1), yy, Math.cos(a) * (r + 0.1)); t.add(g1, mat.stone, 2.4);
    const g2 = new THREE.BoxGeometry(0.48, 1.7, 0.14); g2.rotateY(a); g2.translate(Math.sin(a) * (r + 0.2), yy, Math.cos(a) * (r + 0.2)); t.add(g2, mat.dark);
  }
  // Upper drum with arched openings.
  const ur = r * 0.78; const upBase = topBody + 0.55; const topUp = upBase + cfg.upperH;
  t.add(cyl(ur + 0.55, ur + 0.75, 0.55, 24, 0, topBody + 0.28, 0), mat.stone, 2.4);
  t.add(cyl(ur * 0.96, ur * 1.02, cfg.upperH, 24, 0, upBase + cfg.upperH / 2, 0), mat.brick, 2.4);
  t.add(cyl(ur + 0.28, ur + 0.32, 0.32, 24, 0, upBase + cfg.upperH * 0.52, 0), mat.stone, 2.4);
  for (let k = 0; k < 6; k++) {
    const a = (k / 6) * TAU + PI / 6;
    const g1 = new THREE.BoxGeometry(0.95, 2.2, 0.24); g1.rotateY(a); g1.translate(Math.sin(a) * (ur + 0.02), upBase + cfg.upperH * 0.55, Math.cos(a) * (ur + 0.02)); t.add(g1, mat.stone, 2.4);
    const g2 = new THREE.BoxGeometry(0.5, 1.8, 0.14); g2.rotateY(a); g2.translate(Math.sin(a) * (ur + 0.1), upBase + cfg.upperH * 0.55, Math.cos(a) * (ur + 0.1)); t.add(g2, mat.dark);
  }
  t.add(cyl(ur + 0.55, ur + 0.55, 0.5, 24, 0, topUp + 0.25, 0), mat.stone, 2.4);
  // Conical green roof, lantern, long gold spire and star.
  const tentBase = topUp + 0.5;
  t.add(cyl(Math.max(0.5, ur * 0.22), ur * 1.1, cfg.tentH, 24, 0, tentBase + cfg.tentH / 2, 0), mat.roof, 2.4);
  let yy = tentBase + cfg.tentH;
  t.add(cyl(0.68, 0.92, 2.1, 8, 0, yy + 1.05, 0), mat.brick, 2.4); yy += 2.1;
  t.add(cyl(1.08, 1.08, 0.28, 8, 0, yy + 0.14, 0), mat.stone, 2.4); yy += 0.28;
  t.add(cyl(0.14, 0.8, 5.2, 8, 0, yy + 2.6, 0), mat.gold); yy += 5.2;
  t.add(new THREE.SphereGeometry(0.34, 10, 8).translate(0, yy + 0.22, 0), mat.gold);
  if (cfg.star) {
    t.add(cyl(0.09, 0.12, 2.7, 6, 0, yy + 1.3, 0), mat.gold);
    const st = starGeo(1.95, 0.8, 0.42); st.translate(0, yy + 2.5 + 1.4, 0);
    t.add(st, cfg.star === 'red' ? mat.starRed : mat.starGold);
  }
  t.transform(cfg.x, 0, cfg.z, 0);
  return t;
}

// ---------------------------------------------------------------------------
// Curtain wall.
// ---------------------------------------------------------------------------

function addWall(gb: GB, A: [number, number], B: [number, number], mat: Mats, ground: (x: number, z: number) => number): void {
  const dx = B[0] - A[0], dz = B[1] - A[1]; const L = Math.hypot(dx, dz); if (L < 0.5) return;
  const ux = dx / L, uz = dz / L;
  const yaw = Math.atan2(-uz, ux); // local +x -> (ux, uz); local +z -> (-uz, ux)
  const mx = (A[0] + B[0]) / 2, mz = (A[1] + B[1]) / 2;
  const outSign = ((-uz) * (mx - IN_X) + ux * (mz - IN_Z)) >= 0 ? 1 : -1; // local +z is outer when +1
  const gA = ground(A[0], A[1]), gB = ground(B[0], B[1]);
  const bottom = Math.min(gA, gB) - 2.2; const top = Math.max(gA, gB) + WALL_H;
  const w = new GB(); const th = 5.6;

  // Brick core + white-stone plinth.
  w.add(box(L + 0.4, top - bottom, th, L / 2, (top + bottom) / 2, 0), mat.brick, 2.4);
  w.add(box(L + 0.4, 2.6, th + 0.5, L / 2, bottom + 1.3, 0), mat.stone, 2.4);
  // String course, stone cornice, dentils and machicolation corbels on the outer face.
  w.add(box(L + 0.4, 0.42, th + 0.36, L / 2, top - 5.4, 0), mat.brickLight, 2.4);
  w.add(box(L + 0.5, 0.55, th + 0.7, L / 2, top - 2.1, 0), mat.stone, 2.4);
  for (let x = 0.8; x < L; x += 1.25) w.add(box(0.42, 0.42, 0.34, x, top - 2.75, outSign * (th / 2 + 0.28)), mat.stone, 2.4);
  for (let x = 1.2; x < L; x += 2.4) w.add(box(0.62, 0.9, 0.7, x, top - 3.5, outSign * (th / 2 + 0.3)), mat.brickLight, 2.4);
  // Inner parapet + true swallow-tail merlons on the outer edge.
  w.add(box(L + 0.4, 1.05, 0.8, L / 2, top + 0.52, -outSign * (th / 2 - 1.0)), mat.brick, 2.4);
  const msh = new THREE.Shape();
  msh.moveTo(-1.08, 0); msh.lineTo(1.08, 0); msh.lineTo(1.08, 2.55); msh.lineTo(0, 1.35); msh.lineTo(-1.08, 2.55); msh.closePath();
  const proto = new THREE.ExtrudeGeometry(msh, { depth: 0.72, bevelEnabled: false, curveSegments: 1 });
  proto.translate(0, 0, -0.36);
  const nM = Math.max(2, Math.round(L / 3.1));
  for (let k = 0; k < nM; k++) {
    const t = (k + 0.5) / nM; const g = proto.clone(); g.translate(t * L, top, outSign * (th / 2 - 0.38)); w.add(g, mat.brick, 2.4);
  }
  // Loopholes with stone surrounds on the outer face, two rows.
  for (const yy of [top - 12.4, top - 7.9]) {
    for (let x = 5.5; x < L - 2.5; x += 11) {
      w.add(box(1.05, 2.3, 0.26, x, yy, outSign * (th / 2 + 0.05)), mat.stone, 2.4);
      w.add(box(0.5, 1.85, 0.14, x, yy, outSign * (th / 2 + 0.14)), mat.dark);
    }
  }
  w.transform(A[0], 0, A[1], yaw);
  w.mergeInto(gb);
}

// ---------------------------------------------------------------------------
// Public entry point — returns parts in the kremlin landmark local V-frame.
// ---------------------------------------------------------------------------

export function kremlinPerimeterParts(): KremlinPart[] {
  const mat = M();
  const terrain = getActiveTerrain();
  const tBase = terrain ? terrain.heightAt(KREMLIN_E[0], KREMLIN_E[1]) : 0;
  // Local ground height (kremlin V-frame y) at a V-frame point, following real SRTM terrain in-engine.
  const ground = (vx: number, vz: number): number => (terrain ? terrain.heightAt(vx + SHIFT_X, vz + SHIFT_Z) - tBase : 0);

  const out = new GB();

  // Wall polyline in the kremlin V-frame: V8 (Beklemishevskaya corner, bike-07) -> south wall
  // (river side) -> SW corner -> west wall (Alexander Garden) -> north-west wall -> V0
  // (Corner Arsenalnaya, bike-07). Tower centres lie on the chain.
  const V8: [number, number] = [327.6, 212.0];
  const V9: [number, number] = [-77.6, 263.3];
  const V11: [number, number] = [-357.6, 314.1];
  const V13: [number, number] = [-226.5, -48.5];
  const V14: [number, number] = [-246.3, -70.1];
  const V15: [number, number] = [-244.1, -100.1];
  const V16: [number, number] = [-207.6, -111.8];
  const V0: [number, number] = [-108.2, -395.2];

  const PET: [number, number] = [60, 238];            // Петровская
  const U2: [number, number] = [-124, 293];           // 2-я Безымянная
  const U1: [number, number] = [-157, 315];           // 1-я Безымянная
  const TAY: [number, number] = [-193, 338];          // Тайницкая (gate)
  const BLA: [number, number] = [-255, 379];          // Благовещенская
  const VOD: [number, number] = [-274, 391.5];        // Водовзводная (round corner)
  const BOR: [number, number] = [-349.1, 301.4];      // Боровицкая (gate)
  const ORU: [number, number] = [-350, 272];          // Оружейная
  const KOM: [number, number] = [-334.1, 242.4];      // Комендантская
  const TRO: [number, number] = [-220.1, -68.5];      // Троицкая (tall gate tower)
  const KUT: [number, number] = [-334.1, -97.8];      // Кутафья (bridgehead, outside wall)
  const SAR: [number, number] = [-160.2, -221.2];     // Средняя Арсенальная

  const chain: [number, number][] = [V8, PET, V9, U2, U1, TAY, BLA, VOD, V11, BOR, ORU, KOM, V13, TRO, V14, V15, V16, SAR, V0];
  for (let i = 0; i < chain.length - 1; i++) addWall(out, chain[i], chain[i + 1], mat, ground);

  // Towers — each placed at its V-frame position on the terrain at that point.
  const addSq = (cfg: SqCfg & { x: number; z: number }): void => {
    const gY = ground(cfg.x, cfg.z);
    buildSquareTower(cfg, gY, mat).mergeInto(out);
  };
  // Troitskaya: faces the Kutafya bridgehead (west-south-west).
  const troYaw = Math.atan2(KUT[0] - TRO[0], KUT[1] - TRO[1]);
  addSq({ x: TRO[0], z: TRO[1], half: 8.2, bodyH: 21, upperHalf: 6.6, upperH: 12, tentH: 15, lanternH: 3.4, spireH: 6.5, star: 'red', gate: true, yawOverride: troYaw });
  addSq({ x: KUT[0], z: KUT[1], half: 6.6, bodyH: 8.5, upperHalf: 5.3, upperH: 3.2, tentH: 3.4, spireH: 2.6, gate: true });
  addSq({ x: SAR[0], z: SAR[1], half: 6.8, bodyH: 18, upperHalf: 5.4, upperH: 5, tentH: 9 });
  addSq({ x: KOM[0], z: KOM[1], half: 6.8, bodyH: 18, upperHalf: 5.4, upperH: 6, tentH: 9.5 });
  addSq({ x: ORU[0], z: ORU[1], half: 5.4, bodyH: 15, upperHalf: 4.4, upperH: 4.5, tentH: 7.5 });
  addSq({ x: BOR[0], z: BOR[1], half: 7.4, bodyH: 20, upperHalf: 5.9, upperH: 9.5, tentH: 12, lanternH: 2.8, spireH: 5, star: 'red', gate: true });
  addSq({ x: BLA[0], z: BLA[1], half: 6.2, bodyH: 16, upperHalf: 4.9, upperH: 4.5, tentH: 7.5 });
  addSq({ x: TAY[0], z: TAY[1], half: 6.6, bodyH: 17, upperHalf: 5.2, upperH: 5.5, tentH: 8.5, gate: true });
  addSq({ x: U1[0], z: U1[1], half: 5.2, bodyH: 15, upperHalf: 4.2, upperH: 4, tentH: 7 });
  addSq({ x: U2[0], z: U2[1], half: 5.2, bodyH: 14, upperHalf: 4.2, upperH: 4, tentH: 6.5 });
  addSq({ x: PET[0], z: PET[1], half: 5.6, bodyH: 15, upperHalf: 4.5, upperH: 4, tentH: 7 });
  // Vodovzvodnaya: round SW corner tower at the river.
  {
    const gY = ground(VOD[0], VOD[1]);
    buildRoundTower({ x: VOD[0], z: VOD[1], r: 8.0, bodyH: 24, upperH: 8, tentH: 12, star: 'red' }, gY, mat).mergeInto(out);
  }

  const parts: KremlinPart[] = [];
  for (const [material, geos] of out.buckets) {
    const merged = mergeGeometries(geos, false) || geos[0];
    for (const g of geos) g.dispose();
    merged.computeBoundingBox(); merged.computeBoundingSphere();
    parts.push({ geo: merged, mat: material });
  }
  return parts;
}

/** Deterministic tripwire used by tests: V-frame bounding box the module is allowed to occupy. */
export const KREMLIN_PERIMETER_MAX_EXTENT = { minX: -361.0, maxX: 328.2, minZ: -400.5, maxZ: 401.9 };
