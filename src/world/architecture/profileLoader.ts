// BIKE MOSCOW 2.0 — P2-01 versioned building-profile loader.
//
// Consumes the PASSed v2 enrichment sidecar (src/world/enrichment.ts, dataVersion 2026-12-22.1)
// through its public loaders and projects each per-tile EnrichmentTileDocument into a compact,
// index-aligned ArchitectureTile for the family selector / generator.
//
// Contract:
//   * On the wire we read ONE per-tile document from the staged /world-v2 export
//     (manifest once, then tiles/<tx>_<tz>.json on demand).  No citywide profile database,
//     no profile_v2.jsonl, no non-essential fetch.
//   * The runtime projection keeps only generation-relevant attributes and drops addr, prov,
//     src, proposals, name, yearText/... — so a tile is small (see docs/V2_ARCHITECTURE.md).
//   * Failure is fail-soft: missing / malformed / wrong-version / mis-aligned tiles resolve to
//     null and the caller keeps the v1 rendering path.  A bad enrichment tile can never crash
//     or corrupt a tile.
//   * The loader is version-gated: schema v2 on input, architecture tile v1 on output,
//     dataVersion passthrough, optional expected dataVersion and buildingCount guards.
//   * Old v1 tiles need no sidecar at all: buildArchitecturePlan(tile, null) in index.ts
//     selects the legacy v1-style compatibility families.

import {
  decodeEnrichmentTile,
  loadEnrichmentTile,
  type EnrichmentItem,
  type EnrichmentTileDocument,
} from '../enrichment';
import { isArchetype, type Archetype, type ConfidenceGrade } from './families';

/** Runtime (projected) architecture tile schema. Bump major on breaking shape changes. */
export const ARCHITECTURE_TILE_SCHEMA = 'bm-architecture.tile/1.0';
export const ARCHITECTURE_TILE_V = 1;
/** The enrichment document kind this projection consumes. */
export const ARCHITECTURE_INPUT_SCHEMA = 'bm-enrichment.tile/2.0';
export const ARCHITECTURE_INPUT_V = 2;
/** Default staged path of the PASSed v2 export (public/world-v2, copied from data/enrichment/export/v2). */
export const ARCHITECTURE_BASE_URL = '/world-v2';
/** Bounded in-memory projection cache: long rides must not accumulate every visited tile. */
export const ARCHITECTURE_CACHE_LIMIT = 64;

/**
 * Compact per-building profile consumed by family selection and the generator.
 * Index-aligned with the v1 baseline tile's buildings[]; `bid` is the stable D18 identity.
 * Every nullable field is null when unknown; nothing here is a renderer fallback.
 */
export interface ArchitectureProfile {
  bid: string;
  archetype: Archetype | null;
  series: string | null;
  family: string | null;
  use: string | null;
  floors: number | null;
  height: number | null;
  year: number | null;
  material: string | null;
  colour: string[] | null;
  roofShape: string | null;
  roofMaterial: string | null;
  roofColour: string[] | null;
  /**
   * Confidence grade of the structural hint from the enrichment provenance:
   * prov.family ?? prov.series ?? prov.archetype.  Typical values: 'medium' for a D11 series,
   * 'low' for the derived archetype.  It is a provenance grade, not a probability.
   */
  structuralConfidence: ConfidenceGrade | null;
}

export interface ArchitectureTile {
  schema: typeof ARCHITECTURE_TILE_SCHEMA;
  v: typeof ARCHITECTURE_TILE_V;
  tx: number;
  tz: number;
  dataVersion: string;
  /** Which PASSed document kind produced this tile. */
  source: typeof ARCHITECTURE_INPUT_SCHEMA;
  /** Binding to the v1 baseline tile this projection is index-aligned with. */
  base: { sha256: string; buildings: number };
  items: ArchitectureProfile[];
}

function strOrNull(value: unknown): string | null {
  if (typeof value !== 'string') return null;
  const s = value.trim();
  return s.length ? s : null;
}

function numOrNull(value: unknown): number | null {
  return typeof value === 'number' && Number.isFinite(value) ? value : null;
}

function stringArrayOrNull(value: unknown): string[] | null {
  if (!Array.isArray(value)) return null;
  const out = value.filter((v): v is string => typeof v === 'string' && v.length > 0);
  return out.length ? out.slice() : null;
}

function validConfidence(value: unknown): ConfidenceGrade | null {
  return value === 'high' || value === 'medium' || value === 'low' ? value : null;
}

function structuralConfidenceOf(item: EnrichmentItem): ConfidenceGrade | null {
  const prov = item.prov || {};
  return (
    validConfidence(prov.family && prov.family.c) ??
    validConfidence(prov.series && prov.series.c) ??
    validConfidence(prov.archetype && prov.archetype.c) ??
    null
  );
}

/** Project one index-aligned enrichment item. Throws only if the stable id is missing. */
export function projectArchitectureProfile(item: EnrichmentItem, index = -1): ArchitectureProfile {
  if (!item || typeof item.bid !== 'string' || !item.bid.length) {
    throw new Error('enrichment item ' + index + ' has no stable bid');
  }
  const archetype = isArchetype(item.archetype) ? item.archetype : null;
  return {
    bid: item.bid,
    archetype,
    series: strOrNull(item.series),
    family: strOrNull(item.family),
    use: strOrNull(item.use),
    floors: numOrNull(item.floors),
    height: numOrNull(item.height),
    year: numOrNull(item.year),
    material: strOrNull(item.material),
    colour: stringArrayOrNull(item.colour),
    roofShape: strOrNull(item.roofShape),
    roofMaterial: strOrNull(item.roofMaterial),
    roofColour: stringArrayOrNull(item.roofColour),
    structuralConfidence: structuralConfidenceOf(item),
  };
}

/**
 * Pure projection: decoded bm-enrichment.tile/2.0 -> compact bm-architecture.tile/1.0.
 * Verifies the version + dense index alignment (items.length === base.buildings) itself, so it
 * is safe to call on a freshly parsed document without the D18 decoder.
 */
export function projectArchitectureTile(doc: EnrichmentTileDocument): ArchitectureTile {
  if (!doc || doc.schema !== ARCHITECTURE_INPUT_SCHEMA || doc.v !== ARCHITECTURE_INPUT_V) {
    throw new Error('not a bm-enrichment.tile/2.0 document');
  }
  if (!Array.isArray(doc.items)) throw new Error('enrichment tile has no items[]');
  if (!doc.base || typeof doc.base.buildings !== 'number' || doc.base.buildings !== doc.items.length) {
    throw new Error('enrichment tile items[] is not dense: ' + (doc.items ? doc.items.length : '?') + ' vs ' + (doc.base && doc.base.buildings));
  }
  if (typeof doc.tx !== 'number' || typeof doc.tz !== 'number') throw new Error('enrichment tile has no tx/tz');
  if (typeof doc.dataVersion !== 'string' || !doc.dataVersion) throw new Error('enrichment tile has no dataVersion');
  return {
    schema: ARCHITECTURE_TILE_SCHEMA,
    v: ARCHITECTURE_TILE_V,
    tx: doc.tx,
    tz: doc.tz,
    dataVersion: doc.dataVersion,
    source: ARCHITECTURE_INPUT_SCHEMA,
    base: { sha256: String(doc.base.sha256 || ''), buildings: doc.base.buildings },
    items: doc.items.map((item, i) => projectArchitectureProfile(item, i)),
  };
}

/** Decode + verify + project a raw JSON value (convenience for workers/tests). */
export function decodeArchitectureTile(raw: unknown, expectedBuildings?: number): ArchitectureTile {
  const doc = decodeEnrichmentTile(raw, expectedBuildings);
  return projectArchitectureTile(doc);
}

export interface LoadArchitectureTileOptions {
  /** Base URL of the staged export; defaults to /world-v2. */
  baseUrl?: string;
  /** When set, a tile whose dataVersion differs is rejected (rollback / mixed-version guard). */
  dataVersion?: string;
  /** Baseline building count for this tile (tile.buildings.length); rejects mis-aligned tiles. */
  buildingCount?: number;
  /** Called once per rejected/missing tile with a short machine-readable reason. */
  onFallback?: (reason: string) => void;
}

const architectureCache = new Map<string, Promise<ArchitectureTile | null>>();

function cacheGet(key: string): Promise<ArchitectureTile | null> | undefined {
  const hit = architectureCache.get(key);
  if (hit === undefined) return undefined;
  architectureCache.delete(key); // LRU touch
  architectureCache.set(key, hit);
  return hit;
}

/** Drop the in-memory projection cache (call on dataVersion switch / rollback / tests). */
export function clearArchitectureCache(): void {
  architectureCache.clear();
}

/** Drop one projected tile (call when the owning streamed tile is disposed). */
export function evictArchitectureTile(tx: number, tz: number): boolean {
  return architectureCache.delete(tx + '_' + tz);
}

/**
 * Lazy, fail-soft per-tile loader.
 * Fetches the enrichment manifest once (inside src/world/enrichment.ts) plus this tile only,
 * validates, projects to the compact architecture tile and caches up to ARCHITECTURE_CACHE_LIMIT
 * tiles.  Returns null on any problem so the caller can keep the v1 path.
 */
export function loadArchitectureTile(
  tx: number,
  tz: number,
  options: LoadArchitectureTileOptions = {},
): Promise<ArchitectureTile | null> {
  const key = tx + '_' + tz;
  const hit = cacheGet(key);
  if (hit) return hit;
  const fallback = (reason: string): null => {
    if (options.onFallback) options.onFallback(reason);
    return null;
  };
  const promise = (async (): Promise<ArchitectureTile | null> => {
    try {
      const doc = await loadEnrichmentTile(tx, tz, options.baseUrl ?? ARCHITECTURE_BASE_URL);
      if (!doc) return fallback('missing-tile:' + key);
      if (options.dataVersion !== undefined && doc.dataVersion !== options.dataVersion) {
        return fallback('data-version:' + doc.dataVersion + '!=' + options.dataVersion);
      }
      if (options.buildingCount !== undefined && doc.base.buildings !== options.buildingCount) {
        return fallback('building-count:' + doc.base.buildings + '!=' + options.buildingCount);
      }
      const tile = projectArchitectureTile(doc);
      if (tile.tx !== tx || tile.tz !== tz) return fallback('tile-coordinates:' + tile.tx + '_' + tile.tz);
      if (tile.items.length !== doc.base.buildings) return fallback('not-dense:' + tile.items.length);
      return tile;
    } catch (err) {
      return fallback('rejected:' + (err instanceof Error ? err.message : String(err)));
    }
  })();
  architectureCache.set(key, promise);
  while (architectureCache.size > ARCHITECTURE_CACHE_LIMIT) {
    const oldest = architectureCache.keys().next().value as string | undefined;
    if (oldest === undefined || oldest === key) break;
    architectureCache.delete(oldest);
  }
  return promise;
}
