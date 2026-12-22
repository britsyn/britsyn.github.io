# 032 — Courtyards and Residential Spaces (Buildings and Architecture)

**Date:** 2026-12-22 · **Agent:** role-032 · **Mode:** read-only gap review
**Owned deliverable:** `src/world/courtyards.ts` · **Acceptance:** “Selected residential tiles contain courtyard trees and benches.”

## Verdict: MISSING / GAP

**No courtyard-specific implementation exists.** The assigned file `src/world/courtyards.ts` is absent (`glob *courtyard*` → `[]`), and no courtyard/residential-yard logic exists anywhere in `src/` (the only hit for «двор» is the History Museum blurb at `src/data/landmarks.ts:10`). No schema field, tile stat, test, or QA counter names courtyards. The roster itself records the role as unimplemented: `TASKS.md:38` → `planned`; `tools/agents/seed.mjs:42` only defines the role row; `AGENT_STATUS.md:140` now shows role-032 as running (this audit). `README.md:9`, however, already advertises riding “through courtyards” — an unsupported claim.

Generic OSM green, tree scatter and benches give **incidental** coverage in large grass/garden parcels, but nothing identifies a residential courtyard, uses residential buildings for selection, or composes a yard. The acceptance criterion cannot be verified as PASS.

## What is actually implemented

| Capability | Code / evidence | Data count |
|---|---|---|
| OSM green polygons (5 classes: 0 park, 1 forest/wood, 2 grass/meadow, 3 garden, 4 recreation/pitch) | classification `tools/geo/water.py:44-61`; stats `data/processed/stats.json` → `green.byClass` | 86,566 polygons: park 2,441 · forest 19,706 · grass 36,525 · garden 661 · recreation 27,233 |
| Green ground mesh + tree scatter | `src/world/tileGeometry.ts:225-231` (green mesh), `:303-321` (trees, instanced linden/birch) | 276,843 trees, cap 250/tile, 200 capped tiles. `sample_trees(greens, blds, water, tx, tz)` at `tools/geo/build_world.py:831` is green-driven, not yard-driven |
| Trees in courtyard-ish classes (my point-in-polygon attribution) | tile `trees` vs green rings | 276,678/276,843 attributed: grass 31,376 + garden 6,669 = **38,045 (13.7%)**; forest 184,953 · park 47,903 · recreation 5,777 |
| Benches + litter bins | `src/world/streetFurniture.ts:452-510` (`collectBenches`), `:652-658`; caps at `:26-27` (48 benches / 32 bins per tile); wired for every tile at `src/world/streaming.ts:97,107` | Built for all 1,404 tiles via the real builder: **54,451 benches, 33,418 bins, 1,382 tiles with ≥1 bench** (my enumeration, see below) |
| Bench siting rule | eligible green ≥350 m² (`:462`), largest parcels first (`:466-467`), 1–8 per polygon (`:473`), 3 m edge clearance (`:488`), 7 m spacing (`:489`), 2.5 m from lamps (`:490`) | Quota simulation: 54,784 slots → forest 20,542 · grass 16,263 · park 8,900 · recreation 7,887 · garden 1,192. **17,455 (31.9%) target grass/garden**; 29,442 go to park+forest |
| Residential signal in data | building facade style only: `tools/geo/buildings.py:4` (0 historic, 1 Stalin, 2 Soviet panel, 3 modern …); `stats.json` → `buildings.byStyle` | style 2 = 123,439, style 3 = 32,671. No residential boolean and no building↔green/yard relation |
| Schema | `src/types.ts:4` `RawPolygon {o; h?; k?}`; `:5-8` `RawTile {green; trees?}` | No name/tag/use field, no derived courtyard flag; **`landuse=residential` is explicitly rejected as green** (`tools/geo/water.py:44-61`; `tools/geo/test_buildings.py:122`) |
| Tests / QA | `tests/` contains only coords, collision, player, collision-seam; grep for courtyard/bench/streetFurniture/green finds no test | No courtyard or bench/furniture test, no stats counter, no QA assertion |

### Numbers I computed (evidence)

- Loaded all 1,404 `public/world/tiles/*.json`, computed ring areas (shoelace): **45,139 green polygons ≥350 m²** in **1,382 tiles**; class breakdown 2,297 park · 14,292 forest · 15,817 grass · 501 garden · 12,232 recreation.
- Imported the real `buildStreetFurniture` from `src/world/streetFurniture.ts` with a flat `terrain.heightAt()=0` stub and summed `group.userData.streetFurniture`: **benches 54,451, bins 33,418, 1,382/1,404 tiles with benches** (exit 0). Terrain affects only Y; lamp exclusion/quota are from the real builder, so counts should match production placement.
- Simulated the documented quota loop: **54,784** bench slots → class 0 8,900 · class 1 20,542 · class 2 16,263 · class 3 1,192 · class 4 7,887. Actual benches 54,451 are within sampling shortfall of that quota.
- Tree-to-class attribution by point-in-polygon on the same tile data: 276,678 of 276,843 trees matched a green polygon (165 unmatched).
- `tsx` scripts were temporary (`/tmp/bench_stats_032.ts`, `/tmp/bench_stats2_032.ts`); no repo source was edited. No typecheck/build/Playwright were run (read-only review).

## Gaps

1. **No deliverable module or wiring.** No `src/world/courtyards.ts`; `src/world/streaming.ts` builds generic furniture only. No consumer owns the acceptance text.
2. **No courtyard definition.** A polygon is only a class code; nothing tests residential-block enclosure, proximity to style-2/3 buildings, or exclusion of park/forest. The largest-first bench rule actively favours big parks (forest+park = 53.7% of quota).
3. **No yard specifics.** No courtyard-only trees/benches, playgrounds, sandboxes, drying racks, yard paths, or per-yard grouping; no way to say which tiles meet the acceptance criterion.
4. **Acceptance and README are unsupported.** No test/metrics for the criterion; `README.md:9` claims courtyards are rideable.

## Data-based opportunity

Raw material is plentiful and needs no new OSM ingest or tile rebuild: **37,186 grass/garden polygons (class 2/3), 127.0M m² total; 16,318 of them ≥350 m²** already exist in the tiles and already draw ~38,045 trees and ~17,455 bench-quota slots. What is missing is a **derived courtyard label**: e.g. class 2/3 polygon ≥350 m² whose centroid is within ~60 m of a style-2/3 residential building (or enclosed by building ring/block). A one-pass, deterministic derivation can produce candidates plus counts from existing tile JSON without changing the schema. This would convert generic greenery into a testable “selected residential tiles” subset.

## Recommendations (priority order)

1. **P0 — Implement `src/world/courtyards.ts` as a derived courtyard layer, no tile rebuild.** Per loaded tile, select class 2/3 green polygons ≥350 m² that are within ~60 m of a style-2/3 (residential) building; deterministically seed yard details (a yard bench cluster and tree group already covered by the instanced meshes; 1–2 cheap yard props such as sandbox/playground pad or drying rack if budget allows). Wire it into `streaming.ts` beside `buildStreetFurniture`, reuse shared instanced geometry to keep draw calls flat, expose `courtyardCandidates`/`courtyardBenches` in `LoadedTile` stats, and add a unit test for determinism/selection. If new geometry is too costly for this pass, at minimum re-prioritise bench quota toward the candidate polygons and label them.
2. **P1 — Make the acceptance measurable.** Add a small `courtyards` section to `data/processed/stats.json` (or a generated `data/processed/courtyards.json`) with per-tile candidate ids, area, residential evidence, tree and bench counts; then a QA script asserts that N sampled residential tiles contain ≥1 courtyard tree and bench inside candidate rings. Without this, «Selected residential tiles contain courtyard trees and benches» stays unprovable.
3. **P2 — Fix claims and ledger.** Remove/qualify “through courtyards” in `README.md:9` and mark BM-032 `planned`/not delivered in `TASKS.md:38`/`AGENT_STATUS.md` until P0+P1 land.

**Bottom line:** MISSING / GAP — generic trees (276,843) and benches (54,451) exist and will sit in some large grass/garden polygons, but there is no residential-courtyard implementation, selection, data flag, test, or measurable acceptance. The 16,318 eligible grass/garden polygons are a ready, data-based substrate for a thin derived courtyards layer.
