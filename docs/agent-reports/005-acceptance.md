# 005 — Quality Control and Acceptance — paused report

**State: PAUSED 2026-12-22 15:09 MSK on lead instruction. This is not a release sign-off.**
I got through file/data review, typecheck, unit tests, and a Playwright pass up to the place-search
step at the moment the lead paused development. The ride phase was not reached. Nothing below
is copied from another agent's assertions except where a document is explicitly cited.

## Evidence collected (22 Dec 2026, ~15:05–15:08 MSK)

### Commands actually run
- `NPM_CONFIG_CACHE=$PWD/.npm-cache npx tsc --noEmit` → exit 0.
- `npx tsx --test tests/player.test.ts tests/collision.test.ts tests/coords.test.ts` → **26 tests, 26 pass, 0 fail** (~0.35 s).
- `curl http://127.0.0.1:4173/` → 200 after the 15:05–15:06 rebuild (it 404'd for a moment while `dist/` was replaced).
- Playwright script `.cache/005-acceptance-check.mjs` (Chrome headless, SwiftShader flags, 1280×800, URL `?quality=low`); partial JSON `.cache/005-acceptance-check.json`.
- Read `GOAL.md`, `docs/ACCEPTANCE.md`, `KNOWN_ISSUES.md`, `BENCHMARKS.md`, `DATA_SOURCES.md`, `ASSET_LICENSES.md`, `docs/DEPLOYMENT.md`, `public/world/manifest.json`, `data/processed/stats.json`, `public/world/attribution.txt`, `src/main.ts`, `src/ui/ui.ts`.

### Playwright pass — what succeeded before the pause
- Cover reached after 30,235 ms from DOMContentLoaded; title “BIKE MOSCOW — Москва с высоты седла”.
- Cover DOM credit: “3D-Москва по открытым данным · © OpenStreetMap contributors · SRTM/NASA”; 5 quick places + 2 CTAs.
- Cover stats: loaded 9 tiles, 4,219 buildings, 1,270 trees, 376,529 triangles, **7 landmarks**, cars 42, pedestrians 120, **rendererCalls 165**, rendererTriangles 667,164, pixelRatio 0.8, fps ≈0.05.
  - fps here is SwiftShader software GL with system load average ~33 (15 concurrent agents); this is NOT a benchmark and must not be quoted as one.
- Places dialog opened: aria-label “Выбор места”, **13 place cards**; search input filled “Арбат” → **9 result rows**, first “место Арбат →”.
- **Zero console errors, zero page errors, zero failed requests, zero responses ≥400** across load → cover → places → search.
- Screenshots: `docs/agent-reports/005-cover.png`, `docs/agent-reports/005-places-search.png`.
- A previous attempt timed out on a screenshot (30 s default) under load; the retry succeeded. The second run was killed by the harness timeout during the go-start/riding steps; the node process was no longer running when I checked after the pause message.

### File/data facts
- `public/world/manifest.json`: v1, generated 2026-12-22T11:59:41Z, 1,404 tiles, coverage lat 55.566–55.916 / lon 37.322–37.881, note says bbox-based, snapped to 1024 m tiles.
- `data/processed/stats.json`: buildings 198,951; roads 479,461; water 2,548; green 86,566; trees 276,843; measuredHeights 3,085; inferredHeights 195,866 (levels 101,183, fallback 94,683); schemaErrors 0; validation ok, errorCount 0, warningCount 0; totalBytes 100,257,357.
- `docs/DEPLOYMENT.md`: **no live URL**; investigation only. `BENCHMARKS.md`: “Status: to be measured.” `data/` has only `processed/` and `raw/` (no benchmarks).
- **`README.md` is missing.** No `docs/FINAL_EVALUATION.md` at snapshot; no `tests/acceptance.mjs`.
- `tools/qa/` at snapshot: only `_smoke.mjs`, `_smoke2.mjs`, `_smoke3.mjs`, `_smoke4.mjs` — no robot-cyclist, geography-check, visual-check, benchmark, device-check (their agents were still running).
- `tests/`: collision, coords, player (3 files).
- `src/world/landmarks.ts` 111,501 B; cover stats shows 7 landmarks loaded in the centre 9 tiles.
- `src/ui/ui.ts`: OSM attribution on cover, menu About section, map; licence/provenance docs exist (`DATA_SOURCES.md`, `ASSET_LICENSES.md`, `public/world/attribution.txt`).

### Verdict table (same as docs/ACCEPTANCE.md)
| Gate | Verdict |
|---|---|
| Working public URL | FAIL (no live URL) |
| Production build | PARTIAL (tsc 0; dist present; I did not rerun the build) |
| No console errors on load | PARTIAL (quoted clean until search; ride not reached) |
| Real OSM geometry in coverage | PARTIAL (counts+validation good; bbox coverage, no independent PBF resample) |
| Provenance / licence registry | PASS |
| Recognisable central landmarks | PARTIAL (7 loaded; no visual/coordinate check) |
| Streets, river, connected bike navigation | PARTIAL (counts + 26 tests; no in-browser ride) |
| Flyover→place→landing→ride, views, minimap, search, sharing | PARTIAL (only cover, places, search observed) |
| Collision, streaming, determinism, robot tests | PARTIAL (26 unit tests pass; no robot/streaming QA) |
| Measured benchmarks | FAIL (BENCHMARKS says to be measured; none on disk) |
| README / FINAL_EVALUATION | FAIL / missing |

## What remains (blocked by the pause)
1. Reach landing + ride and verify throttle/steer/brake via `advance`, F view toggle, M map modal, Esc menu, share URL, minimap, teleport, collision/recover; capture console/network over the whole journey.
2. Run QA artifacts (robot cyclist, geography accuracy, visual regression, benchmark, device) when their agents deliver; check contents, not just existence.
3. Validate 100-role registry + task ledger. Add the missing README and FINAL_EVALUATION. Confirm deployment/live URL (currently FAIL).
4. Rerun this pass after the pause and update the verdict; the current verdict is **NOT PASSED — PARTIAL**.

## Files written by agent 005 in this pause
- `docs/ACCEPTANCE.md` (updated with this evidence table and verdict)
- `docs/agent-reports/005-acceptance.md` (this report)
- `docs/agent-reports/005-cover.png`, `docs/agent-reports/005-places-search.png` (screenshots)
- `.cache/005-acceptance-check.mjs`, `.cache/005-acceptance-check.json` (temp script + partial results; not deliverables)

No source files changed. No git commit. No deployment attempted.