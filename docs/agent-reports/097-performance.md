# 097 — Performance Benchmarking — final report

Status: delivered 2026-12-22 (final quiet-window run 15:45:03–15:45:38 MSK).

## Files
- tools/qa/benchmark.mjs — rerunnable harness (node tools/qa/benchmark.mjs, optional --url/--out).
- data/benchmarks/first-run.json — final raw measurements (schemaVersion 1).
- BENCHMARKS.md — appended `Measured 2026-12-22` section; top status line updated.
- docs/agent-reports/097-performance.md — this report.

## Commands run
- `node --check tools/qa/benchmark.mjs` — pass.
- `node tools/qa/benchmark.mjs` — final run, exit 0, 34.6 s wall, build hash unchanged before/after.
- `node -e "JSON.parse(require('fs').readFileSync('data/benchmarks/first-run.json','utf8'))"` — pass.

## What the harness measures
- Headless Chrome 158.0.8127.37 via playwright-core, SwiftShader args + --enable-precise-memory-info; fresh context, 1280x800, DPR 1, URL ?quality=low, no network throttling; localhost preview :4173 (not killed).
- In-page addInitScript MutationObserver timestamps: .cover present, first rAF after cover, .hud present, first click; performance navigation/paint entries.
- Network: PerformanceResourceTiming (transferSize) snapshots at cover and after flow; CDP Network totals as cross-check; gzip -9 recompression of the exact responses for compressed initial download and JS/CSS sizes.
- WebGL UNMASKED_RENDERER/VENDOR via WEBGL_debug_renderer_info.
- 10 s rAF frame-count sample (started 1 s after HUD) for mean/median/p5 FPS; draw calls + renderer triangles from getStats after the sample; loaded tiles/counters from getStats.
- Heap: performance.memory before/after CDP HeapProfiler.collectGarbage; CDP Runtime.getHeapUsage.
- 3 teleport sample via __bikeMoscow.teleport (Москва-Сити, ВДНХ, Парк Горького) — wall call→ride, landed distance, loadedTiles.
- Separate cold auto-start context (main context closed first) clicks go-start at first rAF after cover for first-playable timing.

## Final measured evidence
- Machine: Apple M2 (Mac14,15), 8 logical CPUs, 8 GB RAM, macOS 26.5.2 (25F84), arm64; Chrome 158.0.8127.37 headless; SwiftShader ANGLE Vulkan 1.3.0, SwiftShader Device (LLVM 10.0.0).
- Build: index-BvF87TzA.js 815,633 B sha256 25871e6b…d5dd4e; index-DV7YSGnn.css 18,549 B sha256 8389b1a5…463083; index.html 814 B; HEAD 11fc79a dirty. Load average 6.0/16.1/19.2 at start.
- Cold boot (ms perf.now from nav): responseStart 2, DCL 1539.5, load 1876.4, first paint 1520, FCP 2072, cover interactive 2087.2, first frame after cover 3167 (rAF ts 2086.7; callback after 1,080 ms render).
- First playable 3591.7 ms (auto-start cold context; click at 1911.9, HUD 3591.7, includes landing); main-context click 5845.5 → HUD 9422.9 (automation gap included).
- Network to cover 16 requests / 1,103,481 B (decoded 3,854,241 B); full flow 50 requests / 6,830,101 B (adds overview.png 4,376,406 B); CDP 54 requests / 6,889,960 B, 0 failed; gzip -9 cover total 1,083,762 B (raw 3,843,232 B).
- JS 221,699 B gzip (815,633 raw); CSS 4,663 B gzip (18,549 raw); JS+CSS gzip 226,362 B.
- After FPS: 188 draw calls, 867,501 renderer triangles, 9 loaded tiles, 4,219 buildings, 1,270 trees, 7 landmarks, 42 cars, 120 pedestrians, world triangles 369,197, pixelRatio 0.8.
- FPS 10 s sample: 20 frames / 10.4848 s = 1.9075 mean; median 1.818; p5 1.765; worst frame 600 ms; endedBy window.
- Heap after flow: performance.memory usedJSHeapSize 37,953,152 B (36.2 MiB) post-GC; 116,997,061 B pre-GC; CDP Runtime.getHeapUsage usedSize 18,476,088 B.
- Teleports: Москва-Сити 2332 ms (2.5 m), ВДНХ 2435 ms (12.5 m), Парк Горького 2509 ms (0 m); 9 tiles after each; 0 pageErrors; buildChangedDuringRun false.

## Targets (this software run only)
- MET: FCP <3 s (2072 ms); first playable <10 s (3591.7 ms, unthrottled localhost); compressed initial download <15 MB (1,083,762 B gzip -9).
- NOT CLAIMED: desktop 60 FPS (SwiftShader only, 1.91 fps measured); mobile 30 FPS (not measured). Not a real-GPU FPS result.

## Caveats / discarded attempts
- n=1 quiet-window run; localhost, no network/CPU throttle; quality=low only (3x3 tiles, no shadows, 42 cars); default quality not measured.
- Renderer pixelRatio auto-reduced from 1 to 0.8 during ride (window.devicePixelRatio stays 1).
- No screenshots (screenshots time out under SwiftShader). 30 s protocol was replaced by the task's 10 s sample.
- Runs before the final one were discarded: 12:28Z initial clean baseline (superseded); 12:39Z build changed mid-run (invalid); 12:44Z auto-start context competed with the still-open main context (49.7 s outlier — fixed by closing context first); earlier load average reached 21-31.
- Preview at 4173 was never restarted or killed. No source files edited (only owned files).
