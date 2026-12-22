# 003 — Integration and Dependency Management — audit

**Agent:** 003 Integration and Dependency Management
**When:** 2026-12-22 ~15:06–15:08 MSK (12:06 UTC) · workspace `/Users/artembritsyn/Downloads/bike_msc`
**Scope:** read-only verification (tsc, build, tsx tests, registry, package/deps, preview, main.ts anchors).
**Status:** PAUSED on lead instruction after the evidence below was collected. Only this report was written; no source, package, lockfile, build config or dist file was edited by hand. The audited build was produced at 15:06:08 MSK.

## Verdict

PASS on everything run: typecheck, production build, 26/26 tsx tests, registry uniqueness/counts, preview + initial assets, main.ts imports/anchors and a clean headless-Chrome load with no console/page/request errors.
**Not verified:** a clean install (`npm ci`), `geo:build`, `agents:seed`, full browser QA. See Blockers and caveats.

---

## 1. Typecheck — PASS

```sh
NPM_CONFIG_CACHE=$PWD/.npm-cache npx tsc --noEmit
```

Exit 0, no diagnostics (0.756 s real). `tsc --version` → `Version 7.1.2`. tsconfig: strict, noEmit, include `src`.

## 2. Production build — PASS

```sh
NPM_CONFIG_CACHE=$PWD/.npm-cache npm run build
```

Exit 0, 3.289 s real. Output:

```
> bike-moscow@0.1.0 build
> tsc --noEmit && vite build

vite v8.4.5 building client environment for production...
transforming...
✓ 34 modules transformed.
rendering chunks...
computing gzip size...
dist/index.html                   0.83 kB │ gzip:   0.51 kB
dist/assets/index-xSAyob0E.css   18.06 kB │ gzip:   4.60 kB
dist/assets/index-D6MV317D.js   811.75 kB │ gzip: 224.45 kB

✓ built in 2.30s
```

### Build artifact facts (after this build)

| item | value |
|---|---|
| `dist/index.html` size | **832 bytes** |
| `dist/index.html` SHA-256 | **`d4bd27922ef7fc349a9e530fd6be5642fa39181caf0a5fd9d1fe1a7970c3a360`** |
| `dist/assets/index-D6MV317D.js` | 811,756 bytes |
| `dist/assets/index-xSAyob0E.css` | 18,066 bytes |
| `dist/favicon.svg` | 422 bytes |
| dist files total | 1,413 files (1,409 under `dist/world`, 1,404 tiles) |
| dist size | 127,956 KiB (`du -sk dist`) |

`dist/index.html` references only `/assets/index-D6MV317D.js`, `/assets/index-xSAyob0E.css`, `/favicon.svg`; all returned 200. `diff -rq dist/world public/world` is empty.

## 3. Tests — PASS (26/26)

```sh
NPM_CONFIG_CACHE=$PWD/.npm-cache npx tsx --test tests/collision.test.ts   # exit 0, tests 8, pass 8, fail 0
NPM_CONFIG_CACHE=$PWD/.npm-cache npx tsx --test tests/coords.test.ts      # exit 0, tests 9, pass 9, fail 0
NPM_CONFIG_CACHE=$PWD/.npm-cache npx tsx --test tests/player.test.ts      # exit 0, tests 9, pass 9, fail 0
NPM_CONFIG_CACHE=$PWD/.npm-cache npx tsx --test tests/*.test.ts           # exit 0, tests 26, pass 26, fail 0 (857 ms)
```

Exit codes were re-checked with `set -o pipefail` (not through a pipe's tail). Cancelled/skipped/todo 0.

## 4. Registry validation — PASS (read-only)

Read-only Node validation of `agents/registry.json` and `TASKS.json` (no file written):

```json
{"agents":100,"tasks":100,"teams":10,"teamCounts":{"01":5,"02":12,"03":15,"04":12,"05":12,"06":8,"07":10,"08":12,"09":6,"10":8},"uniqueAgentIds":100,"uniqueTaskIds":100,"statusCounts":{"done":1,"in_progress":25,"planned":74},"badDeps":[],"errors":[],"countFields":[100,100],"depsPresent":0}
```

Unique ids, 10 teams (team_code ↔ team number match), no orphan tasks, no invalid dependency ids, count fields 100.
**Caveat:** every task's `dependencies` array is empty (`depsPresent: 0`), so "valid dependency ids" passes vacuously; `TASKS.json` (mtime 14:31) still shows 1 done / 25 in_progress / 74 planned. This is agent 002's ledger and may be stale, not a schema failure.
`npm run agents:seed` was **not** run: it rewrites registry/TASKS/AGENTS files.

## 5. package.json scripts / dependencies — PASS with caveats

Scripts available: `dev`, `build` (`tsc --noEmit && vite build`), `preview`, `typecheck`, `geo:build`, `agents:seed`. No test script (tests are run with `npx tsx` as the brief says).
`npm ls --depth=0` exit 0: three 0.188.0, @types/three 0.188.0, playwright-core 1.66.1, tsx 4.23.16, typescript 7.1.2, vite 8.4.5. Node v24.8.0, npm 11.6.0; lockfileVersion 3, lockfile root deps equal package.json deps.
Caveats: five dependency specs are `"latest"` (three, @types/three, playwright-core, typescript, vite); the lockfile pins versions, but fresh resolution would drift. `npm ci` / a clean install was not run (would mutate node_modules) so the "clean install" criterion is **unverified**. `geo:build` inputs exist (`data/raw/Moscow.osm.pbf` 85,994,364 B, `data/raw/N55E037.hgt.gz`, `.venv/bin/python`) but the script was not run.

## 6. Preview + initial assets — PASS

Preview at `http://127.0.0.1:4173` (left running, not restarted).

| path | HTTP | bytes |
|---|---:|---:|
| `/` | 200 | 832 (sha256 matches dist; `cmp` = 0) |
| `/assets/index-D6MV317D.js` | 200 | 811,756 |
| `/assets/index-xSAyob0E.css` | 200 | 18,066 |
| `/favicon.svg` | 200 | 422 |
| `/world/manifest.json` | 200 | 170,196 |
| `/world/terrain.json` | 200 | 396,744 |
| `/world/search.json` | 200 | 489,812 |
| `/world/overview.png` | 200 | 4,376,106 |
| `/world/attribution.txt` | 200 | 832 |

Initial 3×3 cover tiles (tx,tz = −1..1) all 200: `-1_-1` 279,357; `-1_0` 287,942; `-1_1` 244,643; `0_-1` 245,602; `0_0` 425,661; `0_1` 254,223; `1_-1` 318,947; `1_0` 226,779; `1_1` 156,436.
`/` response headers: `Content-Type: text/html`, `Content-Length: 832`, HTTP/1.1 200 OK.

### Headless Chrome smoke (`?quality=low`, software WebGL)

Launch args per brief (playwright-core, Chrome, swiftshader). Result: `.cover` rendered; `#view`, `#ui`, `#ui-shell`, `[data-action=go-start]`, `[data-action=open-places]` all present; after clicking go-start state reached `phase:ride` (lat 55.75373, lon 37.62076, heading 180, loadedTiles 9); `#minimap-canvas`, `.hud`, `#pointer-hint` present; `openMap()` → `#bigmap-canvas` present. `getStats()`: loaded 9, buildings 4219, trees 1270, triangles 376529, rendererCalls 142, cars 42, pedestrians 120, pixelRatio 0.8. **pageerror = 0, console error = 0, failed requests = 0.** SwiftShader fps ~0.42 — not a performance claim.

## 7. src/main.ts import / anchor consistency — PASS

- All import lines (src/main.ts:1–24; 23 module imports + style.css) resolve and every named import exists — strict `tsc --noEmit` passes.
- `getElementById` anchors used by main.ts all exist: `view` and `ui` (index.html); `ui-shell` (GameUI constructor, ui.ts:52); `minimap-canvas` (showHud, ui.ts:98); `bigmap-canvas` (openMap, ui.ts:140). Headless smoke confirmed each at the right phase.
- Keyboard `InputAction` literals (`toggleView|toggleMap|recover|menu|bell`) match `handleAction`'s branches; UI `data-action` handlers match the GameUI handlers passed from main.ts. All required handlers supplied (incl. onCycleTime, onUserGesture).
- Debug API exposes all methods promised in docs/AGENT_BRIEF.md (ready, getState, getStats, teleport, go, advance, setView, setTimePreset, isBlockedAt, recover, openMap, shareUrl; constants).
- Minor only: imported `QUALITY` (src/main.ts:3) is unused; tsconfig has `noUnusedLocals:false`, so it is not an error.

## 8. Broken commands / blockers / remaining

1. **`scripts/verify.mjs` does not exist** (no `scripts/` directory), though AGENTS.md assigns it to 003. Not created because this audit was told to write only the report. No `verify` alias exists in package.json; use the commands above instead.
2. **Stale asset in docs/DEPLOYMENT.md**: its runbook curls `https://britsyn.github.io/assets/index-zBn0wTlp.js`; the current hashed asset is `index-D6MV317D.js` (the old path is not in dist). That example command would 404; treat hashed filenames as ephemeral.
3. Missing roster deliverables at audit time (not my ownership, not run): `README.md`, `docs/FINAL_EVALUATION.md`, `tools/qa/{robot-cyclist,geography-check,visual-check,benchmark,device-check}.mjs`, `tests/collision.test.mjs`, `tools/geo/paths.py`, `src/world/landmarks/` etc. (AGENTS.md roster paths). These are unfilled acceptance items, not npm script failures.
4. Not run: `npm ci` (clean install), `npm run geo:build`, `npm run agents:seed`, full QA scripts. No live URL (DEPLOYMENT.md says so).
5. Other agents were editing source during the audit (`src/main.ts` 15:04:41, `src/gameplay/player.ts` 15:05). Re-run typecheck/build/tests once source is frozen.
6. No git commit made; no source/package/lockfile edits.
