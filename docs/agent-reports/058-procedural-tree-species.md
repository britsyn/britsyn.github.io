# 058 — Procedural Tree Species (Nature and Environment)

**Verdict: PARTIAL — acceptance criterion NOT met (2 distinct silhouette species implemented; ≥4 required).**

Read-only review, 2026-12-22. No source files edited; no browser/Playwright run; no test run (none exists for trees).

## Acceptance criterion
`TASKS.json:948` (BM-058) and `AGENTS.md:91`: **"At least four distinct tree silhouettes with vertex colors."** Nominal owned file is `src/world/trees.ts`; that file does not exist (glob of `src/world/*.ts` lists only: terrain, bikeModel, streetLabels, streetFurniture, pedestrians, traffic, landmarks, streaming, tileGeometry). The actual tree code lives in `src/world/tileGeometry.ts` (owned by agents 18/45/46/79 in the roster).

## What is actually implemented

- **Two species, not four.** `src/world/tileGeometry.ts:174–198` defines two cached geometries (`broadleafGeo`, `birchGeo`), selected as `species 0/1` by `hash32(tx, tz, i + 5000) & 1` at line 306. `getSharedTreeGeometryForDebug()` (line 349) returns only `[treeGeometry(0), treeGeometry(1)]`.
- **Species 0 = `trees_linden` (line 311).** Trunk: `CylinderGeometry(0.19, 0.26, 2.8, 5)`; crown: 4 `IcosahedronGeometry(r, 0)` blobs (r 1.6–2.35, y-scaled 0.88); crown RGB [0.30, 0.44, 0.22], trunk [0.30, 0.25, 0.17] (lines 185–191).
- **Species 1 = `trees_birch` (line 311).** Taller thinner trunk: `CylinderGeometry(0.12, 0.26, 4.5, 5)`; crown: 3 icosahedron blobs (r 1.5–1.9, scaled 0.85/1.35/0.85); crown RGB [0.47, 0.60, 0.30], same brown trunk (lines 185–189).
- **Vertex colors ARE implemented.** `colored()` (lines 176–181) writes a per-vertex `color` attribute on trunk and every crown; material is `MeshLambertMaterial({ vertexColors: true })` (`src/render/facadeMaterials.ts:182–185`). Each instance also gets a greyscale colour multiplier 0.88–1.12 via `setColorAt` (line 317). This half of the criterion passes.
- **Species assignment is random, not data-driven.** Tile schema `trees?: [number, number, number][]` = [x, z, scale] only (`src/types.ts:8`); there is no tree species/type field. The hash bit is deterministic per tile/index but unrelated to real tree type or species.
- **Data counts.** 276,843 tree records across 1,404 tiles (`data/processed/stats.json` → counts.trees; `docs/AGENT_BRIEF.md:15`); 200 tiles hit the 250/tile cap (`stats.json` trees.cappedTiles). Exact current split from the hash: species 0 = 138,459 trees, species 1 = 138,384 trees; 1371/1404 tiles contain both; 200 tiles at the 250 cap.
- **Landmark-only incidental trees:** `addTree()` (`src/world/landmarks.ts:405–415`) is one small two-icosahedron tree with 3 leaf tint choices used inside landmark models (e.g. Zaryadye); it is not a species system and does not increase the species count.
- **No coverage/test:** grep of `tests/` for tree references returns 0 matches; no visual verification of silhouettes was performed.

## Gaps
1. Only 2 distinct silhouettes exist versus the required 4 → acceptance criterion fails.
2. No conifer (spruce/pine) and no columnar poplar; no maple/oak-style crown. Species set is linden-like broadleaf + birch-like tall crown only; both are icosahedron clusters (20-face blobs).
3. No species field in tile records and no way to tie species to OSM tree type; assignment is a 1-bit hash.
4. No automated assertion or screenshot evidence for silhouette count / vertex colors.

## Recommendations (priority order)
1. **Meet the count first:** extend `treeGeometry()` in `src/world/tileGeometry.ts` to 4+ species with clearly different silhouettes — add a tall columnar poplar (stacked/narrow crown) and a conical spruce (stacked cones); update the species count, `getSharedTreeGeometryForDebug` and `InstancedMesh` names. Add antialiased/vertex colors for trunk and crown as the current two do.
2. **Make species deterministic and meaningful:** add an optional species index to the tree tuple in the tile pipeline (`tools/geo`) and `RawTile` (`src/types.ts:8`), with the existing hash as fallback; this also lets counts be reported per species.
3. **Prove it cheaply:** add a Node/tsx unit test (no browser) that builds all species factories and asserts ≥4 distinct geometries, non-empty `color` attribute, and distinct bounding boxes; include one screenshot for visual sign-off. (Or at minimum document the 4 silhouettes with a comparison image.)

## Evidence
- Read: `docs/AGENT_BRIEF.md`, `CHECKPOINT.md`, `GOAL.md`, `TASKS.json` (BM-058 lines 939–953), `src/world/tileGeometry.ts` (160–349), `src/world/landmarks.ts` (398–442), `src/render/facadeMaterials.ts` (15–30, 175–205), `src/types.ts:8`, `data/processed/stats.json`.
- Grep across `src/`: only `tileGeometry.ts` implements the general tree species; `src/world/trees.ts` absent. No tree tests in `tests/`.
- `node -e` over all 1,404 `public/world/tiles/*.json` to count the hash species split (result above). No typecheck/build/browser run performed (no code changed).
