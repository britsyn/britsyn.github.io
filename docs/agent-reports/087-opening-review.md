# 087 — Opening Aerial Cinematic — PARTIAL (paused by lead)

**Status:** STOPPED on lead instruction (user pause). No source edits made. 1440×900 screenshot capture did not complete — see Blocker.

## What was done before the pause
- Read `docs/AGENT_BRIEF.md`, `src/gameplay/flyover.ts` (23 lines), cover wiring in `src/main.ts` (lines 54–55, 193–196, 263–288), `src/world/streaming.ts`, `src/config.ts`.
- Passed analytic camera/landmark projection: imported the real `latLonToWorld`, `TerrainSampler` and `terrain.json` under tsx and projected the named landmarks through the CoverFlyover camera at t=0,5,15,30,60,120 s.
- Note: `src/ui/cover.ts` named in the assignment does not exist; cover UI lives in `src/ui/ui.ts` + `src/style.css`, 3D orbit only in `src/gameplay/flyover.ts`.

## Blocker — screenshot not captured
Playwright run at **1440×900**, `http://127.0.0.1:4173/?quality=low`, SwiftShader flags: `.cover` appeared and `window.__bikeMoscow.ready` resolved, but the first `page.screenshot()` timed out at 30 s (after 'fonts loaded'). The run aborted; `docs/agent-reports/087-shots/` exists but is EMPTY (no PNG, no run.json). So the required 1440×900 cover capture and the first-frame load-timing numbers were NOT obtained. Retry suggestion after resume: CDP `Page.captureScreenshot` or `animations: 'disabled'` / longer screenshot timeout, possibly two rAF waits are expensive at 1440×900 in SwiftShader.
Reference only (not mine, 1024×640, prior): `research/cover-low3.png` shows the cover has visible Kremlin walls, St Basil domes at centre and GUM/Red Square at right under the title overlay.

## Source review (static)
- Centre: lat 55.75215, lon 37.6210 → world (231.52, 405.86), tile `0_0`, terrain height 150.25 m. Camera at t=0 sits ~(403, 779) at y≈395, looking bearing ≈338° (NNW-ish) toward centre+(8, 26, −24).
- `cover` phase calls `flyover.update(animDt, camera, terrain)` every frame; `animDt = min(2, rawDt)` (main.ts:192–194). `world.updateFocus(center)` every 500 ms (main.ts:196). LOW_QUALITY sets viewRadius=1 → only a 3×3 tile ring is requested; STREAM_KEEP_RADIUS=3 (config.ts).
- `init()` awaits `world.ensureLoadedAround(center,1)` BEFORE `ui.showCover()` (main.ts:272, 284), so cover is only shown after the core 3×3 is hydrated — source supports "not blank at cover". Actual ms-to-first-frame was not measured.
- Orbit: angle = 1.14 + sin(0.025t)·0.16 + 0.004t; radius 410 ± 46; height 245 ± 18; fov 49; lookAt fixed offset. Angular speed 0.23–0.46°/s — very slow drift. Elapsed is never reset and keeps growing while cover phase lasts (fine for one visit).
- Tile coverage vs camera: orbit keeps the camera within ~456 m of centre, inside the loaded 3×3 (x −1024..2048, z −1024..2048). But the 49° fov, 245 m height and 27° downward pitch put the top screen edge only ~2.5° below horizon (~5.6 km look distance), while all-loaded geometry ends ~1.5 km away — likely hazy/empty far band to verify in the screenshot (3×3 was enough for the 1024×640 sample at left).
- Streamed tiles only requested within viewRadius (updateFocus loops ±1); keep-ring only prunes. No request pattern changes during orbit because centre is fixed → count should stay at 9 loaded tiles for quality=low. Confirm live on resume via getStats().loaded.

## Analytic landmark projection (NDC x, y; in-frame if both in [−1,1]; point 20 m above ground)
| t (s) | angle° | radius | height | bearing° | Kremlin | St Basil | Red Square | GUM |
|---|---|---|---|---|---|---|---|---|
| 0 | 65.3 | 410 | 245 | 338 | −0.59, −0.04 | 0.37, −0.13 | 0.08, 0.23 | 0.23, 0.33 |
| 15 | 72.1 | 432 | 256 | 344 | −0.58, −0.08 | 0.35, −0.09 | 0.04, 0.22 | 0.17, 0.33 |
| 30 | 78.4 | 448 | 263 | 350 | −0.56, −0.12 | 0.33, −0.06 | 0.01, 0.22 | 0.12, 0.32 |
| 60 | 88.2 | 452 | 253 | 359 | −0.57, −0.19 | 0.32, −0.02 | −0.04, 0.21 | 0.04, 0.31 |
| 120 | 94.1 | 376 | 231 | 5 | −0.68, −0.30 | 0.36, 0.01 | −0.08, 0.24 | −0.01, 0.37 |

All named landmarks remain in frame through 120 s of orbit; Kremlin drops toward the lower-left and St Basil rises toward centre while GUM leaves the right edge after ~60 s. St Basil's margin at t=0 is thinnest vertically (y=−0.13 at 20 m; dome height helps) — acceptable, but lowering lookAt y (26) slightly or widening fov would add safety.

## Concrete improvements (proposed, NOT applied)
1. Keep the framing but add ~4–6° more upward tilt (lookAt y 26 → ~34) or fov 49 → 51 so St Basil's silhouette does not hug the lower-centre edge at t=0 and throughout the drift.
2. Reduce/limit the fixed `world.updateFocus` cadence during cover — centre is constant, so after the initial ensureLoadedAround the 500 ms call is redundant (minor CPU). More importantly, with viewRadius=1 the far top of the frame likely falls outside 3×3 coverage: request the next ring for the cover phase (viewRadius 2 in cover) OR cap the camera pitch / add horizon haze so the tile boundary never reads as void when the 1440×900 screenshot is taken.
3. Motion is safe but very slow: 0.23–0.46°/s over 120 s only drifts ~27°. Optionally make the pan responsive to reduced-motion (`prefers-reduced-motion`) and pause `elapsed` when the document is hidden; right now a long backgrounded tab returns with a 2 s-clamped jump (main.ts:192) that is a visible teleport.
4. `flyover.update` sets fov only when `|fov−49| > 0.01` (good); but there is no reset of the cover camera fov when landing begins — checked: beginAt sets its own fov 51 then RideCamera; fine.

## Evidence
- `NPM_CONFIG_CACHE=$PWD/.npm-cache npx tsx /tmp/cover-proj.ts` → table above (ran successfully).
- `node /tmp/087-capture.mjs` (1440×900, ?quality=low) → FAILED: `page.screenshot: Timeout 30000ms exceeded`, no PNG written.
- Preview server curl: HTTP 200 (832 B index); dist build timestamp 15:06 newer than flyover source 14:51.

## Remaining on resume
- Retry the 1440×900 capture and store PNGs in `docs/agent-reports/087-shots/`; record time-to-cover, loaded tile count at 0/6/15/30/60 s, renderer calls/triangles, screenshot diff for motion, and verify far-band/tile-edge visibility and that loaded stays 9.