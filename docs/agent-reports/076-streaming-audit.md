# Agent 076 — World Streaming audit (PAUSED / partial)

Status: paused mid-audit on lead's instruction. No source edits. No test file created. No browser measurement run.

## Confirmed from code (streaming.ts read-only)

1. Dispose leaves in-flight work live — `src/world/streaming.ts:148` clears pending/queue/root but does not cancel in-flight `fetchTile`; its `.then` (`:75-79`) can still call `installTile` (`:111-113`) after `dispose()`, re-adding `collision` data and a tile group. Pending promises are also dropped unresolved, so `ensureLoadedAround` awaiters can hang forever. Fix: add a disposed flag/generation; resolve pending null on dispose; skip install when generation differs.
2. Tree InstancedMesh GPU buffers leak per tile — `tileGeometry.ts:311` marks `userData.sharedGeometry`, but `disposeTileGroup` (`:339-344`) only calls `geometry.dispose()` and never `InstancedMesh.dispose()`. Geometry is shared (correctly not disposed), but `instanceMatrix`/`instanceColor` buffers are never removed (three WebGLObjects removes them only on the InstancedMesh `dispose` event). streetFurniture.dispose does call `m.dispose()` (`streetFurniture.ts:665`) — trees do not. Fix: call `m.dispose()` for InstancedMesh before skipping shared geometry.
3. Stale in-flight tiles still parse/build after teleport — `pump` (`:73`) checks stillWanted only before `fetchTile`; `then` (`:77`) only checks distance after full JSON parse + build. Up to `maxActive=4` old-area tiles block the main thread (hundreds of ms each in SwiftShader/heavy tiles) before new-area tiles hydrate. Fix: AbortController fetch + re-check centre before build, or generation guard.
4. No real prioritisation beyond Manhattan distance (`:68`), sorted only when centre tile changes (`:120`). No directional/heading priority; in-flight cannot be preempted. Minor.
5. `updateFocus` install admission allows distance <= STREAM_KEEP_RADIUS+1 (`:77`) while prune threshold is `> STREAM_KEEP_RADIUS` (`:125`) — extra-ring tile may stay until next updateFocus call. Minor.
6. `dispose()` calls `collision.tiles.clear()` (`:148`) (clears map wholesale). Minor ownership concern.

## Seam scan (measured)
Scan of all 1404 `public/world/tiles/*.json`: 47,766 cross-seam road endpoint pairs, 451 with tangent dot > -0.97 (mismatched direction), 36 with same road name+class. Concrete: улица Реутовская width 13.6, tile 13_-3 endpoint (1024,19) leaves toward (1017.9,0); tile 14_-3 endpoint (0,19) leaves toward (17.5,14.8) — dot -0.08. Cause: `addRoadRibbon` applies miter only at interior points (`tileGeometry.ts:116-119`); border endpoints get separate normals so the two ribbon ends do not meet. Fix: overlap tiles or compute border join normals from neighbour continuation; add end caps/skirt. (Also 359/451 were tiny <1 m clip stubs.) Ground grid seams align (16×16 edge samples use global heightAt), so no ground gap found.

## Not yet done
- Browser getStats over 3 teleports (playwright + software WebGL); memory/disposal numeric evidence.
- Pure-logic test `tests/streaming-logic.test.ts` (not created).
- Re-check of traffic/pedestrians tile references after prune (pedestrians clears candidateCache by current key, likely OK; traffic syncTiles not finished), label/furniture refcount, landmark disposal.
