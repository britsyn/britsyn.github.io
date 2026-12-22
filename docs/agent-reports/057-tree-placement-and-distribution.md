# 057 — Tree Placement and Distribution

**Agent:** 057 (Tree Placement and Distribution, Nature and Environment) · **Date:** 2026-12-22
**Scope:** geodata tree placement, counts, tile cap, and what actually reaches the renderer. **Method:** source review + independent Python/shapely re-audit of all 1,404 tile JSONs (276,843 trees). No source edits, no browser/Playwright run.

## Verdict: PARTIAL

Deterministic scatter, the 250/tile cap, and same-tile building/water exclusion are real and verified (0 collisions in 276,843 trees). But placement ignores roads/paths: **12,621 trees (4.56%) sit inside a road or path corridor** (2,124 hit events on service roads alone). The 250 cap binds on an estimated 1,212 tiles, flattening all large forest/park tiles to the same ceiling; 1,012 over-cap tiles end below 250 because rejected candidates are never refilled. Cross-tile building avoidance is not handled. Not a clean PASS.

## What is actually implemented

### Geodata generation — `tools/geo/tiles.py` (no `src/world/trees.ts`)

- `AGENTS.md` rows 57/58/62 assign `src/world/trees.ts`; **that file does not exist**. Placement lives in `tools/geo/tiles.py` (`sample_trees`, lines 264–365) + `tools/geo/build_world.py`; rendering in `src/world/tileGeometry.ts`. No owned module for the role.
- **Call site:** `tools/geo/build_world.py:831-839` calls `sample_trees(greens, blds, water, tx, tz)` once per tile and stores `tile.trees` only when non-empty; `capped_tiles` counts `len(trees) >= 250` (lines 832–834). Exported as `stats.json` fields `capPerTile: 250`, `cappedTiles: 200` (`data/processed/stats.json:137-147`).
- **Inputs:** only clipped green polygons (5 land-cover classes). No road-side or `natural=tree` source. Densities `GREEN_DENSITY` at `tiles.py:23`: class 0 = 0.0045, 1 = 0.012, 2 = 0.0012, 3 = 0.004, 4 = 0.0008 trees/m²; `MAX_TREES_PER_TILE = 250` (`tiles.py:24`).
- **Allocation:** `desired = clipped green area × class density`; if the sum exceeds 250, every class is scaled by the same factor (`tiles.py:290-291`); floor + largest-remainder rounding (292–306); per-polygon rejection sampling with `tries < 40` (310–328).
- **Exclusion:** same-tile building and water records → `STRtree`; intersecting points are dropped (`tiles.py:336-355`). **No road/path exclusion, no minimum spacing, no cross-tile footprints.**
- **Cap, seed, output:** hard trim to 250 (`tiles.py:357-359`); `PCG64(blake2b('trees:tx:tz'))` (285); scale U(0.75–1.25) (361); rounded to 0.1 m (363–364).
- **Validation/tests:** `tools/geo/validate_world.py:232-246` enforces list, ≤250 cap, in-bounds tuples and scale; `validation.json` = 0 errors / 0 warnings. `tools/geo/test_buildings.py:149-175` covers determinism, forest-vs-park density and a whole-tile building/water exclusion case. There is no road-overlap or cross-tile test.

### Counts re-counted from all 1,404 tile files (match `stats.json`)

| Metric | Value |
|---|---|
| Trees total | 276,843 |
| Tiles with trees / all tiles | 1,380 / 1,404 (24 empty) |
| Per-tile min / median / mean / max | 0 / 229 / 197.2 / 250 |
| Tiles at the 250 cap (actual count) | 200 |
| Tiles ≥ 200 trees | 939 |
| Tiles with 1–24 trees | 47 |
| Tiles with green > 0 but 0 trees | 7 |
| Tiles whose outer-ring demand exceeds 250 (estimate) | 1,212 |
| Mean raw demand among the 200 capped tiles | 5,815 (~4.3% retained) |
| Tiles over cap that end below 250 after exclusion | 1,012 |

Demand estimate uses outer rings only (holes ignored, so it is an upper bound); total raw demand ≈ 3.99M vs 276,843 generated. The 200 `cappedTiles` in stats therefore understate the cap effect: 1,212 tiles ≥ cap, but only 200 finish at 250.

### Independent geometry audit (all 276,843 points, shapely)

| Test | Result |
|---|---|
| Inside same-tile building footprint | **0** |
| Inside same-tile water polygon | **0** |
| Inside any same-tile road corridor (distance < road.w / 2, no margin) | **12,621 (4.56%) in 1,230 tiles** |
| Tree pairs closer than 1.5 m | 2,144 |
| Trees exactly on a tile boundary (0 / 1024 coordinate) | 63 |

Road-corridor hit events by class (`c` from roads.py: 5 residential, 6 service, 9 footway, 10 cycleway, 11 path): footway 8,548; service 2,124; path 2,122; cycleway 474; residential 455; class-12 track/steps 236; pedestrian 133; tertiary 90; secondary 63; primary 40; living street 6; trunk 2; motorway 0. A tree can hit multiple ways, so events sum to 14,293 for 12,621 unique trees. This is a conservative lower bound (strict half-width, no safety margin).

**Cross-tile gap:** buildings are assigned to the tile of their centroid and clipped to it (stats note; `build_world.py` tile composition). A building whose centroid is in a neighbouring tile is absent from this tile's `building_records`, so `sample_trees` cannot reject against the part crossing the border. 12,726 buildings touch a tile border (proxy). No direct overlap was proven, but avoidance is not guaranteed there; same for water clipped by centroid. This is a design GAP, not a measured collision count.

### What is generated in the scene — `src/world/tileGeometry.ts`

- Trees → two `InstancedMesh` groups per tile, names `trees_linden` and `trees_birch` (`tileGeometry.ts:302-323`). Species = `hash32(tx, tz, i + 5000) & 1` (306) → 50/50 split, unrelated to OSM species/land-cover.
- Two silhouettes only: broadleaf (4-crown) and birch (3-crown), built with vertex colours at `tileGeometry.ts:182-198`; `getTreeMaterial()` is vertex-coloured Lambert (`src/render/facadeMaterials.ts:183-185`).
- Instance placement: `y = terrain.heightAt(...)` (314), hash rotation (315), scale = data scale clamped to 0.65–1.65 (data is 0.75–1.25), brightness tint (317); `castShadow=false`, `receiveShadow=true` (320); `stats.trees` incremented (321).
- No per-tree LOD/quality reduction in `buildTileGroup`; trees exist only per loaded tile (streaming sums them at `streaming.ts:14,152-155`). Landmark models add a handful of separate `addTree` trees (`landmarks.ts:405`), outside the 276,843 geodata count.

### Acceptance mapping

- **Trees not in water / building footprints:** PASS for same-tile records (0 / 276,843 independent hits); **GAP** for cross-tile footprint avoidance; **FAIL** for road/path corridors (12,621).
- **Density scales with forest tags:** PARTIAL — density is coded and unit-tested (`test_buildings.py:163-167`), but for any tile whose demand exceeds 250 the proportional rescale erases the class difference; 200 tiles hit the ceiling, mean raw demand 5,815.
- **Tile cap:** PASS mechanically (≤250 enforced; no tile exceeds; 200 at 250). Side effects above are the issue.
- **No catastrophic draw count:** 2 instanced meshes per tile max, 250 instances each; no global instancing across tiles. Not measured in a browser here.

## Recommendations (priority order)

1. **Exclude road/path corridors in `sample_trees` and add minimum spacing.** Reject candidates within `road.w / 2 + 0.5 m` of every road class before the quota is filled, and re-draw until the quota is met; add a deterministic 2 m poisson-like spacing to cut the 2,144 <1.5 m pairs. Add a unit test with a forest polygon crossed by a footway. This removes 12,621 road-embedded trees — the largest correctness gain.
2. **Stop flattening density at the 250 cap and refill after exclusions.** About 1,212 tiles exceed the cap and 1,012 end below it after rejections. Either raise/bypass the cap for the forest class (or split big tiles into sub-cells) and refill the quota from remaining candidates instead of leaving tiles short. Keep the hard 250 only as a last-resort safety bound; re-report `cappedTiles` honestly (200 vs 1,212).
3. **Make avoidance cross-tile and add a street-tree stratum.** Scatter against unclipped building/water footprints from the 3×3 neighbourhood (or scatter globally before clipping): 12,726 border-touching buildings are currently invisible to this tile's avoid set. Then add road-side trees from OSM/road geometry: all trees today come only from green polygons, leaving 24 empty tiles (7 with green but no trees) and no boulevard trees. Also create/rename `src/world/trees.ts` or fix the ownership ledger.

**Evidence:** inline Python/shapely audit of all 1,404 `public/world/tiles/*.json` (load 24 s; point-in-polygon 9 s; road-distance 20 s); source reads/greps only; no Playwright/browser run; no source changed. Report written by the same command; file is the only write.

---
*Generated by specialist agent 057, 2026-12-22. Authoritative inputs: current workspace tile JSON and source at the time of reading.*