# 097 — Performance Benchmarking — PAUSED progress

Status: PAUSED on lead instruction (2026-12-22 ~15:08 MSK). No deliverable files were written yet.

## Files
- tools/qa/benchmark.mjs — NOT created yet.
- data/benchmarks/first-run.json — NOT collected yet.
- BENCHMARKS.md — not modified yet (still has the pre-measurement template).
- This report only.

## Work completed (exploratory probe only — NOT final evidence)
- Read docs/AGENT_BRIEF.md, src/main.ts debug API, src/world/streaming.ts getStats, src/ui/ui.ts.
- Confirmed preview http://127.0.0.1:4173 returns 200; it was not touched.
- Host: Apple M2 (8 logical CPU), 8 GB RAM, macOS 26.5.2 (25F84), arm64.
- Headless Chrome 158.0.8127.37 via playwright-core, SwiftShader args from brief.
- WebGL2 UNMASKED_RENDERER: ANGLE (Google, Vulkan 1.3.0 (SwiftShader Device (LLVM 10.0.0) (0x0000C0DE)), SwiftShader driver); UNMASKED_VENDOR: Google Inc. (Google).
- Current build observed: dist/assets/index-D6MV317D.js 811756 B (gzip -9 = 220528 B), index-xSAyob0E.css 18066 B (gzip -9 = 4590 B). Preview serves no Content-Encoding. Another agent rebuilt dist during probing (hash changed 15:04 -> 15:06), so final measurement must hash assets at run time.

### Preliminary probe (`?quality=low`, 1280x800, DPR 1, new context)
- Navigation: responseStart 18.3 ms, DOMContentLoaded 6241.2 ms, loadEventEnd 8600.3 ms.
- Cover visible: 9596.7 ms after navigation start (MutationObserver timestamp).
- Cover state getStats: loaded 9 tiles, rendererCalls 165, rendererTriangles 667164, world triangles 376529, buildings 4219, trees 1270, landmarks 7, cars 42, pedestrians 120, pixelRatio 0.8 (adaptive downscale from 1), fps ~0.11.
- performance.memory usedJSHeapSize ~107 MB at cover (needs post-GC confirmation).
- Probe aborted at page.screenshot (30 s timeout under SwiftShader); no ride/FPS/teleport/heap-after-flow data yet.

## Remaining
1. Write tools/qa/benchmark.mjs (cold boot via init-script MutationObserver + rAF; CDP Network bytes/requests; WebGL renderer info; draw calls/triangles/loaded tiles; 10 s rAF FPS with ?quality=low; heap after flow; 3 teleport sample).
2. Run it and save data/benchmarks/first-run.json.
3. Append concise 'Measured 2026-12-22' section to BENCHMARKS.md, targets only if actually met, SwiftShader caveat clear.

## Blockers / notes
- Awaiting lead instruction to resume.
- Need to re-verify dist asset hash at measurement time (concurrent rebuilds).
- Rerun may be slow: SwiftShader frame times appeared ~seconds; use long timeouts and background job.
