/**
 * BIKE MOSCOW 2.0 — distance-banded LOD configuration (P1-04 / role 077).
 *
 * Pure data + boundary classification: no three.js, no DOM, no I/O.
 * The runtime side lives in src/world/lod.ts.
 *
 * Band intervals follow the mission wording literally (inclusive upper bounds):
 *   ULTRA NEAR   0 .. 30 m
 *   NEAR        30 .. 120 m
 *   MEDIUM     120 .. 500 m
 *   FAR        500 .. 2000 m
 *   DISTANT    > 2000 m
 *
 * A boundary value belongs to the nearer band (30 is ULTRA NEAR, 2000 is FAR).
 * `hysteresis` is the half-width in metres of the dead-band around the outer
 * boundary of a band: when a tile is already in band i, it only moves out to
 * i+1 after `distance > boundary + hysteresis`, and only returns from i+1 to i
 * after `distance < boundary - hysteresis`. This is what makes transitions
 * deterministic and flap-free as the rider oscillates around a threshold.
 */

export const LOD_BANDS = ['ultra-near', 'near', 'medium', 'far', 'distant'] as const;
export type LodBandId = (typeof LOD_BANDS)[number];

export interface LodBandDefinition {
  readonly id: LodBandId;
  readonly index: number;
  readonly label: string;
  readonly rangeLabel: string;
  /** Inclusive upper bound of this band in metres; Infinity for DISTANT. */
  readonly maxDistanceInclusive: number;
  /** Half-width (m) of the hysteresis dead-band at this band's outer boundary. */
  readonly hysteresis: number;
  readonly description: string;
}

export const LOD_BAND_DEFS: readonly LodBandDefinition[] = [
  { id: 'ultra-near', index: 0, label: 'ULTRA NEAR', rangeLabel: '0–30 m', maxDistanceInclusive: 30, hysteresis: 3,
    description: 'Detailed architecture, street furniture and markings; all instances.' },
  { id: 'near', index: 1, label: 'NEAR', rangeLabel: '30–120 m', maxDistanceInclusive: 120, hysteresis: 8,
    description: 'Full building geometry and all important street details; all instances.' },
  { id: 'medium', index: 2, label: 'MEDIUM', rangeLabel: '120–500 m', maxDistanceInclusive: 500, hysteresis: 25,
    description: 'Full building geometry; road markings removed, tree/furniture/label instances thinned.' },
  { id: 'far', index: 3, label: 'FAR', rangeLabel: '500–2000 m', maxDistanceInclusive: 2000, hysteresis: 100,
    description: 'Core building massing, ground and landmarks; only 20% of trees, no furniture, no labels.' },
  { id: 'distant', index: 4, label: 'DISTANT', rangeLabel: '>2000 m', maxDistanceInclusive: Infinity, hysteresis: 0,
    description: 'Skyline only: ground, green, water, roads, building massing, roofs and major landmarks.' },
];

/** Ascending boundary thresholds shared by the five bands (upper-inclusive). */
export const LOD_BOUNDARIES: readonly number[] = [30, 120, 500, 2000];

/** Half-width of the hysteresis dead-band at each boundary, metres. */
export const LOD_HYSTERESIS: readonly number[] = [3, 8, 25, 100];

export function bandIndexForDistance(distanceMeters: number): number {
  if (Number.isNaN(distanceMeters)) throw new RangeError('LOD distance must be a number');
  const d = Math.max(0, distanceMeters);
  for (let i = 0; i < LOD_BOUNDARIES.length; i++) if (d <= LOD_BOUNDARIES[i]) return i;
  return LOD_BANDS.length - 1;
}

export function bandForDistance(distanceMeters: number): LodBandId {
  return LOD_BANDS[bandIndexForDistance(distanceMeters)];
}

export function bandDefinition(band: LodBandId): LodBandDefinition {
  const def = LOD_BAND_DEFS[LOD_BANDS.indexOf(band)];
  if (!def) throw new RangeError('Unknown LOD band: ' + String(band));
  return def;
}

// ---------------------------------------------------------------------------
// Layers. Names are matched against Object3D.name / userData by lod.ts.
// ---------------------------------------------------------------------------

/** Non-instanced mesh layers; visibility is a per-band boolean. */
export const LOD_STATIC_LAYERS = [
  'ground', 'green', 'water', 'roads', 'markings', 'buildings', 'roofs', 'landmarks', 'other',
] as const;
export type LodStaticLayerId = (typeof LOD_STATIC_LAYERS)[number];

/** Layers whose meshes are InstancedMesh / Sprite and are thinned by instance retention. */
export const LOD_INSTANCE_LAYERS = ['trees', 'furniture', 'labels'] as const;
export type LodInstanceLayerId = (typeof LOD_INSTANCE_LAYERS)[number];

export const LOD_LAYERS = [...LOD_STATIC_LAYERS, ...LOD_INSTANCE_LAYERS] as const;
export type LodLayerId = (typeof LOD_LAYERS)[number];

export function isInstanceLayer(layer: LodLayerId): layer is LodInstanceLayerId {
  return layer === 'trees' || layer === 'furniture' || layer === 'labels';
}

export type LodGeometryTier = 'ultra' | 'full' | 'reduced' | 'minimal' | 'skyline';

export interface LodBandPolicy {
  readonly band: LodBandId;
  readonly index: number;
  readonly label: string;
  readonly geometryTier: LodGeometryTier;
  /** Band-selected geometry level (0 = everything, 4 = skyline subset). */
  readonly geometryLevel: 0 | 1 | 2 | 3 | 4;
  /** Visibility of every non-instanced layer. 'other' is always kept (safe default). */
  readonly layerVisibility: Readonly<Record<LodStaticLayerId, boolean>>;
  /** Fraction of instances kept for each instanced layer (0..1, deterministic subset). */
  readonly instanceRetention: Readonly<Record<LodInstanceLayerId, number>>;
  readonly summary: string;
}

function policy(
  band: LodBandId, index: number, label: string, geometryTier: LodGeometryTier, geometryLevel: 0 | 1 | 2 | 3 | 4,
  layerVisibility: Partial<Record<LodStaticLayerId, boolean>>,
  instanceRetention: Partial<Record<LodInstanceLayerId, number>>,
  summary: string,
): LodBandPolicy {
  const visibility: Record<LodStaticLayerId, boolean> = {
    ground: true, green: true, water: true, roads: true, markings: false,
    buildings: true, roofs: true, landmarks: true, other: true,
    ...layerVisibility,
  };
  const retention: Record<LodInstanceLayerId, number> = { trees: 0, furniture: 0, labels: 0, ...instanceRetention };
  return { band, index, label, geometryTier, geometryLevel, layerVisibility: visibility, instanceRetention: retention, summary };
}

/**
 * The complete LOD policy table. Detail is monotonically non-increasing with
 * distance: no layer that is hidden at a nearer band reappears at a farther
 * band, and no retention grows with distance. tests/lod-v2.test.ts asserts it.
 */
export const LOD_POLICIES: Readonly<Record<LodBandId, LodBandPolicy>> = {
  'ultra-near': policy('ultra-near', 0, 'ULTRA NEAR', 'ultra', 0,
    { markings: true }, { trees: 1, furniture: 1, labels: 1 },
    'Everything visible: all building meshes, roofs, markings, landmarks, 100% of tree/furniture instances and labels.'),
  near: policy('near', 1, 'NEAR', 'full', 1,
    { markings: true }, { trees: 0.9, furniture: 0.8, labels: 1 },
    'Full building geometry, roofs, markings and labels; minor decoration thinned: 90% of trees, 80% of furniture.'),
  medium: policy('medium', 2, 'MEDIUM', 'reduced', 2,
    { markings: false }, { trees: 0.55, furniture: 0.3, labels: 0.5 },
    'Buildings/roofs/ground kept at full geometry; road markings hidden; trees 55%, furniture 30%, labels 50%.'),
  far: policy('far', 3, 'FAR', 'minimal', 3,
    { markings: false }, { trees: 0.2, furniture: 0, labels: 0 },
    'Core massing and landmarks kept; road markings, furniture and labels hidden; only 20% of tree instances.'),
  distant: policy('distant', 4, 'DISTANT', 'skyline', 4,
    { markings: false }, { trees: 0, furniture: 0, labels: 0 },
    'Skyline: ground, green, water, roads, walls, roofs and major landmarks only; no instanced decoration.'),
};

export function lodPolicy(band: LodBandId): LodBandPolicy {
  const p = LOD_POLICIES[band];
  if (!p) throw new RangeError('Unknown LOD band: ' + String(band));
  return p;
}

/** Layers hidden by a band (convenience for docs/tests/QA). */
export function hiddenLayers(band: LodBandId): LodLayerId[] {
  const p = lodPolicy(band);
  const hidden: LodLayerId[] = [];
  for (const layer of LOD_STATIC_LAYERS) if (!p.layerVisibility[layer]) hidden.push(layer);
  for (const layer of LOD_INSTANCE_LAYERS) if (p.instanceRetention[layer] <= 0) hidden.push(layer);
  return hidden;
}

export const LOD_TILE_SIZE_FALLBACK = 1024;
