# ACCEPTANCE — release gate

**Verdict, 2026-12-22 15:53 MSK (resumed after lead fixes; lead reconciliation 15:57): PARTIAL — no release-blocking defect was found on the tested paths, but the definition of done is not fully closed. This is not a clean PASS.**

Final build: local `dist/` and live <https://britsyn.github.io/> both serve **`index-BvF87TzA.js`** (815,633 B, sha256 `25871e6b…d5dd4e`) + `index-DV7YSGnn.css` (18,549 B). Deployed commit 570e3dd (per lead). All evidence below was collected 15:48–15:53 MSK by agent 005 on that build; 'QA JSON' facts are labelled as such and were not re-tested independently.

## Definition of done (GOAL.md) — final evidence

| # | Gate | Verdict | Evidence (2026-12-22, MSK) |
|---|---|---|---|
| 1 | Working public URL, production build, no console errors on load | **PASS** | live `/` → 200 (814 B), live JS 200 = sha256 of `dist/assets/index-BvF87TzA.js`, live `world/manifest.json` 200 (170,196 B); `127.0.0.1:4173` → 200 same build. `npx tsc --noEmit` exit 0; `npm test` **30/30 pass** (after adding tests/streaming.test.ts at 15:54; acceptance snapshot originally saw 28/28). Full Playwright flow at 1280×800 `?quality=low`: **0 console errors, 0 page errors, 0 failed requests, 0 responses ≥400** (local 33 s, live 43 s). Lead reconciliation: DEPLOYMENT.md now cites the final 570e3dd / index-BvF87TzA build. |
| 2 | Real OSM geometry inside delivered coverage; provenance + licence registry | **PARTIAL** | `manifest.json`: 1,404 tiles; 198,951 buildings; 479,461 road records; 2,548 water; 86,566 green; 276,843 trees; `validation.json` ok (0 errors / 0 warnings); measured heights 3,085 vs 195,866 inferred. Provenance/licence docs exist and OSM/SRTM credit is visible on cover, menu and map. **Geography check: 12/14 pass (QA JSON)** — 2/5,000 search items lie outside the world extent (Калужское шоссе 55.560766,37.443143; Осташковское шоссе 55.921571,37.663881); UI now filters by manifest tile existence (`src/main.ts:290`) and my «Калужское» UI search returned 1 valid row. Coverage is the OSM extract **bbox** (lat 55.566–55.916, lon 37.322–37.881), not an audited MKAD polygon (K-001). I did not re-sample the PBF. |
| 3 | Recognisable central landmarks, real streets, river, connected bicycle navigation | **PARTIAL** | Final cover screenshot shows recognisable Kremlin wall/Spasskaya tower, Saint Basil's, GUM and Red Square; stats report 7 landmarks in the 9 centre tiles; geography checks place the 30 curated entries in non-empty tiles and 16 distance pairs pass. Roads/water counts above. **No route planner or waypoint routing exists in `src/` (grep)** — 'navigation' is free riding + minimap + city map + search/teleport, not guided routing. |
| 4 | Flyover → place choice → landing → ride, look, views, minimap, search, URL sharing | **PASS** | Same flow passed local and live. Cover → places (13 cards); «Арбат» → 9 rows; **Enter → 0 navigations**, landing seen, ride at 55.74941, 37.59386 named Арбат (26.8 s local / 21.6 s live after CTA). HUD present; minimap 196×196; big map 916×464 drawn (final retest) and Esc/M close it. **Focus trap:** 25 Tab + 20 Shift-Tab stayed inside dialog, `#ui-shell` inert, focus returned to BODY after close. **Esc** opens menu → second Esc closes (menu focus trap true); **M** opens/closes map; F first→third→first. `advance(2,{throttle:1})` moved 5.756 m to 17.66 km/h; steer changed heading 60→342.3°; brake → 0 km/h; share URL had lat/lon/h/view; `go('gorky')` landed 55.7292,37.6008 (14 tiles). Pointer lock engaged after canvas click (`document.pointerLockElement === view`); Esc from lock opened menu. Look angle itself not instrumented. |
| 5 | Collision, streaming, deterministic reconstruction, automated robot tests | **PARTIAL** | **30/30** unit tests pass (coords 9, collision 8, collision-seam 2, player 9, streaming 2 incl. abort/dispose pending settle and keepRadius). Robot QA JSON: verdict pass — 52 specs executed (30 passed, 22 blocked-stop at predicted collision contact), 0 failures, 190 chunks, 491 s sim, 1,309.83 m, all 13 places, 0 page errors. Browser-level streaming soak and a dedicated determinism test remain absent. |
| 6 | Measured benchmarks with hardware, browser and limitations stated | **PASS** | `data/benchmarks/first-run.json` measured 15:45 on BvF87TzA; `BENCHMARKS.md` rewritten 15:46. Apple M2, 8 CPU / 8 GB, macOS 26.5.2, Chrome 158.0.8127.37 headless **SwiftShader**, 1280×800, DPR 1, `quality=low`, localhost, n=1. FCP 2,072 ms; first playable 3,592 ms; gzip initial download 1,083,762 B; 188 draw calls / 867,501 tris; heap 36.2 MiB; mean FPS **1.91** (20 frames/10.485 s) — software GL, 60 FPS/30 FPS explicitly not claimed; default quality not measured. |

## Supporting gates

| Item | Verdict | Evidence |
|---|---|---|
| 100-role registry + task ledger | **PASS** | `npm run verify` (15:33): “registry 100 · tasks 100 · 1404 tiles · validation ok · typecheck · tests · build assets”. |
| QA suites (QA JSON, not re-run by me) | **PASS** | `device.json` 108/108 checks (desktop 47, mobile 61); `visual.json` 9/9 assertions; `robot-cyclist.json` pass; `geography.json` 12/14 (see gate 2). |
| README.md | **PASS (lead reconciled)** | Exists and is honest; test count updated to 30 after streaming tests. |
| docs/DEPLOYMENT.md | **PASS (lead reconciled)** | Lead update now cites deployed commit 570e3dd / `index-BvF87TzA.js` and verified live URL. |
| docs/FINAL_EVALUATION.md | **PASS (delivered 15:55)** | Agent 100 independent evaluation: NOT COMPLETE / PARTIAL, 6/10; 3 PASS, 3 PARTIAL gates. |
| KNOWN_ISSUES.md | **PASS (lead reconciled 15:54)** | 14-item ledger updated with closed fixes, QA findings, evidence links. |

## What still has to be closed for a clean PASS (after lead reconciliation)
1. ~~Write FINAL_EVALUATION / update DEPLOYMENT / README~~ — done; no source/build hash change (still BvF87TzA).
2. Fix the data-level geography check (2/5000 raw search items outside extent) or record the UI-level filter as accepted mitigation; decide whether bbox coverage is the released boundary (K-001).
3. Determinism test and browser-level streaming/memory soak remain missing; state whether a route planner is in scope for “connected bicycle navigation” (currently no routing — K-007).
4. ~~Add new findings to KNOWN_ISSUES~~ — done at 15:54; keep the reviewed build hash immutable for the record.

## Fixes verified in this resumed pass
Escape/menu double-toggle, **Enter in search reload** (0 navigations), dialog **focus trap + inert background + focus restore**, **M** map toggle/close, and the **mobile 390×844 touch recover** button were all re-tested and pass. Mobile: 0 console errors, no horizontal overflow (390=390), touch hint no longer overlaps the HUD place chip (overlap=false), `.touch-recover` click → toast “Вернулись на свободное место”; M/Esc menus work.

Artifacts: [005-acceptance.md](agent-reports/005-acceptance.md) · screenshots `agent-reports/005-resume-*-final-{local,live}.png`, `005-resume-map2-local.png`, `005-resume-mobile-{cover,ride}.png` · raw runs `.cache/005-resume-final-{local,live}.json`, `.cache/005-resume-mobile.json`, `.cache/005-look-final.json`, `.cache/005-map-retry.json`.