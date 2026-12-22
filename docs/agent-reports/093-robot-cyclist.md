# 093 — Autonomous Robot Cyclist — final report

**Status: COMPLETE.** Build `index-BvF87TzA.js` (815,633 B, sha256 `25871e6b…d5dd4e`) + `index-DV7YSGnn.css`.
Run on 2026-12-22 against `http://127.0.0.1:4173/?quality=low`, headless Chrome 158 / SwiftShader, viewport 800×500.
Preview was never restarted or stopped; it returned 200 after the run.

## Deliverables
- [tools/qa/robot-cyclist.mjs](../../tools/qa/robot-cyclist.mjs) — seeded route fuzzer + checks + failure capture + `--resume`/`--spec` CLI.
- [data/qa/robot-cyclist.json](../../data/qa/robot-cyclist.json) — 979,804 B; counts, 1,040 generated specs, 52 run records, 22 observations, 0 failures, resume metadata.
- [research/qa/robot/](../../research/qa/robot/) — 4 PNG screenshots retained from the pre-final exploratory passes (see below; the final loop took no screenshots because it had 0 invariant failures).
- This report.

## Result at a glance

| metric | value |
|---|---:|
| generated route specs | **1,040** (13 START_PLACES × 80 variants) |
| planned representative batch | 52 (4 per place, stratified) |
| attempted / executed | 52 / **52** |
| passed (all checks clean) | **30** |
| blocked-stop (stuck window, obstacle 1.2 m ahead) | **22** |
| invariant failures | **0** |
| infeasible / errored / interrupted (final) | 0 / 0 / 0 |
| 190 chunks, 491.18 sim-seconds | 1,309.83 m sampled distance (median 16.27 m, max 81.56 m) |
| max chunk-end speed | 9.03 m/s (32.5 km/h) |
| page errors | 0 |

**52 of 1,040 generated specs were executed (5.0 %); 988 were generated but not run.** No defects were found by the invariants below.
Coverage is 4 specs for each of the 13 START_PLACES (every place both an anchor via `go()` and 3 offset specs via `teleport()`).

Per-place executed/blocked/passed: red-square 4/2/2 · zaryadye 4/1/3 · bolshoi 4/2/2 · christ-saviour 4/2/2 · arbat 4/3/1 · patriarch 4/1/3 · gorky 4/0/4 · luzhniki 4/3/1 · moscow-city 4/2/2 · msu 4/2/2 · vdnkh 4/2/2 · ostankino 4/2/2 · sokolniki 4/0/4.
(Full breakdown in `coverageByPlace`.)

## Generator and batch design
- Seeded PRNG: `mulberry32`, per-spec seed `mix32(masterSeed ^ (index+1), index + 0x51ed270b)`; master seed **930093**. All 1,040 specs (id, seed, place, start, route chunks) are embedded in `generatedSpecs` and deterministic from the seed.
- Each spec: start from a START_PLACE; variant 0 is an **anchor** (exact START_PLACE, run via `go(id)`). Other variants use a seeded **offset** of 25–150 m (bearing 0–360°) and heading jitter (place heading ±30° half the time, ±150° otherwise).
- Route: 3–5 chunks of 1.2–4.0 s; per chunk a seeded choice of throttle (1 or 0.5), steer (straight / gentle / sharp with direction flips), sprint (28 %) and brake (8 %, sets throttle 0, steer 0).
- Representative batch: per-place deterministic shuffle (`mulberry32(mix32(masterSeed ^ 0x7a11, placeIndex+1))`), then round-robin — the 13 anchors, then 3 more rounds of one spec per place → 52 (max batch). Wall-clock budget guard stops starting new specs when elapsed + 14 s exceeds the budget.
- Start feasibility: the app's `safeTeleportTarget` may relocate a blocked offset start; 25/52 runs recorded a relocation (`startDeltaM` up to 122.63 m, `startRelocated`). This is the allowed "reseed" and is recorded, not a failure. No run was >360 m from its requested start.
- CLI: `node tools/qa/robot-cyclist.mjs [--budget-ms=285000] [--max-batch=52] [--seed=…] [--out=…] [--resume=…] [--spec=rc-0001]`; `--resume` drops `error`/`interrupted` rows, replays those plus the remaining planned batch. SIGINT/SIGTERM (with `handleSIGINT:false` etc. to stop Playwright's own handler closing the page) finish the atomic step, write partial JSON and close the browser without touching the preview.

## Checks after each chunk (and at the start)
- **finite**: x, z, lat, lon, yaw, heading, speed, speedKmh all finite.
- **speed bounds**: `speed` ∈ [−2.3, 12.6] m/s (physics floor −2.2; sprint ceiling 11.2×1.12 = 12.544 + ε); speedKmh matches |speed|·3.6. Max seen 9.03 m/s.
- **blocked**: `window.__bikeMoscow.isBlockedAt(lat, lon, 0.48)` must be false (0.48 = RIDER.radius). Never true at a sampled endpoint.
- **world bounds**: x/z inside `manifest.extent` = {minX −19456, maxX 17408, minZ −18432, maxZ 21504}. Never exceeded.
- **not stuck**: sliding endpoint window ≥ 3 s with < 0.2 m displacement while throttle > 0 and brake false (window reset at non-moving chunks). 22 windows triggered; all 22 had `isBlockedAt` true 1.2 m ahead → classified as **blocked-stop** "expected collision contact", recorded in `observations[]` (not in `failures[]`). 0 stuck windows in open space.
- **route distance**: sum of hypot(dx,dz) between sampled chunk endpoints per spec (sampled approximation, may undercount sub-chunk turns).
- Checked: 52 initial positions + 190 post-chunk samples (190 chunks, 491.18 sim-seconds; 22 issue chunks = the blocked-stops).

## Failure / observation recording
The failure path is implemented in `captureFailure()`: it takes a screenshot (timeout 120 s), waits one animation frame, reads the WebGL `viewMatrix` uniform (hooked via addInitScript; camera position is derived by inverting it because `__bikeMoscow` does not expose camera), then records lat, lon, x, z, heading, speed, seed, specId, route + failing controls, chunkIndex, issues, tileKey, full getStats(), state, blocked/blockedAhead, and a reproduction (`--spec <id>` CLI, URL with lat/lon/h, ordered teleport/go + advance() steps). `failures[]` is empty in the final batch because no invariant failure occurred.

`observations[]` (22) carry the same identifying fields (seed, spec, chunk, controls, route, lat/lon, tileKey, stats, stuckWindow, reproduction); they are not failures. Example: rc-0161, seed 81715392, bolshoi, chunk 2, lat 55.759944 lon 37.618075, speed 0.099 m/s, tile 0_-1, stuck window 1.96→6.13 s (4.17 s, 0.079 m) — blocked ahead.
`--spec rc-0161 --out /tmp/replay.json` reproduces it in isolation.

**Screenshot/cameraPos evidence**: the final loop took no screenshots (lead instruction; no failures). Four screenshots remain from the pre-final exploratory passes and their states match four final observations exactly (spec, chunk, lat, lon): 
`fail-rc-0161-c2-stuck-3s.png` (cameraPos 48.779, 150.423, −460.767), `fail-rc-0241-c1-stuck-3s.png` (−697.18, 130.218, 1327.547), `fail-rc-0321-c4-stuck-3s.png` (−1459.841, 144.818, 710.245), `fail-rc-0401-c2-stuck-3s.png` (−1592.709, 159.647, −950.584). Those four observations carry `screenshot`, `cameraPos`, `cameraPosSource` and are flagged `evidenceFrom`. Camera pos comes from the WebGL viewMatrix inverse (addInitScript hook); source is recorded per entry.

## Interruption / resume record
- Session 1 (`--budget-ms=285000`, started 12:40:13Z): stopped at the lead's benchmark quiet-window request via SIGINT after 34/52 attempted = 33 executed (17 passed, 16 blocked-stop, 0 fail) + 1 error row (`rc-0637`; Playwright's SIGINT handler closed the page during teleport). Partial JSON saved; 33 rows kept.
- Fixed: launch uses `handleSIGINT:false, handleSIGTERM:false, handleSIGHUP:false`.
- Session 2 (`--resume=/tmp/robot_paused_34.json --budget-ms=180000`, resumed 12:49:46Z): replayed `rc-0637` plus the remaining 18 → 19 specs, 62.9 s; final counts 52 executed = 30 passed + 22 blocked-stop, 0 failed. Status `completed`, verdict `pass`. `durationMs` 635.8 s includes the ~6.5 min pause; `sessionDurationMs` 62.9 s.
- Resume metadata (`resume.previous`, `retriedSpecIds: [rc-0637]`, `remainingPlanned: 19`, build) is in the JSON. A stale error entry for rc-0637 was removed; the retried run ended blocked-stop (chunk 4, 0.441 m).

## Build identity
Captured from the page after boot: script `/assets/index-BvF87TzA.js` (sha256 25871e6bfec2fe198b9ca5338e1a759f011bb2c7878556b3886bf57ee7d5dd4e, 815,633 B) + stylesheet `/assets/index-DV7YSGnn.css`. Asset mtime 15:38:31 and `src/data/landmarks.ts` mtime 15:26:17 both predate session 1 (15:40:13), so both sessions ran the same final build/source (session 1 JSON predates build-field capture). `environment.build` and `resume.build` carry the fingerprint.

## Caveats
- `advance(seconds, controls)` is the deterministic 60 Hz physics step (per brief), not real-time frame pacing; SwiftShader rendering fps is not measured here.
- `distanceM` is endpoint-sampled; `maxSpeedMs` is the maximum chunk-end speed (not the in-chunk peak).
- 52/1,040 specs executed (budget/time-boxed); only the planned stratified batch was attempted.
- 25/52 actual starts differ from the requested offset (safeTeleportTarget relocation, ≤122.63 m) — recorded in each run's `startDeltaM`/`actualStart`.
- The 22 blocked-stops match the raw "stuck >3 s <0.2 m" predicate but all had an obstacle 1.2 m ahead; they are reported as blocked-stop observations rather than defects. If counted as failures: 22.
- No `__bikeMoscow` API exposes camera position; viewMatrix-hook values exist only where noted.

## Evidence / commands run
```
node --check tools/qa/robot-cyclist.mjs                                  # OK
node tools/qa/robot-cyclist.mjs --budget-ms=285000                       # session 1 -> interrupted (SIGINT) 34/52 attempted
node tools/qa/robot-cyclist.mjs --resume=/tmp/robot_paused_34.json --budget-ms=180000  # -> DONE status=completed
# final log: generated=1040 planned=52 executed=52 passed=30 failed=0 duration=635.8s; EXIT=0
curl -s -o /dev/null -w '%{http_code}' 'http://127.0.0.1:4173/?quality=low'   # 200 after run
```
