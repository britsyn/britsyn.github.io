# DATA ENRICHMENT — BIKE MOSCOW 2.0 Phase 0A

Status: **PASS** — independent D20 gate verdict, 2026-12-22. This file is the producer-side record; the independent verdict is in `docs/data/DATA_GATE.md` / `data/enrichment/d20_gate.json`.

## What was built

A versioned, index-aligned **building enrichment sidecar** derived from the current OSM extract. Baseline `public/world` is byte-identical and untouched (D20 check B-01); every one of the 198,951 baseline building records is retained and has one stable building id, one geometry hash and per-field provenance where enriched.

| Artifact | Path |
|---|---|
| Manifest (`bm-enrichment.manifest/2.0`) | `data/enrichment/export/v2/manifest.json` |
| Tile docs (`bm-enrichment.tile/2.0`), 1,404 files, index-aligned `items[]` | `data/enrichment/export/v2/tiles/<tx>_<tz>.json` |
| Summary (before/after, per-field, bands, sources, size) | `data/enrichment/enrichment_summary.json` |
| Schema (D18) | `data/enrichment/schema_v2.json`, `docs/data/ENRICHMENT_SCHEMA_V2.md` |
| Versioned loader | `src/world/enrichment.ts` + `tests/enrichment.test.ts` |
| Exporter | `tools/geo/enrich/build_export_v2.py` |
| Source / licence register (D19) | `data/enrichment/source_register.json`, `docs/data/SOURCE_REGISTER_V2.md` |
| Series catalogue / aliases (D10/D11) | `data/enrichment/series_catalogue.json`, `series_alias_map.json` |
| Address normalizer (D05) | `tools/geo/enrich/address_norm.py`, 37 unit tests |

## Reproducible build

Inputs: `data/raw/Moscow.osm.pbf` sha256 `518ee6f0…d293c9` (85,994,364 B, OSM snapshot 2026-12-19) and `data/raw/N55E037.hgt.gz` sha256 `63c60939…88aba` (4,975,519 B). Baseline: `public/world/tiles` 1,404 files, 198,951 buildings, sha256 of `public/world/manifest.json` `471470e6…50cad3`; declared release anchor `sha256:31e64f5e…67589` (manifest commit 11fc79a), current tree hash `sha256:a5fb48e1…1504c` after the search/routing patches (documented drift, baseline tiles untouched).

```bash
.venv/bin/python tools/geo/enrich/build_export_v2.py --out data/enrichment/export/v2
python3 tools/qa/data_gate_check.py --mode gate --rebuild-cmd '.venv/bin/python tools/geo/enrich/build_export_v2.py --out data/enrichment/export/v2' --rebuild-runs 2 --run-tests --run-build
```

The exporter scans all building areas (404,520 area callbacks), derives each candidate footprint exactly like the v1 builder (simplify 0.5 m, clip to centroid tile, decimetre rounding, 11 rounding-recovery cases), hashes the rounded outer ring and joins it **exactly** to the baseline tile ring (`198,951/198,951 matched`, 0 missing, 0 leftover hashes, 0 unmatched). It then writes per-tile `items[]` in the same order as baseline `buildings[]`; `base.sha256` and `base.buildings` bind each tile document to its baseline. No geometry is duplicated. Deterministic output; D20 re-executes the rebuild twice and compares the canonical content hash.

`dataVersion = 2026-12-22.1`, manifest content hash `sha256:e8ddcde358357dad083470be7dc4d71494b2db2b3dd7bba426860b1a3b424250` (D20 canonical export hash over 1,404 tile docs + manifest excluded). Export size 302,803,819 B (+207,980,152 B over baseline tiles, 3.19×); this is the cost of per-field provenance. Fields are lazy-loaded per tile after the Phase 0A gate.

## What the exported profiles contain

Every item has `bid` (`bld:w:<osm id>:<outerIndex>` or `bld:r:<osm id>:<outerIndex>`), `gh` (first 12 hex of SHA-256 over the baseline ring in `x.y,z.y` lines), `src`, `prov` and where evidence exists: `addr`, `year`/`yearRange`/`yearText`, `series`/`family`/`seriesRaw`, `archetype`, `floors`/`floorsRaw`, `height`/`heightRaw`, `minHeight`, `roofHeight`, `roofLevels`, `material`, `colour`, `roofShape`, `roofMaterial`, `roofColour`, `name`, `use`, plus `proposals` (inferred generator key). `prov[field]` has source (`openstreetmap`), source record id, OSM snapshot date, method code, evidence class (measured / source-reported / derived), confidence and optional raw value/basis. Missing facts are absent/null; no fallback values are written as facts.

### Measured coverage (from `enrichment_summary.json`, denominator 198,951)

| Field | Count | % |
|---|---:|---:|
| use (building tag) | 198,951 | 100.00 |
| archetype (derived style/series) | 198,951 | 100.00 |
| address (`addr`, quality != missing) | 125,167 | 62.91 |
| floors | 103,474 | 52.01 |
| height (explicit or levels-derived; no fallback) | 104,268 | 52.41 |
| year (first certain year from start_date) | 31,364 | 15.76 |
| series (exact D11 designator) | 19,293 | 9.70 |
| family (D11 family) | 19,753 | 9.93 |
| facade colour (tokens) | 27,895 | 14.02 |
| roof shape | 37,966 | 19.08 |
| roof colour (tokens) | 23,551 | 11.84 |
| roof material | 23,355 | 11.74 |
| material | 22,720 | 11.42 |
| name | 8,977 | 4.51 |
| roof levels / roof height / min height | 2,362 / 358 / 34 | 1.19 / 0.18 / 0.02 |

Before: all of the above were 0 in baseline tiles except the generic baseline height/style/name. After: 198,951/198,951 items contain at least one enriched field. Matching: 198,951 matched, 0 unmatched, 0 duplicate stable ids, 60 duplicate geometry-hash groups (identical footprints from distinct OSM sources; all retained with unique ids), 692 multi-series records left unresolved (never collapsed), 2,102 raw outer-ring candidates excluded by the baseline's documented rules (2,097 below 12 m², 5 `building=no`), 0 baseline buildings lost. Geography: centre 19,697; inner 29,448; outer 45,433; periphery 104,373; quadrants NE 38,785 / SE 50,469 / SW 55,067 / NW 54,630. Per-source: all factual fields are OSM-derived (948,439 provenance entries: 645,220 source-reported, 300,134 derived, 3,085 measured); the 69,017-row Moscow Open Data download is **not** integrated in profiles yet. Full blocks incl. band/quadrant and `per_source` counts are in the summary JSON.

### Evidence classes and honest limits

- **Measured** only where the explicit `height` tag is valid (3,085). Everything else is source-reported (OSM tags) or derived (levels→height, archetype, proposal generator).
- Series: D11 conservative alias map — `П44Т` ≠ `П44`, `И-209А` ≠ `И-209`, `I-511` ambiguous prefix preserved; `II-68-01/16Ю-2/78` not truncated; 692 multi-family records unresolved. D10 catalogue provides period/material/window/balcony evidence for 13 families; its traits are **not** written as facts into `prov`.
- Colour tokens are normalised from OSM names/hex; invalid spelling is not guessed. Roof height/levels/min-height are sparse tags.
- Housing registries (ГИС ЖКХ / Дом.МинЖКХ) were evaluated and rejected for bulk ingestion (D04), Overture has no incremental attributes (D18), Moscow Open Data remains a separate staged layer (D08/D09), not building facts. See `docs/data/SOURCE_REGISTER_V2.md`.
- No geometry changed; no holes/tunnels/building:part records were added. Address normalisation deliberately leaves 0.34% nonstandard unresolved (D05).
- `prov` is verbose by design; smaller runtime projection may be generated after the gate without changing this audited export.
- D20 round-1 fixes applied — seriesRaw retained for all 22,232 design:ref records, unresolved flags restored (2,460 multi_series incl. same-family variants, 19 series_unresolved, 285 series_confusable_prefix); `yearText` retained for unparseable `start_date` (102 records); address quality no longer `complete` for lossy/missing_group records and normalised extras are kept (`влN`, `соор.`, `фл.`), `vladenie` filled for ownership; `series_confusable_prefix` flagged for I-511/I-410 mapping (D11 documented confusable mapping accepted for family; raw retained in seriesRaw); archetype is a low-confidence derived hint, not survey evidence.
