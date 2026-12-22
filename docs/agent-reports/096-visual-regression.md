# 096 — Visual Regression Testing — PAUSED

Date: 2026-12-22. Lead instructed a PAUSE during exploration.

## Current state
- `tools/qa/visual-check.mjs` — NOT written yet.
- `data/qa/visual.json` — NOT written yet.
- Baselines in `research/qa/visual/` — NOT written yet.
- Scratch only: `research/qa/_explore.mjs`, `research/qa/_explore-cover.png` (exploratory captures; not baselines).

## What was exercised
- Preview server http://127.0.0.1:4173 returned 200; loaded `/?quality=low` at 1440x900 via playwright-core + system Chrome with SwiftShader args.
- Cover appeared after ~14.6 s; waited 4 s; `getState()` phase=cover, loadedTiles=9, 165 render calls / 667,164 renderer triangles, fps ~0.13 (SwiftShader). Cover screenshot saved (not yet visually inspected).
- Clicked `[data-action=go-start]`; phase became `ride` after ~37.5 s; state: lat 55.75373, lon 37.62076, heading 180, view first, place 'Красная площадь', speed 0.
- The following `page.screenshot()` timed out after 30 s (fonts loaded, then timeout) — likely because SwiftShader frame cost blocks the screenshot path. Screenshot timeout needs raising/configuring (e.g. page.screenshot({timeout: 120000}) or temporarily idling the render loop) before continuing.

## Remaining work (not started)
- Write reusable `tools/qa/visual-check.mjs` (desktop 1440x900 cover, first-person ride, F third-person, after advance(8,{throttle:1}), M big map, places modal + search «Арбат»; mobile 390x844 hasTouch+isMobile cover and ride).
- Record viewport, getState, mean luminance (own PNG decode via zlib), path, sha256 in data/qa/visual.json; store PNGs in research/qa/visual/.
- Re-run, read_image inspect every screenshot for blank frames/overlaps, write final report.

## Blockers
- Lead-ordered pause; and the 30 s screenshot timeout noted above (needs solving on resume).
