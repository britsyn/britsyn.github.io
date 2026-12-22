# 079 — Geometry Optimization (Rendering and Performance)

**Verdict: PARTIAL.** Per-material-family merging and selective GPU instancing are implemented and were measured in the existing low-quality benchmark; draw calls are not bounded, geometry LOD is absent, and 40–68% of rendered triangles sit outside the tile-geometry estimate.

**Agent:** 079 · **Scope:** geometry optimization (merging, instancing, triangle counts) · **Date:** 2026-12-22  
**Method:** read-only source review + re-analysis of existing artifacts. No browser run, no source edits, no commit. New browser measurements were not taken.

## Evidence base

- `src/world/tileGeometry.ts` (349 lines), `src/world/streaming.ts`, `src/main.ts` (getStats), `src/world/{streetFurniture,traffic,pedestrians,streetLabels,landmarks}.ts` (instancing/merge call sites only).
- `data/benchmarks/first-run.json` — the one current automated benchmark: `quality=low`, 1280×800, DPR 1, 9 loaded tiles, `measuredAt=2026-12-22T12:28:55Z`, build `dist/assets/index-C0N5whCE.js`; WebGL renderer is SwiftShader software.
- `data/processed/stats.json` — authoritative world counts.
- Prior audits `docs/agent-reports/{076,078,086,097}*.md`; 078 and 097 predate the benchmark artifact and contain no measurement data.
- Currency caveat: `tileGeometry.ts` and `streaming.ts` mtimes are 15:21 MSK (before the 15:28 MSK run); `main.ts` was modified 15:30 MSK, after the run. No geometry code changed after the run. The benchmark build was rebuilt immediately before the run and hashes were stable across it. Default quality (5×5 tiles + shadows) and a real GPU were never measured (benchmark `caveats`).

## What is implemented

### Merging / batching — PASS (per tile, per material family)

- `Batch` (tileGeometry.ts:34–57) accumulates position/normal/UV/color/index arrays and emits one indexed `BufferGeometry` + `Mesh` (45–57). `build()` skips empty batches (46).
- Ground: one 16×16 heightfield `PlaneGeometry` per tile = 512 triangles, one draw (216–223).
- Land cover: all green polygons → one `Batch` → one mesh (225–231). Water → one mesh (233–237). Roads + sidewalk aprons → one mesh (239–250); centre markings → one mesh (247–250). Roofs (roof faces + sparse rooftop boxes) → one mesh (254, 278–300).
- Buildings: `wallBatches = 8` by facade style, one merged wall mesh per style present (252–299). This is one merged mesh **per style material**, not one for all walls: up to 8 wall draws per tile. All 8 style buckets are populated globally (`stats.json buildings.byStyle`: 10,185 / 918 / 123,439 / 21,139 / 32,671 / 9,670 / 878 / 51), so the 8-way split can occur.
- Wall vertices are appended per building edge (270–274) with no index sharing between adjacent quads or buildings. Geometry is built with shared material getters imported from `src/render/facadeMaterials.ts` (tileGeometry.ts:6–12) and one shared water material (200–204).
- No cross-tile merging: each loaded tile owns its own meshes, so per-family draws scale linearly with tile count.

### Instancing — PASS for trees and several repeated prop classes

- Trees: two `InstancedMesh` per tile (linden/birch), shared cached geometry (182–198), instance matrix + per-instance colour (310–322); `estimateTriangles` multiplies by `o.count` (331–337). 276,843 trees total; generation is capped at 250/tile (`stats.json trees.capPerTile`, 200 `cappedTiles`).
- Other instanced repeated props (reviewed by call site only): street furniture up to 5 `InstancedMesh`/tile (streetFurniture.ts:14, 610), traffic 42 cars (traffic.ts:166–194), pedestrians 3 meshes (pedestrians.ts:167–196). No central `src/world/instancing.ts` exists.
- Disposal: current `disposeTileGroup` does call `inst.dispose()` for `InstancedMesh` and skips shared tree geometry (tileGeometry.ts:339–346; `userData.sharedGeometry` set at 311). The tree-instance-buffer leak reported in 076 no longer matches current code.

### Triangle-count instrumentation — implemented, per tile only

- `TileBuildStats.triangles` (tileGeometry.ts:209, 326) via `estimateTriangles` (331–337); exposed through streaming and `main.ts:232` `getStats()` as `triangles` (tile estimate) alongside `rendererCalls` / `rendererTriangles` from `renderer.info.render`.
- No per-family/per-category breakdown, no budget assertion or test, and no geometry LOD / distance reduction: `src/world/lod.ts` (AGENTS.md role 77) and `src/world/instancing.ts` (role 78) do not exist in `src/world/`. `buildTileGroup` takes no quality argument and always draws all loaded tile geometry.

## Measured counts — `data/benchmarks/first-run.json`, quality=low, 9 tiles

| Snapshot | Buildings | Trees | Tile tris (`stats.triangles`) | `rendererCalls` | `rendererTriangles` | Non-tile tris | Non-tile share |
|---|---:|---:|---:|---:|---:|---:|---:|
| Red Square, cover | 4,219 | 1,270 | 376,529 | 166 | 667,676 | 291,147 | 43.6% |
| Red Square, after landing | 4,219 | 1,270 | 376,529 | 156 | 711,913 | 335,384 | 47.1% |
| Red Square, after FPS window | 4,219 | 1,270 | 376,529 | 183 | 866,659 | 490,130 | 56.6% |
| Moscow City | 1,707 | 1,345 | 244,109 | 131 | 623,688 | 379,579 | 60.9% |
| VDNKh | 1,894 | 1,605 | 310,299 | 112 | 519,196 | 208,897 | 40.2% |
| Gorky Park | 2,899 | 1,116 | 282,886 | 164 | 879,656 | 596,770 | 67.8% |

Derived from the same JSON (arithmetic, not new measurements):

- **Draw calls: 112–183** across six snapshots (low quality, 9 tiles). No cap exists; the code allows up to 16 tileGeometry drawables per tile (ground 1, green ≤1, water ≤1, roads 1, markings ≤1, roofs 1, walls ≤8, trees 2 → ≤144 over 9 tiles) before landmarks, up to 5 furniture instanced meshes/tile, up to 8 label sprites/tile (per 086), traffic, pedestrians, sky and bike. Measured 112–183 is consistent with that unbounded structural growth.
- **Non-tile triangles: 208,897–596,770 (40.2–67.8%, mean ~53%)** of `rendererTriangles` are not in the tile estimate. No per-family attribution exists, so landmarks / traffic / furniture / labels / pedestrians / sky / bike cannot currently be ranked. The spread at the same loaded tiles (156→183 calls, 711,913→866,659 tris after the FPS window) is consistent with view-dependent culling and dynamic content, not with tile geometry changing.
- **Trees are the largest identified tile-geometry term by construction:** each broadleaf tree is 100 tris and each birch 80 tris (trunk cylinder 5 radial segments = 20; 4×20 or 3×20 icosahedron crowns; tileGeometry.ts:185–194). At Red Square, 1,270 instances ⇒ 101,600–127,000 tris (27–34% of 376,529); exact species ratio unmeasured.
- **Discrepancy with the brief:** `docs/AGENT_BRIEF.md`/`CHECKPOINT.md` say ~155 GPU calls in quality=low and 1.7M triangles. The current benchmark measures 112–183 calls and 519,196–879,656 triangles in quality=low. No artifact supports 1.7M; do not quote it without a fresh measurement.

## Verdict by acceptance item

| Item | Verdict | Basis |
|---|---|---|
| One merged mesh per material family | **PASS** (per tile; walls split by style) | Batch → one mesh per family; ≤8 wall meshes per tile; all styles in use |
| Repeated props instanced | **PASS** (partial coverage; no central module) | trees 2/tile; furniture/traffic/pedestrians instanced; labels are sprites |
| Draw calls bounded | **GAP** | No cap/assertion/test; measured 112–183 calls at quality=low (9 tiles); default quality unmeasured |
| Triangle count under control | **GAP** | 0.52–0.88M rendered tris at low quality; 40–68% outside tile estimate; no attribution |
| Geometry LOD / distance reduction | **MISSING** | no `src/world/lod.ts`; `buildTileGroup` has no quality/LOD branch; all loaded tile geometry drawn |
| Per-family measurement / budget tests | **MISSING** | only tile-level `estimateTriangles`; no breakdown or benchmark assertion |

## Top 3 recommendations (priority order)

1. **Attribute the non-tile triangle gap and set a measured budget (P0).** Extend `getStats`/benchmark to split `rendererCalls` and `rendererTriangles` per family (tile families vs landmarks, traffic, furniture, labels, pedestrians, sky, bike), then capture one default-quality (5×5 + shadows) run and add a regression assertion from that baseline. With 40–68% of triangles unattributed, this is the largest unknown and gates any confident optimization.
2. **Collapse the 8 wall style batches into one wall draw per tile (P1).** Use a single atlas / pattern-index attribute + the existing vertex tint instead of 8 `Batch`es (tileGeometry.ts:253, 297–299). Saves up to 7 draws per tile (≤63 in a 9-tile window), guaranteed applicable because all 8 styles occur globally. Apply the same check to landmark material buckets.
3. **Add the missing LOD/distance reduction for trees and micro-props (P1).** Trees alone can be ~102k–127k of Red Square's 376.5k tile tris (1,270 instances × 80–100 tris). Use a near/far split (lower-poly crown or fewer instances in outer rings, distance-gated furniture/sprites) in a real `src/world/lod.ts`; only then consider cross-tile static merging.

## Not verified / limits

- No live browser run was made in this audit; all figures above come from the existing `first-run.json` (SwiftShader, single run, localhost, low quality only) and static source arithmetic. Mean FPS 0.394 over 10 s is a SwiftShader result, not a GPU benchmark.
- `rendererCalls`/`rendererTriangles` were not broken down per object by the benchmark; attributions to landmarks/furniture/etc. are hypotheses.
- No change was made to source files, tests, or the benchmark.

**Evidence line:** `cat docs/AGENT_BRIEF.md CHECKPOINT.md`; `nl -ba src/world/tileGeometry.ts`; parsed `data/processed/stats.json` + `data/benchmarks/first-run.json`; `ls src/world` (no lod.ts/instancing.ts); no tests/browser executed, no PASS claimed for runtime budgets.
