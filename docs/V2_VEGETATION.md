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
- Tree/shrub Y placement follows the existing terrain-contact fix (`terrain.heightAt - 0.3`), so nothing floats or sits above the ground mesh.

## Verification

- `npm test`: **104/104 pass**, including 5 new tests in `tests/vegetation.test.ts`:
  species counts/triangles/smooth normals/vertex colours + shared caching; deterministic weighted species spread across all 5; determinism + green-polygon containment + no tree inside buildings for Gorky; no vegetation inside `RED_SQUARE_PAVING_WORLD` in tile `0_0`; Vorobyovy/Sokolniki fill and caps.
- `npm run build`: clean.
- Headless Chrome 147 / SwiftShader / `quality=low`, 1000×640, 0 console/page errors:
  - `research/bike05/v9-gorky.png` — Gorky Park (start place)
  - `research/bike05/v9-zaryadye.png` — Zaryadye (poplar/spruce/oak clusters + shrubs in front of Kremlin/St Basil)
  - `research/bike05/v9-vorobyovy.png` — Vorobyovy Gory / MSU across the river
  - `research/bike05/v9-red-square.png` — Red Square unchanged/clean (no stray trees/shrubs in square)
- Render stats on those views (low quality): Gorky 2.06 M tris / 354 calls; Zaryadye 2.77 M / 506; Vorobyovy 1.57 M / 342; Red Square start 2.22 M / 428 (up from ~1.4 M before the vegetation pass; 12 tiles loaded). NOT MEASURED: hardware-GPU FPS.
