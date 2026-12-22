# 005 — Quality Control and Acceptance — final report

**FINAL VERDICT (2026-12-22 16:35 MSK, after lead follow-up): PASS — the definition of done is now met on final build index-CGB0d1Ed.js (deploy c007275), with the residual caveats below. Supersedes the 15:53 PARTIAL verdict; sections after the next divider are the 15:53 snapshot evidence.**

## Final re-check 16:34–16:36 MSK — build index-CGB0d1Ed.js

- **Build:** local `dist/` and live https://britsyn.github.io/ serve the same `assets/index-CGB0d1Ed.js` (821,724 B, sha256 `8c56617a…3aa8ee6`) + `index-D6ZIhDrB.css` 19,477 B; dist/index.html sha256 `9e3c1cf4…c888cb85`; deploy commit c007275. `npx tsx --test tests/*.test.ts` → **32 pass, 0 fail** (adds routing.test.ts + streaming.test.ts); `npx tsc --noEmit` exit 0.
- **005 quick smoke on final build (16:34, 16.0 s):** `?quality=low` → cover 3.7 s → click start → ride 9.6 s at «Красная площадь»; Esc menu contains «Построить маршрут»; route dialog «Маршрут по Москве»; search «ВДНХ» → 8 rows; selecting it shows **route chip «Маршрут 11 км до ВДНХ · старт в 110 м»**; modal closed. **0 console errors, 0 page errors, 0 failed requests, 0 HTTP≥400**. Raw: `.cache/005-final-recheck.json`.
- **Lead-supplied QA JSONs I spot-read (not re-executed):** geography **14/14 PASS** (search.json fixed at source, 5000/5000 in tiles); coverage **4/4 PASS** (declared snapped bbox boundary, 1,472.2 km², all 922 MKAD-named road records / 3,353 vertices inside, margin ≥1,046 m; docs/COVERAGE.md); determinism PASS at CGB0d1Ed (Red Square hash 13df5cfd across fresh loads: 9 tiles, 257 meshes, 2,634,623 vertices; Gorky de93244b: 12 tiles, 299 meshes, 2,682,962 vertices, 0 errors); streaming soak PASS (13/13 starts, max 15 tiles, pending/queued 0, 0 errors, idle heap 53.4 MB); hardware GPU benchmark on CGB0d1Ed (Apple M2 ANGLE Metal): idle 59.98 / 60.03 / 60.05 FPS, after 20 s movement 56.22 / 55.75 / 52.98 FPS with a 200–417 ms hitch.
- **Gate change vs 15:53:** gate 2 (geography/coverage) → PASS; gate 3 (route planner) → PASS; gate 5 (streaming/determinism/tests) → PASS; gate 6 → PASS with the movement-hitch caveat. Gate 1 and 4 remain PASS. All six DoD gates now PASS.
- **Residual caveats (not gate failures):** movement FPS drops to 53–56 with a 200–417 ms hitch on Apple M2 (only hardware; phones only emulated); boundary is declared bbox, not a cadastral MKAD polygon; no turn-by-turn navigation; full-flow acceptance at 15:53 was on BvF87TzA — the final CGB0d1Ed build received only the 16 s independent smoke plus tsc/tests/hash checks; other new QA JSONs are lead-supplied and spot-read.

---


**Build verified:** local `dist/` and live <https://britsyn.github.io/> both serve `assets/index-BvF87TzA.js` (815,633 B, sha256 `25871e6bfec2fe198b9ca5338e1a759f011bb2c7878556b3886bf57ee7d5dd4e`) + `assets/index-DV7YSGnn.css` (18,549 B). `dist/index.html` 814 B sha256 `02e6fee8…`. Deployed dist commit 570e3dd (lead-reported).

This report supersedes the paused mid-check report of 15:09. No source or config files were edited by agent 005; the two docs and the screenshots below are the deliverables.

## Commands run / evidence (15:48–15:53 MSK)

| Check | Result |
|---|---|
| `curl https://britsyn.github.io/` + `/assets/index-BvF87TzA.js` + `/world/manifest.json` | 200; JS 815,633 B with sha256 equal to `dist/`; manifest 170,196 B; same hash as local; `http://127.0.0.1:4173/` 200 same build |
| `npx tsc --noEmit` | exit 0 |
| `npx tsx --test tests/*.test.ts` | **28 pass, 0 fail** (collision 8, collision-seam 2, coords 9, player 9) |
| Playwright 1280×800, `?quality=low`, SwiftShader, local final | **0 console errors, 0 page errors, 0 failed requests, 0 responses ≥400** (39.4 s run; cover at 3.3 s) |
| Same flow against `https://britsyn.github.io/?quality=low` | identical pass, **0 errors**, cover at 7.2 s, total 43.3 s |
| Mobile 390×844 (hasTouch, isMobile, DPR 2) local, `?quality=low` | **0 errors**, cover 6.4 s, total 24.0 s; touch + recover pass |
| Pointer-lock / search filter re-check | lock engaged on canvas click; Esc from lock → menu; «Калужское» → 1 valid row (out-of-extent item filtered) |
| Map redraw after waiting for a frame | canvas 916×464; modal opacity 1; screenshot 005-resume-map2-local.png |

## Definition of done — final gate

| # | Gate | Verdict | Key evidence |
|---|---|---|---|
| 1 | Public URL, production build, no console errors on load | **PASS** | live + local same hash 200; tsc 0; 28/28 tests; 0 console/page/request errors over full local+live flow |
| 2 | Real OSM geometry inside delivered coverage; provenance + licence registry | **PARTIAL** | 1,404 tiles, 198,951 buildings, 479,461 roads, 2,548 water; validation ok 0 errors; provenance docs + visible OSM/SRTM credit. Geography QA 12/14: 2/5,000 search items outside extent (UI filters them: src/main.ts:290); coverage is bbox, not MKAD polygon (K-001) |
| 3 | Recognisable landmarks, real streets, river, connected bicycle navigation | **PARTIAL** | cover screenshot reads Kremlin/Spasskaya/St Basil's/GUM/Red Square; 7 landmarks in 9 loaded centre tiles; 30 curated entries in tiles; roads/water counts. No route planner/routing exists in src — navigation = free ride + minimap/map + search/teleport |
| 4 | Flyover → place → landing → ride, look, views, minimap, search, URL sharing | **PASS** | full flow passed local+live: 13 places, Арбат→9 rows, Enter no reload, landing seen, HUD, minimap 196×196, map 916×464, Esc/M toggles, F first↔third, throttle/brake/steer, share URL has lat/lon/h/view, pointer lock on canvas click (angle not measured) |
| 5 | Collision, streaming, determinism, automated robot tests | **PARTIAL** | 28/28 tests including seam regressions; robot QA verdict pass 52 specs (30 passed, 22 blocked-stop), 0 failures, 1,309.83 m. Streaming fixes in code (AbortController/disposed, instanced dispose) but no streaming test file; no dedicated determinism test |
| 6 | Measured benchmarks with hardware/browser/limitations stated | **PASS** | `data/benchmarks/first-run.json` + rewritten BENCHMARKS.md, measured 15:45 on BvF87TzA; SwiftShader only; FCP 2,072 ms; first playable 3,592 ms; gzip initial 1,083,762 B; mean FPS 1.91 (not a GPU result; 60 FPS not claimed); heap 36.2 MiB; 188 draw calls / 867,501 tris |

### Supporting gates
- Registry/tasks: `npm run verify` 15:33 → “registry 100 · tasks 100 · 1404 tiles · validation ok · typecheck · tests · build assets” — **PASS**.
- QA JSON (spot-read, not re-run by me): device 108/108 pass, visual 9/9 assertions pass, robot-cyclist pass, geography 12/14 pass.
- **README.md exists** (15:25, 5.2 KB) but still says “26 unit tests” — minor stale count.
- **docs/FINAL_EVALUATION.md is missing** (15:53). **docs/DEPLOYMENT.md is stale** — still cites a96e866 / index-Crko0xdP.js, not 570e3dd / BvF87TzA. `KNOWN_ISSUES.md` unchanged since 14:31 (4 old entries).

## Detailed observations from the final flow (local / live where apart)
- Cover: `.cover` appeared in 3.3 s local / 7.2 s live; credit text “3D-Москва по открытым данным · © OpenStreetMap contributors · SRTM/NASA”; 5 quick places; stats loaded=9, buildings=4,219, trees=1,270, landmarks=7, rendererCalls=165, rendererTriangles=663,948 (live cover).
- Places: dialog aria-label «Выбор места», 13 cards, focus inside `#place-search` on open, `#ui-shell.inert=true`. Search «Арбат» → 9 result rows. 25 Tab and 20 Shift+Tab stays inside the dialog; no focus escapes.
- **Enter** in search: modal null, phase landing/wait, URL unchanged, `enterNavDelta=0`; landing phase observed; ride reached 26.8 s (local) / 21.6 s (live) after CTA. Ride state: place «Арбат», lat 55.74941038, lon 37.59386456, loadedTiles 12; HUD true; minimap canvas 196×196.
- **Esc**: first press → modal=menu, focus `.modal-close`, shell inert true; 20 Tabs stay in dialog; second Esc → modal=null, focus BODY, inert false. **M**: map modal, canvas exists; second M → null; M then Esc → null. F: first→third→first.
- Physics via `advance`: 2 s throttle → 5.756 m moved, 17.659 km/h; 1 s throttle+steer → heading 60→342.27; 1 s brake → 0 km/h. `shareUrl()` = `…?quality=low&lat=55.74949&lon=37.59396&h=332.7&view=first`. `isBlockedAt` false at rest.
- `go('gorky')` → phase ride, place «Парк Горького», 55.7292 / 37.6008, loadedTiles 14. Live identical.
- Mobile: `.is-touch` true; `.touch-pad`, `.touch-brake`, `.touch-recover` all present; hint (98–112 y) no longer overlaps `.hud-place` (57–91 y): overlap=false; innerWidth=scrollWidth=390. Clicking `.touch-recover` → toast «Вернулись на свободное место». M map → Esc → menu → Esc → null: all close, 0 errors.
- Pointer lock: before click lock=null; after click on canvas `document.pointerLockElement.id === 'view'`; held through mouse moves; Esc released lock and set modal=menu.
- Search filter: query «Калужское» returned 1 result — the valid «Калужское шоссе (дублёр)»; the out-of-extent «Калужское шоссе» was excluded. Code: `src/main.ts` line 290 filters `world.manifestTiles.has(tx+'_'+tz)`.

## QA artifacts (read from disk, not re-executed by me)
- `data/qa/robot-cyclist.json` (15:51): status completed, verdict pass; 1,040 generated, 52 executed (30 passed, 22 blocked-stop — predicted collision contact); 0 failed, 0 errored; 190 chunks; 491.18 sim s; 1,309.83 m; all 13 places; 0 page errors; build BvF87TzA.
- `data/qa/device.json` (15:40): 108/108 checks pass (desktop 47, mobile 61) — after the earlier 2-failure run was fixed by waiting for the minimap animation frame.
- `data/qa/visual.json` (15:41): 9/9 assertions pass; baseline screenshots `research/qa/visual/01…08`.
- `data/qa/geography.json` (15:28): 12/14 pass. FAIL search_items_inside_coverage (4,998/5,000 inside; failures named in ACCEPTANCE) and the same root cause re-counted in georeferenced_landmark_corpus_500plus. Warning: 50/5,000 outside raw bbox but 48 inside snapped extent.
- `data/benchmarks/first-run.json` (15:45, BvF87TzA): Apple M2 8 CPU/8 GB, macOS 26.5.2, Chrome 158.0.8127.37 headless SwiftShader, 1280×800, quality=low, n=1. Cold: FCP 2,072 ms, cover interactive 2,087 ms, first playable 3,592 ms; FPS 1.91 mean/20 frames/10.485 s; heap after flow 36.2 MiB; 3 teleports 2.33–2.51 s; gzip initial 1,083,762 B. Targets met: FCP, first playable, download. Not claimed: 60/30 FPS, default quality.

## What still has to be closed for a clean PASS
1. Write `docs/FINAL_EVALUATION.md` (missing); update `docs/DEPLOYMENT.md` to 570e3dd / index-BvF87TzA.js; correct README test count from 26 to 28; add new findings to `KNOWN_ISSUES.md`.
2. Resolve or accept the 2/5,000 search-index coverage failures and confirm the released boundary definition (bbox vs MKAD audit, K-001).
3. Add automated streaming + determinism tests (fixes are in code; no test exists); clarify whether a route planner is in scope for “connected bicycle navigation”.

## Files written by agent 005
- `docs/ACCEPTANCE.md` — final PASS/PARTIAL/FAIL gate table.
- `docs/agent-reports/005-acceptance.md` — this report.
- Screenshots: `005-resume-cover-final-local.png`, `005-resume-ride-final-local.png`, `005-resume-map-final-local.png`, `005-resume-cover-final-live.png`, `005-resume-ride-final-live.png`, `005-resume-map-final-live.png`, `005-resume-mobile-cover.png`, `005-resume-mobile-ride.png`, `005-resume-map2-local.png` (map drawn after rAF). Earlier paused-pass screenshots remain.
- Raw runs (not deliverables): `.cache/005-resume-final-local.json`, `.cache/005-resume-final-live.json`, `.cache/005-resume-mobile.json`, `.cache/005-look-final.json`, `.cache/005-map-retry.json`; scripts `.cache/005-resume-*.mjs`, `.cache/005-map-retry.mjs`, `.cache/005-look-final.mjs`.

No source edits, no commits, no deployment actions by agent 005.