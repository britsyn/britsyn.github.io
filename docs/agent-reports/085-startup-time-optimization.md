# 085 — Startup Time Optimization (Rendering and Performance)

**Agent:** role-085. **Snapshot:** 2026-12-22 ~15:40 MSK. **Mode:** read-only review — no source edits, no browser/Playwright runs, no commits. Files are under active concurrent edit: `src/main.ts` mtime 15:36:26 (306 lines), while the newest build (`dist/index.html` → `index-EJ3D1QmM.js`, 815,138 B) is from 15:33:34. Timings below are the last recorded run, not the current build.

**Verdict: PARTIAL — startup flow exists and was measured once; the acceptance target is not met and the only measurement is stale.**

- `FCP < 3 s`: **NOT MET** — 4,240 ms.
- `first playable < 10 s`: **NOT VALIDLY MEASURED** — JSON reports 23,978.7 ms, but that includes 19,472.4 ms of automation delay before the first click. The current benchmark script adds a supplemental auto-start value; JSON has no `firstPlayableAutoRun`. Click → HUD (landing) alone = 4,506.3 ms.
- `first interactive cover`: `.cover` in DOM at 3,968.6 ms, but first rendered frame at 7,245.7 ms (+3,277.1 ms). The cover is in the DOM for 3.28 s before anything is drawn.
- `compressed initial download < 15 MB`: **PASS on estimate** — 5,460,959 B gzip -9 (from uncompressed localhost responses), 17 requests to cover.
- **GAP / not evidenced:** no numeric threshold for “interactive cover” in `BENCHMARKS.md`; no throttled “test connection”; no default-quality run; no real-GPU run. `BENCHMARKS.md` is still the 9-line template (`BENCHMARKS.md:3,8`, mtime 14:31).

## What is actually implemented

| Area | Evidence |
|---|---|
| Loader → cover flow | `src/main.ts:44` calls `ui.showLoader(...)` before `init()`; loader markup is built in JS (`src/ui/ui.ts:83-91`). `index.html:13-14` has only an empty `<div id="ui">` plus the module script. |
| Boot sequence | `init()` (`src/main.ts:263-298`): WebGLRenderer → `await loadTerrain()` (272) → `world.init()` + `await world.ensureLoadedAround(flyover.centerX, centerZ, 1)` (273-274) → atmosphere → bikeRig → traffic/pedestrians → `ui.showCover()` (286) → `requestAnimationFrame(frame)` (287). Search is fetched after cover (288); an initial URL start is deferred 650 ms (289). |
| Warm-up | **None found**: no `renderer.compile` / `compileAsync` / pre-render at startup. First `renderer.render(scene,camera)` is inside `frame()` (`src/main.ts:225`), after cover is shown. |
| Lazy overview | Post-15:30 edit: `MinimapRenderer` constructor no longer loads `overview.png` (`src/ui/minimap.ts:18-22`); `preloadOverview()` is called only from `completeLanding()` (`src/main.ts:152`), and `drawBig()` calls `ensureOverview()`. The benchmark predates this change (see staleness). |
| Low-quality path | `?quality=low` (auto on coarse pointer): 3×3 tile window, 42 cars, shadows off (`src/main.ts:33,273-280`); default is 5×5 + shadows (`docs/AGENT_BRIEF.md:14,17`). Only low quality was benchmarked. |
| Heavy first-window data | 9 tiles at cover: loaded=9, pending=0; 4,219 buildings, 1,270 trees, 7 landmarks, 376,529 world triangles; 166 renderer calls / 667,676 rendered triangles; 42 cars, 120 pedestrians; pixelRatio auto-dropped 1 → 0.8. |
| Streaming | `WorldStream.init()` fetches the manifest (`src/world/streaming.ts:45-52`); `ensureLoadedAround(...)` `Promise.all`s the 3×3 ring and polls up to 60×40 ms (`streaming.ts:142-150`); `updateFocus` prunes/issues loads (`streaming.ts:123-137`). `ensureLoadedAround(wx,wz,1)` also runs on every `beginAt` before landing (`main.ts:164`). |
| Instrumentation | `tools/qa/benchmark.mjs` (33,438 B, mtime 15:29:57) measures MutationObserver cover/HUD timestamps, first rAF after cover, paint/navigation timing, CDP + resource network, WebGL renderer, heap, 10 s rAF FPS and 3 teleports; writes `data/benchmarks/first-run.json`. No app-level `performance.mark` calls. |

## Measured numbers — only run: `data/benchmarks/first-run.json`, 2026-12-22T12:28:55Z

Build `index-C0N5whCE.js` (814,798 B; gzip9 221,447 B), CSS 18,549 B. 1280×800, DPR 1, `?quality=low`, localhost `127.0.0.1:4173`, no network throttling, Apple M2, Chrome 158 headless, ANGLE/Vulkan **SwiftShader software WebGL**, n=1, build hash unchanged during run.

| Metric | Value |
|---|---:|
| responseStart / DOMContentLoaded / load | 11.2 / 2,527.1 / 3,494.7 ms |
| FCP (`first-contentful-paint`) | 4,240 ms |
| cover DOM visible (`coverInteractiveMs`) | 3,968.6 ms |
| first frame after cover | 7,245.7 ms (+3,277.1 ms) |
| first click / HUD (`hudAtMs`) | 19,472.4 / 23,978.7 ms |
| click → HUD (landing) | 4,506.3 ms |
| 10 s rAF sample | 0.39 fps mean (5 frames over 12.68 s) — **not GPU FPS** |
| requests / bytes to cover | 17 req, 5,479,634 B transfer, 8,229,512 B decoded |
| …of which overview.png | 4,376,406 B = 80% of to-cover transfer |
| to-cover excluding overview | 1,103,228 B transfer, 3,853,406 B decoded |
| gzip -9 estimate, to cover | 5,460,959 B (`< 15 MB` PASS; preview sends no Content-Encoding) |
| through flow | 50 req, 6,829,848 B transfer, 13,032,677 B decoded |
| heap after cover / after GC after flow | 90.9 MB used / 36.5 MB used |
| teleports (Moscow City, VDNKh, Gorky) | 12,645 / 5,082 / 5,884 ms; 9 tiles each |

## Gaps / caveats

1. **Stale evidence.** JSON was measured 15:28:55 on `index-C0N5whCE.js` (built 15:27:46). `minimap` changed 15:30:08 to lazy-load overview; current build is `index-EJ3D1QmM.js` (15:33:34); `src/main.ts` changed again 15:36:26. `tools/qa/benchmark.mjs` was edited 15:29:57 (now includes a separate auto-start run), so the JSON (no `firstPlayableAutoRun`) is from an older script revision. Re-run required.
2. **Main-run first playable is not a valid 10 s target reading.** 23,978.7 ms includes 19,472.4 ms before the automated click. Only click→ride 4,506.3 ms is usable. The current script's auto-start measurement (`benchmark.mjs:549-581`) is absent from the JSON.
3. **No test connection / real GPU / default quality.** localhost, no throttling, SwiftShader, `quality=low`; FPS is not a GPU claim; no mobile FPS.
4. **No explicit “first interactive cover” threshold.** BENCHMARKS.md defines FCP < 3 s and first playable < 10 s; the JSON uses DOM-visible cover time, not first rendered frame.
5. `BENCHMARKS.md` has no results section and has not been updated since 14:31; the JSON is not published/final. No FPS target is marked met.

## Recommendations (priority order)

1. **P0 — close the 3.28 s “cover DOM without a frame” hole and count the rendered frame.** After `ui.showCover()` the first render happens only in the next rAF (`src/main.ts:286-287`); there is no compile/warm-up. Pre-render the cover scene (`renderer.compileAsync(scene, camera)` and/or one `renderer.render` of the flyover camera) while the loader is still on screen, then reveal `.cover` only after the first frame is presented; add `performance.mark` for `cover-dom` and `cover-frame`. Success: `firstFrameAfterCover − coverInteractive ≈ 0`, and report the frame time as “interactive cover”, not DOM time. This is the largest measured startup defect (3,277.1 ms).
2. **P1 — cut blocking work before first paint / first cover.** (a) Put loader markup + critical CSS in static `index.html` (currently empty `#ui`, `index.html:13-14`; loader from JS at `main.ts:44`) so FCP does not wait for the 815 KB bundle: FCP 4,240 ms vs DCL 2,527 ms. (b) Defer non-essential imports/construction (bikeModel, traffic, pedestrians, audio, minimap) via dynamic import after cover; let the loader paint before creating WebGLRenderer. (c) Stop awaiting all 9 tiles before cover (`main.ts:272-274`): `ensureLoadedAround(...,1)` costs 3.0 MB decoded, 4,219 buildings, 376,529 triangles; show cover after terrain + center tile and let `updateFocus` stream the rest. (d) Keep `overview.png` (4.38 MB, 80% of measured to-cover bytes) off the boot path — current source moved preload to post-HUD (`main.ts:152`, `minimap.ts:18-22`); do not regress and confirm on the rerun.
3. **P1 — freeze the build, re-run the benchmark, then publish the real target row.** Rebuild from current source (dist is older than main.ts), hash assets before/after, run `tools/qa/benchmark.mjs`, and update `BENCHMARKS.md` (currently template). Use the new auto-start `firstPlayableAutoRun` (absent in JSON) instead of the 23,978.7 ms automation-polluted value; add a throttled “test connection” run and default quality; report FCP 4,240 ms as the current fail. While there, trim the fixed 2.75 s cover landing (`src/main.ts:159-182`) or start `ensureLoadedAround` concurrently with the landing reveal: click→ride is 4,506.3 ms, with teleport/load samples as high as 12.6 s.

**Evidence commands run (no tests):** read `docs/AGENT_BRIEF.md`, `CHECKPOINT.md`, `src/main.ts`, `src/ui/ui.ts`, `src/world/streaming.ts`, `src/world/terrain.ts`, `index.html`, `BENCHMARKS.md`, `docs/agent-reports/097-performance.md`, `docs/agent-reports/003-integration.md`; parsed `data/benchmarks/first-run.json`; inspected `tools/qa/benchmark.mjs`; `git diff` for recent startup edits. No files changed except this report.
