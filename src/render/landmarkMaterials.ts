/* BIKE MOSCOW 2.0 — photo-based PBR materials for landmark meshes.
 *
 * The landmark builder (src/world/landmarks.ts) merges its geometry into one
 * mesh per flat paint material (`lm_brick`, `lm_white`, …). This module swaps
 * those flat paints for tiled PBR materials backed by CC0 photo textures from
 * Poly Haven (public/textures/red-square/, see README.md there) without
 * touching the geometry code:
 *
 *   - every replaced mesh gets box-projected UVs in metres (u,v = world-scale
 *     metres / tileMeters), derived from vertex normals;
 *   - Diffuse -> map (sRGB), nor_gl -> normalMap, arm -> roughnessMap + aoMap;
 *   - the original paint colour is preserved as a tint computed so that the
 *     textured surface keeps the intended hue (mean texture luminance removed);
 *   - textures/materials are cached per material name and loaded lazily the
 *     first time a landmark using them is streamed in.
 *
 * Everything here is deterministic, allocation-free after the first call, and
 * safe to call for every landmark group.
 */

import * as THREE from 'three';

type TexKey = 'brick' | 'stucco' | 'limestone' | 'cobble' | 'granite' | 'greenmetal' | 'greyroof' | 'glass' | 'glasswarm' | 'gold' | 'metal' | 'curtain';

interface TexSet {
  diff: THREE.Texture;
  nor?: THREE.Texture;
  arm?: THREE.Texture;
  rough?: THREE.Texture;
}

/** File stems per texture set (all inside public/textures/red-square/). */
const TEX_FILES: Record<TexKey, { diff: string; nor?: string; arm?: string; rough?: string }> = {
  brick: { diff: 'brick_diff', nor: 'brick_nor', arm: 'brick_arm' },
  stucco: { diff: 'stucco_aged_diff', nor: 'stucco_aged_nor', arm: 'stucco_aged_arm' },
  limestone: { diff: 'limestone_diff', nor: 'limestone_nor', arm: 'limestone_arm' },
  cobble: { diff: 'cobble_diff', nor: 'cobble_nor', arm: 'cobble_arm' },
  granite: { diff: 'granite_diff', nor: 'granite_nor', arm: 'granite_arm' },
  greenmetal: { diff: 'greenmetal_diff', nor: 'greenmetal_nor', arm: 'greenmetal_arm' },
  greyroof: { diff: 'greyroof_diff', nor: 'greyroof_nor', arm: 'greyroof_arm' },
  glass: { diff: 'glass_diff', rough: 'glass_rough' },
  glasswarm: { diff: 'glass_warm_diff', rough: 'glass_warm_rough' },
  gold: { diff: 'gold_diff', nor: 'gold_nor', rough: 'gold_rough' },
  metal: { diff: 'metal_diff', nor: 'metal_nor', rough: 'metal_rough' },
  curtain: { diff: 'curtain_diff', rough: 'curtain_rough' },
};

/** Per-texture set (mean sRGB channel values, 0..1) for colour-preserving tints. */
const TEX_MEAN: Record<TexKey, [number, number, number]> = {
  brick: [0.417, 0.328, 0.296],
  stucco: [0.773, 0.749, 0.709],
  limestone: [0.823, 0.810, 0.774],
  cobble: [0.509, 0.476, 0.403],
  granite: [0.306, 0.307, 0.309],
  greenmetal: [0.247, 0.302, 0.204],
  greyroof: [0.380, 0.361, 0.294],
  glass: [0.226, 0.281, 0.321],
  glasswarm: [0.317, 0.247, 0.157],
  gold: [0.903, 0.835, 0.661],
  metal: [0.701, 0.700, 0.690],
  curtain: [0.259, 0.334, 0.403],
};

interface Spec {
  tex: TexKey;
  /** Metres covered by one full texture tile. */
  tile: number;
  /** Normal map strength. */
  normal: number;
  /** Roughness multiplier applied on top of the arm map. */
  roughness?: number;
  /** Use a fixed tint instead of the colour derived from the original paint. */
  fixedTint?: number;
  /** Keep the source material metalness (gold, bronze, steel, tinted glass). */
  keepMetalness?: boolean;
}

const SPECS: Record<string, Spec> = {
  // Red brick: Kremlin walls and towers, Historical Museum, churches.
  brick: { tex: 'brick', tile: 2.0, normal: 1.1 },
  brickDark: { tex: 'brick', tile: 2.0, normal: 1.1 },
  brickLight: { tex: 'brick', tile: 2.0, normal: 1.0 },
  brickRose: { tex: 'brick', tile: 2.0, normal: 1.0 },

  // Clean pale limestone / white stone: Christ the Saviour walls, Bolshoi, white dressings.
  // (Aged plaster stays on the coloured plaster keys below; GUM uses its own gum_stucco path.)
  white: { tex: 'limestone', tile: 4.0, normal: 0.5 },
  whiteWarm: { tex: 'limestone', tile: 4.0, normal: 0.5 },
  whiteCool: { tex: 'limestone', tile: 4.0, normal: 0.5 },
  cream: { tex: 'limestone', tile: 4.0, normal: 0.55 },
  creamLight: { tex: 'limestone', tile: 4.0, normal: 0.55 },

  // Painted / plastered masonry: Stalinist blocks, ochre/cream facades, concrete.
  facadePale: { tex: 'stucco', tile: 4.2, normal: 0.9 },
  stalin: { tex: 'stucco', tile: 4.4, normal: 0.9 },
  stalinLight: { tex: 'stucco', tile: 4.4, normal: 0.9 },
  ochre: { tex: 'stucco', tile: 4.2, normal: 0.95 },
  ochreLight: { tex: 'stucco', tile: 4.2, normal: 0.95 },
  concrete: { tex: 'stucco', tile: 4.4, normal: 0.7 },
  concreteDark: { tex: 'stucco', tile: 4.4, normal: 0.7 },

  // Plinths, embankments, polished stone.
  granite: { tex: 'granite', tile: 2.4, normal: 0.7 },
  plaza: { tex: 'cobble', tile: 2.8, normal: 1.0 },

  // Glazing: dark reflective glass / warm shop windows (GUM arcade, facades).
  window: { tex: 'glass', tile: 4.2, normal: 0, fixedTint: 0xffffff },
  windowWarm: { tex: 'glasswarm', tile: 4.2, normal: 0, fixedTint: 0xffffff },

  // Precious metals: hammered gold (domes, crosses, spires) keeps its paint hue via tint.
  gold: { tex: 'gold', tile: 1.6, normal: 0.35, keepMetalness: true },
  goldLight: { tex: 'gold', tile: 1.6, normal: 0.32, keepMetalness: true },
  goldDark: { tex: 'gold', tile: 1.6, normal: 0.38, keepMetalness: true },

  // Patinated / brushed structural metals: bronze monuments, steel, iron, copper roofs.
  bronze: { tex: 'metal', tile: 2.2, normal: 0.4, keepMetalness: true },
  bronzeLight: { tex: 'metal', tile: 2.2, normal: 0.36, keepMetalness: true },
  bronzeGreen: { tex: 'metal', tile: 2.2, normal: 0.42, keepMetalness: true },
  steel: { tex: 'metal', tile: 2.0, normal: 0.3, keepMetalness: true },
  iron: { tex: 'metal', tile: 1.8, normal: 0.34, keepMetalness: true },
  copper: { tex: 'metal', tile: 2.2, normal: 0.38, keepMetalness: true },

  // Glazed curtain walls and large tinted architectural glazing.
  glassBlue: { tex: 'curtain', tile: 4.4, normal: 0, keepMetalness: true },
  glassLight: { tex: 'curtain', tile: 4.4, normal: 0, keepMetalness: true },
  glassDark: { tex: 'curtain', tile: 4.0, normal: 0, keepMetalness: true },
  glassTeal: { tex: 'curtain', tile: 4.2, normal: 0, keepMetalness: true },
  glassSilver: { tex: 'curtain', tile: 4.4, normal: 0, keepMetalness: true },

  // White-stone trim/frames of dedicated modules painted via paint('cs_trim', …).
  cs_trim: { tex: 'limestone', tile: 2.6, normal: 0.5 },

  // Roofs.
  roofGreen: { tex: 'greenmetal', tile: 2.6, normal: 0.55, fixedTint: 0xf4fff6 },
  roofGreenLight: { tex: 'greenmetal', tile: 2.6, normal: 0.55, fixedTint: 0xffffff },
  roofTile: { tex: 'greenmetal', tile: 2.6, normal: 0.6, fixedTint: 0xffffff },
  roofDark: { tex: 'greyroof', tile: 2.6, normal: 0.8, fixedTint: 0x7d9ccc },
  roofBrown: { tex: 'greyroof', tile: 2.6, normal: 0.8, fixedTint: 0xdcb7b1 },
  slate: { tex: 'greyroof', tile: 2.6, normal: 0.8, fixedTint: 0x9ebbf5 },
};

/**
 * Materials of the standalone north Red Square module (src/world/redSquareNorth.ts,
 * names prefixed `rsn_`). They follow the same box-projected photo-PBR path but use
 * their own keys so the colour-preserving tint is derived from each material's own
 * paint colour (e.g. Kazan terracotta walls -> aged stucco tinted salmon, Resurrection
 * Gates -> red brick, Chapel -> aged mint plaster, glazing -> glass).
 */
const RSN_SPECS: Record<string, Spec> = {
  terracotta: { tex: 'stucco', tile: 3.2, normal: 0.85 },
  terracottaDark: { tex: 'stucco', tile: 3.2, normal: 0.85 },
  terracottaLight: { tex: 'stucco', tile: 3.2, normal: 0.8 },
  gateBrick: { tex: 'brick', tile: 2.0, normal: 1.1 },
  gateBrickDark: { tex: 'brick', tile: 2.0, normal: 1.1 },
  white: { tex: 'stucco', tile: 3.4, normal: 0.75 },
  cream: { tex: 'stucco', tile: 3.4, normal: 0.8 },
  stone: { tex: 'granite', tile: 2.6, normal: 0.65 },
  stoneDark: { tex: 'granite', tile: 2.6, normal: 0.65 },
  greenRoof: { tex: 'greenmetal', tile: 2.6, normal: 0.55, fixedTint: 0xf4fff6 },
  greenRoofDark: { tex: 'greenmetal', tile: 2.6, normal: 0.6, fixedTint: 0xd6e6d6 },
  greenRoofLight: { tex: 'greenmetal', tile: 2.6, normal: 0.55, fixedTint: 0xffffff },
  glass: { tex: 'glass', tile: 3.6, normal: 0, fixedTint: 0xffffff },
  glassWarm: { tex: 'glasswarm', tile: 3.6, normal: 0, fixedTint: 0xffffff },
  glassBlue: { tex: 'glass', tile: 3.2, normal: 0, fixedTint: 0xdfe9ff },
  mint: { tex: 'stucco', tile: 2.6, normal: 0.7 },
  mintDark: { tex: 'stucco', tile: 2.6, normal: 0.7 },
};

const TEX_BASE = '/textures/red-square';

const textureSets = new Map<TexKey, TexSet>();
const photoMaterials = new Map<string, THREE.MeshStandardMaterial>();
const loader = new THREE.TextureLoader();

function loadSet(key: TexKey): TexSet {
  const cached = textureSets.get(key);
  if (cached) return cached;
  const files = TEX_FILES[key];
  const canLoad = typeof document !== 'undefined';
  const make = (stem: string, srgb: boolean): THREE.Texture => {
    const t = canLoad ? loader.load(TEX_BASE + '/' + stem + '.jpg') : new THREE.Texture();
    t.name = 'lmtex_' + stem;
    t.wrapS = t.wrapT = THREE.RepeatWrapping;
    t.anisotropy = 8;
    if (srgb) t.colorSpace = THREE.SRGBColorSpace;
    return t;
  };
  const set: TexSet = { diff: make(files.diff, true) };
  if (files.nor) set.nor = make(files.nor, false);
  if (files.arm) set.arm = make(files.arm, false);
  if (files.rough) set.rough = make(files.rough, false);
  textureSets.set(key, set);
  return set;
}

function clamp01(v: number): number { return v < 0.04 ? 0.04 : v > 1 ? 1 : v; }

/** sRGB 0..1 channel -> linear working space (matches THREE.Color hex decoding). */
function srgbToLinear(v: number): number {
  return v <= 0.04045 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4);
}

/** Linear tint such that `srcColor * textureMean ≈ srcColor` (channel-wise ratio). */
function tintFromSource(src: THREE.Color, mean: [number, number, number]): THREE.Color {
  return new THREE.Color(
    clamp01(src.r / Math.max(1e-3, srgbToLinear(mean[0]))),
    clamp01(src.g / Math.max(1e-3, srgbToLinear(mean[1]))),
    clamp01(src.b / Math.max(1e-3, srgbToLinear(mean[2]))),
  );
}

function specForMaterialName(name: string): Spec | undefined {
  if (name.startsWith('lm_')) return SPECS[name.slice(3)];
  if (name.startsWith('rsn_')) return RSN_SPECS[name.slice(4)];
  return undefined;
}

/**
 * Dedicated-module materials that share the landmark photo maps.
 * `gum_stucco` (src/world/redSquareGum.ts) uses metre-scaled box UVs with a
 * 4 m tile, so the aged plaster maps drop straight in (repeat 1/4.2) while
 * its custom glass/shop/roof canvas textures stay untouched.
 */
function modulePhotoMaterialFor(src: THREE.MeshStandardMaterial, name: string): THREE.MeshStandardMaterial | null {
  if (name === 'gum_shop') {
    // GUM shopfront glazing (normalised 0..1 per arch): swap the blocky canvas
    // vitrine rectangles for the procedural warm glass map (lit displays,
    // glazing bars, glossy roughness) + matching emissive map.
    const tex = loadSet('glasswarm');
    const mat = new THREE.MeshStandardMaterial({
      name,
      color: new THREE.Color(0xffffff),
      map: tex.diff,
      emissiveMap: tex.diff,
      emissive: new THREE.Color(0xffffff),
      emissiveIntensity: 0.62,
      roughnessMap: tex.rough ?? null,
      roughness: 1.0,
      metalness: 0,
      side: src.side,
    });
    mat.shadowSide = src.shadowSide;
    mat.dithering = true;
    return mat;
  }
  if (name !== 'gum_stucco') return null;
  const tex = loadSet('stucco');
  const tiled = (t: THREE.Texture): THREE.Texture => {
    const c = t.clone();
    c.wrapS = THREE.RepeatWrapping; c.wrapT = THREE.RepeatWrapping;
    c.repeat.set(1 / 4.2, 1 / 4.2);
    c.needsUpdate = true;
    return c;
  };
  const mat = new THREE.MeshStandardMaterial({
    name,
    color: new THREE.Color(0xe6d5ac),
    map: tiled(tex.diff),
    normalMap: tex.nor ? tiled(tex.nor) : null,
    normalScale: new THREE.Vector2(0.85, 0.85),
    roughnessMap: tex.arm ? tiled(tex.arm) : null,
    roughness: 1.0,
    metalness: 0,
    side: src.side,
  });
  mat.shadowSide = src.shadowSide;
  mat.dithering = true;
  return mat;
}

function photoMaterialFor(src: THREE.Material): THREE.MeshStandardMaterial | null {
  const name = src.name || '';
if (!(src instanceof THREE.MeshStandardMaterial)) return null;
  if (name === 'gum_stucco' || name === 'gum_shop') {
    const cachedModule = photoMaterials.get(name);
    if (cachedModule) return cachedModule;
    const moduleMat = modulePhotoMaterialFor(src, name);
    if (moduleMat) { photoMaterials.set(name, moduleMat); return moduleMat; }
    return null;
  }
  const spec = specForMaterialName(name);
  if (!spec) return null;
  // Cache per material name AND source paint properties: different modules reuse the
  // same lm_* key with their own paint colours (e.g. lm_stalin/lm_ochre), so each
  // distinct colour must keep its own colour-preserving tint instead of the first hit.
  const cacheKey = name + '|' + (spec.fixedTint !== undefined ? 'fixed' : src.color.getHexString())
    + '|' + (spec.keepMetalness ? src.metalness.toFixed(2) : '0')
    + '|' + (spec.keepMetalness ? src.roughness.toFixed(2) : '0')
    + '|' + src.side;
  const cached = photoMaterials.get(cacheKey);
  if (cached) return cached;

  const tex = loadSet(spec.tex);
  const tint = spec.fixedTint !== undefined
    ? new THREE.Color(spec.fixedTint)
    : tintFromSource(src.color, TEX_MEAN[spec.tex]);
  const mat = new THREE.MeshStandardMaterial({
    name,
    color: tint,
    map: tex.diff,
    roughnessMap: tex.arm ?? tex.rough ?? null,
    roughness: spec.roughness ?? 1.0,
    metalness: spec.keepMetalness ? src.metalness : 0,
    aoMap: tex.arm ?? null,
    aoMapIntensity: 1.0,
    side: src.side,
  });
  if (tex.nor && spec.normal > 0) {
    mat.normalMap = tex.nor;
    mat.normalScale = new THREE.Vector2(spec.normal, spec.normal);
  }
  mat.shadowSide = src.shadowSide;
  mat.dithering = true;
  photoMaterials.set(cacheKey, mat);
  return mat;
}

/** Box-projected UVs in metres, orientation derived from the vertex normal. */
function applyBoxUVs(geometry: THREE.BufferGeometry, tile: number): void {
  const pos = geometry.getAttribute('position');
  const nor = geometry.getAttribute('normal');
  if (!pos || !nor) return;
  const count = pos.count;
  const uv = new Float32Array(count * 2);
  const inv = 1 / tile;
  for (let i = 0; i < count; i++) {
    const nx = nor.getX(i), ny = nor.getY(i), nz = nor.getZ(i);
    const x = pos.getX(i), y = pos.getY(i), z = pos.getZ(i);
    let u: number, v: number;
    if (Math.abs(ny) > 0.72) {
      // Floors / roofs: project on XZ.
      u = x * inv; v = z * inv;
    } else {
      // Walls: tangent = up × n, bitangent = vertical.
      const l = Math.hypot(nx, nz) || 1;
      const tx = nz / l, tz = -nx / l;
      u = (x * tx + z * tz) * inv;
      v = y * inv;
    }
    uv[i * 2] = u;
    uv[i * 2 + 1] = v;
  }
  geometry.setAttribute('uv', new THREE.BufferAttribute(uv, 2));
}

/**
 * Swap flat landmark paints for tiled photo-PBR materials in-place.
 * Unknown/colour-only materials (gold, glass, lamps, leaves, …) stay untouched.
 */
export function applyLandmarkPhotoMaterials(group: THREE.Group): number {
  let replaced = 0;
  group.traverse((obj) => {
    const mesh = obj as THREE.Mesh;
    if (!mesh.isMesh || !mesh.material || Array.isArray(mesh.material)) return;
    const mat = photoMaterialFor(mesh.material);
    if (!mat) return;
    const matName = mesh.material.name || '';
    const spec = specForMaterialName(matName);
    if (spec && mesh.geometry && !mesh.geometry.userData.photoUV) {
      applyBoxUVs(mesh.geometry, spec.tile);
      mesh.geometry.userData.photoUV = true;
    }
    mesh.material = mat;
    replaced++;
  });
  return replaced;
}

/** Texture provenance for attribution / QA. */
export const LANDMARK_TEXTURE_CREDITS = [
  { key: 'brick', asset: 'red_brick_03', url: 'https://polyhaven.com/a/red_brick_03' },
  { key: 'stucco', asset: 'white_stucco', url: 'https://polyhaven.com/a/white_stucco' },
  { key: 'cobble', asset: 'cobblestone_square', url: 'https://polyhaven.com/a/cobblestone_square' },
  { key: 'granite', asset: 'granite_tile', url: 'https://polyhaven.com/a/granite_tile' },
  { key: 'greenmetal', asset: 'green_metal_rust', url: 'https://polyhaven.com/a/green_metal_rust' },
  { key: 'greyroof', asset: 'grey_roof_tiles', url: 'https://polyhaven.com/a/grey_roof_tiles' },
] as const;
