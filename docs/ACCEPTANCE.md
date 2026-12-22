# ACCEPTANCE — release gate

**Verdict at 2026-12-22 15:09 MSK: NOT PASSED — PARTIAL and paused mid-check.**
Agent 005 independently re-checked the build from files and one live Playwright pass. The lead paused
development during the in-browser check, after the place-search step and before the ride phase was reached.
Everything below is what I actually observed (times MSK, 22 Dec 2026); unverified items are not inherited
from other agents' claims.

| # | Definition-of-done gate | Verdict | Evidence |
|---|---|---|---|
| 1 | Working public URL | **FAIL** | [docs/DEPLOYMENT.md](DEPLOYMENT.md) says “Status: no live URL yet … investigation only”. No deployment workflow found. |
| 2 | Production build | **PARTIAL** | `npx tsc --noEmit` exit 0. `dist/` rebuilt 15:06: `assets/index-D6MV317D.js` 811,756 B, `index-xSAyob0E.css` 18,066 B; preview `http://127.0.0.1:4173/` → 200 (had briefly 404 during the rebuild). I did not re-run `npm run build` myself. |
| 3 | No console errors on load | **PARTIAL** | Desktop Playwright 1280×800, `?quality=low`, SwiftShader: from load through cover and places modal/search → **0 console errors, 0 page errors, 0 request failures, 0 HTTP ≥400**. Ride phase was not reached, so not a full-journey check. Cover appeared 30.2 s after DOMContentLoaded under software GL + high system load (load avg ~33) — not a performance verdict. |
| 4 | Real OSM geometry inside delivered coverage | **PARTIAL** | `manifest.json` coverage = lat 55.566–55.916, lon 37.322–37.881 (extract **bbox**, snapped to 1024 m tiles; K-001 boundary audit open). 1,404 tiles; 198,951 buildings; 479,461 road records; 2,548 water; 86,566 green; 276,843 trees. `validation.json` ok, 0 errors / 0 warnings. Heights: 3,085 measured vs 195,866 inferred (101,183 from levels, 94,683 fallback). I did not re-sample geometry against the PBF. |
| 5 | Provenance and licence registry | **PASS** | `DATA_SOURCES.md`, `ASSET_LICENSES.md`, `public/world/attribution.txt`; manifest attribution/licence fields; **cover credit visible in DOM**: “3D-Москва по открытым данным · © OpenStreetMap contributors · SRTM/NASA”; About text and map credit in `src/ui/ui.ts`. |
| 6 | Recognisable central landmarks | **PARTIAL** | `src/world/landmarks.ts` exists (111 KB); cover stats report `landmarks: 7` in the 9 loaded centre tiles. I did not complete visual or coordinate verification. Models are procedural approximations (KNOWN_ISSUES K-002). |
| 7 | Real streets, river, connected bicycle navigation | **PARTIAL** | Road/water record counts above; player/collision/coords unit tests 26/26 pass. I did not reach the ride phase or verify in-browser connectivity. |
| 8 | Flyover → place → landing → ride, look, views, minimap, search, URL sharing | **PARTIAL** | Observed: cover; places dialog with **13 place cards**; search “Арбат” → **9 result rows**. Not reached by me: landing, riding, F/M/Esc, minimap, share URL. Debug API (advance/teleport/setView/openMap/shareUrl) present in `src/main.ts`. |
| 9 | Collision, streaming, determinism, automated robot tests | **PARTIAL** | `tsx --test` player+collision+coords: **26 pass, 0 fail**. At snapshot `tests/` held only those 3 files (no `tests/acceptance.mjs`); `tools/qa/` held only `_smoke*.mjs` — no robot-cyclist/geography/visual/benchmark/device scripts yet. Streaming QA not run. |
| 10 | Measured benchmarks with hardware/browser/limitations | **FAIL** | `BENCHMARKS.md`: “Status: to be measured”; no `data/benchmarks/` at check. My SwiftShader observation (165 calls, 667,164 renderer triangles, pixelRatio 0.8, 9 tiles, ≈0.05 fps at load avg 33) is not a valid GPU benchmark. |

## Supporting gate

| Item | Verdict | Evidence |
|---|---|---|
| 100-role registry + task ledger | **UNVERIFIED** | `agents/registry.json`, `TASKS.json`, `TASKS.md` exist; I did not validate uniqueness/dependency ids. |
| OS/README documentation | **FAIL** | `README.md` missing (agent 099 deliverable). |
| Known gaps ledger | **PARTIAL** | `KNOWN_ISSUES.md` has 4 entries (3 open, 1 accepted), but `docs/FINAL_EVALUATION.md` absent at snapshot. |
| QA artefacts | **FAIL (at snapshot)** | Only QA smoke helpers existed; no robot, geo-accuracy, visual-regression, benchmark or device scripts found. Several QA agents were still running. |

## What still has to happen before this gate can pass
- Publish a URL and record its 200 + commit/build hash (gate 1).
- Complete the in-browser journey: landing → ride → brakes/steer → F/M/Esc → map → share URL → collision/recover; record console/network results for the whole run.
- Have the QA agents land their robot, geography, visual, device and benchmark artefacts; record measured hardware/browser/conditions.
- Add `README.md` and `docs/FINAL_EVALUATION.md`; validate registry/task ledger.
- Re-run this acceptance pass after the pause and replace this table with the final verdict.

Artifacts: [005-acceptance.md](agent-reports/005-acceptance.md), [005-cover.png](agent-reports/005-cover.png), [005-places-search.png](agent-reports/005-places-search.png); partial JSON at `.cache/005-acceptance-check.json`.