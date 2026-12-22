# 060 — Gorky Park and Muzeon (Nature and Environment)

**Verdict: PARTIAL.** Gorky Park and Muzeon exist as real OSM-derived green polygons with deterministic trees and OSM path records, rendered by the generic tile pipeline. Gorky is a curated start place and a `park` search result. But there is no park-specific module (`src/world/parks.ts` is absent), no in-world name label for either park, Muzeon exists only as a POI search hit, and tree coverage inside Gorky's own polygons is sparse and uneven.

**Scope/method.** Static code + JSON audit only: no browser, no Playwright, no source edits. One-off Node scripts read `public/world/tiles/{tx}_{tz}.json`, `public/world/manifest.json`, `public/world/search.json` and `data/processed/stats.json`; polygons were located by warp/point-in-polygon from the two search coordinates, and Gorky's clipping pieces were checked for shared tile-border segments (>1 m overlap). Derived counts below are from those scripts, not stored in the repo.

## What is actually implemented

### Global data / generic rendering

- `data/processed/stats.json:11-12` — 1,404 tiles, **86,566 green polygons**, **276,843 trees**; `:122-135` breaks green down by class: 2,441 park, 19,706 forest/wood, 36,525 grass, 661 garden, 27,233 recreation/pitch. `:137-147` — densities by class (0.0045/m² for park) and a **250-tree-per-tile cap**, with 200 tiles capped.
- `data/processed/stats.json:151-158` — search index: 5,000 items, **450 `park` items** (of 847 POI).
- Green is classified from OSM land cover in `tools/geo/water.py:44-53` (`leisure=park` → class 0); green areas are clipped per tile and park names are submitted to search in `tools/geo/build_world.py:649-710`.
- Trees are seeded deterministic scatter inside clipped green polygons, density by class, rejected inside buildings/water, capped at 250/tile: `tools/geo/tiles.py:23-24` (densities, cap) and `:264-366` (`sample_trees`).
- Rendering: `src/world/tileGeometry.ts:225-231` builds one merged green mesh per tile from all `tile.green`; `:302-323` builds two `InstancedMesh` tree groups from `tile.trees` lifted to terrain (`trees_linden`, `trees_birch`; only **2** species, not the 4 required by role 58). Paths/roads are rendered generically by `:240-250`; class mapping is in `tools/geo/roads.py:16-35` (9 footway, 10 cycleway, 11 path, 12 steps).
- Green also appears on the minimap (`src/ui/minimap.ts:42`) and overview raster (`tools/geo/overview.py:57`).

### Gorky Park and Muzeon geometry and trees

Point-in-polygon using the search coordinates: `Парк Горького` (55.727931, 37.600275) → tile `-2_3`; start place (55.72920, 37.60080) → `-2_2`; main gate (55.731438, 37.603423) → `-1_2`. Those three pieces plus `-1_3` share tile-border segments, forming one connected clipped component:

| tile | green records | trees in tile | Gorky clipped piece m² | tree points inside that piece |
|---|---:|---:|---:|---:|
| `-2_2` | 137 | 18 | 106,930 | 0 |
| `-2_3` | 119 | 50 | 207,992 | 43 |
| `-1_2` | 242 | 176 | 158,393 | 93 |
| `-1_3` | 167 | 210 | 50,608 | 78 |
| **Gorky total** | | **454** | **523,923 (52.4 ha)** | **214** |

- Muzeon: search coordinate (55.735609, 37.606756) falls in dedicated class-0 polygon `-1_2` (area **161,064 m² = 16.1 ha**), with **72** tree points inside. It has no border adjacency to Gorky's component, so it is a separate park polygon (the 161,064 m² figure is its one clipped piece).
- Tree counts above are ray-casts against outer rings only (hole rings not subtracted) and are a derived approximation; tile totals are exact manifest/tile values.
- Tree density is already low by construction: class-0 nominal is 0.0045 trees/m² = 45/ha (`tools/geo/tiles.py:23`), before the 250/tile cap and building/water rejection. Delivered density inside the park polygons is **214/52.4 ha = 4.1 trees/ha** for Gorky and **72/16.1 ha = 4.5/ha** for Muzeon. Gorky's 10.7 ha western piece (`-2_2`) has **0 trees** even though that tile records 18 trees elsewhere.
- Paths: taking road-record midpoints inside the combined Gorky+Muzeon polygons yields **334 footway (c=9), 51 steps (c=12), 2 path (c=11), 19 service (c=6), 1 pedestrian (c=8), 0 cycleway (c=10)**. Midpoint test undercounts roads crossing polygon edges, but confirms real OSM park paths/steps are present in the data and get the generic road rendering. No Gorky-specific path, embankment or river-edge treatment exists in code.

### Labels / discoverability

- **Start place:** `src/data/landmarks.ts:34` has `{ id: 'gorky', ru: 'Парк Горького', en: 'Gorky Park', lat: 55.72920, lon: 37.60080, heading: 300 }` in `START_PLACES` (`:27-41`); the cover's quick list includes it via `src/ui/ui.ts:91`. **No Muzeon start place**.
- **Search:** single-line `public/world/search.json:1` contains `Парк Горького` → `k: park` at 55.727931, 37.600275, and `Парк искусств Музеон` → **`k: poi`** at 55.735609, 37.606756. Also nearby: `Музей Парка Горького` (poi) and `Арка главного входа в ЦПКиО им. Горького` (building). There is no `park`-kind Muzeon item.
- **No in-world name label.** `RawPolygon` (`src/types.ts:4-8`) is only `{ o, h?, k? }` — green polygons carry no name. `src/world/streetLabels.ts:108-112,295-326` collects label names from `road.n` only; grep shows no green/park label builder. So the Cyrillic park name is visible only in UI lists/search, never in the 3D world.
- **No park model or dedicated code.** Grep for `Gorky|Muzeon|Горьк|Музеон` in `src` finds only the `START_PLACES` entry (`src/data/landmarks.ts:34`) and the quick-list id (`src/ui/ui.ts:91`). `src/world/landmarks.ts` has no Gorky/Muzeon landmark (Zaryadye is the only park model). `src/world/parks.ts`, plus `greenery.ts` and `trees.ts` named in the role ledger, do not exist (listed `src/world` has 11 other files).

## Verdict detail

| Surface | Verdict | Basis |
|---|---|---|
| Gorky green polygon present, clipped, rendered | **PASS** | 4 connected pieces, 523,923 m²; generic green mesh & tiles |
| Muzeon green polygon present, clipped, rendered | **PASS** | 1 piece, 161,064 m²; generic green mesh & tiles |
| Trees inside parks | **PARTIAL** | 214 Gorky / 72 Muzeon; western Gorky piece 0; only 2 species; nominal density not reached |
| Gorky label | **PARTIAL** | start place + `park` search; no in-world label |
| Muzeon label | **PARTIAL** | only POI search; no start place; no in-world label |
| Dedicated park implementation (`src/world/parks.ts`) | **MISSING** | file absent; only generic code paths |
| Acceptance “trees, paths and river edge read clearly at Gorky Park” | **GAP** | data supports polygons/trees/paths, but no browser/visual evidence was taken here; no dedicated river-edge feature exists |
| **Overall** | **PARTIAL** | geography and rendering foundation are real; park-specific acceptance is not demonstrated |

## Sharp recommendations (max 3)

1. **P0 — make the parks nameable and visible.** Add the missing `src/world/parks.ts` (or an explicit park-label path) that draws Cyrillic sprites at Gorky and Muzeon, and retain a name on named green polygons (extend `RawPolygon`/schema; today `o/h/k` only). Add Muzeon to `START_PLACES` and give its search record `k: park`; keep `ui.ts:91` quick list in sync. This closes the clearest user-visible gap.
2. **P0 — fix and gate Gorky tree coverage.** Investigate why Gorky's 106,930 m² `-2_2` piece receives 0 of the tile's 18 trees (likely building/water rejection or pre-cap allocation), then add a data-level assertion: every Gorky clipped piece has trees and Gorky's tree count is comparable to nominal class-0 density. Also add at least 2 more species in `treeGeometry` to meet role 58's 4-silhouette requirement and improve park read.
3. **P1 — add a named-polygon validation fixture.** Extend `tools/geo/validate_world.py`/validation to assert for `Парк Горького` and `Музеон`: polygon presence across expected tiles, area, in-polygon tree count, footway/cycleway counts, and (once added) label/start-place/search entries. Today these facts are only obtainable by an ad-hoc audit script, so regressions would go unnoticed.

**Evidence run (all read-only):** Node point-in-polygon/area/adjacency audit over tiles `-2_2,-2_3,-1_2,-1_3` (and neighbours) → numbers above; `grep`/`sed` over `src`, `tools/geo`; JSON loads of manifest, search, stats. Not run: browser, Playwright, unit tests, build. No source files edited.
