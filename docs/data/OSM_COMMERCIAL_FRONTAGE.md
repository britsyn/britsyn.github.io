# OSM commercial frontage, entrances and address points — Phase 0A audit

**Task:** task-35 · **Agent:** osm-commercial · **Phase:** 0A (graphics frozen)  
**Snapshot:** 2026-12-22 (Europe/Moscow); `generated_at_utc` 2026-12-22T14:20:16Z  
**Machine-readable evidence:** [data/enrichment/osm_commercial.json](../../data/enrichment/osm_commercial.json)  
**Reproducible script:** [tools/geo/enrich/audit_commercial.py](../../tools/geo/enrich/audit_commercial.py)  
**Input:** [data/raw/Moscow.osm.pbf](../../data/raw/Moscow.osm.pbf) — 85,994,364 B, SHA-256 `518ee6f002a93324cbbc4e457eae3a77f2bd9b0904de2c647cfa0a81d1d293c9`, OSM timestamp **2026-12-19T00:00:00Z**, header bbox 37.322–37.881 E / 55.566–55.916 N (same extract verified in [INPUT_INTEGRITY.md](INPUT_INTEGRITY.md)).

> **Verdict — usable, with explicit gaps.** The PBF contains **76,676 unique commercial-core features** on nodes and ways (shop ∪ food/drink ∪ office), **88,764 entrance features** and **125,590 address points**. **83.99%** of commercial-core features carry a name, but only **10.25%** carry `level` and **2.95%** carry `building:levels`; floor data must not be treated as complete. **86.13%** of commercial-core features fall inside one of **111** assembled `admin_level=8` district polygons; the unassigned 10,633 are kept separate. **1,150 of 1,404** world tiles contain at least one commercial-core feature. No tile, loader or renderer data was changed.

## 1. Scope and method

This is a read-only tag audit of the current BBBike Moscow OSM extract. It does not assemble shop geometry and does not export game data. The unit is **one OSM node or way** carrying the relevant tag(s). Relations are counted separately and excluded from the headline totals (`commercial.relations_excluded`: 1,091 commercial, 11,437 address, 10,050 amenity and 1 entrance relation).

| Layer | Predicate on a node or way | Headline count |
|---|---|---:|---|
| `shop` | `shop=*`, value present and not `no` | **55,756** |
| `food_drink` | `amenity` ∈ {cafe, restaurant, fast_food, bar, pub, food_court, ice_cream, biergarten} | **14,435** |
| `office` | `office=*`, value present and not `no` | **7,631** |
| **`commercial_core`** | unique feature in any of the three classes above | **76,676** |
| `service_amenity` | `amenity` ∈ {bank, atm, pharmacy, fuel, vending_machine, car_wash, payment_terminal, hookah_lounge, nightclub, cinema, theatre, marketplace, car_rental, bicycle_rental, internet_cafe, events_venue, casino, gambling, adult_gaming_centre, stripclub} | **14,325** |
| `commercial_any_class` | unique feature in any of the four classes | **90,876** |
| `entrances` | `entrance=*` and/or legacy `building=entrance` | **88,764** |
| `addresses` | `addr:housenumber` present | **125,590** |

`food_drink` and `service_amenity` value lists are stored in the JSON (`food_amenity_values`, `service_amenity_values`). `shop=no` (10 features) and `office=no` are excluded. `commercial_core` is the headline *storefront demand proxy*; `service_amenity` is reported separately and is not added to it. `all_amenity` (127,981 node/way features, 219 distinct values) is context only — most of it is street furniture (bench 26,329; parking 20,829; waste_basket 10,453).

**Geometry / location.** Nodes use their own location; ways use the unweighted mean of their node coordinates (`method.way_location`). That point is used for district lookup and tile lookup only; no polygon clipping is performed. Tiles use [tools/geo/crs.py](../../tools/geo/crs.py) `lonlat_to_world` → `tile_of` (1024 m tiles, x east, z south), so tile keys match `public/world/manifest.json`.

**District lookup.** `boundary=administrative` + `admin_level=8` areas were assembled from the same PBF with the osmium area handler (111 polygons, 924.6 km² summed; the `admin_level=5` okrug polygons were not used because only 3 assemble in this extract). Point-in-polygon uses a Shapely STRtree; boundary hits use `within` then `intersects`. 120 `admin_level=8` relations were seen; **9 had no assembled area**: Молжаниновский район, Филимонковский район, район Внуково, район Восточный, район Коммунарка, район Косино-Ухтомский, район Кунцево, район Северное Бутово, район Северный. The parallel district audit ([DISTRICT_BOUNDARIES.md](DISTRICT_BOUNDARIES.md), `data/enrichment/districts.json`) classifies these as 5 partial fragments + 4 unresolved and adds okrug membership; this audit did **not** use that layer, so its unassigned bucket is not identical to that task's unresolved area. 515 point lookups matched more than one polygon; the first hit in the name-sorted district list is used. Unmatched points are counted as **unassigned** and are never reassigned to a nearest district.

## 2. Commercial volume

### 2.1 Class membership and overlaps

| Class | Features | Share of `commercial_core` |
|---|---:|---:|
| shop | 55,756 | 72.7% |
| food_drink | 14,435 | 18.8% |
| office | 7,631 | 10.0% |
| **commercial_core (unique)** | **76,676** | **100%** |

Classes overlap, so the three membership counts sum to more than the unique core: shop∩food **427**, shop∩office **718**, food∩office **1**, all three **0**. Reconciliation: 55,756 + 14,435 + 7,631 − 427 − 718 − 1 + 0 = **76,676** (`checks.commercial_core_equals_shop_plus_food_plus_office_minus_overlaps` = true).

`commercial.by_primary` gives a deterministic, mutually exclusive label (precedence food_drink → shop → office): food_drink **14,435**, shop **55,329**, office **6,912**; these sum to 76,676. Use membership counts when a feature can be both a shop and a café; use `by_primary` when exactly one label is needed.

### 2.2 Top raw values (top 15 each; full top 30 in JSON)

**shop=** (269 distinct) — `outpost` 7,394; `convenience` 4,490; `supermarket` 3,715; `beauty` 3,675; `clothes` 3,301; `alcohol` 2,549; `hairdresser` 2,283; `florist` 1,969; `car_repair` 1,836; `mobile_phone` 931; `bakery` 829; `jewelry` 824; `tobacco` 776; `dry_cleaning` 748; `furniture` 744.

**food_drink amenity=** (8 distinct) — `cafe` 5,499; `fast_food` 4,481; `restaurant` 2,743; `bar` 869; `ice_cream` 421; `pub` 333; `food_court` 87; `biergarten` 2.

**office=** (87 distinct) — `company` 1,960; `government` 1,347; `telecommunication` 775; `insurance` 447; `property_management` 389; `lawyer` 383; `estate_agent` 310; `notary` 247; `research` 217; `diplomatic` 176; `logistics` 172; `ngo` 156; `association` 128; `it` 115; `yes` 111.

**service_amenity=** (17 distinct) — `pharmacy` 4,762; `atm` 2,251; `bank` 1,918; `vending_machine` 1,482; `car_wash` 1,120; `fuel` 703; `payment_terminal` 701; `hookah_lounge` 421; `theatre` 248; `marketplace` 147; `cinema` 143; `nightclub` 104; `events_venue` 100; `bicycle_rental` 89; `internet_cafe` 78.

The raw values are stored verbatim (lower-cased/stripped); `shop=outpost` is the largest single value and is **not** reclassified. OSM values are a mapping vocabulary, not a verified business taxonomy — treat them as evidence of an intended use, not of a tenant.

### 2.3 What is not measured

No facade length, shop-window bay count, frontage metres or tenant count was measured. A POI is a point proxy for one commercial place; malls, markets and `shop=outpost` can stand for more than one point. Do not present these counts as a business census.

## 3. Names and floors (tag availability)

Availability = the tag is present and non-empty on the same feature. Absence means **not mapped**, not that the attribute does not exist. Full block: `tag_availability` in the JSON.

| Class | n | name | name:en | `level` | `building:levels` | opening_hours | phone | website | brand | addr:housenumber |
|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| commercial_core | 76,676 | **83.99%** | 16.63% | **10.25%** | 2.95% | 55.71% | 44.80% | 50.62% | 25.94% | 11.06% |
| shop | 55,756 | 81.82% | 16.83% | 9.65% | 2.59% | 58.97% | 46.78% | 52.29% | 30.65% | 9.89% |
| food_drink | 14,435 | 87.97% | 19.63% | 15.32% | 2.69% | 52.77% | 37.83% | 43.89% | 16.56% | 10.05% |
| office | 7,631 | 94.35% | 16.49% | 5.61% | 5.83% | 40.62% | 48.46% | 56.82% | 12.93% | 20.81% |
| service_amenity | 14,325 | 60.78% | 16.32% | 8.95% | 1.98% | 59.76% | 54.72% | 60.43% | 40.13% | 8.58% |

- **Names:** 64,402 of 76,676 commercial-core features (83.99%) have a non-empty `name`; 12,754 (16.63%) have `name:en`. Office names are nearly complete (94.35%), food/drink 87.97%, shop 81.82%; service amenities only 60.78%.
- **`level` (POI floor):** 7,862 core features (10.25%) carry it. Most common values overall (commercial core + service): `0` 4,566; `1` 1,523; `−1` 1,435; `2` 928; `3` 306; `4` 149; `5` 62; `−2` 36; `−3` 25; `0;1` 17; `6` 13; `−0.5` 12 (50 distinct strings). Values are raw OSM strings; do not assume a numeric parser handles `0;1` or `−0.5`.
- **`building:levels` (host-building storeys):** 2,263 core features (2.95%) carry it on the same feature. 3,260 core features are themselves tagged `building=*`, and **2,173 (66.66%)** of those carry `building:levels` (values: 1 → 1,295; 2 → 494; 3 → 282; 4 → 154; 5 → 86; 6 → 45; …). This is not a host-building join for POIs: the footprint link is not done here. The separate building audit reports `building:levels` on 51.7% of all 199,956 building features ([series_observations.json](../../data/enrichment/series_observations.json)).
- **Other tags:** opening_hours 55.71%, phone 44.80%, website 50.62%, brand 25.94%, operator 7.56%, wheelchair 8.44%, addr:housenumber 11.06%, addr:street 11.19%.

**Consequence for a future shopfront generator:** a name is available for most features; a floor is available for roughly one in ten. Missing `level` must remain unknown and be filled, if at all, by a deterministic procedural fallback — not reported as a ground floor. The same applies to `building:levels`.

## 4. Entrances

`entrance=*` on nodes or ways, plus legacy `building=entrance`. Total **88,764** features: **88,742 nodes**, **22 ways**. 88,764 carry an `entrance` tag; **4** carry `building=entrance`, and all 4 also carry `entrance=*`. Distinct entrance values: 20.

| entrance value | features | share |
|---|---:|---:|
| `staircase` | 60,518 | 68.18% |
| `yes` | 18,052 | 20.34% |
| `main` | 5,202 | 5.86% |
| `service` | 2,236 | 2.52% |
| `shop` | 1,076 | 1.21% |
| `home` | 695 | 0.78% |
| `emergency` | 434 | 0.49% |
| `exit` | 302 | 0.34% |
| `garage` | 83 | 0.09% |
| `entrance` | 72 | 0.08% |
| `secondary`, `basement`, `office`, `gate`, `parking` | 31, 16, 14, 11, 9 | each <0.05% |
| other 5 values (`no` 7, `passage` 2, `restaurant` 2, `disused` 1, `wicket_gate` 1) | 13 | — |

**Tag availability on entrances:** `name` 300 (0.34%), `level` 2,435 (2.74%), `wheelchair` 6,832 (7.70%), `door` 3,385 (3.81%), `access` 13,247 (14.92%), `addr:housenumber` 92 (0.10%), `building` 9 (0.01%).

**Interpretation caveat:** `entrance=staircase` (68% of all entrance features) is usually a staircase section / building entrance group, not necessarily a shop door. For shopfront doors, filter to door-like values (`main`, `yes`, `shop`, `office`, `restaurant`, `home`, `service`, …) rather than using all 88,764. No entrance is linked to its host building or facade here, and entrances are not deduplicated.

## 5. Address points

`addr:housenumber` on nodes and ways: **125,590** features — **11,646 nodes**, **113,944 ways**. **112,495 (89.57%)** are on building-tagged features; **8,479** are also commercial-core features. 4,053 distinct raw `addr:street` strings.

| Tag | features | share |
|---|---:|---:|
| addr:street | 115,942 | 92.32% |
| addr:postcode | 21,116 | 16.81% |
| addr:city | 36,188 | 28.81% |
| addr:district | 69 | 0.05% |
| name (on the address feature) | 15,750 | 12.54% |
| building | 112,495 | 89.57% |

Top raw `addr:street` strings: Ленинский проспект 769; Варшавское шоссе 737; Центральная улица 643; проспект Мира 623; Дмитровское шоссе 584; Профсоюзная улица 560; Каширское шоссе 555; Ленинградское шоссе 546; шоссе Энтузиастов 485; Волгоградский проспект 484; Ленинградский проспект 456; Алтуфьевское шоссе 414.

These are raw OSM carriers: **no normalization, no deduplication and no join** to the Moscow address registry (see [MOSCOW_OPEN_DATA.md](MOSCOW_OPEN_DATA.md) and D05/D06 work). There is no `addr:district` coverage to speak of (0.05%), so district assignment for addresses comes only from the spatial lookup.

## 6. Distribution by district

111 assembled district polygons; 66,043 of 76,676 commercial-core features assigned (**86.13%**); **10,633 (13.87%) unassigned**. Unassigned also: 8,615 shop, 1,523 food_drink, 630 office, 2,017 service_amenity, 8,345 entrances, 28,398 addresses (22.61%). District rows plus unassigned reconcile exactly to the overall totals (`checks`).

The 9 `admin_level=8` relations without an assembled area and features outside Moscow city (the extract bbox reaches into Moscow Oblast) are both inside the unassigned bucket; they were not separated. 111 districts all have at least one commercial-core feature.

**Top 15 districts by commercial-core count** (full 111 rows: `spatial.districts.rows`):

| District | core | shop | food | office | core/km² | named % | level % | entrances | addresses |
|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| Тверской район | 2,811 | 1,533 | 997 | 338 | 386.4 | 92.0 | 22.0 | 2,083 | 1,764 |
| Басманный район | 2,491 | 1,392 | 769 | 373 | 297.7 | 90.8 | 8.6 | 1,949 | 2,656 |
| Пресненский район | 2,148 | 1,252 | 644 | 288 | 185.3 | 90.6 | 14.2 | 2,446 | 2,306 |
| Таганский район | 1,613 | 1,002 | 374 | 252 | 200.4 | 83.4 | 9.4 | 1,641 | 2,154 |
| Даниловский район | 1,456 | 921 | 360 | 194 | 117.1 | 89.0 | 13.8 | 1,723 | 1,727 |
| район Замоскворечье | 1,439 | 834 | 442 | 193 | 337.5 | 87.8 | 13.1 | 688 | 1,417 |
| район Хамовники | 1,352 | 782 | 371 | 226 | 134.9 | 89.0 | 4.0 | 1,615 | 2,023 |
| район Митино | 1,224 | 1,016 | 149 | 81 | 97.8 | 81.2 | 23.3 | 1,240 | 990 |
| Мещанский район | 1,209 | 733 | 308 | 180 | 268.8 | 91.6 | 18.4 | 1,021 | 1,116 |
| район Марьино | 1,048 | 860 | 147 | 63 | 89.7 | 78.9 | 9.3 | 851 | 1,039 |
| Красносельский район | 1,008 | 491 | 289 | 241 | 202.7 | 87.9 | 9.0 | 976 | 909 |
| район Аэропорт | 970 | 644 | 175 | 167 | 208.5 | 87.0 | 12.2 | 1,422 | 816 |
| район Дорогомилово | 931 | 609 | 229 | 104 | 120.1 | 89.0 | 15.1 | 763 | 834 |
| район Арбат | 810 | 462 | 243 | 127 | 390.7 | 92.1 | 7.3 | 391 | 730 |
| район Коньково | 789 | 592 | 126 | 79 | 101.7 | 85.9 | 14.1 | 1,115 | 909 |

- Top 10 districts hold **21.9%** of commercial-core features; the leader, Тверской, holds 3.7%.
- Density (core per km² of polygon area): median **67.8**, minimum **4.6** (Метрогородок), maximum **390.7** (Арбат); Тверской 386.4 and Замоскворечье 337.5 follow.
- `level` coverage is especially uneven: Хамовники 4.0% vs Митино 23.3%, Тверской 22.0% — do not compare floors across districts without this caveat.
- The district list is the OSM name (Cyrillic); `name_en` is null where OSM has no English name. `area_km2` is the shoelace area of the district polygon in the game projection; the 111 summed to 924.6 km² (not the official city area).

## 7. Distribution by tile

The JSON stores one row per non-empty 1024 m tile, columns `["tx","tz","shop","food_drink","office","service_amenity","commercial_core","commercial_named","commercial_level","entrances","addresses"]` (`spatial.tiles.rows`).

- **1,404** manifest world tiles; **1,291** have at least one audited feature; **1,150** have ≥1 commercial-core feature (81.9%); 254 world tiles have no commercial-core feature; 113 have no feature from these layers at all.
- **2 extra tiles** lie outside the quantised world universe (`(11,−19)` and `(17,4)`), each with 1 entrance and no commercial core/address. This is the only failing warning in `checks.no_tiles_outside_world_tile_universe`; reconciliation booleans still pass. They are kept in the tile rows and flagged in `spatial.tiles.tiles_outside_world_tile_universe`.
- Across the 1,291 in-world non-empty tiles, the median is **33** commercial-core features, the maximum **609**; 299 in-world tiles have fewer than 5. The top 10 tiles hold only **7.02%** of all core features: commercial density is concentrated in the centre but not in a handful of tiles.

| tile tx | tile tz | centre lon | centre lat | commercial_core |
|---:|---:|---:|---:|---:|
| 0 | −2 | 37.6255 | 55.7696 | 609 |
| 0 | −1 | 37.6255 | 55.7604 | 586 |
| 1 | −1 | 37.6418 | 55.7604 | 576 |
| −1 | −1 | 37.6091 | 55.7604 | 563 |
| −2 | 0 | 37.5928 | 55.7512 | 532 |
| 2 | −1 | 37.6582 | 55.7604 | 518 |
| −2 | −3 | 37.5928 | 55.7788 | 511 |
| 2 | 1 | 37.6582 | 55.7420 | 500 |
| 0 | 1 | 37.6255 | 55.7420 | 495 |
| −2 | −2 | 37.5928 | 55.7696 | 489 |

Tile centres are computed from `tx/tz` with the same `tools/geo/crs.py` projection; tile-local centres, not exact neighbourhood centres. `tiles_with_features` in the JSON includes the two out-of-world tiles; the in-world count in this table is 1,291.

## 8. Reconciliation checks and reproducibility

`checks.pass = true` after re-running with the patched script: all seven reconciliation booleans pass (core = shop + food + office − overlaps; tile sums and district+unassigned sums equal the totals for core, entrances and addresses). The one failing warning is `no_tiles_outside_world_tile_universe` (2 entrance-only tiles above), deliberately excluded from `pass` and documented as a caveat. `pass` is an internal arithmetic check only — it is not a data-quality gate and not a Phase 0A PASS.

```bash
.venv/bin/python tools/geo/enrich/audit_commercial.py \
  --pbf data/raw/Moscow.osm.pbf \
  --out data/enrichment/osm_commercial.json
```

- `generated_at_utc` **2026-12-22T14:20:16Z**; scan 95.3 s, total 113.0 s on this machine; output 214,093 bytes on disk, SHA-256 `cd1c1f79d17e2bd403fe57ad4bd9e53b5e928ef5e98cd6956af3da72aff80680`. The generated timestamp changes if the script is re-run; record the new hash from stdout.
- Key-filtered input stream: 319,782 nodes · 348,825 ways · 75,909 relations (**not** total PBF counts — only objects with at least one audited key). All headline counts are nodes+ways only; relations are shown separately in `commercial.relations_excluded`.
- No geometry export, tile write, or loader change was made. This audit is evidence for Phase 0A only.

## 9. Caveats and known limitations

1. **Tag carriers, not ground truth.** OSM completeness and currentness vary by district and tag; counts are not a business census. `shop=outpost` (7,394, the top raw shop value) is retained verbatim and deserves a follow-up before any rendering rule treats it as a storefront type.
2. **Point geometry only.** Ways are located by the unweighted mean of their node coordinates; polygons are not clipped. A POI point is not a facade position and gives no frontage length.
3. **Relations excluded from headline totals.** 1,091 commercial, 11,437 address and 10,050 amenity relations exist; they are only counted (`relations_excluded`).
4. **District coverage is partial.** 111 of 120 `admin_level=8` relations assembled into polygons; 9 are listed in §1. 86.13% of commercial core is assigned; 10,633 core + 28,398 addresses are unassigned and mix the 9 missing districts with Moscow Oblast territory inside the extract bbox. Never redistribute them to a nearest district.
5. **Floor data is sparse.** `level` 10.25%, `building:levels` 2.95% of core, and no host-building join was done for POIs. Absence is unknown, not ground floor.
6. **Entrances are not doors.** 68.18% are `entrance=staircase`; only 0.34% have a name, 2.74% a level, 3.81% a `door` tag. No host-building/facade link or dedupe exists.
7. **Addresses are raw.** 125,590 `addr:housenumber` carriers with no normalization/dedupe and no join to the city address registry; `addr:district` is effectively absent (0.05%).
8. **Extract coverage.** BBBike Moscow city extract bbox 37.322–37.881 E / 55.566–55.916 N, OSM timestamp 2026-12-19. Territory outside the bbox (e.g. Zelenograd, much of New Moscow) is not covered. The extract also includes non-Moscow territory.
9. **Small tile-universe warning.** Two entrance nodes fall in tiles (11,−19) and (17,4), outside the 1,404-tile world universe; no commercial or address data is affected.
10. **Read-only audit.** Nothing here is loaded by the game yet; no ranking, sampling, or dedicated facade assignment has been performed.

## 10. What the evidence supports (for the next phase, not implemented)

- **Shopfront intensity map:** use `commercial_core` per tile/district as the demand proxy (76,676 features; 1,150 tiles); `spatial.districts.rows` and `spatial.tiles.rows` are directly indexable. 301 tiles have <5 core features, so an all-city uniform shop band would be wrong.
- **Name strategy:** 64,402 named core features exist (83.99%). If real OSM names are shown, ODbL attribution is required; if fictional names are preferred for branding, the category mix above (shop / food_drink / office) is the evidence base for name generation. `name:en` is only 16.63%.
- **Floor strategy:** do not assume a ground floor when `level` is absent. Only 10.25% have `level`, 2.95% `building:levels`; use a deterministic procedural fallback and label it as inferred.
- **Door candidates:** start from door-like entrance values rather than the whole 88,764; `entrance=staircase` is not a shop door. Only 22 entrance ways exist.
- **Address plates:** 115,942 features carry `addr:street` and 125,590 `addr:housenumber` — usable as name evidence after normalization; not a join key yet.
- **Service amenities** (14,325; e.g. pharmacy 4,762, ATM 2,251, bank 1,918) are separate from the shopfront core and should be classified explicitly before use.

## 11. Sources

- Input extract: [BBBike Moscow city extract](https://download.bbbike.org/osm/bbbike/Moscow/) · [Moscow.osm.pbf](https://download.bbbike.org/osm/bbbike/Moscow/Moscow.osm.pbf) · OSM timestamp 2026-12-19 · licence **ODbL 1.0** — [© OpenStreetMap contributors](https://www.openstreetmap.org/copyright) · [ODbL text](https://opendatacommons.org/licenses/odbl/).
- Tag definitions: [Key:shop](https://wiki.openstreetmap.org/wiki/Key:shop) · [Key:amenity](https://wiki.openstreetmap.org/wiki/Key:amenity) · [Key:office](https://wiki.openstreetmap.org/wiki/Key:office) · [Key:entrance](https://wiki.openstreetmap.org/wiki/Key:entrance) · [Tag:building=entrance](https://wiki.openstreetmap.org/wiki/Tag:building%3Dentrance) · [Key:addr](https://wiki.openstreetmap.org/wiki/Key:addr) · [Key:addr:housenumber](https://wiki.openstreetmap.org/wiki/Key:addr:housenumber) · [Key:level](https://wiki.openstreetmap.org/wiki/Key:level) · [Key:building:levels](https://wiki.openstreetmap.org/wiki/Key:building:levels) · [Key:name](https://wiki.openstreetmap.org/wiki/Key:name) · [Key:opening_hours](https://wiki.openstreetmap.org/wiki/Key:opening_hours).
- Same-extract provenance: [docs/data/INPUT_INTEGRITY.md](INPUT_INTEGRITY.md) · [data/enrichment/input_integrity.json](../../data/enrichment/input_integrity.json).
- Building context: [data/enrichment/series_observations.json](../../data/enrichment/series_observations.json) (51.7% of 199,956 building features carry `building:levels`).
- Address-registry context: [docs/data/MOSCOW_OPEN_DATA.md](MOSCOW_OPEN_DATA.md).
- Projection and tile math: [tools/geo/crs.py](../../tools/geo/crs.py) · [public/world/manifest.json](../../public/world/manifest.json).

## 12. Evidence map (JSON keys)

| Question | JSON path |
|---|---|
| Input identity, hash, bbox, OSM timestamp | `input`, `header` |
| Classification definitions and method | `method`, `food_amenity_values`, `service_amenity_values` |
| Headline counts | `universe` |
| Commercial values, overlaps, top tables | `commercial` |
| Name / floor / other tag availability | `tag_availability.commercial_core`, `.shop`, `.food_drink`, `.office`, `.service_amenity` |
| Entrances (values, coverage) | `entrances` |
| Addresses (coverage, top streets) | `addresses` |
| District rows (111) + unassigned | `spatial.districts.rows`, `spatial.districts.unassigned` |
| Tile rows (columns + 1,293 rows) | `spatial.tiles.columns`, `spatial.tiles.rows` |
| Arithmetic reconciliation | `checks` |
| Known limits | `caveats` |

