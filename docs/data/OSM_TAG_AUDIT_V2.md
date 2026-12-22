# OSM building-tag audit v2 (D01)

**Task:** task-1 / D01 OSM building-tag audit — BIKE MOSCOW 2.0, Phase 0A (data only; graphics frozen).
**Owner:** d01-osm-audit. **Date:** 2026-12-22. **Status:** complete.
**Inputs:** `data/raw/Moscow.osm.pbf` and `data/processed/stats.json`.
**Artifacts:** `tools/geo/enrich/audit_osm_tags.py` → `data/enrichment/osm_tag_counts.json` (62,442 bytes, SHA-256 `8c4e0ce60310a445da81494f8c92f18883a9a0accbf9e6296495179f3debd041`) and this document.

This is a **raw tag-presence audit**. Every count is element-level: an OSM element carrying the key counts once, whatever the value. A mapped value is not a survey measurement; format validation flags anomalies only.

---

## 1. Headline results

- Extract totals: **5,192,330 nodes, 1,101,606 ways, 118,069 relations** (1,545,952 tagged elements).
- **199,956 building outline features** = 186,129 ways with `building=*` (non-`no`) + 13,827 relations. Plus **30,473 building:part features** (12,813 ways + 17,660 relations) → **230,029 unique building-tagged features**. Overlap of outline+part features: 400.
- The eight MASTER_GOAL_V2 §6 prior hints are **reproduced exactly (8/8)** on the `building_tag_any` scope: all `building=*` ways and relations including `building=no`, excluding `building:part`-only features. The cleaner `building_outlines` scope (as used by the pipeline) matches 7/8; `addr:housenumber` is 123,310 vs the 123,311 hint because one `building=no` way (way/984821865) carries an address.
- Pipeline reconciliation is closed and **8/8 cross-checks pass** against `data/processed/stats.json`: 199,956 raw outlines → **199,891 area objects** → 201,048 outer rings → **198,951 exported building records** (99.50% of raw outline features). The 1,157 extra rings come from multi-ring relation areas.
- The richest attributes are `building:levels` (121,718 profiles, 52.9%), `addr:housenumber` (123,653, 53.8%), `roof:shape` (46,490, 20.2%), `start_date` (30,799, 13.4%), `building:colour` (32,708, 14.2%), `roof:colour` (28,240, 12.3%), `building:material` (26,437, 11.5%), `design:ref` (23,225, 10.1%), `building:architecture` (2,754, 1.2%). **`height` is only 15,226 profiles (6.6%)** — measured height is rare and must not be treated as typical.
- **The current tile export discards all of this except height-derived data.** A sampled `public/world/tiles/*.json` building record has only `p` (ring), `h` (height), `s` (style) and optional `n`; there is no source id, no `building:part` geometry, no addr/roof/material/colour/architecture attributes. This is an extraction/schema gap for D02/D03/D18.
- Format quality is generally good: 99.09% of `building:colour` and 99.65% of `roof:colour` values are parseable hex/named colours; 99.92% of `roof:shape` values fall in the standard vocabulary; 30,697 of 30,799 `start_date` values (99.67%) contain a 4-digit year (1500–2029).
- Known data defects / caveats: **17 building multipolygon relations** with tags did not yield an area object in the build (not explained by missing outer members; tag-only audit cannot name them); **32 closed building ways are also outer members of building multipolygons**, giving ~32 likely duplicate relation-area records (point-in-time tag/id count, no geometric dedupe yet); **`addr:flats` (43,103) and most address suffixes live on standalone nodes**, not on building footprints; **88,742 entrance nodes** exist but only 91 carry `addr:housenumber`.

---

## 2. Input and reproducibility

| item | value |
|---|---|
| File | `data/raw/Moscow.osm.pbf` (85,994,364 bytes) |
| SHA-256 | `518ee6f002a93324cbbc4e457eae3a77f2bd9b0904de2c647cfa0a81d1d293c9` |
| Header timestamp | `2026-12-19T00:00:00Z` (osmosis_replication_timestamp) |
| Header generator | `https://download.BBBike.org` |
| Header bbox | lon 37.322–37.881, lat 55.566–55.916 |
| Multiple object versions | false |
| Stats cross-check | `data/processed/stats.json` generated `2026-12-22T11:59:41Z` |
| Tooling | Python 3.11.5, pyosmium 4.4.0 (`osmium.SimpleHandler`, single pass, no locations index) |
| Runtime | 137.1 s; scan command below |

`data/enrichment/osm_tag_counts.json` stores no wall-clock time and is deterministic for these inputs. The script prints its own output SHA-256. Rebuild:

```bash
.venv/bin/python tools/geo/enrich/audit_osm_tags.py     --pbf data/raw/Moscow.osm.pbf     --out data/enrichment/osm_tag_counts.json --strict
```

`--strict` exits 1 if any stats.json cross-check fails. The run recorded here printed `pipeline crosscheck: PASS (8/8 checks)` and `prior hints: exact_match_on_building_tag_any_including_no (8/8 exact)`.

---

## 3. Scope definitions and totals

| scope | definition | count |
|---|---|---:|
| `building_outline_ways` | way with `building=*`, value not `no` | 186,129 |
| `building_outline_relations` | relation with `building=*`, value not `no` | 13,827 |
| `building_outlines` | union of the two | 199,956 |
| `building_part_ways` | way with `building:part=*` | 12,813 |
| `building_part_relations` | relation with `building:part=*` | 17,660 |
| `building_parts` | union of the two | 30,473 |
| `building_profiles` | `building_outlines` ∪ `building_parts` | 230,029 |
| `all_elements` | every tagged node, way and relation | 1,545,952 |

Other raw counts: ways with a `building` key 186,134 (5 of them `building=no`); relations with a `building` key 13,828 (1 `no`); **1,288 nodes** carry a `building` key — overwhelmingly non-polygon objects: kiosk 655, yes 245, service 112, gazebo 51, house 51, bunker 40, industrial 18, guardhouse 17, roof 17, chapel 12, … (nodes are not counted as building outlines).

---

## 4. Prior hints reconciliation (MASTER_GOAL_V2 §6)

Hints are from the §6 "A. Extract local evidence first" table. All values are 0-delta when the six `building=no` features are included (`building_tag_any`); the stricter outline scope differs on one tag only.

| tag | prior hint | outline ways | outline rels | building_outlines | building=no contribution | building_tag_any | delta |
|---|---:|---:|---:|---:|---:|---:|---:|
| addr:housenumber | 123,311 | 112,360 | 10,950 | 123,310 | 1 | **123,311** | 0 |
| roof:shape | 37,921 | 33,196 | 4,725 | 37,921 | 0 | **37,921** | 0 |
| start_date | 30,592 | 27,900 | 2,692 | 30,592 | 0 | **30,592** | 0 |
| building:colour | 27,832 | 24,314 | 3,518 | 27,832 | 0 | **27,832** | 0 |
| roof:colour | 23,534 | 20,250 | 3,284 | 23,534 | 0 | **23,534** | 0 |
| building:material | 22,583 | 19,654 | 2,929 | 22,583 | 0 | **22,583** | 0 |
| design:ref | 22,015 | 21,219 | 796 | 22,015 | 0 | **22,015** | 0 |
| building:architecture | 2,703 | 2,088 | 615 | 2,703 | 0 | **2,703** | 0 |

**Verdict:** `exact_match_on_building_tag_any_including_no` (8/8); `building_outlines` alone is 7/8. The single missing record is **way/984821865** (`building=no`, `addr:housenumber=24`, Ореховый бульвар, Москва, 115573). No other hint tag appears on the six `building=no` features.

The hint scope **excludes `building:part`-only features and does not include nodes**: `building_profiles` and `all_elements` columns in the next table show how much a broader scope would add (e.g. roof:shape 46,490 / 46,744; building:architecture 2,754 / 2,760).

---

## 5. Target field counts by scope

Columns: OW = outline ways, OR = outline relations, OUT = building_outlines, PW = part ways, PR = part relations, PARTS = building_parts, PROF = building_profiles, ALL = all tagged elements.

| field | OW | OR | OUT | PW | PR | PARTS | PROF | ALL |
|---|---:|---:|---:|---:|---:|---:|---:|---:|
| addr:housenumber | 112,360 | 10,950 | 123,310 | 322 | 183 | 505 | 123,653 | 137,027 |
| roof:shape | 33,196 | 4,725 | 37,921 | 3,791 | 4,910 | 8,701 | 46,490 | 46,744 |
| start_date | 27,900 | 2,692 | 30,592 | 139 | 142 | 281 | 30,799 | 36,673 |
| building:colour | 24,314 | 3,518 | 27,832 | 2,698 | 2,251 | 4,949 | 32,708 | 32,896 |
| roof:colour | 20,250 | 3,284 | 23,534 | 2,657 | 2,111 | 4,768 | 28,240 | 28,396 |
| building:material | 19,654 | 2,929 | 22,583 | 1,939 | 1,976 | 3,915 | 26,437 | 26,598 |
| design:ref | 21,219 | 796 | 22,015 | 1,020 | 202 | 1,222 | 23,225 | 23,507 |
| building:architecture | 2,088 | 615 | 2,703 | 25 | 41 | 66 | 2,754 | 2,760 |
| height | 2,474 | 589 | 3,063 | 5,101 | 7,121 | 12,222 | 15,226 | 27,627 |
| min_height | 10 | 23 | 33 | 3,845 | 4,301 | 8,146 | 8,176 | 8,346 |
| building:levels | 93,109 | 10,263 | 103,372 | 7,633 | 11,069 | 18,702 | 121,718 | 122,939 |
| building:part | 180 | 220 | 400 | 12,813 | 17,660 | 30,473 | 30,473 | 30,478 |
| building:use | 376 | 46 | 422 | 12 | 2 | 14 | 435 | 438 |
| roof:levels | 2,126 | 214 | 2,340 | 72 | 53 | 125 | 2,464 | 2,486 |
| roof:height | 274 | 100 | 374 | 1,912 | 2,368 | 4,280 | 4,646 | 4,652 |
| roof:material | 20,056 | 3,288 | 23,344 | 1,613 | 1,372 | 2,985 | 26,270 | 26,395 |
| entrance | 5 | 1 | 6 | 0 | 0 | 0 | 6 | 88,765 |
| **facade:* (any facade key)** | 133 | 7 | 140 | 126 | 0 | 126 | 266 | 268 |

All_elements includes 88,742 entrance nodes and standalone address nodes; that is why its `entrance` and `addr:housenumber` counts exceed the profile scope. Profile shares (% of 230,029): building:levels 52.91, addr:housenumber 53.76, roof:shape 20.21, building:colour 14.22, start_date 13.39, roof:colour 12.28, building:material 11.49, roof:material 11.42, design:ref 10.10, height 6.62, min_height 3.55, roof:height 2.02, building:architecture 1.20, roof:levels 1.07, building:use 0.19, facade any 0.12.

---

## 6. Value distributions (`building_profiles` scope)

- **`building`** (top): yes 88,933; apartments 35,661; service 12,989; house 11,485; industrial 7,344; garages 7,253; office 5,008; retail 4,993; commercial 3,422; roof 2,966; detached 2,280; kindergarten 2,180; school 2,158; construction 1,608.
- **`roof:shape`** (44 distinct, 46,490 total): flat 24,824; hipped 8,513; gabled 6,603; skillion 3,548; round 1,052; pyramidal 585; many 318; dome 205; quadruple_saltbox 154; mansard 149; onion 145; gambrel 89; mixed 50; saltbox 46; half-hipped 44.
- **`building:architecture`** (43 distinct, 2,754): stalinist_neoclassicism 1,242; neoclassicism 676; constructivism 433; art_nouveau 142; neo-gothic 39; baroque 25; brutalist 22; postconstructivism 21; classicism 19; contemporary 17; empire 15; constructivism;rationalism 13; eclectic 13; pseudo-russian 11.
- **`building:material`** (131 distinct, 26,437): brick 9,055; plaster 6,701; concrete 2,814; metal 2,718; metal_plates 1,320; porcelain_stoneware 1,143; glass 612; cement_block 409; wood 390; vinyl 319; marble 267; granite 168.
- **`roof:material`** (52 distinct, 26,270): tar_paper 13,156; metal 11,142; concrete 335; glass 314; zinc 300; roof_tiles 272; slate 208; brick 189; plastic 84; marble 72; copper 40.
- **`building:use`** (20 distinct, 435): residential 381; commercial 19; religious 5; service 4; office 3; retail 3; school 2; apartments 2; sport 2; storage 2; industrial 2; museum 2.
- **`roof:levels`** (2,464): 0 → 1,469; 1 → 763; 5 → 116; 2 → 53; 3 → 24; 8 → 8; 6 → 7; 4 → 5.
- **`building:levels`** top: 1 → 40,325; 2 → 17,162; 5 → 12,313; 3 → 9,750; 9 → 6,613; 4 → 5,938; 12 → 4,986; 14 → 3,081; 17 → 3,022; 16 → 3,009. Median 3, p90 16.
- **`start_date`** top years: 1960 → 1,208; 1962 → 1,088; 1961 → 1,023; 1959 → 998; 1963 → 988; 1966 → 971; 1965 → 956; 1964 → 927; 1967 → 861; 1958 → 843; 1968 → 840; 1969 → 803; 1970 → 770; 1971 → 700; 1972 → 692.
- **`design:ref`** (1,232 distinct, 23,225 total) top: II-18-01/12 1,200; II-18-01/МИ вариант «Б» 672; И-209А 619; 1-511-4/М 534; П3-2/16 432; II-68-01/16Ю-2/78 421; 1-511-3/М 397; II-14 343; П44-1/17 тип 1 340; 1-515-4/М 303; Башня Вулыха 303; II-68-01/16Ю 290; II-49-04/Ю вариант «Д» 289; СМ-6 274; 1-410 268; II-14-33 239; П43/16 230; 1-515-04/9ЮЛ 226; 1-510-4/М23 212; 1-410-9 210.
  Every MASTER_GOAL §6 family appears in the top 20 raw values (II-18, 1-511, И-209А, П3, II-68, П44, II-14, 1-515, II-49, СМ-6). Values mix Cyrillic and Latin characters, variant text, section counts and semicolon lists (e.g. `П3-1/16;П3-2/16` 105; `П44Т-1/17 тип 1` 192) — **do not collapse subseries/variants**; normalization belongs to D02/D10/D11.

Full value tails and top-N lists are in the JSON (`value_distributions.fields.*`; `truncated` flags say whether a tail exists).

---

## 7. Validation: units, dates, colours

### 7.1 Numeric fields (`building_profiles`)

No explicit metre units were found in any numeric value (`with_unit` = 0 for all seven fields); heights are bare numbers in metres by OSM convention.

| field | present | numeric | list/range | other | min | max | median | non-positive | notes |
|---|---:|---:|---:|---:|---:|---:|---:|---:|---|
| height | 15,226 | 15,223 | 2 | 1 | −0.2 | 540 | 14 | 10 | other `*` ×1; 402 values >100 |
| min_height | 8,176 | 8,176 | 0 | 0 | −0.35 | 523.86 | 12.5 | 203 | 146 >100 |
| building:levels | 121,718 | 121,694 | 18 | 6 | −1 | 96 | 3 | 39 | other: ```, `3А`, `нет`; 85 non-integer |
| roof:levels | 2,464 | 2,464 | 0 | 0 | 0 | 26 | 0 | 1,469 | zero is the normal "no roof storey" value |
| roof:height | 4,646 | 4,646 | 0 | 0 | −5 | 248.3 | 1 | 552 | 40 >100 |
| building:min_level | 2,099 | 2,099 | 0 | 0 | 0 | 75 | 3 | 11 | |
| building:flats | 28,485 | 28,483 | 1 | 1 | 1 | 2,425 | 108 | 0 | other `office` ×1 |

Anomalies to fix before trusting per-building inference: negative heights/min_heights, negative building:levels, out-of-range `building:flats` (max 2,425) and the handful of non-numeric values. `roof:levels=0` and `min_height=0` (194) are common and should not be treated as missing/error.

### 7.2 `start_date` (30,799 values)

| class | count |
|---|---:|
| year only (YYYY) | 28,973 |
| ISO date (YYYY-MM-DD) | 1,445 |
| list or range | 239 |
| century text (C17 / late C18 / XVII …) | 67 |
| decade (e.g. 1680s) | 38 |
| year embedded in text (e.g. 2024 Q2) | 24 |
| year-month | 13 |

30,697 values (99.67%) contain a 4-digit year in 1500–2029; 102 do not. Min year 1505, max 2027. Values outside the range and odd forms need review, e.g. `1487..1488` (2), `1488` (2), `1495..1499` (2), `1425` (1), `1480s` (1), `1485;1783` (1). No-year values are mostly century text (`C17` 14, `C19` 9, `late C18` 7, …) plus non-century oddities such as `3006` (1). Century/range values need a documented interval parser; do not force them to a point year.

### 7.3 Colours

"Valid" = `#rgb`/`#rrggbb` hex or a name in the built-in CSS/OSM colour vocabulary; it is a heuristic flag, not a claim that another spelling is wrong.

| field | present | valid | valid % | invalid | multi-colour | case variants | hex parts | named parts |
|---|---:|---:|---:|---:|---:|---:|---:|---:|
| building:colour | 32,708 | 32,411 | 99.09% | 297 | 11,748 | 9 | 3,441 | 42,577 |
| roof:colour | 28,240 | 28,140 | 99.65% | 100 | 30 | 43 | 2,196 | 25,975 |

Top invalid `building:colour` values: `ligthgrey` 25, `FE4573` (no `#`) 23, `ligthgreen` 9, `rose` 9, `drown` 8, `white'blue` 6, `greu` 5, `light_green` 4, `ligthblue` 4, `blak` 3, `blue:grey` 3, `browm` 3. Top invalid `roof:colour`: `8f8b8c` (missing `#`) 71, `#453С3E` (Cyrillic С) 4, `light-grey` 4, `light_gray` 3, `rgey` 2, `20` 1, `9B9F89` 1. Multi-colour values (`white;blue` 1,090 etc.) are first-class evidence, not invalid; normalise conservatively and keep order.

### 7.4 `roof:shape` and other enumerations

`roof:shape`: 44 distinct; 46,451 (99.92%) recognised in the common OSM wiki vocabulary subset; 39 records in 16 unusual values: `plants` 13, `2 faces (pitched)` 4, `slate` 4, `20` 2, `five_aisled` 2, `hipped;flat` 2, `roof_tiles` 2, `round_gabled` 2, … Treat these as unresolved/other, not as flat.

Distinct-value counts for other enums: building:architecture 43, building:material 131, roof:material 52, building:use 20. Case duplicates exist in architecture (`Structuralism` 1 vs `constructivism` 433, `kitch` 6 vs `kitsch` 1 etc.) — normalization is needed but must not merge distinct styles blindly.

---

## 8. Address, entrances, facade tags

### Address (building profiles vs all elements)

Top profile keys: `addr:housenumber` 123,653; `addr:street` 114,839; `addr:city` 36,460; `addr:postcode` 20,666; `addr:country` 18,619; `addr:place` 9,107; `addr:region` 2,738; `addr:subdistrict` 896; `addr:suburb` 760; `addr:housenumber2` 576; `addr:street2` 513; `addr:quarter` 219; `addr:full` 172; `addr:unit` 81; `addr:district` 74; `addr:floor` 7. **42 distinct** `addr:*` keys on profiles (top 40 in JSON).

All-elements: `addr:housenumber` 137,027; `addr:street` 128,276; **`addr:flats` 43,103**; `addr:city` 42,585; `addr:postcode` 25,015; `addr:country` 19,800; `addr:place` 9,471; `addr:floor` 4,506; `addr:region` 2,968. **`addr:flats` is only 6 on building profiles** — address suffixes (flats, floor) mostly live on standalone address nodes and need a spatial join (D05/D06) to attach to a building. Building-level suffix fields (`addr:housenumber2` 576, `addr:street2` 513) are rare.

### Entrances

**88,742 entrance nodes** (88,765 `entrance` tags across all elements: +22 ways, +1 relation). Values: staircase 60,517; yes 18,033; main 5,200; service 2,236; shop 1,076; home 695; emergency 434; exit 302; garage 83; entrance 72; secondary 31; basement 16; office 14; gate 11; parking 9; no 7. There are 4 legacy `building=entrance` nodes and 15,759 nodes with `door=*`.

Only **91** entrance nodes have `addr:housenumber`, **128** have `addr:street`, **2,442** have `level` or `indoor`. Only 6 building profiles carry an `entrance` tag. So entrance points are plentiful but are **not linked to any building** (no spatial join was done here; that is a D03/D18 task).

### Facade tags

No single standard key: the 266 profiles with any facade-ish key use `building:facade:colour` 210, `building:facade:color` 48 (US spelling!), `building:facade:material` 10. All elements: 268 records, same three keys (212 / 48 / 10). Top facade colour values: `#D4C9A5` 76, `#B55E5E` 52, `#EDEDED` 20, `#BAB5AD` 10, `#E1E8E8` 9, `red` 9; facade material mostly `brick` 6. Treat as a tiny, non-standard layer; do not present it as a survey.

---

## 9. Relation reconciliation and unique features

### Outline feature → exported record

| step | count | evidence |
|---|---:|---|
| raw building outline features (ways + relations, excluding `no`) | 199,956 | 186,129 + 13,827 |
| − open (non-closed) building ways | −7 | 186,129 − 186,122 closed |
| − non-multipolygon outline relations | −41 | building 34, building:part 4, collection 1, missing type 2 |
| − multipolygon relations without an assembled area | −17 | 13,786 multipolygon − 13,769 `areasFromRelations` |
| = area objects in `stats.json` | **199,891** | 186,122 ways + 13,769 relations |
| outer rings processed | 201,048 | 199,891 + 1,157 extra rings (multi-ring relation areas) |
| − rings below 12 m² (`tooSmallDropped`) | −2,097 | 201,048 − 2,097 = 198,951 |
| **exported building records** | **198,951** | `stats.json: counts.buildings` (99.50% of raw outlines) |

Derived relation geometry: 14,926 assembled relation outer rings = 201,048 − 186,122, i.e. 1,157 more rings than the 13,769 relation area objects. The 63,789 `outer` role members are **member ways/segments** (distinct 58,108; 5,591 reused across relations), not rings. 1,770 inner-role members exist; pipeline notes say building holes are dropped (RawBuilding has no hole field).

**8/8 cross-checks against `stats.json` pass** (see `pipeline_crosscheck.checks` in JSON): closed ways = areasFromWays; areas sums; outline identity; multipolygon identity; outerRings−tooSmall=total; height source sum; building=no skip 5.

### Building parts and overlaps

- 30,473 `building:part` features: 12,813 ways + 17,660 relations; relation types: multipolygon 17,657, building 2, building:part 1.
- 400 features carry both `building` and `building:part` (180 ways, 220 relations). Unique tagged features = 199,956 + 30,473 − 400 = **230,029**.
- 2,156 `type=building` relations exist (3D building relations): member roles part 15,978, outline 2,224, contains 269, entrance 169, edge 15, ridge 15, outer 5, buildingpart 4; member types way 8,846, relation 9,261, node 594. This is a large, already-mapped 3D structure that the current pipeline does not use.
- Building-tagged nodes: 1,288 (kiosk 655, yes 245, service 112, gazebo 51, house 51, bunker 40, …). They are points, not footprints; the pipeline ignores them.

### Likely duplicates (tag/id evidence only — no geometric dedupe)

- 35 building multipolygon outer way refs are themselves tagged `building`; **32 of them are closed building ways**, affecting **22** building multipolygon relations. Such a way yields both a way area and a relation area → about **32 duplicate relation-area records** (32 outer occurrences). After id-level dedupe the export would be ≈ **198,919** (198,951 − 32), i.e. 0.016% of records. **build_world.py has no duplicate check; D03/D18/D20 should confirm geometrically.**
- `building:part` features are not deduped against outlines beyond the 400 id overlaps; parts inside a building are a separate layer, not duplicates.

### Unresolved

- **17 multipolygon outline relations** do not appear in the pipeline's 13,769 relation area objects. They are **not** zero-outer relations (0 zero-outer); the likely cause is osmium AreaManager ring assembly (unclosed/invalid member rings), which needs the area-manager pass to name. The accounting identity still balances exactly (outline total = areaObjects + 7 open ways + 41 non-multipolygon relations + 17 unresolved). Hand to D03/D20.
- Spatial joining of entrance nodes, standalone address nodes (`addr:flats` etc.) and building parts to outlines was **not** done in this audit.

---

## 10. Export/schema gap (why this matters for Phase 0A)

A sampled `public/world/tiles/11_-7.json` building record is `{p: ring, h: height, s: style, n?: name}` only. `build_world.py` reads only geometry, `height`/`min_height`/`building:levels` (for height), and style heuristics (name/include plus region); it stores no OSM type/id, no address, no roof/facade/material/colour/architecture, no `start_date`, no `building:part` geometry, no `building:use`, no entrances. The prior Phase 0A requirement ("retain stable source identifiers", "retain raw and normalized values") is therefore **not met by the current export** — this audit quantifies what is available to extract: 230,029 profile features, of which 198,951 building records are exported geometry; 30,473 part features currently unexported; ~12 attribute fields with 30k–120k values each.

Recommended next steps:
- **D02/D10/D11/D12:** consume `value_distributions.fields.design:ref` top list and raw 1,232 distinct values; maintain Cyrillic/Latin, variant suffixes, section counts; do not merge П44 with П44Т or П3 with П-3.
- **D03/D18:** add stable `(osm_type, osm_id)` source ids and attribute columns to extraction; include building:part features and `type=building` relations; add geometric dedupe for the 32 closed-way/relation duplicates and resolve the 17 relation gaps; spatially join entrance nodes / addr nodes.
- **D20:** rebuild from the PBF + stats via the command above; compare the JSON SHA-256 and all 8 cross-checks; treat 17 unresolved relations and 32 duplicates as open items, not as clean PASS.

---

## 11. Sources and limitations

- `MASTER_GOAL_V2.md` §6 (prior hints; "recompute on the current extract"; OSM tag list; design:ref reference).
- `data/processed/stats.json` (pipeline counts, generated 2026-12-22T11:59:41Z); `tools/geo/build_world.py` (area handling, schema, no dedupe/source ids).
- OpenStreetMap Wiki: [RU:Key:design:ref](https://wiki.openstreetmap.org/wiki/RU:Key:design:ref) (rev. 2692602, fetched 2026-12-22 — "тег design:ref предназначен для обозначения типовых серий зданий; значения подбираются в соответствии с официальными названиями серий"); [Key:roof:shape](https://wiki.openstreetmap.org/wiki/Key:roof:shape) (rev. 3105297, fetched 2026-12-22 — roof shape values, de facto).
- Not established here: survey accuracy of any tag, tag age/check date, per-district breakdown, or geometric truth of duplicates. Counts are for the current extract only (PBF timestamp 2026-12-19; no multiple versions). Colour/roof-shape validation vocabularies are heuristic subsets, not normative checklists.
- `data/enrichment/osm_tag_counts.json` is the machine-readable source of every number above; `tools/geo/enrich/audit_osm_tags.py` is the reproducible producer.
