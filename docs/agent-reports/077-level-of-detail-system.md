# 077 — Level of Detail System (Rendering and Performance)

**Agent:** 077 · **Status:** complete, read-only audit (no source edits, no browser run).
**Question:** does a real LOD system exist, and what is current distance/LOD behaviour?

## Verdict: MISSING — no real LOD system; GAP against acceptance criterion

The 077 acceptance criterion in `TASKS.md:83` is «Near tiles full geometry, far tiles reduce decorative instances». **Nothing reduces detail with distance.** There is no `src/world/lod.ts` (the owned path does not exist), no `THREE.LOD` usage, no distance-tiered geometry or instance counts, and no per-object distance cutoff in `src/`. Only a coarse boot-time `LOW_QUALITY` preset exists (`?quality=low` or coarse pointer) and one FPS-driven pixel-ratio drop. A real LOD system would have to be built.

Absent modules also confirmed: `src/world/lod.ts`, `src/world/instancing.ts`, `src/render/quality.ts` (all referenced by AGENTS.md/task ledger, none in the tree). The only code named LOD is the water shader's analytic ripple LOD (`src/render/waterMaterial.ts:7,136,257,305`) — a shading anti-shimmer filter, not geometry/instance LOD. `docs/agent-reports/086-mobile-gpu-audit.md` is the only pre-existing report that mentions LOD-adjacent gaps; TASKS.md still marks BM-077 `planned`.

## 1. What is actually implemented: tile-window streaming, not LOD

All distance-driven behaviour is a binary Chebyshev tile window in `src/world/streaming.ts`; detail is constant inside it:

| Behaviour | Current implementation | Evidence |
|---|---|---|
| Default requested window | `viewRadius = STREAM_RADIUS = 2` → 5×5 = 25 tiles | `src/config.ts:4`, `src/world/streaming.ts:30,130-132` |
| Default retained window | `keepRadius = STREAM_KEEP_RADIUS = 3` → up to 7×7 = 49 loaded tiles | `src/config.ts:5`, `src/world/streaming.ts:30,134-137` |
| Low-quality window | `setViewRadius(1)` → requests 3×3 = 9 tiles; current code sets `keepRadius = min(3, viewRadius+1) = 2` → up to 5×5 = 25 retained | `src/main.ts:272`, `src/world/streaming.ts:59` (uncommitted post-checkpoint fix; supersedes 086's claim that pruning stays at radius 3) |
| Tile selection | Pure Chebyshev distance from the player tile; queued tasks outside `keepRadius+1` dropped; tiles outside `keepRadius` disposed | `src/world/streaming.ts:70-86,123-139` |
| Detail per tile | **Identical for every loaded tile**: `buildTileGroup(data, terrain, tx, tz)` has no quality/LOD argument | `src/world/streaming.ts:94`, `src/world/tileGeometry.ts:211-329` |
| Trees | All `tile.trees` go into two `InstancedMesh`es per tile (`trees_linden`, `trees_birch`); no distance filter, no stride, no far-tile variant | `src/world/tileGeometry.ts:302-323` |
| Buildings/roads/etc. | Every loaded tile builds ground, green, water, roads, markings, roofs, up to 8 wall-material batches, all before knowing how far the tile is | `src/world/tileGeometry.ts:216-300` |
| Decorative extras | Furniture (up to 5 instanced draws/tile), labels (≤8 sprites/tile), all tile landmarks built unconditionally at load | `src/world/streaming.ts:97-106`; counts per `docs/agent-reports/086-mobile-gpu-audit.md` |
| Frustum culling | Only Three.js default mesh-level frustum culling. Traffic and pedestrians set `frustumCulled = false` and are always drawn while enabled; visibility toggles only on enabled/count, never distance | `src/world/traffic.ts:200,262,286`; `src/world/pedestrians.ts:202,243,360` |
| Cover phase / aerial | Same 5×5 (or low 3×3) full-detail tiles; no aerial/impostor tier | `src/main.ts:194-198`, `src/world/streaming.ts:94` |

### Data scale
- `public/world/manifest.json`: **1,404 tiles**, **198,951 buildings**, **276,843 trees**.
- Trees per tile: median **229**, p90 **250**, max **250** (manifest scan). A low-quality 3×3 snapshot therefore already carries ~1,270 trees all at full instance count.
- `public/world/tiles`: 1,404 tile JSONs; no per-tile LOD variants exist in data (tiles are schema v1 only; no lower-detail copies found).

## 2. The only quality lever: global `LOW_QUALITY` preset (not distance-based)

`LOW_QUALITY = urlParams.get('quality') === 'low' || COARSE` — `src/main.ts:30-33`. It is fixed at boot and never re-evaluated.

| Lever | Default | LOW_QUALITY / COARSE | Evidence |
|---|---|---|---|
| Initial pixel ratio | min(dpr, 1.75) | min(dpr, 1) | `src/main.ts:60` |
| Adaptive pixel ratio | drops 0.22 every 6 s while FPS < 28, floor 0.8; no recovery; also runs during cover | same | `src/main.ts:183-184,225` |
| Tile view radius | 2 (5×5) | 1 (3×3); retention 3 vs 2 | `src/main.ts:272`, `src/world/streaming.ts:59` |
| Shadows | on | off | `src/main.ts:266,276` |
| Cars | 90 | 42 | `src/main.ts:279` |
| Antialias | on | off only for COARSE; desktop `?quality=low` keeps MSAA | `src/main.ts:264` |
| Fog / camera far | FogExp2 0.00042 (afternoon), 0.00052 golden, 0.00062 night; camera far 9000 | unchanged — no LOW_QUALITY branch | `src/render/atmosphere.ts:78,91,104,172-174`; `src/gameplay/camera.ts:25` |
| `QUALITY` constant | `{ pixelRatioCap: 2, viewDistance: 1300 }` | **dead code** — imported at `src/main.ts:3` but never read (confirmed by grep) | `src/config.ts:18` |

Fog does not act as a far cutoff: at density 0.00042 the visibility factor is still ~0.84 at 1,024 m (086 calculation); the loaded window ends visibly. The camera far plane is 9,000 m while the loaded 5×5 window is ~2.5 km across at best — there is no fade/cutoff tying visible distance to the streamed tiles.

## 3. Measured evidence (`data/benchmarks/first-run.json`, `?quality=low`, 1280×800, SwiftShader — not a real-GPU measurement)

| Slice | loaded tiles | trees | per-tile triangles | renderer triangles | draw calls | pixelRatio |
|---|---:|---:|---:|---:|---:|---:|
| cover snapshot | 9 | 1,270 | 376,529 | 667,676 | 166 | 0.8 |
| after FPS sample | 9 | 1,270 | 376,529 | 866,659 | 183 | 0.8 |
| final after teleports | 9 | 1,116 | 282,886 | 879,656 | 164 | 0.8 |

Interpretation: the tile window stays 3×3 and triangle totals vary with location only (1,116–1,270 trees here); there is no reduction from «far» to «near» because no such tier exists. `docs/agent-reports/086` reported the same low-quality 9-tile set at 376,529 tile triangles / 600–624k renderer triangles / 107–136 calls, confirming the scale independently. No default (5×5) measurement exists in `data/benchmarks/first-run.json`; default look was not benchmarked.

## 4. Gaps (ranked)
1. **No distance-driven detail at all** — every loaded tile runs the same full `buildTileGroup`, including all trees, furniture, labels and landmarks. Acceptance text is unmet. No `lod.ts`, no tier enum, no fade/hysteresis, no impostor or simplified far mesh.
2. **Quality is global, not spatial**: low quality only shrinks the window (3×3 vs 5×5), adjusts DPR/cars/shadows; it still builds full detail per tile. Retention (5×5 low / 7×7 default) keeps full-detail tiles beyond the requested window.
3. **Adaptive quality only changes DPR** (0.8 floor, no recovery); does not touch tile radius, vegetation, labels, pedestrians or lights. `QUALITY.viewDistance`/`pixelRatioCap` are dead constants.
4. **No far cutoff**: fog density unchanged by quality and does not hide the loaded window edge; camera far = 9000 m vs ~2.5 km loaded span. No fade at the tile boundary.
5. **No LOD observability/tests**: `getStats()` reports totals only (`loaded/pending/queued/buildings/trees/triangles/landmarks`, `src/world/streaming.ts:151-156`); no per-tier counts and no LOD test in `tests/` or QA scripts. Cover/aerial also gets no cheaper tier.

## 5. Three sharply prioritized recommendations
1. **P0 — Add actual tile-distance LOD around the player.** Classify tiles by Chebyshev offset from the focus tile: near (d ≤ 1) full; mid (d = 2) drop street labels + furniture and reduce trees by a deterministic stride (e.g. keep every 2nd tree, aim ≤ 50% of 250/tile cap); far (d ≥ 3, retained ring) keep buildings/roads only, no trees/decorations/labels. Thread a `lodTier` argument through `buildTileGroup` (`src/world/tileGeometry.ts:211`, trees at `302-323`) and `fetchTile` (`src/world/streaming.ts:94`), store tier in `LoadedTile`, and rebuild/swap the affected tier on focus-tile change (dispose old). Acceptance signal: far-ring triangles and decorative instances clearly below near-ring with identical data, ideally asserted in a Node test.
2. **P1 — Make quality tiers consistent and boundary-safe.** Use the dead `QUALITY` constants or replace them: for low quality keep only the requested window (`keepRadius = viewRadius`), set `antialias: !LOW_QUALITY`, and add a per-quality fog/far cutoff so the tile edge is never visible (e.g. raise low fog density or cap camera.far near the window edge). Make `maybeAdaptQuality` step tile radius/vegetation/label counts, not just DPR; add a DPR recovery path. Reflect actual numbers in `README`/`BENCHMARKS` rather than target-only claims.
3. **P1 — Instrument and prove the LOD, then measure default.** Extend `getStats()` with near/mid/far tile counts and per-tier triangles/instances; add a deterministic unit test that calls the tier-building path on one tile fixture and asserts the far tier reduces trees/labels/furniture. Benchmark the default 5×5 route too (only `?quality=low` has a saved run in `data/benchmarks/first-run.json`), and record triangle/call deltas before claiming the 077 acceptance criterion.

## Evidence line
Read-only: `git diff` review (uncommitted lead fixes in `src/world/streaming.ts`, `src/world/tileGeometry.ts`, `src/main.ts`), grep for `LOD|lod|level of detail|simplif|decimat` over `src` (only water shader hits), `ls` for `lod.ts`/`instancing.ts`/`quality.ts` (not found), manifest scan (1,404 tiles / 198,951 buildings / 276,843 trees / tree median 229, p90 250, max 250), `data/benchmarks/first-run.json` (low-quality 9 tiles / 1,270 trees / 376,529 tile triangles / 166–183 calls). No browser run, no build/test run, no source edits; only this report written. Source line numbers are as of 2026-12-22 after the uncommitted lead fixes.