# Agent 078 — GPU instancing / draw-call audit (PARTIAL, PAUSED BY LEAD)

**Status: PAUSED at 2026-12-22 by explicit lead instruction. No measurement numbers were collected before the pause. No source files were edited.**

- Role: 078, Team 08 — GPU Instancing (owned file `src/world/instancing.ts`, which does not exist in the workspace).
- Written: this report and `docs/agent-reports/078-probe.mjs` (Playwright probe). No other files changed.
- Goal (from lead): run playwright `quality=low` at http://127.0.0.1:4173, collect `__bikeMoscow.getStats()` `rendererCalls` / `rendererTriangles`, inspect loaded tile children counts / draw calls, identify sources (style batches, labels, furniture, slots), write report with 3 highest-impact fixes.

## What actually ran

```
node docs/agent-reports/078-probe.mjs red-square docs/agent-reports/078-measurements.json
```

- Built bundle served at 4173 was route-instrumented: appended `window.__instancingAudit={world:mC,renderer:uC,scene:dC,camera:TC,traffic:bC,pedestrians:xC}` (names derived from the minified bundle at run time; `window.__bikeMoscow` unchanged). This is a test-time route rewrite only; no source edit and no dist edit.
- PASS: page booted in low quality, reached cover, `window.__bikeMoscow.go('red-square')` resolved, phase reached `ride`, and the `loaded===9 && pending===0 && queued===0` wait passed.
- FAIL: the injected audit object reads `world`/`traffic` eagerly at module evaluation (before async init assigns them), so `measurePage` threw `TypeError: Cannot read properties of undefined (reading 'tiles')` at `world.tiles`. Measurement aborted before writing `078-measurements.json` or a screenshot.
- Fix for next session: expose live getters (`get world(){return mC}`, get renderer/scene/camera/traffic/pedestrians likewise) instead of immediate value copies, then rerun the same command. Do not resume until lead says so.

## Measured numbers

None yet (probe crashed before the first measurement). `docs/agent-reports/078-measurements.json` was not created. Context only, NOT my measurement: `docs/AGENT_BRIEF.md` states quality=low is about 155 GPU calls and 1.7M triangles.

## Static code reading (not measured; hypotheses for next run)

Permanent per-tile drawables from `src/world/tileGeometry.ts` (`buildTileGroup`): one mesh each for `ground`, `green` (if any), `water` (if any), `roads`, `markings`, `roofs`; up to 8 facade-style batches `walls_0..7` (one merged mesh per material style present); two tree `InstancedMesh`es (`trees_linden`, `trees_birch`). That is up to ~18 drawables per tile before extras.

`src/world/streetFurniture.ts`: up to 5 `InstancedMesh` draws per tile, all sharing one material/geometry pool — `street_furniture_lamps` (MAX_LAMPS 120), `_benches` (48), `_bins` (32), `_railings` (160 posts), `_bollards` (40). UserData `streetFurniture` stats record counts + drawCalls.

`src/world/streetLabels.ts`: one `THREE.Sprite` per label, up to `MAX_LABELS_PER_TILE = 8` per tile, each with its own `SpriteMaterial` (cached per street name; 512×128 CanvasTexture). Each sprite is a separate draw call — up to 72 across a 3×3 low-quality view.

Landmarks: `src/world/landmarks.ts` merges geometry per material into one Mesh per material bucket, so a landmark costs one draw call per distinct material (count unmeasured). Each tile group also carries `landmark_<id>` children from `streaming.ts`.

Global draws: 1 sky mesh (`BikeMoscowSky`), 1 traffic `InstancedMesh` (`traffic_cars`, 42 max at low quality), 3 pedestrian `InstancedMesh`es (body/arms/legs, MAX_PEDESTRIANS 120), bike rig (~30 mesh constructors in `bikeModel.ts`; rider hidden in first view). Low quality disables shadow maps.

Low quality uses `world.setViewRadius(1)` → 3×3 = 9 tiles (plus pruning radius). Streaming `getStats()` reports loaded/pending/queued/buildings/trees/triangles/landmarks; debug `getStats()` adds rendererCalls, rendererTriangles, pixelRatio, fps, cars, pedestrians.

## 3 highest-impact fixes (hypotheses, pending measurement)

1. **Consolidate street-name sprites.** Replace up to 8 per-tile Sprite draw calls with one merged/instanced quad batch (atlas or instanced texture array) per tile (or across tiles) — potentially up to 72 calls in a 3×3 view.
2. **Collapse facade style batches.** `walls_0..7` are up to 8 separate draws/tile (potentially 72 in 3×3). A shared facade atlas/indexed material or a per-tile merged wall pass (vertex colors/tint via attribute) reduces this to ~1 per tile.
3. **Merge remaining static per-tile families across the 3×3 window / use per-family instancing for furniture.** Ground, green, water, roads, markings, roofs each cost 1 draw per tile (up to 54 for 9 tiles), and furniture adds up to 5 instanced draws/tile even when categories are tiny. A cross-tile merged static batch or skipping empty/small furniture categories would cut these. (Alternative candidate: reduce landmark material splits.)

## Blocker / remaining

- BLOCKER: lead paused the session; measurement not resumed. Fix the injected getter issue and rerun the probe for red-square plus at least one park/outer location (e.g. gorky, moscow-city) to confirm the source ranking with real per-family/ per-tile toggle-measured draw deltas.
- Then fill measured `rendererCalls`/`rendererTriangles` and per-tile child counts into this report and deliver final <=80-word summary.
