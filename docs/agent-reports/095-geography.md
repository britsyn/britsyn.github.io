# 095 — Geographic Accuracy Testing — PAUSED (partial)

Status: paused by lead instruction before deliverables were written. No source edits.
No `tools/qa/geography-check.mjs` or `data/qa/geography.json` exist yet; the checks below were done in ad-hoc Node/Python probes only, not by the final checker script.

## What was examined
- `public/world/manifest.json`: 1404 tiles (tx -19..16, tz -18..20 = 36x39 full grid), 1024 m tiles, counts: 198951 buildings, 479461 roads, 2548 water, 86566 green, 276843 trees, measured 3085, inferred 195866. extent (-19456,-18432)-(17408,21504).
- `src/data/landmarks.ts`: 17 LANDMARKS + 13 START_PLACES = 30 curated entries (NOT 500+). Lead asked about a 500+ landmark corpus; landmark-spotcheck independently confirmed there is no other landmark dataset in the repo. Clarification was requested from lead.
- Quick stats: all building rings had points within 0..1024 (0 violations); building heights min 1.5 m, max 540 m, p50 23.7, p99 77.8, 4 below 2 m. Search index 5000 items (metro 443, street 2458, building 551, water 251, poi 847, park 450).

## Preliminary probe results (to be re-verified by the script)
- Extent covers the manifest bbox by whole-tile snapping (expected).
- Landmark pair haversine distances: St Basil↔Red Square 205 m; Christ Saviour↔Kremlin 1116 m; MSU↔Kremlin 7695 m; VDNKh↔Ostankino 1777 m; Kremlin↔Red Square 287 m; GUM↔Red Square 116 m; Bolshoi↔Red Square 724 m; History Museum↔Red Square 252 m; Christ Saviour↔Red Square 1400 m; Luzhniki↔Gorky 3304 m; Moscow City↔Kremlin 4958 m; MSU↔Luzhniki 2025 m; VDNKh↔Kremlin 8390 m; Ostankino↔Kremlin 7583 m; Sokolniki↔VDNKh 4136 m; MSU↔Moscow City 5191 m.
- Terrain: 257x257, 66049 finite heights, extent exactly equals world extent, 108.4..260.5 m. Against raw N55E037.hgt.gz at 289 sampled nodes: mean abs diff 1.25 m, max abs 12.3 m (consistent with area averaging).
- FINDING: search index coverage: 2/5000 items fall just outside the world extent and their tile does not exist: «Калужское шоссе» (55.560766,37.443143 → tx -11, tz 21, ~183 m beyond maxZ) and «Осташковское шоссе» (55.921571,37.663881 → tx 2, tz -19, z -18432.9, 0.9 m beyond minZ, row above extent). Also 50/5000 are outside the manifest coverage bbox but (except those 2) inside the snapped tile extent: kinds 40 street, 9 park, 1 water. Existing validate_world.py accepts these via ±0.05° tolerance. This should be reported as a fail in the search coverage check.

## Remaining (after resume)
1. Write `tools/qa/geography-check.mjs` implementing manifest tile existence/parse/count equality, extent vs bbox, curated landmark + 500+ corpus checks, pair distance windows, terrain coverage, 100-building deterministic sample, search coverage.
2. Run it and write `data/qa/geography.json` with pass/fail table + evidence.
3. Resolve with lead what the '500+' georeferenced landmark corpus should be (candidates: 1290 search poi+metro items; 8977 named tile buildings; curated arrays only have 29).

## Blockers
- Waiting on lead clarification for the 500+ landmark source (message sent); paused per lead instruction.
