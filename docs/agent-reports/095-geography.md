# 095 — Geographic Accuracy Testing

Status: COMPLETE (resumed after lead clarification). Result: **12/14 checks pass, 2 fail (one root cause)**.

## Deliverables (assigned files only; no source edits)

- `tools/qa/geography-check.mjs` — independent Node ESM checker (no imports from `src/`), deterministic, exits 0/1.
- `data/qa/geography.json` — machine-readable pass/fail table, evidence and sampled records.
- This report.

Command run: `node tools/qa/geography-check.mjs` (exit 1 because the search-coverage check fails), elapsed 2254 ms,
generated 2026-12-22T12:28Z (see JSON `generated`). `node --check` passed first. No application source, data,
or other agent files were modified.

## Pass/fail table (14 checks)

| Check id | Result | Evidence |
|---|---|---|
| manifest_tile_grid_complete | PASS | expected grid 36x39 = 1404; manifest 1404; duplicates 0; missing 0; extra 0; tile files missing 0; unlisted files 0 |
| manifest_tiles_exist_parse | PASS | 1404/1404 parsed; missing 0; parse errors 0; byte-size mismatches 0; tx/tz/v/size mismatches 0 |
| manifest_counts_equal | PASS | per-tile count mismatches 0, measured+inferred != buildings 0, aggregate mismatches [], manifest field mismatches [] |
| world_extent_covers_bbox | PASS | covers=true; margins W/E/N/S = 978.5/907.8/618.5/399.2 m; extent is tile-aligned=true; bbox tile range tx -19..16 tz -18..20 inside grid=true |
| curated_landmarks_in_tiles | PASS | 30/30 curated entries valid and inside non-empty tiles (17 LANDMARKS + 13 START_PLACES; 23 distinct ids); 0 bad |
| curated_duplicate_agreement | PASS | 7 shared ids; max separation 3.34 m; all <= 25 m = true |
| landmark_sanity_distances | PASS | 16/16 pairs pass; max abs(haversine-lawOfCosines) = 0.00003 m; max equirect rel diff = 0 |
| tiles_terrain_coverage | PASS | 257x257 grid, 66049/66049 finite; extent match=true; metadata match=true; tile bounds outside terrain 0; tile-centre samples valid 1404/1404; range 108.4..260.5 m |
| terrain_srtm_source_agreement | PASS | 289 nodes sampled; mean abs(diff) 1.25 m, max 12.3 m; voids 0; outside 0 |
| building_sample_100 | PASS | sample 100/100 over 100 distinct tiles (seed 610453); passing 100; heights 4..77.8 m; all coords 0..1024, closed rings, area>=12 m2, height 1..600 m |
| buildings_all_in_bounds | PASS | 198951 buildings, 1489671 vertices checked; coord violations 0; height violations (>600 m, <=0 or NaN) 0; height range 1.5..540 m |
| search_index_schema | PASS | 5000 items; invalid 0; duplicate name+kind 0; kinds {"metro":443,"street":2458,"building":551,"water":251,"poi":847,"park":450} |
| search_items_inside_coverage | FAIL | 4998/5000 inside listed non-empty tiles; outside 2 -> "Калужское шоссе" (55.560766,37.443143) tx -11 tz 21; "Осташковское шоссе" (55.921571,37.663881) tx 2 tz -19 |
| georeferenced_landmark_corpus_500plus | FAIL | 5030 georeferenced points (>=500); 5028/5030 inside non-empty tiles; 2 outside |

## Root-cause finding: 2/5000 search items outside the world extent

- index 449 `Калужское шоссе` (street) 55.560766,37.443143 → world (-10897.3, 21686.8) → tile tx -11, tz 21;
  tile missing; 182.8 m beyond maxZ 21504.
- index 1796 `Осташковское шоссе` (street) 55.921571,37.663881 → world (2914.7, -18432.9) → tile tx 2, tz -19;
  tile missing; 0.9 m beyond minZ -18432.
- 4998/5000 items are inside listed non-empty tiles. These 2 items come from search.json; both map to
  nonexistent manifest tiles. Lead reports the UI now filters nonexistent-tile search items; the data-level
  check remains FAIL (no source edits were made in this task).
- Additional warning (not counted as a failure): 50/5000 items are outside the raw manifest.coverage bbox
  (40 street, 9 park, 1 water); 48 of those are inside the snapped world extent, 2 are the above.
- The search-item-coverage failure is counted twice in the 14 rows: once directly and once via the
  '500+ georeferenced landmark corpus' row (5030 points = 30 curated + 5000 search; 5028/5030 in tiles).

## Evidence highlights

- Manifest: 1404/1404 tile files parse; 0 missing; 0 parse errors; 0 byte mismatches; 0 tx/tz/v/size mismatches;
  grid exactly 36x39 (tx -19..16, tz -18..20), 0 duplicates, 0 extra files. Counts: 198951 buildings, 479461 roads,
  2548 water, 86566 green, 276843 trees, measured 3085, inferred 195866; all per-tile counts and totals equal
  manifest; measured+inferred == buildings for every tile; height.bySource sums to 198951.
- Extent: (-19456,-18432)..(17408,21504), tile-aligned, covers the coverage bbox with margins
  W 978.5 m / E 907.8 m / N 618.5 m / S 399.2 m; bbox tile range tx -19..16, tz -18..20 is inside the grid.
- Curated landmark data: 17 LANDMARKS + 13 START_PLACES = 30 entries (23 distinct ids; 7 ids appear in both
  lists). NOTE: lead said 29; the actual file has 30. All 30 are valid and land in listed non-empty tiles.
  7 same-id pairs agree: max separation 3.34 m (<=25 m acceptance bound).
- Sanity distances (independent haversine, R=6371008.8 m): st-basil↔red-square 205.4 m; christ-saviour↔kremlin
  1116.3 m; msu↔kremlin 7695.3 m; vdnkh↔ostankino 1776.7 m; kremlin↔red-square 286.9 m; gum↔red-square 115.9 m;
  bolshoi↔red-square 724.3 m; history-museum↔red-square 252.5 m; christ-saviour↔red-square 1399.9 m;
  luzhniki↔gorky 3303.7 m; moscow-city↔kremlin 4957.6 m; msu↔luzhniki 2025.4 m; vdnkh↔kremlin 8390.3 m;
  ostankino↔kremlin 7583.1 m; sokolniki↔vdnkh 4135.9 m; msu↔moscow-city 5190.8 m — all 16 pass broad
  plausibility windows. Cross-formula: max |haversine − spherical law of cosines| 0.00003 m (equirect rel diff 0).
- Terrain: 257x257 = 66049 finite heights, range 108.4..260.5 m, mean 161.955 (metadata mean 161.95); terrain
  extent equals world extent; metadata matches min/max/mean; grid spacing 144 x 156 m; 1404/1404 tile centres
  sample finite and in range. Raw SRTM cross-check at 289 nodes: mean |diff| 1.25 m, max 12.3 m, 0 voids.
- Building sample: deterministic seed 0x095095 (610453), 100 distinct tiles, 100/100 pass; sampled heights
  4..77.8 m; all vertices in 0..1024, rings closed, area >=12 m², height within 1..600 m.
- Buildings global: 198951 buildings / 1489671 vertices, 0 coordinate violations, 0 height violations;
  height range 1.5..540 m (4 buildings < 2 m).
- Search index schema: 5000 items, 0 invalid, 0 duplicate (name+kind); kinds metro 443, street 2458,
  building 551, water 251, poi 847, park 450.

## Method / caveats

- The checker re-implements haversine, spherical-law-of-cosines, equirectangular distance and the
  ORIGIN 55.7558/37.6173 tangent-plane projection; it does not import src/geo/coords.ts.
- `landmarks.ts` is read with a small dependency-free object-literal scanner (a plain .mjs cannot import .ts).
- The 16 pair sanity windows are hand-set broad Moscow-geography plausibility bands (metres), not survey
  tolerances; the independent formula agreement is checked separately. There is no external authoritative
  coordinate dataset, so the 'known places within 25 m' acceptance is evidenced by the same-id duplicate
  agreement (max 3.34 m) plus the pair windows, not by a geocoder.
- Per lead clarification the 500+ georeferenced-landmark corpus = 30 curated entries + 5000 search items = 5030.
- Search coverage is judged against the served world tile extent; the separate raw-bbox shortfall is a warning.

## Remaining

- Data-level search coverage failure: 2 items outside the extent. UI filtering is the reported mitigation.
- No other open items.

## Lead follow-up — 16:26 MSK
Root cause fixed at source: `tools/geo/search.py` now accepts a tile-extent predicate from `build_world.py`, and `tools/geo/patch_search_extent.py` replaced the two invalid rows (Калужское шоссе → Лыжная трасса Альфа-Битца; Осташковское шоссе → улица Лебедева) with real in-tile road names, keeping 5,000 unique items. Re-ran `node tools/qa/geography-check.mjs`: **14/14 PASS, ok=true** (generated 2026-12-22T13:26:57Z). Added `tools/qa/coverage-audit.mjs` → `data/qa/coverage.json`: 4/4 PASS; all 922 MKAD-named road records / 3,353 vertices inside the tile extent with ≥1,046 m margin. See [COVERAGE.md](../COVERAGE.md).
