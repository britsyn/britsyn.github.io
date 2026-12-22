# 081 — Web Workers and Background Processing

**Scope:** tile hydration and background processing in the browser client. Read-only audit; no source edits.
**Verdict: MISSING** — no Web Worker path exists. Tile hydration (JSON parse plus geometry build) runs synchronously on the main thread; the owned deliverable `src/workers/tile.worker.ts` was never created, so the acceptance "Worker path optional and falls back safely" (`AGENTS.md:124`) is unmet, not merely untested.

## What is actually implemented

### Worker / background primitives: none
- `src/workers/` does not exist (`ls src` = audio, data, gameplay, geo, render, ui, world); there is no `src/workers/tile.worker.ts`.
- No `new Worker(...)`, `?worker`, `OffscreenCanvas`, `SharedWorker`, `AudioWorklet`, `navigator.serviceWorker`, `requestIdleCallback` or scheduler in `src/`, `tests/`, `tools/` or `vite.config.ts`. The only match for "worker" in repo source is the roster seed: `tools/agents/seed.mjs:101`.
- `tsconfig.json` `lib` is ES2022 + DOM + DOM.Iterable (no `WebWorker`); `vite.config.ts` has no worker setup; `dist/assets/` contains exactly `index-EJ3D1QmM.js` (815,138 B) and `index-DV7YSGnn.css` (18,549 B) and no worker chunk; `public/` is only favicon.svg + world/ (no service worker).
- `TASKS.md:87` still lists BM-081 as `planned`. No benchmark deliverable exists: `docs/agent-reports/097-performance.md` states `tools/qa/benchmark.mjs` was NOT created, so there is no main-thread blocking measurement either.

### Tile hydration is main-thread only
- Queue/pump: `src/world/streaming.ts:18-35` (`maxActive = 4`, line 30), `pump()` `:72-86`, `fetchTile` `:88-109`.
- `fetchTile`: `fetch(...)` `:90` → `await res.json()` `:92` → synchronous `buildTileGroup(data, terrain, tx, tz)` `:94`; then synchronous `buildStreetFurniture` `:97`, `buildStreetLabels` `:98`, and a `createLandmark` loop `:99-106`. `buildTileGroup` (`src/world/tileGeometry.ts:211`) builds and merges all THREE geometry synchronously, with no awaits/yields inside.
- Concurrency is I/O only: up to 4 network fetches overlap, but parsing and geometry build are serialised on the single main thread. Cancellation is fetch-only (`AbortController` `streaming.ts:78-79,90,128`); a tile that becomes stale after `res.json()` still finishes its build (`docs/agent-reports/076-streaming-audit.md:9`).
- Call sites: `main.ts:273` awaits `ensureLoadedAround(core, 1)` before the cover is shown (`main.ts:285`); `updateFocus` runs in the frame loop at `main.ts:197,200,214,218` (every 350–500 ms); teleport `main.ts:163`; debug `advance` `main.ts:247`. `ensureLoadedAround` polls via `setTimeout(..., 40)` at `streaming.ts:147`.
- `src/ui/minimap.ts:32` ("already-hydrated tiles") is a comment about `world.tiles`; it is not a worker path.

### Data scale driving the work
- `public/world/tiles`: 1,404 JSON files, 94,823,667 B (93 MB) total; mean 67,538 B, median 61,788 B, p90 124,486 B, max 425,661 B (`0_0.json`); manifest declares 1,404 tiles.
- Streaming defaults: `STREAM_RADIUS = 2` (5×5 = 25 tiles), `STREAM_KEEP_RADIUS = 3`; `?quality=low` sets radius 1 (3×3) (`src/config.ts:3-5`, `main.ts:272`).
- `data/processed/stats.json`: 198,951 buildings, 479,461 road records, 2,548 water, 86,566 green, 276,843 trees.
- Node 24.8 + tsx, canvas DOM stubbed (not a browser run; GPU upload excluded). Seven largest tiles (`0_0`, `-1_-2`, `0_-9`, `-2_-8`, `-6_-4`, `0_-2`, `1_-1`; 425,661–318,947 B on disk): JSON.parse 6.8–12.3 ms/tile; synchronous buildTileGroup 86.1–270.6 ms/tile (56,905 triangles max). JSON.parse of all 1,404 tiles: 4,934 ms.

## Verdict

**MISSING.** The "optional worker path and safe fallback" acceptance is not met: there is no worker path to fall back from or to. The working path is the original synchronous `WorldStream.fetchTile` → `buildTileGroup` pipeline; it is functional, but it blocks the main thread per tile. No browser or worker measurements were run (per scope); the Node figure above is only an indicative lower bound and excludes GPU upload, textures and rendering.

## Recommendations (priority order)
1. **Deliver the optional worker path with the current path as fallback.** Add `src/workers/tile.worker.ts` (Vite `new Worker(new URL(...), { type: "module" })`): parse the tile JSON and produce pure typed-array geometry buffers in the worker, transfer them (ArrayBuffers in the transfer list), and let the main thread only wrap them in THREE geometry/materials and add them to the scene (canvas atlases and THREE objects cannot be created in a worker). On worker construction error, timeout, or unsupported environment, fall back to today's `fetchTile` path; put the switch behind a flag and assert a separate worker chunk in `dist/`.
2. **Measure before claiming the win.** Add `performance.mark` around fetch → JSON parse → build in `streaming.ts` and a `PerformanceObserver` long-task probe; add main-thread longest task, tiles/sec and p95 hydration ms to `tools/qa/benchmark.mjs` / `BENCHMARKS.md` on a real GPU. Without those numbers the worker benefit and any FPS target remain unverified (097 has no benchmark output).
3. **Interim mitigation + honest ledger.** Until the worker ships: re-check the existing `AbortSignal` after `res.json()` and before `buildTileGroup` (stop stale builds), and time-slice or lower `maxActive` during ride so hydration cannot monopolise a frame; then update TASKS.md / AGENTS.md from "planned" to an explicit "not implemented" gap. This is mitigation, not a substitute for the owned worker deliverable.

**Evidence line:** read-only source audit (`src/world/streaming.ts`, `tileGeometry.ts`, `main.ts`, config, dist listing, manifest/stats/tile-size scan) + Node 24.8/tsx timing with a stubbed canvas; no browser/Playwright, no source edits, no commit.
