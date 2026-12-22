# Agent 076 — World Streaming audit (final, build B7Td6Qks)

Scope: `src/world/streaming.ts`, `src/world/tileGeometry.ts` integration, seam scan of shipped tiles. Read-only on source; report owner. Re-audited after lead's abort/dispose/prune fix.

## Verification on build B7Td6Qks
- `npx tsx --test tests/streaming.test.ts`: **2 pass, 0 fail** (dispose abort settles pending; keepRadius follows viewRadius).
- `npx tsc --noEmit`: exit 0.
- Headless Chrome (SwiftShader), preview `http://127.0.0.1:4173/?quality=low`, 1280x800, 3 sequential awaited `teleport()` calls:

| sample | loaded | pending | queued | buildings | trees | triangles | landmarks | tile reqs |
|---|---:|---:|---:|---:|---:|---:|---:|---:|
| cover (Red Square) | 9 | 0 | 0 | 4219 | 1270 | 369197 | 7 | — |
| teleport 1 — Sparrow Hills 55.7100,37.5450 | 9 | 0 | 0 | 977 | 1739 | 250364 | 2 | 9 |
| teleport 2 — Moscow City 55.7497,37.5371 | 9 | 0 | 0 | 1707 | 1345 | 239633 | 2 | 9 |
| teleport 3 — VDNKh 55.8260,37.6370 | 9 | 0 | 0 | 1894 | 1605 | 306735 | 1 | 9 |

  Totals: 36 tile requests, 0 failed, 0 aborted, 0 page/console errors. `loaded` stayed 9 after each teleport (prune removed all 9 old tiles) and pending/queued returned to 0. rendererCalls 146→164→112; rendererTriangles 823045→765391→671456 (not monotonic; quality DPR auto-dropped to 0.8, fps 0.11–0.29 — SwiftShader, not a perf claim). Teleports took 21.2 s / 14.9 s / 4.6 s.
  JS heap after settle: 23.2 → 36.8 → 61.8 MB (cover 74.5; second run 51→23.2). GC-noisy, no monotonic growth; not proof of leak-free memory. No abort observed in browser because teleports were fully awaited serially; abort path evidenced by unit test only.

## Fixed on this build (previous 076 findings)
1. **Post-dispose install / hanging pending (was #1):** fixed. `disposed` guard in `requestTile` (`streaming.ts:61-62`) and pump (`:73`); dispose aborts controllers, clears queue and resolves pending tasks null (`:157-162`); `.then` refuses to install when disposed (`:81`); `fetchTile` re-checks disposed/distance after JSON parse before building (`:93`). Confirmed by the new test.
2. **Tree InstancedMesh GPU buffer leak (was #2):** fixed. `disposeTileGroup` now calls `inst.dispose()` for every InstancedMesh before the sharedGeometry check (`tileGeometry.ts:344-351`, line 347) so instanceMatrix/instanceColor GPU buffers are released; shared tree geometry is still kept.
3. **Stale in-flight tiles build after teleport (was #3):** fixed in principle: `updateFocus` aborts AbortControllers outside keepRadius+1 (`streaming.ts:128`), signal passed to fetch (`:90`), and after-parse distance check (`:93`). Not exercised in browser (serial teleports) but covered by dispose test only; no abort-triggered-by-teleport test exists.
4. **Prune radius (new test):** `setViewRadius` now ties `keepRadius = min(STREAM_KEEP_RADIUS, viewRadius+1)` (`:59`) so quality=low does not keep a radius-3 ring; covered by test 2. Prune threshold uses keepRadius (`:134`).

## Remaining issues (not modified; source owner decision)
- **Seam gap still present — `tileGeometry.ts:116-119`**: miter join is applied only for interior polyline points (`i > 0 && i < pts.length - 1`); road endpoints at a tile border use their own segment normal, so two neighbouring tile ribbons can end in misaligned cross-sections. Data scan (all 1404 tiles): 47,766 cross-seam endpoint pairs; 451 pairs with direction dot > -0.97 (36 also share name+class). Concrete: ул. Реутовская, width 13.6 m, `13_-3` endpoint (1024,19) heads to (1017.9,0) while `14_-3` endpoint (0,19) heads to (17.5,14.8): dot -0.08. Fix: derive border join normals from the neighbouring continuation, overlap tiles, or add end caps/skirt. 359/451 were <1 m clipped stubs. Ground edge samples align (same global heightAt), so no ground gap found.
- **Load priority is still Manhattan-only** (`streaming.ts:70`), re-sorted on centre-tile change and requests only (no heading direction, queue order by distance). In-flight requests outside keep+1 are now aborted, but there is no within-ring importance. Minor.
- `ensureLoadedAround` polling (`:142-148`) never re-issues a request that returned null; it just polls `tiles.has(key)` for up to 2.4 s then returns silently. No current main.ts path triggers this after the abort fix (radius-1 core is inside keepRadius+1), but a future caller could silently get an under-hydrated area.
- `dispose()` still calls `collision.tiles.clear()` (`:161`) wholesale; okay in this app (stream owns collision) but a shared-collision caller would lose other tiles. Minor.
- `tests/streaming.test.ts` does not cover the InstancedMesh dispose path or teleport-triggered abort; only the dispose abort and keepRadius maths.

## Evidence commands
`NPM_CONFIG_CACHE=$PWD/.npm-cache npx tsx --test tests/streaming.test.ts` → pass 2/fail 0. `npx tsc --noEmit` → exit 0. Playwright script /tmp/076_teleports2.mjs → numbers in table; second full run also passed (36 reqs, 0 errors).
