# BENCHMARKS

**Status:** to be measured. No performance target has been claimed as met.

## Required protocol
Record machine, CPU/GPU, browser version, viewport, DPR, network throttling, quality preset, commit, route and timestamp. Measure: first contentful paint, cover interactive, first playable, tile fetch bytes, mean/p5 FPS over 30 s, JS heap before/after, draw calls, triangles.

Results will be appended by `tools/qa/benchmark.mjs`; raw JSON goes to `data/benchmarks/`. Targets: FCP < 3 s, first playable < 10 s broadband, desktop target 60 FPS, mobile target 30 FPS, compressed initial download < 15 MB.

