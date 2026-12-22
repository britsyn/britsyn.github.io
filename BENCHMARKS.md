# BENCHMARKS

**Status:** measured 2026-12-22 — headless Chrome with SwiftShader software WebGL (lab run) **and** a separate hardware-GPU run (Apple M2 via ANGLE Metal). See both sections; no claim for an actual phone. The hardware-GPU run measured route build `index-B7Td6Qks.js`; the final build `index-BNva3umS.js` only fixes GUM/Bolshoi headings and was not re-benchmarked.

## Required protocol
Record machine, CPU/GPU, browser version, viewport, DPR, network throttling, quality preset, commit, route and timestamp. Measure: first contentful paint, cover interactive, first playable, tile fetch bytes, mean/p5 FPS over 30 s, JS heap before/after, draw calls, triangles.

Results will be appended by `tools/qa/benchmark.mjs`; raw JSON goes to `data/benchmarks/`. Targets: FCP < 3 s, first playable < 10 s broadband, desktop target 60 FPS, mobile target 30 FPS, compressed initial download < 15 MB.


## Measured 2026-12-22

Final quiet-window run: `node tools/qa/benchmark.mjs` → [data/benchmarks/first-run.json](data/benchmarks/first-run.json) (measured 15:45 MSK). Build before/after unchanged: `index-BvF87TzA.js` (815,633 B, sha256 `25871e6b…d5dd4e`) + `index-DV7YSGnn.css` (18,549 B, sha256 `8389b1a5…463083`); HEAD `11fc79a`, dirty tree. Host: Apple M2 (Mac14,15), 8 logical CPUs, 8 GB RAM, macOS 26.5.2 (25F84), arm64. Browser: Chrome 158.0.8127.37, **headless, SwiftShader software WebGL** — ANGLE Vulkan 1.3.0 / SwiftShader Device (LLVM 10.0.0), vendor Google Inc. Conditions: one cold browser context, `?quality=low` (3×3 tiles, shadows off, 42 cars), 1280×800, **DPR 1** (app auto-reduced renderer pixelRatio from 1 to 0.8), no network throttling, localhost preview at 127.0.0.1:4173. Load average at start 6.0 (1 min).

- **Cold boot** (page performance.now, ms from navigation start): responseStart 2, DOMContentLoaded 1539.5, load 1876.4; first paint 1520; **FCP 2072**; **cover interactive 2087.2**; **first frame after cover 3167** (rAF timestamp 2086.7; its callback completed after the 1,080 ms render). Cover: 165 draw calls, 663,948 triangles, 9 loaded tiles.
- **First playable**: **3591.7 ms** in a second cold auto-start context — probe clicks `[data-action=go-start]` in the first rAF after cover, includes landing. (Main context: click 5845.5 → HUD 9422.9; that gap includes automation latency.)
- **Network**: **16 requests / 1,103,481 B** through cover (decoded 3,854,241 B); **50 requests / 6,830,101 B** after the full flow (includes `/world/overview.png` 4,376,406 B). CDP observed 54 requests / 6,889,960 B, 0 failed. **gzip -9 of the 16 cover responses = 1,083,762 B** (raw 3,843,232 B). JS **221,699 B gzip** (815,633 B raw); CSS **4,663 B gzip** (18,549 B raw); both 226,362 B gzip. Preview itself serves no Content-Encoding.
- **After the 10 s sample / 20 frames** in ride: **188 draw calls, 867,501 renderer triangles, 9 loaded tiles** (4,219 buildings, 1,270 trees, 7 landmarks, 42 cars, 120 pedestrians; world triangles 369,197); renderer pixelRatio 0.8.
- **FPS (10 s rAF sample, quality=low, 1280×800)**: 20 frames / 10.485 s = **1.91 fps mean**, median 1.82, p5 1.76, worst frame 600 ms. **Software SwiftShader only — NOT a real-GPU FPS result; the 60 FPS desktop target is not claimed.**
- **JS heap after flow (3 teleports done)**: `performance.memory.usedJSHeapSize` **37,953,152 B = 36.2 MiB after GC** (116,997,061 B before GC); CDP `Runtime.getHeapUsage` usedSize 18,476,088 B.
- **Teleport sample** (call → ride, includes landing): Москва-Сити **2,332 ms** (2.5 m from target), ВДНХ **2,435 ms** (12.5 m), Парк Горького **2,509 ms** (0 m); 9 tiles after each; 0 page errors.
- **Targets met on this run**: FCP < 3 s (2072 ms); first playable < 10 s (3592 ms, unthrottled localhost); compressed initial download < 15 MB (1,083,762 B gzip -9). **Not claimed**: desktop 60 FPS (SwiftShader only), mobile 30 FPS (not measured).

Caveats: n=1; localhost, no network or CPU throttling; default quality (5×5 tiles, shadows) not measured; no screenshots (they time out under SwiftShader). Discarded attempts: 12:39Z build changed mid-run; 12:44Z auto-start context competed with the still-open first context (49.7 s outlier); earlier runs were under load average 21–31. The 30 s FPS in the template was replaced by this task's 10 s sample.

## Hardware-GPU run — 2026-12-22 ~16:10 MSK (final route-planner build)

Method: `node tools/qa/gpu-benchmark.mjs` → [data/benchmarks/gpu-run.json](data/benchmarks/gpu-run.json). This run deliberately did **not** pass SwiftShader flags. Chrome 158.0.8127.37, headless, args `--enable-webgl --ignore-gpu-blocklist --enable-precise-memory-info`; WebGL renderer: `ANGLE (Apple, ANGLE Metal Renderer: Apple M2, Unspecified Version)`. Host: Apple M2 (Mac14,15), 8 logical CPUs, 8 GB, macOS 26.5.2. Build `index-B7Td6Qks.js` (820,695 B; sha256 `ae4d4702…74cce4`) — the route-planner build. Three scenarios, 3×10 s rAF windows after a 1.2 s settle; localhost, no network throttling, n=1 per scenario.

| Scenario | Quality / viewport | Cover → ride | Draw calls / renderer tris | 3×10 s FPS | p5 FPS | p95 frame | Worst frame |
|---|---|---:|---:|---:|---:|---:|---:|
| desktop-default | 5×5 tiles + shadows, 1280×800, DPR 1 | 3788 → 7863 ms | 490 / 1,698,716 | **60.02** (min 59.99) | 59.52–59.88 | 16.7–16.8 ms | 33.3 ms (first sample) |
| desktop-low | `?quality=low` 3×3, 1280×800, DPR 1 | 3226 → 7389 ms | 188 / 867,501 | **60.07** (min 60.03) | 59.52–59.88 | 16.7–16.8 ms | 16.8 ms |
| mobile-emulated | 390×844, DPR 2, hasTouch/isMobile → coarse + LOW | 2129 → 7445 ms | 130 / 630,181 | **60.03** (min 60.02) | 59.52–59.88 | 16.7–16.8 ms | 16.8 ms |

- **After 20 s deterministic `advance(20,{throttle:1})`:** the following 5 s window was **56.17 / 54.28 / 55.95 FPS** (p5 ≈ 59.5–59.9), with one 200–300 ms hitch in each. Thus this Apple M2 meets the 60 FPS target while idle/short ride in all three presets, but a single visible tile-streaming hitch remains during movement; “stable 60 FPS across all movement” is **not fully established**. The earlier pre-route build had a similar 183–200 ms hitch.
- **Targets on this hardware:** desktop 60 FPS — met on this Apple M2 run at idle (3×10 s), with the movement hitch caveat; mobile 30 FPS — 60 FPS on the **emulated** coarse preset, not a real phone; first playable < 10 s localhost — 7.4–7.9 s; initial compressed download < 15 MB — 1.08 MB gzip (from the earlier SwiftShader network run). 60 FPS is not claimed for mid-range hardware or real phones.
- **Caveats:** n=1 per scenario; headless Chrome with hardware GPU; no network/CPU throttling; 10 s windows (not the 30 s protocol); no screenshot evidence. Cover wall time is from navigation start, not FCP. Full JSON incl. all samples and page-error arrays: [data/benchmarks/gpu-run.json](data/benchmarks/gpu-run.json).
