# 087 — Opening Aerial Cinematic — Final review (build B7Td6Qks)

**Verdict: PASS** for the cover (no source edits). Final 1440×900 `?quality=low` capture on GPU: city is visible, framing is central Moscow (Kremlin + St Basil + Red Square + GUM), and the city stays loaded through the sampled orbit. Minor suggestions only.

## Final evidence (build B7Td6Qks, 1440×900, `?quality=low`)

![BIKE MOSCOW cover, 1440×900, quality=low, build B7Td6Qks](087-shots/087-cover-1440x900.png)

- **Screenshot:** `docs/agent-reports/087-shots/087-cover-1440x900.png` — 6 s after `.cover` appeared. Also `087-shots/087-cover-orbit-50s.png` (same run, after 50 s of orbit) and raw numbers in `087-shots/run.json`.
- **GPU:** headless Chrome via playwright-core, **no SwiftShader flags** (`headless: true, args: ['--no-sandbox']`); renderer `ANGLE (Apple, ANGLE Metal Renderer: Apple M2, Unspecified Version)`, canvas 1440×900, DPR 1.
- **Timing:** `goto` start → `.cover` visible **2218 ms**; `__bikeMoscow.ready` at ~2223 ms; screenshot at performance.now 9308 ms (≈7.1 s after cover), screenshot call 673 ms with a 120 s timeout (no retry).
- **Load at cover:** 9 tile requests → 9 HTTP 200, loaded 9 / pending 0 / queued 0, buildings 4219, trees 1270, loaded triangles 369197, landmarks 7 (sample taken right after `ready`, before first rAF; calls 0 at that instant).
- **After 6 s of orbit:** phase `cover`, `.cover` visible, h1 `Город под колёсами.`; fps 57, rendererCalls 170, rendererTriangles 694061, pixelRatio 1, cars 42, pedestrians 120. **0 console errors, 0 warnings, 0 page errors, 0 failed requests.**
- **Not blank (PIL):** 1440×900 RGB, 80,073 unique colours; grayscale mean 87.3, stddev 43.9; a 660×200 lower-right city crop (no HUD text) has mean 98.6, sd 34.5.
- **Orbit stability (separate 50 s sample, same GPU setup):** at perf 13.4 / 29.3 / 46.6 / 64.2 s: loaded **9** each time, pending 0, queued 0, buildings **4219**, landmarks **7**, fps 60. rendererCalls 171→178→188→190 and rendererTriangles 695,893→777,487→837,393→839,586 rose as the camera turned (frustum culling), not from reloading.
- **Motion (PIL diff of those 4 frames):** sha256 changed every sample; 15 s pixel diffs mean-abs 12.2–13.1 / ~31% of pixels changed >12/255; t5→t50 mean-abs 16.25 / 39.4%. The orbit visibly moves and the orbit-50 s screenshot still shows Kremlin wall, Spasskaya, St Basil, Red Square and GUM.

## Composition (final screenshot, 1440×900)
- **Spasskaya Tower** (clockface, red star) sits almost exactly centre (~x 770), with the red **Kremlin wall** running from upper-left through centre to bottom-centre.
- **St Basil’s** multicoloured onion domes are clearly readable just right of centre (~x 995, y ~440–560), against the plaza — hero silhouette preserved.
- **Red Square** is the open plaza between the wall and **GUM** (long blue-roof arcade, ~x 690–930 / y 250–390); both read cleanly. The very large dark-roof block on the right is the Gostiny Dvor side; adds context.
- The serif headline **«Город под колёсами.»** ends at x≈750, about 15 px before Spasskaya, so it covers the west wall but not the tower or St Basil. Subtitle/CTA over the lower-left plaza. No overlap loss.
- City fills the frame to the top; only ~55 px of sky. **No tile-edge void or haze band** is visible at 1440×900 — the earlier 3×3-coverage concern did not materialise. Left gradient is dark but acceptable.
- Camera at t=0: centre world (231.52, 405.86) = 55.75215 N 37.6210 E (tile 0_0, terrain 150.25 m); radius 410, height 245, fov 49, **bearing 338°** from the SE looking NNW. This matches central Moscow.

## Motion / orbit (CoverFlyover)
- `angle = 1.14 + 0.16·sin(0.025t) + 0.004t` rad, `radius = 410 ± 46`, `height = 245 ± 18`, fov 49, fixed `lookAt(center+8, cy+26, center−24)` → 0.23–0.46°/s drift (~27° over 120 s).
- `main.ts:216–220` uses `animDt = min(2, rawDt)` for `flyover.update`; `world.updateFocus(center)` every 500 ms; `main.ts:298–299` sets viewRadius 1 in low quality and awaits `ensureLoadedAround(center,1)` before `ui.showCover()` (lines ~310–311) — so cover is only shown with the 3×3 hydrated.
- **Analytic projection** (points 20 m above ground; NDC in [−1,1] = in frame at 1440×900):

| t (s) | angle° | radius | height | bearing° | Kremlin | St Basil | Red Square | GUM |
|---|---|---|---|---|---|---|---|---|
| 0 | 65.3 | 410 | 245 | 338 | −0.59, −0.04 | 0.37, −0.13 | 0.08, 0.23 | 0.23, 0.33 |
| 15 | 72.1 | 432 | 256 | 344 | −0.58, −0.08 | 0.35, −0.09 | 0.04, 0.22 | 0.17, 0.33 |
| 30 | 78.4 | 448 | 263 | 350 | −0.56, −0.12 | 0.33, −0.06 | 0.01, 0.22 | 0.12, 0.32 |
| 60 | 88.2 | 452 | 253 | 359 | −0.57, −0.19 | 0.32, −0.02 | −0.04, 0.21 | 0.04, 0.31 |
| 120 | 94.1 | 376 | 231 | 5 | −0.68, −0.30 | 0.36, 0.01 | −0.08, 0.24 | −0.01, 0.37 |

All four stay in frame through 120 s: Kremlin drifts lower-left, St Basil rises toward centre, GUM leaves the right edge after ~60 s. St Basil’s vertical margin at t=0 is thinnest (y=−0.13 at 20 m, dome height helps) — acceptable, the dome was visible in the screenshot.

## Concrete improvements (proposed, NOT applied)
1. Slight safety margin for St Basil: raise lookAt y 26 → ~32–34 (or fov 49 → 51). Current framing is acceptable; this is optional and would give more clearance at t=0 and through the drift.
2. The headline stops ~15 px from Spasskaya at 1440 — recheck other aspect ratios/mobile; cap the h1 width so a different type wrap cannot cross the tower (CSS is 089’s scope).
3. Pause `elapsed` on `visibilitychange` (hidden) so a tab left open for minutes does not return with a `min(2, rawDt)`-limited jump; optionally honor `prefers-reduced-motion`.
4. The 500 ms `world.updateFocus(center)` during cover is redundant after hydration (center fixed, viewRadius 1); harmless, could stop after first confirm.
5. Do not raise camera height/pitch without re-testing: 3×3 tiles already reach the visible horizon at this framing (no void observed); a higher view would expose the tile edge.
6. Consider a subtle vignette/haze band behind the right skyline? Not needed — background haze already reads well.

## Historical note (superseded)
An earlier SwiftShader 1440×900 attempt (15:07, prior build) failed at the first `page.screenshot` after 30 s (`Timeout 30000ms exceeded`) and produced no PNG. The GPU run above clears that blocker. The previously cited 1024×640 `research/cover-low3.png` is superseded by the final screenshot.

## Commands run (evidence)
- `node /tmp/087-capture-final.mjs` → exit 0: final 1440×900 screenshot + `run.json` (build B7Td6Qks).
- `node /tmp/087-orbit-sample.mjs` → exit 0: 4 orbit samples over 50 s (loaded 9 constant, 0 errors).
- `NPM_CONFIG_CACHE=$PWD/.npm-cache npx tsx /tmp/cover-proj.ts` → landmark projection table above.
- Python 3 + Pillow: screenshot dimensions, luminance stats, pixel-diff motion (above).
- Preview `http://127.0.0.1:4173/` HTTP 200; `dist/assets/index-B7Td6Qks.js` (16:11), i.e. the tested build.

No source files were edited. Files written: this report, `087-shots/087-cover-1440x900.png`, `087-shots/087-cover-orbit-50s.png`, `087-shots/run.json`.
