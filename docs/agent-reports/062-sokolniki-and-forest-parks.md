# 062 — Sokolniki and Forest Parks (Nature and Environment)

**Agent:** role-062 · **Date:** 2026-12-22 · **Scope:** tree coverage in Sokolniki / forest parks from manifest + green data.
**Acceptance line:** “Tree density scales with forest tags; no catastrophic draw count.”

## Verdict: PARTIAL

Forest-weight density is encoded in the generator but is almost entirely erased by a hard 250-trees-per-tile cap. Instancing keeps the draw count bounded. No `src/world/trees.ts` exists (the acceptance file named in AGENTS.md:95); the real code lives in `tools/geo/tiles.py` and `src/world/tileGeometry.ts`. There is no Sokolniki- or park-specific module, test, or green-data name field.

## What is actually implemented (verified)

### Data and classification

- `public/world/manifest.json` (counts): 1,404 tiles, 86,566 green records, 276,843 trees; `releaseHash sha256:31e64f5e…`; per-tile entries carry `green` and `trees` counts. `data/processed/stats.json:122-149` repeats these totals. `validation.json`: ok, 0 errors, 0 warnings.
- `tools/geo/water.py:44-61` `green_class()`: natural=wood / landuse=forest / leisure=nature_reserve → class 1; leisure=park → 0; garden → 3; recreation → 4; grass → 2. Classes and counts (`stats.json:124-130`): 0 park 2,441; 1 forest 19,706; 2 grass 36,525; 3 garden 661; 4 recreation 27,233.
- Green records carry only `o` / optional `h` / `k` (build_world.py:696-700) — no name or tag field. “Sokolniki” is therefore not recoverable from tile data except by centroid lookup in `search.json`.
- `tools/geo/tiles.py:23-24`: `GREEN_DENSITY = {0: 0.0045, 1: 0.012, 2: 0.0012, 3: 0.004, 4: 0.0008}` trees/m² → park 45/ha, forest 120/ha, grass 12/ha, garden 40/ha, recreation 8/ha; `MAX_TREES_PER_TILE = 250`.
- `tools/geo/tiles.py:264-365` `sample_trees()`: deterministic PCG64 seeded per tile (line 285); desired = polygon area × class density (287-288); if the tile total exceeds 250 it is uniformly scaled down (290-291); floor + largest remainder (292-302); rejection sampling inside the polygon (314-328); building/water avoidance via STRtree (336-355); final cap slice (357-359); per-tree scale 0.75–1.25 (361).
- Trees are inferred scatter, not surveyed OSM tree nodes: `stats.json:148` (`deterministic seeded scatter inside clipped green polygons; rejected inside buildings/water; inferred, not surveyed`).

### Rendering and draw count

- `src/world/tileGeometry.ts:302-323`: two `InstancedMesh` per tile (linden/broadleaf and birch; lines 310-311), shared cached geometry (177-180, 310), terrain height per instance (314), yaw/scale/colour variation (315-317), castShadow=false (320). Two silhouettes only (`treeGeometry(species)` 182-203): broadleaf = 20-tri trunk + 4 icosahedra = 100 tris; birch = 20-tri trunk + 3 icosahedra = 80 tris. This is below the separate role-58 “four silhouettes” acceptance.
- Draw count is bounded: STREAM_RADIUS=2 (`src/config.ts:4`) → 5×5 = 25 tiles (`src/world/streaming.ts:130`) × 250 trees = ≤6,250 instances and ≤50 tree draw calls. setViewRadius is clamped to 0..4 (`streaming.ts:59`) → absolute worst 81 tiles = ≤20,250 instances / ≤162 calls. Worst tree triangles at 25 full tiles ≈ 0.63M (80–100 tris × 6,250). No per-tree draw calls, no per-instance geometry.
- `disposeTileGroup` now calls `InstancedMesh.dispose()` (`tileGeometry.ts:342`), so the checkpoint tree-GPU leak is fixed in current code.
- Missing modules: `src/world/` has no trees.ts, greenery.ts, parks.ts or lod.ts. `AGENTS.md:95` and the registry still name `src/world/trees.ts`; the implementation is distributed over `tools/geo/tiles.py` + `src/world/tileGeometry.ts`. No Sokolniki-specific code exists.

## Measured coverage (my scripts over all 1,404 tile JSONs)

- Summed green ring area (outer minus holes; overlaps not dissolved, so indicative): **548.7 km²**. Class area: 0 = 137.2, 1 = 259.3, 2 = 110.2, 3 = 14.5, 4 = 27.5 km².
- Nominal desired (Σ area × GREEN_DENSITY) = **3,941,021** trees vs **276,843** delivered = **7.0%** realised.
- The cap is decisive: **1,210 of 1,404 tiles** have desired > 250; they hold 259,033 trees (93.6%) on 541.3 km² (98.6%) of green area. 200 tiles end at ≥250 trees (50,000 trees). The 194 uncapped tiles deliver 17,810 / 18,325 = 97.2% of nominal (24.0 trees/ha).
- This inverts the intent where it matters: Sokolniki tile (3,-5) has 167.7 ha green and 234 trees → 1.4/ha; neighbouring tile (3,-4) has 22.1 ha green and 196 trees → 8.9/ha. Big forest tiles get the lowest realised density.

### Sokolniki

- Search centroid: “парк Сокольники” → lat 55.799556, lon 37.671501 (`public/world/search.json`); the `sokolniki` start marker is at 55.79570, 37.67530 (`src/data/landmarks.ts:40`).
- Proxy boundary: connected union of the large k=0 (leisure=park) polygons around that centroid = **227.5 ha**, bounds x 2496..4320 m, z −5728..−4096 m. Because green records have no name, this union + class overlay is the closest reproducible boundary the tile data allows.
- Green inside the proxy: k0 227.5 ha, k1 170.5 ha, k2 5.5 ha, k3 15.9 ha, k4 9.5 ha → **429.0 ha**, 39.7% forest class by area.
- Trees inside: **689**. Nominal desired = **31,473** (area-weighted 73.4/ha) → **2.2% realised**, **≈1.6 trees/ha**. The 3×3 tile box around the centroid holds 1,985 trees, and tile (3,-6) sits at the 250 cap.
- Result: the park still reads green (land-cover polygons are painted) but not as a forest park at tree level — the 45–120/ha weights are not delivered.

### Point-in-polygon gate

- My STRtree check over all tiles: **78 trees inside building polygons, 16 inside water polygons** (holes respected) = **94 / 276,843 (0.034%)**, across 90 tiles. The avoidance code exists (tiles.py:336-355), so these are residual leaks (cause not diagnosed; likely tile-local avoidance vs clipped/centroid-assigned buildings).
- `validate_world.py:232-246` only checks tuple shape, 0–1024 bounds, scale ≤5, count ≤250; there is no containment test. `validation.json ok=true` therefore does not mean zero tree/building conflicts.

## Verdict breakdown

| Criterion | Verdict | Evidence |
|---|---|---|
| Forest tags → density classes | PASS (generator only) | water.py:44-61; tiles.py:23 — 120 vs 45 vs 12 trees/ha |
| Realised density scales with forest tags | **GAP** | 1,210/1,404 tiles capped → 7% nominal; Sokolniki 2.2%; large forest tiles 1.4/ha vs small green 8.9/ha |
| No catastrophic draw count | PASS | 2 InstancedMesh/tile, ≤250/tile, 25-tile default → ≤50 tree calls / ≤6,250 instances; cached geometry; dispose fixed |
| Named Sokolniki / forest-park implementation | MISSING | no src/world/trees.ts, no park-specific code, no green names, no test/QA artifact |
| Trees avoid buildings / water | PARTIAL | avoidance present but 94 residual violations; validator blind to it |

## Recommendations (prioritized)

1. **Fix the cap, not the coefficients.** In `tools/geo/tiles.py:24,290-302` stop scaling every class uniformly to 250/tile. State a feasible budget (e.g. 15–25k tree tris/tile ≈ 400–600k trees city-wide), lower GREEN_DENSITY to match that budget, and drop class 2/4 first if needed. Acceptance: realised class-weighted density forest ≥2× park and cappedTiles ≈ 0.
2. **Add a tree-density QA artifact (and Sokolniki named aggregate).** Generate `data/processed/tree_density.json` from the pipeline: nominal vs realised per class, capped-tile count, and named-park aggregates (Sokolniki now 429.0 ha / 689 trees). This needs a park name or tag kept on green records (build_world.py:696-700), or the reproducible union above. Add the building/water containment check to validate_world.py and re-run: 78 + 16 leaks must hit zero or be explicitly waived.
3. **Reconcile ownership and add the missing park layer.** Either create `src/world/trees.ts` (the acceptance file) as the tree/park module — e.g. a Sokolniki forest-density policy — or point AGENTS.md:95 and the registry at the real files (`tools/geo/tiles.py`, `src/world/tileGeometry.ts`). Currently the ownership ledger claims a file that does not exist and no test/QA evidence covers tree coverage.

## Evidence

- Read: `docs/AGENT_BRIEF.md`, `CHECKPOINT.md`, `AGENTS.md:95`, `public/world/manifest.json`, `data/processed/stats.json`, `data/processed/validation.json`, `public/world/search.json` (parsed), `tools/geo/tiles.py`, `tools/geo/water.py`, `tools/geo/build_world.py`, `tools/geo/validate_world.py`, `src/world/tileGeometry.ts`, `src/world/streaming.ts`, `src/config.ts`.
- Ran: inline Python (`.venv/bin/python`) over all 1,404 `public/world/tiles/*.json` — class-area sums, desired vs actual, cap detection, Sokolniki proxy union + overlay, STRtree containment checks. No browser/Playwright, no typecheck/build/test run (out of scope for this audit).
- Not run: a fresh `geo:build` (no regeneration); no source files edited; only this report written.
