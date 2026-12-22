# 084 — Memory Management (Rendering and Performance)

**Date:** 2026-12-22 · **Agent:** role-084, BIKE MOSCOW · **Scope:** review of memory disposal after lead streaming fixes (working-tree diff vs checkpoint `11fc79a`). Static source review + existing benchmark artefacts only; no source edits, no browser/Playwright runs, no commit.

## Verdict: PARTIAL

The previously reported streaming leaks are fixed **in code**: in-flight cancellation, post-dispose tile disposal, `InstancedMesh.dispose()`, label/texture refcounting, and `keepRadius` now following `viewRadius`. However the acceptance line — *steady-state memory after 5 minutes bounded in benchmark* — is **MISSING** evidence, app-level teardown is **GAP** (not wired), and retention is still up to 49 tiles (25 in low quality).

## What is actually implemented

### 1. In-flight tile requests / dispose — PASS (by inspection)
- `src/world/streaming.ts:31` adds `disposed` + per-stream `controllers: Map<string, AbortController>`.
- `streaming.ts:78-84`: one controller per active task; on focus change controllers farther than `keepRadius + 1` are aborted (`:128`); `AbortError` is ignored (`:84`); `.catch` deletes `pending`/controller and always resolves the task with `null` (`:84`), so awaiting callers are not stranded.
- `streaming.ts:93` rejects a response after `res.json()` and **before** `buildTileGroup` if `disposed` or beyond `keepRadius + 1`; `:82` repeats the check after build; `:81` disposes a tile that finishes after `dispose()` and resolves `null`.
- `streaming.ts:76-77` resolves unwanted queued tasks with `null` instead of leaking pending entries.
- `streaming.ts:157-162` — idempotent `dispose()`: abort controllers, resolve queued tasks, dispose loaded tiles, clear `tiles`/`pending`/`collision.tiles`, detach root. `requestTile` returns `null` after dispose (`:62`); `pump` early-returns (`:73`).
- A transient race remains: an aborted in-flight task whose old promise is still in `pending` returns `null` if the same tile is requested again immediately (until catch deletes `pending`); the next `updateFocus` retries it (ride: every 350 ms, `main.ts:214`). Not a leak, but a short missing-tile window. No test covers any of these paths.

### 2. GPU resource disposal — PASS (by inspection)
- `src/world/tileGeometry.ts:339-346` — `disposeTileGroup` now calls `InstancedMesh.dispose()` (fixes the prior tree-instance leak) and disposes geometry only when `userData.sharedGeometry` is absent. Tree geometry is shared (`tileGeometry.ts:311`), as is furniture geometry (`streetFurniture.ts:612`).
- `streetFurniture.ts:662-669` — traverses and disposes every InstancedMesh, then clears/detaches the group.
- `streetLabels.ts:329-349` — per-name label cache with refcount: decrements per sprite, disposes material + texture when refs reach 0, guarded against double disposal (`streetLabelsDisposed`).
- `streaming.ts:111-115,135` — tile disposal order: labels → furniture → tile group; prune additionally `collision.removeTile` (`gameplay/collision.ts:71` deletes the map entry) and `tiles.delete`.
- Landmark materials are module-level cached (`world/landmarks.ts:79-95`), so not disposing them per tile is correct; landmark geometries are non-shared and go through `disposeTileGroup`.
- **Caveat:** `disposeTileGroup` never calls `material.dispose()`/`texture.dispose()`; safety depends on every tile material being shared. In `tileGeometry.ts` the only `new THREE.*Material` match is the shared ground material (`:222`), labels are refcounted, and landmark materials are cached — but no test/assertion enforces this invariant. A future per-tile material would leak silently.

### 3. Retention radius — PARTIAL
- `streaming.ts:59`: `keepRadius = min(STREAM_KEEP_RADIUS (3), viewRadius + 1)`; config `src/config.ts:4-5` has radius 2 / keep 3. Low quality calls `world.setViewRadius(1)` (`main.ts:272`).
- Requested vs retained (derived from `streaming.ts:130-137`): default viewRadius 2 → 5×5 = **25 requested**, keep 3 → 7×7 = **49 tiles retained**; `quality=low` viewRadius 1 → 3×3 = **9 requested**, keep 2 → 5×5 = **25 tiles retained**. So `viewRadius=1` no longer keeps radius-3 tiles, but still retains 25 — not a 3×3 bound.
- Threshold mismatch: install / `stillWanted` accept up to `keepRadius + 1` (`streaming.ts:76,82,93`) while prune uses `> keepRadius` (`:134`). A stale in-flight tile one ring outside can be installed and stay until the next `updateFocus` (≤350 ms while riding, `main.ts:214`) — a transient overshoot above 49, not sustained.

### 4. Benchmark evidence — MISSING for the acceptance criterion
- `data/benchmarks/first-run.json` (measuredAt 2026-12-22T12:28:55Z, `?quality=low`, **3 teleports**): heap after cover **90,872,727 B** (`:678`), after landing **70,810,516 B** (`:683`), after FPS window **68,706,850 B** (`:688`), after flow before GC **119,054,132 B** (`:693`), after flow after GC **38,266,207 B** (`:698`).
- `BENCHMARKS.md:3` still says «to be measured»; `first-run.json` is untracked and not summarised there. No 5-minute steady-state run exists in `data/benchmarks/`, `data/qa/` or the reports.
- These are `performance.memory` **JS-heap** numbers only. They show GC reclaiming tile data in a short flow, but do **not** demonstrate GPU buffer/texture release; `renderer.info.memory.geometries` / `.textures` (or a CDP GPU counter) is not reported. The top-level JSON keys inspected contain no GPU-memory field.
- World scale for context: **1,404 manifest tiles, 198,951 buildings, 276,843 trees** (`docs/AGENT_BRIEF.md:15`, `CHECKPOINT.md:10`); a 49-tile set is ~3.5% of the world, so count is bounded but per-tile GPU cost is unmeasured.

### 5. Application teardown — GAP
- `src/main.ts:283` only calls `audio?.dispose()` on `pagehide`. `world.dispose()` is never called (grep); `atmosphere.dispose()` (`render/atmosphere.ts:259`), `traffic.dispose()` (`world/traffic.ts:295`), `pedestrians.dispose()` (`world/pedestrians.ts:285`), `bikeRig.dispose()` (`world/bikeModel.ts:696`) exist but are unwired. A normal page unload lets the browser reclaim everything, but there is no working shutdown path for re-init, error recovery, HMR or tests.
- `updateFocus()` has no early `disposed` guard (`streaming.ts:123`); harmless today because `requestTile`/`pump` guard, but it would still allocate `Promise.resolve(null)` per missing tile each call after dispose.

## Verdict table

| Area | Verdict | Evidence |
|---|---|---|
| In-flight abort / post-dispose install / pending resolution | **PASS** (static) | streaming 76-84, 93, 128, 157-162 |
| Tile GPU disposal (instanced meshes, shared geometry, labels, collision) | **PASS** (static) | tileGeometry 339-346; streetFurniture 662-669; streetLabels 329-349; collision 71 |
| Retention bound follows viewRadius | **PARTIAL** | streaming 59, 76, 82, 93, 134; 25→49 default, 9→25 low; one-ring transient overshoot |
| 5-minute steady-state memory bound | **MISSING** | only `first-run.json` short flow + 3 teleports; BENCHMARKS.md stale |
| Full teardown / shutdown wiring | **GAP** | main.ts 283; world.dispose never called |
| **Overall** | **PARTIAL** | fixes look correct by code review; acceptance not measured |

## Top 3 recommendations (priority order)

1. **Close the acceptance claim with a measured 5-minute steady-state run (P0).** Extend `tools/qa/benchmark.mjs` / `first-run.json`: loop teleports through dense central tiles, return to a fixed tile, run CDP GC, sample `performance.memory` **and** `renderer.info.memory.geometries` / `.textures` **and** `world.getStats().loaded/pending` at t=0/60/…/300 s; assert loaded ≤ (2·keepRadius+1)² and no monotonic growth after GC. Record the bound + hardware/caveat in `BENCHMARKS.md` (currently stale).
2. **Wire a real shutdown path (P1).** Add an explicit `shutdown()` (and call it from `pagehide` only when `!event.persisted`, or via debug API) that disposes world, atmosphere, traffic, pedestrians, bikeRig and renderer; add a `disposed` early-return to `updateFocus`. Today `WorldStream.dispose()` is dead code and the other disposers are unreachable.
3. **Make the retention invariant exact and test it (P1).** Use `<= keepRadius` for install/`stillWanted` (or document + clamp the one-ring lookahead), then add a Node regression test covering: abort on focus change, pending resolves `null`, no install after dispose, double-dispose safety, loaded count ≤ (2·keepRadius+1)² after `updateFocus`, and that every tile material is shared. That turns today's pass-by-inspection into a guarded pass.

*Evidence line: `git diff` (streaming.ts, tileGeometry.ts), static grep/read of disposal call sites, `data/benchmarks/first-run.json`, `BENCHMARKS.md`, `docs/AGENT_BRIEF.md`, `CHECKPOINT.md`. No source edits; `git status` showed the lead's changes uncommitted. No runtime memory test was run by this agent.*
