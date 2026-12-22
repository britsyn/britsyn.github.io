# 047 — Road Markings and Crosswalks

**Agent:** role-047 · **Area:** Streets and Urban Environment (Road Markings and Crosswalks)
**Date:** 2026-12-22 (Europe/Moscow) · Read-only audit; no source edits.

## Verdict: PARTIAL

| Acceptance item | Verdict | Evidence |
|---|---|---|
| Lane dashes on primary/arterial roads | **PASS** (narrow: centre-line dashes only) | `src/world/tileGeometry.ts:140-154`, trigger `:247`, material `src/render/facadeMaterials.ts:177-179` |
| Crosswalk geometry at nodes | **MISSING** | no crosswalk code; no crossing/node data in tiles (`src/types.ts:3`, `tools/geo/roads.py`); 0 of 1,404 tiles contain a crossing token |
| Owned `src/world/roadMarkings.ts` exists | **GAP** | file absent; `TASKS.md:53` still says planned; `tools/agents/seed.mjs:61` names that missing path |

The only delivered road-marking feature is arterial centre-line dashes; the acceptance requirement for crosswalks is entirely unmet.

## 1. What is actually implemented

### 1.1 Centre-line dashes (the only road-marking feature)

- `addCenterDashes()` — `src/world/tileGeometry.ts:140-154`: 2.8 m long, 0.17 m wide dashes, 7.5 m pitch (4.7 m gap), lifted by `MARK_LIFT = 0.085` vs `ROAD_LIFT = 0.065` (`:16-17`) → 2 cm above asphalt. Same `addRoadRibbon()` used by roads (`:106-138`), so ribbons follow terrain height, miter joins and winding.
- Deterministic phase per way: `carry = (tileSeed % 11) * 0.8`, seeded by `hash32(tx, tz, i)` (`:142`), carried across polyline segments with `% 7.5` (`:152`). Same input ⇒ same dashes.
- Eligibility gate — `:247`: `if (cls <= 4 && width >= 6) addCenterDashes(...)`, where `width = Math.max(0.7, road.w || 3)` (`:244`). Classes 0–4 = motorway, trunk, primary, secondary, tertiary (`tools/geo/roads.py:4-6,16-33`). Nothing else gets paint.
- One merged `markings` mesh per tile (`:240`, `:250`; batch builder `:34-58`) — no per-dash draw calls; empty batch ⇒ null mesh.
- Material — `getMarkingMaterial()` at `src/render/facadeMaterials.ts:176-179`: `MeshBasicMaterial`, colour `0xf4edda`, `transparent:true`, `opacity:0.82`, `depthWrite:false`, `toneMapped:false`. `build(getMarkingMaterial(), false)` at `tileGeometry.ts:250` means the `[1,1,1]` per-vertex colour passed by `addCenterDashes` is not an attribute (harmless; material colour is used).
- `TileBuildStats` (`:209`) has no marking count, and no marking-specific test/QA exists.

### 1.2 Data counts (direct scan of all 1,404 `public/world/tiles/*.json`)

| Metric | Count |
|---|---:|
| road records | 479,461 |
| classes 0–4 (arterial) | 41,442 |
| eligible: class ≤4 and width ≥6 m | **36,619** (7.64% of all roads; 88.4% of arterials; 69.3% of the 52,819 records with width ≥6) |
| arterials excluded by width <6 m | 4,823 |
| class 5 residential with width ≥6 m — no dashes by rule | 15,287 |
| class 9 footway / 10 cycleway / 11 path records — no markings | 224,387 / 2,442 / 22,000 |

Per-class records 0→12: 58, 1,791, 7,114, 16,869, 15,610, 18,364, 151,409, 404, 589, 224,387, 2,442, 22,000, 18,424.

Simulating the exact `while` loop and the real `hash32` phase gives **593,384 dashes** = 422.6 per tile ⇒ 1,186,768 triangles and 2,373,536 vertices across all tiles (if all were built; streaming limits loaded tiles). These are derived counts, not renderer-counter measurements.

### 1.3 Crosswalks — missing end to end

- No `crosswalk`, `zebra` or `crossing` identifiers in `src/`. The only white paint elsewhere is landmark decoration: `src/world/landmarks.ts:1556` (Luzhniki pitch) and `:1776-1782` (40 ring-road boxes around Luzhniki) — not street-network markings.
- No `src/world/roadMarkings.ts`. `TASKS.md:53` still lists BM-047 as `planned`; `tools/agents/seed.mjs:61` names that missing file as the owner path.
- Tile contract cannot express crossings: `RawRoad { p, c, w, n?, b? }` (`src/types.ts:3`) has no crossing tag, node id or way id; `tools/geo/roads.py` extracts class, width, name, bridge only. Token scan of all 1,404 tile JSONs: **0** `cross`/`zebra` occurrences.
- So “crosswalk geometry at nodes” needs data-pipeline work first: keep `highway=crossing`/`crossing:*` nodes (or derive intersections), then build zebra geometry. Also absent: stop/yield lines, lane dividers, edge lines, bicycle/bus-lane paint.

## 2. Gaps and risks

1. **Junctions unhandled:** dashes are per-way and run through intersections; no stop lines, no clipping, no zebra, no junction logic. Wide multi-lane arterials (default widths 13–18 m) still get only one 0.17 m centreline; width is not converted to lane count.
2. **Coverage cliff:** the `cls <= 4 && w >= 6` gate omits all 18,364 residential ways (15,287 of them ≥6 m wide), 4,823 narrow arterials and all 2,442 cycleways; no markings on footways/cycleways/paths.
3. **Layer/material:** transparent 0.82, `depthWrite:false`, unlit, no polygon offset, 2 cm lift; not verified on screen in this audit. No far-LOD skip → every loaded tile builds all dashes (≈845 extra tris/tile on average).
4. **Ledger drift:** `TASKS.md:53` says planned although dashes exist; `CHECKPOINT.md` lists «разметка» as done; no tests or QA evidence for markings.

## 3. Verification / limits

- Read: `docs/AGENT_BRIEF.md`, `CHECKPOINT.md`, full marking path in `tileGeometry.ts`, `facadeMaterials.ts` material, `src/types.ts`, `tools/geo/roads.py`, tasks/seed, landmark exceptions.
- Counts: Node scan of all 1,404 tile JSONs → 479,461 roads; eligibility table and exact dash simulation above (matches earlier independent estimate).
- Attempted Node/tsx `buildTileGroup()` on the largest-road tile with a DOM canvas stub: **failed** in `getGroundMaterial` (`src/render/facadeMaterials.ts:156`) because canvas 2D pixels are required. No mesh-level runtime assertion; browser/Playwright not run (per instructions).
- Not run: typecheck/build (no source changes), visual screenshot, performance measurement. No source files changed.

## 4. Recommendations (priority order, max 3)

1. **Add crosswalks with data, not decoration.** Extend extraction and the tile schema to retain `highway=crossing` / `crossing:*` nodes (or node/way ids to derive junctions), then emit zebra stripe quads + stop lines at arterial nodes in `src/world/roadMarkings.ts`. Acceptance: measurable crossing count and a screenshot at a known central junction.
2. **Make markings lane-aware and close the coverage cliff.** Persist `lanes` from `roads.py`; draw N−1 lane dividers on multi-lane arterials (width ≥9–12 m), edge lines, stop/yield bars; include wide class-5 residential (15,287 ways) and cycleway (2,442) paint; suppress centre dashes inside junction boxes; add marking counts to `TileBuildStats`.
3. **Own the module and its evidence.** Move the inline centre-dash code (`tileGeometry.ts:140-154,247`) into `src/world/roadMarkings.ts`, update `TASKS.md:53` and `CHECKPOINT.md`, add unit tests for determinism/eligibility plus a screenshot QA step; consider skipping dashes at far LOD (~845 tris/tile).
