# 031 — Ground-Floor Shops and Entrances — audit + lowest-risk fix path

**Agent:** 031 · Ground-Floor Shops and Entrances (Team 03 — Buildings and Architecture)
**Date:** 2026-12-22 · audit-only (no source edits, no browser/Playwright runs, no commits)

## Verdict: MISSING (task not started)

Acceptance criterion **«Central building bases show shop bands and doors»** is not met.
[src/world/groundFloor.ts](../../src/world/groundFloor.ts) (the owned file named in AGENTS.md and TASKS.json BM-031) **does not exist**; no shop-band, storefront or door geometry is generated for the 198,951 OSM buildings; no tile record carries shop/entrance data. TASKS.json BM-031: `status: planned`, `integration_status: not_started`, `test_results: "assigned; awaiting dependency"`; the only mention in code is the role seed at [tools/agents/seed.mjs:41](../../tools/agents/seed.mjs#L41). This is not a partial attempt — there are **zero** qualifying features to count.

## What is actually implemented (evidence)

### 1. Data schema: buildings carry only footprint, height, style, optional name
- [src/types.ts:2](../../src/types.ts#L2): `RawBuilding { p: Vec2[]; h: number; s: number; n?: string }`. No shop, amenity, entrance, door or ground-floor field.
- Emitted by [tools/geo/build_world.py:563-565](../../tools/geo/build_world.py#L563): `rec = {"p": outer_ring, "h": height, "s": int(style)}`, plus optional `n` when the OSM building has a name. Nothing from `shop=*`, `entrance=*` or `amenity=*` reaches the tile.
- Across all 1,404 tile JSON files (node scan): **198,951 buildings**; **8,977 named (4.5%)**, 189,974 unnamed. Style codes per [src/render/facadeMaterials.ts:4](../../src/render/facadeMaterials.ts#L4): historic 10,185 · stalin 918 · soviet 123,439 · modern 21,139 · industrial 32,671 · civic 9,670 · church 878 · glass 51. **0 records have any ground-floor/shop/entrance property.**
- OSM `amenity`/`shop`/`office`/`tourism` are read only for POI scoring of search candidates ([tools/geo/build_world.py:146-176](../../tools/geo/build_world.py#L146)); search.json kinds: metro 443, street 2,458, building 551, water 251, poi 847, park 450. Entrances are not represented and POIs are not linked to tile building indices.

### 2. Geometry: one unbroken wall quad from base to roof, same window grid at street level
- Buildings are built only in `buildTileGroup` ([src/world/tileGeometry.ts:255-296](../../src/world/tileGeometry.ts#L255)); the only caller is [src/world/streaming.ts:5](../../src/world/streaming.ts#L5),[94](../../src/world/streaming.ts#L94). After landmark exclusion (:258), `bottom = gY - 0.55`, `top = gY + h` (:260-261), and each ring edge gets **one quad** whose UVs are `v0 = 0`, `v1 = h/12` (:269) and `u` accumulates `len/12` (:264-275). Wall quads are merged into 8 per-style batches (:253, :297-299). Roofs/rooftop boxes (:277-294) are the only extra building geometry.
- There is no plinth, shop band, door, awning, sign, recessed entrance, or base-level vertex split; no branch by centrality, style or footprint at the base. No other module adds geometry to ordinary building bases (grep for groundFloor/shop/door/entrance in src finds only bespoke landmark comments).
- Facades are one 256×256 CanvasTexture per style — a uniform 4×4 window grid recycled every 12 m ([src/render/facadeMaterials.ts:38-125](../../src/render/facadeMaterials.ts#L38)); material at :127-137. Because v=0 is the building bottom, the ground floor just shows row 0 of the same window grid for every style. The atlas has **no door or shopfront tile**. The 018 audit flagged the related weakness: «styles with ground-floor/shop bands … cannot read at true storey scale» ([018-building-audit.md:50](018-building-audit.md#L50)).
- The only entrance/storefront detail in the repo belongs to bespoke landmark models — e.g. GUM's arcade ([src/world/landmarks.ts:616](../../src/world/landmarks.ts#L616)), doors/porches at :469, :783, :929, :1283, :1457, :1662 — and the OSM footprint under each landmark is skipped ([tileGeometry.ts:258](../../src/world/tileGeometry.ts#L258)). ~14 procedural landmarks do not cover the ordinary building stock.
- Wiring/verification: no `groundFloor` import or call anywhere; no test mentions it; CHECKPOINT.md's module list omits the file. `TileBuildStats` ([tileGeometry.ts:209](../../src/world/tileGeometry.ts#L209)) has only buildingsDrawn/buildingsReplaced/roads/trees/triangles.

### 3. Where the gap is largest — sizing for a central-only first pass
Radius from the Kremlin centroid (55.75162, 37.61812; world coords via [src/geo/coords.ts:10-12](../../src/geo/coords.ts#L10)), centroid-in-radius, node scan of all tiles:

| radius | buildings | tiles | eligible* |
|---:|---:|---:|---:|
| 1.5 km | 3,125 | 12 | 2,225 |
| 2.5 km | 9,814 | 26 | 6,796 |
| 4.0 km | 19,480 | 61 | 13,130 |

*Hypothetical eligibility for sizing (not existing code): footprint area ≥ 120 m², h ≥ 7 m, style ≠ church. At 2.5 km the style mix is historic 7,704, stalin 82, soviet 158, modern 83, industrial 1,032, civic 569, church 182, glass 4 — 78.5% historic, so a shop-band treatment is stylistically apt for the core. Concrete acceptance tile: **tile -1_-1** (Tverskaya sample point 55.7646, 37.6045, same as the 018 audit) has 560 buildings / **412 eligible**; a 3×3 load around the centre touches 9 tiles, and a 2.5 km gate activates ~26 tiles city-wide (roughly 1.2 per loaded tile at default 5×5). «Central» is not defined in code today; this radius is a proposal.

## PASS / PARTIAL / MISSING / GAP
- **MISSING** — the acceptance criterion is unaddressed in data, geometry, wiring and tests; BM-031 is still `planned` / `not_started`.
- **GAP for acceptance** — no central building base has a shop band or a door; nothing exists to visually regress yet.

## Recommendations (prioritized, ≤3)

### 1 (P0, do this) — Add an additive procedural ground-floor overlay: new `src/world/groundFloor.ts` + one hook in `buildTileGroup`
Lowest-risk design because it needs no tile/schema change, no pipeline regeneration, no change to facadeMaterials/UVs (owned by 028), and no collision change:
- New file [src/world/groundFloor.ts](../../src/world/groundFloor.ts), exporting a deterministic helper (e.g. `addGroundFloor(tile, tx, tz, terrain, isLandmarkExcluded)`) that returns **one merged THREE.Mesh per tile** (or null when no eligible building) from a local BufferGeometry accumulator; `Batch` in tileGeometry.ts is not exported, so either export it or accumulate locally. Add a module-level shared material (MeshStandardMaterial, vertexColors, roughness ~0.7; optional emissive strip for night).
- Call it once at the end of the building loop ([tileGeometry.ts:296-300](../../src/world/tileGeometry.ts#L296)), using the same landmark-exclusion predicate and the same `gY`/`bottom` per building. Predicate: centroid ≤ 2,500 m from the Kremlin, area ≥ 120 m², h ≥ 7 m, style ≠ 6 (church); seed with `hash32(tx, tz, index)` for determinism.
- Per eligible building: pick the 1–2 longest ring edges (optionally prefer the edge nearest a road polyline from `tile.roads`); add a 3.0–3.6 m tall storefront band starting at the ground line (bottom+0.55), offset **0.06–0.08 m outward along the facade normal** (normal already computed at [tileGeometry.ts:268](../../src/world/tileGeometry.ts#L268)) to avoid z-fighting; dark glazing strip with 2–4 mullions, one recessed dark door ~1.2×2.2 m at a seeded offset, and a thin awning/sign strip. Target ≤ ~20 extra triangles/building and ≤ 1 extra draw call per central tile. Do not touch collision (it reads raw footprint `p`) and do not alter wall UVs.
- Cheap guardrails: opaque materials only (no alpha sorting); exclude buildings where h < 7 m or ring is degenerate; do not add overlay to landmark-excluded footprints; keep all geometry deterministic.

### 2 (P1) — Make it measurable and testable before any visual QA
- Add `groundFloorBases` / `doors` counters to `TileBuildStats` ([tileGeometry.ts:209](../../src/world/tileGeometry.ts#L209)) and surface them via the existing stats path ([streaming.ts:153](../../src/world/streaming.ts#L153)).
- Add a Node/tsx test (no browser) over `public/world/tiles/-1_-1.json`: 560 buildings, 412 eligible under the sizing rule; overlay non-empty and deterministic across two runs; all band geometry lies in [bottom, top]; style 6 never eligible; centre-gate returns null for a 4 km+ tile. A later QA step (not run by this audit) can screenshot Tile -1_-1 at street level and compare before/after.
- Acceptance evidence to record after integration: eligible/band/door counts per central tile, added triangles and draw calls, tsc/build pass, teleport to Tverskaya 55.7646,37.6045 for a street-level look.

### 3 (P2, defer) — Optional OSM-backed doors/shopfronts after the procedural pass is accepted
The raw PBF has `shop=*` and `entrance=*` tags but the tile writer drops them at [build_world.py:563](../../tools/geo/build_world.py#L563). Adding optional fields to `RawBuilding` would touch types.ts (001), build_world.py/tiles.py (006/010), validation (017) and a ~107 s full tile regeneration + revalidation. That is not needed for acceptance and is the higher-risk path; if funded later, use it only to place doors/storefronts on tagged buildings and keep the procedural fallback.

## Evidence line
Read docs/AGENT_BRIEF.md, CHECKPOINT.md, docs/agent-reports/018-building-audit.md; grep over src/tools/docs; node scans of all 1,404 tile JSONs (counts above), search.json kinds, TASKS.json BM-031; sed of config, coords and tile writer. **No tsc, test or browser runs** (audit-only, no expensive Playwright); no source edits made. Report written here only.
