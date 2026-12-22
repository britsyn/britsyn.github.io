# 056 — Bicycle Infrastructure and Rental Stations

- **Agent:** 056 (Streets and Urban Environment)
- **Date:** 2026-12-22
- **Method:** read-only audit of source, pipeline code and processed/rendered data; no build, no browser run, no pipeline re-run. One read-only Python scan over all 1,404 tile JSONs; one grep over the 5,000-item search index.

## Verdict: **PARTIAL** — cycleways are present as one OSM road class and get a distinct colour; rental stations and any dedicated bicycle-infrastructure layer are MISSING.

| Acceptance criterion (`AGENTS.md:84`) | Result | Evidence |
|---|---|---|
| Cycle lanes highlighted | **PARTIAL** | `highway=cycleway` records exist and are teal in the 3D road mesh and local minimap; there is no dedicated highlight, lane marking or dedicated renderer. |
| Rental station markers placed centrally | **MISSING** | No rental data, no POI/search entries, no markers, no module. |
| Deliverable `src/world/bikeInfra.ts` | **MISSING** | File does not exist; `bikeInfra` appears only in ledgers/docs, never in `src/`. |

## What is actually implemented

### Data and geometry (cycleways only)
- Road class contract: `tools/geo/roads.py:3-6` (class 10 = cycleway, 11 = path, 12 = other); mapping `HIGHWAY_CLASS["cycleway"] = 10` at `tools/geo/roads.py:27`; default width 2.5 m at `tools/geo/roads.py:45`.
- `data/processed/stats.json`: `roadClasses["10"] = 2442` (line 80), `roadWayClasses["10"] = 1876` (line 95). That is **2,442 of 479,461 road records = 0.51%**. A read-only Python scan of `public/world/tiles/*.json` confirms 2,442 class-10 records, **450,413 m (450.4 km)** of polyline, spread over **483 of 1,404 tiles (34.4%)**; the central 5×5 tile window contains 121 class-10 records in 21 tiles.
- Schema is minimal: `RawRoad { p, c, w, n?, b? }` (`src/types.ts:3`). No `cycleway=*`, `bicycle=*`, `surface`, or lane-count field is carried, and `tools/geo/roads.py` never reads those tags. So only independently mapped `highway=cycleway` ways are represented; painted on-road bike lanes (`cycleway=lane` etc. on a street) are not. I did not re-parse the raw PBF to quantify how many such tags the Moscow extract contains.
- Rendering is generic road-ribbon rendering: `src/world/tileGeometry.ts:241-248` takes `ROAD_COLORS[road.c]`, draws the ribbon at `ROAD_LIFT`, with no cycle-specific width, markings or material. Class 10 gets its own teal colour `[0.23,0.42,0.38]` at `src/render/facadeMaterials.ts:188-192` (index 10, line 191); it gets no sidewalk apron (only cls ≤ 5, `tileGeometry.ts:245`) and no centre dashes (only cls ≤ 4, `tileGeometry.ts:247`).
- Local minimap gives class 10 its own stroke colour `#76a896` (`src/ui/minimap.ts:51`, in the road draw loop at 49-61); footways/paths are `#8b8874`/`#857d69`-family there. No bicycle-specific marker or legend.
- Cycleways are correctly excluded from motor traffic (`src/world/traffic.ts:324`) and from street-name plates (`src/world/streetLabels.ts:131`, `bestClass >= 9`).

### Rental stations
- **Zero** rental stations in code or data. There is no `bicycle_rental` handling: `AMENITY_POI_SCORE` (`tools/geo/build_world.py:77-85`) has no `bicycle_rental`; `poi_score()` (`build_world.py:143-167`) never reads it; and the 5,000-item `public/world/search.json` has no rental POI (only lexical hit is the street name «Велозаводская улица»).
- No rental marker/instancing code: grep for station/rental in `src/world`, `src/main.ts`, `src/data` finds only lamp/railing spacing helpers in `src/world/streetFurniture.ts:303-304,429-432,535-547`.
- Moscow open data is not ingested: `docs/data/MOSCOW_OPEN_DATA.md:49-52` lists 897 «Дорожки велосипедные» (415 records), 64061 covered bike parking (14), and says these «can annotate» (line 62) — no loader, no data file, no counts in `stats.json`. No rental-station dataset is identified there.
- No `src/world/bikeInfra.ts` (the registry-assigned deliverable, `AGENTS.md:84`); `ls src/world/bikeInfra.ts` → no such file, and no `bikeInfra` import exists anywhere in `src/`.

### Related but not bicycle infrastructure
`src/world/bikeModel.ts` is the player bicycle rig; `src/gameplay/player.ts` is physics. Neither marks lanes or stations.

## Gaps
1. No dedicated bicycle infrastructure layer at all: no `bikeInfra.ts`, no lane highlight, no bicycle wayfinding, no rental stations.
2. On-street cycle lanes (`cycleway=*` / `bicycle=*` tags on regular streets) are dropped by the pipeline; only separately mapped `highway=cycleway` lines survive, so likely coverage of Moscow's painted bike lane network is incomplete (not quantified).
3. No per-class length metric in `stats.json` (only record/way counts) and no test/fixture asserting class-10 presence or rental-station placement.
4. No bicycle-data enrichment from the two Moscow open-data bicycle layers listed in the data survey.

## Recommendations (prioritized)
1. **P1 — Add rental stations end-to-end, centrally.** New extraction for OSM `amenity=bicycle_rental` (or a licensed Moscow dataset with coordinates): include in POI/search scoring (`build_world.py:77-85`), then draw instanced, labelled station markers (e.g. a small teal node + «Велопрокат»/operator label) and make them discoverable. Acceptance explicitly requires «rental station markers placed centrally».
2. **P1 — Make cycle infrastructure legible and complete.** Extend the road record with cycle-lane flags (`cycleway=lane|track|opposite_lane`, `bicycle=designated`) and render on-road lanes as an offset accent stripe; brighten class 10 (or add a dedicated lane material + edge) so it reads as a highlight, not just a muted teal ribbon. Keep the existing minimap colour at `src/ui/minimap.ts:51` and add a legend.
3. **P2 — Instrument and verify coverage.** Add `cyclewayKm` / lane counts to `stats.json`, a class-10 density check for the central tiles, and a small smoke test that a known central cycleway (e.g. along the boulevards/embankments) exists and is rendered; ingest the 415-record Moscow bike-path layer if licensing permits as an annotation overlay.

## Evidence line
Commands run (read-only): `ls src/world/bikeInfra.ts` (absent); greps for bike/cycle/rental across `src`, `tools/geo`, `docs`; Python scan of 1,404 tile JSONs → 2,442 class-10 records / 450,413 m / 483 tiles; `stats.json` `roadClasses["10"]=2442`, `roadWayClasses["10"]=1876`; search-index scan → 0 rental POIs. No browser/Playwright, no build, no tests run; no source files changed — only this report.
