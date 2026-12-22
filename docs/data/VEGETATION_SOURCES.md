# Vegetation and tree data coverage — D17 assessment

**Agent:** `d17-vegetation` · **Task:** `task-17` (D17) · **Phase:** 0A · **Date:** 2026-12-22 (Europe/Moscow)  
**Status:** complete with caveats · **Machine-readable register:** [data/enrichment/vegetation_sources.json](../../data/enrichment/vegetation_sources.json)  
**Scope:** what the current tile pipeline actually carries for green land cover and trees; which raw OSM vegetation is left unused; which permitted open tree-inventory / canopy sources for Moscow are real, licensed and worth adding. Phase 0A — graphics are frozen; no pipeline, tile schema or renderer file was changed by this task.

## 1. Verdict

**PARTIAL.** The green polygon layer is real, citywide, OSM-derived data (86,566 clipped records, 548.66 km²). Tree **points** are not: all 276,843 trees are deterministic seeded scatter inside green polygons and each tile record is only `[x, z, scale]`. The same PBF that feeds the world contains **40,673 mapped `natural=tree` nodes** and **3,076 `natural=tree_row` ways (268.7 km)**, and the pipeline reads neither. **21.2%** of mapped tree nodes (8,621) lie outside any exported green polygon — exactly the street/yard trees the scatter cannot produce. The 250-per-tile cap is a real, binding loss: 200 tiles finish at 250; 1,210 tiles have density demand >250 (99.5% of the ~3.94M demand estimate); the 200 capped tiles keep only ~4.35% of their demand estimate.

The only large licensed citywide vegetation layer found is data.mos.ru **[63181 «Газоны»](https://data.mos.ru/opendata/63181)** — **1,154,447** hasGeo polygon records, CC BY 4.0, release 1159 opened 22.12.2026. It is a **lawn/landscaped-territory** layer from АИС РЗН; it has **no trees**, no species, and its current CSV export is 674 MB. Only metadata plus a 5 KB CSV header/first-row preview were read here; it is **not ingested**. There is **no public citywide point-level tree inventory** on data.mos.ru; the АИС РЗН tree passport system is authority-access only.

Recommended order: ingest OSM `natural=tree` first, then `tree_row`, fix the cap and classification, and use rasters (ESA WorldCover, Copernicus HRL) only for district-scale validation. iNaturalist «Деревья Москвы» is species plausibility evidence only and has a mixed licence (only 15.5% CC0/CC BY).

## 2. Method and input hashes

| Input | Value |
|---|---|
| `data/raw/Moscow.osm.pbf` | 85,994,364 B · sha256 `518ee6f0…d1d293c9` |
| `public/world/manifest.json` | sha256 `471470e6…0950cad3` |
| `data/processed/stats.json` | sha256 `521f2761…dc63fad` |
| Tiles | all 1,404 `public/world/tiles/*.json` re-read |

Work performed on 2026-12-22, all against the live repo and live network:

1. Python recount of all 1,404 tile JSONs + manifest: tree distribution, cap, green area by class (ring area, holes subtracted), demand estimate `area × GREEN_DENSITY`.
2. One `osmium.SimpleHandler` pass over the PBF (nodes, ways, relations): vegetation tags and tag presence on `natural=tree` nodes and `natural=tree_row` ways.
3. Overlay: 40,673 tree-node coordinates against the union of all 86,566 exported green polygons (`shapely` STRtree + `within`).
4. Live data.mos.ru catalogue search (all **1,248** dataset summaries), dataset-detail reads for 63181/61041/2450/60842/60861/1465, a public export-status call for 63181 and a **5,001-byte HTTP Range** preview of its zip-CSV (header + first row decoded; the full 674 MB export was **not** downloaded).
5. iNaturalist API: project 246492 details, observation total, licence-split totals, top taxa. ESA WorldCover and Copernicus documentation pages; AIS RZN about page.

No other files were written; the scan scripts were ad-hoc and live only in `/tmp` (the task write scope is only the two D17 deliverables).

## 3. What the current world actually carries

### 3.1 Green polygons — real OSM land cover, integrated

`data/processed/stats.json` and an independent recount of the tile files agree on **86,566** clipped green records from **75,201** source area objects, **3,206** hole rings, **591** too-small dropped, **0** invalid; **1,387/1,404** tiles have green (17 zero); total **548,662,703.9 m² = 548.66 km²**.

| k | Class (`water.py:8-9`) | Records | Area, km² | Notes |
|---:|---|---:|---:|---|
| 0 | park | 2,441 | 137.199 | `leisure=park` |
| 1 | forest / wood | 19,706 | 259.296 | `natural=wood`, `landuse=forest`, `leisure=nature_reserve` |
| 2 | grass / meadow | 36,525 | 110.226 | also absorbs scrub, shrubbery, shrub, heath, wetland |
| 3 | garden | 661 | 14.452 | garden, orchard, allotments, plant_nursery |
| 4 | recreation / pitch | 27,233 | 27.489 | includes playgrounds, pitches, stadiums, tracks, bleachers — not all soft vegetation |
| | **Total** | **86,566** | **548.662** | |

Tile schema is only `{o: outer ring, h?: holes, k: class}`: no name, no OSM id, no canopy density, no shrub subtype. Class area above was recomputed from tile rings with holes subtracted and sums to `green.areaM2` in `stats.json`.

### 3.2 Trees — 276,843 procedural scatter points, no measured attributes

| Metric | Value |
|---|---:|
| Trees total | **276,843** |
| Tiles with trees / all tiles | 1,380 / 1,404 (24 empty; 7 of them have green, 17 have no green) |
| Per-tile min / median / mean / max | 0 / 229 / 197.18 / 250 |
| Tiles at the 250 cap | **200** |
| Tiles ≥ 200 / ≥ 100 | 939 / 1,235 |
| Tile record | `[x, z, scale]` — tile-local metres (0.1 m) and a seeded U(0.75–1.25) scale |
| Source | seeded scatter inside clipped green polygons; rejected only against same-tile buildings/water; **inferred, not surveyed** |

Densities (`tiles.py:23`): class 0 = 0.0045, 1 = 0.012, 2 = 0.0012, 3 = 0.004, 4 = 0.0008 trees/m². There is **no species, height, crown, age or OSM id** in the tile record. Per the 057 audit, the renderer then hashes each tile's trees 50/50 between two silhouettes (`trees_linden`/`trees_birch`) unrelated to land cover; this task confirmed only the tile record above.

### 3.3 The 250/tile cap — measured loss

| Metric | Value |
|---|---:|
| Trees actually delivered | 276,843 |
| Area-weighted scatter demand, holes subtracted | **3,941,021** |
| Tiles whose demand exceeds 250 | **1,210** |
| Share of total demand in those tiles | 99.5% |
| Tiles that finish at exactly 250 | 200 |
| Green area in those 200 tiles | 128.54 km² |
| Demand estimate in those 200 tiles | 1,148,217 |
| Trees delivered there (200 × 250) | 50,000 (≈**4.35%** of their demand) |
| Largest deficit tile | `8_-2`: 243 trees, 3.00 km² green, demand 20,273.8 |

These numbers are a density-model estimate, **not** a count of real trees. They agree with the 057 audit (outer-rings-only: ~3.99M demand, 1,212 tiles over cap, mean raw demand 5,815 in the 200 capped tiles, 1,012 over-cap tiles end below 250 because rejected candidates are never refilled). The `cappedTiles: 200` in `stats.json` therefore understates the cap: most tiles never record reaching 250, but are capped anyway.

Other measured gaps from earlier audits (not re-run here): 12,621 trees (4.56%) sit inside a road/path corridor; 2,144 pairs are <1.5 m apart; cross-tile building avoidance is not guaranteed; two silhouettes only (057). Scatter works from green polygons only, so boulevard/street trees are structurally absent.

## 4. Raw OSM vegetation evidence that is not used

### 4.1 `natural=tree` nodes — 40,673 mapped point trees

- **40,673** nodes; all 40,673 inside the tile extent; found in **639/1,404** tiles (45.5%). Strongly central: top tiles `-6_-4` 1,710, `-1_-9` 1,550, `0_0` 1,293, `-1_-8` 1,217, `0_-9` 1,215, `0_-8` 1,038.
- **Not read**: `build_world.py:242-268` `on_node` handles only named metro/POI nodes; `tiles.py:sample_trees` takes only green polygons. `natural=tree` is absent from the tile schema.
- **Overlay:** 32,052 (78.8%) fall inside an exported green polygon; **8,621 (21.2%) fall outside**, in **445** tiles. These are the street/yard trees scatter cannot produce.
- **Attribute coverage is sparse** (share of 40,673 nodes):

| Tag | Nodes | Share |
|---|---:|---:|
| `leaf_type` | 18,633 | 45.81% |
| `leaf_cycle` | 15,604 | 38.37% |
| `genus` | 3,273 | 8.05% |
| `denotation` | 2,008 | 4.94% |
| `height` | 553 | 1.36% |
| `species` | 417 | 1.03% |
| `taxon` | 379 | 0.93% |
| `start_date` | 285 | 0.70% |
| `species:ru` | 154 | 0.38% |
| `diameter_crown` | 116 | 0.29% |
| `name` / `ref` | 28 / 51 | 0.07% / 0.13% |

- `leaf_type`: broadleaved 16,781, needleleaved 1,840, mixed 6, leafless 6. Genus top: Malus 1,634, Betula 235, Prunus 214, Picea 125, Pyrus 123, Tilia 113, Quercus 111, Pinus 92, Acer 91. Species top: Quercus robur 60, Prunus cerasus 59, Tilia cordata 49, Betula pendula 44.
- **Quality warning:** `species` values are unnormalised (mixed Latin/Cyrillic, truncations, typos: `domestica`, `petula`, `Рadus maackii (Rupr.)`). Keep raw value and add a conservative normalizer; do not silently collapse.

### 4.2 `natural=tree_row` ways — 3,076 rows, 268.7 km

- **3,076** ways, **7,979** node references (geometry vertices — **not** a tree count), total length **268,731.3 m**.
- Tagged: `leaf_type` 1,671 (54.3%), `leaf_cycle` 695, `genus` 425 (13.8%), `start_date` 171, `taxon` 154, `species` 68 (2.2%), `height` 67 (2.2%), `species:ru` 48, `denotation` 23, `name` 9.
- A row is a line of trees; stem count requires a documented spacing rule that is **not in the data**. Not read by the pipeline (only polygon areas enter `sample_trees`).

### 4.3 Green tag inventory and classification gaps

Raw source counts (ways + relations separately): `natural=wood` 13,103 + 2,231; `landuse=grass` 21,398 + 7,508; `leisure=park` 793 + 536; `leisure=playground` 13,000 + 401; `leisure=pitch` 7,947 + 336; `landuse=forest` 99 + 16; `natural=scrub` 837 + 288; `natural=shrubbery` 400 + 2; `natural=grassland` 765 + 577; `landuse=recreation_ground` 165; `landuse=allotments` 70 + 57; `landuse=cemetery` 30 + 53.

Not classified by `green_class()` (`water.py:44-61`):

- `landcover=trees` (14 ways + 3 relations) and `natural=tree_group` (1 way + 2 relations) → **ignored**.
- `natural=scrub` / `shrubbery` / `shrub` / `heath`, `landuse=shrubs` (34 ways) → **merged into class 2 grass**; there is no bush class (also flagged by 059).
- `landuse=flowerbed` (650 ways), `natural=shrub` nodes (290), `natural=bush` nodes (27) → never read.
- Class 4 is a mixed recreation bucket: playgrounds, pitches, stadiums, tracks, bleachers — green area there is not all vegetation.

## 5. Open sources evaluated (2026-12-22)

| Source | Live evidence | Licence | Decision |
|---|---|---|---|
| OSM `natural=tree` nodes | 40,673; 8,621 outside green; full PBF count | ODbL 1.0 | **RECOMMENDED — ingest first** |
| OSM `natural=tree_row` ways | 3,076 ways / 268.7 km | ODbL 1.0 | **RECOMMENDED — ingest next** |
| OSM green polygons | 86,566 records / 548.66 km² | ODbL 1.0 | Integrated baseline; fix classification |
| data.mos.ru **63181 «Газоны»** | 1,154,447 hasGeo rows; CSV 674 MB; header+1 row previewed | CC BY 4.0 | **CANDIDATE** — conditional v2; not ingested |
| data.mos.ru 1465 Парковые территории | 1,456; park polygons/flags | CC BY 4.0 | Reference — already covered by D07 |
| data.mos.ru 2450 Состояние зелёных насаждений | 284 monitoring plots; `Conditions` | CC BY 4.0 | Reference only — low value |
| data.mos.ru 60861 Ботаническая коллекция «Зарядье» | 155 species rows; **no geo** | CC BY 4.0 | Reference only — one park |
| data.mos.ru 61041 Мероприятия по озеленению | 45 works rows | CC BY 4.0 | Reject for geometry |
| data.mos.ru 60842 Гос. лесной реестр Москвы | **0 rows**, hasGeo false, 2019 | CC BY 4.0 | Unavailable — empty |
| АИС РЗН (tree passports) | access limited to Moscow executive authorities | not stated publicly | **Restricted** — reference only |
| iNaturalist 246492 «Деревья Москвы» | 26,621 research-grade obs; 60 species | per-observation, mixed | Reference / species evidence only |
| ESA WorldCover 10 m | 2020/2021, 11 classes, global | CC BY 4.0 | Reference — district canopy validation |
| Copernicus HRL TCD | 100 m, annual 2018– | Copernicus open policy | Reference — district canopy metric |
| Copernicus HRL Forest Type / DLT | 10 m, 3-yearly / annual | Copernicus open policy | Reference — leaf-type context |

### 5.1 data.mos.ru 63181 «Газоны» — the only large citywide layer found

[data.mos.ru/opendata/63181](https://data.mos.ru/opendata/63181). Metadata fetched from `https://data.mos.ru/api/v2/odata/datasets/63181`; export status from `POST /api/v2/odataExports/status`.

- **Count:** `cntObjects = 1,154,447`; release 1159, opened **22.12.2026 15:00:44**; version 1; `hasGeo = true`; update cadence «По мере поступления изменений из источников актуализации»; first published 06.10.2022 (version 1).
- **Source:** АИС «Реестр зелёных насаждений» (AIS RZN) — boundaries of green-space territories and lawns entered by land-plot rights holders, with passport semantics.
- **Fields:** `ID`, `Code`, `Territory` (address string), `Year`, `Type` (type of territory), `Balanceholder`, `Status`, `global_id`, `geoData` (MultiPolygon), `geodata_center`.
- **CSV preview:** a 5,001-byte Range request on the current export (`fileId c769b487-2bfc-41e4-acaf-ccc9ed929279`, `fileSize 674 MB`, release 1159) returned the zip local entry `data-63181-22-12-2026.csv`; decompressed header: `ID;Code;Territory;Year;Type of territory;Balanceholder;Status;global_id;Geodata;Centroid`. First row: ID 70148, Territory «улица Марии Ульяновой, дом 9, корпус 2», Year 2017, Type «Префектуры АО и Администрации поселений», Balanceholder «ГБУ „Жилищник района Ломоносовский“», Status «Утвержден», global_id 683260781, MultiPolygon in WGS84 lon/lat.
- **Licence:** portal-wide **CC BY 4.0** (same basis as [MOSCOW_OPEN_DATA.md](MOSCOW_OPEN_DATA.md) §1); attribution «Данные: Портал открытых данных Правительства Москвы, data.mos.ru, набор «Газоны» (ссылка), CC BY 4.0».
- **Incremental value:** a large official lawn/landscaped-territory polygon layer that could sharpen courtyard lawns and territory boundaries where OSM `landuse=grass` is sparse — **not** tree points, species or heights.
- **Cost/risk:** 674 MB CSV needs offline preprocessing, dedupe against OSM green, and clipping; overlap was not measured. `Type`/`Status`/`Year` semantics must be profiled first. **Status: metadata + preview only, not ingested.**

### 5.2 Other data.mos.ru records

A full catalogue scan of 1,248 summaries (`POST /api/v2/odata/datasets/search`, 13 pages) found **no individual-tree or tree-passport dataset by name**. 82 keyword hits were mostly unrelated (parks, Wi-Fi in parks, tree-disposal points, etc.).

- **2450** [Состояние зелёных насаждений](https://data.mos.ru/opendata/2450): 284 rows, release 68, 20.04.2026, hasGeo true, annual. Fields: Period, AdmArea, District, Address, `Conditions`, geoData. The description says ≥10,000 trees are inspected per year, but rows are **284 monitoring plots** with a condition class — no species, height or per-tree coordinates. Reference only.
- **60861** [Ботаническая коллекция парка «Зарядье»](https://data.mos.ru/opendata/60861): 155 rows, 05.09.2025, hasGeo **false**, validDate 05.09.2026. Fields: Name, LatinName, LandscapingZone, ProsperityPeriod, LocationPlace, etc. Species list for one park, no geometry. Reference only.
- **61041** [Мероприятия по созданию и благоустройству…](https://data.mos.ru/opendata/61041): 45 rows, hasGeo true — contracting/works programme, not an inventory. Skip.
- **60842** [Государственный лесной реестр города Москвы](https://data.mos.ru/opendata/60842): `cntObjects = 0`, hasGeo false, 2019. Empty. Do not use.
- **1465** [Парковые территории](https://data.mos.ru/opendata/1465): 1,456 rows, hasGeo true, 21.12.2026; park polygons/amenity flags. Already documented in [MOSCOW_OPEN_DATA.md](MOSCOW_OPEN_DATA.md); not tree-level.

### 5.3 АИС РЗН — the authoritative tree passport register is not public

<https://aisrzn.ru/about/> states access is provided to Moscow executive authorities — providers/users of information — on requests sent to the Department. No public bulk export or API was found. By Moscow rules every green space is inventoried (passports with species/age/etc. in the register), but access cannot be obtained from this project and must not be bypassed. The public **63181 «Газоны»** is the visible derivative. **Reference only.**

### 5.4 iNaturalist «Деревья Москвы | Moscow Trees» — species evidence, mixed licence

Project **246492**, place 131008 (Moscow within MKAD), created 2025-06-06; queried via `api.inaturalist.org/v1` on 2026-12-22. **26,621 research-grade observations**, **60 taxa** (all plants; all research grade).

| Licence | Observations |
|---|---:|
| CC0 | 492 |
| CC BY | 3,624 |
| CC BY-NC | 20,114 |
| CC BY-NC-SA | 34 |
| CC BY-NC-ND | 1 |
| not in the above (missing/other) | 2,356 |
| **CC0 + CC BY (commercially reusable)** | **4,116 (15.5%)** |

Top taxa: Acer negundo 4,610; Acer platanoides 3,419; Quercus robur 2,647; Sorbus aucuparia 1,724; Prunus padus 1,564; Fraxinus pennsylvanica 1,207; Pinus sylvestris 1,078; Tilia cordata 1,075; Populus tremula 1,045; Ulmus laevis 966; Betula pendula 925; Salix caprea 801; Aesculus hippocastanum 562; Picea abies 539; Quercus rubra 452.

**Incremental value:** plausible species-frequency evidence for Moscow's urban tree mix and a sanity check on OSM species. It is **not a tree inventory** (repeated observations, observer effort bias, no systematic grid, no height/crown). **75.6% of observations are NC-licensed** — only use CC0/CC BY aggregates if used at all and record the filter; do not import positions.

### 5.5 Canopy rasters — validation only, not placement

- **ESA WorldCover 10 m** (2020 v100 / 2021 v200): 11 classes, global, 3°×3° COGs in EPSG:4326, classes 10 tree cover / 20 shrubland / 30 grassland. **CC BY 4.0**, free; TerraScope/AWS/Zenodo. Source page read; Moscow tile not downloaded. Good for district-level greenness and finding OSM under-coverage; 10 m cannot place trees. Cite Zanaga et al. 2022 (DOI 10.5281/zenodo.7254221).
- **Copernicus HRL Tree Cover Density (TCD) 100 m**, annual 2018–present, EEA38 100×100 km tiles — proportional crown cover per pixel 0–100%. **Copernicus data and information policy** (free, full, open access; Regulation (EU) No 1159/2013). A district canopy metric; 100 m far too coarse for placement. Docs page read; not downloaded.
- **Copernicus HRL Forest Type (FTY) 10 m**, 3-yearly 2018–present and **Dominant Leaf Type (DLT) 10 m**, annual — broadleaf/conifer/mixed context; same policy. Could validate species mix by district; not individual trees. Metadata read; not downloaded.
- Not used: Hansen Global Forest Change 30 m (global forest-cover time series; not verified for urban Moscow in this pass) — low value for a city tree layer.

### 5.6 What was not found

No public, citywide, point-level tree inventory for Moscow. data.mos.ru has lawn/territory polygons, park polygons, 284 condition plots and one park's species list — no tree coordinates. OSM `natural=tree` (**40,673 nodes**) is the only usable point-level tree inventory, and it is a community map, not a census.

## 6. Actual gaps, ranked

| ID | Gap | Evidence |
|---|---|---|
| G1 | OSM `natural=tree` nodes not read (40,673 unused) | `on_node` only handles named POI; `sample_trees` takes green only |
| G2 | OSM `tree_row` not read (3,076 rows, 268.7 km); street trees absent | PBF scan; scatter inside polygons only |
| G3 | 250/tile cap binds: 200 at 250; 1,210 tiles demand >250; 200 capped tiles keep ~4.35% of demand | recount + stats.json + 057 |
| G4 | Tree record = `[x,z,scale]`; no species/height/crown/age; 2 hash species, random scale | tile sample; tiles.py:361-365; 057 |
| G5 | Even mapped attributes are sparse: species 1.03%, genus 8.05%, leaf_type 45.81%, height 1.36% | PBF tag-presence count |
| G6 | No shrub class: scrub/shrubbery → class 2; `landcover=trees`, `tree_group`, flowerbeds ignored; class 4 mixed | water.py; 059; PBF counts |
| G7 | Coverage holes: 24 zero-tree tiles, 7 green-but-zero, 17 zero-green; only 639/1,404 tiles have a mapped node | tile recount; PBF histogram |
| G8 | Scatter ignores road/path corridors (12,621 trees, 4.56%) and spacing (2,144 pairs <1.5 m); no cross-tile avoid | 057 geometry audit |
| G9 | No district canopy validation layer integrated | source review |
| G10 | Snapshot freshness; «Газоны» updates continuously | PBF; data.mos.ru release 1159 |

## 7. Recommendations

1. **R1 — ingest OSM `natural=tree` first** (40,673 points; osm id; x/z; raw+normalised species; genus; leaf_type; height; diameter_crown; denotation; start_date; source=osm). Keep the procedural scatter only as fill for the remaining green area. Highest gain per effort; same ODbL licence; adds 8,621 trees outside green polygons.
2. **R2 — add `tree_row` as a line layer** (3,076 ways, 268.7 km); if stems are needed, place them along the line with a documented spacing rule and flag derived (never count 7,979 geometry nodes as trees).
3. **R3 — fix the tree budget**: sub-cell splitting or a per-class cap; refill after building/water exclusion; add road/path corridor exclusion and min spacing (057: 12,621 in corridors, 2,144 pairs <1.5 m). Without this, added OSM points compete with a cap that already discards ~99% of demand in 1,210 tiles.
4. **R4 — attributes with fallback hierarchy**: tagged species > genus > leaf_type/leaf_cycle > district mix (CC0/CC BY iNaturalist aggregates only, plausibility) > deterministic; normalise raw names; keep original. Currently the tile has only `[x,z,scale]`.
5. **R5 — green classification**: optional shrub/wetland subtype; accept `landcover=trees` and `natural=tree_group`; separate flowerbeds; keep k codes backward compatible. Class 4 must not be treated as pure vegetation.
6. **R6 — conditional v2: data.mos.ru 63181 «Газоны»**. Export full CSV (674 MB), profile Type/Year/Status, dissolve duplicates, clip to tiles, match/overlap vs OSM green, report area gained and duplication. Lawns only — no tree points. Only if the data budget allows.
7. **R7 — rasters for validation only**: ESA WorldCover 10 m and Copernicus TCD 100 m for district canopy; Forest Type/DLT 10 m for leaf-type context. Never derive individual trees from them.

## 8. What the numbers do and do not mean

- **276,843** is the number of procedurally scattered trees currently in the tiles — **not** a survey of Moscow's trees.
- **40,673** is the number of mapped `natural=tree` nodes in the PBF — a real mapped subset, incomplete and central-biased; not a census.
- **3,941,021** is an area × density demand estimate for the scatter model (holes subtracted; 057's outer-ring-only estimate is ~3.99M) — **not** a real-tree count.
- **7,979** is geometry vertices of 3,076 tree rows, not trees.
- **26,621** iNaturalist observations are observations, not unique trees; licence-filter before any use.
- **1,154,447** «Газоны» records are administrative lawn/territory polygons, not trees; the full export was not downloaded, so all «Газоны» incremental-value statements are desk-level.

## 9. Licence and attribution

| Data | Licence | Required attribution |
|---|---|---|
| OSM (all vegetation) | ODbL 1.0 | © OpenStreetMap contributors — https://www.openstreetmap.org/copyright |
| data.mos.ru (all) | CC BY 4.0 | «Данные: Портал открытых данных Правительства Москвы, data.mos.ru, набор «…» (URL), CC BY 4.0» + link to deed |
| iNaturalist | per observation (CC0/CC BY/CC BY-NC/…; 2,356 unlisted) | licence filter; cite observation + observer; no NC reuse in a commercial product |
| ESA WorldCover | CC BY 4.0 | Zanaga et al. 2022, DOI 10.5281/zenodo.7254221 |
| Copernicus HRL | Copernicus data and information policy | «Contains modified Copernicus Land Monitoring Service information» |

No licence blocks ingesting OSM, data.mos.ru or (with attribution) WorldCover/Copernicus. iNaturalist is the only mixed-licence source and is optional.

## 10. Reproduce

```sh
# 1) PBF scan (osmium): natural=tree tag presence, tree_row length, green tag counts
.venv/bin/python /tmp/veg_scan.py            # ad-hoc; logic: osmium.SimpleHandler, node/way/relation callbacks
# 2) Tile recount + cap + class area + demand
.venv/bin/python /tmp/tree_cap.py ; .venv/bin/python /tmp/tree_cap2.py
# 3) tree nodes vs exported green polygons (shapely STRtree)
.venv/bin/python /tmp/tree_pts_analysis.py
# 4) data.mos.ru 63181 metadata, export status, 5 KB CSV preview
curl -s 'https://data.mos.ru/api/v2/odata/datasets/63181'
curl -s -X POST 'https://data.mos.ru/api/v2/odataExports/status' -H 'Content-Type: application/json' \
     -d '{"datasetId":63181,"format":"CSV","isAllVersions":true}'
curl -s -r 0-5000 -o /tmp/gazon_preview.bin \
     'https://data.mos.ru/api/v2/odata/MEDIA/getFile?id=c769b487-2bfc-41e4-acaf-ccc9ed929279'
# 5) iNaturalist totals and licence breakdown
curl -s 'https://api.inaturalist.org/v1/observations?project_id=246492&per_page=0'
curl -s 'https://api.inaturalist.org/v1/observations?project_id=246492&per_page=0&license=cc-by'
curl -s 'https://api.inaturalist.org/v1/observations/species_counts?project_id=246492&per_page=20'
```

The `/tmp` scripts are not committed (task write scope). The machine-readable copy of every table and source record is [data/enrichment/vegetation_sources.json](../../data/enrichment/vegetation_sources.json).

## 11. Limitations

- No raster and no «Газоны» rows were downloaded; canopy/lawn value is a desk review except the 5 KB CSV preview. Counts from data.mos.ru are portal-reported `cntObjects`, not independent tallies.
- `inside/outside green` is a geometric overlay on exported clipped polygons, not ground truth of tree belonging.
- The PBF count is source-tag counting, not deduplicated area; ways and relations are counted separately, and an area relation may list member ways.
- All earlier-audit figures (12,621 road-corridor trees, 2,144 close pairs, 1,212 over-cap tiles, ~3.99M demand) are from the 057 report and are cited, not re-measured here.
- No schema, pipeline or renderer change was made. Graphics remain frozen pending the Phase 0A gate.

---
*d17-vegetation · task-17 · 2026-12-22 · sources verified on the live network that day, all counts re-derivable from the local files named above.*