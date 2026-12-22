# D12 — Series application audit

**Duty:** D12-series-audit (task-12) · **Phase:** 0A (data only) · **Status:** complete · **Date:** 2026-12-22 · **Author:** d12-series-audit

**Deliverables:** this report + machine-readable [data/enrichment/series_audit.json](../../data/enrichment/series_audit.json) (all counts, the 120-district table and every unmappable record).

**Scope:** read-only count audit of the exported building footprints; no renderer, visual, or pipeline code was changed. Only the two D12 deliverables were written.

## 0. Bottom line

- **Population audited:** 198,951 exported building records = data/processed/stats.json counts.buildings.total exactly; all 120 OSM administrative districts (10 okrugs) are covered; 156,723 records (78.78%) are district-assigned. All 131,446 records inside MKAD are assigned to a district; all 42,228 unassigned records are outside MKAD.
- **Clue presence (all 198,951):** design:ref 22,232 (11.17%), building:architecture 2,705 (1.36%), start_date 31,451 (15.81%), building:levels 103,502 (52.02%); any of the four 103,988 (52.27%); none 94,963 (47.73%).
- **Defensible series mapping (single-family by D11 parser):** 21,521 records (10.82% of all exported; 15.75% inside MKAD; 56.15% of explicit building=apartments). Strict code-series only: 20,992 (10.55% of all; 55.01% of apartments).
- **Sharp geographic skew:** design:ref 16.27% inside MKAD vs 1.24% outside (13.1x). Outside MKAD is 21.2% of the export but only 3.8% of design:ref records. Do not extrapolate inside-MKAD QA to the whole export.
- **Ambiguity:** 692 multi-family design:ref records (161 raw values) + 19 unresolved (11 raw values) = 711 unmappable records, listed individually in the JSON; 693 records rely on the I→1 confusable alias merge; 607 have parenthetical notes; 529 resolve only to named (non-code) families.
- **Key conflict:** D11 suffix storeys disagree with building:levels in 1,234 of 7,695 applicable records (16.1%) — e.g. P3 16 vs 17 (234), P44T 17 vs 14 (112), P46/P55/P30 12 vs 14 (261 combined). Never overwrite levels from a design:ref suffix.
- **No defensible series from secondary clues:** only 400 of 8,197 multi-unit records without design:ref that have both levels and start_date land in a levels-band×period bucket with a ≥70% dominant family. Use deterministic fallback, not guesses.

## 1. What was counted, and definitions

- **Unit:** one exported building record = one building footprint outer ring, after the same filter as tools/geo/build_world.py: building tag present and not no, outer-ring area ≥ 12 m², centroid inside tile extent tx −19..16, tz −18..20. This is the object the game actually consumes; N = 198,951.
- **Clue** = non-empty design:ref, building:architecture, start_date, or building:levels on that record.
- **District** = OSM admin_level=8 administrative district (rayon); **okrug** = admin_level=5. 120 districts and 10 okrugs; every district maps to exactly one okrug via OSM level-5 relation member ids (no geometric guessing).
- **Defensible series mapping** = design:ref parsed by the D11 resolver (tools/geo/enrich/series.py, series_alias_map.json, parser_version 1.0.0) to exactly one family (status resolved). Multi-family (692) and unresolved (19) values are excluded. Single-family includes named design families (kind=named, 529 records); code series is the stricter subset (kind=series, 20,992).
- **Ambiguous record** = a design:ref whose mapping is not one clean family. This report separates unmappable (multi-family, unresolved), flagged (I→1 merge, parenthetical, multi-component same-family), and out-of-scope (non-apartment typologies).

## 2. Inputs, provenance and method

- Raw PBF data/raw/Moscow.osm.pbf — 199896 raw building areas; sha256 518ee6f002a93324cbbc4e457eae3a77f2bd9b0904de2c647cfa0a81d1d293c9 (same hash as D02).
- data/processed/stats.json — population check and exported total; data/enrichment/series_alias_map.json (D11), series_observations.json (D02), series_catalogue.json (D10, arrived mid-audit and read for names/anomaly checks only); data/enrichment/mkad_boundary.geojson (mkad-interior, feature 0).
- **District boundaries:** 111 districts assembled from the PBF area handler; Кунцево (relation 226927) polygonised from its PBF member ways; 8 districts whose boundary ways are clipped by the extract bbox fetched from the OSM API 0.6 relation/{id}/full.json on 2026-12-22 (380704, 380705, 380708, 445283, 445284, 1255576, 1255775, 1257455). No district in the 120 is missing; each district has ≥ 1 building record; zero centroid overlaps.
- **District assignment:** centroid-in-polygon (shapely.contains_xy) in the same equirectangular world-metre CRS as tools/geo/crs.py. Straddling buildings go to the centroid district (no splitting).
- **MKAD split:** mkad-interior polygon projected to world metres, centroid-in-polygon.
- **Series parser:** D11 parse_design_ref applied to all 22,232 exported design:ref records. D10/D11 disagree on a few family merges (P-44/P-44K, P-3/P-3M, I-209/I-209A, K-7); D12 uses D11 families as-is and does not re-merge.
- **start_date / levels parsers:** year = first 4-digit 1500–2029 match (same range as heights.parse_year); century-only or prose dates are counted separately. Levels = first numeric value; bands 1–2, 3–4, 5, 6–9, 10–12, 13–16, 17–24, 25+.
- **Reconciliation of the population:** 199,896 raw building areas (incl. 5 building=no), 201,048 outer rings, 2,097 below 12 m² → 198,951 exported records. This matches stats.buildings.total; the audit does not redo the pipeline clipping/rounding validity checks (they recover or drop a handful and do not change this total).
- **Denominator warning:** D02 counts raw building-tagged features (199,956) and reports 22,015 design:ref; D12 counts exported footprint records (198,951) and finds 22,232. The difference is a unit difference (multi-ring splits, min-area filter), not a disagreement. D12 is the count that matches the game export.

## 3. Clue coverage overall

| Clue | All n | All % | Inside MKAD % | Outside MKAD % |
|---|---:|---:|---:|---:|
| building:architecture | 2,705 | 1.36 | 2.01 | 0.10 |
| start_date | 31,451 | 15.81 | 19.50 | 8.63 |
| building:levels | 103,502 | 52.02 | 65.36 | 26.06 |
| design:ref | 22,232 | 11.17 | 16.27 | 1.24 |
| any of the four | 103,988 | 52.27 | 65.65 | 26.20 |

Inside MKAD: n = 131,446; outside MKAD: n = 67,505. design:ref counts are 21,392 inside and 840 outside.

Most common clue combinations (all 198,951):

| design:ref | architecture | start_date | levels | n | % |
|:---:|:---:|:---:|:---:|---:|---:|
| · | · | · | · | 94,963 | 47.73 |
| · | · | · | ✓ | 69,398 | 34.88 |
| ✓ | · | ✓ | ✓ | 21,012 | 10.56 |
| · | · | ✓ | ✓ | 9,368 | 4.71 |
| · | ✓ | · | ✓ | 1,939 | 0.97 |
| ✓ | · | · | ✓ | 1,100 | 0.55 |
| · | ✓ | ✓ | ✓ | 594 | 0.30 |
| · | · | ✓ | · | 376 | 0.19 |
| ✓ | ✓ | ✓ | ✓ | 64 | 0.03 |
| · | ✓ | · | · | 57 | 0.03 |
| ✓ | ✓ | · | ✓ | 27 | 0.01 |
| · | ✓ | ✓ | · | 24 | 0.01 |

building:architecture is not a series clue in practice: it is a style field (1.36% of records) and only 91 design:ref records carry it. start_date and levels are era/storey clues only and do not identify a series.

Where design:ref exists, the other clues mostly corroborate it: levels 22,203 (99.87%), start_date 21,089 (94.86%), both 21,076 (94.79%), architecture 91 (0.41%), all three 64 (0.29%), no other clue 16 (0.07%). Without start_date: 1,143; without levels: 29.

## 4. Per district and per okrug

- 120 districts / 10 okrugs; 156,723 records assigned (78.78%). 42,228 records are outside every district polygon and all of them are outside MKAD; 25,277 outside-MKAD records still fall in a district (New Moscow etc.). Every one of the 131,446 inside-MKAD records is assigned.
- **District spread:** among the 118 districts with n ≥ 300, design:ref share ranges from **0.00%** (район Куркино, n=1,118) to **44.81%** (район Северное Измайлово, n=703). Coverage is a property of the district, not a citywide constant.
- **Okrug level:** highest design:ref share — Юго-Западный 26.80%, Восточный 20.34%, Северный 18.69%; lowest — Новомосковский 0.94% and Центральный 4.77% (lowest of the nine old-city okrugs).

Top 8 districts by design:ref share (n ≥ 300):

| District | n | design:ref % | single-family % |
|---|---:|---:|---:|
| район Северное Измайлово | 703 | 44.81 | 44.67 |
| район Кузьминки | 1,017 | 42.38 | 42.08 |
| район Зюзино | 919 | 40.59 | 40.37 |
| район Котловка | 581 | 36.83 | 36.83 |
| район Новокосино | 460 | 35.65 | 34.35 |
| район Восточное Измайлово | 524 | 34.35 | 34.16 |
| район Новогиреево | 845 | 33.25 | 33.14 |
| район Фили-Давыдково | 907 | 31.75 | 30.32 |

Bottom 8 districts by design:ref share (n ≥ 300):

| District | n | design:ref % | single-family % |
|---|---:|---:|---:|
| район Куркино | 1,118 | 0.00 | 0.00 |
| район Внуково | 2,106 | 0.24 | 0.24 |
| район Коммунарка | 8,988 | 0.49 | 0.49 |
| район Арбат | 858 | 0.58 | 0.58 |
| район Ново-Переделкино | 1,194 | 1.17 | 1.17 |
| Тверской район | 3,108 | 2.35 | 2.32 |
| район Якиманка | 1,313 | 2.59 | 2.59 |
| район Солнцево | 3,490 | 2.92 | 2.92 |

Okrug table:

| Okrug | Districts | n | design:ref % | architecture % | start_date % | levels % | single-family % | any clue % |
|---|---:|---:|---:|---:|---:|---:|---:|---:|
| САО | 16 | 15,645 | 18.69 | 1.87 | 21.27 | 64.70 | 18.18 | 65.02 |
| ЗАО | 12 | 17,812 | 11.68 | 0.86 | 19.47 | 55.66 | 11.18 | 55.80 |
| СЗАО | 8 | 12,542 | 14.26 | 0.73 | 18.65 | 69.39 | 13.83 | 69.66 |
| СВАО | 17 | 15,892 | 17.13 | 1.01 | 19.36 | 63.52 | 16.39 | 63.77 |
| ЮВАО | 11 | 15,955 | 16.23 | 0.76 | 19.20 | 52.30 | 15.58 | 52.56 |
| ЮАО | 16 | 16,181 | 17.08 | 0.64 | 19.70 | 55.59 | 16.35 | 55.94 |
| ЮЗАО | 11 | 8,982 | 26.80 | 0.75 | 27.38 | 68.04 | 25.78 | 68.14 |
| ВАО | 16 | 17,947 | 20.34 | 0.90 | 21.86 | 68.95 | 20.13 | 69.11 |
| ЦАО | 10 | 22,580 | 4.77 | 6.64 | 10.24 | 78.36 | 4.69 | 78.91 |
| НАО | 3 | 13,187 | 0.94 | 0.00 | 5.08 | 19.35 | 0.94 | 19.41 |

Full 120-district table: Appendix A. The JSON by_district has the same fields plus osm_relation_id, okrug, boundary_source, code_series, multi_family, unresolved.

## 5. Defensible coverage estimate

Definition: a record counts only if its design:ref resolves to exactly one family. Single-family includes named families; code series excludes them (529 records). Excluded: no design:ref, multi-family, unresolved.

| Denominator | n | design:ref | design:ref % | single-family | single-family % | code series | code series % |
|---|---:|---:|---:|---:|---:|---:|---:|
| All exported building records | 198,951 | 22,232 | 11.17 | 21,521 | 10.82 | 20,992 | 10.55 |
| Inside MKAD | 131,446 | 21,392 | 16.27 | 20,701 | 15.75 | 20,232 | 15.39 |
| Outside MKAD | 67,505 | 840 | 1.24 | 820 | 1.21 | 760 | 1.13 |
| building=apartments | 36,565 | 21,229 | 58.06 | 20,530 | 56.15 | 20,113 | 55.01 |
| building in apartments/residential/dormitory | 37,165 | 21,390 | 57.55 | 20,688 | 55.67 | 20,240 | 54.46 |
| building=apartments AND inside MKAD | 30,440 | 20,412 | 67.06 | 19,732 | 64.82 | 19,375 | 63.65 |
| multi-unit residential AND inside MKAD | 30,932 | 20,571 | 66.50 | 19,888 | 64.30 | 19,500 | 63.04 |

**The defensible number to quote:** 21,521 records = **10.82%** of all 198,951 exported building records (10.55% code-series only); 15.75% inside MKAD; **56.15%** of explicit building=apartments (55.01% code-series).

building=apartments is the honest practical denominator for a residential-series pipeline: 95.5% of design:ref records are apartments, and apartments are the only typology where series matter. Do not use the 11% all-buildings figure to claim the catalogue describes the city; do not use the 56% figure without saying “of apartment footprints”.

**Secondary clues do not add defensible coverage.** Of 15,775 multi-unit records without design:ref, 8,197 have both levels and start_date, but only 400 (2.5% of that pool) fall in a (levels band × construction period) bucket whose top family reaches ≥70% share (n ≥ 20) — at ~86% estimated top-family purity. The natural buckets are too mixed: 5 storeys, 1956–1994 = 6,100 records across 1-511 31% / 1-515 / 1-510 / 1-410; 6–9 storeys = 4,971 across II-49 29% / II-18 / II-29 / 1-515. Fill with a deterministic fallback and keep the series field null/unknown for the ~44.9% of apartments without a resolvable design:ref.

## 6. Ambiguous records

| Class | Records | Distinct raw | Share of design:ref | Handling |
|---|---:|---:|---:|---|
| multi-family design:ref | 692 | 161 | 3.11% | unmappable — list, do not pick a family |
| unresolved design:ref | 19 | 11 | 0.09% | unmappable — prosaic/damaged labels |
| I→1 confusable spelling | 693 | 89 | 3.12% | merged by D11, flagged for review |
| parenthetical / note in value | 607 | — | 2.73% | parser takes primary designator; note retained |
| multi-component, same family | 1768 | — | 7.95% | mapped to one family; raw value not clean |
| named (non-code) family | 529 | — | 2.38% | mapped as kind=named, not a code series |
| design:ref on non-apartment | 1003 | — | 4.51% | scope flag: series logic is residential |

**Unmappable records (all 711) are listed in ambiguous.unmappable_records in the JSON** (osm, outer_ring, district or null, design_ref, parse_status, families, unresolved_components, levels, start_date, architecture). Multi-family = 692; unresolved = 19.

Top multi-family values:

| Raw design:ref | n | Families |
|---|---:|---|
| КОПЭ-85;КТЖС-2;КТЖС-5 | 59 | КОПЭ, КТЖС-2, КТЖС-5 |
| КОПЭ-85;КТЖС-1 | 56 | КОПЭ, КТЖС-1 |
| КОПЭ-85;КТЖС-1;КТЖС-2;КТЖС-5 | 32 | КОПЭ, КТЖС-1, КТЖС-2, КТЖС-5 |
| КОПЭ-2000;КТЖС-1 | 26 | КОПЭ, КТЖС-1 |
| КОПЭ-85;КТЖС-1;КТЖС-2 | 23 | КОПЭ, КТЖС-1, КТЖС-2 |
| П46-2/12В;П46-3/12;П55-4/12 | 23 | П46, П55 |
| П46-2/12В;П55-4/12 | 18 | П46, П55 |
| КОПЭ-85;КТЖС-2;КТЖС-9 | 16 | КОПЭ, КТЖС-2, КТЖС-9 |
| КОПЭ-85;КТЖС-9 | 15 | КОПЭ, КТЖС-9 |
| П46-3/12;П55-4/12 | 14 | П46, П55 |

Unresolved raw values (all 11): индивидуальный проект (7); Проект архитектора Л.А. Степановой 1951 г. (3); Проект архитектора Л.А. Степановой 1951 г (1); ЦИТП № 51 (1); Ired-410 (тип I, IV) (1); Школа проекта Л. А. Степановой (1949) (1); система КУБ (1); проект архитектора Л.А. Степановой (1); ПЗ (1); 17 (Союзтранспроект) (1); 11 (Союзтранспроект) (1).

Flagged (not unmappable): I-prefixed spellings — e.g. I-511(I-511/25БИ) 54, I-410(I-410 (САКБ)) 44, I-511-4/М 39, I-410 (САКБ) 35, I-515(I-515/37) 31. These rely on the D11 rule folding a leading I before digits to 1. Top named families: Башня Вулыха 253, Унифицированный каркас 80, МЮ 71, КОПЭ 56, ПИК 32. Top parenthetical values: I-511(I-511/25БИ) 54, 1-410 (общежития);Тип IV 48, 1-410 (общежития);Тип I 46. Top multi-component same-family values: П44-1/17 тип 1;П44-4/17 тип 2 104, П44Т-1/17 тип 1;П44Т-4/17 тип 2 101, П3-1/16;П3-2/16 100.

## 7. Systematic conflicts and red flags

### 7.1 Geographic skew — strongest systematic conflict

| | inside MKAD | outside MKAD |
|---|---:|---:|
| records | 131,446 | 67,505 |
| design:ref | 21,392 (16.27%) | 840 (1.24%) |
| single-family mapped | 20,701 (15.75%) | 820 (1.21%) |
| levels | 65.36% | 26.06% |
| start_date | 19.50% | 8.63% |

All 42,228 district-unassigned records are outside MKAD. The citywide “11.17% design:ref” is a weighted blend of a well-mapped core (16.3%) and a barely mapped periphery (1.2%). District-level coverage is even more uneven (0%–44.8%). Series cannot be treated as a citywide default.

### 7.2 design:ref is a residential clue in practice

Of 22,232 design:ref records, 1,003 (4.51%) are not building=apartments: kindergarten 256, school 211, dormitory 155, office 89, yes 79, hospital 63, hotel 32, commercial 26, college 20, university 14, retail 12. The rest (21,229; 95.48%) are apartments. Do not feed office/school/kindergarten design:ref values into a residential series generator without their own type rules.

### 7.3 Suffix storeys vs building:levels — 16.1% disagree

D11 extracts a storey suffix (integer 5–25 after /) from 7,695 records. Agree: 6,451; disagree: 1,234 (16.06%); levels missing: 10. Top mismatches:

| Family | suffix storeys | building:levels | n | example |
|---|---:|---:|---:|---|
| П3 | 16 | 17 | 234 | way/23242743 П3-2/16 |
| П44Т | 17 | 14 | 112 | way/25075430 П44Т-1/17 тип 1 |
| П46 | 12 | 14 | 100 | way/23242410 П46/12 |
| П55 | 12 | 14 | 81 | way/27505456 П55-23/12;П55-26/12 |
| П30 | 12 | 14 | 80 | way/23426540 П30-2/12 |
| (unresolved) | 12 | 14 | 74 | way/27951205 П30-4/12;П55-23/12;П55-4/12 |
| П44 | 16 | 14 | 64 | way/27528619 П44-1/16 тип 1 |
| 1-510 | 23 | 5 | 35 | way/26981175 1-510-2/23;1-510-3/М23 |
| П3М | 16 | 14 | 25 | way/27991037 П3М-2/16;П3М-4/16 |
| П46М | 9 | 7 | 24 | way/27879123 П46М-22пр/9;П46М-4/9 |
| П47 | 12 | 14 | 21 | way/23426555 П47/12 |
| П44Т | 17 | 12 | 21 | way/27586041 П44Т-1/17 тип 1 |

A suffix such as /12 or /17 is a project/section designation and is not the same field as above-ground levels (OSM wiki: building:levels excludes roof and underground levels; a building with parts can differ per part). Record it as a variant descriptor; never overwrite building:levels from it.

### 7.4 Family-level outliers are rare

- Levels: 49 of 19,101 resolved top-family records (0.26%) sit in a levels band holding <1% of that family. Largest: 1-515 15/2,047 (0.73%), II-18 9/2,513, II-49 6/1,480, II-14 3/782, И-209А 3/519. This is not systematic; review, do not bulk-correct.
- start_date: 150 of 17,054 (0.88%) outside the top-20 families’ own p1–p99 range (a tail by construction). Extremes: 1-515 max 2026, 1-511 min 1953, II-49 max 2004, 1-510 max 1983, 1-410 min 1951.

### 7.5 architecture vs start_date — 13 conflicts of 667 dated records (1.95%)

Era-window sanity check (windows in JSON; OSM wiki notes style date ranges are only a grouping and styles may occur outside them): neoclassicism 5; modern 4; modernism 1; constructivism 1; stalinist_neoclassicism 1; pseudo-russian 1. Examples: neoclassicism: way/42503306 @1994, relation/14446383 @2022, way/53830818 @1998; modern: way/24776578 @1980, relation/5716612 @1958, relation/6720122 @1980; modernism: way/28852163 @1967; constructivism: way/32610762 @2020. Architecture is too sparse to identify a series; these are review flags.

### 7.6 start_date and levels anomalies

- start_date: 107 values before 1800 (plausible for old central buildings; top: 1680s×12, 1784..1785×3, 1696×3, 1786..1789×3, 1787×2), 2 after 2026 (both 2027 in Нижегородский район: relation/17345219, relation/17557430), and 102 century-only values (C17, late C19, … — excluded from year analysis).
- building:levels: 64 of 103,502 values are not a clean positive integer: multi_or_range 22, zero 25, fractional_lt_1 11, text_noise 4, negative 2. Top: 0×25, 0.5×11, -1×2, 4;1×2, 1;3×2, backtick×2, 3,2×1, 12;1×1 … . The pipeline's parse_levels reads the first number (so 4;1 becomes 4); these are review flags.

### 7.7 Scope loss: building:part design:ref not in the export

D02 counted 1,210 building:part-only features with design:ref (1,407 design:ref features outside the building universe; 30,073 building-part-only features overall). The export has no building:part records, so those design:ref values never reach game records. This is a known export-scope gap, not a D12 recount.

### 7.8 D10-flagged anomaly clusters re-measured (exported population)

| Signal | Records |
|---|---:|
| II-14 levels = 9 | 32 |
| II-68 levels = 22 | 34 |
| P-3 levels = 12 | 27 |
| P-3 levels = 14 | 14 |
| P-3 levels = 23 | 0 |
| 1-515 levels = 10 | 13 |
| 1-515 start_date = 2026 | 1 |
| II-18 levels 13–14 | 7 |
| 1-511 levels 6–7 | 76 |

1-515 start_date 2026 = way/29400074, design:ref 1-515-4/М, levels 22. D10 also flags K-7/16 contamination in the D11 K7 family and P-44T roof:shape mix; those are not re-counted here and remain D10/D11 review items.

## 8. Recommendations for the data layer and gate

1. Use design:ref single-family resolution as the only defensible series key; carry family, designator, suffix, variant, kind (series|named), source and parser version on the profile. Do not fill a series from start_date/levels/architecture guesses.
2. Store multi_family and unresolved design:ref records as lists/unresolved, not as one family; keep combined-series (KOPE/KTZhS) and P46/P55/P47 compounds unresolved for one-key rendering.
3. Do not auto-apply D11 confusable I->1 merges without recording the alias rule; 693 records depend on it. Report separately as lower-confidence.
4. Scope series logic to residential apartment blocks: 95.5% of design:ref is building=apartments; other typologies need their own design logic. Remember building=yes records (79 with design:ref) can still be apartments.
5. Do not use suffix storey as building:levels (16.1% disagree). If used at all, store as a variant descriptor and reconcile against levels only as a review flag.
6. Expect zero/low series coverage outside MKAD (1.24% design:ref) and in TsAO (4.77%), Novomoskovsky (0.94%), Kurkino (0.0%); use deterministic fallback there rather than extrapolated series.
7. Add a Phase 0A gate check: overall single-family series coverage 10.82% of all exported building records / 56.15% of apartments; report per district; do not claim citywide series coverage from inside-MKAD numbers.
8. Re-audit D10 anomaly clusters: II-14 9-storey 32, II-68 22-storey 34, P3 12/14-storey 41, 1-515 10-storey 13, 1-515 start_date 2026 (way/29400074), 1-511 6-7-storey 76; keep them as review flags not automatic corrections.

## 9. Limitations

- D12 counts are exported-footprint based (198,951 outer-ring records). D02 counted raw building-tagged features (199,956) and reports 22,015 design:ref etc; unit differs by construction (multi-ring splits, min-area filter), do not compare totals as identity. D12 is the authoritative count for game records.
- 120 districts = OSM admin_level=8 boundaries available in/around the extract; 8 of them required a live OSM API fetch on 2026-12-22 because the PBF way geometry is clipped at the extract bbox. Boundary data may differ from the PBF snapshot if OSM changed; not cross-checked per vertex.
- Building centroid is used for district assignment; buildings straddling a district border are assigned to the district of their centroid. No attempt to split. No overlap was observed.
- The series family names and parser come from D11 as delivered; D10 catalogue is qualitative and was only used for anomaly cross-checks. D10 and D11 disagree on some family merges (P-44/P-44K, P-3/P-3M, I-209/I-209A); D12 follows D11 families as-is.
- Era-window conflict checks are heuristic (OSM wiki explicitly says style date ranges are only a grouping and styles may appear outside them); their counts are review flags, not verified errors.
- The audit is reproducible from the raw inputs but the scan script is not committed (write scope restricted to the two D12 deliverables); input hashes are recorded and all counts derive deterministically from the PBF + D11 map + MKAD GeoJSON.
- The 2,097 below-12-m2 outer rings are excluded (same as export); design:ref on those not counted. building:part-only design:ref not counted (D02 gives 1,210).

## 10. Network evidence (accessed 2026-12-22)

- [https://wiki.openstreetmap.org/wiki/RU:Key:design:ref](https://wiki.openstreetmap.org/wiki/RU:Key:design:ref) — design:ref = типовая серия здания; values follow official series names. Accessed 2026-12-22 for semantics.
- [https://wiki.openstreetmap.org/wiki/Key:start_date](https://wiki.openstreetmap.org/wiki/Key:start_date) — start_date = date opened or construction finished; allows ~, C18, ranges, before/after approximations. Explains 102 non-4-digit values. Accessed 2026-12-22.
- [https://wiki.openstreetmap.org/wiki/Key:building:levels](https://wiki.openstreetmap.org/wiki/Key:building:levels) — number of above-ground non-roof levels; underground/roof excluded. Accessed 2026-12-22.
- [https://wiki.openstreetmap.org/wiki/Key:building:architecture](https://wiki.openstreetmap.org/wiki/Key:building:architecture) — architectural style; wiki says date ranges are a grouping only and styles may occur outside them. Accessed 2026-12-22.
- [https://api.openstreetmap.org/api/0.6/relation/380704/full.json](https://api.openstreetmap.org/api/0.6/relation/380704/full.json) — OSM API 0.6 full relation geometry for 8 boundary relations whose PBF ways were clipped: 380704 Komunarka, 380705 Filimonkovsky, 380708 Vnukovo, 445283 Molzhaninovsky, 445284 Severny, 1255576 Kosino-Ukhtomsky, 1255775 Vostochny, 1257455 Severnoe Butovo. Fetched 2026-12-22.
- [https://www.openstreetmap.org/relation/2094222](https://www.openstreetmap.org/relation/2094222) — MKAD relation underlying data/enrichment/mkad_boundary.geojson (mkad-interior), used for inside/outside MKAD split.

## Appendix A — per-district table (120 districts, all rows)

Sorted by okrug, then n descending. Percentages are of the district’s n. Full JSON includes osm_relation_id, boundary_source, code_series, multi_family, unresolved.

| Okrug | District | n | design:ref % | architecture % | start_date % | levels % | single-family % | any clue % |
|---|---|---:|---:|---:|---:|---:|---:|---:|
| САО | Головинский район | 1,619 | 18.34 | 0.06 | 20.38 | 45.65 | 18.04 | 45.71 |
| САО | Хорошёвский район | 1,594 | 9.97 | 2.63 | 11.54 | 54.89 | 9.91 | 55.02 |
| САО | район Аэропорт | 1,335 | 17.00 | 2.25 | 20.60 | 63.60 | 17.00 | 64.12 |
| САО | Тимирязевский район | 1,222 | 20.21 | 1.23 | 25.37 | 65.79 | 20.13 | 66.37 |
| САО | район Коптево | 1,179 | 29.18 | 0.25 | 29.69 | 64.38 | 28.16 | 65.39 |
| САО | Дмитровский район | 1,169 | 15.83 | 0.00 | 18.48 | 60.56 | 15.06 | 60.56 |
| САО | район Западное Дегунино | 1,122 | 16.67 | 0.00 | 20.59 | 57.58 | 15.69 | 57.66 |
| САО | Войковский район | 980 | 21.53 | 2.65 | 25.31 | 59.69 | 20.92 | 60.51 |
| САО | район Беговой | 978 | 7.98 | 4.19 | 12.27 | 76.99 | 7.87 | 77.20 |
| САО | район Сокол | 877 | 9.35 | 14.60 | 12.88 | 64.88 | 9.24 | 65.56 |
| САО | Савёловский район | 839 | 25.27 | 0.72 | 25.98 | 85.46 | 25.03 | 85.46 |
| САО | район Ховрино | 785 | 30.83 | 0.00 | 33.25 | 83.95 | 29.43 | 83.95 |
| САО | район Левобережный | 710 | 17.32 | 0.14 | 24.51 | 78.59 | 16.48 | 78.73 |
| САО | район Восточное Дегунино | 606 | 28.22 | 0.00 | 24.92 | 70.30 | 28.05 | 70.63 |
| САО | Бескудниковский район | 561 | 28.34 | 0.00 | 26.20 | 84.49 | 26.20 | 84.49 |
| САО | Молжаниновский район | 69 | 0.00 | 0.00 | 0.00 | 2.90 | 0.00 | 2.90 |
| ЗАО | район Солнцево | 3,490 | 2.92 | 0.00 | 8.97 | 50.17 | 2.92 | 50.26 |
| ЗАО | Можайский район | 2,062 | 16.63 | 1.02 | 22.99 | 49.08 | 15.57 | 49.27 |
| ЗАО | район Очаково-Матвеевское | 1,978 | 12.39 | 0.00 | 18.10 | 43.98 | 12.08 | 44.08 |
| ЗАО | район Раменки | 1,941 | 11.08 | 0.21 | 20.35 | 64.66 | 10.61 | 64.97 |
| ЗАО | район Кунцево | 1,482 | 18.29 | 2.23 | 28.21 | 46.76 | 17.41 | 46.83 |
| ЗАО | район Ново-Переделкино | 1,194 | 1.17 | 0.00 | 12.48 | 33.67 | 1.17 | 33.75 |
| ЗАО | район Дорогомилово | 1,145 | 4.72 | 6.99 | 15.72 | 69.17 | 4.72 | 69.52 |
| ЗАО | район Филёвский Парк | 1,114 | 16.43 | 1.26 | 26.93 | 54.40 | 15.89 | 54.67 |
| ЗАО | район Крылатское | 1,111 | 7.29 | 0.00 | 10.08 | 91.36 | 6.84 | 91.36 |
| ЗАО | район Фили-Давыдково | 907 | 31.75 | 0.22 | 40.35 | 60.64 | 30.32 | 60.64 |
| ЗАО | район Тропарёво-Никулино | 875 | 20.11 | 0.00 | 25.03 | 71.77 | 18.74 | 71.89 |
| ЗАО | район Проспект Вернадского | 513 | 21.25 | 0.00 | 35.87 | 66.28 | 20.66 | 66.28 |
| СЗАО | район Хорошёво-Мнёвники | 2,393 | 16.67 | 0.00 | 23.86 | 90.60 | 16.59 | 90.60 |
| СЗАО | район Щукино | 1,826 | 13.80 | 0.93 | 17.25 | 66.76 | 13.58 | 67.14 |
| СЗАО | район Митино | 1,767 | 9.62 | 0.00 | 16.24 | 63.04 | 9.62 | 63.10 |
| СЗАО | район Покровское-Стрешнево | 1,625 | 8.37 | 4.06 | 12.18 | 47.45 | 8.06 | 48.80 |
| СЗАО | район Строгино | 1,427 | 15.00 | 0.00 | 15.56 | 85.07 | 13.59 | 85.07 |
| СЗАО | район Южное Тушино | 1,409 | 22.71 | 0.57 | 23.28 | 67.14 | 22.14 | 67.21 |
| СЗАО | район Куркино | 1,118 | 0.00 | 0.00 | 10.29 | 47.50 | 0.00 | 47.67 |
| СЗАО | район Северное Тушино | 977 | 30.40 | 0.00 | 31.01 | 75.74 | 28.97 | 75.84 |
| СВАО | Останкинский район | 1,626 | 9.10 | 2.64 | 12.48 | 69.80 | 8.86 | 70.36 |
| СВАО | район Отрадное | 1,549 | 17.43 | 0.00 | 19.37 | 57.13 | 16.72 | 57.52 |
| СВАО | Ярославский район | 1,236 | 13.43 | 0.65 | 16.83 | 49.35 | 13.11 | 49.51 |
| СВАО | район Марьина Роща | 1,181 | 13.46 | 1.35 | 16.68 | 71.30 | 13.04 | 71.55 |
| СВАО | Алексеевский район | 1,176 | 15.48 | 4.08 | 17.77 | 59.78 | 15.14 | 59.95 |
| СВАО | район Лианозово | 1,172 | 9.64 | 0.00 | 10.32 | 34.73 | 9.22 | 34.90 |
| СВАО | Бутырский район | 1,133 | 15.09 | 2.21 | 17.21 | 76.52 | 14.56 | 76.79 |
| СВАО | Бабушкинский район | 1,008 | 20.54 | 0.00 | 22.92 | 62.50 | 20.24 | 62.80 |
| СВАО | район Бибирево | 887 | 22.44 | 0.00 | 24.92 | 78.13 | 20.86 | 78.13 |
| СВАО | район Северное Медведково | 880 | 25.80 | 0.00 | 26.25 | 64.43 | 23.98 | 64.43 |
| СВАО | Лосиноостровский район | 798 | 24.56 | 0.25 | 28.45 | 74.19 | 23.56 | 74.19 |
| СВАО | район Ростокино | 793 | 16.02 | 1.01 | 17.65 | 68.35 | 15.89 | 68.60 |
| СВАО | район Свиблово | 686 | 20.85 | 0.00 | 23.91 | 74.20 | 19.97 | 74.49 |
| СВАО | Алтуфьевский район | 588 | 18.54 | 0.00 | 19.22 | 63.44 | 18.03 | 63.44 |
| СВАО | район Южное Медведково | 535 | 27.29 | 0.00 | 29.16 | 64.67 | 25.23 | 65.05 |
| СВАО | район Марфино | 486 | 29.84 | 2.06 | 29.84 | 68.31 | 27.78 | 69.14 |
| СВАО | район Северный | 158 | 9.49 | 0.00 | 10.13 | 38.61 | 4.43 | 38.61 |
| ЮВАО | район Печатники | 2,339 | 7.01 | 0.00 | 7.27 | 32.24 | 6.97 | 32.28 |
| ЮВАО | район Люблино | 1,926 | 19.11 | 0.73 | 19.47 | 54.47 | 18.02 | 54.47 |
| ЮВАО | район Лефортово | 1,915 | 8.77 | 2.45 | 11.70 | 54.26 | 8.67 | 54.41 |
| ЮВАО | район Выхино-Жулебино | 1,888 | 13.61 | 0.00 | 25.90 | 61.71 | 13.51 | 62.39 |
| ЮВАО | Нижегородский район | 1,591 | 8.30 | 1.45 | 10.12 | 38.28 | 8.30 | 38.97 |
| ЮВАО | район Марьино | 1,416 | 23.66 | 0.00 | 24.36 | 65.82 | 18.93 | 65.89 |
| ЮВАО | Рязанский район | 1,285 | 21.95 | 0.00 | 26.30 | 54.09 | 21.95 | 54.47 |
| ЮВАО | район Кузьминки | 1,017 | 42.38 | 0.00 | 45.33 | 78.17 | 42.08 | 78.17 |
| ЮВАО | район Текстильщики | 910 | 29.45 | 0.00 | 30.77 | 64.18 | 29.01 | 64.18 |
| ЮВАО | район Капотня | 852 | 6.22 | 0.00 | 8.69 | 11.97 | 6.22 | 12.56 |
| ЮВАО | Южнопортовый район | 816 | 16.18 | 4.66 | 17.89 | 75.98 | 15.56 | 76.35 |
| ЮАО | Даниловский район | 2,224 | 8.59 | 3.42 | 15.11 | 77.47 | 8.59 | 77.97 |
| ЮАО | Донской район | 1,320 | 9.39 | 1.52 | 10.53 | 84.85 | 9.17 | 84.85 |
| ЮАО | район Царицыно | 1,288 | 23.91 | 0.00 | 25.70 | 50.00 | 23.84 | 50.85 |
| ЮАО | район Москворечье-Сабурово | 1,207 | 10.44 | 0.00 | 12.10 | 34.96 | 9.69 | 35.21 |
| ЮАО | район Нагатино-Садовники | 1,170 | 13.93 | 0.17 | 16.32 | 43.33 | 13.76 | 43.68 |
| ЮАО | Нагорный район | 1,111 | 18.54 | 0.00 | 19.44 | 43.56 | 18.27 | 43.74 |
| ЮАО | район Чертаново Южное | 1,046 | 21.80 | 0.00 | 24.47 | 40.06 | 20.84 | 40.15 |
| ЮАО | район Бирюлёво Восточное | 1,034 | 19.25 | 0.00 | 23.31 | 50.68 | 18.18 | 51.64 |
| ЮАО | район Бирюлёво Западное | 940 | 14.79 | 0.00 | 13.83 | 46.49 | 14.68 | 46.70 |
| ЮАО | район Орехово-Борисово Южное | 873 | 21.42 | 0.00 | 23.94 | 61.17 | 21.08 | 61.40 |
| ЮАО | район Нагатинский Затон | 832 | 26.68 | 0.12 | 29.81 | 57.57 | 26.20 | 57.69 |
| ЮАО | район Чертаново Центральное | 788 | 20.69 | 0.00 | 23.35 | 40.74 | 19.54 | 40.74 |
| ЮАО | район Зябликово | 679 | 23.27 | 0.00 | 23.27 | 58.32 | 21.50 | 58.32 |
| ЮАО | район Орехово-Борисово Северное | 622 | 22.67 | 0.80 | 24.92 | 74.92 | 20.58 | 76.21 |
| ЮАО | район Чертаново Северное | 586 | 20.65 | 0.00 | 26.96 | 46.59 | 19.80 | 46.76 |
| ЮАО | район Братеево | 461 | 19.09 | 0.00 | 19.52 | 53.36 | 11.93 | 53.36 |
| ЮЗАО | район Ясенево | 1,324 | 23.04 | 0.00 | 23.41 | 63.82 | 21.98 | 63.82 |
| ЮЗАО | Академический район | 1,126 | 28.06 | 2.22 | 25.04 | 78.42 | 27.89 | 78.69 |
| ЮЗАО | район Коньково | 1,054 | 26.47 | 0.00 | 26.47 | 73.53 | 25.05 | 73.72 |
| ЮЗАО | район Черёмушки | 959 | 29.20 | 0.00 | 29.72 | 53.39 | 29.09 | 53.39 |
| ЮЗАО | район Зюзино | 919 | 40.59 | 0.22 | 39.61 | 64.53 | 40.37 | 64.53 |
| ЮЗАО | Обручевский район | 819 | 16.36 | 0.00 | 19.29 | 53.97 | 11.48 | 53.97 |
| ЮЗАО | район Тёплый Стан | 650 | 27.85 | 0.00 | 28.77 | 75.54 | 27.23 | 75.54 |
| ЮЗАО | Гагаринский район | 641 | 15.60 | 6.08 | 16.54 | 76.91 | 15.60 | 77.38 |
| ЮЗАО | район Котловка | 581 | 36.83 | 0.17 | 37.01 | 77.62 | 36.83 | 77.80 |
| ЮЗАО | Ломоносовский район | 528 | 29.73 | 0.00 | 31.63 | 76.33 | 27.65 | 76.33 |
| ЮЗАО | район Северное Бутово | 381 | 17.85 | 0.00 | 27.82 | 58.53 | 17.32 | 58.53 |
| ВАО | район Перово | 1,993 | 23.08 | 0.75 | 24.18 | 53.29 | 22.73 | 53.39 |
| ВАО | район Соколиная Гора | 1,950 | 13.69 | 1.23 | 15.13 | 66.77 | 13.38 | 66.82 |
| ВАО | район Косино-Ухтомский | 1,630 | 3.80 | 0.00 | 4.54 | 79.14 | 3.74 | 79.14 |
| ВАО | район Сокольники | 1,545 | 7.96 | 4.01 | 11.00 | 64.27 | 7.83 | 65.31 |
| ВАО | район Преображенское | 1,428 | 12.96 | 0.91 | 15.97 | 64.22 | 12.89 | 64.29 |
| ВАО | район Гольяново | 1,406 | 25.82 | 0.00 | 25.04 | 76.24 | 25.53 | 76.46 |
| ВАО | район Измайлово | 1,246 | 23.84 | 1.44 | 27.77 | 71.99 | 23.76 | 72.15 |
| ВАО | район Богородское | 1,226 | 28.87 | 0.41 | 32.71 | 76.26 | 28.63 | 76.26 |
| ВАО | район Вешняки | 1,018 | 21.22 | 0.10 | 20.33 | 65.13 | 21.12 | 65.13 |
| ВАО | район Новогиреево | 845 | 33.25 | 0.59 | 33.25 | 69.47 | 33.14 | 69.47 |
| ВАО | район Ивановское | 820 | 28.90 | 0.00 | 28.17 | 77.44 | 28.78 | 77.44 |
| ВАО | район Метрогородок | 814 | 15.85 | 0.00 | 17.57 | 73.34 | 15.85 | 73.59 |
| ВАО | район Северное Измайлово | 703 | 44.81 | 0.00 | 42.39 | 83.50 | 44.67 | 83.64 |
| ВАО | район Восточное Измайлово | 524 | 34.35 | 0.95 | 36.45 | 79.20 | 34.16 | 79.20 |
| ВАО | район Новокосино | 460 | 35.65 | 0.00 | 38.70 | 80.87 | 34.35 | 80.87 |
| ВАО | район Восточный | 339 | 5.01 | 3.83 | 13.57 | 15.04 | 4.72 | 15.04 |
| ЦАО | Басманный район | 3,796 | 3.08 | 8.01 | 12.51 | 79.69 | 2.98 | 80.03 |
| ЦАО | Пресненский район | 3,231 | 8.82 | 5.35 | 14.45 | 76.66 | 8.79 | 76.79 |
| ЦАО | Тверской район | 3,108 | 2.35 | 5.41 | 7.46 | 82.63 | 2.32 | 83.75 |
| ЦАО | район Хамовники | 2,793 | 3.97 | 8.45 | 7.81 | 78.30 | 3.97 | 79.63 |
| ЦАО | Таганский район | 2,571 | 8.05 | 4.86 | 15.13 | 76.97 | 7.66 | 77.36 |
| ЦАО | район Замоскворечье | 1,819 | 4.12 | 7.26 | 8.47 | 76.53 | 4.12 | 76.91 |
| ЦАО | Красносельский район | 1,587 | 4.28 | 7.75 | 7.62 | 73.66 | 4.28 | 73.79 |
| ЦАО | Мещанский район | 1,504 | 6.78 | 7.05 | 8.78 | 80.98 | 6.72 | 81.18 |
| ЦАО | район Якиманка | 1,313 | 2.59 | 3.27 | 7.92 | 71.90 | 2.59 | 72.58 |
| ЦАО | район Арбат | 858 | 0.58 | 10.37 | 2.45 | 85.66 | 0.58 | 86.01 |
| НАО | район Коммунарка | 8,988 | 0.49 | 0.00 | 4.38 | 21.94 | 0.49 | 22.01 |
| НАО | район Внуково | 2,106 | 0.24 | 0.00 | 3.75 | 10.87 | 0.24 | 10.87 |
| НАО | Филимонковский район | 2,093 | 3.58 | 0.00 | 9.41 | 16.77 | 3.58 | 16.87 |

---

Prepared by d12-series-audit (task-12). Counts derive deterministically from the inputs and hashes above; the scan was a one-off script (write scope: D12 deliverables only) and no pipeline file was changed.
