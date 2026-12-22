/* BIKE MOSCOW 2.0 — Manezhnaya Square edge: Гостиница «Москва» + купол «Охотного Ряда».
 *
 * Two unclaimed landmarks on the north-west approach to Red Square, replacing two glaring
 * OSM extrusions:
 *
 *  1. hotelMoskva  — OSM "Four Seasons Hotel Moscow" (tile 0_-1 #235) was a flat dark
 *     52 m grid slab, 86 x 184 m. The real building (Hotel Moskva, 1932–1935, A. V. Shchusev;
 *     facade recreated 2014) is a monumental Stalinist hotel: 14-storey south block with an
 *     8-column six-storey portico over the entrance, loggia arcades, pilasters, cornices,
 *     corner towers with lanterns, and a 10-storey wing to the north.
 *
 *  2. okhotnyRyad  — OSM "Торговый комплекс «Охотный ряд»" (tile -1_-1 #527) is an *underground*
 *     mall whose footprint was extruded to a 46 m glass tower. Manezhnaya Square is flat; its
 *     only above-ground structure is the low glazed dome pavilion. Here: 60 m granite plinth,
 *     a low steel-ribbed glass dome (~10 m) and gold finial; the 46 m phantom block is gone.
 *
 * Both models are self-contained, deterministic, merged per material (6 draw calls for the
 * hotel + 4 for the dome), textures procedurally generated (Node-safe flat-colour fallback).
 * Footprint colliders match the rendered massing exactly (see collision.ts); the excluded
 * OSM footprints are marked noCollision in data/landmarks.ts so no invisible walls remain.
 */

import * as THREE from 'three';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import { latLonToWorld } from '../geo/coords';
import type { Vec2 } from '../types';

const PI = Math.PI;

// ---------------------------------------------------------------------------
// Sites (world metres; x east, z south). Origin = landmark placement point.
// ---------------------------------------------------------------------------

export const HOTEL_MOSKVA_SITE = { lat: 55.757453, lon: 37.617987, heading: 0 } as const;
export const HOTEL_HALF_W = 43;
export const HOTEL_HALF_D = 92;
export const HOTEL_MOSKVA_APPROX_HEIGHT = 64.5;

export const OKHOTNY_RYAD_SITE = { lat: 55.756214, lon: 37.615142, heading: 0 } as const;
export const OKHOTNY_DOME_RADIUS = 30;
export const OKHOTNY_RYAD_APPROX_HEIGHT = 15.5;

const [HX, HZ] = latLonToWorld(HOTEL_MOSKVA_SITE.lat, HOTEL_MOSKVA_SITE.lon);
const [OX, OZ] = latLonToWorld(OKHOTNY_RYAD_SITE.lat, OKHOTNY_RYAD_SITE.lon);

/** Hard colliders, world metres (rectangles / circle polygon). */
export const HOTEL_MOSKVA_FOOTPRINT_WORLD: Vec2[] = [
  [HX - HOTEL_HALF_W, HZ - HOTEL_HALF_D], [HX + HOTEL_HALF_W, HZ - HOTEL_HALF_D],
  [HX + HOTEL_HALF_W, HZ + HOTEL_HALF_D], [HX - HOTEL_HALF_W, HZ + HOTEL_HALF_D],
];
export const OKHOTNY_RYAD_FOOTPRINT_WORLD: Vec2[] = Array.from({ length: 20 }, (_, i) => {
  const a = (i / 20) * PI * 2; return [OX + Math.cos(a) * OKHOTNY_DOME_RADIUS, OZ + Math.sin(a) * OKHOTNY_DOME_RADIUS] as Vec2;
});

/** Oriented exclusion-box parameters (world metres) shared with data/landmarks.ts and tests. */
export const HOTEL_MOSKVA_EXCLUSION_BOX = { cx: HX, cz: HZ, halfU: HOTEL_HALF_D, halfV: HOTEL_HALF_W, ang: 90 * PI / 180 };
export const OKHOTNY_RYAD_EXCLUSION_BOX = { cx: -134.1, cz: -36.5, halfU: 73.1, halfV: 71.7, ang: -57.6 * PI / 180 };

// ---------------------------------------------------------------------------
// Materials (lazy, shared).
// ---------------------------------------------------------------------------

function canvasTex(draw: (g: CanvasRenderingContext2D) => void, repeat = true): THREE.CanvasTexture | null {
  if (typeof document === 'undefined') return null;
  const c = document.createElement('canvas'); c.width = c.height = 256;
  const g = c.getContext('2d'); if (!g) return null;
  draw(g);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4;
  if (repeat) { t.wrapS = t.wrapT = THREE.RepeatWrapping; }
  t.needsUpdate = true; return t;
}

function stuccoTex(): THREE.CanvasTexture | null {
  return canvasTex((g) => {
    g.fillStyle = '#e6e1d7'; g.fillRect(0, 0, 256, 256);
    let s = 0x51a7c0de;
    for (let i = 0; i < 2400; i++) {
      s = (Math.imul(s, 1664525) + 1013904223) >>> 0;
      const x = s % 256, y = (s >>> 8) % 256, v = 205 + ((s >>> 16) % 44);
      g.fillStyle = `rgba(${v},${v - 4},${v - 10},0.2)`; g.fillRect(x, y, 2, 2);
    }
    g.strokeStyle = 'rgba(110,100,88,0.10)'; g.lineWidth = 2;
    for (let y = 64; y < 256; y += 64) { g.beginPath(); g.moveTo(0, y); g.lineTo(256, y); g.stroke(); }
  });
}

function graniteTex(): THREE.CanvasTexture | null {
  return canvasTex((g) => {
    g.fillStyle = '#b9b2a8'; g.fillRect(0, 0, 256, 256);
    let s = 0x9e3779b9;
    for (let i = 0; i < 3000; i++) {
      s = (Math.imul(s, 1664525) + 1013904223) >>> 0;
      const x = s % 256, y = (s >>> 8) % 256, v = 150 + ((s >>> 16) % 80);
      g.fillStyle = `rgba(${v},${v - 6},${v - 12},0.35)`; g.fillRect(x, y, 3, 3);
    }
    g.strokeStyle = 'rgba(50,45,40,0.28)'; g.lineWidth = 2;
    for (let y = 0; y < 256; y += 42) { g.beginPath(); g.moveTo(0, y); g.lineTo(256, y); g.stroke(); }
    for (let r = 0; r < 7; r++) for (let x = (r % 2) * 40; x < 256; x += 80) { g.beginPath(); g.moveTo(x, r * 42); g.lineTo(x, r * 42 + 42); g.stroke(); }
  });
}

interface Mats { stucco: THREE.Material; granite: THREE.Material; roof: THREE.Material; glass: THREE.Material; domeGlass: THREE.Material; warm: THREE.Material; gold: THREE.Material; steel: THREE.Material; }
let mats: Mats | null = null;
function M(): Mats {
  if (mats) return mats;
  const std = (name: string, o: THREE.MeshStandardMaterialParameters) => { const m = new THREE.MeshStandardMaterial(o); m.name = name; return m; };
  // Names lm_stalin / lm_granite / lm_window(Warm) opt into @bike-11's photo-PBR landmark pass
  // (applyLandmarkPhotoMaterials swaps them for Poly Haven stucco/granite/glass with metre box UVs).
  // Roof, gold, steel and the dome glass keep these custom procedural materials.
  mats = {
    stucco: std('lm_stalin', { map: stuccoTex(), color: 0xd6cfbf, roughness: 0.88, metalness: 0.0 }),
    granite: std('lm_granite', { map: graniteTex(), color: 0x9a8f83, roughness: 0.72, metalness: 0.04 }),
    roof: std('manezh_roof', { color: 0x4f5559, roughness: 0.9, metalness: 0.0 }),
    glass: std('lm_window', { color: 0x24323b, roughness: 0.28, metalness: 0.25 }),
    domeGlass: std('manezh_dome_glass', { color: 0x6e95ad, roughness: 0.18, metalness: 0.42 }),
    warm: std('lm_windowWarm', { color: 0xf0d49a, emissive: 0xd29a45, emissiveIntensity: 0.35, roughness: 0.5 }),
    gold: std('manezh_gold', { color: 0xc89a3c, roughness: 0.35, metalness: 0.65 }),
    steel: std('manezh_steel', { color: 0x8f979c, roughness: 0.4, metalness: 0.55 }),
  };
  return mats;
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
    let u: number, v: number;
    if (Math.abs(ny) > 0.72) { u = p.getX(i); v = p.getZ(i); }
    else if (Math.abs(nx) > Math.abs(nz)) { u = p.getZ(i); v = p.getY(i); }
    else { u = p.getX(i); v = p.getY(i); }
    uvA.setXY(i, u / scale, v / scale);
  }
  uvA.needsUpdate = true;
}

class Assembly {
  private buckets = new Map<THREE.Material, THREE.BufferGeometry[]>();
  add(geo: THREE.BufferGeometry, mat: THREE.Material, uvScale = 0): void {
    const g = geo.index ? geo.toNonIndexed() : geo;
    if (!g.getAttribute('normal')) g.computeVertexNormals();
    if (uvScale > 0) projectUV(g, uvScale);
    const list = this.buckets.get(mat); if (list) list.push(g); else this.buckets.set(mat, [g]);
  }
  finish(name: string, height: number, footprint: [number, number]): THREE.Group {
    const group = new THREE.Group(); group.name = name;
    let tris = 0;
    for (const [mat, geos] of this.buckets) {
      const merged = mergeGeometries(geos, false);
      for (const g of geos) g.dispose();
      if (!merged) continue;
      merged.computeBoundingBox(); merged.computeBoundingSphere();
      tris += merged.getAttribute('position').count / 3;
      const mesh = new THREE.Mesh(merged, mat);
      mesh.name = name + ':' + (mat as THREE.Material).name; mesh.castShadow = true; mesh.receiveShadow = true;
      group.add(mesh);
    }
    group.userData.height = height; group.userData.footprint = footprint; group.userData.triangles = Math.round(tris);
    return group;
  }
}

function box(w: number, h: number, d: number, x: number, y: number, z: number): THREE.BufferGeometry {
  const g = new THREE.BoxGeometry(w, h, d); g.translate(x, y, z); return g;
}
function cyl(rt: number, rb: number, h: number, seg: number, x: number, y: number, z: number): THREE.BufferGeometry {
  const g = new THREE.CylinderGeometry(rt, rb, h, seg); g.translate(x, y, z); return g;
}
function archShape(w: number, h: number): THREE.Shape {
  const r = Math.min(w / 2, h);
  const sh = new THREE.Shape();
  sh.moveTo(-w / 2, 0); sh.lineTo(w / 2, 0); sh.lineTo(w / 2, h - r);
  sh.absarc(0, h - r, r, 0, PI, false); sh.lineTo(-w / 2, 0);
  return sh;
}
function archGeo(w: number, h: number, depth: number, curve = 4): THREE.ExtrudeGeometry {
  return new THREE.ExtrudeGeometry(archShape(w, h), { depth, bevelEnabled: false, curveSegments: curve });
}

// ---------------------------------------------------------------------------
// Hotel Moskva.
// ---------------------------------------------------------------------------

type Side = 'S' | 'N' | 'W' | 'E';

/** Box on a facade plane: u along the wall, y up, thickness d outward from offset off. */
function faceBox(side: Side, u: number, y: number, w: number, h: number, d: number, off: number): THREE.BufferGeometry {
  switch (side) {
    case 'S': return box(w, h, d, u, y, HOTEL_HALF_D + off + d / 2);
    case 'N': return box(w, h, d, u, y, -HOTEL_HALF_D - off - d / 2);
    case 'W': return box(d, h, w, -HOTEL_HALF_W - off - d / 2, y, u);
    default: return box(d, h, w, HOTEL_HALF_W + off + d / 2, y, u);
  }
}

function addWindow(facade: Assembly, side: Side, u: number, y: number, w: number, h: number, opts: { frame?: boolean; sill?: boolean; balcony?: boolean } = {}): void {
  const m = M();
  const frame = opts.frame !== false;
  if (frame) facade.add(faceBox(side, u, y, w + 0.44, h + 0.44, 0.16, -0.04), m.granite, 2);
  facade.add(faceBox(side, u, y, w, h, 0.07, 0.1), m.glass);
  if (opts.sill !== false) facade.add(faceBox(side, u, y - h / 2 - 0.12, w + 0.8, 0.16, 0.3, 0.04), m.granite, 2);
  if (opts.balcony) {
    facade.add(faceBox(side, u, y - h / 2 - 0.36, w + 1.5, 0.2, 1.0, 0.1), m.granite, 2);
    facade.add(faceBox(side, u, y - h / 2 - 0.36 + 0.55, w + 1.5, 0.9, 0.08, 1.02), m.steel);
  }
}

/** Build Гостиница «Москва» (Four Seasons) on its 86 x 184 m OSM footprint. Local origin = centre. */
export function createHotelMoskva(opts: { scale?: number } = {}): THREE.Group {
  const m = M();
  const a = new Assembly();
  const W = HOTEL_HALF_W, D = HOTEL_HALF_D; // 43, 92
  const southZ0 = 16; // the 14-storey south block starts here (z > 16), wing is north of it
  const PODIUM = 8.5; // rusticated granite ground floor
  const WING_TOP = 42; // 10-storey north wing cornice base
  const MAIN_TOP = 50; // 14-storey south block cornice base

  // Podium (granite, slightly proud of the walls) + bands.
  a.add(box(W * 2 + 1.2, PODIUM, D * 2 + 1.2, 0, PODIUM / 2, 0), m.granite, 4);
  a.add(box(W * 2 + 1.7, 0.5, D * 2 + 1.7, 0, PODIUM + 0.15, 0), m.granite, 4);
  a.add(box(W * 2 + 1.4, 0.3, D * 2 + 1.4, 0, PODIUM - 0.9, 0), m.granite, 4);

  // Massing: north wing (10 storeys) + taller south block (14 storeys).
  a.add(box(W * 2, WING_TOP - PODIUM, D + southZ0, 0, (WING_TOP + PODIUM) / 2, (southZ0 - D) / 2), m.stucco, 3);
  a.add(box(W * 2, MAIN_TOP - PODIUM, D - southZ0, 0, (MAIN_TOP + PODIUM) / 2, (D + southZ0) / 2), m.stucco, 3);

  // Roofs + parapets.
  a.add(box(W * 2 - 2, 0.4, D + southZ0 - 2, 0, WING_TOP + 0.2, (southZ0 - D) / 2), m.roof);
  a.add(box(W * 2 - 2, 0.4, D - southZ0 - 2, 0, MAIN_TOP + 0.2, (D + southZ0) / 2), m.roof);
  a.add(box(W * 2 + 0.5, 1.7, 0.6, 0, WING_TOP + 0.85, -D + 0.3), m.stucco, 3);
  a.add(box(0.6, 1.7, D + southZ0 + 2, -W + 0.3, WING_TOP + 0.85, (southZ0 - D) / 2), m.stucco, 3);
  a.add(box(0.6, 1.7, D + southZ0 + 2, W - 0.3, WING_TOP + 0.85, (southZ0 - D) / 2), m.stucco, 3);
  a.add(box(W * 2 + 0.6, 1.8, 0.6, 0, MAIN_TOP + 0.9, D - 0.3), m.stucco, 3);
  a.add(box(0.6, 1.8, D - southZ0, -W + 0.3, MAIN_TOP + 0.9, (D + southZ0) / 2), m.stucco, 3);
  a.add(box(0.6, 1.8, D - southZ0, W - 0.3, MAIN_TOP + 0.9, (D + southZ0) / 2), m.stucco, 3);
  // Rooftop plant / lift boxes.
  for (const [rx, rz, rw, rd, rh] of [[-18, -30, 14, 20, 4.5], [16, -52, 12, 14, 3.6], [8, 40, 16, 12, 4.0], [-20, 62, 10, 14, 3.4]] as const) {
    a.add(box(rw, rh, rd, rx, (rx > 0 && rz < 0 ? WING_TOP : MAIN_TOP) + rh / 2 + 0.4, rz), m.roof);
  }

  // ---- South (main) facade: cornices, corner towers, portico, loggias, wings, parapet.
  // Main cornice at 50 m, secondary cornice at 44 m, frieze band.
  a.add(faceBox('S', 0, MAIN_TOP + 0.2, W * 2 + 1.6, 1.1, 1.4, -0.1), m.granite, 3);
  a.add(faceBox('S', 0, MAIN_TOP - 0.35, W * 2 + 1.0, 0.35, 0.9, 0.02), m.stucco, 3);
  a.add(faceBox('S', 0, 43.6, W * 2 + 0.9, 0.42, 0.8, 0.02), m.stucco, 3);
  a.add(faceBox('S', 0, PODIUM + 0.5, W * 2 + 0.4, 0.3, 0.6, 0.1), m.granite, 3);
  // Parapet.
  a.add(faceBox('S', 0, MAIN_TOP + 1.9, W * 2 + 0.2, 1.8, 0.5, 0.0), m.stucco, 3);
  a.add(faceBox('S', 0, MAIN_TOP + 2.85, W * 2 + 0.4, 0.18, 0.7, 0.0), m.granite, 3);

  // South wing bays (outside the central portico): 5 bays each side, 10 floors.
  const sBays = [-33.0, -28.2, -23.3, -19.0, 19.0, 23.3, 28.2, 33.0];
  const sFloors = [11.4, 15.0, 18.6, 22.2, 25.8, 29.4, 33.0, 36.6, 40.2, 43.8, 47.2];
  for (const u of sBays) {
    for (let f = 0; f < sFloors.length; f++) {
      addWindow(a, 'S', u, sFloors[f], 2.0, 2.55, { balcony: (f === 1 || f === 5) && Math.abs(u) < 36, frame: true });
    }
  }
  // Granite podium arcade (ground-floor shop / entrance arches) on the south wings.
  for (const u of [-38, -33, -28, -23, -19.5, 19.5, 23, 28, 33, 38]) {
    a.add(archGeo(3.0, 4.8, 0.2, 4).translate(u, PODIUM * 0.35, D + 0.62), m.glass);
    a.add(archGeo(3.5, 5.2, 0.16, 4).translate(u, PODIUM * 0.35 - 0.15, D + 0.58), m.granite, 2);
  }

  // Central 8-column six-storey portico (x -16.8..16.8, y 8.8..33.0), open terrace above.
  for (let i = 0; i < 8; i++) {
    const cx = -14.7 + i * 4.2;
    a.add(box(1.5, 0.7, 1.5, cx, PODIUM + 0.45, D + 1.5), m.granite, 2);
    a.add(box(1.05, 23.6, 1.05, cx, PODIUM + 0.7 + 11.8, D + 1.5), m.granite, 2);
    a.add(box(1.5, 0.75, 1.5, cx, 32.9, D + 1.5), m.granite, 2);
  }
  // Portico entablature + frieze + open terrace with balustrade.
  a.add(box(34.6, 2.1, 3.4, 0, 34.1, D + 1.25), m.granite, 3);
  a.add(box(35.4, 0.45, 3.9, 0, 35.35, D + 1.2), m.stucco, 3);
  a.add(box(33.4, 0.34, 0.36, 0, 36.0, D + 2.9), m.granite, 3);
  for (let x = -16.2; x <= 16.2; x += 1.35) a.add(cyl(0.11, 0.15, 1.15, 6, x, 35.7, D + 2.9), m.granite);
  // Behind the colonnade: three tall recessed loggia arches + balustraded loggia balconies.
  for (const u of [-10.4, 0, 10.4]) {
    a.add(archGeo(7.3, 13.3, 0.16, 5).translate(u, 11.4, D + 0.02), m.granite, 2);
    a.add(archGeo(6.2, 12.4, 0.14, 5).translate(u, 11.9, D + 0.12), m.glass);
    a.add(faceBox('S', u, 11.6, 6.6, 0.22, 0.9, 0.02), m.granite, 2);
    a.add(faceBox('S', u, 12.3, 6.6, 0.95, 0.1, 0.88), m.steel);
    // paired windows above the loggias (3 floors)
    for (const yy of [26.6, 30.2, 33.8, 37.4, 41.0]) for (const dx of [-1.35, 1.35]) addWindow(a, 'S', u + dx, yy, 1.7, 2.3, { frame: true });
  }
  a.add(faceBox('S', 0, 24.2, 32.4, 0.42, 0.8, 0.03), m.stucco, 3);
  // Stone pilasters framing the central/outer bays.
  for (const u of [-16.8, 16.8, -21.15, 21.15, -25.8, 25.8, -30.6, 30.6]) {
    a.add(faceBox('S', u, (PODIUM + MAIN_TOP - 1) / 2 + 0.5, 0.9, MAIN_TOP - PODIUM - 2, 0.3, 0.02), m.granite, 3);
    a.add(faceBox('S', u, MAIN_TOP - 1.6, 1.3, 0.5, 0.42, 0.02), m.granite, 3);
  }
  // Podium entrances under the portico.
  for (const u of [-9.4, 0, 9.4]) {
    a.add(archGeo(4.2, 5.6, 0.22, 5).translate(u, 0.4, D + 0.6), m.warm);
  }

  // Corner towers at the south corners (±38.4, 87.6), stepped caps + lanterns.
  for (const s of [-1, 1]) {
    const tx = s * 38.3, tz = D - 4.4;
    a.add(box(9.4, MAIN_TOP - 4, 9.4, tx, 4 + (MAIN_TOP - 4) / 2, tz), m.stucco, 3);
    a.add(box(9.8, 0.5, 9.8, tx, MAIN_TOP, tz), m.granite, 3);
    a.add(box(9.9, 1.2, 9.9, tx, MAIN_TOP + 0.6, tz), m.stucco, 3);
    a.add(box(7.6, 3.0, 7.6, tx, MAIN_TOP + 2.7, tz), m.stucco, 3);
    a.add(box(8.0, 0.4, 8.0, tx, MAIN_TOP + 4.4, tz), m.granite, 3);
    a.add(cyl(2.25, 2.45, 3.0, 8, tx, MAIN_TOP + 6.1, tz), m.stucco, 3);
    a.add(cyl(2.7, 2.7, 0.35, 8, tx, MAIN_TOP + 7.7, tz), m.granite, 3);
    const cap = new THREE.ConeGeometry(2.7, 3.6, 8); cap.translate(tx, MAIN_TOP + 9.65, tz); a.add(cap, M().stucco, 3);
    a.add(cyl(0.1, 0.16, 2.4, 6, tx, MAIN_TOP + 12.6, tz), m.gold);
    a.add(new THREE.SphereGeometry(0.34, 8, 6).translate(tx, MAIN_TOP + 13.9, tz), m.gold);
    // Tower windows (front + outer side).
    for (const yy of [13, 18, 23, 28, 33, 38, 43, 47.5]) addWindow(a, 'S', tx, yy, 1.8, 2.5, { frame: true });
    for (const yy of [13, 18, 23, 28, 33, 38, 43, 47.5]) addWindow(a, s < 0 ? 'W' : 'E', tz, yy, 1.8, 2.5, { frame: true });
  }
  // Central attic above the roof.
  a.add(box(20, 3.6, 9, 0, MAIN_TOP + 2.2, D - 14), m.stucco, 3);
  a.add(box(21.2, 0.5, 10.2, 0, MAIN_TOP + 4.25, D - 14), m.granite, 3);
  a.add(box(13, 2.2, 6, 0, MAIN_TOP + 5.6, D - 14), m.stucco, 3);

  // ---- West facade (Tverskaya side, x = -43): 36 bays along z, floors follow the massing step.
  const westZ: number[] = []; for (let z = -87; z <= 87; z += 5.0) westZ.push(z);
  for (const z of westZ) {
    const top = z > southZ0 ? MAIN_TOP : WING_TOP;
    for (let y = 11.2; y < top - 3.2; y += 3.7) {
      addWindow(a, 'W', z, y, 2.0, 2.5, { frame: true, balcony: z > southZ0 && (Math.abs(y - 15) < 1 || Math.abs(y - 26) < 1) });
    }
    a.add(archGeo(2.6, 4.6, 0.18, 4).translate(0, 0.9, 0).rotateY(-PI / 2).translate(-W - 0.62, 0, z), m.glass);
  }
  a.add(faceBox('W', (southZ0 - D) / 2, WING_TOP + 0.2, D + southZ0 + 0.6, 0.9, 1.0, -0.05), m.granite, 3);
  a.add(faceBox('W', (D + southZ0) / 2, MAIN_TOP + 0.2, D - southZ0 + 0.5, 1.1, 1.3, -0.05), m.granite, 3);
  a.add(faceBox('W', 0, 21.5, D + southZ0 + 1, 0.32, 0.55, 0.02), m.stucco, 3);
  for (const z of [-68, -46, -24, -2]) a.add(faceBox('W', z, (PODIUM + WING_TOP) / 2 + 0.4, 0.9, WING_TOP - PODIUM - 2, 0.26, 0.02), m.granite, 3);
  for (const z of [28, 46, 64, 80]) a.add(faceBox('W', z, (PODIUM + MAIN_TOP) / 2 + 0.4, 0.9, MAIN_TOP - PODIUM - 2, 0.26, 0.02), m.granite, 3);

  // ---- East facade (x = +43): lighter window grid (some balconies).
  for (const z of westZ) {
    const top = z > southZ0 ? MAIN_TOP : WING_TOP;
    for (let y = 11.2; y < top - 3.2; y += 3.7) addWindow(a, 'E', z, y, 2.0, 2.5, { frame: false, sill: true, balcony: z > southZ0 && Math.abs(y - 22) < 1 });
  }
  a.add(faceBox('E', (southZ0 - D) / 2, WING_TOP + 0.2, D + southZ0 + 0.6, 0.9, 1.0, -0.05), m.granite, 3);
  a.add(faceBox('E', (D + southZ0) / 2, MAIN_TOP + 0.2, D - southZ0 + 0.5, 1.1, 1.3, -0.05), m.granite, 3);

  // ---- North facade (z = -92): 16 bays.
  for (let x = -38; x <= 38; x += 5.0) {
    for (let y = 11.2; y < WING_TOP - 3.2; y += 3.7) addWindow(a, 'N', x, y, 2.0, 2.5, { frame: false, sill: true });
  }

  const group = a.finish('landmark:hotelMoskva', HOTEL_MOSKVA_APPROX_HEIGHT, [W * 2, D * 2]);
  group.userData.kind = 'hotelMoskva';
  const scale = opts.scale && Number.isFinite(opts.scale) && opts.scale > 0 ? opts.scale : 1;
  if (scale !== 1) { group.scale.setScalar(scale); }
  return group;
}

// ---------------------------------------------------------------------------
// Okhotny Ryad glazed dome (surface pavilion above the underground mall).
// ---------------------------------------------------------------------------

/** Build the low glass dome pavilion on Manezhnaya Square (60 m granite plinth, ~10 m dome). */
export function createOkhotnyRyad(opts: { scale?: number } = {}): THREE.Group {
  const m = M();
  const a = new Assembly();
  const R = OKHOTNY_DOME_RADIUS; // 30
  const baseH = 1.1;
  // Granite plinth (two steps) and a ring of low benches.
  a.add(cyl(R + 1.6, R + 2.2, 0.45, 40, 0, 0.225, 0), m.granite, 4);
  a.add(cyl(R, R + 0.6, baseH - 0.45, 40, 0, 0.45 + (baseH - 0.45) / 2, 0), m.granite, 4);
  a.add(cyl(R + 0.25, R + 0.25, 0.22, 40, 0, baseH + 0.1, 0), m.granite, 4);

  // Glass dome: hemisphere of radius R, flattened to ~3.4x less height (radius R, y-scale 0.36 -> ~10.8 m).
  const domeH = 10.8;
  const g = new THREE.SphereGeometry(R, 40, 12, 0, PI * 2, 0, PI / 2);
  g.scale(1, domeH / R, 1);
  g.translate(0, baseH + 0.2, 0);
  a.add(g, m.domeGlass);

  // Steel ribs: 16 meridian tube arcs + 3 latitude rings + top finial.
  for (let k = 0; k < 16; k++) {
    const ang = (k / 16) * PI * 2;
    const pts: THREE.Vector3[] = [];
    for (let j = 0; j <= 8; j++) {
      const phi = (j / 8) * (PI / 2) * 0.985;
      const r = Math.cos(phi) * (R + 0.12);
      pts.push(new THREE.Vector3(Math.cos(ang) * r, baseH + 0.2 + Math.sin(phi) * (domeH + 0.16), Math.sin(ang) * r));
    }
    const tube = new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 10, 0.17, 5, false);
    a.add(tube, m.steel);
  }
  for (const phi of [0.0, 0.45, 0.85, 1.18]) {
    const r = Math.cos(phi) * (R + 0.14);
    const y = baseH + 0.2 + Math.sin(phi) * (domeH + 0.16);
    const ring = new THREE.TorusGeometry(r, 0.16, 5, 40); ring.rotateX(PI / 2); ring.translate(0, y, 0);
    a.add(ring, m.steel);
  }
  // Crown lantern + gold finial.
  a.add(cyl(1.5, 1.85, 1.1, 12, 0, baseH + domeH + 0.6, 0), m.steel);
  a.add(cyl(0.12, 0.2, 2.2, 8, 0, baseH + domeH + 2.1, 0), m.gold);
  a.add(new THREE.SphereGeometry(0.34, 10, 8).translate(0, baseH + domeH + 3.25, 0), m.gold);

  const group = a.finish('landmark:okhotnyRyad', OKHOTNY_RYAD_APPROX_HEIGHT, [R * 2 + 6, R * 2 + 6]);
  group.userData.kind = 'okhotnyRyad';
  const scale = opts.scale && Number.isFinite(opts.scale) && opts.scale > 0 ? opts.scale : 1;
  if (scale !== 1) group.scale.setScalar(scale);
  return group;
}
