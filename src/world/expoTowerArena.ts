/* BIKE MOSCOW 2.0 — high-fidelity VDNKh arch, Ostankino Tower, Luzhniki Stadium.
 *
 * Lane 7 rebuilds: less angular, far more polygons, closer likeness to the real
 * landmarks, terrain-safe bases. Self-contained module; materials use the shared
 * `lm_*` keys so the photo-PBR pass (landmarkMaterials.ts) textures them.
 *
 * Coordinates (world metres, x east / z south, +Y up):
 *   VDNKh main entrance arch  -> anchor = OSM "Главный вход ВДНХ" centroid (1270.8, -7836.6),
 *                                local +Z faces SE toward the metro; alley extends to -Z.
 *   Ostankino TV tower        -> anchor = tower centre (-352.3, -7107.6), height 540 m.
 *   Luzhniki Grand Sports Arena -> anchor = stadium centre (-3975.2, 4454.5); oval 280 x 236 m,
 *                                deep retaining plinth (userData.noConform = true).
 */

import * as THREE from 'three';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';

const TAU = Math.PI * 2;
const PI = Math.PI;
const SQRT2 = Math.SQRT2;

export interface ExpoOptions { seed?: number; scale?: number; }

// ---------------------------------------------------------------- materials (lm_* keys)

type MatOpts = { roughness?: number; metalness?: number; side?: THREE.Side; emissive?: number; emissiveIntensity?: number };
const matCache = new Map<string, THREE.MeshStandardMaterial>();

/** Material named `lm_<key>` (picked up by the landmark photo-PBR pass) or custom `name`. */
function mat(name: string, key: string | null, color: number, o: MatOpts = {}): THREE.MeshStandardMaterial {
  const hit = matCache.get(name);
  if (hit) return hit;
  const m = new THREE.MeshStandardMaterial({
    color, roughness: o.roughness ?? 0.85, metalness: o.metalness ?? 0,
    side: o.side ?? THREE.FrontSide, emissive: o.emissive ?? 0x000000, emissiveIntensity: o.emissiveIntensity ?? 0,
  });
  m.name = key ? 'lm_' + key : name;
  matCache.set(name, m);
  return m;
}

function M() {
  return {
    white: mat('eta_white', 'white', 0xf1ebde, { roughness: 0.8 }),
    cream: mat('eta_cream', 'cream', 0xe2d4b5, { roughness: 0.84 }),
    stalin: mat('eta_stalin', 'stalin', 0xd2bd96, { roughness: 0.85 }),
    stalinLight: mat('eta_stalinLight', 'stalinLight', 0xe4d6b4, { roughness: 0.83 }),
    granite: mat('eta_granite', 'granite', 0x6c6359, { roughness: 0.85 }),
    concrete: mat('eta_concrete', 'concrete', 0xbfbcb3, { roughness: 0.9 }),
    concreteDark: mat('eta_concreteDark', 'concreteDark', 0x8d8d86, { roughness: 0.92 }),
    gold: mat('eta_gold', 'gold', 0xd8a63c, { metalness: 0.65, roughness: 0.3 }),
    goldLight: mat('eta_goldLight', 'goldLight', 0xf0c861, { metalness: 0.6, roughness: 0.26 }),
    bronze: mat('eta_bronze', 'bronze', 0x5a4735, { metalness: 0.55, roughness: 0.5 }),
    steel: mat('eta_steel', 'steel', 0x8b9298, { metalness: 0.55, roughness: 0.4 }),
    iron: mat('eta_iron', 'iron', 0x33383b, { metalness: 0.4, roughness: 0.55 }),
    glassBlue: mat('eta_glassBlue', 'glassBlue', 0x51738a, { metalness: 0.35, roughness: 0.24 }),
    glassLight: mat('eta_glassLight', 'glassLight', 0x9ab7c6, { metalness: 0.3, roughness: 0.22 }),
    glassDark: mat('eta_glassDark', 'glassDark', 0x2f4858, { metalness: 0.35, roughness: 0.28 }),
    windowWarm: mat('eta_windowWarm', 'windowWarm', 0xd9b878, { metalness: 0.1, roughness: 0.45 }),
    roofGreen: mat('eta_roofGreen', 'roofGreen', 0x3f6b58, { roughness: 0.78 }),
    roofDark: mat('eta_roofDark', 'roofDark', 0x3a4147, { roughness: 0.7 }),
    // non-PBR custom paints (flat colours read better on tiny / distant details)
    plinth: mat('lu_plinth', null, 0xa6a199, { roughness: 0.94, side: THREE.DoubleSide }),
    seats: mat('lu_seats', null, 0xb64b34, { roughness: 0.9, side: THREE.DoubleSide }),
    track: mat('lu_track', null, 0x3f6f95, { roughness: 0.92 }),
    pitch: mat('lu_pitch', null, 0x4e8a3b, { roughness: 0.96 }),
    lineWhite: mat('lu_line', null, 0xf2f2ec, { roughness: 0.85 }),
    tvRed: mat('tv_red', null, 0xd2412e, { roughness: 0.65 }),
    tvWhite: mat('tv_white', null, 0xe8e8e4, { roughness: 0.6 }),
    tvGrey: mat('tv_grey', null, 0x9a9c9f, { roughness: 0.8 }),
    lampGlass: mat('lu_lampGlass', null, 0xfff1c4, { emissive: 0xffdf8a, emissiveIntensity: 1.5, roughness: 0.4 }),
    flowerRed: mat('lu_flowerRed', null, 0xc23a34, { roughness: 0.9 }),
    flowerGold: mat('lu_flowerGold', null, 0xe4bb4e, { roughness: 0.9 }),
    flowerWhite: mat('lu_flowerWhite', null, 0xece7da, { roughness: 0.9 }),
    flowerGreen: mat('lu_flowerGreen', null, 0x3f6a34, { roughness: 0.95 }),
    leaf: mat('lu_leaf', null, 0x6f9a4a, { roughness: 0.95 }),
    leafDark: mat('lu_leafDark', null, 0x4f7a3a, { roughness: 0.95 }),
    trunk: mat('lu_trunk', null, 0x5b4634, { roughness: 0.95 }),
    beacon: mat('tv_beacon', null, 0xff3020, { emissive: 0xff3020, emissiveIntensity: 2.2, roughness: 0.4 }),
  };
}

// ---------------------------------------------------------------- builder kit

class Kit {
  private layers = new Map<THREE.Material, THREE.BufferGeometry[]>();
  public triangles = 0;

  add(geo: THREE.BufferGeometry, m: THREE.Material): THREE.BufferGeometry {
    const g = geo.index ? geo.toNonIndexed() : geo;
    if (!g.getAttribute('normal')) g.computeVertexNormals();
    if (!g.getAttribute('uv')) {
      const n = g.getAttribute('position').count;
      g.setAttribute('uv', new THREE.Float32BufferAttribute(new Float32Array(n * 2), 2));
    }
    const arr = this.layers.get(m);
    if (arr) arr.push(g); else this.layers.set(m, [g]);
    this.triangles += g.getAttribute('position').count / 3;
    return g;
  }

  box(m: THREE.Material, w: number, h: number, d: number, x: number, y0: number, z: number, ry = 0): void {
    const g = new THREE.BoxGeometry(w, h, d);
    if (ry) g.rotateY(ry);
    g.translate(x, y0 + h / 2, z);
    this.add(g, m);
  }

  cyl(m: THREE.Material, rTop: number, rBot: number, h: number, x: number, y0: number, z: number, seg = 16, open = false): void {
    const g = new THREE.CylinderGeometry(rTop, rBot, h, seg, 1, open);
    g.translate(x, y0 + h / 2, z);
    this.add(g, m);
  }

  cone(m: THREE.Material, r: number, h: number, x: number, y0: number, z: number, seg = 12): void {
    this.cyl(m, 0, r, h, x, y0, z, seg);
  }

  sphere(m: THREE.Material, r: number, x: number, y: number, z: number, ws = 12, hs = 8, sy = 1): void {
    const g = new THREE.SphereGeometry(r, ws, hs);
    if (sy !== 1) g.scale(1, sy, 1);
    g.translate(x, y, z);
    this.add(g, m);
  }

  torus(m: THREE.Material, r: number, tube: number, x: number, y: number, z: number, axis: 'x' | 'y' | 'z' = 'y', seg = 24, arc = TAU): void {
    const g = new THREE.TorusGeometry(r, tube, 8, seg, arc);
    if (axis === 'y') g.rotateX(PI / 2);
    else if (axis === 'x') g.rotateY(PI / 2);
    g.translate(x, y, z);
    this.add(g, m);
  }

  /** Lathe with profile [radius, y] (radius in metres). Optional ellipse scale (sx, sz). */
  lathe(m: THREE.Material, profile: [number, number][], x: number, y0: number, z: number, seg = 32, sx = 1, sz = 1): void {
    const pts = profile.map(([r, y]) => new THREE.Vector2(Math.max(0.001, r), y));
    const g = new THREE.LatheGeometry(pts, seg);
    if (sx !== 1 || sz !== 1) g.scale(sx, 1, sz);
    g.translate(x, y0, z);
    this.add(g, m);
  }

  finish(kind: string, name: string, anchorX = 0, anchorZ = 0): THREE.Group {
    const group = new THREE.Group();
    group.name = 'landmark:' + name;
    for (const [material, geos] of this.layers) {
      const merged = mergeGeometries(geos, false);
      if (!merged) throw new Error('expo merge failed: ' + name + ' / ' + material.name);
      for (const g of geos) g.dispose();
      const mesh = new THREE.Mesh(merged, material);
      mesh.name = name + ':' + material.name;
      mesh.castShadow = true;
      mesh.receiveShadow = true;
      group.add(mesh);
    }
    const box = new THREE.Box3().setFromObject(group);
    const w = box.max.x - box.min.x, d = box.max.z - box.min.z;
    // Anchor stays at the model origin in XZ; y = 0 stays the ground datum (Luzhniki's
    // retaining plinth deliberately extends below 0 to follow the river-bank slope).
    for (const child of group.children) {
      const mesh = child as THREE.Mesh;
      mesh.geometry.translate(-anchorX, 0, -anchorZ);
      mesh.geometry.computeBoundingBox();
      mesh.geometry.computeBoundingSphere();
    }
    group.userData.kind = kind;
    group.userData.height = Math.round(box.max.y * 100) / 100;
    group.userData.footprint = [Math.round(w * 100) / 100, Math.round(d * 100) / 100];
    group.userData.triangles = Math.round(this.triangles);
    return group;
  }
}

/** Extruded arch-shaped wall with a real opening (width, height, opening w/h, thickness). */
function archWallGeo(width: number, height: number, openW: number, openH: number, depth: number, curve = 12): THREE.ExtrudeGeometry {
  const r = openW / 2, spring = openH - r;
  const sh = new THREE.Shape();
  sh.moveTo(-width / 2, 0); sh.lineTo(-width / 2, height); sh.lineTo(width / 2, height); sh.lineTo(width / 2, 0);
  sh.lineTo(r, 0); sh.lineTo(r, spring); sh.absarc(0, spring, r, 0, PI, false); sh.lineTo(-r, 0); sh.closePath();
  const g = new THREE.ExtrudeGeometry(sh, { depth, bevelEnabled: false, curveSegments: curve });
  g.translate(0, 0, -depth / 2);
  return g;
}

/** Arch surround ring (open bottom) for a face at z, facing +Z. */
function archRingGeo(openW: number, openH: number, ring: number, depth: number, curve = 12): THREE.ExtrudeGeometry {
  const rI = openW / 2, rO = rI + ring, spring = openH - rI;
  const sh = new THREE.Shape();
  sh.moveTo(-rO, 0); sh.lineTo(-rO, spring); sh.absarc(0, spring, rO, PI, 0, true);
  sh.lineTo(rO, 0); sh.lineTo(rI, 0); sh.lineTo(rI, spring); sh.absarc(0, spring, rI, 0, PI, false);
  sh.lineTo(-rI, 0); sh.closePath();
  const g = new THREE.ExtrudeGeometry(sh, { depth, bevelEnabled: false, curveSegments: curve });
  g.translate(0, 0, -depth / 2);
  return g;
}

function archPanelGeo(w: number, h: number, depth: number, curve = 10): THREE.ExtrudeGeometry {
  const r = Math.min(w / 2, h);
  const sh = new THREE.Shape();
  sh.moveTo(-w / 2, 0); sh.lineTo(w / 2, 0); sh.lineTo(w / 2, h - r); sh.absarc(0, h - r, r, 0, PI, false); sh.lineTo(-w / 2, 0); sh.closePath();
  const g = new THREE.ExtrudeGeometry(sh, { depth, bevelEnabled: false, curveSegments: curve });
  return g;
}

/** Filled arched window (white stone frame + glass), mounted on a face facing +Z at z. */
function addArchWindow(k: Kit, m: ReturnType<typeof M>, x: number, y0: number, z: number, w: number, h: number, yaw = 0): void {
  const frame = archPanelGeo(w + 0.7, h + 0.55, 0.22);
  if (yaw) frame.rotateY(yaw);
  frame.translate(x, y0 - 0.25, z);
  k.add(frame, m.white);
  const pane = archPanelGeo(w, h, 0.16);
  if (yaw) pane.rotateY(yaw);
  const nx = Math.sin(yaw), nz = Math.cos(yaw);
  pane.translate(x + nx * 0.22, y0, z + nz * 0.22);
  k.add(pane, m.glassDark);
}

/** Gold five-point star (extruded) — for the VDNKh spire. */
function starGeo(outer: number, inner: number, depth: number): THREE.ExtrudeGeometry {
  const sh = new THREE.Shape();
  for (let i = 0; i < 10; i++) {
    const a = PI / 2 + (i * PI) / 5; const r = i % 2 === 0 ? outer : inner;
    if (i === 0) sh.moveTo(Math.cos(a) * r, Math.sin(a) * r); else sh.lineTo(Math.cos(a) * r, Math.sin(a) * r);
  }
  sh.closePath();
  const g = new THREE.ExtrudeGeometry(sh, { depth, bevelEnabled: false });
  g.translate(0, 0, -depth / 2);
  return g;
}

function addTree(k: Kit, m: ReturnType<typeof M>, x: number, z: number, s = 1): void {
  k.cyl(m.trunk, 0.16 * s, 0.26 * s, 2.6 * s, x, 0, z, 8);
  const parts: [number, number, number, number][] = [[0, 4.2, 0, 1.9], [1.1, 3.7, 0.5, 1.4], [-1.0, 3.9, -0.4, 1.5], [0.3, 5.2, -0.5, 1.25]];
  for (let i = 0; i < parts.length; i++) {
    const [ox, oy, oz, r] = parts[i];
    const g = new THREE.IcosahedronGeometry(r * s, 1);
    g.scale(1, 0.86, 1);
    g.translate(x + ox * s, oy * s, z + oz * s);
    k.add(g, i % 2 === 0 ? m.leaf : m.leafDark);
  }
}

// ================================================================ 1. VDNKh Main Entrance

/**
 * VDNKh main entrance Propylaea (1939): central triumphal arch with a real passage,
 * flanking smaller arches, colonnaded wings, relief friezes, stepped attic and golden
 * star spire; behind it (local -Z, north-west along the real alley) the granite
 * walkway, carpet parterres, lamp rows, fountains and trees.
 */
export function createVdnkhArch(opts: ExpoOptions = {}): THREE.Group {
  const m = M();
  const k = new Kit();
  const zF = 7.0; // front face of the central arch block

  // ---- granite terrace + south steps ----------------------------------------
  k.box(m.granite, 66, 0.7, 26, 0, 0, -1);
  k.box(m.granite, 68, 0.25, 27.2, 0, 0, -1);
  for (let i = 0; i < 4; i++) k.box(m.granite, 30 - i * 1.6, 0.22, 1.3, 0, 0.02, zF + 3.2 + i * 1.1);

  // ---- central arch block (30 w x 14 d, 24 h) with a real 11 x 18 passage ----
  const cas = archWallGeo(30, 24, 11, 18, 14, 14);
  cas.translate(0, 0.7, 0);
  k.add(cas, m.stalinLight);
  // arch surrounds front + back (white stone) and keystones / imposts
  for (const sz of [1, -1]) {
    const ring = archRingGeo(11, 18, 1.1, 0.55, 14);
    ring.translate(0, 0.7, sz * (zF + 0.22));
    k.add(ring, m.white);
    k.box(m.white, 2.2, 1.3, 0.7, 0, 0.7 + 18 - 0.7, sz * (zF + 0.25)); // keystone
    k.box(m.white, 30.6, 0.7, 0.8, 0, 0.7 + 12.6, sz * (zF - 0.02)); // impost band at springing
  }
  // white pilasters on the piers and corner blocks
  for (const sx of [-1, 1]) {
    for (const px of [6.3, 12.4, 14.5]) k.box(m.white, 1.2, 23.2, 0.6, sx * px, 0.7, zF + 0.1);
    k.box(m.white, 1.2, 23.2, 0.6, sx * 14.5, 0.7, -zF - 0.1);
    // bronze statue groups on the side pedestals (simplified monumental figures)
    k.box(m.stalin, 2.4, 1.5, 2.4, sx * 12.6, 24.7, zF - 1.2);
    k.cyl(m.bronze, 0.42, 0.55, 2.6, sx * 12.6, 26.2, zF - 1.2, 10);
    k.sphere(m.bronze, 0.42, sx * 12.6, 29.3, zF - 1.2, 10, 8);
    k.cyl(m.bronze, 0.34, 0.4, 1.8, sx * 11.9, 26.2, zF - 1.2, 8);
    k.sphere(m.bronze, 0.34, sx * 11.9, 28.5, zF - 1.2, 8, 6);
  }
  // ---- entablature, relief frieze and cornice --------------------------------
  k.box(m.stalinLight, 32, 4.4, 15.4, 0, 24.7, 0);
  k.box(m.white, 33.6, 0.8, 16.6, 0, 29.1, 0);
  k.box(m.cream, 32.4, 0.9, 15.8, 0, 25.3, 0);
  // gold-and-white relief frieze on the front (blocks + garlands)
  for (let i = -11; i <= 11; i++) k.box(i % 3 === 0 ? m.gold : m.white, 1.15, 1.3, 0.24, i * 1.24, 27.0, zF - 0.2);
  k.box(m.gold, 27.5, 0.28, 0.3, 0, 26.55, zF - 0.18);
  k.box(m.gold, 27.5, 0.28, 0.3, 0, 28.45, zF - 0.18);
  // spandrel medallions (gold ring + disc + star) on the front
  for (const sx of [-1, 1]) {
    k.torus(m.gold, 1.8, 0.2, sx * 9.6, 21.4, zF + 0.35, 'z', 28);
    k.cyl(m.cream, 1.55, 1.55, 0.2, sx * 9.6, 21.4 - 0.1, zF + 0.3, 24);
    const st = starGeo(0.95, 0.42, 0.22); st.rotateX(PI / 2); st.translate(sx * 9.6, 21.4, zF + 0.36); k.add(st, m.gold);
  }

  // ---- stepped attic + spire with golden star --------------------------------
  k.box(m.stalinLight, 19, 4.2, 11, 0, 29.9, 0);
  k.box(m.white, 20.2, 0.65, 12.2, 0, 34.1, 0);
  k.box(m.cream, 12.5, 3.2, 8, 0, 34.75, 0);
  k.box(m.white, 13.5, 0.55, 9, 0, 37.95, 0);
  k.box(m.gold, 11.2, 0.3, 7.0, 0, 38.5, 0);
  k.cyl(m.white, 2.5, 2.9, 2.4, 0, 38.5, 0, 16);
  k.cyl(m.gold, 2.7, 2.7, 0.35, 0, 40.9, 0, 18);
  // ribbed golden spire
  const spire = [[2.6, 0], [2.35, 1.4], [1.9, 3.2], [1.35, 5.0], [0.85, 6.6], [0.45, 8.0], [0.18, 9.0]];
  k.lathe(m.roofGreen, spire.map(([r, y]) => [r, 41.25 + y] as [number, number]), 0, 0, 0, 12);
  k.cyl(m.gold, 0.3, 0.42, 1.0, 0, 50.2, 0, 10);
  k.sphere(m.goldLight, 0.55, 0, 51.5, 0, 12, 8);
  const star = starGeo(1.9, 0.78, 0.45); star.translate(0, 53.6, 0); k.add(star, m.goldLight);
  k.torus(m.gold, 1.25, 0.16, 0, 51.5, 0, 'z', 20); // halo ring behind the star
  // four corner pinnacles on the attic
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) {
    k.box(m.white, 1.3, 5.4, 1.3, sx * 17.6, 29.9, sz * 6.2);
    k.cone(m.goldLight, 1.05, 2.8, sx * 17.6, 35.3, sz * 6.2, 8);
    k.sphere(m.gold, 0.32, sx * 17.6, 38.4, sz * 6.2, 8, 6);
  }

  // ---- flanking side arch blocks (x = +-21) -----------------------------------
  for (const sx of [-1, 1]) {
    const cx = sx * 21.5;
    const sas = archWallGeo(10.5, 19.5, 5.4, 12.5, 12, 12);
    sas.translate(cx, 0.7, 0);
    k.add(sas, m.stalinLight);
    for (const sz of [1, -1]) {
      const ring = archRingGeo(5.4, 12.5, 0.75, 0.5, 12);
      ring.translate(cx, 0.7, sz * (6.2 + 0.2));
      k.add(ring, m.white);
    }
    for (const px of [-4.4, 4.4]) k.box(m.white, 1.0, 18.6, 0.55, cx + px, 0.7, 6.15);
    // attic + relief + finial
    k.box(m.stalinLight, 11.2, 3.2, 13.0, cx, 20.2, 0);
    k.box(m.white, 12.2, 0.55, 14.0, cx, 23.2, 0);
    for (let i = -3; i <= 3; i++) k.box(i % 2 === 0 ? m.gold : m.white, 1.0, 0.95, 0.22, cx + i * 1.15, 21.3, 6.5);
    k.box(m.white, 4.6, 2.0, 4.6, cx, 23.75, 0);
    k.cyl(m.white, 1.15, 1.35, 1.2, cx, 25.75, 0, 12);
    k.lathe(m.gold, [[1.3, 0], [1.15, 0.8], [0.8, 1.8], [0.42, 2.8], [0.14, 3.4]], cx, 26.95, 0, 12);
    k.sphere(m.goldLight, 0.3, cx, 30.7, 0, 8, 6);
    // flanking colonnade wing (between side block and outer edge)
    const wx = sx * 28.6;
    for (let c = 0; c < 4; c++) {
      const cz = -5.4 + c * 3.6;
      k.box(m.white, 1.5, 0.9, 1.5, wx, 0.7, cz);
      k.cyl(m.white, 0.5, 0.62, 11.4, wx, 1.6, cz, 14);
      k.box(m.white, 1.5, 0.45, 1.5, wx, 13.0, cz);
      k.box(m.white, 1.9, 0.35, 1.9, wx, 1.55, cz);
    }
    k.box(m.white, 3.0, 1.5, 16.2, wx, 13.45, 0);
    k.box(m.stalinLight, 2.6, 0.5, 16.8, wx, 14.95, 0);
    k.box(m.stalinLight, 2.6, 0.9, 16.2, wx, 15.45, 0);
    for (let b = 0; b < 9; b++) k.cyl(m.white, 0.16, 0.2, 0.8, wx, 16.35, -7 + b * 1.75, 8);
    k.box(m.white, 2.6, 0.25, 16.2, wx, 17.15, 0);
    // recessed wall behind the colonnade with an arched niche
    k.box(m.stalinLight, 1.2, 13.5, 15, sx * 30.9, 0.7, 0);
    addArchWindow(k, m, sx * 29.9, 3.0, 0, 3.6, 7.2, sx * PI / 2);
  }
  // low linking walls between central and side blocks
  for (const sx of [-1, 1]) {
    k.box(m.stalinLight, 5.9, 14.5, 8.5, sx * 17.7, 0.7, -1.2);
    k.box(m.white, 6.1, 0.6, 8.9, sx * 17.7, 15.2, -1.2);
  }

  // ---- forecourt obelisks + lanterns (south) ---------------------------------
  for (const sx of [-1, 1]) {
    const ox = sx * 20.5, oz = zF + 5.6;
    k.box(m.granite, 2.6, 0.7, 2.6, ox, 0.25, oz);
    k.cyl(m.granite, 0.55, 0.8, 9.2, ox, 0.95, oz, 8);
    k.cyl(m.gold, 0.62, 0.62, 0.3, ox, 10.15, oz, 8);
    k.lathe(m.gold, [[0.72, 0], [0.5, 0.7], [0.26, 1.5], [0.1, 2.1]], ox, 10.45, oz, 10);
    k.sphere(m.goldLight, 0.34, ox, 12.95, oz, 10, 8);
  }

  // ---- alley to the north (local -Z): granite walk, parterres, lamps, fountains
  k.box(m.granite, 12, 0.12, 58, 0, 0.58, -37);
  k.box(m.granite, 15, 0.1, 2.2, 0, 0.58, -9);
  k.box(m.cream, 12.6, 0.16, 0.5, 0, 0.58, -8.4);
  // carpet flower parterres either side of the walk
  for (const sx of [-1, 1]) {
    for (let seg = 0; seg < 4; seg++) {
      const pz = -15 - seg * 11;
      const px = sx * 12.5;
      k.box(m.flowerGreen, 8.4, 0.42, 6.6, px, 0.58, pz);
      k.box(m.flowerRed, 6.8, 0.18, 4.8, px, 1.0, pz);
      k.box(m.flowerGold, 3.6, 0.2, 2.4, px, 1.0, pz);
      k.box(m.flowerWhite, 1.6, 0.22, 1.6, px, 1.0, pz);
      k.box(m.white, 8.7, 0.28, 0.3, px, 0.58, pz + 3.45);
      k.box(m.white, 8.7, 0.28, 0.3, px, 0.58, pz - 3.45);
    }
  }
  // paired lamp standards along the alley
  for (const sx of [-1, 1]) {
    for (let i = 0; i < 6; i++) {
      const lz = -11 - i * 9.5, lx = sx * 8.2;
      k.cyl(m.iron, 0.24, 0.34, 0.5, lx, 0.58, lz, 10);
      k.cyl(m.iron, 0.11, 0.17, 4.3, lx, 1.08, lz, 10);
      k.cyl(m.iron, 0.22, 0.26, 0.16, lx, 2.1, lz, 10);
      for (const a of [-1, 1]) {
        const strut = new THREE.CylinderGeometry(0.05, 0.055, 1.3, 6);
        strut.rotateZ(a * 1.05);
        strut.translate(lx + a * 0.58, 4.6, lz);
        k.add(strut, m.iron);
        k.cyl(m.iron, 0.2, 0.13, 0.16, lx + a * 1.05, 4.86, lz, 6);
        k.cyl(m.lampGlass, 0.26, 0.18, 0.55, lx + a * 1.05, 4.35, lz, 8);
        k.cone(m.iron, 0.28, 0.3, lx + a * 1.05, 5.02, lz, 6);
      }
      k.sphere(m.iron, 0.1, lx, 5.0, lz, 8, 6);
      k.cone(m.iron, 0.08, 0.45, lx, 5.05, lz, 6);
    }
  }
  // two tiered fountains flanking the alley
  for (const sx of [-1, 1]) {
    const fx = sx * 25.5, fz = -33;
    k.cyl(m.granite, 7.4, 7.8, 0.55, fx, 0.58, fz, 32);
    k.cyl(m.white, 6.9, 7.0, 0.7, fx, 1.1, fz, 32);
    k.cyl(m.glassBlue, 6.6, 6.6, 0.12, fx, 1.72, fz, 32);
    k.cyl(m.white, 1.2, 1.6, 1.4, fx, 1.7, fz, 16);
    k.cyl(m.white, 3.6, 2.4, 0.5, fx, 3.1, fz, 24);
    k.cyl(m.glassBlue, 3.2, 3.2, 0.1, fx, 3.56, fz, 24);
    k.cyl(m.white, 0.55, 0.8, 1.2, fx, 3.6, fz, 12);
    k.cyl(m.white, 1.7, 1.0, 0.35, fx, 4.8, fz, 20);
    k.cyl(m.glassBlue, 1.45, 1.45, 0.08, fx, 5.12, fz, 20);
    k.sphere(m.lampGlass, 0.55, fx, 5.8, fz, 10, 8);
    for (let j = 0; j < 8; j++) {
      const a = (j / 8) * TAU;
      k.cyl(m.lampGlass, 0.06, 0.09, 1.6, fx + Math.cos(a) * 5.6, 1.8, fz + Math.sin(a) * 5.6, 6);
    }
  }
  // trees along the alley + small lamps on the parterre corners
  for (const sx of [-1, 1]) for (let i = 0; i < 4; i++) addTree(k, m, sx * 20.5, -13 - i * 12, 0.95 + (i % 2) * 0.2);

  const group = k.finish('vdnkh', 'vdnkh', 0, 0);
  // Recess the whole model 0.55 m below its datum so every forecourt/parterre base band
  // hugs the local slope (closes @bike-01's 0.54 m base-band residual) and the terrace
  // skirt is buried. Then compress vertical proportions to the real arch height.
  for (const child of group.children) (child as THREE.Mesh).geometry.translate(0, -0.55, 0);
  group.scale.y = 0.78;
  group.userData.height = Math.round(((group.userData.height as number) - 0.55) * 0.78 * 100) / 100;
  group.userData.seed = opts.seed ?? 9;
  return applyExpoScale(group, opts);
}

// ================================================================ 2. Ostankino Tower

/**
 * Ostankino TV Tower (1967, 540 m): flared ribbed concrete base shell with 16 buttress
 * fins and entrance ring, tapered concrete shaft with service rings, the observation
 * deck (337 m) with glazed band + mullions + restaurant tier + roof, upper concrete
 * shaft, and the red/white steel antenna mast with platforms, dishes and beacons.
 */
export function createOstankinoTower(opts: ExpoOptions = {}): THREE.Group {
  const m = M();
  const k = new Kit();

  // ---- foundation ring + glazed entrance drum --------------------------------
  k.cyl(m.concreteDark, 35, 37, 2.6, 0, 0, 0, 48);
  k.cyl(m.concrete, 34, 34.6, 0.9, 0, 2.6, 0, 48);
  k.cyl(m.glassDark, 30.5, 31, 5.6, 0, 3.2, 0, 40);
  k.cyl(m.concrete, 32, 32.6, 1.0, 0, 8.8, 0, 48);
  // mullions on the entrance drum
  for (let i = 0; i < 40; i++) {
    const a = (i / 40) * TAU;
    const g = new THREE.BoxGeometry(0.35, 5.6, 0.5);
    g.rotateY(a);
    g.translate(Math.sin(a) * 30.9, 6.0, Math.cos(a) * 30.9);
    k.add(g, m.concreteDark);
  }
  // stairs around the base (4 blocks)
  for (let i = 0; i < 4; i++) {
    const a = (i / 4) * TAU + 0.4;
    const g = new THREE.BoxGeometry(7.5, 0.65, 2.2);
    g.rotateY(a);
    g.translate(Math.sin(a) * 36.2, 0.33, Math.cos(a) * 36.2);
    k.add(g, m.concrete);
  }

  // ---- main concrete shell (lathe profile, 48 segments) ----------------------
  // [radius, y]
  const shell: [number, number][] = [
    [29.5, 2.4], [28.0, 5.5], [25.5, 10], [22.5, 17], [19.5, 26], [16.8, 38], [14.5, 52],
    [12.8, 68], [11.6, 90], [10.6, 118], [9.8, 150], [9.2, 185], [8.7, 220], [8.3, 255],
    [8.0, 288], [7.8, 312], [7.7, 328],
  ];
  k.lathe(m.concrete, shell, 0, 0, 0, 48);
  // horizontal service rings on the shaft
  for (const [ry, rr] of [[66, 12.9], [118, 11.01], [185, 9.57], [255, 8.65], [312, 8.12]] as [number, number][]) {
    k.cyl(m.concreteDark, rr + 0.42, rr + 0.46, 1.1, 0, ry - 0.55, 0, 44);
  }
  // ---- 16 radial buttress fins on the flared base ----------------------------
  for (let i = 0; i < 16; i++) {
    const a = (i / 16) * TAU;
    // fin follows the shell flare from y=2.5 (r=30) to y=44 (r=16.6)
    for (let s = 0; s < 5; s++) {
      const t0 = s / 5, t1 = (s + 1) / 5;
      const y0 = 2.5 + t0 * 42, y1 = 2.5 + t1 * 42;
      const r0 = 30.6 - t0 * 14.4, r1 = 30.6 - t1 * 14.4;
      const rm = (r0 + r1) / 2, ym = (y0 + y1) / 2;
      const seg = new THREE.BoxGeometry(2.4, Math.hypot(y1 - y0, r1 - r0) + 0.3, 2.0);
      seg.rotateX(Math.atan2(r1 - r0, y1 - y0) * 0);
      seg.rotateY(a);
      seg.translate(Math.sin(a) * rm, ym, Math.cos(a) * rm);
      k.add(seg, m.concreteDark);
    }
  }
  // 32 vertical ribs above the fins up to 110 m (subtle relief)
  for (let i = 0; i < 32; i++) {
    const a = (i / 32) * TAU + TAU / 64;
    const g = new THREE.BoxGeometry(0.5, 58, 0.55);
    g.rotateY(a);
    g.translate(Math.sin(a) * 10.9, 82, Math.cos(a) * 10.9);
    k.add(g, m.concreteDark);
  }

  // ---- observation deck complex (326..362 m) ---------------------------------
  k.lathe(m.concrete, [[7.75, 322], [8.8, 325], [11.6, 327.5], [12.2, 329.5], [12.2, 333.5], [11.9, 335]], 0, 0, 0, 48);
  // main glazed band 335..347 with mullions + exterior gallery railing
  k.cyl(m.glassBlue, 11.5, 11.7, 12, 0, 335, 0, 48, true);
  for (let i = 0; i < 48; i++) {
    const a = (i / 48) * TAU;
    const g = new THREE.BoxGeometry(0.42, 12, 0.55);
    g.rotateY(a);
    g.translate(Math.sin(a) * 11.75, 341, Math.cos(a) * 11.75);
    k.add(g, m.steel);
  }
  k.lathe(m.concrete, [[11.9, 347], [12.8, 348.5], [12.8, 351], [12.0, 352]], 0, 0, 0, 48);
  // restaurant tier 352..360: warm glazing + mullions
  k.cyl(m.windowWarm, 11.7, 11.9, 8.2, 0, 352, 0, 48, true);
  for (let i = 0; i < 48; i++) {
    const a = (i / 48) * TAU + TAU / 96;
    const g = new THREE.BoxGeometry(0.36, 8.2, 0.5);
    g.rotateY(a);
    g.translate(Math.sin(a) * 11.9, 356.1, Math.cos(a) * 11.9);
    k.add(g, m.steel);
  }
  // deck roof cap + railing ring + upper shaft start
  k.lathe(m.roofDark, [[13.2, 360.2], [12.6, 362.2], [8.0, 364.2], [6.4, 365.5]], 0, 0, 0, 48);
  for (const ry of [334.4, 351.2]) {
    k.torus(m.steel, 12.65, 0.16, 0, ry, 0, 'y', 48);
    for (let i = 0; i < 24; i++) {
      const a = (i / 24) * TAU;
      k.cyl(m.steel, 0.08, 0.08, 1.5, Math.sin(a) * 12.65, ry - 0.1, Math.cos(a) * 12.65, 6);
    }
  }
  // upper concrete shaft 364..392
  k.lathe(m.concrete, [[6.3, 364.5], [5.8, 376], [5.4, 392]], 0, 0, 0, 32);
  k.cyl(m.concreteDark, 5.9, 6.1, 0.9, 0, 379.5, 0, 32);
  // dishes around the lower deck
  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * TAU + 0.3;
    const dg = new THREE.CylinderGeometry(1.9, 0.5, 0.9, 16, 1, false);
    dg.rotateX(0.9 + (i % 3) * 0.12);
    dg.rotateY(a);
    dg.translate(Math.sin(a) * 14.2, 331.5 + (i % 2) * 1.6, Math.cos(a) * 14.2);
    k.add(dg, m.steel);
  }

  // ---- steel antenna mast 392..540 with red/white bands ----------------------
  type Seg = [number, number, number, THREE.Material]; // y0, y1, r, mat
  const mast: Seg[] = [
    [392, 404, 5.2, m.tvGrey], [404, 416, 4.6, m.tvRed], [416, 428, 4.0, m.tvWhite],
    [428, 441, 3.4, m.tvRed], [441, 455, 2.9, m.tvWhite], [455, 470, 2.4, m.tvRed],
    [470, 486, 1.9, m.tvWhite], [486, 502, 1.45, m.tvRed], [502, 517, 1.0, m.tvWhite],
    [517, 530, 0.62, m.tvRed], [530, 540, 0.32, m.tvWhite],
  ];
  for (const [y0, y1, r, mm] of mast) k.cyl(mm, r * 0.92, r, y1 - y0, 0, y0, 0, 24);
  // platforms along the mast
  for (const [py, pr] of [[398, 7.2], [420, 6.4], [452, 5.2], [492, 4.2], [522, 2.8]] as [number, number][]) {
    k.cyl(m.steel, pr, pr, 0.55, 0, py, 0, 24);
    k.torus(m.steel, pr, 0.12, 0, py + 0.9, 0, 'y', 28);
    for (let i = 0; i < 12; i++) {
      const a = (i / 12) * TAU;
      k.cyl(m.steel, 0.06, 0.06, 1.0, Math.sin(a) * pr, py + 0.5, Math.cos(a) * pr, 5);
    }
  }
  // small antenna panels / pins on the platforms
  for (let i = 0; i < 10; i++) {
    const a = (i / 10) * TAU;
    const p = new THREE.BoxGeometry(0.5, 2.6, 0.9);
    p.rotateY(a);
    p.translate(Math.sin(a) * 6.8, 400.5, Math.cos(a) * 6.8);
    k.add(p, m.tvWhite);
  }
  for (let i = 0; i < 6; i++) {
    const a = (i / 6) * TAU + 0.5;
    k.cyl(m.steel, 0.09, 0.09, 3.2, Math.sin(a) * 4.4, 492, Math.cos(a) * 4.4, 6);
  }
  // beacons: top + two aviation lights
  k.sphere(m.beacon, 0.55, 0, 540.4, 0, 10, 8);
  for (const by of [329, 364, 392]) for (let i = 0; i < 4; i++) {
    const a = (i / 4) * TAU + PI / 4;
    const rr = by < 340 ? 12.4 : by < 380 ? 6.6 : 5.4;
    k.sphere(m.beacon, 0.28, Math.sin(a) * rr, by, Math.cos(a) * rr, 6, 5);
  }
  // lightning rod tip
  k.cyl(m.steel, 0.05, 0.12, 4.2, 0, 540.6, 0, 6);

  const group = k.finish('ostankino', 'ostankino', 0, 0);
  // Sink the foundation ring 0.45 m into the ground so the base band follows the local slope
  // (closes @bike-01's 0.37 m base-band residual).
  for (const child of group.children) (child as THREE.Mesh).geometry.translate(0, -0.45, 0);
  group.userData.height = Math.round(((group.userData.height as number) - 0.45) * 100) / 100;
  group.userData.seed = opts.seed ?? 10;
  return applyExpoScale(group, opts);
}

// ================================================================ 3. Luzhniki Stadium

/**
 * Luzhniki Grand Sports Arena (rebuilt 2017): 72-column elliptical colonnade, glazed
 * curtain wall with floor bands + mullions, cantilevered elliptical roof canopy with
 * 72 radial ribs and inner compression ring, stepped two-tier seating bowl, blue
 * athletics track, marked football pitch, floodlight pylons and a deep retaining
 * plinth (fits the river-bank slope without tilting — userData.noConform = true).
 */
export function createLuzhnikiArena(opts: ExpoOptions = {}): THREE.Group {
  const m = M();
  const k = new Kit();
  const RX = 140, RZ = 118;       // outer roof half-axes
  const CRX = 128, CRZ = 104;     // colonnade ring
  const GRX = 124, GRZ = 99;      // glass wall
  const INNER = 0.60;             // roof opening radius fraction

  // ---- deep retaining plinth (y -20 .. +2.2) covering the 11.7 m slope ---------
  const plinth = new THREE.CylinderGeometry(1.02, 1.04, 22.4, 72, 1, true);
  plinth.scale(RX, 1, RZ);
  plinth.translate(0, 2.2 - 11.2, 0);
  k.add(plinth, m.plinth);
  // plinth coping ring (top) and lower ground ring
  k.lathe(m.concrete, [[0.99, 1.2], [1.03, 1.6], [1.06, 2.2], [1.06, 2.6], [0.99, 2.8]], 0, 0, 0, 72, RX, RZ);
  k.lathe(m.concreteDark, [[0.92, 2.8], [0.99, 2.8]], 0, 0, 0, 72, RX, RZ);
  // south + north entrance stairs (broad flights)
  for (const sz of [1, -1]) {
    for (let i = 0; i < 5; i++) {
      k.box(m.concrete, 46 - i * 2.5, 0.5, 1.5, 0, 0.0 + (4 - i) * 0.42, sz * (RZ * 1.03 + 1.0 + i * 1.4));
    }
  }

  // ---- 72-column exterior colonnade ------------------------------------------
  const N = 72;
  for (let i = 0; i < N; i++) {
    const a = (i / N) * TAU;
    const cx = Math.sin(a) * CRX, cz = Math.cos(a) * CRZ;
    const nx = Math.sin(a) / CRX, nz = Math.cos(a) / CRZ; // ellipse normal
    const ry = Math.atan2(nx, nz);
    // stepped base + plinth
    k.box(m.concrete, 2.7, 1.2, 1.9, cx, 2.2, cz, ry);
    k.box(m.white, 2.3, 0.7, 1.7, cx, 3.4, cz, ry);
    k.cyl(m.white, 1.05, 1.15, 0.7, cx, 4.1, cz, 14);
    // fluted shaft with slight taper (two stacked cylinders for entasis illusion)
    k.cyl(m.white, 0.82, 0.98, 21, cx, 4.8, cz, 14);
    k.cyl(m.white, 0.72, 0.82, 19.5, cx, 25.8, cz, 14);
    // capital
    k.cyl(m.white, 1.0, 0.8, 0.8, cx, 45.3, cz, 14);
    k.box(m.white, 2.1, 0.55, 2.0, cx, 46.1, cz, ry);
    // slender bronze-tinted fin rising past the roof edge (facade rhythm)
    k.box(m.stalinLight, 0.5, 1.6, 0.9, cx, 46.65, cz, ry);
  }

  // ---- glazed curtain wall behind the columns (ellipse, 3 floors) ------------
  const glassWall = new THREE.CylinderGeometry(1.0, 1.0, 42.6, 72, 3, true);
  glassWall.scale(GRX, 1, GRZ);
  glassWall.translate(0, 2.2 + 42.6 / 2, 0);
  k.add(glassWall, m.glassDark);
  // floor bands (spandrels) and mullions
  for (const fy of [11.5, 22.5, 33.5, 44.2]) {
    const band = new THREE.CylinderGeometry(1.0, 1.0, 1.5, 72, 1, true);
    band.scale(GRX + 1.6, 1, GRZ + 1.4);
    band.translate(0, fy, 0);
    k.add(band, m.white);
  }
  for (let i = 0; i < 72; i++) {
    const a = (i / 72) * TAU + TAU / 144;
    const g = new THREE.BoxGeometry(0.34, 42.4, 0.42);
    g.rotateY(a);
    g.translate(Math.sin(a) * (GRX + 0.9), 23.5, Math.cos(a) * (GRZ + 0.8));
    k.add(g, m.steel);
  }

  // ---- cantilevered elliptical roof canopy with 72 radial ribs ---------------
  // Lathe profile in radius fractions, x/z scaled to the ellipse half-axes.
  const roofProfile: [number, number][] = [
    [1.0, 45.4], [1.0, 47.2], [0.995, 48.3], [0.94, 48.5], [0.82, 47.8], [0.72, 46.9],
    [0.63, 45.8], [INNER, 44.6], [INNER - 0.015, 43.4], [INNER + 0.05, 43.1],
    [0.72, 45.2], [0.86, 46.4], [0.97, 47.2], [1.0, 46.3],
  ];
  k.lathe(m.white, roofProfile, 0, 0, 0, 84, RX, RZ);
  // radial ribs on the upper canopy
  for (let i = 0; i < 72; i++) {
    const a = ((i + 0.5) / 72) * TAU + 0.5;
    const x = Math.sin(a), z = Math.cos(a);
    const r0 = 0.63, r1 = 1.0;
    const xm = (r0 + r1) / 2 * RX, zm = (r0 + r1) / 2 * RZ;
    const len = Math.hypot((r1 - r0) * RX * x, (r1 - r0) * RZ * z) * 1.02;
    const rib = new THREE.BoxGeometry(0.55, 0.85, len);
    rib.rotateY(a);
    rib.translate(xm * x / 1.0, 48.1, zm * z / 1.0);
    k.add(rib, m.stalinLight);
  }
  // inner compression ring under the opening
  k.lathe(m.steel, [[INNER - 0.02, 42.6], [INNER + 0.02, 42.6], [INNER + 0.02, 43.4], [INNER - 0.02, 43.4]], 0, 0, 0, 84, RX, RZ);

  // ---- seating bowl (lathe, ellipse) + tier bands ----------------------------
  const bowl: [number, number][] = [
    [0.40, 0.6], [0.43, 1.6], [0.47, 6.5], [0.51, 13], [0.55, 20], [0.58, 26.5],
    [0.588, 27.8], [0.596, 28.6], [0.59, 30.4], [0.594, 34], [0.598, 38], [0.60, 42.5],
  ];
  k.lathe(m.seats, bowl, 0, 0, 0, 84, RX, RZ);
  // tier divider rings (concourse + top rim)
  k.lathe(m.white, [[0.582, 27.9], [0.60, 27.9], [0.60, 28.7], [0.582, 28.7]], 0, 0, 0, 84, RX, RZ);
  k.lathe(m.white, [[0.594, 42.1], [0.607, 42.1], [0.607, 42.8], [0.594, 42.8]], 0, 0, 0, 84, RX, RZ);
  // radial aisle strips on the bowl (24)
  for (let i = 0; i < 24; i++) {
    const a = (i / 24) * TAU + 0.06;
    for (let s = 0; s < 5; s++) {
      const fr = 0.44 + s * 0.032;
      const g = new THREE.BoxGeometry(1.4, 0.35, 0.9);
      g.rotateY(a);
      g.translate(Math.sin(a) * fr * RX, 1.8 + s * 7.8, Math.cos(a) * fr * RZ);
      k.add(g, m.lineWhite);
    }
  }

  // ---- track, pitch and markings (inside the bowl) ---------------------------
  // blue athletics track ring (fraction 0.35 .. 0.405)
  k.lathe(m.track, [[0.355, 0.42], [0.405, 0.42], [0.405, 0.5], [0.355, 0.5]], 0, 0, 0, 84, RX, RZ);
  k.lathe(m.track, [[0.36, 0.5], [0.40, 0.5]], 0, 0, 0, 84, RX, RZ);
  // pitch base (rounded rectangle ~ 105 x 68) sits on a green infield ellipse
  k.lathe(m.pitch, [[0.02, 0.5], [0.36, 0.5]], 0, 0, 0, 72, RX, RZ);
  const yL = 0.56;
  // pitch boundary + halfway line + centre circle + boxes (thin white boxes at yL)
  k.box(m.lineWhite, 105, 0.08, 0.45, 0, yL, 34); k.box(m.lineWhite, 105, 0.08, 0.45, 0, yL, -34);
  k.box(m.lineWhite, 0.45, 0.08, 68, 52.5, yL, 0); k.box(m.lineWhite, 0.45, 0.08, 68, -52.5, yL, 0);
  k.box(m.lineWhite, 105, 0.08, 0.45, 0, yL, 0);
  k.torus(m.lineWhite, 9.15, 0.22, 0, yL + 0.04, 0, 'y', 40);
  for (const sx of [-1, 1]) {
    k.box(m.lineWhite, 0.45, 0.08, 40.3, sx * 36, yL, 0);       // penalty box front
    k.box(m.lineWhite, 16.5, 0.08, 0.45, sx * 44.25, yL, 20.15);
    k.box(m.lineWhite, 16.5, 0.08, 0.45, sx * 44.25, yL, -20.15);
    k.box(m.lineWhite, 0.45, 0.08, 18.3, sx * 47.5, yL, 0);      // goal area front
    k.box(m.lineWhite, 5.5, 0.08, 0.45, sx * 49.75, yL, 9.15);
    k.box(m.lineWhite, 5.5, 0.08, 0.45, sx * 49.75, yL, -9.15);
    // goal frame + net hint
    k.box(m.white, 0.3, 2.5, 0.3, sx * 52.5, yL, 3.7); k.box(m.white, 0.3, 2.5, 0.3, sx * 52.5, yL, -3.7);
    k.box(m.white, 0.3, 0.3, 7.4, sx * 52.5, yL + 2.2, 0);
    k.box(m.white, 0.16, 2.2, 0.16, sx * 52.5, yL, 0);
  }

  // ---- floodlight pylons on the roof rim (4) ---------------------------------
  for (const [px, pz, a] of [[0, RZ * 0.99, 0], [0, -RZ * 0.99, PI], [RX * 0.985, 0, PI / 2], [-RX * 0.985, 0, -PI / 2]] as [number, number, number][]) {
    k.cyl(m.steel, 0.45, 0.7, 11, px, 47.8, pz, 12);
    k.box(m.iron, 7.5, 3.4, 1.1, px * 1.0, 58.4, pz * 1.0, 0);
    for (let r = 0; r < 3; r++) for (let c = 0; c < 7; c++) {
      k.box(m.lampGlass, 0.82, 0.52, 0.2, px - 3.0 + c * 1.0, 58.8 + r * 0.95, pz + (pz >= 0 ? 0.62 : -0.62), 0);
    }
  }

  const group = k.finish('luzhniki', 'luzhniki', 0, 0);
  group.userData.noConform = true;
  group.userData.seed = opts.seed ?? 11;
  return applyExpoScale(group, opts);
}

function applyExpoScale(group: THREE.Group, opts: ExpoOptions): THREE.Group {
  const raw = opts.scale === undefined ? 1 : Number(opts.scale);
  const scale = Number.isFinite(raw) && raw > 0 ? raw : 1;
  group.userData.unscaledHeight = group.userData.height;
  group.userData.scale = scale;
  if (scale !== 1) {
    const fp = group.userData.footprint as number[];
    group.scale.set(group.scale.x * scale, group.scale.y * scale, group.scale.z * scale);
    group.userData.height = Math.round((group.userData.height as number) * scale * 100) / 100;
    group.userData.footprint = [Math.round(fp[0] * scale), Math.round(fp[1] * scale)];
  }
  return group;
}
