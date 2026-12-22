# 096 — Visual Regression Testing — COMPLETE

Agent: qa-visual (096). Completed 2026-12-22 after the lead-ordered pause/resume.

## Deliverables
- `tools/qa/visual-check.mjs` — reusable playwright-core capture + baseline compare (417 lines).
- `research/qa/visual/01-desktop-cover.png` … `08-mobile-ride.png` — 8 baseline PNGs.
- `data/qa/visual.json` — baseline manifest: conditions, 8 shot records (viewport, state, stats, meanLuminance, sha256, path), 9 assertions, manualReview.
- this report. No source files were edited; scratch files removed.

## Commands and conditions
- Capture: `node tools/qa/visual-check.mjs` → exit 0, 8 shots, 9/9 assertions, pageErrors 0.
- Compare: `node tools/qa/visual-check.mjs --check` → exit 0 (run twice): recaptures to `research/qa/visual/current/`, reports deltas, does not overwrite baselines.
- Flags: `--check`, `--only=desktop|mobile`, `--help`; env `BIKE_VISUAL_URL`, `BIKE_CHROME`.
- Conditions recorded in the JSON: headless Chrome 158.0.8127.37 (system Chrome), playwright-core 1.66.1, `?quality=low`,
  SwiftShader args from the brief, desktop 1440x900, mobile 390x844 with hasTouch+isMobile, deviceScaleFactor 1,
  reducedMotion=reduce, screenshot animations=disabled, screenshot timeout 120000 ms.
- Waits: settle 2.5 s after `.cover`; 1.5 s after phase=ride; 1.2 s after F / advance / M; 500 ms after search results.
  `settle` = timeout + two requestAnimationFrame ticks + 150 ms.
- Desktop flow: goto /?quality=low → .cover → click [data-action=go-start] → wait phase=ride + .hud → key F →
  `__bikeMoscow.advance(8,{throttle:1})` → key M (#bigmap-canvas) → Escape → Escape (menu) →
  click menu [data-action=open-places] → #place-search = "Арбат" → wait .result-row (9 results).
- Mobile flow: fresh hasTouch/isMobile context at 390x844 → cover → tap [data-action=go-start] → wait phase=ride.
- Per shot the script records: viewport, context, state (getState), stats (getStats), layout, meanLuminance,
  luminanceStdDev, blankSuspect, path, sha256, bytes, screenshotMs, capturedAt, url, extra.
  meanLuminance = Rec.709 luma 0.2126R + 0.7152G + 0.0722B on 8-bit sRGB pixels (0..255), decoded in-script with zlib.
  blankSuspect = luminanceStdDev < 4 or mean < 2 or mean > 253.

## Baseline table (data/qa/visual.json, captured 2026-12-22T12:31:38Z)

| # | shot id | viewport | meanLum | stdDev | sha256 /12 | state |
|---|---|---|---|---|---|---|
| 01 | desktop-cover | 1440x900 | 87.71 | 43.24 | c039f59ba49e | phase cover, viewMode first |
| 02 | desktop-ride-first | 1440x900 | 132.90 | 57.98 | 1ca5474190e5 | phase ride, first, heading 140, Красная площадь |
| 03 | desktop-ride-third | 1440x900 | 126.18 | 56.28 | 55e7cdd5aa8c | viewMode third |
| 04 | desktop-moved | 1440x900 | 123.68 | 57.51 | cd31b934729e | third, 45.53 m moved, 25.3 km/h |
| 05 | desktop-map | 1440x900 | 98.25 | 81.30 | 98434d16d089 | modal map |
| 06 | desktop-places-arbat | 1440x900 | 137.74 | 94.48 | 94d11fc77ce0 | modal places, query Арбат, 9 results |
| 07 | mobile-cover | 390x844 | 92.15 | 49.38 | 3ae0a3ef16f8 | phase cover, pointerCoarse true |
| 08 | mobile-ride | 390x844 | 141.89 | 54.17 | 4abca47d5ed5 | phase ride, first |

Full 64-char sha256 values, bytes and full state objects are in `data/qa/visual.json`. `assertions` is 9/9 pass.
Sampled stats: cover rendererCalls 165, triangles 667,164, pixelRatio 0.8, loadedTiles 9; mobile cover calls 135.

## --check validation (baseline vs re-capture)
- Both check runs: 8/8 meanLuminance within tolerance ±8; worst delta +0.35 (run 1) / -0.43 (run 2); exit 0.
- All 8 sha256 hashes changed on every re-capture, with unchanged composition — so `--check` treats hash
  equality as informational and fails only on |ΔmeanLuminance| > 8 or blankSuspect. Do not diff hashes blindly.
- Run 1 logged one `console.error: Failed to load resource` 404 (URL not captured then). After adding response-URL
  logging, run 2 had pageErrors 0; a cover-load probe also saw no HTTP error. Transient/unreproduced, not visible
  in any screenshot; recorded here for honesty.
- Screenshot durations varied 0.9–80 s under SwiftShader load; the earlier 30 s timeout failed during exploration,
  so the 120000 ms timeout is kept.

## Manual screenshot inspection (`read_image`, plus 2x/3x crops)
All 8 frames are populated: no blank frames, no UI-chrome overlap found. Findings saved in
`data/qa/visual.json.manualReview.notes`.
- 01 desktop-cover: aerial Kremlin/Red Square readable; h1, both CTAs, quick-place chips intact; text-over-scene is intentional.
- 02 desktop-ride-first: first-person Red Square (St Basil's, Kremlin tower); HUD/minimap/hints intact. Left third is a
  near beige facade from the start position — not a blank frame.
- 03 desktop-ride-third: rider model visible from behind; HUD intact.
- 04 desktop-moved: scene shifted after 45.53 m; speedo 25 km/h; HUD intact.
- 05 desktop-map: city overview, legend and close button fine. Minor polish only: landmark captions are drawn directly
  over the OSM basemap labels around the centre without a backing plate (busy but legible); landmark-vs-landmark
  collision filter holds.
- 06 desktop-places-arbat: search field reads Арбат; 9 result rows fit the modal; no overlap.
- 07 mobile-cover: 390x844 h1 and both CTAs fit; the third quick-place chip is clipped at the right edge by the
  intentional horizontal scroll strip (CSS overflow-x:auto; nowrap) — not a defect.
- 08 mobile-ride: touch pad, brake/recover, minimap, speedo, top icon row and place pill are visible, not overlapping;
  touch hint is faint but spaced.

## Caveats
- Headless SwiftShader only (sample fps 0.10–1.09) — not a GPU performance measurement.
- Mean luminance is a coarse smoke-level regression signal; subtle layout/asset regressions need eyeballing.
- Captured against the 15:22 local dist build. Re-run the default command after a build change to refresh the baseline
  (pixel hashes will likely differ). `research/qa/visual/current/` from --check was removed after validation;
  `--check` recreates it.
