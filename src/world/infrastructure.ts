// BIKE MOSCOW 2.0 — lazy per-tile street-infrastructure runtime layer (INFRA-LAYER v2).
//
// Data: D09 data/enrichment/mos_open_layer_preview.json → public/world-v2-infra/
//       (traffic lights 62059, bus stops 752, cycle paths 897; CC BY 4.0, data.mos.ru).
// Contract: bm-infrastructure.manifest/2.0 + bm-infrastructure.tile/2.0 (v2).
//
// Lazy by design: the manifest is fetched only on the first loader call and one tile is fetched
// only when requested. Tile documents are cached (single-flight); failed loads are evicted so a
// retry works; a tile with no records resolves to null without a network request.
// Attribution is carried in the manifest (manifest.attribution / manifest.license.attribution) and
// in public/world-v2-infra/ATTRIBUTION.txt and MUST be shown wherever this layer is rendered.

export const INFRA_MANIFEST_SCHEMA = 'bm-infrastructure.manifest/2.0';
export const INFRA_TILE_SCHEMA = 'bm-infrastructure.tile/2.0';
export const INFRA_DATA_VERSION = '2026-12-22.1';
export const INFRA_DEFAULT_BASE_URL = '/world-v2-infra';
export const INFRA_TILE_SIZE = 1024;
export const INFRA_ATTRIBUTION = 'Данные: Портал открытых данных Правительства Москвы, data.mos.ru — наборы 62059, 752, 897; CC BY 4.0.';

export interface InfraTileCounts {
  trafficLights: number;
  busStops: number;
  cyclePaths: number;
}

export interface InfraTileManifestEntry {
  tx: number;
  tz: number;
  path: string;
  sha256: string;
  bytes: number;
  counts: InfraTileCounts;
}

export interface InfraCounts {
  tiles: number;
  tilesWithRecords: number;
  tilesWithTrafficLights: number;
  tilesWithBusStops: number;
  tilesWithCyclePaths: number;
  trafficLights: number;
  busStops: number;
  cyclePaths: number;
  cyclePathTileEntries: number;
  tileRecordEntries: number;
}

export interface InfraLicense {
  name: string;
  deedUrl: string;
  attribution: string;
  basis?: string;
  changes?: string;
  [key: string]: unknown;
}

export interface InfraValidationCheck { name: string; ok: boolean; detail?: string }

export interface InfraValidation {
  ok: boolean;
  invalidCoordinates: number;
  invalidRows: number;
  duplicateIds: number;
  duplicateExactCoordinateGroups: number;
  tileAssignmentMismatches: number;
  pointProjectionMaxErrorM: number;
  nearDuplicates: {
    trafficLights: number;
    busStops: number;
    pairsLe5m: string[][];
    retained: boolean;
    note?: string;
  };
  cycle: {
    uniquePaths: number;
    tileEntries: number;
    tiles: number;
    tileLengthM: number;
    sourceInCoverageLengthM: number;
    lengthDeltaM: number;
    maxTilesPerPath: number;
    tileBoundsViolations: number;
    vertexCountMismatches: number;
  };
  checks: InfraValidationCheck[];
  [key: string]: unknown;
}

export interface InfrastructureManifest {
  schema: typeof INFRA_MANIFEST_SCHEMA;
  v: 2;
  schemaVersion: string;
  dataVersion: string;
  generatedAt: string;
  title: string;
  attribution: string;
  attributionFile?: string;
  license: InfraLicense;
  coordinateSystem: {
    origin: { lat: number; lon: number };
    tileSize: number;
    axes?: string;
    projection?: string;
    tileFormula?: string;
    [key: string]: unknown;
  };
  world: {
    tiles: number;
    extent: { minX: number; minZ: number; maxX: number; maxZ: number };
    tileRange: { minTx: number; maxTx: number; minTz: number; maxTz: number };
    [key: string]: unknown;
  };
  counts: InfraCounts;
  tiles: Record<string, InfraTileManifestEntry>;
  validation?: InfraValidation;
  contentHash?: string;
  limitations?: string[];
  [key: string]: unknown;
}

export interface TrafficLightRecord {
  id: string; lon: number; lat: number; x: number; z: number; tx: number; tz: number;
  status: string; blind: boolean; heads: number; workInProgress: boolean;
  place: string; district: string; area: string;
  roadDistM: number; roadClass: number; roadWidthM: number;
  osmSignalId?: number; osmSignalDistM?: number;
}

export interface BusStopRecord {
  id: string; lon: number; lat: number; x: number; z: number; tx: number; tz: number;
  name: string; station: string; direction: string; routes: string[]; pavilion: boolean;
  district: string; area: string;
  roadDistM: number; roadClass: number; roadWidthM: number;
  sideOffsetM: number; roadSide: string;
  osmStopId?: number; osmStopKind?: string; osmStopDistM?: number;
}

/** A tile-clipped view of one D09 cycle path. `x,z,tx,tz,lx,lz,tiles,lengthM,inCoverageLengthM,vertices`
 *  keep their D09 whole-path meaning; `lines` is the geometry inside THIS tile (world metres) and
 *  `tileLengthM` its clipped length. The same id appears in every tile the path enters. */
export interface CyclePathTileRecord {
  id: string; code: string; name: string; sector: string; type: string; widthM: number | null;
  location: string; x: number; z: number; tx: number; tz: number; lx: number; lz: number;
  lengthM: number; inCoverageLengthM: number; parts: number; vertices: number; verticesInCoverage: number;
  tiles: string[]; lines: [number, number][][];
  roadNearShare5m: number; roadMedianDistM: number;
  osmCycleNearShare10m: number; osmCycleNearShare20m: number; osmCycleMedianDistM: number; osmMatch: string;
  tileLengthM: number; tileVertices: number; tileParts: number; primaryTile: boolean;
}

export interface InfrastructureTile {
  schema: typeof INFRA_TILE_SCHEMA;
  v: 2;
  tx: number;
  tz: number;
  dataVersion: string;
  counts: InfraTileCounts;
  trafficLights: TrafficLightRecord[];
  busStops: BusStopRecord[];
  cyclePaths: CyclePathTileRecord[];
}

export interface InfrastructureCacheStats { bases: number; manifests: number; tiles: number }

function isRecord(v: unknown): v is Record<string, unknown> {
  return typeof v === 'object' && v !== null && !Array.isArray(v);
}
function isFiniteNumber(v: unknown): v is number { return typeof v === 'number' && Number.isFinite(v); }
function isNonNegInt(v: unknown): v is number { return typeof v === 'number' && Number.isInteger(v) && v >= 0; }

export function infrastructureTileKey(tx: number, tz: number): string { return tx + '_' + tz; }

/** World metres → tile-local metres (baseline world tiles use 0..1024 local coordinates). */
export function worldToTileLocal(x: number, z: number, tx: number, tz: number): [number, number] {
  return [x - tx * INFRA_TILE_SIZE, z - tz * INFRA_TILE_SIZE];
}

/** True when the manifest lists a tile document for (tx,tz); no network request. */
export function hasInfrastructureTile(manifest: InfrastructureManifest, tx: number, tz: number): boolean {
  return Object.prototype.hasOwnProperty.call(manifest.tiles, infrastructureTileKey(tx, tz));
}

/** Attribution string required by CC BY 4.0 wherever the layer is shown. */
export function infrastructureAttribution(manifest: InfrastructureManifest): string {
  return manifest.attribution || manifest.license?.attribution || INFRA_ATTRIBUTION;
}

const TILE_PATH_RE = /^tiles\/-?\d+_-?\d+\.json$/;
const HASH_RE = /^[0-9a-f]{64}$/;

export function decodeInfrastructureManifest(raw: unknown): InfrastructureManifest {
  if (!isRecord(raw)) throw new Error('infrastructure manifest: not an object');
  if (raw.schema !== INFRA_MANIFEST_SCHEMA) throw new Error('infrastructure manifest: unexpected schema ' + String(raw.schema));
  if (raw.v !== 2) throw new Error('infrastructure manifest: expected v2');
  if (typeof raw.dataVersion !== 'string' || !raw.dataVersion) throw new Error('infrastructure manifest: missing dataVersion');
  if (typeof raw.attribution !== 'string' || !raw.attribution) throw new Error('infrastructure manifest: missing CC BY 4.0 attribution');
  if (!isRecord(raw.counts) || !isRecord(raw.tiles)) throw new Error('infrastructure manifest: missing counts/tiles');
  const counts = raw.counts as unknown as InfraCounts;
  for (const k of ['tiles', 'tilesWithRecords', 'tilesWithTrafficLights', 'tilesWithBusStops', 'tilesWithCyclePaths', 'trafficLights', 'busStops', 'cyclePaths', 'cyclePathTileEntries', 'tileRecordEntries'] as const) {
    if (!isNonNegInt(counts[k])) throw new Error('infrastructure manifest: counts.' + k + ' is not a non-negative integer');
  }
  const entries = Object.entries(raw.tiles as Record<string, unknown>);
  if (entries.length === 0) throw new Error('infrastructure manifest: empty tiles map');
  let sumLights = 0, sumStops = 0, sumCycles = 0;
  for (const [key, value] of entries) {
    if (!isRecord(value)) throw new Error('infrastructure manifest: bad tile entry ' + key);
    const e = value as unknown as InfraTileManifestEntry;
    if (!Number.isInteger(e.tx) || !Number.isInteger(e.tz)) throw new Error('infrastructure manifest: bad tile coords ' + key);
    if (key !== infrastructureTileKey(e.tx, e.tz)) throw new Error('infrastructure manifest: tile key ' + key + ' != tx_tz');
    if (typeof e.path !== 'string' || !TILE_PATH_RE.test(e.path)) throw new Error('infrastructure manifest: bad tile path for ' + key);
    if (typeof e.sha256 !== 'string' || !HASH_RE.test(e.sha256)) throw new Error('infrastructure manifest: bad sha256 for ' + key);
    if (!isNonNegInt(e.bytes)) throw new Error('infrastructure manifest: bad bytes for ' + key);
    if (!isRecord(e.counts)) throw new Error('infrastructure manifest: missing counts for ' + key);
    const c = e.counts as unknown as InfraTileCounts;
    if (!isNonNegInt(c.trafficLights) || !isNonNegInt(c.busStops) || !isNonNegInt(c.cyclePaths)) throw new Error('infrastructure manifest: bad counts for ' + key);
    if (c.trafficLights + c.busStops + c.cyclePaths === 0) throw new Error('infrastructure manifest: empty tile listed ' + key);
    sumLights += c.trafficLights; sumStops += c.busStops; sumCycles += c.cyclePaths;
  }
  if (entries.length !== counts.tilesWithRecords) throw new Error('infrastructure manifest: tiles map has ' + entries.length + ' entries, counts.tilesWithRecords=' + counts.tilesWithRecords);
  if (sumLights !== counts.trafficLights || sumStops !== counts.busStops || sumCycles !== counts.cyclePathTileEntries) throw new Error('infrastructure manifest: per-tile count sums disagree with counts');
  if (sumLights + sumStops + sumCycles !== counts.tileRecordEntries) throw new Error('infrastructure manifest: tileRecordEntries disagrees with per-tile sums');
  return raw as unknown as InfrastructureManifest;
}

export interface InfraTileExpectation { tx?: number; tz?: number; dataVersion?: string }

/** Decode and structurally validate one tile document (no network). Throws on any violation. */
export function decodeInfrastructureTile(raw: unknown, expect?: InfraTileExpectation): InfrastructureTile {
  if (!isRecord(raw)) throw new Error('infrastructure tile: not an object');
  if (raw.schema !== INFRA_TILE_SCHEMA) throw new Error('infrastructure tile: unexpected schema ' + String(raw.schema));
  if (raw.v !== 2) throw new Error('infrastructure tile: expected v2');
  const tx = raw.tx, tz = raw.tz;
  if (typeof tx !== 'number' || typeof tz !== 'number' || !Number.isInteger(tx) || !Number.isInteger(tz)) throw new Error('infrastructure tile: bad tx/tz');
  if (expect?.tx !== undefined && tx !== expect.tx) throw new Error('infrastructure tile: tx ' + tx + ' != expected ' + expect.tx);
  if (expect?.tz !== undefined && tz !== expect.tz) throw new Error('infrastructure tile: tz ' + tz + ' != expected ' + expect.tz);
  if (typeof raw.dataVersion !== 'string' || !raw.dataVersion) throw new Error('infrastructure tile: missing dataVersion');
  if (expect?.dataVersion !== undefined && raw.dataVersion !== expect.dataVersion) throw new Error('infrastructure tile: dataVersion ' + raw.dataVersion + ' != manifest ' + expect.dataVersion);
  if (!isRecord(raw.counts)) throw new Error('infrastructure tile: missing counts');
  const counts = raw.counts as unknown as InfraTileCounts;
  const lights = raw.trafficLights, stops = raw.busStops, cycles = raw.cyclePaths;
  if (!Array.isArray(lights) || !Array.isArray(stops) || !Array.isArray(cycles)) throw new Error('infrastructure tile: missing record arrays');
  if (lights.length !== counts.trafficLights || stops.length !== counts.busStops || cycles.length !== counts.cyclePaths) throw new Error('infrastructure tile ' + tx + '_' + tz + ': counts do not match array lengths');
  const xmin = tx * INFRA_TILE_SIZE, xmax = xmin + INFRA_TILE_SIZE, zmin = tz * INFRA_TILE_SIZE, zmax = zmin + INFRA_TILE_SIZE;
  const EPS = 1e-6;
  const seen = new Set<string>();
  const pointCheck = (r: unknown, layer: string): void => {
    if (!isRecord(r) || typeof r.id !== 'string' || !r.id) throw new Error('infrastructure tile ' + tx + '_' + tz + ': ' + layer + ' record without id');
    if (seen.has(layer + ':' + r.id)) throw new Error('infrastructure tile ' + tx + '_' + tz + ': duplicate ' + layer + ' id ' + r.id);
    seen.add(layer + ':' + r.id);
    if (!isFiniteNumber(r.x) || !isFiniteNumber(r.z)) throw new Error('infrastructure tile ' + tx + '_' + tz + ': non-finite ' + layer + ' coordinates ' + r.id);
    if (Math.floor(r.x / INFRA_TILE_SIZE) !== tx || Math.floor(r.z / INFRA_TILE_SIZE) !== tz) throw new Error('infrastructure tile ' + tx + '_' + tz + ': ' + layer + ' ' + r.id + ' is outside its tile');
    if (r.tx !== tx || r.tz !== tz) throw new Error('infrastructure tile ' + tx + '_' + tz + ': ' + layer + ' ' + r.id + ' has mismatched tx/tz');
  };
  for (const r of lights) pointCheck(r, 'trafficLight');
  for (const r of stops) pointCheck(r, 'busStop');
  for (const r of cycles) {
    if (!isRecord(r) || typeof r.id !== 'string' || !r.id) throw new Error('infrastructure tile ' + tx + '_' + tz + ': cyclePath record without id');
    if (seen.has('cyclePath:' + r.id)) throw new Error('infrastructure tile ' + tx + '_' + tz + ': duplicate cyclePath id ' + r.id);
    seen.add('cyclePath:' + r.id);
    if (!Array.isArray(r.lines) || r.lines.length === 0) throw new Error('infrastructure tile ' + tx + '_' + tz + ': cyclePath ' + r.id + ' has no clipped lines');
    let nv = 0;
    for (const line of r.lines) {
      if (!Array.isArray(line) || line.length < 2) throw new Error('infrastructure tile ' + tx + '_' + tz + ': cyclePath ' + r.id + ' has a degenerate line');
      for (const p of line) {
        if (!Array.isArray(p) || p.length !== 2 || !isFiniteNumber(p[0]) || !isFiniteNumber(p[1])) throw new Error('infrastructure tile ' + tx + '_' + tz + ': cyclePath ' + r.id + ' has bad vertex');
        if (p[0] < xmin - EPS || p[0] > xmax + EPS || p[1] < zmin - EPS || p[1] > zmax + EPS) throw new Error('infrastructure tile ' + tx + '_' + tz + ': cyclePath ' + r.id + ' vertex outside tile');
        nv++;
      }
    }
    if (r.tileVertices !== nv) throw new Error('infrastructure tile ' + tx + '_' + tz + ': cyclePath ' + r.id + ' tileVertices mismatch');
    if (r.tileParts !== r.lines.length) throw new Error('infrastructure tile ' + tx + '_' + tz + ': cyclePath ' + r.id + ' tileParts mismatch');
    if (!isFiniteNumber(r.tileLengthM) || r.tileLengthM <= 0) throw new Error('infrastructure tile ' + tx + '_' + tz + ': cyclePath ' + r.id + ' bad tileLengthM');
  }
  return raw as unknown as InfrastructureTile;
}

interface BaseCacheState {
  manifest?: Promise<InfrastructureManifest>;
  tiles: Map<string, Promise<InfrastructureTile | null>>;
}
const cache = new Map<string, BaseCacheState>();

function normalizeBase(baseUrl: string): string {
  const b = (baseUrl || INFRA_DEFAULT_BASE_URL).replace(/\/+$/, '');
  return b || '/';
}
function stateFor(base: string): BaseCacheState {
  let s = cache.get(base);
  if (!s) { s = { tiles: new Map() }; cache.set(base, s); }
  return s;
}

/** Lazy: the manifest is fetched once per base URL, on first use. Failures are evicted for retry. */
export function loadInfrastructureManifest(baseUrl = INFRA_DEFAULT_BASE_URL): Promise<InfrastructureManifest> {
  const base = normalizeBase(baseUrl);
  const state = stateFor(base);
  if (state.manifest) return state.manifest;
  const p = (async (): Promise<InfrastructureManifest> => {
    const r = await fetch(base + '/manifest.json');
    if (!r.ok) throw new Error('infrastructure manifest HTTP ' + r.status);
    return decodeInfrastructureManifest(await r.json());
  })();
  state.manifest = p;
  p.catch(() => { if (state.manifest === p) state.manifest = undefined; });
  return p;
}

/**
 * Load one tile document lazily. Returns null when the manifest has no record for this tile
 * (no tile fetch is made). Concurrent calls share one request; resolved tiles are cached.
 * A failed request is evicted from the cache so a later call can retry.
 */
export function loadInfrastructureTile(tx: number, tz: number, baseUrl = INFRA_DEFAULT_BASE_URL): Promise<InfrastructureTile | null> {
  if (!Number.isInteger(tx) || !Number.isInteger(tz)) return Promise.reject(new Error('infrastructure tile: tx/tz must be integers'));
  const base = normalizeBase(baseUrl);
  const state = stateFor(base);
  const key = infrastructureTileKey(tx, tz);
  const hit = state.tiles.get(key);
  if (hit) return hit;
  const p = (async (): Promise<InfrastructureTile | null> => {
    const manifest = await loadInfrastructureManifest(base);
    const entry = manifest.tiles[key];
    if (!entry) return null;
    const r = await fetch(base + '/' + entry.path);
    if (!r.ok) throw new Error('infrastructure tile ' + key + ' HTTP ' + r.status);
    const doc = decodeInfrastructureTile(await r.json(), { tx, tz, dataVersion: manifest.dataVersion });
    if (doc.counts.trafficLights !== entry.counts.trafficLights || doc.counts.busStops !== entry.counts.busStops || doc.counts.cyclePaths !== entry.counts.cyclePaths) {
      throw new Error('infrastructure tile ' + key + ': counts disagree with manifest');
    }
    return doc;
  })();
  state.tiles.set(key, p);
  p.catch(() => { if (state.tiles.get(key) === p) state.tiles.delete(key); });
  return p;
}

/** Clear cached manifest/tile promises. Pass a base URL to clear just that base. */
export function clearInfrastructureCache(baseUrl?: string): void {
  if (baseUrl === undefined) cache.clear();
  else cache.delete(normalizeBase(baseUrl));
}

/** Introspection for streaming/perf tests: number of cached bases, manifests and tile lookups. */
export function getInfrastructureCacheStats(baseUrl?: string): InfrastructureCacheStats {
  const bases = baseUrl === undefined ? [...cache.values()] : [cache.get(normalizeBase(baseUrl))].filter(Boolean) as BaseCacheState[];
  let manifests = 0, tiles = 0;
  for (const s of bases) { if (s.manifest) manifests++; tiles += s.tiles.size; }
  return { bases: bases.length, manifests, tiles };
}
