# ENRICHMENT_SCHEMA_V2 — building enrichment schema and per-tile export layout

**Owner:** D18 (`d18-schema-overture`) · **Phase:** 0A (data first; graphics frozen) · **Date:** 2026-12-22 · **Status:** DESIGN ONLY — no exporter has been built by D18, no new data version is active.

Machine-readable companion: [`data/enrichment/schema_v2.json`](../../data/enrichment/schema_v2.json) (JSON Schema 2020-12; `$defs.ProfileDocument`, `$defs.TileDocument`, `$defs.ManifestDocument`). Overture evidence: [`OVERTURE_V2_COMPARISON.md`](OVERTURE_V2_COMPARISON.md). This document defines the contract for the v2 data layer; it makes no claim that the layer is already populated. No v1 tile, no renderer file and no manifest was modified.

## 1. Scope and non-negotiables

The v2 enrichment layer attaches factual, sourced attributes to existing v1 building footprints without rewriting the footprint geometry. It implements MASTER_GOAL_V2 §6C:

- **Stable ids, geometry separated from attributes.** Geometry stays in `public/world/tiles/*.json` (v1); enrichment refers to it by id and alignment fingerprint.
- **Per-field provenance.** Every non-null primary field carries source id, source record id, source snapshot date, method, evidence class and confidence; competing evidence is kept in `alt`.
- **Evidence is typed and never conflated.** `measured`, `source-reported`, `derived` are allowed on factual fields. `inferred` exists only inside `proposals`. `fictional` is reserved for decorative generator choices and is never exported as a building fact.
- **Unknown stays null until fallback.** A null factual value is not a licence to write a procedural guess into it. The generator uses the untouched v1 fallback (`h`, `s`) or a deterministic default at render time.
- **Stronger evidence is never overwritten** by a weaker value; conflicts are recorded, not averaged.
- **Per-tile, indexed, lazy.** The browser never loads a citywide database. The per-tile payload is index-aligned with the v1 tile it extends and is fetched on demand, like the v1 tile.
- **Versioned and staged.** New outputs live under a staged `/v2` path until an independent D20 gate passes; the active data version is switched only then. Rollback is removal of the optional enrichment read.

Out of scope: footprint geometry edits, deduplication/merging (D03/D17 audit), the actual exporter implementation, the series catalogue (D10), architectural feature rules (D15), address normalizer (D05), licence register (D19). This document references those owners and does not override them.

## 2. Versioning and document kinds

| Layer | Value | Where |
|---|---|---|
| Schema version | `2.0.0` (`schemaVersion` in manifest; `$id` urn ends `:v2.0.0`) | schema file, manifest |
| Document major tag | `v: 2` | every document; loader gates on this |
| Document `schema` const | `bm-enrichment.profile/2.0`, `bm-enrichment.tile/2.0`, `bm-enrichment.manifest/2.0` | every document |
| Data version | `YYYY-MM-DD.N`, e.g. `2026-12-22.1` | manifest, every tile document |
| Base reference | `base.sha256` = SHA-256 of the exact v1 tile bytes; `worldManifestSha256` in the manifest | tile document, manifest |

Three document kinds share one schema file; the `schema` const makes them mutually exclusive (`oneOf`):

1. **ProfileDocument** — one full offline row per building id, with primary `tile` (`tx`, `tz`, `i`). Planned store: `data/enrichment/profile_v2.jsonl` (JSON Lines, one document per line). Not shipped to the browser.
2. **TileDocument** — the compact on-demand export for one 1024 m tile. Its `items` array is dense and index-aligned with the v1 tile buildings array. Planned store: `data/enrichment/export/v2/tiles/<tx>_<tz>.json`.
3. **ManifestDocument** — index of the complete export: versions, source snapshots, base hash, tile digest table, measured counts. Planned store: `data/enrichment/export/v2/manifest.json`.

**Versioning rules.** A breaking change (removing/renaming fields, changing units or evidence semantics, changing the alignment contract) bumps the major (`2.x` → `3.0.0`, `v: 3`). Additive optional fields and new enum values bump minor. Editorial changes bump patch and do not change the data. A new data build always gets a new `dataVersion`; the schema version changes only when the schema changes. The loader accepts its own major and ignores unknown fields (forward compatibility). `dataVersion` is opaque to the loader; `base.sha256` is the integrity binding to v1.

## 3. Identity and alignment

### 3.1 Stable building id (`bid`)

`bid` is the existing v1 deterministic seed key for OSM-derived buildings, promoted to the public stable id. It is never derived from geometry, tile position or array order.

| Case | `bid` | Example |
|---|---|---|
| Closed OSM way with `building` tag | `bld:w:<osm_id>:0` | `bld:w:76633316:0` |
| OSM multipolygon relation, one outer ring | `bld:r:<osm_id>:0` | `bld:r:4036824:0` |
| OSM relation, several outer rings | `bld:r:<osm_id>:<outerIndex>` | `bld:r:4036824:1` |
| Overture-only building (reserved, not used now) | `ovt:<GERS UUID>` | — |
| Another approved source (reserved) | `ext:<source>:<sourceId>` | — |

`outerIndex` is the zero-based index in osmium `outer_rings()` order for a fixed PBF. For a way it is always `0`. The id matches the `seed_key = bld:{w|r}:{aid}:{idx}` already used by `tools/geo/build_world.py` height fallbacks, so re-deriving a fallback needs no join. One OSM relation with three outer rings is three `bid`s — this mirrors v1, which emits one building record per outer ring. Multi-ring relations are flagged (`flags: ["osm_relation","multi_outer"]`, `flags: ["holes"]` when holes exist). A building can appear in more than one tile when clipped; both entries keep the same `bid` and identical facts; consumers join by `bid`.

`bid` is intentionally not a UUID and not a hash. Overture GERS ids are not OSM ids; no Overture feature was used to mint a `bid` here (see comparison: no Overture-only feature was adopted).

### 3.2 Geometry fingerprint (`gh`) — alignment only

v1 tiles carry no ids: a tile building is `{p, h, s, n?}`. The enrichment export is aligned by **array index** and verified by a fingerprint. For v1 building record `b`, with outer ring points `p = [[x,y], ...]` in decimetre tile-local units:

- serialise each point as `x.y,z.y` with one decimal, comma-separated, one point per line, LF joined, UTF-8;
- `gh = first 12 lowercase hex characters of SHA-256` of that text;
- `gh` is 12 hex chars and is **not** identity: rebuilt or re-simplified geometry changes it. A mismatch means index drift → reject the tile export, never guess.

Worked reference: `public/world/tiles/-2_2.json` → `buildings[143]` (Особняк Абрикосовых, 19 points) → `gh = fdc0d93c7649`. `gh` is computed by the exporter/validator from the base tile; it is not copied from the source PBF ring. The export does not depend on holes because v1 records store only the outer ring `p`.

### 3.3 Tile binding

- `tile` in a ProfileDocument is the **centroid tile** (`tx`, `tz`) and the index `i` in its v1 `buildings` array; a clipped copy in another tile is linked by the same `bid`.
- In a TileDocument, `items[k]` is the profile body of `base.buildings[k]`. `items.length === base.buildings`.
- `base.sha256` is the SHA-256 of the raw v1 tile file bytes. If v1 is rebuilt, the old export must be regenerated rather than reused.
- One `bid` may map to several tile items (clipped footprint). They must repeat identical facts and provenance; the loader may dedupe by `bid` in memory.

## 4. Profile fields

Full machine definitions are in `$defs.ProfileBody`, `Address`, `FieldProvenance`, `Proposals` in `schema_v2.json`. Types below are the JSON types; `| null` means the field is absent knowledge, not zero.

| Field | Type | Meaning and rule |
|---|---|---|
| `addr` | Address \| null | Normalized Moscow address. Components `street`, `house`, `corpus`, `stroenie`, `litera`, `vladenie`, `city`; canonical `norm` and `key` come from the D05 normalizer; `raw` keeps the verbatim OSM `addr:*` inputs; `quality` is `complete`, `partial`, `unparsed` or `missing`; `note` / `normVersion` optional. |
| `year` | integer \| null | Earliest certain construction year. Decade/range start, never a midpoint guess. Range in `yearRange`, verbatim text in `yearText`. |
| `series` | string \| null | Exact normalized series designator from the D11 alias map (e.g. `II-18-01`, `П44Т-1`). Subseries are never collapsed. |
| `family` | string \| null | Series family from D11 (e.g. `II-18`). This is a series family, not a period label. |
| `seriesRaw` | string \| null | Verbatim `design:ref` / series evidence; may hold several variants separated by `;`. |
| `archetype` | enum \| null | Derived period/typology for generation: `pre_revolutionary`, `stalinist`, `khrushchyovka`, `brezhnevka`, `late_soviet`, `modern_residential`, `commercial`, `industrial`, `religious`, `civic`, `other`. Null if not supported. |
| `floors` | number \| null | Above-ground storeys as reported. Fractional OSM values (0.5, 4.5) are preserved, **not rounded**; `floorsRaw` keeps the tag text. |
| `height` | number \| null | Height in metres as reported/measured. Positive. Never a renderer fallback. `heightRaw` keeps the tag text. |
| `minHeight`, `roofHeight`, `roofLevels` | number \| null | Metres / storeys; same null policy. |
| `material` | string \| null | Normalized facade/wall material code (broad taxonomy: `brick`, `plaster`, `concrete`, `panel`, `wood`, `metal`, `stone`, `glass`, ...). |
| `colour` | string[] \| null | One or more normalized facade colour tokens (lower-case names or `#rrggbb`). Multi-valued tags stay a list. |
| `roofShape`, `roofMaterial` | string \| null | Normalized roof attributes. |
| `roofColour` | string[] \| null | As `colour`. |
| `name` | string \| null | Building name as in the source (Cyrillic preserved). |
| `use` | string \| null | OSM `building=*` value lower-cased (e.g. `office`, `apartments`, `yes`). Source classification, distinct from the derived `archetype`. |
| `flags` | string[] | QA flags (`building_part`, `multi_outer`, `holes`, `osm_relation`, `addr_note`, `reviewed`, ...). Auxiliary, no provenance. |
| `prov` | object | Map primary field name → FieldProvenance. Exactly the non-null primary fields. |
| `proposals` | Proposals \| null | Explicitly inferred generator hints: `balconies`, `entrances`, `generator`, optional `archetype` proposal. Never factual; never in `prov`. |

**Auxiliary fields** (`yearText`, `yearRange`, `seriesRaw`, `floorsRaw`, `heightRaw`) inherit the provenance of their primary field and must not have their own `prov` entry. **Geometry** (`p`, local coordinates) is not duplicated here: v1 is its owner. **Derived or inferred**: `archetype` is `derived` and carries provenance; balconies, entrances and generator keys are `inferred` and live only under `proposals.evidence = "inferred"`.

### 4.1 `archetype` is derived, never a source claim

`archetype` may be set only from explicit evidence: a resolved series, `building:architecture`, `start_date`, `historic`, or an explicit use. Proximity to a historic district is not evidence. Rules live in the series catalogue (D10) and architecture feature synthesis (D15); the provenance method code and `basis` must cite the inputs. When inputs disagree, keep the stronger evidence and put the loser in `alt`.

### 4.2 Balconies and entrances are proposals

`proposals.balconies.type` ∈ `balcony | loggia | mixed | none | unknown`; `proposals.entrances.count` may be an integer or null. Each proposal carries `confidence` (0..1), a stable `rule` id and a `basis` text. They are series-level typical traits, **not address-specific facts**. They are never copied into `prov` and a null proposal means no supported rule, not "no balconies". The generator may use them for rendering detail only after a series is known; the default without evidence is a deterministic, low-detail fallback labelled inferred.

## 5. Provenance model

`prov[field]` is a `FieldProvenance` object (all of `s`, `id`, `d`, `m`, `e`, `c` required):

| Key | Type | Meaning |
|---|---|---|
| `s` | SourceId | Source registry key (D19), e.g. `osm`, `overture`, `mos_open`, `series_catalogue`, `manual_review`. |
| `id` | string | Source record id, e.g. `way/76633316`, `way/76633316#0`, a GERS UUID, or a composite source key. |
| `d` | `YYYY-MM-DD` | Snapshot date of the source, not the export date (e.g. PBF header `2026-12-19`). |
| `m` | method code | Stable extraction/derivation id: e.g. `osm.tag:height`, `osm.start_date.decade_start`, `derive.archetype.start_date+architecture`, `d05.addr.normalize`, `d11.series.resolve`. |
| `e` | enum | `measured`, `source-reported` or `derived` only. |
| `c` | enum | `high`, `medium` or `low` (confidence grade; rubric below). |
| `raw` | JSON (optional) | Original value before normalization. |
| `basis` | string (optional) | Short reason for the grade / derivation. |
| `alt` | array (optional) | Competing evidence: `{s,id,d?,v,m,e,c?,basis?}`. Also the record of an unresolved conflict. |

**Evidence classes.** `measured`: an instrument/survey measurement attributable to the record (e.g. a vetted measured height). `source-reported`: a value asserted by the source tag/dataset as entered (almost all OSM tags here; OSM height is a reported value, not our measurement). `derived`: deterministic computation from source values (e.g. decade start, archetype from start_date + architecture, series resolution). `inferred`: rule/statistical/procedural proposal — allowed only in `proposals`. `fictional`: decorative invention — never stored as a building fact. The `$defs.EvidenceClass` enum names all five so register and QA can speak the same vocabulary; `FieldProvenance.e` and `prov` accept only the first three.

**Confidence rubric.** `high`: direct tag/value with a known unit and unambiguous syntax (`building:levels=1`, `roof:shape=hipped`). `medium`: requires parsing or inference with stated assumptions (`1820s` → 1820..1829; address parser; alias fold; `year` from a range) or is qualified by a source note. `low`: weak/indirect evidence, or any evidence needing a second source to confirm. Grades are not statistical probabilities; `proposals.confidence` (0..1) is a generator heuristic, separate from provenance grade.

**Rules.** (1) Every non-null primary field has exactly one `prov` entry; every `prov` key has a non-null field. (2) `prov[*].s` is the union behind `src` (sorted unique). (3) Never overwrite stronger evidence with weaker: on conflict prefer `measured` > `source-reported` > `derived`; put the losing value in `alt`; never average. (4) If no evidence wins, leave the field null and keep the candidates only in `alt` (or omit the field). (5) `raw` is verbatim, never silently repaired. (6) A `d` is the source snapshot date; export time lives in the manifest.

## 6. Normalization rules (conservative)

- **Units.** `height`, `minHeight`, `roofHeight` are metres; numeric only, > 0 for height. `floors`, `roofLevels` are storey counts, numbers 0..300. Do not conflate feet or storeys with metres.
- **`start_date` → `year`.** Keep `yearText` verbatim. Parse an explicit year, a decade (`1820s` → 1820, range 1820–1829), a range (`1829..1831` → 1829, range 1829–1831), or an ordinal description where a deterministic parser exists. `year` is the earliest certain year, not the mean. Unparseable text stays `year: null`, `yearText` kept. Never derive `year` from style alone.
- **series/family.** Use D11 `tools/geo/enrich/series.py` and `data/enrichment/series_alias_map.json` exactly: NFKC, dash/quote folding, lookalike identity keys, ambiguous/multi-family → unresolved. Keep `seriesRaw`. Do not collapse `П44Т` into `П44`, or `И-209А` into `И-209`. `family` is D11 `family` when a single family resolves, else null.
- **Address.** Use the D05 normalizer (`tools/geo/enrich/address_norm.py`). Preserve `addr:street`, `addr:housenumber` and suffixes (корпус / строение / литера / владение) as separate components; never conflate them; never join only by proximity. `quality` is `complete` when the normalizer parsed the available parts unambiguously, `partial` when only some parts parsed, `unparsed` when raw text exists but no canonical form, `missing` when no address tags. Unparsed values are null, raw stays. A source `note` about a different plaque (e.g. 51/10 vs 51 с1) must be kept (`addr.note`) and flagged (`addr_note`) — not silently resolved.
- **Materials / colours.** Normalize known values to a small controlled vocabulary; keep multi-values as a list (`yellow;pink` → `["yellow","pink"]`); `#rrggbb` is lower-cased. Do not convert names to hex (Overture does: `yellow` → `#FFFF00`, losing the OSM label; see comparison). Unmapped raw values may be kept as a lower-case token and flagged; they are never invented.
- **Roof.** `roofShape`, `roofMaterial`, `roofColour` are normalized separately. `roof:height`, `roof:levels` use the same numeric rules as height/floors. Do not promote `roof:material` into wall `material`.
- **`use`.** lower-case `building=*` value; do not map it to `archetype` silently. `building:use` (if present, rare in the study area) is a separate source hint; a conflict is recorded in `alt`.
- **No source-specific shortcut.** Overture values equal to OSM are not independent evidence. The comparison found no Overture-only values where OSM is missing (see OVERTURE_V2_COMPARISON.md). If Overture is ever used, `prov` must say `overture` and cite its GERS id and release.

## 7. Per-tile export layout

Planned paths (nothing in this section is created by D18):

```text
data/enrichment/
  schema_v2.json                      this contract (delivered)
  export/v2/                           STAGED output; never loaded by the app before gate PASS
    manifest.json
    tiles/<tx>_<tz>.json               one per v1 tile that has buildings; optional otherwise
  profile_v2.jsonl                     optional full offline master (one ProfileDocument per line)
public/world/enrich/v2/               published copy AFTER D20 PASS and lead approval (planned)
  manifest.json
  tiles/<tx>_<tz>.json
```

`public/world/tiles/*.json`, `public/world/manifest.json` and the v1 loader stay exactly as they are. The v2 loader is additive and opt-in; it reads `public/world/enrich/v2/manifest.json` only after activation. Publishing means copying the verified staged files, not rewriting v1.

### 7.1 Manifest (index, not data)

```json
{
  "schema": "bm-enrichment.manifest/2.0",
  "v": 2,
  "schemaVersion": "2.0.0",
  "dataVersion": "2026-12-22.1",
  "generatedAt": "2026-12-22T14:20:00Z",
  "pipeline": "tools/geo/enrich/export_v2.py (planned)",
  "base": { "worldManifestSha256": "sha256:<64 hex>", "tileSize": 1024, "tileCount": 1404 },
  "sources": {
    "osm": { "snapshot": "2026-12-19", "sha256": "sha256:518ee6f002a93324cbbc4e457eae3a77f2bd9b0904de2c647cfa0a81d1d293c9" }
  },
  "tiles": {
    "-2_2": { "sha256": "sha256:<64 hex>", "bytes": 0, "buildings": 336, "enriched": 0 }
  },
  "counts": { "profiles": 0, "enriched": 0, "withHeight": 0, "withSeries": 0 }
}
```

All values in `counts` and `tiles` are produced by the exporter from the real export; none may be hand-filled. `bytes`/`enriched` above are placeholders to show shape only. `sources` keys are SourceIds from the D19 register; `snapshot` and `sha256` are real evidence when the export runs.

### 7.2 Tile document (dense, index-aligned, compact)

```json
{
  "schema": "bm-enrichment.tile/2.0",
  "v": 2,
  "tx": -2,
  "tz": 2,
  "dataVersion": "2026-12-22.1",
  "base": { "v": 1, "sha256": "sha256:<sha256 of public/world/tiles/-2_2.json>", "buildings": 336 },
  "items": [
    { "bid": "bld:w:76633316:0", "gh": "fdc0d93c7649", "src": ["osm"], "addr": { }, "year": 1820, "prov": { } },
    { "bid": "bld:w:45404837:0", "gh": "<12 hex>", "src": ["osm"] }
  ]
}
```

- `items.length` MUST equal `base.buildings`. `items[k]` is the profile body for `base.buildings[k]`; there is no runtime geometry join. A minimal item is `{bid, gh, src}` (no factual fields, no prov) and means "use the v1 fallback unchanged".
- `items` is dense: every v1 building has one entry, so the loader can `tile.buildings[k]` + `enrich.items[k]` in one loop. An `enriched` count in the manifest counts items with at least one non-null factual field.
- The tile document is a TileDocument (`$defs.TileItem` = ProfileBody + `bid`, `gh`, `src`). It does not repeat the `schema`/`v` envelope on each item.
- Recommended JSON is UTF-8, compact separators, no whitespace; numbers keep one decimal max for coordinates only (not stored here). Expected size is linear in non-null fields; the exporter must measure and report bytes per tile and total before activation. Do not add per-building geometry, full source tags, or reference text to the tile payload.
- Optional future layers (traffic lights, stops, etc.) must be separate files/nodes; they are not part of this building document.

### 7.3 Loader contract (proposed; no loader exists yet)

1. If activation config is off: behave exactly as v1. Nothing in v1 changes.
2. Fetch `enrich/v2/manifest.json`. Require `v === 2`, `schema === "bm-enrichment.manifest/2.0"`, a supported `schemaVersion` major and a `dataVersion` newer than the active one only if the lead switched it. On any failure: log once and continue v1-only.
3. When loading tile `(tx,tz)`: fetch v1 `world/tiles/<tx>_<tz>.json` as today; then fetch `enrich/v2/tiles/<tx>_<tz>.json` only if `manifest.tiles[key]` exists. Verify the v1 tile hash equals `base.sha256` (compare with the stored/digest value; in the browser use SubtleCrypto), then `items.length === base.buildings`, and spot-check `gh` for every item (cheap SHA-256 over `p` text). On mismatch: discard the enrichment tile and render v1 only; report a QA warning. Do not guess or reorder.
4. For each building index `k`: `const e = items[k]`; if `e` has no factual fields → keep v1 `h`,`s`. Otherwise supply the generator with factual fields (null = unknown) and `proposals`; the resolved height is `e.height ?? v1.h`, the style is derived from `e.archetype`/`e.series`/`e.use` when present else v1 `s`. The fallback is computed at read time and is never written back into `e`.
5. Keep an in-memory map `bid -> profile` for the loaded tiles only; evict with the tile. Do not fetch all tiles, do not preload the whole manifest table of tile documents, do not ship `profile_v2.jsonl` to the browser.
6. Unknown fields ignored; unknown `schema` major → ignore enrichment, keep v1; a missing tile document is not an error (just no enrichment for that tile).
7. Rollback: disable the enrichment flag / remove `public/world/enrich/v2`; v1 remains byte-identical. The old data version is recovered by pointing the loader at the previous manifest.

## 8. Worked example — real building, illustrative normalization

The record below is built from the actual OSM tags of `way 76633316` (Особняк Абрикосовых, ул. Остоженка, 51 с1) in the study area of the Overture comparison. It maps to v1 tile `-2_2`, `buildings[143]`, where v1 carries `h: 4.2` (an inferred fallback from `building:levels=1`), `s: 0`, `n: "Особняк Абрикосовых"`, `gh: fdc0d93c7649`. The factual `height` is null: the v1 fallback is **not** promoted to a fact. The `addr.norm`/`key` and `method` codes and the `proposals` values are illustrative of shape and pending owners (D05 normalizer, D10/D15 rules); they are not an independent survey. The raw OSM note says the plaque reads 51/10, so the address is flagged `addr_note`.

```json
{
  "schema": "bm-enrichment.profile/2.0", "v": 2,
  "bid": "bld:w:76633316:0", "gh": "fdc0d93c7649", "src": ["osm"],
  "tile": { "tx": -2, "tz": 2, "i": 143 },
  "addr": {
    "norm": "г. Москва, ул. Остоженка, д. 51, стр. 1", "key": "москва|остоженка|51|с1",
    "quality": "complete", "city": "Москва", "street": "улица Остоженка",
    "house": "51", "corpus": null, "stroenie": "1", "litera": null, "vladenie": null,
    "raw": { "addr:street": "улица Остоженка", "addr:housenumber": "51 с1" },
    "note": "OSM note: на здании табличка 51/10, ничего про строение", "normVersion": "d05-pending"
  },
  "year": 1820, "yearRange": [1820, 1829], "yearText": "1820s",
  "series": null, "family": null, "seriesRaw": null, "archetype": "pre_revolutionary",
  "floors": 1, "floorsRaw": "1",
  "height": null, "heightRaw": null, "minHeight": null, "roofHeight": null, "roofLevels": null,
  "material": "plaster", "colour": ["yellow"],
  "roofShape": "hipped", "roofMaterial": "metal", "roofColour": ["lightgrey"],
  "name": "Особняк Абрикосовых", "use": "office", "flags": ["addr_note"],
  "prov": {
    "addr": { "s": "osm", "id": "way/76633316", "d": "2026-12-19", "m": "d05.addr.normalize", "e": "source-reported", "c": "medium", "raw": { "addr:street": "улица Остоженка", "addr:housenumber": "51 с1" }, "basis": "street+house+строение parsed; OSM note says the plaque reads 51/10, so confidence stays medium.", "alt": [] },
    "year": { "s": "osm", "id": "way/76633316", "d": "2026-12-19", "m": "osm.start_date.decade_start", "e": "source-reported", "c": "medium", "raw": "1820s", "basis": "Decade text; year stores the earliest certain year and yearRange records the decade." },
    "archetype": { "s": "osm", "id": "way/76633316", "d": "2026-12-19", "m": "derive.archetype.start_date+architecture", "e": "derived", "c": "medium", "raw": "start_date=1820s; building:architecture=neoclassicism; historic=manor", "basis": "start_date before 1917 plus neoclassicism and historic=manor; derived class, not a source field." },
    "floors": { "s": "osm", "id": "way/76633316", "d": "2026-12-19", "m": "osm.tag:building:levels", "e": "source-reported", "c": "high", "raw": "1" },
    "material": { "s": "osm", "id": "way/76633316", "d": "2026-12-19", "m": "osm.tag:building:material", "e": "source-reported", "c": "high", "raw": "plaster" },
    "colour": { "s": "osm", "id": "way/76633316", "d": "2026-12-19", "m": "osm.tag:building:colour", "e": "source-reported", "c": "high", "raw": "yellow" },
    "roofShape": { "s": "osm", "id": "way/76633316", "d": "2026-12-19", "m": "osm.tag:roof:shape", "e": "source-reported", "c": "high", "raw": "hipped" },
    "roofMaterial": { "s": "osm", "id": "way/76633316", "d": "2026-12-19", "m": "osm.tag:roof:material", "e": "source-reported", "c": "high", "raw": "metal" },
    "roofColour": { "s": "osm", "id": "way/76633316", "d": "2026-12-19", "m": "osm.tag:roof:colour", "e": "source-reported", "c": "high", "raw": "lightgrey" },
    "name": { "s": "osm", "id": "way/76633316", "d": "2026-12-19", "m": "osm.tag:name", "e": "source-reported", "c": "high", "raw": "Особняк Абрикосовых" },
    "use": { "s": "osm", "id": "way/76633316", "d": "2026-12-19", "m": "osm.tag:building", "e": "source-reported", "c": "high", "raw": "office" }
  },
  "proposals": {
    "evidence": "inferred",
    "balconies": { "type": "none", "confidence": 0.35, "rule": "arch.historic.manor.no_balcony", "basis": "Illustrative only: 1-storey 1820s manor; no balcony survey." },
    "entrances": { "count": null, "confidence": 0.1, "rule": "arch.unknown", "basis": "No entrance evidence in source; remains null." },
    "generator": { "key": "pre_revolutionary_mansion", "variant": null, "confidence": 0.4, "rule": "arch.historic.manor", "basis": "neoclassicism + historic=manor + 1820s; proposal, not fact." }
  }
}
```

The corresponding **TileItem** is the same object without `schema`, `v`, `tile` (it keeps `bid`, `gh`, `src`). `yearRange` and `yearText` inherit `prov.year`; raw strings inherit their primary provenance. The example validates against `schema_v2.json` (JSON Schema 2020-12, checked 2026-12-22).

## 9. Validation invariants and D20 checklist

The exporter and the independent gate (D20) must enforce:

- **I1** `schema_v2.json` is valid JSON Schema 2020-12; the example and every emitted document validate against it.
- **I2** For each tile: `base.sha256 === sha256(public/world/tiles/<tx>_<tz>.json bytes)`, `items.length === base.buildings`, and every `items[k].gh` matches the recomputed `gh` of `base.buildings[k].p`; mismatch → fail the build, never reorder.
- **I3** `bid` is unique per building object; all tile entries with the same `bid` carry identical factual fields and `prov`; `bid` matches `bld:(w|r):<id>:<ring>`; every `bid` is traceable to an OSM area object in the PBF.
- **I4** For every item: `prov` key set equals the set of non-null primary fields exactly; every `prov[*].e` ∈ {measured, source-reported, derived}; every `prov[*].s` is in `src`; every source id exists in the D19 register.
- **I5** No inferred/fictional value in a factual field or `prov`; `proposals.evidence` is exactly `inferred` and has no matching `prov` entry.
- **I6** Every `prov[*].d` is a real source snapshot date (OSM PBF header `2026-12-19T00:00:00Z`; Overture release date if ever used), and `manifest.sources` records the hashes/releases.
- **I7** Conflicts recorded in `alt`; no averaging; no OSM tag silently overwritten by a procedural/default value; nulls stay null and old v1 fallback is unchanged.
- **I8** Version placement: manifest `schemaVersion` and `dataVersion`; every tile `dataVersion` equals the manifest; base hash is the real one.
- **I9** Loader: old tiles load and build with the flag off; with enrichment on and correct hashes the same numbers as v1 where no factual field exists; missing/corrupt tile falls back to v1; unknown major is ignored; rollback byte-identical.
- **I10** Size report: actual bytes per tile and total, plus load time; these are measured after the exporter exists, not predicted here.
- **I11** Counts in docs/manifest: only measured values, reproducible from the named script and inputs; no estimate presented as a count.
- **I12** Spot-check at least the worked example above plus a stratified sample (multi-ring relations, holes, fractional levels, ambiguous series, address with корпус/строение, `building=yes`) before signing the gate.

## 10. Ownership, open items and non-claims

- **D05** owns `address_norm.py`; `addr.norm/key/components/quality/normVersion` must be filled with its real output. The strings in section 8 are illustrative and marked `d05-pending`.
- **D11** owns `series.py` / `series_alias_map.json`; `series`, `family`, `seriesRaw` use those outputs. D10/D15 own the series catalogue and feature rules behind `proposals` and `archetype`.
- **D19** owns the source register; SourceIds must resolve there. D18 does not assert licence verdicts.
- **D03/D17** own extraction, dedupe and validation; this schema consumes their stable ids and does not claim a match-rate audit.
- **Not done by D18:** no exporter, no `export/v2/` files, no `profile_v2.jsonl`, no loader code, no `public/world/enrich/v2/`, no v1 tile or manifest edits. The planned paths and counts in this document describe a contract, not current files.
- **Not claimed:** Overture integration. The comparison found no incremental OSM-vs-Overture attribute gain in its study area; no Overture building or attribute is in this schema hierarchy.
- **Open questions for the gate:** exact final field vocabulary for material/roof after D15; whether `archetype` should move to a separate generated layer (currently derived with provenance); whether `colour` tokens need a D15 palette mapping; loader budget once real payload sizes are measured.
