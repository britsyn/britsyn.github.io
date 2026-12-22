# 086 — Mobile GPU audit (final, build B7Td6Qks)

**Status:** finalized 2026-12-22 ~16:35 MSK on the final route-planner build `assets/index-B7Td6Qks.js` (820,695 B; sha256 `ae4d4702…74cce4`). No source edits. This supersedes the pause-time report.

**Verdict:** LOW_QUALITY/COARSE is a real coarse tier (3×3 request, no shadows, 42 cars, DPR cap 1, tile keep radius now 2), but it still renders all trees, labels, street furniture, 120 pedestrians and 3 lights, and its fog does not hide the 3×3 edge. Official hardware-GPU mobile-emulated result: 60.03 FPS idle (pixelRatio 1), 55.95 FPS in the 5 s window after `advance(20)` (worst frame 200 ms). Not a real phone.

## 1. viewRadius / keepRadius fix — VERIFIED (partial)

Source (`src/world/streaming.ts`):
- `:30` adds `keepRadius`; `:59` `setViewRadius(r)` sets `viewRadius` and `keepRadius = Math.min(STREAM_KEEP_RADIUS, viewRadius + 1)`.
- LOW_QUALITY `setViewRadius(1)` (`src/main.ts:298`) → viewRadius 1, **keepRadius 2** (was implicitly 3). Default viewRadius 2 → keepRadius 3 unchanged.
- New prune uses `> keepRadius` (`:134`); in-flight tasks beyond keepRadius+1 are aborted (`:128`); stillWanted / install / after-fetch guards use keepRadius+1 (`:76,82,93`).

Regression test: `NPM_CONFIG_CACHE=$PWD/.npm-cache npx tsx --test tests/streaming.test.ts` → **2/2 pass** (new test asserts `setViewRadius(1)`→keepRadius 2, `setViewRadius(2)`→3; dispose/abort test also passes). Test file was already written by its owner; 086 edited nothing.

Runtime verification (hardware GPU, 390×844, DPR 2, isMobile+hasTouch, `?quality=low`):
- start tile (0,0) loaded **9**; then teleported to adjacent tile centres for 10 steps: (1,0)…(5,0),(5,1)…(5,5). Loaded after each step: **12,12,12,12,12,15,14,13,12,12** → **max 15**, pending 0, queued 0 after every step. Old radius-3 behaviour could retain 7×7=49; source bound is now (2·2+1)²=**25**.
- **Residual:** keepRadius = viewRadius+1, so low can still retain **up to 25 tiles, not 9**. Observed steady 12 (a full extra ring) and peak 15 after a turn. keepRadius+1 guards also allow a one-ring transient overshoot above 25 (not observed after settle). For an exact 3×3 cap use keepRadius = viewRadius.

## 2. Hardware-GPU mobile-emulated result (final build)

Method: Chrome 158.0.8127.37 headless, GPU on (no SwiftShader), args `--no-sandbox --enable-webgl --ignore-gpu-blocklist --enable-precise-memory-info`; WebGL renderer `ANGLE (Apple, ANGLE Metal Renderer: Apple M2, Unspecified Version)`; context 390×844, DPR 2, isMobile+hasTouch (coarse=true → LOW_QUALITY); localhost; no throttling. Official run: `node tools/qa/gpu-benchmark.mjs` → [data/benchmarks/gpu-run.json](../../data/benchmarks/gpu-run.json), 16:08–16:10 MSK, same build sha.

| Metric | Official mobile-emulated run |
|---|---|
| cover → ride wall time / first frame | 2,129 → 7,445 ms / 3,499 ms |
| after-ride getStats | loaded 9, buildings 4,219, trees 1,270, triangles 369,197, landmarks 7, rendererCalls 130, rendererTriangles 630,181, pixelRatio 1, cars 42, pedestrians 120 |
| 3 × 10 s FPS windows | 60.05, 60.02, 60.02 → mean 60.03, min 60.02; p5 59.52–59.88; p95 16.7–16.8 ms; worst 16.8 ms |
| after `advance(20,{throttle:1})` + 5 s sample | 55.95 mean, p5 59.88, p95 16.7 ms, **worst 200 ms**; loaded 9; x 302.3 z 332.5 |
| final stats | 122 calls / 610,501 tris; pixelRatio 1; fps 60; pageErrors []; 9 loaded |

**Fresh re-check** (same build + hardware + context, `?quality=low`, 16:13 MSK): cover 136 calls / 596,876 renderer tris / pixels 1 → after ride **pixelRatio auto-dropped to 0.8**; 1.2 s after ride 124 calls / 594,289 tris, fps 57. One 10 s rAF sample at pixelRatio 0.8: **57.88 mean, p5 59.52, p95 16.8 ms, worst 50 ms**. A second clean replication (same procedure) took cover 10,313 ms (host load; official: 2,129) and got 57.19 / 60.13 / 59.76 FPS (**avg 59.03**) after the pixelRatio drop. So the official 60.03 FPS / pixelRatio 1 result reproduces on the quiet run; under host load the auto-drop (1→0.8) fires and never recovers. No page errors in any of the three runs.

## 3. Pre-fix SwiftShader baseline (historical)

First run, pre-fix build D6MV317D, 390×844 DPR 3: cover loaded 9, buildings 4,219, trees 1,270, tile-est triangles 376,529, 136 calls, 600,092 renderer tris, pixelRatio 0.8, cars 42, pedestrians 120; ride 107 calls / 624,392 tris; fps 0.11 → 0.58 (software; not a performance result). Superseded by B7Td6Qks numbers above (tile estimate 369,197). The ride screenshot timed out under SwiftShader, which ended that script before any advance test.

## 4. What LOW_QUALITY / COARSE reduces today (final source)

| Lever | Default | LOW_QUALITY / COARSE | Where |
|---|---|---|---|
| Initial pixel-ratio cap | min(dpr, 1.75) | min(dpr, 1) | `main.ts:64` |
| Auto pixel-ratio floor | — | adapts 1→0.8 (measured) | `main.ts:205-208` |
| Tile request window | radius 2 → 5×5 | radius 1 → 3×3 (loaded 9 initially) | `main.ts:298`, `streaming.ts:59,130` |
| Tile keep window | keepRadius 3 → up to 49 | keepRadius 2 → up to 25 (observed 12–15) | `streaming.ts:59,134` |
| Shadow map | on | off; `sun.castShadow=false` | `main.ts:292,302` |
| Cars | 90 | 42 (measured) | `main.ts:305` |
| Antialias | on | off only when COARSE (not desktop `?quality=low`) | `main.ts:290` |

`LOW_QUALITY = urlParams.get('quality') === 'low' || COARSE` (`main.ts:31,34`): on coarse-pointer mobile the mobile path is always LOW_QUALITY. Quality adaptation is now delayed 6 s after init (`qualityAdaptAt`, `main.ts:65,206,312`) — it still only changes pixel ratio.

## 5. What is still heavy (final build)

- **Trees: 1,270 instances in 9 tiles; no reduction hook.** `buildTileGroup` has no quality argument and always instantiates all `tile.trees` (2 InstancedMeshes, one per species). `tileGeometry.ts:308-327`.
- **Tile mesh estimate 369,197 triangles for 9 tiles (~41.0k/tile)** vs rendererTriangles 596,876 (fresh cover) / 630,181 (official after sample): **~228k–261k triangles (38–41%) are outside the per-tile estimate** — landmarks (7), furniture, labels, sky, bike rig etc. No per-category breakdown was captured.
- **Draw calls remain 53–136 by location** for 9–12 tiles (cover 136, ride 124–130; teleport samples 53–110). Per tile: ground, green, water, roads, markings, up to 8 wall batches, roofs, 2 tree meshes, plus furniture ≤5 InstancedMeshes and labels ≤8 sprites (one draw call each).
- **Labels are not reduced:** `MAX_LABELS_PER_TILE = 8` (`streetLabels.ts:17,308`) → up to 72 sprite draws for a 9-tile low set.
- **Street furniture is not reduced:** up to 5 InstancedMesh draws/tile at MAX_LAMPS 120, MAX_BENCHES 48, MAX_BINS 32, MAX_RAILING_POSTS 160, MAX_BOLLARDS 40 (`streetFurniture.ts:25-29`). No LOW_QUALITY branch.
- **Pedestrians are not reduced: 120 in cover and ride** (3 InstancedMeshes; hard cap 120, `pedestrians.ts:18,194-196`). They are already synced during cover; at the outer (5,5) tile the count fell to 0 by location.
- **Lighting is not reduced:** sun + hemi + ambient always exist; `AtmosphereController.applyPreset` still sets shadow map sizes (2048/1024/512), disposes the shadow map and sets shadow flags. No LOW_QUALITY branch (`atmosphere.ts:151,177` set shadow true; main disables at 302).
- **Fog is not reduced / not a cutoff:** FogExp2 0.00042 afternoon, 0.00052 golden, 0.00062 night (`atmosphere.ts:173,212`; density table 69-108). At 0.00042 visibility ≈0.84 at 1024 m, 0.66 at 1500 m, 0.47 at 2048 m — does not hide the 3×3 edge.
- **Sky and facade anisotropy unchanged:** full sky shader runs; `setFacadeAnisotropy(max)` called at `main.ts:294` regardless of quality.
- **`QUALITY` constants are dead:** imported at `main.ts:3`, never read (`pixelRatioCap:2`, `viewDistance:1300`); caps are hardcoded 1.75/1 and view distance is only the tile radius.

## 6. Bugs / gaps (final state)

1. **Residual tile-retention (fixed partially, verified):** no longer keeps radius-3 tiles (was up to 7×7=49); low now keepRadius 2 → up to 5×5=25 retained while requesting 3×3=9; one-ring lookahead (>25) possible transiently. To bound at 9, set keepRadius = viewRadius.
2. **Antialias is tied to COARSE only:** desktop `?quality=low` keeps MSAA because `antialias: !COARSE` (`main.ts:290`) — should be `!LOW_QUALITY` or its own flag.
3. **Quality adaptation is pixelRatio-only and flaky:** `maybeAdaptQuality` lowers 1→0.8 only, 6 s apart, no recovery and no vegetation/label/pedestrian/lights tiering. The new `qualityAdaptAt` 6 s delay did not stop the drop in our two hardware re-runs (official run stayed at pixelRatio 1); host load changes the outcome. Once at 0.8 it cannot go back to 1.
4. **Atmosphere has no LOW_QUALITY branch:** shadow sizes/flags/map disposal run on every preset change even though shadowMap is off; lights, fog and sky never tier.
5. **No distance-based cutoffs** for trees, labels, furniture or landmarks — every mesh in every loaded tile is drawn.
6. **Cover phase already pays for the world:** hardware cover loaded 9 tiles, 136 calls, 596,876 tris, 42 cars, 120 pedestrians (fresh measured; before the user starts).
7. **Shadow-state ordering is fragile:** `AtmosphereController` constructor sets `renderer.shadowMap.enabled=true` and `sun.castShadow=true`; `main.ts:302` disables them only immediately afterwards. Any later reorder re-enables shadows under LOW_QUALITY.
8. `setViewRadius` only stores the value; it does not request or prune tiles until `updateFocus` runs (fine in steady state, surprising alone).
9. (Fixed) The pause report's claim that pruning stayed at STREAM_KEEP_RADIUS=3 is superseded by the verified keepRadius fix above.

## 7. Concrete cutoffs to adopt (proposal — no source edits made)

- **Trees:** deterministic stride on LOW_QUALITY: keep every second tree (1,270 → ~635 at Red Square), cap ~60/tile and skip trees beyond ~400 m from focus. Use one tree geometry for both species.
- **Labels:** low max 2 labels/tile (18 vs up to 72 sprite draws), hide beyond ~250–300 m; keep the shared texture cache.
- **Lights:** drop AmbientLight on low (sun without shadows + hemi only = 2 lights); skip shadow-map setup/update code. Optionally lower sky cloud octaves.
- **Fog / far cutoff:** low FogExp2 density ~0.0010 (visibility ~0.35 at 1024 m) and camera.far ~1100 m (or fog out at 900–1100 m) so the 3×3 boundary is hidden. Current 0.00042 must rise; use a LOW_QUALITY fog preset.
- **Tiles:** set low keepRadius = viewRadius (=1) → 9-tile bound; today the fixed bound is 25.
- **Crowds:** pedestrians 120 → 40 on LOW_QUALITY, traffic 42 → 24; don't populate during cover.
- **Sanity targets:** ≤40 rendererCalls and ≤250k rendererTriangles for 9 low tiles (today 53–136 calls / 597–630k renderer tris). Priority: tree + label + pedestrian cuts, fog/far cutoff, lights/shadow code.

## 8. Commands, tests, limits

- Ran: `NPM_CONFIG_CACHE=$PWD/.npm-cache npx tsx --test tests/streaming.test.ts` → **2 pass / 0 fail**. Hardware runs: `node tools/qa/gpu-benchmark.mjs` (official, data in gpu-run.json) and two ad-hoc Playwright scripts (mobile context, hardware ANGLE Metal; one did the 10-step teleport radius walk). No typecheck/build/test suite was run otherwise; no source edits were made.
- Not a real phone: headless Chrome on Apple M2 desktop, mobile viewport/DPR/touch emulation only. No network or CPU throttling. n=1 for the official scenario; the 3×10 s windows are not the 30 s benchmark protocol.
- Not verified: per-category triangle breakdown, long-ride max steady-state tile count, a transient overshoot above 25, real-device GPU/mobile FPS. Host load varies timings and whether the pixelRatio drop fires.
- Evidence source: [data/benchmarks/gpu-run.json](../../data/benchmarks/gpu-run.json); this report's resume numbers are from the session's Playwright transcripts (same build sha).