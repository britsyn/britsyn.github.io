# OSM traffic signals, pedestrian crossings, signs and stop lines — Moscow extract

**Task:** task-33 (`osm-signals`) · **Phase:** 0A, data only · **Agent:** osm-signals · **Generated:** 2026-12-22T14:20:10Z

| Deliverable | Path |
|---|---|
| Machine-readable audit | `data/enrichment/osm_signals_crossings.json` (365,248 bytes) |
| Rebuild script | `tools/geo/enrich/audit_signals.py` |
| This report | `docs/data/OSM_SIGNALS_CROSSINGS.md` |

**Status:** full scan of the current PBF complete; all embedded validation checks pass (`validation.all_checks_ok = true`). No rendering, no tile export and no external/Moscow Open Data records were merged into this layer.

## 1. Headline

- **5,514** `highway=traffic_signals` nodes and **34,290** `highway=crossing` nodes in the current PBF.
- **10,616** crossing nodes are signal-controlled (`crossing=traffic_signals`, **30.96%** of crossing nodes); 16,988 are `uncontrolled`, 2,072 `unmarked`, 499 `marked`, 4 `informal`, and **4,111** carry no `crossing=*` tag at all.
- **19,127** crossing ways exist (`footway=crossing` 18,940; `cycleway=crossing` 183; `path=crossing` 4), **317,552 m** total. **6** stop-line ways exist (`road_marking=solid_stop_line`), **58.7 m** total.
- **552** `traffic_sign=*` nodes exist but are mostly speed-limit / city-limit signs (325 `maxspeed`, 167 `city_limit`), **not** traffic signals. There are 117 `highway=stop` nodes and 2,808 `highway=give_way` nodes.
- Signal/crossing nodes fall in **1,140 of 1,404** manifest tiles (81.20%); 264 tiles are empty. A further **17 tiles / 24 nodes** fall outside the manifest tile grid (section 5.3) and are retained in counts but excluded from in-grid tile metrics.
- Street association covers **99.35%** of signal nodes and **90.64%** of crossing nodes (section 6).

All counts are OSM tag carriers, not field-verified signal installations.

## 2. Source and method

| Item | Value |
|---|---|
| Input | `data/raw/Moscow.osm.pbf` — 85,994,364 bytes |
| SHA-256 | `518ee6f002a93324cbbc4e457eae3a77f2bd9b0904de2c647cfa0a81d1d293c9` (matches `public/world/manifest.json` and `data/enrichment/input_integrity.json`) |
| PBF header timestamp | 2026-12-19T00:00:00Z |
| PBF generator / header bbox | `https://download.BBBike.org`; lon 37.322..37.881, lat 55.566..55.916 |
| Source | https://download.bbbike.org/osm/bbbike/Moscow/Moscow.osm.pbf · https://download.bbbike.org/osm/bbbike/Moscow/ |
| Licence | ODbL 1.0 — © OpenStreetMap contributors · https://www.openstreetmap.org/copyright |
| Scan | `osmium.SimpleHandler.apply_file(locations=True)`, one pass: 5,192,330 nodes, 1,101,606 ways, 118,069 relations, 86.3 s |
| Candidates | 43,279 node records: `highway` ∈ {traffic_signals, crossing, stop, give_way} or any `traffic_sign=*` tag |

**Projection.** `tools/geo/crs.py`: x = east metres, z = south metres, origin lat0 = 55.7558, lon0 = 37.6173, R = 6,371,008.8 m; `tile_of(x,z) = (floor(x/1024), floor(z/1024))`. Tile grid: tx −19..16, tz −18..20, 1,404 tiles from `public/world/manifest.json`.

**Definitions used (also in `method.definitions`).**

| Class | Definition |
|---|---|
| traffic signal | node with `highway=traffic_signals` |
| crossing | node with `highway=crossing` (all `crossing=*` values) |
| signalized crossing | node with `highway=crossing` and `crossing=traffic_signals` |
| traffic sign | node with any `traffic_sign=*` tag |
| crossing way | way with `footway=crossing`, `cycleway=crossing`, `path=crossing` or `highway=crossing` |
| stop line | way with `road_marking` containing `stop_line` (observed: `solid_stop_line`) or `highway=stop/give_way` |

**Street association.** Primary named highway way per node: (1) a named highway way that shares the node (lowest road class, then name); (2) otherwise the nearest named highway way within 50 m; (3) otherwise unassigned. Named ways exclude `construction`, `proposed`, `bus_stop`, `street_lamp`, etc. Same-name ways are aggregated.

**Validation.** `validation.all_checks_ok = true`: PBF SHA-256 matches the manifest; all candidate locations valid; tile totals reconcile; GeoJSON point world-coordinate round trip and bbox check pass; sample counts match. `out_of_manifest_grid_tiles = 17` and `out_of_manifest_grid_nodes = 24` are expected and accounted for.

## 3. Counts

### 3.1 Nodes and ways

| Feature | Tag carrier | Count |
|---|---|---:|
| Traffic-signal nodes | `highway=traffic_signals` | 5,514 |
| Pedestrian-crossing nodes | `highway=crossing` | 34,290 |
| — signal-controlled | `highway=crossing` + `crossing=traffic_signals` | 10,616 (30.96%) |
| — no `crossing=*` tag | `highway=crossing`, tag absent | 4,111 |
| Crossing ways | footway / cycleway / path = crossing | 19,127 · 317,552.1 m |
| Stop-line ways | `road_marking=solid_stop_line` | 6 · 58.7 m |
| Traffic-sign nodes | any `traffic_sign=*` | 552 |
| Traffic-sign ways | `traffic_sign` on way | 5 |
| Stop-sign nodes | `highway=stop` | 117 |
| Give-way nodes | `highway=give_way` | 2,808 |
| Road-marking ways (all) | any `road_marking=*` | 562 |
| Traffic-sign relations | `traffic_sign` on relation | 0 |

Context only (not in scope, from same scan): `highway=speed_camera` 947, `highway=street_lamp` 11,635, `highway=traffic_mirror` 137 nodes.

### 3.2 `crossing=*` values on the 34,290 crossing nodes

| Value | Nodes | % of crossing nodes |
|---|---:|---:|
| `uncontrolled` | 16,988 | 49.54% |
| `traffic_signals` | 10,616 | 30.96% |
| `unmarked` | 2,072 | 6.04% |
| `marked` | 499 | 1.46% |
| `informal` | 4 | 0.01% |
| (missing) | 4,111 | 11.99% |

Crossing-way subtypes (non-exclusive counts): `footway=crossing` 18,940, `cycleway=crossing` 183, `path=crossing` 4. Total 19,127 ways, 317,552.1 m.

### 3.3 Traffic-sign node values (552 nodes, 34 distinct raw values)

| `traffic_sign` | Nodes | % of 552 |
|---|---:|---:|
| `maxspeed` | 325 | 58.88% |
| `city_limit` | 167 | 30.25% |
| `yes` | 26 | 4.71% |
| `RU:3.1` | 2 | 0.36% |
| `RU:2.1` | 2 | 0.36% |
| `stop;give_way` | 2 | 0.36% |
| `RU:1.20.1` | 1 | 0.18% |
| `RU:5.21` | 1 | 0.18% |

The long tail is individual Russian sign codes (`RU:3.1`, `RU:5.19.1`, …). **Do not treat these nodes as a traffic-light layer**; they are general mapped road signs and their top values are speed/city-limit signs.

### 3.4 Road-marking ways (562 total)

| `road_marking` | Ways |
|---|---:|
| `solid_lane_divider` | 257 |
| `pedestrian_crossing_rectangle` | 244 |
| `dash` | 33 |
| `solid_road_edge` | 22 |
| `solid_stop_line` | 6 |

Only `solid_stop_line` (6 ways) is the stop-line class; `pedestrian_crossing_rectangle` (244 ways) is a crossing-related area marking but was **not** merged into crossing ways.

## 4. Attribute availability

Percentages are of the class total; fields not present are shown as 0. Full key lists (top 25–35 per class) are in `attribute_availability` of the JSON. Counts can overlap (a feature may have several tags).

### 4.1 `highway=traffic_signals` nodes — 5,514

| Tag | Nodes / ways | % of class |
|---|---|---|
| `traffic_signals` | 1,056 | 19.15% |
| `traffic_signals:direction` | 920 | 16.68% |
| `traffic_signals:sound` | 32 | 0.58% |
| `traffic_signals:vibration` | 8 | 0.15% |
| `traffic_signals:countdown` | 3 | 0.05% |
| `button_operated` | 80 | 1.45% |
| `crossing` | 121 | 2.19% |
| `crossing:signals` | 2 | 0.04% |
| `tactile_paving` | 43 | 0.78% |
| `wheelchair` | 0 | 0% |
| `lit` | 0 | 0% |
| `ref` | 182 | 3.3% |
| `direction` | 18 | 0.33% |

`button_operated`, `traffic_signals:sound`, `traffic_signals:vibration`, `tactile_paving` etc. are mostly recorded on the **crossing nodes** (below), not on the `highway=traffic_signals` node. Only 32 signal nodes carry `traffic_signals:sound` (0.58%), while 4,459 crossing nodes do.

### 4.2 `highway=crossing` nodes — 34,290

| Tag | Nodes / ways | % of class |
|---|---|---|
| `crossing` | 30,179 | 88.01% |
| `crossing:markings` | 4,483 | 13.07% |
| `crossing:markings:colour` | 193 | 0.56% |
| `crossing:island` | 7,962 | 23.22% |
| `crossing:signals` | 1,403 | 4.09% |
| `crossing_ref` | 46 | 0.13% |
| `tactile_paving` | 13,698 | 39.95% |
| `button_operated` | 5,432 | 15.84% |
| `traffic_signals:sound` | 4,459 | 13% |
| `traffic_signals:vibration` | 1,543 | 4.5% |
| `traffic_signals:direction` | 25 | 0.07% |
| `wheelchair` | 4 | 0.01% |
| `lit` | 17 | 0.05% |
| `ref` | 459 | 1.34% |
| `kerb` | 683 | 1.99% |
| `traffic_signals` | 500 | 1.46% |
| `traffic_signals:countdown` | 136 | 0.4% |
| `traffic_signals:arrow` | 77 | 0.22% |

Selected value distributions (within the tagged subset):

| Field | Top values (n, % of present) |
|---|---|
| `crossing:markings` (4,483 present) | `yes` 1,404 (31.32%) · `zebra` 1,261 (28.13%) · `no` 963 (21.48%) · `zebra:bicolour` 809 (18.05%) |
| `button_operated` (5,432) | `no` 3,292 (60.6%) · `yes` 2,140 (39.4%) |
| `traffic_signals:sound` (4,459) | `yes` 2,221 (49.81%) · `no` 2,089 (46.85%) · `walk` 145 (3.25%) · `*` 4 (0.09%) |
| `traffic_signals:vibration` (1,543) | `no` 1,541 (99.87%) · `yes` 1 (0.06%) · `no398` 1 (0.06%) |
| `tactile_paving` (13,698) | `no` 12,303 (89.82%) · `yes` 1,238 (9.04%) · `incorrect` 148 (1.08%) · `partial` 9 (0.07%) |
| `crossing:island` (7,962) | `no` 7,648 (96.06%) · `yes` 314 (3.94%) |
| `crossing:signals` (1,403) | `no` 837 (59.66%) · `yes` 566 (40.34%) |

### 4.3 `traffic_sign=*` nodes — 552

| Tag | Nodes / ways | % of class |
|---|---|---|
| `traffic_sign` | 552 | 100% |
| `traffic_sign:direction` | 58 | 10.51% |
| `direction` | 65 | 11.78% |
| `name` | 143 | 25.91% |
| `maxspeed` | 320 | 57.97% |
| `colour:back` | 123 | 22.28% |
| `city_limit` | 89 | 16.12% |
| `noname` | 13 | 2.36% |

### 4.4 Crossing ways — 19,127

| Tag | Nodes / ways | % of class |
|---|---|---|
| `footway` | 18,940 | 99.02% |
| `cycleway` | 183 | 0.96% |
| `path` | 4 | 0.02% |
| `highway` | 19,068 | 99.69% |
| `crossing` | 3,645 | 19.06% |
| `lit` | 9,949 | 52.02% |
| `surface` | 15,428 | 80.66% |
| `crossing:markings` | 1,875 | 9.8% |
| `tactile_paving` | 252 | 1.32% |
| `crossing:island` | 656 | 3.43% |

### 4.5 Stop-line ways — 6

| Tag | Nodes / ways | % of class |
|---|---|---|
| `road_marking` | 6 | 100% |

## 5. Spatial and tile distribution

### 5.1 In-grid tile metrics (manifest grid: 1,404 tiles, 1024 m)

| Metric | Tiles |
|---|---:|
| Tiles with ≥ 1 signal node | 833 |
| Tiles with ≥ 1 crossing node | 1,139 |
| Tiles with ≥ 1 signal or crossing node | 1,140 (81.2%) |
| Tiles with both | 832 |
| Empty tiles | 264 |

Counting **all** tiles (including the 17 out-of-grid tiles): signals 838, crossings 1,154, either 1,157. Combined-count histogram over all 1,157 non-empty tiles: 1: 60 · 2-4: 94 · 5-9: 116 · 10-19: 178 · 20-49: 443 · 50+: 266. The complete `by_tile` list (1,157 rows: tx, tz, signals, crossings, traffic_signs, total, in_manifest_grid) is in the JSON.

**Top 10 tiles by combined signal+crossing node count**

| Tile tx_tz | Signals | Crossings | Traffic signs | Total |
|---|---|---|---|---|
| `1_0` | 29 | 149 | 1 | 178 |
| `0_-2` | 28 | 137 | 0 | 165 |
| `-3_1` | 25 | 139 | 0 | 164 |
| `-2_-1` | 15 | 144 | 0 | 159 |
| `-2_-3` | 28 | 130 | 0 | 158 |
| `-14_-17` | 4 | 153 | 0 | 157 |
| `-1_1` | 27 | 130 | 0 | 157 |
| `0_-1` | 39 | 115 | 3 | 154 |
| `1_2` | 20 | 132 | 1 | 152 |
| `0_2` | 19 | 131 | 1 | 150 |

### 5.2 Distance from world origin and extent

Origin = lat0 55.7558, lon0 37.6173 (world x=0, z=0).

| Distance from world origin | Signals | Crossings | Combined | % combined |
|---|---|---|---|---|
| 0-1 km | 63 | 253 | 316 | 0.79% |
| 1-3 km | 425 | 2,651 | 3,076 | 7.73% |
| 3-6 km | 832 | 5,041 | 5,873 | 14.75% |
| 6-10 km | 1,195 | 6,658 | 7,853 | 19.73% |
| 10-15 km | 1,736 | 9,632 | 11,368 | 28.56% |
| 15+ km | 1,263 | 10,055 | 11,318 | 28.43% |

Mean world position: signals [-685.7, 1253.6] m; crossings [-928.1, 781.9] m. Observed node extent (all candidates): lon 37.236538..37.929924, lat 55.532823..55.922707 (world x -23825..19561.5, z -18559.2..24793.9).

### 5.3 Out-of-grid nodes — read before tile integration

The PBF contains candidate nodes outside its header bbox and outside the current 1,404-tile manifest grid: **17 tiles, 5 signal nodes, 19 crossing nodes (24 nodes total)**. They are real PBF records and are kept in every main count; they appear in `by_tile` with `in_manifest_grid: false` and are listed in `spatial.out_of_manifest_grid.tiles`. The in-grid tile metrics above exclude them. Before a tile export, either expand the grid or filter on `in_manifest_grid`.

Signal/crossing bbox (observed, includes outliers): lon 37.236538..37.929924, lat 55.532823..55.922707. Signals only: lon 37.307755..37.929285, lat 55.560944..55.921638.

## 6. Top streets

Primary street per node using the association rule in section 2. **3,715** distinct street names have at least one signal or crossing node.

| Subset | Total | Shared named way | Nearest named way ≤ 50 m | Unassigned |
|---|---|---|---|---|
| traffic signals | 5,514 | 5,086 (92.24%) | 392 (7.11%) | 36 (0.65%) |
| crossing nodes | 34,290 | 22,664 (66.10%) | 8,415 (24.54%) | 3,211 (9.36%) |

Nearest-way fallback distance: signals n=392, median 12.8 m, p90 29.7 m, max 49.5 m; crossings n=8,415, median 11.1 m, p90 29.7 m, max 50.0 m. Unassigned nodes have no named highway way within 50 m.

**Top 20 streets by combined signal + crossing count**

| Street | Signals | Crossings | Total |
|---|---|---|---|
| Широкая улица | 30 | 124 | 154 |
| Профсоюзная улица | 52 | 89 | 141 |
| Большой бульвар | 0 | 139 | 139 |
| Первомайская улица | 24 | 102 | 126 |
| Новочерёмушкинская улица | 16 | 98 | 114 |
| Ленинский проспект (дублёр) | 15 | 95 | 110 |
| Дмитровское шоссе | 35 | 74 | 109 |
| Севастопольский проспект | 35 | 73 | 108 |
| улица Вавилова | 36 | 69 | 105 |
| Варшавское шоссе (дублёр) | 25 | 79 | 104 |
| Люблинская улица | 39 | 65 | 104 |
| Нахимовский проспект | 40 | 62 | 102 |
| Мичуринский проспект | 36 | 65 | 101 |
| Ленинский проспект | 34 | 66 | 100 |
| Зелёный проспект | 22 | 77 | 99 |
| Чертановская улица | 36 | 62 | 98 |
| Сиреневый бульвар | 28 | 68 | 96 |
| Ломоносовский проспект (дублёр) | 17 | 76 | 93 |
| Боровское шоссе | 18 | 72 | 90 |
| Волжский бульвар | 13 | 77 | 90 |

**Top 10 streets by signal count**

| Street | Signals | Crossings |
|---|---|---|
| Профсоюзная улица | 52 | 89 |
| Нахимовский проспект | 40 | 62 |
| Люблинская улица | 39 | 65 |
| проспект Вернадского | 38 | 48 |
| улица Вавилова | 36 | 69 |
| Мичуринский проспект | 36 | 65 |
| Чертановская улица | 36 | 62 |
| Алтуфьевское шоссе | 36 | 43 |
| Варшавское шоссе | 36 | 29 |
| Дмитровское шоссе | 35 | 74 |

**Top 10 streets by crossing count**

| Street | Crossings | Signals |
|---|---|---|
| Большой бульвар | 139 | 0 |
| Широкая улица | 124 | 30 |
| Первомайская улица | 102 | 24 |
| Новочерёмушкинская улица | 98 | 16 |
| Ленинский проспект (дублёр) | 95 | 15 |
| Профсоюзная улица | 89 | 52 |
| Варшавское шоссе (дублёр) | 79 | 25 |
| Зелёный проспект | 77 | 22 |
| Волжский бульвар | 77 | 13 |
| Ломоносовский проспект (дублёр) | 76 | 17 |

Street names are OSM `name` values aggregated by string; homonymous streets are not disambiguated, and dual-carriageway suffixes such as `(дублёр)` are separate entries. These rankings reflect OSM mapping density, not traffic volume.

## 7. GeoJSON sample

A deterministic, bounded **RFC 7946 FeatureCollection** is embedded as `geojson_sample` in the JSON (not a separate file; only assigned files were written).

| Kind | Features | Geometry |
|---|---:|---|
| `traffic_signals` | 60 | Point |
| `crossing` | 60 (30 `crossing=traffic_signals` + 30 other) | Point |
| `traffic_sign` | 15 | Point |
| `stop` | 5 | Point |
| `give_way` | 5 | Point |
| `crossing_way` | 10 | LineString |
| `stop_line` | 6 (all) | LineString |
| **Total** | **161** (145 Point + 16 LineString) | |

Selection: sort by (tx, tz, osm_id), then index `i*n//k` for target k — spatially spread and deterministic. Coordinates are `[lon, lat]` in degrees (GeoJSON order); world coordinates (metres) are in properties: `world_x`, `world_z`, `tile` (`tx_tz`); LineStrings also carry `world_coords` [[x,z]…] and `length_m`. `properties.tags` is the complete original OSM tag dict; `osm_type`, `osm_id`, `kind` identify the feature.

Point example:
```json
{"type":"Feature","id":"node/12478349328","geometry":{"type":"Point","coordinates":[37.3208017,55.8209734]},"properties":{"osm_type":"node","osm_id":12478349328,"kind":"traffic_signals","tile":"-19_-8","world_x":-18552.44,"world_z":-7246.96,"tags":{"highway":"traffic_signals","traffic_signals:direction":"forward"}}}
```

Stop-line example:
```json
{"type":"Feature","id":"way/390710421","geometry":{"type":"LineString","coordinates":[[37.6476333,55.8208738],[37.6477392,55.8208658]]},"properties":{"osm_type":"way","osm_id":390710421,"kind":"stop_line","tile":"1_-8","world_x":1901.32,"world_z":-7235.44,"world_coords":[[1898.01,-7235.89],[1904.64,-7235]],"length_m":6.7,"tags":{"road_marking":"solid_stop_line"}}}
```

Sample bbox: [37.2365379, 55.56733, 37.8602603, 55.9089693]. Validation confirmed every sample point lies in the observed bbox and that world props round-trip from lon/lat. The sample spans the full PBF, so one sampled crossing (node/12091386258, tile `-24_19`) is outside the manifest grid — filter on `in_manifest_grid` / tile if the consumer is restricted to the 1,404-tile world.

## 8. Reproduce

```bash
.venv/bin/python tools/geo/enrich/audit_signals.py
# optional: --pbf data/raw/Moscow.osm.pbf --out data/enrichment/osm_signals_crossings.json
```

Runtime ≈ 86.3 s (full PBF, `locations=True`), writes the 365,248-byte JSON and prints a summary. Output is deterministic except `generated_at_utc`. Requires the existing `pyosmium` / `shapely` environment; imports the repo projection from `tools/geo/crs.py`.

## 9. Limitations and what not to claim

- Counts are **OSM tag carriers**, not field-verified signal heads. OSM mapping completeness varies by district and street.
- `highway=traffic_signals` is a junction-level tag: one node can stand for a whole signalised junction, not one mast/head.
- `highway=crossing` covers all pedestrian crossings; 4,111 (11.99%) lack `crossing=*`. `crossing=traffic_signals` marks a signal-controlled crossing, not a signal node by itself.
- `traffic_sign=*` nodes are general road signs (speed/city limits dominate) and are **not** a signal layer.
- Stop-line mapping is sparse: only 6 ways; almost no junction has mapped stop-line geometry in this extract.
- Top-street aggregation is name-based and heuristic; unassigned (36 signals, 3,211 crossings) are excluded from street rankings.
- Tile totals use node points only; crossing ways and stop-line ways are not assigned to tiles in the totals. `by_tile` includes only tiles with ≥1 signal or crossing node.
- The PBF lacks explicit signal phase/timing data. `traffic_signals:countdown` (3 signal nodes) is not a timing dataset.
- No external or Moscow Open Data records were joined or integrated in this audit (see section 10).

## 10. Related source — not integrated

- **Moscow Open Data 62059 — «Светофорные объекты на улично-дорожной сети»**, https://data.mos.ru/opendata/62059 — 4,351 point objects (Point geometry), release v2 r280 of 21.12.2026, per `data/enrichment/mos_open_fetch.json`. Wider bbox (36.84..37.95 lon, 55.22..56.01 lat), different object model (one object per signal site, attributes incl. signal count/status). It was **not** spatially joined, reconciled, or counted in this report; a future cross-check would increase confidence about missing OSM signals. Treat the 4,351 figure as that dataset's own row count from the fetch report, not as a count generated here.

## 11. Sources

- https://download.bbbike.org/osm/bbbike/Moscow/Moscow.osm.pbf — current extract (ODbL 1.0, © OpenStreetMap contributors)
- https://www.openstreetmap.org/copyright — ODbL attribution
- https://wiki.openstreetmap.org/wiki/Tag:highway%3Dtraffic_signals
- https://wiki.openstreetmap.org/wiki/Tag:highway%3Dcrossing
- https://wiki.openstreetmap.org/wiki/Key:crossing
- https://wiki.openstreetmap.org/wiki/Key:traffic_signals
- https://wiki.openstreetmap.org/wiki/Key:traffic_sign
- https://wiki.openstreetmap.org/wiki/Tag:highway%3Dstop
- https://wiki.openstreetmap.org/wiki/Key:road_marking
- https://data.mos.ru/opendata/62059 — related source, not integrated
- Local evidence: `data/enrichment/input_integrity.json`, `data/enrichment/mos_open_fetch.json`, `public/world/manifest.json`
