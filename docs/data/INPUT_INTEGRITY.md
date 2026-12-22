# Input integrity and provenance — raw inputs and manifest

**Task:** task-27 · **Agent:** data-raw-integrity · **Phase:** 0A  
**Snapshot (UTC):** 2026-12-22T13:58:35Z  
**Scope:** read-only verification of existing raw inputs and manifest inputs; source URL and licence reference inventory. No source, renderer, tile or build changes.  
**Machine-readable:** [`data/enrichment/input_integrity.json`](../../data/enrichment/input_integrity.json)

> **Verdict — raw inputs PASS; one manifest flag.** Both raw inputs match the committed manifest inputs on size and SHA-256 (6/6 fields). `manifest.releaseHash` does **not** match the current payload: declared `sha256:31e64f5e522bb337f4e9cd812476aac971985c3a9aa991bf3876dc9be8e67589` vs recomputed `sha256:a5fb48e111aa19a9d8a1e06bee1593209ad9f349d73860a96a2593f47191504c`. This is the known post-build `search.json` patch (KNOWN_ISSUES K-014), not a raw-input mismatch. No blockers for raw-input integrity; any gate that requires the release hash to match the current payload will fail until the manifest is regenerated or explicitly exempted.

## 1. Raw inputs — actual vs manifest

| Input | Path | Bytes | SHA-256 (matches manifest) | Local mtime (UTC) | Declared date / version | Result |
|---|---|---:|---|---|---|---|
| OSM PBF | `data/raw/Moscow.osm.pbf` | 85,994,364 | `518ee6f002a93324cbbc4e457eae3a77f2bd9b0904de2c647cfa0a81d1d293c9` | 2026-12-22T11:25:48Z | OSM extract timestamp 2026-12-19; generator https://download.BBBike.org | **PASS** |
| SRTM HGT (gzip) | `data/raw/N55E037.hgt.gz` | 4,975,519 | `63c6093906e5a4a40f113b1c31fb3d3acb7734abae0034f03f7e7d70d8688aba` | 2026-12-22T11:27:43Z | SRTM 1-arcsecond N55E037; gzip header mtime 2016-04-27 | **PASS** |

`manifest.inputs` records exactly those names, byte counts and SHA-256 values ([build_world.py:974-979](../../tools/geo/build_world.py#L974-L979)). Both `name` comparisons, both `bytes` comparisons and both `sha256` comparisons pass — 6/6. `data/raw/` is in `.gitignore` and `git ls-files data/raw` is empty, so the files have no git blob hash; filesystem mtimes are local acquisition evidence, while the manifest SHA-256 is the in-repo trust anchor.

### 1.1 OSM PBF

- **Actual:** 85,994,364 bytes; SHA-256 `518ee6f002a93324cbbc4e457eae3a77f2bd9b0904de2c647cfa0a81d1d293c9`; birth 2026-12-22T11:24:57.819Z, mtime 2026-12-22T11:25:48.682Z (retrieved 2026-12-22 per [DATA_SOURCES.md:7](../../DATA_SOURCES.md#L7)).
- **Header** (via `pyosmium osmium.io.Reader(...).header()`): `timestamp` = `osmosis_replication_timestamp` = **2026-12-19T00:00:00Z**; `generator` = **https://download.BBBike.org**; bounds **37.322..37.881 E / 55.566..55.916 N**; `has_multiple_object_versions` = false. Header has no separate dataset version string, replication sequence number or replication URL (all empty).
- **Cross-checks:** the header bbox equals `manifest.coverage` exactly (minLon 37.322, minLat 55.566, maxLon 37.881, maxLat 55.916). The 2026-12-19 extract date agrees with DATA_SOURCES.md:7 and attribution.txt:7. Manifest was generated at 11:59:41Z, after both raw files were acquired.
- **Source:** [BBBike Moscow extract](https://download.bbbike.org/osm/bbbike/Moscow/) · [Moscow.osm.pbf](https://download.bbbike.org/osm/bbbike/Moscow/Moscow.osm.pbf) · **Licence:** ODbL 1.0 — © OpenStreetMap contributors · [copyright](https://www.openstreetmap.org/copyright).

### 1.2 SRTM HGT

- **Actual:** 4,975,519 bytes; SHA-256 `63c6093906e5a4a40f113b1c31fb3d3acb7734abae0034f03f7e7d70d8688aba`; birth 2026-12-22T11:27:34.341Z, mtime 2026-12-22T11:27:43.289Z (retrieved 2026-12-22 per [DATA_SOURCES.md:8](../../DATA_SOURCES.md#L8)).
- **Gzip:** original name `N55E037.hgt`; header mtime `1461717714` = 2016-04-27T00:41:54Z; `gzip -t` passes (CRC OK).
- **Decompressed:** 25,934,402 bytes = 3601 × 3601 × int16 (big-endian HGT); SHA-256 `6e4e81a3758c2901ec9fe9d67acda634503d3c923e4eeef2178be653303c56d8`; values min 100 m, max 264 m, mean 175.02 m; **0** no-data (−32768) cells; tile covers 55–56°N, 37–38°E.
- **Cross-checks:** [terrain.json](../../public/world/terrain.json) has `hgtSize` 3601, 257×257 resampled nodes, 108.4–260.5 m, mean 161.95; `stats.terrain.voidSamplesInHgt` = 0. The 257×257 grid is an area-averaged resample, so its extrema differ from raw cells by design.
- **Source:** [AWS elevation-tiles-prod N55E037.hgt.gz](https://s3.amazonaws.com/elevation-tiles-prod/skadi/N55/N55E037.hgt.gz) · **Licence:** public domain (NASA SRTM / NASA-USGS), packaging by AWS elevation-tiles-prod / Mapzen-Tilezen.

## 2. Manifest and derived-report integrity

| Field | Value |
|---|---|
| path / bytes / sha256 | `public/world/manifest.json` / 170,196 / `471470e6fa195a16913016a87b6380c1fae8d94ddf57e6f90051335c0950cad3` |
| generated (field) | 2026-12-22T11:59:41Z (file mtime 2026-12-22T12:01:21Z) |
| v / tileSize / tiles | 1 / 1024 / 1404 declared = 1404 tile files on disk |
| inputs | pbf `{Moscow.osm.pbf, 85994364, 518ee6f0…}`, dem `{N55E037.hgt.gz, 4975519, 63c60939…}` — both match actual |
| hash = releaseHash | `sha256:31e64f5e522bb337f4e9cd812476aac971985c3a9aa991bf3876dc9be8e67589` |
| working tree vs HEAD | byte-identical (`git show HEAD:public/world/manifest.json` sha256 = current) |
| dist/world | manifest byte-identical; terrain/search/overview/attribution hashes equal; recomputed release hash equal to public |

### 2.1 Manifest releaseHash mismatch — FLAG

`releaseHash` (and the identical `hash` field) was computed over the payload at 2026-12-22T11:59:41Z, but `public/world/search.json` was patched afterwards. Recomputing with the repository's own algorithm ([validate_world.py:60-74](../../tools/geo/validate_world.py#L60-L74)) gives:

```
declared   sha256:31e64f5e522bb337f4e9cd812476aac971985c3a9aa991bf3876dc9be8e67589
recomputed sha256:a5fb48e111aa19a9d8a1e06bee1593209ad9f349d73860a96a2593f47191504c
match      false
```

**Cause and evidence**

- `public/world/search.json` was modified at **2026-12-22T13:26:56Z** (now 489,821 B, sha256 `28902b8b5d3695ea8c18ebdf6f7802746cbc90387053c64961f3ac5d1d00583a`). Commit `0481b43` (16:34:31 +0300) changed `search.json` and added `tools/geo/patch_search_extent.py`; it did **not** change `public/world/manifest.json` or `data/processed/validation.json`.
- `data/processed/validation.json` (generated 12:01:42Z) still records `hash.match: true` with computed = declared = `sha256:31e64f5e522bb337f4e9cd812476aac971985c3a9aa991bf3876dc9be8e67589` — a pre-patch snapshot, now stale.
- `data/processed/stats.json` (generated 11:59:41Z) records `sizes.searchBytes` 489,812 vs the current 489,821 (+9 B); its `totalBytes` 100,257,357 would now be 100,257,366.
- [KNOWN_ISSUES.md:39](../../KNOWN_ISSUES.md#L39) K-014 already records: “Manifest releaseHash is from the geodata pipeline before manual search UI filter.”

**Impact.** Raw input values and `manifest.inputs` remain valid; the tile payload itself is unchanged since the patch except `search.json`. Any gate that asserts `manifest.releaseHash === recompute(current payload)` will fail. Do not use `releaseHash` as the current-release fingerprint until `manifest.json` (and the validation/stats snapshots) are regenerated, or the known-issue exemption is explicitly accepted. **No change was made here (read-only task).**

### 2.2 Checks

| # | Check | Expected | Actual | Result |
|---:|---|---|---|---|
| 1 | `raw.pbf.exists` | data/raw/Moscow.osm.pbf exists | exists, 85,994,364 B | **PASS** |
| 2 | `raw.pbf.bytes` | 85994364 | 85994364 | **PASS** |
| 3 | `raw.pbf.sha256` | 518ee6f002a93324cbbc4e457eae3a77f2bd9b0904de2c647cfa0a81d1d293c9 | 518ee6f002a93324cbbc4e457eae3a77f2bd9b0904de2c647cfa0a81d1d293c9 | **PASS** |
| 4 | `raw.dem.exists` | data/raw/N55E037.hgt.gz exists | exists, 4,975,519 B | **PASS** |
| 5 | `raw.dem.bytes` | 4975519 | 4975519 | **PASS** |
| 6 | `raw.dem.sha256` | 63c6093906e5a4a40f113b1c31fb3d3acb7734abae0034f03f7e7d70d8688aba | 63c6093906e5a4a40f113b1c31fb3d3acb7734abae0034f03f7e7d70d8688aba | **PASS** |
| 7 | `manifest.inputs.pbf.name` | Moscow.osm.pbf | Moscow.osm.pbf | **PASS** |
| 8 | `manifest.inputs.dem.name` | N55E037.hgt.gz | N55E037.hgt.gz | **PASS** |
| 9 | `pbf.header.timestamp` | 2026-12-19T00:00:00Z (matches DATA_SOURCES.md / attribution) | 2026-12-19T00:00:00Z | **PASS** |
| 10 | `pbf.header.bbox` | manifest.coverage 37.322..37.881 lon, 55.566..55.916 lat | box 37.3220000/55.5660000 37.8810000/55.9160000 | **PASS** |
| 11 | `pbf.header.generator` | BBBike generator | https://download.BBBike.org | **PASS** |
| 12 | `dem.gzip.crc` | gzip -t exit 0 | gzip -t exit 0 | **PASS** |
| 13 | `dem.decompressed_bytes` | 25934402 | 25934402 | **PASS** |
| 14 | `dem.hgt.dimensions` | 3601x3601 == terrain.json hgtSize | 3601x3601; terrain.hgtSize=3601 | **PASS** |
| 15 | `dem.hgt.nodata` | 0 void samples == stats.terrain.voidSamplesInHgt | 0 | **PASS** |
| 16 | `manifest.tile_count` | manifest.tiles.length == tile files on disk | 1404 == 1404 | **PASS** |
| 17 | `manifest.generated_after_raw_acquisition` | manifest.generated 11:59:41Z > raw mtimes 11:25:48Z / 11:27:43Z | 2026-12-22T11:59:41Z | **PASS** |
| 18 | `manifest.hash_equals_releaseHash` | hash == releaseHash | both = sha256:31e64f5e522bb337f4e9cd812476aac971985c3a9aa991bf3876dc9be8e67589 | **PASS** |
| 19 | `manifest.inputs_match_raw` | 6/6 input fields (name, bytes, sha256 for pbf and dem) | 6/6 | **PASS** |
| 20 | `manifest.bytes_matches_stats_manifestBytes` | 170196 | 170196 | **PASS** |
| 21 | `manifest.working_tree_equals_HEAD` | sha256 equals git HEAD:public/world/manifest.json | 471470e6fa195a16913016a87b6380c1fae8d94ddf57e6f90051335c0950cad3 | **PASS** |
| 22 | `manifest.dist_equals_public` | dist/world identical (manifest + payload hashes; same recomputed release hash) | manifest identical sha; terrain/search/overview/attribution identical; recomputed hash equal | **PASS** |
| 23 | `manifest.releaseHash.recomputes` | sha256:31e64f5e522bb337f4e9cd812476aac971985c3a9aa991bf3876dc9be8e67589 | sha256:a5fb48e111aa19a9d8a1e06bee1593209ad9f349d73860a96a2593f47191504c | **FAIL** |
| 24 | `derived.stats.searchBytes_current` | 489821 | 489812 | **STALE** |
| 25 | `derived.validation.hash_fresh` | computed release hash equals current payload | claims match=true with old computed sha256:31e64f5e522bb337f4e9cd812476aac971985c3a9aa991bf3876dc9be8e67589 | **STALE** |

**Summary:** 25 checks — **22 PASS, 1 FAIL, 2 STALE**. The only FAIL is `manifest.releaseHash.recomputes`. No manifest-input mismatch was found.

## 3. Source URL and licence reference inventory

**Snapshot:** 2026-12-22T13:58:35Z. The scan covered text files (`.md`, `.json`, `.txt`, `.py`, `.mjs`, `.ts`, `.html`, `.yml`, `.yaml`, `.log`), excluding `node_modules`, `.venv`, `.git`, `.cache`, `.npm-cache`, `dist`, `research`, test output and `public/world/tiles`. It found **191 text files**, **235 unique HTTP(S) URLs**, of which **89 are data/source/licence references** (all listed below). The other 146 unique URLs are tooling/deployment/test links (top excluded domain occurrence counts: registry.npmjs.org 101, 127.0.0.1:4173 64, britsyn.github.io 24, opencollective.com 13, developers.cloudflare.com 3, docs.github.com 3, vercel.com 3, localhost:4173 2).

| Source | Status | Licence evidence | URLs | Primary docs |
|---|---|---|---:|---|
| OpenStreetMap — BBBike Moscow city extract | integrated | ODbL 1.0 — © OpenStreetMap contributors | 4 | DATA_SOURCES.md, public/world/attribution.txt, public/world/manifest.json, tools/geo/build_world.py |
| NASA SRTM 1-arc-second elevation — N55E037 | integrated | Public domain (NASA SRTM / NASA-USGS); gzip tile packaging by AWS elevation-tiles-prod / Mapzen-Tilezen | 1 | DATA_SOURCES.md, public/world/attribution.txt, public/world/manifest.json, public/world/terrain.json |
| Overture Maps — buildings theme, release 2026-12-16.0 | evaluated-not-ingested | Buildings theme: ODbL-1.0 (per docs/data/OVERTURE.md); places theme: CDLA-Permissive-2.0/Apache-2.0. Attribution: © OpenStreetMap contributors, Overture Maps Foundation + source credits (Esri CC BY 4.0, Microsoft ODbL, Google Open Buildings CC BY 4.0, Zenodo CC BY 4.0, IGN España CC BY 4.0, USGS 3DEP, City of Vancouver OGL). | 24 | docs/data/OVERTURE.md, DATA_SOURCES.md, MASTER_GOAL_V2.md |
| Moscow Open Data portal (data.mos.ru) — evaluated datasets + API/catalogue | evaluated-not-ingested | CC BY 4.0 portal-wide (per docs/data/MOSCOW_OPEN_DATA.md:13-15); attribution required; no per-dataset licence field found | 47 | docs/data/MOSCOW_OPEN_DATA.md, DATA_SOURCES.md, MASTER_GOAL_V2.md |
| Wikidata | reference-only | CC0 | 2 | DATA_SOURCES.md, MASTER_GOAL_V2.md |
| Wikimedia Commons (incl. Category:P-44 in Moscow) | reference-only | varies per file; no images or models copied | 2 | DATA_SOURCES.md, MASTER_GOAL_V2.md |
| Mapillary / Kartaview / PastVu | investigation-target-only | not recorded in repo; varies by service/contributor | 3 | MASTER_GOAL_V2.md |
| Copernicus DEM / NASA Earthdata / USGS EarthExplorer | investigation-target-only | not recorded in repo | 3 | MASTER_GOAL_V2.md |
| dom.gosuslugi.ru / dom.mingkh.ru | investigation-target-only | not recorded in repo | 2 | MASTER_GOAL_V2.md |
| bikenyc.netlify.app — interaction reference | reference-study | no source code, models or assets copied (ASSET_LICENSES.md:11) | 1 | ASSET_LICENSES.md, MASTER_GOAL_V2.md |

### 3.1 All 89 source URLs by source

**openstreetmap** — OpenStreetMap — BBBike Moscow city extract · integrated · 4 URLs
- https://download.bbbike.org/osm/bbbike/Moscow/
- https://download.bbbike.org/osm/bbbike/Moscow/Moscow.osm.pbf
- https://wiki.openstreetmap.org/wiki/RU:Key:design:ref
- https://www.openstreetmap.org/copyright

**srtm** — NASA SRTM 1-arc-second elevation — N55E037 · integrated · 1 URL
- https://s3.amazonaws.com/elevation-tiles-prod/skadi/N55/N55E037.hgt.gz

**overture** — Overture Maps — buildings theme, release 2026-12-16.0 · evaluated-not-ingested · 24 URLs
- https://docs.overturemaps.org/
- https://docs.overturemaps.org/attribution/
- https://docs.overturemaps.org/blog/2026/12/16/release-notes/
- https://docs.overturemaps.org/getting-data/
- https://docs.overturemaps.org/getting-data/cloud-sources/
- https://docs.overturemaps.org/getting-data/duckdb/
- https://docs.overturemaps.org/getting-data/overturemaps-py/
- https://docs.overturemaps.org/guides/buildings/
- https://docs.overturemaps.org/release-calendar/
- https://docs.overturemaps.org/schema/reference/buildings/building/
- https://docs.overturemaps.org/schema/reference/buildings/building_part/
- https://github.com/OvertureMaps/schema/releases/download/overture-schema-v2.1.0/overture-schema.json
- https://opendatacommons.org/licenses/odbl/
- https://overturemaps-us-west-2.s3.us-west-2.amazonaws.com/release/2026-12-16.0/theme=buildings/type=building/
- https://overturemaps-us-west-2.s3.us-west-2.amazonaws.com/release/2026-12-16.0/theme=buildings/type=building/part-00438-f319fed5-a88b-5ced-8ccc-8f96fd9ce1b5-c000.zstd.parquet
- https://overturemaps.org
- https://overturemapswestus2.blob.core.windows.net/release/2026-12-16.0/theme=buildings/type=building/
- https://stac.overturemaps.org/2026-12-16.0/buildings/building/00438/00438.json
- https://stac.overturemaps.org/2026-12-16.0/buildings/building/collection.json
- https://stac.overturemaps.org/2026-12-16.0/buildings/building_part/collection.json
- https://stac.overturemaps.org/2026-12-16.0/buildings/catalog.json
- https://stac.overturemaps.org/2026-12-16.0/catalog.json
- https://stac.overturemaps.org/2026-12-16.0/collections.parquet
- https://stac.overturemaps.org/catalog.json
- s3://overturemaps-us-west-2/release/2026-12-16.0/theme=buildings/type=building/*.parquet (object path, not HTTP)

**moscow_open_data** — Moscow Open Data portal (data.mos.ru) — evaluated datasets + API/catalogue · evaluated-not-ingested · 47 URLs
- https://apidata.mos.ru/v1
- https://apidata.mos.ru/v1/datasets
- https://creativecommons.org/licenses/by/4.0/deed.ru
- https://data.gov.ru/normative_base
- https://data.mos.ru
- https://data.mos.ru/api/v2/odata/datasets/1465
- https://data.mos.ru/api/v2/odata/datasets/2941
- https://data.mos.ru/api/v2/odata/datasets/530
- https://data.mos.ru/api/v2/odata/datasets/60562
- https://data.mos.ru/api/v2/odata/datasets/search
- https://data.mos.ru/api/v2/odata/datasets/{id}
- https://data.mos.ru/assets/locale/ru-RU.json
- https://data.mos.ru/developers
- https://data.mos.ru/developers/documentation
- https://data.mos.ru/opendata
- https://data.mos.ru/opendata/1344
- https://data.mos.ru/opendata/1465
- https://data.mos.ru/opendata/2044
- https://data.mos.ru/opendata/2045
- https://data.mos.ru/opendata/2069
- https://data.mos.ru/opendata/2265
- https://data.mos.ru/opendata/2624
- https://data.mos.ru/opendata/2941
- https://data.mos.ru/opendata/530
- https://data.mos.ru/opendata/60562
- https://data.mos.ru/opendata/60869
- https://data.mos.ru/opendata/61223
- https://data.mos.ru/opendata/613
- https://data.mos.ru/opendata/614
- https://data.mos.ru/opendata/62059
- https://data.mos.ru/opendata/624
- https://data.mos.ru/opendata/62601
- https://data.mos.ru/opendata/62603
- https://data.mos.ru/opendata/62662
- https://data.mos.ru/opendata/64026
- https://data.mos.ru/opendata/64061
- https://data.mos.ru/opendata/745
- https://data.mos.ru/opendata/752
- https://data.mos.ru/opendata/897
- https://data.mos.ru/opendata/916
- https://data.mos.ru/opendata/981
- https://data.mos.ru/opendata/{id}
- https://data.mos.ru/opendata/{id}/passport
- https://data.mos.ru/terms
- https://github.com/MaxOvcharov/DataMosAPI
- https://poapi.ru/goverment-of-moscow/api-portala-otkrytyh-dannyh
- https://www.mos.ru/legal/rules/

**wikidata** — Wikidata · reference-only · 2 URLs
- https://www.wikidata.org
- https://www.wikidata.org/

**wikimedia_commons** — Wikimedia Commons (incl. Category:P-44 in Moscow) · reference-only · 2 URLs
- https://commons.wikimedia.org
- https://commons.wikimedia.org/wiki/Category:P-44_in_Moscow

**street_imagery** — Mapillary / Kartaview / PastVu · investigation-target-only · 3 URLs
- https://kartaview.org/
- https://pastvu.com/
- https://www.mapillary.com/

**landscape** — Copernicus DEM / NASA Earthdata / USGS EarthExplorer · investigation-target-only · 3 URLs
- https://dataspace.copernicus.eu/
- https://earthexplorer.usgs.gov/
- https://www.earthdata.nasa.gov/

**housing_registries** — dom.gosuslugi.ru / dom.mingkh.ru · investigation-target-only · 2 URLs
- https://dom.gosuslugi.ru/
- https://dom.mingkh.ru/moskva/

**reference_study** — bikenyc.netlify.app — interaction reference · reference-study · 1 URL
- https://bikenyc.netlify.app/

### 3.2 Licence references

Regex counts over the snapshot text files (excluding `package-lock.json`):

| Licence / term | Hits | Files | Where (examples) | Note |
|---|---:|---:|---|---|
| ODbL 1.0 / Open Database License | 38 | 11 | DATA_SOURCES.md:7,18; ASSET_LICENSES.md:6; public/world/attribution.txt:4-5; public/world/manifest.json license; README.md:72; DECISIONS.md; docs/data/OVERTURE.md; tools/geo/build_world.py; tools/geo/validate_world.py; src/config.ts; src/ui/ui.ts | Integrated OSM licence; also Overture buildings (not ingested). |
| CDLA-Permissive-2.0 | 3 | 2 | DATA_SOURCES.md:9; docs/data/OVERTURE.md:18 | DATA_SOURCES row for Overture is flagged incorrect by OVERTURE.md for the buildings theme. |
| CC BY 4.0 / Creative Commons Attribution 4.0 | 12 | 2 | docs/data/MOSCOW_OPEN_DATA.md:13-15; docs/data/OVERTURE.md:17 | Moscow Open Data portal-wide; Overture source credits. |
| CC0 | 1 | 1 | DATA_SOURCES.md:11 | Wikidata row. |
| public domain (NASA SRTM) | 12 | 9 | DATA_SOURCES.md:8,18; ASSET_LICENSES.md:7; public/world/attribution.txt:10-11; public/world/manifest.json license; public/world/terrain.json source; data/processed/stats.json terrain.source; README.md:43,72; tools/geo/build_world.py; tools/geo/terrain.py | Consistent across manifest, docs, attribution and terrain metadata. |
| MIT | 3 | 2 | ASSET_LICENSES.md:8; README.md:72 | Dependency (three.js, Vite) licence; not a data source. |
| Apache-2.0 | 3 | 2 | ASSET_LICENSES.md:8; docs/data/OVERTURE.md:18 | Dependency (TypeScript, Playwright-core) and Overture places-theme mention. |
| OGL | 1 | 1 | docs/data/OVERTURE.md:17 | City of Vancouver source credit in Overture attribution. |

### 3.3 Licence-wording inconsistencies (flagged, not manifest-related)

- **overture-licence-row** (medium): DATA_SOURCES.md:9 — Overture Maps licence: 'CDLA-Permissive-2.0 per dataset' **vs** docs/data/OVERTURE.md:16-18 — buildings theme is ODbL-1.0; the DATA_SOURCES.md row is 'not correct for the buildings theme' and must be corrected if ingested — open (documentation); no integrated data affected (Overture not ingested). Recommended owner: D19 / source register.
- **moscow-open-data-licence-row** (medium): DATA_SOURCES.md:10 — Moscow Open Data licence: 'varies per dataset' **vs** docs/data/MOSCOW_OPEN_DATA.md:13-15 — portal-wide CC BY 4.0; no per-dataset licence field exists in the detail JSON — open (documentation); no integrated data affected (Moscow Open Data not ingested). Recommended owner: D19 / source register.

These are documentation conflicts only; neither affected dataset is integrated in v1 (DECISIONS.md D-010), so there is no licence breach in the shipped data. D19 should reconcile both rows in `DATA_SOURCES.md`. OSM (ODbL 1.0) and SRTM (public domain) statements are consistent across manifest, attribution, terrain metadata and docs.

## 4. Limitations

- No network requests were made and the raw files were not re-downloaded: this proves local bytes match the committed manifest, not that the upstream origin currently serves identical bytes.
- data/raw/ is gitignored (.gitignore) and git ls-files data/raw is empty; filesystem mtime/birthtime are local acquisition evidence, while manifest.inputs SHA-256 is the in-repo trust anchor.
- Release-hash recomputation uses the exact algorithm from tools/geo/validate_world.py:60-74; the mismatch is not an artifact of a different hash procedure.
- URL/licence inventory is a timestamped snapshot of text files (excluding node_modules, .venv, .git, .cache, .npm-cache, dist, research and public/world/tiles); concurrent Phase 0A agents may add source references after this snapshot.
- No files were modified except this task's two assigned outputs.

## 5. Reproduction

```bash
shasum -a 256 data/raw/Moscow.osm.pbf data/raw/N55E037.hgt.gz public/world/manifest.json public/world/search.json
stat -f '%N %z %Sm %SB' -t '%Y-%m-%dT%H:%M:%SZ' data/raw/Moscow.osm.pbf data/raw/N55E037.hgt.gz public/world/manifest.json public/world/search.json
.venv/bin/python -c "import osmium; h=osmium.io.Reader('data/raw/Moscow.osm.pbf').header(); print(h.get('timestamp'), h.get('generator'), h.box())"
gzip -t data/raw/N55E037.hgt.gz && .venv/bin/python -c "import gzip,numpy as np; a=np.frombuffer(gzip.open('data/raw/N55E037.hgt.gz','rb').read(),dtype='>i2').reshape(3601,3601); print(a.shape,a.min(),a.max(),float(a.mean()))"
.venv/bin/python -c "import json,sys; sys.path.insert(0,'tools/geo'); from validate_world import compute_release_hash as f; m=json.load(open('public/world/manifest.json')); print(f('public/world',m['tiles']), m['releaseHash'])"
node -e "const m=require('./public/world/manifest.json'); console.log(JSON.stringify(m.inputs,null,2))"
```

Evidence files: `public/world/manifest.json`, `data/processed/stats.json`, `data/processed/validation.json`, `public/world/terrain.json`, `public/world/attribution.txt`, `data/raw/Moscow.osm.pbf`, `data/raw/N55E037.hgt.gz`, `DATA_SOURCES.md`, `ASSET_LICENSES.md`, `README.md`, `DECISIONS.md`, `KNOWN_ISSUES.md`, `docs/data/OVERTURE.md`, `docs/data/MOSCOW_OPEN_DATA.md`, `tools/geo/build_world.py`, `tools/geo/validate_world.py`.
