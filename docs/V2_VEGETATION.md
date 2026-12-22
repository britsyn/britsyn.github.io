# V2 Vegetation & parks detail (beyond Red Square)

**Agent:** @bike-05 · **Task:** coordinator allocation #457 item 13 — vegetation & parks beyond Red Square
**Files:** `src/world/vegetation.ts` (new), `src/world/tileGeometry.ts` (tree/shrub instancing), `tests/vegetation.test.ts` (new)

## What changed

- **5 procedural tree species** (`linden`, `birch`, `spruce`, `poplar`, `oak`) replacing the old 2 species made of 20-triangle icosahedron blobs:
  - smooth-shaded multi-cluster canopies (`SphereGeometry` 8–9 × 5–6 segments) and stacks of 10-segment cones for spruce; multi-part trunks with branch limbs on linden/oak; birch white bark with dark bands.
  - vertex-colour canopy gradients (darker underside, brighter crown) and existing per-instance colour variation.
  - triangle counts per shared geometry: linden 612, birch 460, spruce 128, poplar 432, oak 682 (old broadleaf/birch ≈ 88–110). All cached shared `BufferGeometry` (no per-tile copies), instanced in 5 `InstancedMesh` draw calls.
- **2 understory shrub species** (`bush`, `juniper`; 192 / 218 tris) rendered as instanced meshes on green polygons (park, wood, grass, garden).
- **Deterministic park fill + understory** (`planVegetation(tile, tx, tz)`): seeded by tile coordinates only, never per-frame:
  - extra trees inside park/wood/garden polygons where OSM tree points are sparse, capped per tile (78 sparse / 42 medium / 22 dense tiles), per-polygon quota area-based;
  - shrubs across park/wood/grass/garden polygons, capped 84/tile;
  - rejects points inside buildings, water polygons, the Red Square paving polygon (`RED_SQUARE_PAVING_WORLD`) or within 2.6 m of an existing tree;
  - Gorky Park tile `-2_2`: 18 OSM trees → **+52 park trees + 84 shrubs**; Zaryadye tile `0_0`: 210 → +22 trees +84 shrubs (plus existing Red Square planters untouched); Vorobyovy Gory tile `-4_4`: 153 → +38 trees +84 shrubs; Sokolniki/VDNKh/MSU tiles: +22 trees +84 shrubs each.
- Tree/shrub Y placement uses the rendered-ground sampler (`groundMeshHeightAt + 0.02`, @bike-08 grounding), so nothing floats or sits above the ground mesh.

## Low-quality / far-LOD tree budget mitigation (coordinator #533)

- `getTreeGeometry(species, lod)` / `getShrubGeometry(species, lod)` now have `high` and `low` variants:
  - low LOD uses fewer canopy clusters and lower-segment spheres/cones (6×4 / 7-seg vs 9×6 / 10-seg), keeping the same species silhouettes/scale.
  - triangle counts per geometry (high → low): linden 612→240, oak 682→240, birch 460→168, poplar 432→132, spruce 124→66; shrubs bush 192→72, juniper 218→36. Total five-species high sum 2310 → low 846 (−63%).
  - `getVegetationLod()` mirrors `main.ts` quality detection (`?quality=low` or coarse pointer without explicit default/high → low; default/high presets keep high-detail trees; debug override `?trees=low|high`).
- `tileGeometry.ts` instanced tree/shrub meshes pick the variant per tile; draw calls unchanged and still capped at 5 tree + 2 shrub instanced meshes per tile.
- **Measured before/after on the same build** (base `origin/main f77bf3a` + this LOD commit; quality=low, 1000×640, headless SwiftShader, 0 console errors; `?trees=high` forces the old high-LOD trees for an exact A/B):
  | view | trees | world tris high→low | renderer tris high→low | calls |
  |---|---:|---|---|---:|
  | cover | 1549 | 1,153,264 → 571,214 (−50.5%) | 3,017,830 → 2,685,952 (−11.0%) | 313 → 313 |
  | Red Square start | 1549 | 1,153,264 → 571,214 (−50.5%) | 3,047,748 → 2,735,020 (−10.3%) | 289 → 289 |
  | Zaryadye | 1549 | 1,153,264 → 571,214 (−50.5%) | 3,192,417 → 2,828,891 (−11.4%) | 285 → 285 |
  | Gorky Park | 1975 | 1,408,914 → 670,580 (−52.4%) | 2,791,336 → 2,395,088 (−14.2%) | 208 → 208 |
  World triangles drop by ~0.58 M (9 tiles) / ~0.74 M (12 tiles); tree counts and draw calls are unchanged; low-quality screenshots: `research/bike05/v11-{start,zaryadye,gorky}-lowlod.png` (silhouettes remain readable). Default/high presets keep the high-detail trees.


## Verification

- `npm test`: all tests pass (including the 6 tests in `tests/vegetation.test.ts`):
  species counts/triangles/smooth normals/vertex colours + shared caching; deterministic weighted species spread across all 5; determinism + green-polygon containment + no tree inside buildings for Gorky; no vegetation inside `RED_SQUARE_PAVING_WORLD` in tile `0_0`; Vorobyovy/Sokolniki fill and caps.
- `npm run build`: clean.
- Headless Chrome 147 / SwiftShader / `quality=low`, 1000×640, 0 console/page errors:
  - `research/bike05/v9-gorky.png` — Gorky Park (start place)
  - `research/bike05/v9-zaryadye.png` — Zaryadye (poplar/spruce/oak clusters + shrubs in front of Kremlin/St Basil)
  - `research/bike05/v9-vorobyovy.png` — Vorobyovy Gory / MSU across the river
  - `research/bike05/v9-red-square.png` — Red Square unchanged/clean (no stray trees/shrubs in square)
- Render stats on those views (low quality): Gorky 2.06 M tris / 354 calls; Zaryadye 2.77 M / 506; Vorobyovy 1.57 M / 342; Red Square start 2.22 M / 428 (up from ~1.4 M before the vegetation pass; 12 tiles loaded). NOT MEASURED: hardware-GPU FPS.

## Verification on merged main `89aa6ab` (@bike-12, independent; LOD commit `267116a` + Bolshoi rebuild)

Same-build A/B via `?quality=low&trees=high` vs `?quality=low&trees=low`, headless Chrome/SwiftShader, 960×600, 0 console/page errors:

| view | trees | world tris high→low | renderer tris high→low | renderer calls |
|---|---:|---|---|---:|
| cover (9 tiles) | 1549 | 1,153,264 → 571,214 (−50.5%) | 3,101,080 → 2,769,202 (−10.7%) | 317 → 317 |
| Red Square start | 1549 | 1,153,264 → 571,214 (−50.5%) | 3,055,720 → 2,742,992 (−10.2%) | 292 → 292 |
| Zaryadye | 1549 | 1,153,264 → 571,214 (−50.5%) | 3,199,869 → 2,836,343 (−11.4%) | 292 → 292 |
| Gorky Park (12 tiles) | 1975 | 1,408,914 → 670,580 (−52.4%) | 2,795,060 → 2,397,072 (−14.2%) | 211 → 211 |

`tsc` clean, 129/129 tests, `npm run build` OK. Renderer totals remain ~2.4–2.8M because landmarks (St Basil, Bolshoi, MSU, Christ the Saviour, Kremlin ensemble, Moscow City), OSM buildings and the 430-person crowd dominate the non-tree share; draw calls are unchanged by the LOD. Hardware-GPU FPS: NOT MEASURED (SwiftShader only).
