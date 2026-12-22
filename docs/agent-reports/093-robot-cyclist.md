# 093 — Autonomous Robot Cyclist — PAUSED (partial)

Status: PAUSED by lead on 2026-12-22. No deliverable files were written yet: `tools/qa/robot-cyclist.mjs`, `data/qa/robot-cyclist.json`, and `research/qa/robot/` screenshots do NOT exist (the directory was not created). Only exploratory probes in `/tmp/robot_probe.mjs` and `/tmp/robot_probe2.mjs` were run (outside the repo).

## What was verified (probe evidence only, not the robot run)
- Preview http://127.0.0.1:4173/?quality=low returns 200; it was not killed or restarted.
- Headless Chrome (playwright-core, SwiftShader args from brief) boots in ~7 s; `window.__bikeMoscow.ready` resolves at cover phase.
- `go('red-square')` -> ride in ~4 s; `teleport(55.75121,37.62895,260)` -> ride in ~5.6 s.
- `advance(5,{throttle:1,steer:0})` is ~0.05 s of wall time (deterministic sim, fast).
- Screenshot 960x600 ~4.1 s; 800x500 screenshot measured ~11 s in one probe (very variable).
- Manifest has `extent` {minX:-19456,minZ:-18432,maxX:17408,maxZ:21504} for the outside-bounds check; tile key = floor(x/1024)+'_'+floor(z/1024); RIDER.radius=0.48, sprintSpeed 11.2, maxAllowed=12.544 m/s, lowest speed -2.2.
- Camera pos is not exposed by __bikeMoscow. A working probe hooks WebGL `getUniformLocation`/`uniformMatrix4fv` via addInitScript, captures the last `viewMatrix` uniform and inverts it to derive the true camera world position (verified: [216.50,154.49,230.45] at Red Square, 1.68 m eye height is consistent). This is the intended source for the failure log 'cameraPos'.
- `getState()` fields: phase, view, x,z,lat,lon,yaw,heading,speed,speedKmh,place,modal,viewMode,fps,audioMuted,loadedTiles. `getStats()` has loaded,pending,queued,buildings,trees,triangles,landmarks,fps,rendererCalls,rendererTriangles,pixelRatio,phase,view,modal,cars,pedestrians.
- START_PLACES parsed from src/data/landmarks.ts: 13 places.

## Plan that was in progress (not yet implemented)
- Seeded mulberry32 PRNG, master seed 930093, generate 1040 specs = 13 places x 80, with offset/heading jitter and 3-5 control chunks (duration, throttle, steer, sprint, brake).
- Deterministic stratified representative batch (interleaved across places; first round via `go(placeId)`, later via `teleport`), budget-checked to ~300 s wall time, dynamically stopping when budget is spent.
- Per-chunk checks: finite x/z/lat/lon/yaw/speed; speed bounds -2.3..12.6 m/s; !isBlockedAt(lat,lon,0.48); inside manifest extent; sliding-window stuck check (>3 s, <0.2 m displacement while throttling without brake); route path distance accumulation.
- Failure record: seed, specId, place, lat/lon, route, controls, chunk index, screenshot path under research/qa/robot/, cameraPos from viewMatrix, tileKey, stats, reproduction (CLI replay + step list).
- SIGINT/SIGTERM graceful handler: finish current chunk, write partial data/qa/robot-cyclist.json, close browser, leave preview alive.

## Blockers / remaining
- Everything in the plan above is still to implement and run. Timing budget is uncertain: teleports ~5.6 s each and screenshots variable (4-11 s), so the batch size must be chosen against a 300 s budget.
- Work stopped on the lead's PAUSE instruction; await explicit resume.
