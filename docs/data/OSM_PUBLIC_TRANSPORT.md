# OSM public transport and metro entrances — Moscow extract

**Task:** task-34 (`osm-transit`) · **Phase:** 0A, data only · **Agent:** osm-transit · **Generated:** 2026-12-22T14:23:53Z

| Deliverable | Path | Size / SHA-256 |
|---|---|---|
| Machine-readable audit | `data/enrichment/osm_transit.json` | 168,460 bytes · `be0b5824ac062d8c1980eb2602163f3c4023e8d60ad7e6168203ffbde5a034f6` |
| Rebuild script | `tools/geo/enrich/audit_transit.py` | 56,958 bytes · `9b33f7d189886fd98597a93c897e95c48c7322557a4a34541889bc9df0601b1e` |
| This report | `docs/data/OSM_PUBLIC_TRANSPORT.md` | — |

**Status:** complete for task-34. A read-only scan of the current PBF; no tile, loader, search index, renderer or build-pipeline file was changed. Graphics remain frozen (Phase 0A). All arithmetic self-checks pass (`validation.allChecksPass = true`).

## 1. Headline

- **26,417** transit node anchors in the current PBF: **11,288** `highway=bus_stop`, **12,005** primary `public_transport=stop_position`, **1,233** `railway=subway_entrance`, **882** `railway=tram_stop`, **304** primary platform nodes, **267** metro station nodes, **251** `railway=train_station_entrance`, **180** rail-station nodes, **7** `amenity=bus_station` (disjoint primary kinds; see §3 for overlapping class counts).
- **1,017** point-anchor ways: **995** platform ways (**180** of them `subway=yes`), **17** rail-station ways, **5** bus-station ways. Tracks are separate context only: `railway=subway` 3,735 ways, `railway=tram` 2,824, `railway=rail` 6,319.
- **Metro:** 267 `station=subway` nodes → **232 distinct station names** (242 carry `name:en`); 1,233 `railway=subway_entrance` nodes, of which only **4 have a name** but **1,223 carry a ref** and **628 a wheelchair tag**. 47 station nodes and 138 entrances lie within 3 km of Red Square.
- **Routes:** 3,421 `type=route` relations captured (3,223 in public-transport values); 3,206 have at least one stop/platform member and 215 do not. 1,398 `type=route_master` relations. **11,810** `public_transport=stop_area` relations (+ 78 `stop_area_group`).
- **Coverage:** **1,122 of 1,404** manifest tiles (79.91%) contain at least one anchor; **35** node anchors fall outside the tile grid and are excluded from tile counts (29 stop_position, 6 bus_stop).
- **Duplicates:** 16,834 same-normalised-name pairs within 30 m merge 24,320 named surface-stop node anchors into **11,014 clusters** (13,306 anchors are redundant representations); 4 exact-coordinate groups (8 nodes) also exist. The dominant pair is **bus_stop ↔ stop_position** (12,711 pairs).
- **Reconciliation warning:** the v1 search index holds **443** `k="metro"` items, but they collapse to **232 distinct coordinates / 232 OSM station names**. 443 is an alias count (e.g. `Aeroport` and `Аэропорт` are separate entries), **not 443 stations**. The earlier audit hints "443 metro stations" and "74 within 3 km" are search-item counts (see §6).

All counts are raw OSM tag carriers in this extract, not field-verified installations.

## 2. Source, method, reproducibility

| Item | Value |
|---|---|
| Input | `data/raw/Moscow.osm.pbf` — 85,994,364 bytes |
| SHA-256 | `518ee6f002a93324cbbc4e457eae3a77f2bd9b0904de2c647cfa0a81d1d293c9` (matches `public/world/manifest.json`) |
| PBF header | generator `https://download.BBBike.org` · timestamp `2026-12-19T00:00:00Z` · bbox lon 37.322..37.881, lat 55.566..55.916 |
| Source | [BBBike Moscow extract](https://download.bbbike.org/osm/bbbike/Moscow/Moscow.osm.pbf) · [directory](https://download.bbbike.org/osm/bbbike/Moscow/) |
| Licence | ODbL 1.0 — © OpenStreetMap contributors · [copyright](https://www.openstreetmap.org/copyright) |
| Universe (whole file) | 5,192,330 nodes · 1,101,606 ways · 118,069 relations |
| Scan | pyosmium `SimpleHandler`, filtered passes on transit keys + an unfiltered universe/coordinate pass; **39.4 s** in the recorded run (108.1 s when the host was loaded) |
| Projection | `tools/geo/crs.py`: x east, z south, lat0 55.7558, lon0 37.6173, TILE_SIZE 1024 |
| Tile grid | `public/world/manifest.json`: tx −19..16, tz −18..20, 1,404 tiles |
| Output | `data/enrichment/osm_transit.json` — 168,460 bytes |

**Rebuild (from the repository root):**

`~bash
.venv/bin/python tools/geo/enrich/audit_transit.py
# optional: --pbf ... --out ... --manifest ... --search ...
`~

The script re-reads the PBF, recomputes everything and overwrites only the JSON output. The SHA-256 above covers the emitted JSON; the only non-deterministic field is `generated_at_utc` (and the runtime timer). Validation checks are re-evaluated on every run.

**Definitions used** (also in `method` in the JSON; predicates are in the script).

| Class / relation | Predicate |
|---|---|
| metro_entrance | node `railway=subway_entrance` |
| metro_station | mirror of `build_world.is_metro_station_tags`: `station=subway`, or `subway=yes` + `public_transport=station`, or `subway=yes` + `railway=station\|halt` |
| bus_stop | node `highway=bus_stop` |
| tram_stop | node `railway=tram_stop` |
| stop_position | node `public_transport=stop_position` |
| platform | node `public_transport=platform` (also `highway=platform`); way `public_transport=platform` or `railway=platform` or `highway=platform` |
| rail_station | `railway=station\|halt` or `public_transport=station`, excluding metro/bus station |
| bus_station | `amenity=bus_station` |
| train_station_entrance | `railway=train_station_entrance` |
| route | relation with `type=route` (grouped by `route=*`) |
| route_master | relation with `type=route_master` |
| stop_area | relation with `type=public_transport` + `public_transport=stop_area` |

Way positions are the unweighted mean of their node lon/lat — a centroid used only for tile coverage, not a surveyed point. Node classes overlap; **primary kinds are disjoint** and assigned in the fixed order metro_entrance → metro_station → rail_station → train_station_entrance → bus_station → tram_stop → bus_stop → platform → stop_position.

OSM tag references: [public_transport](https://wiki.openstreetmap.org/wiki/Key:public_transport), [public_transport=stop_position](https://wiki.openstreetmap.org/wiki/Tag:public_transport%3Dstop_position), [public_transport=platform](https://wiki.openstreetmap.org/wiki/Tag:public_transport%3Dplatform), [highway=bus_stop](https://wiki.openstreetmap.org/wiki/Tag:highway%3Dbus_stop), [railway=tram_stop](https://wiki.openstreetmap.org/wiki/Tag:railway%3Dtram_stop), [railway=subway_entrance](https://wiki.openstreetmap.org/wiki/Tag:railway%3Dsubway_entrance), [railway=station](https://wiki.openstreetmap.org/wiki/Tag:railway%3Dstation), [amenity=bus_station](https://wiki.openstreetmap.org/wiki/Tag:amenity%3Dbus_station), [route](https://wiki.openstreetmap.org/wiki/Relation:route), [route_master](https://wiki.openstreetmap.org/wiki/Relation:route_master), [stop_area](https://wiki.openstreetmap.org/wiki/Tag:public_transport%3Dstop_area), [Public transport](https://wiki.openstreetmap.org/wiki/Public_transport).

## 3. Node and way classes

### 3.1 Nodes

| Overlapping class | Nodes | Primary kind | Nodes |
|---|---:|---|---:|
| stop_position | 12,892 | stop_position | 12,005 |
| platform | 11,452 | bus_stop | 11,288 |
| bus_stop | 11,288 | metro_entrance | 1,233 |
| metro_entrance | 1,233 | tram_stop | 882 |
| tram_stop | 882 | platform | 304 |
| metro_station | 267 | metro_station | 267 |
| train_station_entrance | 251 | train_station_entrance | 251 |
| rail_station | 180 | rail_station | 180 |
| bus_station | 7 | bus_station | 7 |
| **any class (distinct)** | **26,417** | **total** | **26,417** |

Class sums exceed 26,417 because one node may carry several classes (a `highway=bus_stop` node commonly also has `public_transport=platform` — only 304 nodes have platform as primary kind).

**stop_position modes** (from `bus/tram/trolleybus/subway/railway` tags): bus 10,898 · rail+subway 541 · rail 467 · bus+trolleybus 43 · unspecified 53 · trolleybus 2 · subway 1 → 12,005.
**Subway note:** 812 nodes carry `subway=yes`, but only 267 are station nodes; 541 are `public_transport=stop_position` + `railway=stop` + `subway=yes` (metro stop positions, intentionally excluded from metro_station). Do not count `subway=yes` as stations.
**Platform nodes:** 304 primary-kind platform nodes = 11,452 platform-class minus 11,148 nodes shared with other classes (mostly `highway=bus_stop` + `public_transport=platform` nodes). Primary kind is not a deletion: all 11,452 remain in the platform class.

### 3.2 Ways

| Class | Ways |
|---|---:|
| platform | 995 |
| — metro_platform (subset `subway=yes`) | 180 |
| rail_station area | 17 |
| bus_station area | 5 |
| metro_station / train_station_entrance | 0 |
| metro_track (`railway=subway`, context) | 3,735 |
| tram_track (`railway=tram`, context) | 2,824 |
| rail_track (`railway=rail`, context) | 6,319 |

1,017 ways are point anchors (platform + rail_station + bus_station). Track ways are context only and are not stop candidates. Platform way quality: 813 named (81.7%), 631 wheelchair-tagged, `subway=yes` 180, `tram=yes` 459, `bus=yes` 60, all 995 got a centroid.

## 4. Metro stations and entrances

| Metric | Stations (`station=subway` nodes) | Entrances (`railway=subway_entrance`) |
|---|---:|---:|
| Features | 267 | 1,233 |
| Named (`name`) | 267 (100%) | 4 (0.3%) |
| `name:en` | 242 (90.6%) | 0 |
| Distinct `name` values | 232 | 2 |
| `ref` / `local_ref` | 0 | 1,223 (99.2%) |
| `wheelchair=*` present (yes) | 143 (79) | 628 (175 yes) |
| `level` present | — | 45 |
| Within 3 km of Red Square | 47 | 138 |

- Station names are real labels: 232 distinct names for 267 nodes; the most repeated are `Деловой центр`, `Киевская`, `Кунцевская` (3 nodes each) — these are separate station nodes (lines / interchange / DKC), **do not dedupe station nodes by name**. The full list of 232 names with counts is `metro.stations.stationNames` in the JSON; 242 have an English name.
- Entrances carry **entrance numbers in `ref`**, not names. The 4 named entrance nodes have only 2 distinct names (`Мичуринский проспект` ×2, `Новаторская` ×2). A renderer must not expect an entrance name.
- **Entrance ↔ station association candidate:** of 25,512 distinct stop_area node members, **25,429 resolve to scanned anchor nodes**, including 1,231 metro entrances (of 1,233) and 266 metro stations (of 267). This makes stop_area relations the natural path to attach entrances to their station (per-area join is not built in this audit; only member-level resolution is reported).
- 138 entrances (11.2%) sit within 3 km of Red Square, 268 tiles contain at least one entrance; the densest entrance tile is **tx=0, tz=−1 with 28 entrances** (centre). 204 tiles contain a station node.

## 5. Surface stops, platforms and stop positions

### 5.1 Counts and naming

| Primary kind | Features | Named | `name:en` | `ref/local_ref` | `wheelchair` tag (yes) | `shelter=yes` | `bench=yes` | `covered=yes` | `route_ref` |
|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| bus_stop | 11,288 | 11,156 (98.8%) | 96 | 278 | 273 (143) | 8,123 (72.0%) | 7,466 (66.1%) | 64 | 46 |
| tram_stop | 882 | 881 (99.9%) | 15 | 12 | 11 (3) | 15 | 11 | 0 | 0 |
| stop_position | 12,005 | 11,986 (99.8%) | 316 | 127 | 20 (1) | 2 | 3 | 0 | 0 |
| platform (node) | 304 | 297 (97.7%) | 0 | 1 | 240 (46) | 209 | 194 | 3 | 0 |
| rail_station | 180 | 179 (99.4%) | 134 | 0 | 85 (55) | 0 | 0 | 0 | 0 |
| bus_station | 7 | 7 | 0 | 0 | 0 | 0 | 0 | 0 | 0 |

- The **shelter/bench signal is only meaningful on bus_stop nodes** (72.0% marked `shelter=yes`, 66.1% `bench=yes`). Wheelchair tagging is sparse on surface stops (2.4% of bus stops); 46 bus stops have `route_ref`. These are mapping-completeness limits, not real-world absence.
- Distinct surface-stop names: **5,074**. Most frequent (they are generic landmark names, not unique stops): `Поликлиника` 210, `Школа` 146, `Детская поликлиника` 102, `Почта` 53, `Детский сад` 52, `Метро «Юго-Западная»` 50, `Метро «Планерная»` 50, `Метро «ВДНХ»` 47, `Метро «Щёлковская»` 42, `Метро «Котельники»` 39.
- Tram stops: 882 nodes, 166 tiles, max 17 per tile (`tx=−1, tz=−4`); 394 stop_position↔tram_stop same-name pairs within 30 m.

### 5.2 Ways

995 platform ways (340 tiles, max 12 per tile), 180 with `subway=yes`; 17 rail-station ways; 5 bus-station ways. All 1,017 have a centroid; 813 platform ways named. Platform-way geometry is a real polygon in OSM but is not exported here — only its centroid is used for tile coverage.

## 6. Route relations, route masters and stop areas

| Relation family | Count | Notes |
|---|---:|---|
| `type=route` total | **3,421** | 3,424 by type filter → **3** type=route relations have no `route=*` value (data-quality gap) |
| — bus | 2,095 | largest transit mode |
| — train | 978 | |
| — road (not transit) | 124 | excluded from the transit subtotal |
| — tram | 69 | |
| — subway | 34 | |
| — railway | 27 | |
| — ferry 13 · trolleybus 7 · other `share_taxi/piste/foot/…` | rest | |
| **transit route subtotal** (bus, trolleybus, tram, subway, train, railway, ferry, funicular, light_rail, monorail) | **3,223** | 94.2% of all routes |
| Routes with ≥1 stop/platform-role member | 3,206 | 93.7% |
| Routes without any stop/platform-role member | 215 | 6.3% (all have other members) |
| `type=route_master` | **1,398** | 1,400 by type filter → 2 without `route_master=*`; values: bus 966, train 362, tram 33, subway 16, share_taxi 13, ferry 5, trolleybus 3; 3,005 member relation ids resolve to scanned route relations |
| `public_transport=stop_area` | **11,810** | 0 empty; member types: n 25,744 · w 882 · r 244; roles: stop 12,549, platform 12,051, blank 2,227, entrance 20, exit 10, entry 6 |
| `stop_area_group` | 78 | |

**Route relation contents (all route kinds).** Member types: w 661,324 · n 124,265 · r 342. Roles: blank 643,791 · stop 68,374 · platform 47,236 · forward 14,509 · stop_entry_only 2,718 · stop_exit_only 2,700 · platform_exit_only 1,811 · platform_entry_only 1,809 · link 1,218 · backward 827 · halt 396 · station 293. Route relations are large (dominated by road/track ways) — only route metadata (`ref`, `name`, `network`, mode) should ever be shipped.

**Stop membership.** 35,369 distinct node ids appear as members of any route relation; **23,490 of 26,417 anchor nodes (88.92%)** are referenced by a route relation (23,459 by a transit route); 2,927 (11.08%) are not. By primary kind referenced: stop_position 11,573, bus_stop 10,657, tram_stop 853, platform 284, rail_station 123. Metro entrances/stations are not route members by design (they appear in stop_area relations instead: 1,231 / 266).

**Stop areas.** 11,810 stop_area relations have 25,512 distinct node members and 882 distinct way members. 25,429 node members (99.67%) resolve to scanned anchor nodes, 852/882 way members (96.6%) to scanned point ways. Resolved anchor nodes by kind: stop_position 11,680 · bus_stop 10,705 · metro_entrance 1,231 · tram_stop 870 · platform 289 · metro_station 266 · train_station_entrance 247 · rail_station 140 · bus_station 1. Because `stop_area` links stop_position + platform + station/entrance, it is the better grouping source than name matching.

## 7. Duplicates and candidate stop clusters

**Exact-coordinate groups (all node anchors, lat/lon rounded to 5 dp ≈ 1.1 m): 4 groups / 8 nodes.** The 4 groups are: `Партизанская` (metro_station + stop_position, same coordinate), `Полежаевская` (metro_station + stop_position), `Соколиная Гора` (rail_station + stop_position), `2-й Тушинский проезд` (bus_stop + stop_position). 0 duplicate `stop_position` coordinate pairs outside these.

**Same-name ≤30 m pairs (surface stop node anchors; 24,320 named anchors): 16,834 pairs.**

| Kind pair | Pairs |
|---|---:|
| bus_stop ↔ stop_position | 12,711 |
| stop_position ↔ stop_position | 1,947 |
| bus_stop ↔ bus_stop | 689 |
| stop_position ↔ tram_stop | 394 |
| platform ↔ tram_stop | 388 |
| bus_stop ↔ tram_stop | 357 |
| tram_stop ↔ tram_stop | 187 |
| platform ↔ stop_position | 77 |
| bus_stop ↔ platform | 45 |
| platform ↔ platform | 39 |

**Union-find clusters (same normalised name + ≤30 m): 24,320 anchors → 11,014 clusters (13,306 fewer anchors).** Size histogram: 1 → 599, 2 → 9,103, 3 → 180, 4 → 979, 5 → 34, 6 → 82, 7 → 3, 8 → 14, 10 → 7, 11 → 1, 12 → 5, 14 → 3, 17 → 1, 18 → 2, 28 → 1. 23,721 anchors sit in multi-anchor clusters; 82.7% of clusters are simple pairs. Examples: `Улица Пожарского` (platform ↔ stop_position, 11.5 m), `66-й квартал Кунцева` (bus_stop ↔ stop_position, 7.6 m), `Поликлиника` (bus_stop ↔ stop_position, 9.8 m).

**How to read this (important):** the dominant `bus_stop ↔ stop_position` pairing is the normal PTv2 double representation of one stop (boarding point on the roadway + platform/sign on the sidewalk) — merge for display, do not render twice. But 1,947 same-kind stop_position pairs and 689 bus_stop↔bus_stop pairs are just as likely to be **opposite directions** sharing a name. Generic names (`Поликлиника` 210 uses, `Школа` 146) create large clusters (up to 28 anchors) that almost certainly merge distinct stops. **Never auto-merge on name alone**; use stop_area relations where available and treat this cluster pass only as a candidate/sanity check. The whole rule is a heuristic, not a ground-truth identity.

## 8. Tile coverage

Grid from `public/world/manifest.json`: 1,404 tiles (tx −19..16, tz −18..20), 1024 m. **1,122 tiles contain at least one anchor (79.91%)**; the remaining 282 are empty (periphery). The full compact per-tile table (1,122 entries, keys `me, ms, rs, te, bs, tr, bus, pn, sp, pw, w_*, all`) is in `tileCoverage.tiles`.

| Category | On-grid features | Tiles | Max / tile | Densest tiles (tx,tz:n) |
|---|---:|---:|---:|---|
| bus_stop (node) | 11,282 | 1,096 | 44 | (1,−8:44), (−12,−12:40), (8,8:36), (11,−6:35), (6,15:33) |
| stop_position (node) | 11,976 | 1,087 | 60 | (2,−3:60), (−12,−12:42), (1,−8:41), (8,8:38), (−4,1:36) |
| metro_entrance | 1,233 | 268 | 28 | (0,−1:28), (6,15:14), (6,0:13), (2,−3:13), (−5,−16:13) |
| metro_station | 267 | 204 | 4 | (0,−1:4), (−1,0:4), (1,−2:4), (2,1:3), (−5,0:3) |
| tram_stop | 882 | 166 | 17 | (−1,−4:17), (3,0:16), (3,1:15), (−8,−7:14), (−1,−3:13) |
| platform (node) | 304 | 105 | 13 | (−1,−4:13), (3,1:13), (4,−6:8), (4,4:7), (4,2:7) |
| train_station_entrance | 251 | 91 | 12 | (−6,0:12), (−5,−16:8), (−3,−3:7), (8,2:6), (−1,−7:6) |
| rail_station (node) | 180 | 155 | 4 | (2,−3:4), (−6,0:3), (−10,−15:3) |
| bus_station (node) | 7 | 7 | 1 | — |
| platform (way centroid) | 995 | 340 | 12 | (0,8:12), (1,3:12), (2,−3:10), (−10,−6:10), (−8,−7:10) |
| rail_station (way) | 17 | 15 | 2 | — |
| bus_station (way) | 5 | 5 | 1 | — |

Densest tiles by all anchors: (2,−3:116), (1,−8:104), (−12,−12:96), (6,15:83), (1,2:82), (8,8:82).

**Outside the grid: 35 node anchors** (29 stop_position, 6 bus_stop; 0 invalid coordinates; examples are in `tileCoverage.nodeAnchorsOutsideGridExamples`). These are PBF nodes beyond the manifest bbox (e.g. `Раздоры` tx=−20, `Красногорская` tx=−20, `Некрасовка` tx=19, `Петровское` tz=22, `СНТ «Высокое»` tx=−20) and are **not covered by the current world**. They are kept in class counts but excluded from tile metrics. Any integration must filter to the 1,404-tile grid and decide explicitly whether to drop or expand coverage for them.

## 9. Data quality findings (prioritised)

1. **Metro entrances are anonymous in practice.** 1,229 of 1,233 have no `name`; they have entrance `ref` (1,223) and sometimes `wheelchair` (628 tagged, 175 yes) and `level` (45). Do not render a name from the entrance node. Use the stop_area membership (1,231 entrances are stop_area members; 266 stations likewise) or the nearest station name — that join is a candidate, not yet built here.
2. **The "443 metro stations" figure is an alias artefact.** Search index: 443 `k=metro` items; 422 have `t`, 21 do not; distinct `n` 443, distinct `t` 422; unique coordinates **232**, exactly the 232 distinct OSM station names. Examples of alias duplication: `Aeroport` / `Аэропорт`. "74 within 3 km" is 74 search items; the OSM station nodes within 3 km are **47**. Prior audit hints in `docs/agent-reports/051-…` and `052-…` should be corrected when quoted as station counts.
3. **Name-based clustering over-merges generic names.** `Поликлиника` 210, `Школа` 146, `Детская поликлиника` 102 → clusters up to 28 anchors. Only 82.7% of clusters are pairs. Use `stop_area` (11,810) as the primary grouping; use name+30 m only as a candidate hint, and never merge same-kind pairs (1,947 stop_position↔stop_position, 689 bus_stop↔bus_stop, 187 tram_stop↔tram_stop) automatically — they are often opposite directions.
4. **35 anchors lie outside the tile grid** (29 stop_position, 6 bus_stop; 0.13%). They are kept in per-class counts but excluded from all tile metrics. Border-area stops therefore cannot be rendered without an extent decision.
5. **Relation tag gaps.** type filter finds 3,424 `type=route` vs 3,421 with a `route=*` value (3 missing); 1,400 vs 1,398 `type=route_master` (2 missing). 215 route relations (6.3%) have no stop/platform-role member. 2,927 anchors (11.1%) are not referenced by any route relation. 0 route relations are empty.
6. **Low attribute completeness on surface stops.** `wheelchair` present on 2.4% of bus stops; `route_ref` on 0.4%; `covered=yes` on 64 bus stops. `shelter=yes` (72.0%) and `bench=yes` (66.1%) are the only well-populated presence signals. Absence of a tag is not evidence of absence.
7. **Tag-class overlap can double-count.** 12,892 stop_position + 11,452 platform + 11,288 bus_stop classes cover only 26,417 distinct nodes; only 304 nodes have platform as primary kind. Any consumer must choose one record per entity and/or use primaryKindCounts for disjoint totals. 11,288 bus_stop nodes are mostly also `public_transport=platform`.
8. **Metro stop positions are not stations.** 541 `public_transport=stop_position` nodes have `railway=stop` + `subway=yes` (metro stop positions), 467 more have `railway=stop` without subway; they are counted in stop_position (mode `rail+subway` / `rail`). Only 267 nodes are metro stations.
9. **Exact-coordinate collisions are rare** (4 groups, 8 nodes, §7) and all are cross-class (station/rail + stop_position, bus_stop + stop_position). No duplicate stop_position coordinates.
10. **Snapshot limits.** The extract header timestamp is 2026-12-19 (BBBike Moscow PBF); OSM is crowd-sourced and incomplete. Counts describe this file only and do not prove real-world installations or service.

## 10. Candidate integration spec (post-gate proposal only)

**Nothing in this section is implemented.** It is a candidate contract for the enrichment schema / loader owner; this task wrote no tile, loader, search or renderer file.

**Recommended tile field: optional `transit` array on RawTile v1** (additive; old tiles without it remain valid). Proposed point record:

| Field | Type | Meaning |
|---|---|---|
| `id` | string | `"osm:n<node-id>"` or `"osm:w<way-id>"` (stable source id) |
| `k` | enum | `metro_entrance` \| `metro_station` \| `bus_stop` \| `tram_stop` \| `stop_position` \| `platform` \| `bus_station` \| `rail_station` |
| `x`, `z` | number | world metres (east, south) from `crs.lonlat_to_world`; round to 0.1 m |
| `n` | string \| null | OSM `name` (Cyrillic as mapped) — must be null for the 1,229 unnamed entrances |
| `r` | string \| null | `ref` or `local_ref` (entrance number, stop ref) |
| `m` | string[] | modes subset: bus, tram, trolleybus, subway, rail |
| `s`, `w` | 0/1 | `shelter=yes` / `wheelchair=yes` (surface stops); 0 when untagged |
| `ids` | string[] | source ids merged into this record when clustering (recommended) |

**Placement.** `tx = floor(x / 1024)`, `tz = floor(z / 1024)` with the existing CRS. Tile record should be emitted only for the 1,404-tile grid; 35 outside-grid anchors must be filtered (or a coverage decision taken separately).

**Suggested slices**

- **P0 — metro entrances + stations.** 1,233 `metro_entrance` nodes + 267 `metro_station` nodes (232 names, 242 `name:en`; 138/47 within 3 km). This is a real, named, dense layer and directly fills the v1 gap "no metro entrance detail". Use `ref` and `wheelchair` for entrance detail; resolve parent station via stop_area (membership exists for 1,231/266). Do not repeat the averaged same-name station point as a substitute for entrance geometry.
- **P1 — surface stops as clusters.** 11,288 `highway=bus_stop` + 882 `railway=tram_stop` display anchors plus 12,005 stop positions; merge representations by stop_area first, then name+30 m only for candidate review. Surface stop names exist for ~99%; use them for labels/search after the cluster merge.
- **P2 — platforms + route labels.** 995 platform ways (centroid only for now; polygon geometry could come later), and route `ref`/`name`/mode from 3,223 transit relations for line labels. OSM has **no timetable/schedule**, only route membership; do not claim schedules or use route relations as a navigation graph without validation.

**Dedupe rule for rendering.** Emit one record per stop cluster (not per tag carrier): union of the 16,834 same-name ≤30 m pairs reduced 24,320 names to 11,014 clusters; the primary merge is bus_stop ↔ stop_position. Keep the platform/bus_stop node as the display anchor and stop_position as boarding point. Prefer `stop_area` membership over name matching. Never merge cross-direction same-kind pairs on name alone; never merge on generic names.

**Budget.** Observed maxima per tile: stop_position 60, bus_stop 44, metro_entrance 28, tram_stop 17, platform node 13, platform way 12. A deterministic cap (e.g. sort by numeric OSM id, keep 64 surface stop clusters / 24 metro entrances per tile, record the omitted count per tile) would fit within observed maxima; central tiles (2,−3: 116 anchors; 1,−8: 104) would be capped — choose the cap explicitly and log it.

**Loader constraints.** Optional field must be tolerated by old tiles and old loaders; no per-frame fetch; reuse the existing tile streaming path; do not ship raw relation membership (route relations hold 661,324 way members and 124,265 node members); source attribution stays ODbL / © OpenStreetMap contributors. Do not overwrite the v1 `search.json` metro entries until the replacement is reviewed (443 alias entries vs 232 names).

**Risks / open items:** entrance→station join not yet built; stop_area per-area mapping not exported; 35 out-of-grid anchors; generic-name clustering risk; sparse wheelchair/route_ref attributes; PBF snapshot age.

## 11. JSON map and self-checks

`data/enrichment/osm_transit.json` top-level keys:

| Key | Contents |
|---|---|
| `schema`, `generated_at_utc`, `task`, `input`, `method`, `universe` | provenance and method |
| `tagCensus` | node/way value census for the scanned keys |
| `nodeClasses`, `wayClasses` | overlapping class + disjoint primary-kind counts |
| `nodeQuality`, `wayQuality`, `stopPositionModes`, `platformNodeModes`, `busStopNodeModes` | tag coverage per class |
| `metro` | entrance/station counts, 232 station-name list, top entrance names, 3 km counts |
| `duplicates` | exact-coordinate groups, same-name ≤30 m pairs, union-find clusters |
| `routes`, `stopAreas` | route/route_master/stop_area counts, member roles, resolution |
| `names` | top 30 stop names, 5,074 distinct count, top entrance names |
| `tileCoverage` | grid, category metrics + top tiles, 1,122-tile compact table |
| `reconciliation` | 443 search-item alias analysis, prior hints |
| `candidateIntegration`, `caveats` | proposal and limitations |
| `validation` | 11 arithmetic invariants, all true |

`validation.checks`: primary-kind sum = 26,417; class counts cover primary kinds; route sums; type-filter diffs 3 and 2; node on-grid + outside + invalid = total; tile-table sum = node on-grid + way centroids; cluster arithmetic; stop-area resolution bound; unique anchor ids; station-name sum = 267. `validation.allChecksPass = true`.

## 12. Sources

- Input extract: [BBBike Moscow](https://download.bbbike.org/osm/bbbike/Moscow/) — `Moscow.osm.pbf`, header 2026-12-19, SHA-256 in §2. [BBBike](https://bbbike.org/).
- OpenStreetMap data © OpenStreetMap contributors, ODbL 1.0: [copyright](https://www.openstreetmap.org/copyright), [ODbL](https://opendatacommons.org/licenses/odbl/).
- OSM tag semantics: [Public transport](https://wiki.openstreetmap.org/wiki/Public_transport), [Key:public_transport](https://wiki.openstreetmap.org/wiki/Key:public_transport), [stop_position](https://wiki.openstreetmap.org/wiki/Tag:public_transport%3Dstop_position), [platform](https://wiki.openstreetmap.org/wiki/Tag:public_transport%3Dplatform), [highway=bus_stop](https://wiki.openstreetmap.org/wiki/Tag:highway%3Dbus_stop), [railway=tram_stop](https://wiki.openstreetmap.org/wiki/Tag:railway%3Dtram_stop), [railway=subway_entrance](https://wiki.openstreetmap.org/wiki/Tag:railway%3Dsubway_entrance), [railway=station](https://wiki.openstreetmap.org/wiki/Tag:railway%3Dstation), [amenity=bus_station](https://wiki.openstreetmap.org/wiki/Tag:amenity%3Dbus_station), [route](https://wiki.openstreetmap.org/wiki/Relation:route), [route_master](https://wiki.openstreetmap.org/wiki/Relation:route_master), [stop_area](https://wiki.openstreetmap.org/wiki/Tag:public_transport%3Dstop_area), [Key:shelter](https://wiki.openstreetmap.org/wiki/Key:shelter), [Key:wheelchair](https://wiki.openstreetmap.org/wiki/Key:wheelchair), [Key:route_ref](https://wiki.openstreetmap.org/wiki/Key:route_ref).
- Repo context used: `data/processed/stats.json` (v1 counts, 443 search metro), `public/world/manifest.json` (tile grid), `public/world/search.json` (reconciliation only), `tools/geo/build_world.py` (`is_metro_station_tags`), `tools/geo/crs.py` (projection), `docs/agent-reports/051-bus-stops-and-public-transport-infrastruct.md`, `docs/agent-reports/052-moscow-metro-entrances.md` (prior audit hints being reconciled).
