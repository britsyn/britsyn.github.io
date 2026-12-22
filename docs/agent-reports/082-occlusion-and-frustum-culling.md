# 082 — Occlusion and Frustum Culling (Rendering and Performance)

**Agent:** role 082 · **Date:** 2026-12-22 · **Scope:** static review of streaming/tile geometry culling evidence only. No source edits, no browser/Playwright run, no commit.

**Verdict: PARTIAL — GAP.** Frustum culling is *active only by Three.js default* at whole-tile granularity. There is no occlusion culling, no far-group visibility toggle, no LOD, no frustum-aware tile loading, and no culling telemetry. The role acceptance line in `AGENTS.md` ("Frustum culling active; far group visibility toggled") is only half met.

## What is actually implemented

### Frustum culling — default, per merged tile mesh
- `THREE.Object3D.frustumCulled` defaults to `true` (verified in `node_modules/three/src/core/Object3D.js:322`; `Frustum.intersectsObject` at `node_modules/three/src/math/Frustum.js:148`). No tile mesh sets `frustumCulled = false`; every `frustumCulled=false` site found in `src/` is a non-tile global: sky (`src/render/sky.ts:276`), traffic (`src/world/traffic.ts:200`), pedestrians (`src/world/pedestrians.ts:202`).
- Bounding spheres exist for the cull test: `Batch.build()` computes `boundingSphere` + `boundingBox` for every merged tile geometry (`src/world/tileGeometry.ts:45-56`, sphere at :53); ground `:221`; tree `InstancedMesh` `:320`; landmarks `src/world/landmarks.ts:201-202`; furniture instanced meshes `src/world/streetFurniture.ts:52-53, :626`.
- **Cull granularity is one whole 1024 m tile per material bucket.** `buildTileGroup` (`src/world/tileGeometry.ts:211-329`) merges into: ground, green, water, roads, markings, roofs, up to 8 style wall batches (`walls_0..7`), and up to 2 tree `InstancedMesh`es → up to ~18 drawables/tile (also `docs/agent-reports/078-instancing-audit.md:26`), plus up to 5 furniture instanced draws (streetFurniture.ts:610-635; 078:28) and up to 8 label sprites (streetLabels.ts:315-321; MAX_LABELS_PER_TILE=8, report 086:46). The bounding sphere of a full tile is ~724 m in XZ (tile-local 0..1024); a single visible corner keeps all buildings/roads in that material bucket drawn. There is no per-building or sub-tile cull volume.
- Landmark meshes are children of the tile group (`src/world/streaming.ts:99-106`) and have their own mesh bounding spheres, so those are culled individually; the tile's own merged meshes are not finer-grained.

### Streaming window — distance-only, not visibility
- Default `STREAM_RADIUS=2` → 5×5 = 25 tiles; `STREAM_KEEP_RADIUS=3` → 7×7 = 49 tiles may remain before prune (`src/config.ts:3-5`, `src/world/streaming.ts:59,130-137`). `?quality=low` calls `setViewRadius(1)` (`src/main.ts:272`) → 3×3 = 9 loaded; `setViewRadius` computes `keepRadius = min(3, viewRadius+1)` (`streaming.ts:59`) → 5×5 = 25 kept.
- Loading is a symmetric Chebyshev square around the focus, **not camera-frustum aware**: `updateFocus` requests every in-radius tile with no reference to camera position/heading (`streaming.ts:123-139`); called from ride (`main.ts:214`), flyover (`:197`) and landing (`:200,218`).
- Tiles are added/removed from `root` at install/prune (`streaming.ts:117-120, 133-137`); nothing toggles a loaded tile's `.visible`. No far-group visibility toggle exists. `src/world/lod.ts` does not exist (glob: 0 files; only `lod` hits in src are water-shader detail LOD, `src/render/waterMaterial.ts:7,136,305`).

### Occlusion culling — none
- Grep over `src/` for `occlu|Occlusion|Raycaster|intersectsObject` returns **0 hits**. No depth pre-pass, no occlusion queries, no portal/visibility cells, no coarse raycast against the collision world. Only `renderOrder` is used for transparency ordering (water `tileGeometry.ts:237`, labels `streetLabels.ts:319`).
- No culling telemetry: `WorldStream.getStats()` (`streaming.ts:151-156`) reports loaded/pending/queued/buildings/trees/triangles/landmarks only; `renderer.info` is drawn-object counts, not culled counts. No `getCullStats()`/per-frame culled count exists.

## Data counts (verified this audit)
- `public/world/manifest.json`: **1,404 tiles** (36×39, tx −19..16, tz −18..20), **198,951 buildings**, **479,461 road records**; `data/processed/stats.json` adds 276,843 trees, 2,548 water, 86,566 green. Per-tile averages: 141.7 buildings, 341.5 road records, 197.2 trees.
- Pro-rata in the loaded windows (arithmetic, **not measured**): default 25 tiles ≈ 3,543 buildings / 8,538 road records / 4,931 trees over a 5.12 km square; low 9 tiles ≈ 1,275 buildings / 3,073 road records / 1,775 trees over 3.07 km square. Keep-zone: 49 tiles max default, 25 max low.
- 18 landmark definitions in `src/data/landmarks.ts` (`LANDMARKS`, :6; 18 `kind:` entries); attributed to tiles by `streaming.ts:39-42`. Prior QA counted 7 loaded landmarks in the low-quality red-square 9-tile window (`docs/agent-reports/086-mobile-gpu-audit.md:15`).
- Prior measured cost context (not re-measured): 9 low-quality tiles → **107–136 renderer calls, 600,092–624,392 triangles** (086:15,21); cover 165 calls / 667,164 tris (097:22). Culling is the lever these numbers make relevant.
- Camera: perspective 72° vFOV, near 0.12, **far 9000** (`src/gameplay/camera.ts:25`). At 16:9 the 5×5 window corners sit at ~45° azimuth vs ~52° horizontal half-FOV and the loaded square is ~5.1 km across (< 9 km far), so at the default level view nearly all 25 loaded tiles are inside the frustum; default Three.js culling can reject only tiles fully outside (mostly when pitched/looking away). Not measured (no browser run in this audit).

## Acceptance map
| Item | Status | Evidence |
|---|---|---|
| Frustum culling active | **PASS (default only)** | Three.js defaults + computed spheres; no tile mesh opts out |
| Culling granularity useful | **GAP** | whole-tile merged spheres (~724 m radius), no sub-tile chunks |
| Far group visibility toggled | **MISSING** | no tile-group `.visible` toggles, no LOD file |
| Occlusion culling | **MISSING** | 0 hits; no depth pre-pass/query/portal |
| Frustum-aware streaming | **MISSING** | Chebyshev square only (`streaming.ts:130-132`) |
| Culling telemetry / evidence | **MISSING** | no culled counts in `getStats()` |

## Recommendations (prioritised, max 3)
1. **P1 — Make culling granular: sub-tile spatial chunks + a cull-stats counter.** Split each tile's merged geometry into e.g. 4×4 clusters (256 m cells), one merged mesh per material×cluster with its own bounding sphere, and add `getCullStats(camera)` (visible vs total tile meshes; plus `renderer.info.render.calls` delta) to the debug API. Whole-tile spheres cannot reject anything that a default centred 5×5 window contains; clusters would reject behind/outside geometry. Measure calls/triangles before/after on the same camera; do not claim a % saving without it.
2. **P1 — Implement the missing far-group visibility / LOD.** Create `src/world/lod.ts`: distance-based `group.visible=false` for far tile sub-groups and heavy families (labels, trees, landmark details; e.g. hide labels beyond a short radius), and stop requesting tiles outside the camera frustum. This directly closes the acceptance line "far group visibility toggled" and cuts the 107–136-call / 600–624k-triangle low-quality load; currently all loaded tiles always draw. Verify with `renderer.info.render.calls`.
3. **P2 — Add occlusion culling, cheap first.** No occlusion exists. Start with a low-frequency coarse CPU test against existing collision-building boxes / terrain horizon for cluster bounding spheres (cache per tile/camera cell), or GPU occlusion queries for cluster proxies; only then claim street-level hidden-block rejection. Measure on a real GPU and record culled counts in the report.

## Evidence line
Commands: read-only `node`/`grep`/file reads over `src/world/streaming.ts`, `tileGeometry.ts`, `streetFurniture.ts`, `streetLabels.ts`, `landmarks.ts`, `config.ts`, `main.ts`, `render/sky.ts`, `world/terrain.ts`, `gameplay/camera.ts`; `node -e` counts from `public/world/manifest.json` and `data/processed/stats.json`; three default verified in `node_modules/three/src/core/Object3D.js:322` and `math/Frustum.js:148`. **No browser/Playwright, build, typecheck or tests were run; no source files changed — only this report was written.**
