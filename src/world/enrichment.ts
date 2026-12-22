// Versioned, index-aligned enrichment loader for BIKE MOSCOW 2.0 Phase 0A.
// Sidecar contract: bm-enrichment.manifest/2.0 + bm-enrichment.tile/2.0.
// Baseline public/world tiles stay untouched; items[i] describes buildings[i].

export const ENRICHMENT_SCHEMA_MANIFEST = 'bm-enrichment.manifest/2.0';
export const ENRICHMENT_SCHEMA_TILE = 'bm-enrichment.tile/2.0';
export const ENRICHMENT_DATA_VERSION = '2026-12-22.1';

export interface EnrichmentProvenance { s: string; id: string; d: string; m: string; e: 'measured' | 'source-reported' | 'derived'; c: 'high' | 'medium' | 'low'; raw?: unknown; basis?: string }
export interface EnrichmentAddress { quality: 'complete' | 'partial' | 'unparsed' | 'missing'; norm?: string | null; key?: string | null; city?: string | null; street?: string | null; house?: string | null; corpus?: string | null; stroenie?: string | null; litera?: string | null; vladenie?: string | null; raw?: Record<string, string | null>; normVersion?: string | null }
export interface EnrichmentProposal { confidence: number; rule: string; basis?: string; key?: string; variant?: string | null; type?: string; count?: number | null; sections?: number | null }
export interface EnrichmentItem {
  bid: string; gh: string; src: string[]; prov: Record<string, EnrichmentProvenance>;
  addr?: EnrichmentAddress | null; year?: number | null; yearRange?: number[] | null; yearText?: string | null;
  series?: string | null; family?: string | null; seriesRaw?: string | null; archetype?: string | null;
  floors?: number | null; floorsRaw?: string | null; height?: number | null; heightRaw?: string | null;
  minHeight?: number | null; roofHeight?: number | null; roofLevels?: number | null;
  material?: string | null; colour?: string[] | null; roofShape?: string | null; roofMaterial?: string | null; roofColour?: string[] | null;
  name?: string | null; use?: string | null; flags?: string[]; proposals?: { evidence: 'inferred'; generator?: EnrichmentProposal } | null;
}
export interface EnrichmentTileDocument { schema: typeof ENRICHMENT_SCHEMA_TILE; v: 2; tx: number; tz: number; dataVersion: string; base: { v: 1; sha256: string; buildings: number }; items: EnrichmentItem[] }
export interface EnrichmentManifestTile { tx: number; tz: number; path?: string; sha256: string; bytes: number; buildings?: number; enriched?: number }
export interface EnrichmentManifest { schema: typeof ENRICHMENT_SCHEMA_MANIFEST; v: 2; schemaVersion: string; dataVersion: string; generatedAt: string; tiles: Record<string, EnrichmentManifestTile>; counts?: Record<string, number>; hash?: { algorithm: string; value: string } | string; [key: string]: unknown }

export function decodeEnrichmentManifest(raw: unknown): EnrichmentManifest {
  const m = raw as EnrichmentManifest;
  if (!m || m.schema !== ENRICHMENT_SCHEMA_MANIFEST || m.v !== 2) throw new Error('not a bm-enrichment manifest v2');
  if (!m.dataVersion || !m.tiles || typeof m.tiles !== 'object') throw new Error('enrichment manifest missing dataVersion/tiles');
  return m;
}
export function decodeEnrichmentTile(raw: unknown, tileCount?: number): EnrichmentTileDocument {
  const d = raw as EnrichmentTileDocument;
  if (!d || d.schema !== ENRICHMENT_SCHEMA_TILE || d.v !== 2) throw new Error('not a bm-enrichment tile v2');
  if (!Array.isArray(d.items)) throw new Error('enrichment tile has no items[]');
  if (!d.base || d.base.v !== 1 || typeof d.base.buildings !== 'number') throw new Error('enrichment tile missing base');
  if (d.base.buildings !== d.items.length) throw new Error('items[] not index-aligned: ' + d.items.length + ' != ' + d.base.buildings);
  if (tileCount !== undefined && tileCount !== d.items.length) throw new Error('enrichment tile does not match baseline building count');
  return d;
}

export function enrichmentTilePath(manifest: EnrichmentManifest, tx: number, tz: number): string | null {
  const e = manifest.tiles[tx + '_' + tz]; if (!e) return null;
  return e.path || ('tiles/' + tx + '_' + tz + '.json');
}

let manifestPromise: Promise<EnrichmentManifest> | null = null;
export function loadEnrichmentManifest(baseUrl = '/world-v2'): Promise<EnrichmentManifest> {
  if (!manifestPromise) manifestPromise = fetch(baseUrl.replace(/\/$/, '') + '/manifest.json').then(r => { if (!r.ok) throw new Error('enrichment manifest HTTP ' + r.status); return r.json(); }).then(decodeEnrichmentManifest).catch(e => { manifestPromise = null; throw e; });
  return manifestPromise;
}
const tileCache = new Map<string, Promise<EnrichmentTileDocument | null>>();
export async function loadEnrichmentTile(tx: number, tz: number, baseUrl = '/world-v2'): Promise<EnrichmentTileDocument | null> {
  const key = tx + '_' + tz; const cached = tileCache.get(key); if (cached) return cached;
  const p = (async () => {
    const m = await loadEnrichmentManifest(baseUrl); const path = enrichmentTilePath(m, tx, tz); if (!path) return null;
    const r = await fetch(baseUrl.replace(/\/$/, '') + '/' + path); if (r.status === 404) return null; if (!r.ok) throw new Error('enrichment tile HTTP ' + r.status);
    const d = decodeEnrichmentTile(await r.json()); if (d.dataVersion !== m.dataVersion) throw new Error('enrichment dataVersion mismatch'); return d;
  })(); tileCache.set(key, p); p.catch(() => { tileCache.delete(key); }); return p;
}
export function clearEnrichmentCache(): void { tileCache.clear(); manifestPromise = null; }

/** D18 geomHash: sha256 of the tile-local ring points as one x.y,z.y pair per line (UTF-8), first 12 hex. */
export async function computeEnrichmentGeomHash(points: ReadonlyArray<ReadonlyArray<number>>): Promise<string> {
  const s = points.map(p => Number(p[0]).toFixed(1) + ',' + Number(p[1]).toFixed(1)).join('\n');
  const h = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(s));
  return Array.from(new Uint8Array(h)).slice(0, 6).map(b => b.toString(16).padStart(2, '0')).join('');
}

/** Validate alignment and provenance coverage of one decoded tile against the baseline buildings. */
export async function validateEnrichmentAlignment(doc: EnrichmentTileDocument, baseline: ReadonlyArray<{ p: number[][] }>, sampleLimit = 50): Promise<{ ok: boolean; errors: string[] }> {
  const errors: string[] = [];
  if (doc.base.buildings !== baseline.length || doc.items.length !== baseline.length) errors.push('length mismatch');
  const n = Math.min(doc.items.length, sampleLimit);
  for (let i = 0; i < n; i++) {
    const it = doc.items[i], b = baseline[i]; if (!it || !b) { errors.push('missing item ' + i); continue; }
    const gh = await computeEnrichmentGeomHash(b.p); if (it.gh !== gh) errors.push('gh mismatch at ' + i);
    if (!it.bid) errors.push('missing bid ' + i);
    const nonNull = ['addr', 'year', 'series', 'family', 'archetype', 'floors', 'height', 'minHeight', 'roofHeight', 'roofLevels', 'material', 'colour', 'roofShape', 'roofMaterial', 'roofColour', 'name', 'use'].filter(k => it[k as keyof EnrichmentItem] !== null && it[k as keyof EnrichmentItem] !== undefined);
    for (const f of nonNull) if (!it.prov || !it.prov[f]) errors.push('missing prov ' + f + ' at ' + i);
    for (const f of Object.keys(it.prov || {})) if (!nonNull.includes(f)) errors.push('prov for null field ' + f + ' at ' + i);
  }
  return { ok: errors.length === 0, errors: errors.slice(0, 20) };
}
