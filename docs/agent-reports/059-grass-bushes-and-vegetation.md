# 059 — Grass, Bushes and Vegetation (Nature and Environment)

**Date:** 2026-12-22 · **Agent:** 059 · **Scope:** review only — no source edits, no commit, no browser/Playwright run.

**Overall verdict: PARTIAL.** OSM-derived green polygons exist citywide and are lifted above the terrain, but the only built vegetation is flat tinted ground plus instanced trees. There are no bushes, no grass detail, no green-specific quality/LOD path and no vegetation tests.

## Verdict by claim

| Claim | Verdict | Basis |
|---|---|---|
| Green polygons follow real OSM land cover and sit above terrain | **PASS** (with caveats) | Tag-derived k classes, holes kept, per-vertex terrain height + lift |
| Grass / meadow is visually realised | **PARTIAL** | Class 2 is only a flat vertex-coloured polygon; no blades, tufts or texture |
| Bushes / shrubs exist as vegetation | **MISSING** | scrub/shrubbery/shrub are flattened into class 2; no bush geometry anywhere in `src` |
| Dedicated greenery module, vegetation LOD, tests | **GAP** | `src/world/greenery.ts` from the ledger does not exist; no `src/render/quality.ts`; 4 test files, none green-related |

## What is actually implemented

### Data coverage (verified against public/world)

I parsed all 1,404 tile JSONs from `public/world/tiles/` and cross-checked `public/world/manifest.json` and `data/processed/stats.json`: **86,566 green records in 1,404 tiles** (manifest equals recount), **17 tiles have zero green polygons**. `data/processed/stats.json` reports 75,201 source area objects, 3,206 hole rings preserved, 591 too-small dropped, 0 invalid, total **548,662,703.9 m² (548.66 km²)**. Records are tile-clipped pieces, not unique OSM objects.

| k | Class | Records | Share |
|---:|---|---:|---:|
| 0 | park | 2,441 | 2.8% |
| 1 | forest / wood | 19,706 | 22.8% |
| 2 | grass / meadow | 36,525 | 42.2% |
| 3 | garden | 661 | 0.8% |
| 4 | recreation / pitch | 27,233 | 31.5% |
| | **Total** | **86,566** | 100% |

Counts match `stats.json` `green.byClass` exactly. The tile schema carries only the k code (`src/types.ts:4-8`); class names come from `tools/geo/water.py:8-9`.

### Classification (`tools/geo/water.py`)

- `green_class()` at `tools/geo/water.py:44-61` maps OSM tags in priority order: wood/forest/nature_reserve → 1; `leisure=park` → 0; garden/orchard/allotments/plant_nursery → 3; `RECREATION_LEISURE` → 4; grass/meadow/etc → 2; else None.
- `GRASS_NATURAL` (`water.py:26-29`) includes `scrub`, `shrubbery`, `shrub`, `heath`, `wetland`: all are **class 2 flat grass only — there is no separate bush class or geometry**. `GRASS_LANDUSE` also includes `cemetery` and `farmland`.
- `RECREATION_LEISURE` (`water.py:17-24`) includes `pitch`, `playground`, `stadium`, `sports_centre`, `sports_hall`, `ice_rink`, `bleachers`, `shooting_ground`, `water_park`, etc. All are painted with the single class-4 green tint.

### Rendering (`src/world/tileGeometry.ts`, `src/render/facadeMaterials.ts`)

- `buildTileGroup` loop at `src/world/tileGeometry.ts:225-231`: every `tile.green` polygon → colour `GREEN_COLORS[(g.k ?? 0) % GREEN_COLORS.length]` → `addPolygonSurface(..., GREEN_LIFT, color)`; one merged `green` mesh per tile added to the group.
- `GREEN_LIFT = 0.02` (`tileGeometry.ts:14`); `addPolygonSurface` (`:86-92`) calls `triangulatePolygon` then samples `terrain.heightAt` at **each triangulated polygon vertex** and adds the lift. `triangulatePolygon` (`:71-84`) uses `THREE.ShapeUtils.triangulateShape(outer, holes)` so the 3,206 holes are honoured; on failure there is a fan fallback that ignores holes.
- Ground sits at terrain − 0.30 (`GROUND_DROP`, `:13`); green = terrain + 0.02, i.e. **0.32 m above the ground mesh**. Height ordering: green 0.02 < water/sidewalk 0.035 < road 0.065 < markings 0.085, so roads and water correctly overwrite green.
- Material: `getGreenMaterial()` = `MeshLambertMaterial({ vertexColors: true })`, no texture (`src/render/facadeMaterials.ts:170-174`); palette `GREEN_COLORS` at `:194-196` has 6 entries for 5 k classes (entry 5 unused). `addUpwardTriYZ` writes uv `(0,0)` for every vertex (`tileGeometry.ts:102`), so no grass texture/detail is even addressable. Normals are per-triangle, upward.
- `src/world/greenery.ts` (listed as 059-owned in `AGENTS.md`) **does not exist**; the implementation lives in `tileGeometry.ts` + `facadeMaterials.ts`.

### Trees: the only vertical vegetation

`src/world/tileGeometry.ts:302-323` builds two `InstancedMesh`es per tile (`trees_linden`, `trees_birch`, `castShadow=false`) from `tile.trees`; 276,843 instances citywide. Scatter is generated at `tools/geo/tiles.py:264-359` inside the same green polygons, density by class (`GREEN_DENSITY`, `tiles.py:23`: park 0.0045, forest 0.012, grass 0.0012, garden 0.004, recreation 0.0008), capped at 250/tile (`:24`, 200 tiles capped) and rejected inside buildings/water (`:336-355`). Trees are inferred scatter, not surveyed. Trees add no bush/shrub or grass visuals.

### LOD / quality

`src/render/quality.ts` does not exist; `src/render/` contains only `atmosphere.ts`, `facadeMaterials.ts`, `sky.ts`, `waterMaterial.ts`. `src/world/streaming.ts:59,130` sets `viewRadius` for tiles only; every loaded tile builds all its green polygons with the same geometry and no vegetation reduction. `docs/agent-reports/086-mobile-gpu-audit.md:58` states quality adaptation lowers only pixel ratio. No per-class skipping of small polygons or far-tile green simplification.

## Gaps / risks

1. **Bushes are absent**: scrub/shrubbery/shrub/heath tags are silently rendered as flat class-2 grass. Grep over `src` and `tests` for bush/shrub/grass/tuft/vegetation finds no bush logic (only the tileGeometry comment and decorative landmark `grass*` materials).
2. **Grass is a flat colour**: class 2 is a vertex-coloured Lambert polygon with zero UVs and no map/variation; no grass blades, tufts or noise. At street level it reads as flat green paint.
3. **Over-broad green semantics**: class 4 (27,233 records, 31.5% of green) includes non-vegetated recreation surfaces (ice_rink, sports_centre, stadium, bleachers, water_park, shooting_ground); class 2 includes cemetery/farmland. Reported “green area” therefore overstates planted/grass cover. No breakdown of vegetated vs hard recreation is exposed.
4. **Overlapping green is unrealised**: `CHECKPOINT.md:61` notes green areas may overlap; all polygons share the same 0.02 lift, so coplanar overlap can z-fight. I found no overlap rejection/dedupe in the pipeline or validator checks.
5. **Terrain fit is vertex-only**: the lift is 0.02 above sampled terrain at vertices; large triangles interpolate linearly across slopes, so mid-triangle clearance over the bilinear field is not guaranteed or tested. No automated check that green stays above ground.
6. **No test coverage**: `tests/` has only collision-seam, collision, coords, player. `data/processed/validation.json` is schema-level (k range, rings) and passes (ok, 0 errors/0 warnings), but nothing asserts green triangles, hole preservation, lift or overlap. No green screenshot reviewed in this audit.

## Recommendations (priority order)

1. **Add a bush/shrub layer and near-field grass detail.** Split `natural=scrub|shrubbery|shrub|heath` (and similar) out of class 2 into a bush class; add deterministic low-poly instanced shrubs per tile (same pattern as trees: seeded scatter, per-tile cap, 1–2 instanced draws) and optionally sparse instanced grass tufts for class 2 only at near LOD. Create the ledger-owned `src/world/greenery.ts` (or update the ledger) so vegetation is a first-class module.
2. **Fix green classification before adding art.** Reclassify hard recreation surfaces (`ice_rink`, `sports_centre`, `stadium`, `bleachers`, `water_park`, `shooting_ground`, …) and `landuse=cemetery|farmland` as a distinct non-grass tone or exclude them, and publish separate vegetated vs recreation areas in `stats.json`. This materially changes the 27,233 class-4 records and part of class 2.
3. **Close geometry/quality validation gaps.** Add a deterministic overlap check (or priority/dedupe) for coplanar green at GREEN_LIFT=0.02; add interior/edge terrain sampling or max-error lift for large green triangles; add a synthetic-tile unit test that asserts holes are triangulated and green is above terrain; add a low-quality path that simplifies/skips bush and grass-tuft detail and reports green/tree counts in render stats.

## Evidence and limits

- **Ran:** Node recount over all 1,404 `public/world/tiles/*.json` (green total 86,566 = manifest; byK exactly equals stats; 17 zero-green tiles); grep for vegetation keywords and test inventory; file reads of the classified/rendering/streaming code and stats/validation.
- **Not run:** build, typecheck, browser/screenshot or Playwright, Python pipeline/tests, geo rebuild, or a fresh OSM PBF re-sample. Therefore visual quality on screen and runtime behaviour are argued from code, not observed. No source file was modified; no commit.
