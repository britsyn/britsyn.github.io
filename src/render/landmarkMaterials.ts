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

type TexKey = 'brick' | 'stucco' | 'cobble' | 'granite' | 'greenmetal' | 'greyroof';

interface TexSet {
  diff: THREE.Texture;
  nor: THREE.Texture;
  arm: THREE.Texture;
}

/** Per-texture set (mean sRGB channel values, 0..1) for colour-preserving tints. */
const TEX_MEAN: Record<TexKey, [number, number, number]> = {
  brick: [0.417, 0.328, 0.296],
  stucco: [0.843, 0.822, 0.812],
  cobble: [0.509, 0.476, 0.403],
  granite: [0.306, 0.307, 0.309],
  greenmetal: [0.247, 0.302, 0.204],
  greyroof: [0.380, 0.361, 0.294],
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
}

const SPECS: Record<string, Spec> = {
  // Red brick: Kremlin walls and towers, Historical Museum, churches.
  brick: { tex: 'brick', tile: 2.0, normal: 1.1 },
  brickDark: { tex: 'brick', tile: 2.0, normal: 1.1 },
  brickLight: { tex: 'brick', tile: 2.0, normal: 1.0 },
  brickRose: { tex: 'brick', tile: 2.0, normal: 1.0 },

  // Painted / plastered masonry: GUM, St Basil's white details, Stalinist blocks.
  white: { tex: 'stucco', tile: 3.2, normal: 0.55 },
  whiteWarm: { tex: 'stucco', tile: 3.2, normal: 0.55 },
  whiteCool: { tex: 'stucco', tile: 3.2, normal: 0.55 },
  cream: { tex: 'stucco', tile: 3.2, normal: 0.6 },
  creamLight: { tex: 'stucco', tile: 3.2, normal: 0.6 },
  facadePale: { tex: 'stucco', tile: 3.2, normal: 0.6 },
  stalin: { tex: 'stucco', tile: 3.4, normal: 0.6 },
  stalinLight: { tex: 'stucco', tile: 3.4, normal: 0.6 },
  ochre: { tex: 'stucco', tile: 3.2, normal: 0.65 },
  ochreLight: { tex: 'stucco', tile: 3.2, normal: 0.65 },
  concrete: { tex: 'stucco', tile: 3.6, normal: 0.45 },
  concreteDark: { tex: 'stucco', tile: 3.6, normal: 0.45 },

  // Plinths, embankments, polished stone.
  granite: { tex: 'granite', tile: 2.4, normal: 0.7 },
  plaza: { tex: 'cobble', tile: 2.8, normal: 1.0 },

  // Roofs.
  roofGreen: { tex: 'greenmetal', tile: 2.6, normal: 0.55, fixedTint: 0xf4fff6 },
  roofGreenLight: { tex: 'greenmetal', tile: 2.6, normal: 0.55, fixedTint: 0xffffff },
  roofTile: { tex: 'greenmetal', tile: 2.6, normal: 0.6, fixedTint: 0xffffff },
  roofDark: { tex: 'greyroof', tile: 2.6, normal: 0.8, fixedTint: 0x7d9ccc },
  roofBrown: { tex: 'greyroof', tile: 2.6, normal: 0.8, fixedTint: 0xdcb7b1 },
  slate: { tex: 'greyroof', tile: 2.6, normal: 0.8, fixedTint: 0x9ebbf5 },
};

const TEX_BASE = '/textures/red-square/';

const textureSets = new Map<TexKey, TexSet>();
const photoMaterials = new Map<string, THREE.MeshStandardMaterial>();
const loader = new THREE.TextureLoader();

function loadSet(key: TexKey): TexSet {
  const cached = textureSets.get(key);
  if (cached) return cached;
  const make = (file: string, srgb: boolean): THREE.Texture => {
    const t = loader.load(TEX_BASE + key + '_' + file + '.jpg');
    t.name = 'lmtex_' + key + '_' + file;
    t.wrapS = t.wrapT = THREE.RepeatWrapping;
    t.anisotropy = 8;
    if (srgb) t.colorSpace = THREE.SRGBColorSpace;
    return t;
  };
  const set: TexSet = { diff: make('diff', true), nor: make('nor', false), arm: make('arm', false) };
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

function photoMaterialFor(src: THREE.Material): THREE.MeshStandardMaterial | null {
  const name = src.name || '';
  if (!name.startsWith('lm_')) return null;
  const key = name.slice(3);
  const spec = SPECS[key];
  if (!spec) return null;
  const cached = photoMaterials.get(name);
  if (cached) return cached;
  if (!(src instanceof THREE.MeshStandardMaterial)) return null;

  const tex = loadSet(spec.tex);
  const tint = spec.fixedTint !== undefined
    ? new THREE.Color(spec.fixedTint)
    : tintFromSource(src.color, TEX_MEAN[spec.tex]);
  const mat = new THREE.MeshStandardMaterial({
    name,
    color: tint,
    map: tex.diff,
    normalMap: tex.nor,
    normalScale: new THREE.Vector2(spec.normal, spec.normal),
    roughnessMap: tex.arm,
    roughness: spec.roughness ?? 1.0,
    metalness: 0,
    aoMap: tex.arm,
    aoMapIntensity: 1.0,
    side: src.side,
  });
  mat.shadowSide = src.shadowSide;
  mat.dithering = true;
  photoMaterials.set(name, mat);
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
    const key = (mesh.material.name || '').slice(3);
    const spec = SPECS[key];
    if (!spec) return;
    if (mesh.geometry && !mesh.geometry.userData.photoUV) {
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
