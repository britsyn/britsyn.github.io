/* BIKE MOSCOW 2.0 — Moscow International Business Centre (Москва-Сити) high-fidelity cluster.
 *
 * Owner: @bike-10. Replaces the old low-poly box cluster (`buildMoscowCity`) with a detailed,
 * higher-poly, less angular skyline on the real OSM tower positions/heights (world metres):
 *   Federation (West 374 m + East 242 m), OKO (South 354 m + North 245 m), Mercury City 338 m
 *   (copper glass), Imperia 238 m (rounded glass), Evolution 246 m (twisting spiral tower),
 *   City of Capitals (302 m + 257 m), Eurasia 309 m, Naberezhnaya C/B/A (268/180/90 m),
 *   Northern Tower 108 m, Neva Towers (302 m + 254 m), Moscow Towers 199 m, Tower 2000 105 m,
 *   plus the two north-west towers (308 m / 267 m).
 *
 * Architecture: procedural curtain-wall glass textures (window grid, mullions, varied/lit panes)
 * with metre box UVs, chamfered/rounded/elliptical extruded plans (`ringPrism`), setbacks, twisting
 * segments (Evolution), mechanical bands, vertical corner fins, terraced podiums, glass/steel
 * crowns (stepped, pyramid, dome, needle spires with beacons). Every podium/foundation shaft samples
 * the active SRTM terrain and reaches 3 m below the lowest ground under its footprint, so the cluster
 * is grounded on the Presnenskaya embankment slope. Node-safe (flat colours without a DOM).
 *
 * Hooked as an early return in createLandmark('moscowCity'); colliders + OSM render-exclusion boxes
 * are supplied by MOSCOW_CITY_COLLIDERS (collision.ts) and data/landmarks.ts.
 */

import * as THREE from 'three';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import { latLonToWorld } from '../geo/coords';
import { getActiveTerrain } from './terrain';
import type { Vec2 } from '../types';

const PI = Math.PI, TAU = PI * 2;

export const MOSCOW_CITY_SITE = { lat: 55.74950, lon: 37.53899 } as const;
export const MOSCOW_CITY_APPROX_HEIGHT = 374;

type GlassColor = 'blue' | 'silver' | 'teal' | 'bronze' | 'dark' | 'green';

// ---------------------------------------------------------------------------
// Materials + procedural curtain-wall textures (lazy, DOM-guarded).
// ---------------------------------------------------------------------------

function curtainTex(): THREE.CanvasTexture | null {
  if (typeof document === 'undefined') return null;
  const c = document.createElement('canvas'); c.width = c.height = 256;
  const g = c.getContext('2d'); if (!g) return null;
  g.fillStyle = '#dfe6ea'; g.fillRect(0, 0, 256, 256); // mullion grid
  const cols = 4, rows = 6, cw = 256 / cols, rh = 256 / rows;
  let s = 0x51a7c0de;
  const rnd = (): number => { s = (Math.imul(s, 1664525) + 1013904223) >>> 0; return s / 4294967296; };
  for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) {
    const v = rnd();
    const base = 212 + Math.floor(v * 26); // varied pane brightness
    const lit = rnd() < 0.035;
    g.fillStyle = lit ? '#ffe6b0' : `rgb(${base - 22},${base - 6},${base + 14})`;
    g.fillRect(c * cw + 3, r * rh + 3, cw - 6, rh - 6);
    // sky reflection gradient inside each pane
    const grd = g.createLinearGradient(0, r * rh + 3, 0, r * rh + rh - 3);
    grd.addColorStop(0, 'rgba(255,255,255,0.20)'); grd.addColorStop(0.55, 'rgba(255,255,255,0.03)'); grd.addColorStop(1, 'rgba(0,0,0,0.12)');
    g.fillStyle = grd; g.fillRect(c * cw + 3, r * rh + 3, cw - 6, rh - 6);
  }
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.wrapS = t.wrapT = THREE.RepeatWrapping; t.anisotropy = 4; t.needsUpdate = true;
  return t;
}

interface McMats { glass: Record<GlassColor, THREE.Material>; steel: THREE.Material; concrete: THREE.Material; stone: THREE.Material; gold: THREE.Material; beacon: THREE.Material; }
let mcMats: McMats | null = null;
function M(): McMats {
  if (mcMats) return mcMats;
  const tex = curtainTex();
  // Material names: lm_glass*/lm_steel/lm_gold/lm_granite/lm_cs_trim opt into @bike-11's photo-PBR
  // landmark pass (curtain-wall glass, brushed metal, gold, granite); the procedural canvas textures
  // below remain as the fallback when those keys are unknown. Bronze glass and the beacon stay custom.
  const glass = (name: string, color: number, rough = 0.26, metal = 0.55) => {
    const m = new THREE.MeshStandardMaterial({ name, map: tex, color, roughness: rough, metalness: metal, envMapIntensity: 0.85 });
    return m;
  };
  const std = (name: string, color: number, o: THREE.MeshStandardMaterialParameters = {}) => { const m = new THREE.MeshStandardMaterial({ color, ...o }); m.name = name; return m; };
  mcMats = {
    glass: {
      blue: glass('lm_glassBlue', 0x6389a8), silver: glass('lm_glassSilver', 0xb7c4cd, 0.24, 0.55), teal: glass('lm_glassTeal', 0x5f8a8d),
      bronze: glass('mc_glassBronze', 0xa86f40, 0.32, 0.45), dark: glass('lm_glassDark', 0x3c4c5c, 0.26, 0.55), green: glass('mc_glassGreen', 0x6c9186, 0.28, 0.45),
    },
    steel: std('lm_steel', 0xc4c8cc, { metalness: 0.72, roughness: 0.34 }),
    concrete: std('lm_cs_trim', 0xa39e96, { roughness: 0.9 }),
    stone: std('lm_granite', 0x827c74, { roughness: 0.86, metalness: 0.02 }),
    gold: std('lm_gold', 0xd8b055, { metalness: 0.7, roughness: 0.3 }),
    beacon: std('mc_beacon', 0xff4433, { emissive: 0xcc2211, emissiveIntensity: 1.0, roughness: 0.5 }),
  };
  return mcMats;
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
    else if (!g.getAttribute('uv')) projectUV(g, 8); // keep attributes compatible for merging
    const list = this.buckets.get(mat); if (list) list.push(g); else this.buckets.set(mat, [g]);
  }
}

function box(w: number, h: number, d: number, x: number, y: number, z: number): THREE.BufferGeometry {
  const g = new THREE.BoxGeometry(w, h, d); g.translate(x, y, z); return g;
}
function cyl(rt: number, rb: number, h: number, seg: number, x: number, y: number, z: number): THREE.BufferGeometry {
  const g = new THREE.CylinderGeometry(rt, rb, h, seg); g.translate(x, y, z); return g;
}

type Ring = number[][]; // [x, z] points

function rectRing(w: number, d: number, chamfer = 0): Ring {
  const hw = w / 2, hd = d / 2, c = Math.min(chamfer, hw * 0.85, hd * 0.85);
  if (c <= 0.02) return [[-hw, -hd], [hw, -hd], [hw, hd], [-hw, hd]];
  return [[-hw + c, -hd], [hw - c, -hd], [hw, -hd + c], [hw, hd - c], [hw - c, hd], [-hw + c, hd], [-hw, hd - c], [-hw, -hd + c]];
}
function roundRing(r: number, seg: number, rz = r): Ring {
  const out: Ring = []; for (let i = 0; i < seg; i++) { const a = (i / seg) * TAU; out.push([Math.cos(a) * r, Math.sin(a) * rz]); } return out;
}
function rotRing(ring: Ring, ang: number): Ring {
  if (!ang) return ring; const c = Math.cos(ang), s = Math.sin(ang);
  return ring.map(([x, z]) => [x * c - z * s, x * s + z * c]);
}
function scaleRing(ring: Ring, s: number): Ring { return ring.map(([x, z]) => [x * s, z * s]); }

/** Extruded prism between y0 and y1 from ring (convex, increasing-angle order), optional top ring. */
function ringPrismRaw(bottom: Ring, y0: number, y1: number, top?: Ring, capTop = true, capBottom = false): THREE.BufferGeometry {
  const B = top && top.length === bottom.length ? top : bottom;
  const n = bottom.length; const pos: number[] = [];
  const push = (p: number[], q: number[], r: number[]): void => { pos.push(p[0], p[1], p[2], q[0], q[1], q[2], r[0], r[1], r[2]); };
  for (let i = 0; i < n; i++) {
    const j = (i + 1) % n;
    const a0 = [bottom[i][0], y0, bottom[i][1]], a1 = [bottom[j][0], y0, bottom[j][1]];
    const b0 = [B[i][0], y1, B[i][1]], b1 = [B[j][0], y1, B[j][1]];
    push(a0, b0, a1); push(a1, b0, b1);
  }
  if (capTop) {
    // fan from the top-ring centroid (normal +Y: order c, b1, b0)
    let cx = 0, cz = 0; for (const p of B) { cx += p[0]; cz += p[1]; } cx /= n; cz /= n;
    const c = [cx, y1, cz];
    for (let i = 0; i < n; i++) { const j = (i + 1) % n; push(c, [B[j][0], y1, B[j][1]], [B[i][0], y1, B[i][1]]); }
  }
  if (capBottom) {
    let cx = 0, cz = 0; for (const p of bottom) { cx += p[0]; cz += p[1]; } cx /= n; cz /= n;
    const c = [cx, y0, cz];
    for (let i = 0; i < n; i++) { const j = (i + 1) % n; push(c, [bottom[i][0], y0, bottom[i][1]], [bottom[j][0], y0, bottom[j][1]]); }
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  g.computeVertexNormals();
  return g;
}

// ---------------------------------------------------------------------------
// Parametric glass skyscraper.
// ---------------------------------------------------------------------------

interface Key { t: number; s: number } // shaft profile: t in 0..1, plan scale s
interface TowerSpec {
  x: number; z: number; // world metres
  w: number; d: number; h: number; // plan size + roof height (metres)
  color: GlassColor;
  chamfer?: number; round?: number; // round = segment count for cylindrical/elliptical plan
  rot?: number; // radians
  twist?: number; // total twist in radians across the shaft
  profile?: Key[]; // shaft setbacks / taper
  crown?: 'flat' | 'step' | 'pyramid' | 'spire' | 'dome';
  crownH?: number; spireH?: number; spireMat?: 'steel' | 'gold';
  steps?: number; // step crown count
  fins?: number; // vertical corner fins (0 | 4 | 8)
  podium?: { w: number; d: number; h: number; color?: GlassColor };
  litTop?: boolean;
}

interface Ctx { gb: GB; ox: number; oz: number; tBase: number; terrain: ReturnType<typeof getActiveTerrain>; }
function groundAt(ctx: Ctx, wx: number, wz: number): number {
  return ctx.terrain ? ctx.terrain.heightAt(wx, wz) - ctx.tBase : 0;
}

function buildTower(ctx: Ctx, sp: TowerSpec): void {
  const { gb } = ctx; const m = M();
  const gx = sp.x - ctx.ox, gz = sp.z - ctx.oz; // model-local x,z
  const rot = sp.rot ?? 0;
  // Every extruded plan is centred on the tower axis: build at (0,0) and translate to (gx,gz).
  const ringPrism = (bottom: Ring, y0: number, y1: number, top?: Ring, capTop = true, capBottom = false): THREE.BufferGeometry => {
    const g = ringPrismRaw(bottom, y0, y1, top, capTop, capBottom); g.translate(gx, 0, gz); return g;
  };
  const baseRing = (scale = 1): Ring => {
    const r = sp.round ? roundRing(sp.w / 2 * scale, sp.round, sp.d / 2 * scale) : rectRing(sp.w * scale, sp.d * scale, (sp.chamfer ?? Math.min(sp.w, sp.d) * 0.12) * scale);
    return rotRing(r, rot);
  };
  // Terrain-fitted foundation: lowest local ground under the podium/tower footprint.
  const hw = (sp.podium ? sp.podium.w : sp.w) / 2, hd = (sp.podium ? sp.podium.d : sp.d) / 2;
  let gMin = groundAt(ctx, sp.x, sp.z);
  const cR = Math.cos(rot), sR = Math.sin(rot);
  for (const [lx, lz] of [[-hw, -hd], [hw, -hd], [hw, hd], [-hw, hd]] as const) {
    const wx = sp.x + lx * cR + lz * sR, wz = sp.z - lx * sR + lz * cR;
    const gg = groundAt(ctx, wx, wz); if (gg < gMin) gMin = gg;
  }
  const foundBottom = Math.min(gMin, 0) - 3.0;
  const podH = sp.podium ? sp.podium.h : 0;
  const podTop = podH > 0 ? Math.max(podH, gMin + 5) : 0;

  // Podium / plinth with foundation shaft down to terrain.
  if (sp.podium) {
    const p = sp.podium; const pr = rotRing(rectRing(p.w, p.d, Math.min(p.w, p.d) * 0.08), rot);
    // Stone plinth above the terrain-fitted foundation, glazed retail curtain wall above it,
    // concrete coping and a steel roof edge.
    const plinthTop = Math.min(podTop - 5, Math.max(4.8, gMin + 4.8));
    gb.add(ringPrism(pr, foundBottom, plinthTop, undefined, false), m.stone, 10);
    gb.add(ringPrism(scaleRing(pr, 0.985), plinthTop, podTop - 0.9, undefined, false), m.glass[p.color ?? sp.color], 10);
    for (let yy = plinthTop + 9; yy < podTop - 3; yy += 9) gb.add(ringPrism(scaleRing(pr, 0.995), yy, yy + 0.5, undefined, false), m.steel);
    gb.add(ringPrism(scaleRing(pr, 0.985), podTop - 0.9, podTop, undefined, true), m.concrete, 10);
    gb.add(ringPrism(scaleRing(pr, 1.01), podTop, podTop + 1.2, undefined, true), m.steel);
  } else {
    const f = baseRing(1.08);
    gb.add(ringPrism(f, foundBottom, Math.max(3, gMin + 6), undefined, true), m.stone, 10);
  }
  const shaftStart = podH > 0 ? podTop + 1.2 : Math.max(0, podH) + (gMin > 0 ? gMin : 0);

  // Shaft profile (default straight) + optional twist.
  const prof: Key[] = sp.profile && sp.profile.length >= 2 ? sp.profile : [{ t: 0, s: 1 }, { t: 1, s: 1 }];
  const roofY = sp.h - (sp.crown && sp.crown !== 'flat' ? 0 : 0);
  const shaftH = roofY - shaftStart;
  const twist = sp.twist ?? 0;
  const segDiv = twist ? 14 : Math.max(4, prof.length * 2);
  const ringAt = (t: number): Ring => {
    // piecewise-linear interpolation of profile scale
    let s = prof[prof.length - 1].s;
    if (t <= prof[0].t) s = prof[0].s;
    else for (let i = 0; i < prof.length - 1; i++) {
      if (t <= prof[i + 1].t) { const u = (t - prof[i].t) / Math.max(1e-6, prof[i + 1].t - prof[i].t); s = prof[i].s + (prof[i + 1].s - prof[i].s) * u; break; }
    }
    return rotRing(baseRing(s), twist * t);
  };
  for (let i = 0; i < segDiv; i++) {
    const t0 = i / segDiv, t1 = (i + 1) / segDiv;
    gb.add(ringPrism(ringAt(t0), shaftStart + shaftH * t0, shaftStart + shaftH * t1 + 0.01, ringAt(t1), false), m.glass[sp.color], 12);
  }
  // Roof slab.
  const topRing = ringAt(1);
  gb.add(ringPrism(scaleRing(topRing, 1.005), roofY, roofY + 0.8, undefined, true), m.steel);

  // Mechanical floor bands (darker glass + steel belt) at ~ every 90 m.
  const nBands = Math.max(0, Math.floor(shaftH / 95));
  for (let b = 1; b <= nBands; b++) {
    const t = (b * 95) / shaftH; if (t > 0.94) break;
    const y = shaftStart + shaftH * t;
    gb.add(ringPrism(scaleRing(ringAt(t), 1.025), y - 2.2, y + 2.2, undefined, false), m.glass.dark, 12);
    gb.add(ringPrism(scaleRing(ringAt(t), 1.035), y + 2.2, y + 3.0, undefined, false), m.steel);
  }

  // Vertical corner fins.
  const fins = sp.fins ?? (sp.round ? 0 : 4);
  if (fins > 0) {
    if (sp.round) {
      const r = sp.w / 2 + 0.35;
      for (let k = 0; k < fins; k++) {
        const a = (k / fins) * TAU + rot; const fx = Math.cos(a) * r, fz = Math.sin(a) * r;
        const g = new THREE.BoxGeometry(0.9, shaftH, 0.9); g.rotateY(-a); g.translate(gx + fx, shaftStart + shaftH / 2, gz + fz); gb.add(g, m.steel);
      }
    } else {
      const hw2 = sp.w / 2 * prof[prof.length - 1].s + 0.3, hd2 = sp.d / 2 * prof[prof.length - 1].s + 0.3;
      const pts: [number, number][] = fins >= 8
        ? [[hw2, -hd2 * 0.55], [hw2, hd2 * 0.55], [-hw2, hd2 * 0.55], [-hw2, -hd2 * 0.55], [hw2 * 0.55, -hd2], [-hw2 * 0.55, -hd2], [-hw2 * 0.55, hd2], [hw2 * 0.55, hd2]]
        : [[hw2, -hd2], [hw2, hd2], [-hw2, hd2], [-hw2, -hd2]];
      for (const [lx, lz] of pts) {
        const fx = lx * cR + lz * sR, fz = -lx * sR + lz * cR;
        gb.add(box(1.1, shaftH, 1.1, gx + fx, shaftStart + shaftH / 2, gz + fz), m.steel);
      }
    }
  }

  // Crown.
  const crown = sp.crown ?? 'flat';
  const crownH = sp.crownH ?? 0;
  const spireH = sp.spireH ?? 0;
  const spireMat = sp.spireMat === 'gold' ? m.gold : m.steel;
  let topY = roofY + 0.8;
  if (crown === 'step') {
    const steps = sp.steps ?? 3; const stepH = crownH / steps;
    for (let k = 0; k < steps; k++) {
      const sc = Math.pow(0.74, k + 1);
      const r = scaleRing(ringAt(1), sc);
      gb.add(ringPrism(r, topY, topY + stepH, undefined, true), m.glass[k % 2 === 0 ? sp.color : 'silver'], 12);
      gb.add(ringPrism(scaleRing(r, 1.03), topY + stepH - 0.5, topY + stepH + 0.4, undefined, false), m.steel);
      topY += stepH;
    }
    gb.add(ringPrism(scaleRing(topRing, 0.74 ** (steps + 1)), topY, topY + 1.0, undefined, true), m.steel);
  } else if (crown === 'pyramid') {
    const tip = 0.16;
    gb.add(ringPrism(ringAt(1), topY, topY + crownH, scaleRing(topRing, tip), true), m.glass[sp.color], 12);
    gb.add(ringPrism(scaleRing(topRing, 0.99), topY, topY + 1.2, undefined, false), m.steel);
    topY += crownH;
  } else if (crown === 'dome') {
    const rr = Math.min(sp.w, sp.d) / 2 * 0.92;
    const g = new THREE.SphereGeometry(rr, 20, 9, 0, TAU, 0, PI / 2);
    g.scale(1, (crownH || rr * 0.55) / rr, 1); g.translate(gx, topY, gz);
    gb.add(g, m.glass[sp.color], 12);
    gb.add(ringPrism(scaleRing(topRing, 1.02), topY - 0.4, topY + 0.8, undefined, false), m.steel);
    topY += crownH || rr * 0.55;
  } else if (crown === 'spire') {
    // tapering glass needle crown
    gb.add(ringPrism(ringAt(1), topY, topY + Math.min(20, crownH || 4), scaleRing(topRing, 0.4), true), m.glass[sp.color], 12);
    topY += Math.min(20, crownH || 4);
  }
  if (spireH > 0) {
    const rBase = Math.max(1.2, Math.min(sp.w, sp.d) * 0.09);
    gb.add(cyl(0.15, rBase, spireH, 8, gx, topY + spireH / 2, gz), spireMat);
    gb.add(new THREE.SphereGeometry(Math.max(0.6, rBase * 0.32), 8, 6).translate(gx, topY + spireH * 0.55, gz), spireMat);
    if (sp.litTop !== false) gb.add(new THREE.SphereGeometry(0.55, 8, 6).translate(gx, topY + spireH + 0.3, gz), m.beacon);
    topY += spireH;
  } else if (crown !== 'flat') {
    gb.add(new THREE.SphereGeometry(0.6, 8, 6).translate(gx, topY + 0.6, gz), m.beacon);
  }
}

// ---------------------------------------------------------------------------
// Real cluster (world metres from OSM/Wikidata tower positions and heights).
// ---------------------------------------------------------------------------

const TOWERS: TowerSpec[] = [
  // Federation (West 374 m + East 242 m) on a shared podium.
  { x: -5042, z: 654, w: 44, d: 44, h: 340, color: 'blue', chamfer: 8, rot: 0.12, profile: [{ t: 0, s: 1 }, { t: 0.55, s: 0.94 }, { t: 0.8, s: 0.82 }, { t: 1, s: 0.66 }], crown: 'step', crownH: 16, steps: 2, spireH: 18, spireMat: 'steel', podium: { w: 96, d: 84, h: 26, color: 'silver' }, fins: 8 },
  { x: -4988, z: 700, w: 38, d: 38, h: 226, color: 'silver', chamfer: 7, rot: 0.12, profile: [{ t: 0, s: 1 }, { t: 0.7, s: 0.9 }, { t: 1, s: 0.74 }], crown: 'step', crownH: 10, steps: 2, spireH: 6, spireMat: 'steel', fins: 8 },
  // OKO (South 354 m + North 245 m).
  { x: -5211, z: 713, w: 38, d: 40, h: 318, color: 'silver', chamfer: 7, rot: -0.2, profile: [{ t: 0, s: 1 }, { t: 0.6, s: 0.92 }, { t: 0.85, s: 0.76 }, { t: 1, s: 0.56 }], crown: 'pyramid', crownH: 24, spireH: 12, spireMat: 'steel', podium: { w: 92, d: 118, h: 28, color: 'dark' }, fins: 8 },
  { x: -5186, z: 640, w: 44, d: 38, h: 232, color: 'blue', chamfer: 7, rot: -0.2, profile: [{ t: 0, s: 1 }, { t: 0.75, s: 0.9 }, { t: 1, s: 0.72 }], crown: 'step', crownH: 9, steps: 2, spireH: 4, fins: 8 },
  // Mercury City Tower — copper/bronze glass, stepped angular top.
  { x: -4876, z: 591, w: 54, d: 46, h: 304, color: 'bronze', chamfer: 10, rot: 0.5, profile: [{ t: 0, s: 1 }, { t: 0.55, s: 0.93 }, { t: 0.82, s: 0.78 }, { t: 1, s: 0.58 }], crown: 'step', crownH: 22, steps: 3, spireH: 12, spireMat: 'gold', podium: { w: 86, d: 78, h: 22 }, fins: 8 },
  // Imperia — rounded glass tower with curved crown.
  { x: -4831, z: 849, w: 56, d: 46, h: 220, color: 'teal', round: 24, rot: 0.3, profile: [{ t: 0, s: 1 }, { t: 0.8, s: 0.94 }, { t: 1, s: 0.86 }], crown: 'dome', crownH: 12, spireH: 6, fins: 8, podium: { w: 82, d: 76, h: 20 } },
  // Evolution — twisting spiral tower (156° twist).
  { x: -4715, z: 831, w: 42, d: 42, h: 238, color: 'silver', chamfer: 7, twist: 2.72, crown: 'flat', podium: { w: 70, d: 70, h: 18, color: 'blue' }, fins: 0 },
  // City of Capitals (Moscow 302 m + St Petersburg 257 m).
  { x: -4912, z: 930, w: 40, d: 44, h: 278, color: 'silver', chamfer: 7, rot: 0.24, profile: [{ t: 0, s: 1 }, { t: 0.72, s: 0.92 }, { t: 1, s: 0.76 }], crown: 'step', crownH: 12, steps: 2, spireH: 12, spireMat: 'steel', podium: { w: 104, d: 120, h: 24 }, fins: 8 },
  { x: -4868, z: 986, w: 36, d: 40, h: 236, color: 'blue', chamfer: 6, rot: 0.24, profile: [{ t: 0, s: 1 }, { t: 0.75, s: 0.9 }, { t: 1, s: 0.72 }], crown: 'step', crownH: 10, steps: 2, spireH: 11, spireMat: 'steel', fins: 8 },
  // Eurasia — rounded-square glass tower with stepped top.
  { x: -5176, z: 777, w: 48, d: 48, h: 286, color: 'teal', chamfer: 11, rot: 0.1, profile: [{ t: 0, s: 1 }, { t: 0.78, s: 0.94 }, { t: 0.9, s: 0.82 }, { t: 1, s: 0.7 }], crown: 'step', crownH: 9, steps: 2, spireH: 14, spireMat: 'steel', podium: { w: 90, d: 84, h: 22 }, fins: 8 },
  // Naberezhnaya Tower C / B / A.
  { x: -5040, z: 938, w: 46, d: 32, h: 256, color: 'blue', chamfer: 8, rot: 0.08, profile: [{ t: 0, s: 1 }, { t: 0.82, s: 0.94 }, { t: 1, s: 0.82 }], crown: 'step', crownH: 7, steps: 1, spireH: 5, podium: { w: 70, d: 110, h: 24 }, fins: 8 },
  { x: -5072, z: 978, w: 36, d: 28, h: 172, color: 'silver', chamfer: 6, rot: 0.08, crown: 'step', crownH: 6, steps: 1, spireH: 4, fins: 4 },
  { x: -4996, z: 1006, w: 32, d: 26, h: 86, color: 'teal', chamfer: 5, rot: 0.08, crown: 'flat', fins: 4 },
  // Northern Tower — long stepped glass complex (108 m).
  { x: -5295, z: 430, w: 36, d: 70, h: 100, color: 'blue', chamfer: 6, crown: 'flat', podium: { w: 60, d: 180, h: 16 }, fins: 4 },
  { x: -5295, z: 470, w: 30, d: 40, h: 78, color: 'silver', chamfer: 5, crown: 'flat', fins: 4 },
  // Neva Towers 1 & 2.
  { x: -5234, z: 516, w: 36, d: 44, h: 288, color: 'silver', chamfer: 7, rot: 0.42, profile: [{ t: 0, s: 1 }, { t: 0.8, s: 0.92 }, { t: 1, s: 0.8 }], crown: 'step', crownH: 8, steps: 1, spireH: 6, podium: { w: 124, d: 96, h: 18 }, fins: 8 },
  { x: -5212, z: 446, w: 40, d: 40, h: 236, color: 'blue', chamfer: 7, rot: 0.42, profile: [{ t: 0, s: 1 }, { t: 0.78, s: 0.9 }, { t: 1, s: 0.74 }], crown: 'step', crownH: 10, steps: 2, spireH: 8, fins: 8 },
  // Moscow Towers (2023) — wide stepped glass blocks.
  { x: -4795, z: 546, w: 40, d: 40, h: 184, color: 'dark', chamfer: 7, crown: 'step', crownH: 9, steps: 2, spireH: 6, podium: { w: 140, d: 120, h: 20, color: 'silver' }, fins: 8 },
  { x: -4832, z: 520, w: 32, d: 32, h: 146, color: 'silver', chamfer: 6, crown: 'flat', fins: 4 },
  // North-west towers (OSM unnamed 308 m / 267 m).
  { x: -5179, z: 286, w: 38, d: 38, h: 282, color: 'silver', chamfer: 7, crown: 'step', crownH: 12, steps: 2, spireH: 14, fins: 8, podium: { w: 112, d: 112, h: 14 } },
  { x: -5106, z: 328, w: 40, d: 34, h: 252, color: 'teal', chamfer: 6, crown: 'step', crownH: 8, steps: 1, spireH: 7, fins: 4 },
  // Tower 2000 (east end, bronze glass).
  { x: -4451, z: 1056, w: 42, d: 42, h: 96, color: 'bronze', chamfer: 8, crown: 'step', crownH: 5, steps: 1, spireH: 4, fins: 8 },
];

/** Colliders for towers whose OSM footprints are outside the old r=270 exclusion circle (world metres). */
export const MOSCOW_CITY_COLLIDERS: Vec2[][] = (() => {
  const rect = (cx: number, cz: number, hw: number, hd: number): Vec2[] => [
    [cx - hw, cz - hd], [cx + hw, cz - hd], [cx + hw, cz + hd], [cx - hw, cz + hd],
  ];
  const out: Vec2[][] = [];
  for (const t of TOWERS) {
    const dist = Math.hypot(t.x - (-4899.5), t.z - 700.5);
    if (dist <= 270) continue; // OSM collider retained for towers inside the circle
    const hw = (t.podium ? t.podium.w : t.w) / 2 + 1, hd = (t.podium ? t.podium.d : t.d) / 2 + 1;
    out.push(rect(t.x, t.z, hw, hd));
  }
  return out;
})();

/** Build the detailed Moscow City cluster (local frame: origin at the LANDMARKS entry). */
export function createMoscowCity(opts: { scale?: number } = {}): THREE.Group {
  const [ox, oz] = latLonToWorld(MOSCOW_CITY_SITE.lat, MOSCOW_CITY_SITE.lon);
  const terrain = getActiveTerrain();
  const tBase = terrain ? terrain.heightAt(ox, oz) : 0;
  const gb = new GB();
  const ctx: Ctx = { gb, ox, oz, tBase, terrain };
  // buildTower already emits coordinates relative to the landmark origin (world - origin).
  const local: Ctx = { gb, ox, oz, tBase, terrain };
  for (const t of TOWERS) buildTower(local, t);
  const group = new THREE.Group(); group.name = 'landmark:moscowCity';
  let tris = 0;
  for (const [mat, geos] of gb.buckets) {
    const merged = mergeGeometries(geos, false); if (!merged) continue;
    for (const g of geos) g.dispose();
    merged.computeBoundingBox(); merged.computeBoundingSphere();
    tris += merged.getAttribute('position').count / 3;
    const mesh = new THREE.Mesh(merged, mat); mesh.name = 'moscowCity:' + (mat as THREE.Material).name;
    mesh.castShadow = true; mesh.receiveShadow = true; group.add(mesh);
  }
  group.userData.kind = 'moscowCity';
  group.userData.height = MOSCOW_CITY_APPROX_HEIGHT;
  group.userData.footprint = [1000, 1000];
  group.userData.triangles = Math.round(tris);
  const scale = opts.scale && Number.isFinite(opts.scale) && opts.scale > 0 ? opts.scale : 1;
  if (scale !== 1) { group.scale.setScalar(scale); group.userData.height = Math.round(MOSCOW_CITY_APPROX_HEIGHT * scale); }
  return group;
}
