# Moscow Open Data → tile point layer probe (D09)

**Status: PREVIEW ONLY — Phase 0A, graphics frozen.** These records are staged for the data gate; nothing here was wired into tiles, the loader, the renderer or any active data version. No tile file, source file, config or production data was modified.

**Date:** 2026-12-22 (Europe/Moscow) · **preview generatedAt:** `2026-12-22T14:15:09Z` · **task:** team board `task-9` / D09 / `d09-mos-open-integrate`

| deliverable | path |
|---|---|
| staged layer preview (9.14 MB JSON, 14,890 records) | [data/enrichment/mos_open_layer_preview.json](../../data/enrichment/mos_open_layer_preview.json) |
| reproducible probe script | [tools/geo/enrich/mos_open_layer.py](../../tools/geo/enrich/mos_open_layer.py) |
| this report | [docs/data/MOSCOW_OPEN_DATA_LAYER.md](MOSCOW_OPEN_DATA_LAYER.md) |

**Inputs:** D08 raw CSV exports in `data/raw/mos_open/csv/` (downloaded from data.mos.ru without an API key); D07 audit `docs/data/MOSCOW_OPEN_DATA_V2.md`; `public/world/manifest.json` + 1,404 tile files; `data/raw/Moscow.osm.pbf` for corroboration only. **No data.mos.ru row was added to game tiles.**

## 1. Verdict

**GO for a bounded, attributed, staged point layer.** All three public exports are usable: 14,890 of 17,346 source rows fall inside the existing world coverage (3,795 traffic lights, 10,717 bus stops, 378 cycle paths), coordinates are clean, duplicate noise is negligible, bus-stop road side is right-dominant (73.8% of classifiable stops) and OSM corroboration is strong for bus stops (91.4% ≤25 m). **Traffic-light OSM corroboration is only 54.6% ≤30 m** and needs review before those signals drive placement (likely OSM gaps in the outer districts — see §4.3); cycle paths are 80.7% strongly corroborated. See §6 for what is not claimed.

## 2. Sources, licence, acquisition

The portal-wide licence is **CC BY 4.0** (data.mos.ru footer / locale payload; no per-dataset licence field). Attribution required: «Данные: Портал открытых данных Правительства Москвы, data.mos.ru — наборы 62059, 752, 897; CC BY 4.0.» with a link to the dataset page and <https://creativecommons.org/licenses/by/4.0/deed.ru>. Changes: projected WGS-84 → local-tangent world metres, clipped to world coverage, validation fields added.

| layer | dataset | rows | version / release | release date | CSV sha256 (first 16) | CSV bytes |
|---|---|---:|---|---|---|---:|
| traffic lights | [62059 Светофорные объекты…](https://data.mos.ru/opendata/62059) | 4,351 | v2 / r280 | 2026-12-21 | `3198d2931cdaeace` | 1,929,667 |
| bus stops | [752 Остановочные пункты](https://data.mos.ru/opendata/752) | 12,580 | v8 / r101 | 2026-12-02 | `83369bdc9ebfd755` | 7,042,692 |
| cycle paths | [897 Дорожки велосипедные](https://data.mos.ru/opendata/897) | 415 | v6 / r194 | 2026-09-09 | `0695c9321d931995` | 625,838 |

Raw files read: `data/raw/mos_open/csv/data-62059-21-12-2026.csv`, `data-752-02-12-2026.csv`, `data-897-09-09-2026.csv` (D08; full sha256, zip sha256 and `fileId` are in `sources` of the preview). CSV dialect: UTF-8 BOM, `;` delimiter, English header row 1, Russian header row 2, data from row 3.

Acquisition (public, no API key, no login): read metadata from `GET https://data.mos.ru/api/v2/odata/datasets/{id}`; export status from `POST https://data.mos.ru/api/v2/odataExports/status` with `{datasetId, format:"CSV"}` → a `finished` entry with `fileId`; download `GET https://data.mos.ru/api/v2/odata/MEDIA/getFile?id=<fileId>` → a zip with one CSV. D08 performed the same flow independently and its raw files match the same zip SHA-256. No authentication, scraping bypass, personal data or paid access.

## 3. World alignment (how records map to tiles)

Projection is the pipeline's existing contract (`tools/geo/crs.py` = `src/geo/coords.ts`), origin `lat 55.7558, lon 37.6173`: `x = (lon−lon0)·R·cos(lat0)·π/180` east, `z = −(lat−lat0)·R·π/180` south, `R = 6371008.8`. Tile: `tx = floor(x/1024)`, `tz = floor(z/1024)`, `lx = x − tx·1024`, `lz = z − tz·1024` → `public/world/tiles/{tx}_{tz}.json`. Manifest: 1,404 tiles, extent `x −19456…17408, z −18432…21504`, `tx −19…16`, `tz −18…20`.

A row is exported only when its tile is one of the 1,404 manifest tiles (cycle: any vertex inside; primary tile = mean of in-coverage vertices). Out-of-coverage rows are counted but not exported. **Verification:** re-derived `x,z` from `lon,lat` for all 14,512 point records (0 errors > 0.011 m); all `(tx,tz)` exist in the manifest and equal `floor(x/1024),floor(z/1024)`; `tileIndex` column sums equal the record counts (3,795 / 10,717 / 378).

| layer | source rows | valid coordinates / geometry | outside world coverage | **records exported** | tiles with records |
|---|---:|---:|---:|---:|---:|
| traffic lights | 4,351 | 4,351 | 556 | **3,795** | 829 |
| bus stops | 12,580 | 12,580 | 1,863 | **10,717** | 958 |
| cycle paths | 415 | 415 | 37 | **378** | 256 primary; 458 touched by vertices |

978 / 1,404 world tiles receive at least one record. Largest mixed tile: `8_8` → 14 lights, 33 stops, 2 cycle paths. The preview's `tileIndex.tiles` gives all counts per tile (top 15 also in `tileIndex.totals.topTiles`); cycle paths are counted by primary tile there, with `tiles` also carried per cycle record.

## 4. Validation results

### 4.1 Coordinates and duplicates

- **Canonical point coordinates = `Geodata` / `Centroid`** (per D07 rule), not the WGS-84 columns. Traffic lights: 0 conflicts. Bus stops: **1 conflict** — `global_id 889088483` (Южный речной вкз.): WGS-84 columns give (37.66573773, 55.6919533), Geodata gives (37.66566103, 55.69146449), **54.6 m apart**. Geodata was used; both values are kept in `coordinateChecks.coordinateConflicts`. Geodata was canonical for all 4,351 + 12,580 point rows (no WGS fallback needed).
- After canonicalisation: 0 invalid coordinates, 0 outside plausible Moscow bounds, finite WGS-84 in-coverage ranges — lights lon 37.307113…37.895215 / lat 55.562666…55.921207; stops lon 37.30666…37.890454 / lat 55.562518…55.920974.
- **Cycle paths** have no lon/lat columns. `Geodata` is the portal's WKT-like MultiLineString: all 415 parse to 766 parts / 11,534 vertices (no invalid geometry). In coverage: 378 records, 11,504 vertices, 766 parts, 558.6 km total length, 555.5 km clipped to the manifest box; path length median 0.96 km, max 21.0 km; max 12 tiles touched by one path. `global_id` is the record key: **Code is NOT unique** (51 groups, 173 extra rows), so `id` = `global_id` everywhere.
- Duplicates: `global_id` duplicates **0** in all three layers; exact-coordinate duplicate groups **0**; duplicate cycle geometry groups **0**. Near-duplicate point pairs: traffic lights **1** pair ≤2 m and ≤5 m (`1021748390`, `2617617955`); bus stops **4** pairs ≤5 m, 0 ≤2 m (`889085445/1125147367`, `889092165/904073138`, `1010406409/5123312293`, `2363536133/5105791898`). These remain in records but are flagged in `duplicates`; no rows were dropped.

### 4.2 Road proximity and bus-stop road side

Nearest road = nearest **driveable** world-tile road centreline (class 0–7), Euclidean world metres. Roads are the existing tile geometry (479,461 polylines loaded; 211,619 driveable).

**Traffic lights (3,795):** median **2.0 m**, p95 12.1 m. ≤5 m 3,006; 5–10 m 506; 10–20 m 201; 20–50 m 56; >50 m 26. Nearest road class: 1→11, 2→331, 3→1,446, 4→1,267, 5→552, 6→187, 7→1. **46 are >30 m from any driveable road** (max 636 m) — the concrete off-road/false-positive candidate list (ids + distances in `roadProximity.offRoadCandidateIds/…DistancesM`).
**Bus stops (10,717):** median **9.5 m**, p95 16.7 m. ≤5 m 1,237; 5–10 m 4,709; 10–20 m 4,549; 20–30 m 101; 30–50 m 33; >50 m 88 (121 >30 m; max 752 m). This is a kerbside distribution; 121 >30 m are off-road candidates for review.

**Road side (bus stops):** heading = toward the world origin for «в центр» (5,355 stops), away for «от центра» (5,362); signed lateral offset to the nearest driveable segment, >0 = right of the heading; Russian right-hand traffic expects the stop on the right. Result: **right 7,668 · left 2,719 · centreline 209 · unknown_far 121 → 73.8% right** of the 10,387 right/left-classified. By direction — «в центр»: right 3,861 / left 1,312 / centre 123 / far 59; «от центра»: right 3,807 / left 1,407 / centre 86 / far 62. The right-dominance is consistent with the right-hand rule; the 2,719 left-side + 209 centreline cases are **side-review candidates, not proven errors** (direction word vs real travel direction, dual carriageways, tram/interchange stops, ORIGIN as centre proxy). Ids are in records via `roadSide`/`sideOffsetM`.

### 4.3 OSM corroboration — match / false-positive reporting (proximity, no join key)

OSM extracted from `data/raw/Moscow.osm.pbf` (sha256 `518ee6f0…293c9`, 85,994,364 B) by a two-pass pyosmium scan: 5,514 `highway=traffic_signals` nodes; 24,592 stop candidates (12,883 stop_position, 11,288 bus_stop, 304 platform, 106 railway=halt, 7 bus_station, 4 tram_stop); 7,056 cycle-tagged ways (1,099.3 km inside the extent). OSM is a comparison layer only — no OSM fields were added to records except match ids/distances.

| layer | match definition | counts | rate |
|---|---|---:|---:|
| traffic lights | OSM signal node ≤10 m | 1,279 | 33.7% |
| | ≤20 m | **1,801** | **47.5%** |
| | ≤30 m | 2,073 | 54.6% |
| | ≤50 m | 2,215 | 58.4% |
| | >50 m — unconfirmed | **1,580** | 41.6% |
| bus stops | OSM stop candidate ≤10 m | 6,554 | 61.2% |
| | ≤15 m | 8,400 | 78.4% |
| | ≤25 m | **9,800** | **91.4%** |
| | ≤50 m | 10,441 | 97.4% |
| | >50 m — unconfirmed | **276** | 2.6% |
| cycle paths | strong: ≥50% of vertices ≤10 m of OSM cycle-tagged way | **305** | 80.7% |
| | partial: some vertex ≤10 m | 34 | 9.0% |
| | none: no vertex ≤10 m | **39** | 10.3% |

- Neighbour distances: median nearest OSM signal 22.9 m; median nearest OSM stop 7.8 m; cycle vertices ≤10 m 76.4%, ≤20 m 80.6%.
- **Traffic-light match is weak.** Best districts reach 94–100%, but many outer districts are 0–37% (Молжаниновский 0/1, район Северный 22%, Капотня 27%, Ясенево 30%, Солнцево 30%, Внуково 31%, Ховрино 32%, Коммунарка 36%). Reverse check: of 5,509 OSM signals in coverage, 2,449 (44.5%) have a dataset light ≤20 m and 3,276 (59.5%) ≤30 m. This is a coverage/representation mismatch (OSM maps signal heads; data.mos.ru maps junction objects with `Traffic lights quantity`, sum 52,563 in-coverage). **Do not treat the 1,580 >50 m rows as confirmed signals, nor as proven false positives** — they are unconfirmed candidates; OSM corroboration is strongest in the centre. Ids in `osmMatch.unconfirmedGt50mIds`.
- **Bus stops are strongly corroborated**: 91.4% ≤25 m; nearest kind among the ≤25 m matches: bus_stop 8,333, stop_position 1,293, platform 174. OSM duplicates stops (stop_position + platform/bus_stop); names were not compared. 276 >50 m unconfirmed ids listed in the preview. Reverse: 18,918 / 24,557 OSM candidates in coverage are ≤25 m of a dataset stop.
- **Cycle paths:** 305 strong, 34 partial, 39 no OSM cycle infrastructure within 10 m of any vertex (ids listed; 10.3%). 364 / 378 (96.3%) have ≥50% of vertices within 5 m of any world road/path centreline (median share 0.97), so geometry is aligned to the existing network. Absence of OSM tags is not proof the municipal lane is wrong.
- **Cross-layer sanity:** 447 traffic lights are ≤25 m and 1,400 ≤50 m of a bus stop (median nearest bus stop 63.5 m) — plausible at interchange junctions, not a join key.

## 5. Preview record schema (compact; all values world metres unless noted)

`layers.traffic_lights.records` — `id` (global_id), `lon,lat` (canonical WGS-84), `x,z`, `tx,tz`, `status` (Эксплуатация/Реконструкция/Строительство), `blind`, `heads` (portal `Traffic lights quantity`), `workInProgress`, `place`, `district`, `area`, `roadDistM`, `roadClass`, `roadWidthM`, plus `osmSignalId`/`osmSignalDistM` when ≤60 m.

`layers.bus_stops.records` — `id`, `lon,lat`, `x,z`, `tx,tz`, `name`, `station`, `direction` (в центр/от центра), `routes[]` (split from «Route numbers»), `pavilion`, `district`, `area`, `roadDistM`, `roadClass`, `roadWidthM`, `sideOffsetM` (signed, >0 right of heading), `roadSide` (right/left/centreline/unknown_far), plus `osmStopId`/`osmStopKind`/`osmStopDistM` when ≤60 m.

`layers.cycle_paths.records` — `id`, `code` (non-unique local code), `name`, `sector`, `type` (portal lane type), `widthM`, `location`, `x,z` (mean of in-coverage vertices), `tx,tz,lx,lz`, `lengthM`, `inCoverageLengthM`, `parts`, `vertices`, `verticesInCoverage`, `tiles[]`, `lines` (world `[[x,z],…]` per part, 0.1 m), `roadNearShare5m`, `roadMedianDistM`, `osmCycleNearShare10m`, `osmCycleNearShare20m`, `osmCycleMedianDistM`, `osmMatch` (strong/partial/none).

Top-level also has `schema`, `generatedAt`, `owner`, `status`, `license`, `coordinateSystem`, `world`, `sources`, `coverageFilter`, `layers[*].counts|duplicates|coordinateChecks|attributes|roadProximity|roadSideValidation|osmMatch`, `tileIndex`, `crossLayer`, `osmReference`, `validation`, `limitations`, `rebuild`.

## 6. Limits — what is NOT claimed

- Not wired into tiles/loader/rendering; no schema change; no active data version switched. Phase 0A remains the gate.
- Only the 1,404-tile world is exported: 556 lights, 1,863 stops and 37 cycle paths outside it are counted but absent from records. No clipping of data to MKAD beyond the existing tile extent.
- OSM match is proximity-only (no stable ID join; tile roads carry no OSM ids), so unmatched is **not** automatically false. Names/routes were not compared; no field-level truth audit of statuses/routes was done.
- Road side is a geometric diagnostic using the direction word and the nearest driveable segment; intersections, dual carriageways, centre proxies and shared stops can flip it. Not an authoritative traffic-direction check.
- Grade separation is ignored (tile roads have no elevation); a stop/signal near a bridge may be matched to the wrong grade. Signal-arm/lane-level correspondence and cycle-path one-way/connectivity topology were not validated.
- Cycle tile membership is vertex-based (a segment crossing a tile with no vertex inside is not counted there); clip length uses the manifest bounding box. OSM cycle ways include on-road cycle lanes, so their 1,099 km is not comparable to the 555 km municipal path layer.
- The portal's coordinates are treated as source-reported; not field-surveyed by this probe. `generatedAt` is the only non-deterministic field unless `--generated-at` is supplied.

## 7. Files, hashes, rebuild

| file | bytes | sha256 |
|---|---:|---|
| `data/enrichment/mos_open_layer_preview.json` | 9,143,570 | `b8c294875b12c19a1cfe1369ebfcb7ab8f833e357ca236a1f558021d08563e1c` |
| `tools/geo/enrich/mos_open_layer.py` | 52,504 | `1615beb8ce641965f8de645325a4ca24b80ed7e2b3f3533afeee51cac43bd0ee` |

```bash
# exact rebuild of this preview (OSM feature extract cached from the same PBF; 29–48 s measured)
.venv/bin/python tools/geo/enrich/mos_open_layer.py \
  --osm-features <osm_features.json> --generated-at 2026-12-22T14:15:09Z

# default: re-extract OSM features from data/raw/Moscow.osm.pbf (two PBF passes, several minutes)
.venv/bin/python tools/geo/enrich/mos_open_layer.py --generated-at 2026-12-22T14:15:09Z

# skip OSM corroboration entirely (road/side checks still run)
.venv/bin/python tools/geo/enrich/mos_open_layer.py --skip-osm
```

The script needs `.venv` (pyosmium, shapely, numpy), reads `data/raw/mos_open/csv/data-<id>-*.csv` (D08 raw; hashes checked against the snapshot), `public/world/manifest.json`, `public/world/tiles/` and, unless `--osm-features` is given, `data/raw/Moscow.osm.pbf`. It imports `tools/geo/crs.py` for the projection. Args: `--raw-dir --out --manifest --tiles --pbf --osm-features --skip-osm --generated-at`.

**Evidence trail:** D07 audit (licence/GA/field caveats, 897 Code non-unique, canonical Geodata rule) · D08 raw fetch (`data/enrichment/mos_open_fetch.json`) · live metadata v2/r versions & `cntObjects` captured in the script's `SOURCES` snapshot · CSV/zip hashes above and in the preview · this probe's stats in the preview. Reproduce any number with `jq` on the preview, e.g. `jq '.layers.bus_stops.roadSideValidation.sideCounts' data/enrichment/mos_open_layer_preview.json`.
