# 075 — Core Rendering Engine (Rendering and Performance)

Scope: read-only review of `src/main.ts` init/frame loop, `src/render/atmosphere.ts`, `src/render/facadeMaterials.ts`, `src/config.ts`, `src/world/streaming.ts`; cross-checked against the new `data/benchmarks/first-run.json`. No source edits, no browser/Playwright run, no typecheck, no commit. Working tree is dirty on top of `11fc79a`; `src/main.ts` mtime 15:30 (post-checkpoint fixes included).

## What is actually implemented

- **Renderer init** — `src/main.ts:262-297`: `new THREE.WebGLRenderer({canvas, antialias: !COARSE, powerPreference:'high-performance'})` (264); sRGB output, ACES tone mapping, `shadowMap.enabled = !LOW_QUALITY`, `PCFShadowMap` (266); pixel ratio = `min(devicePixelRatio, LOW_QUALITY ? 1 : 1.75)` (60, 265); `renderer.capabilities.getMaxAnisotropy()` passed to `setFacadeAnisotropy` (268). Boot order: terrain (271) → `WorldStream.init()` (272) → 3×3 around flyover (273) → `AtmosphereController` (275) → LOW disables shadows/`sun.castShadow` (276) → URL `time` preset (277) → bike rig (278) → traffic 42/90 + pedestrians (279) → listeners (282) → cover + `requestAnimationFrame(frame)` (284-286) → search (287) → URL deep-link `beginAt` after 650 ms (288).
- **Frame loop** — `src/main.ts:191-226`: `requestAnimationFrame` re-armed first (192); `dt = min(0.05, rawDt)` for physics and `animDt = min(2, rawDt)` for cover/landing (193); phases cover / landing / ride / wait; `world.updateFocus` every 500 ms (cover, 197), 500 ms (landing, 200), 350 ms (ride, 214); shadow focus follows rider (206); HUD (209), minimap redraw every 110 ms (210), URL write every 900 ms (211), place-name scan every 650 ms (208); traffic + pedestrian update (220), tile life sync every 650 ms (221); `atmosphere.update` (222); water time uniform (223); `renderer.render(scene, camera)` every frame (224); 1 s FPS window → `maybeAdaptQuality` (225).
- **Resize** — `resize()` at 186-189 sets pixel ratio, `setSize(window.innerWidth, window.innerHeight, false)`, camera aspect; `window.addEventListener('resize', resize)` at 282. No debounce, no `devicePixelRatio` re-read, no ResizeObserver.
- **Visibility** — only `document.addEventListener('visibilitychange', () => { if (!document.hidden) lastFrameAt = performance.now(); })` (282). No pause flag; no `webglcontextlost`/`webglcontextrestored` listener anywhere in `src/` (grep). No renderer/world dispose on `pagehide` (283 disposes audio only). **`src/render/engine.ts` does not exist** — all engine code lives in `main.ts`.
- **Quality switches** — `LOW_QUALITY = quality=low || pointer:coarse` (33); low: view radius 1 (3×3, 272), shadows off (276), 42 cars (279); `antialias` is still **true** for desktop `?quality=low` because 264 keys on `!COARSE` only. `QUALITY.pixelRatioCap=2` / `viewDistance=1300` from `config.ts:18` are imported (line 3) but never used; real cap is hard-coded 1.75.
- **Atmosphere** — `atmosphere.ts`: afternoon/golden/night presets, 2048/1024/512 shadow maps, 120 m shadow half-extent, sun 600 m from focus; constructor forces `renderer.shadowMap.enabled = true` (176) then main re-disables for LOW (276) — order-dependent but currently works. `applyPreset` disposes and nulls `sun.shadow.map` on every preset switch (218-221) and requests shadow update (225).

## Data / measurements (not produced by this review)

- World (BRIEF/CHECKPOINT): 1,404 tiles, 198,951 buildings, 479,461 road records, 2,548 water, 86,566 green, 276,843 trees; SRTM 257×257.
- `data/benchmarks/first-run.json` (measured 2026-12-22T12:27–12:28Z, `?quality=low`, 1280×800, DPR 1, Chrome 158, SwiftShader, `11fc79a` dirty): WebGL **2.0** context; FCP 4,240 ms; cover interactive 3,968.6 ms; first frame after cover 7,245.7 ms; first playable 23,978.7 ms; **mean FPS 0.394** (5 frames / 12.68 s, p5 0.42) — software GL only, **not** a GPU result; cover: 9 tiles, 4,219 buildings, 1,270 trees, 376,529 world tris, **166** renderer calls / **667,676** renderer tris, `pixelRatio 0.8` while `window.devicePixelRatio=1`; after landing 156 calls / 711,913 tris; ride 183 calls / 866,659 tris; heap after cover 90.9 MB → 68.7 MB after FPS → 36.5 MB after GC; compressed initial download 5,460,959 B (< 15 MB target, met); pageErrors `[]`; 60 fps target null/unverified.

## Verdict: PARTIAL

| Area | Verdict | Evidence |
|---|---|---|
| WebGL2 renderer starts and draws | PASS | benchmark reports `WebGL 2.0`, no page errors; frame loop renders every frame |
| Resize | PARTIAL | handler exists (186-189, 282) but no DPR re-read/debounce |
| Visibility handling | PARTIAL / bug | only `lastFrameAt` reset (282); FPS-window bug below |
| `src/render/engine.ts` deliverable | MISSING | file absent; logic in `main.ts` |
| Adaptive quality | PARTIAL / bug | `maybeAdaptQuality` 183-185; boots to 0.8 already |
| Context loss / cleanup | GAP | no `webglcontextlost`, no renderer/world dispose |
| 60 FPS acceptance | GAP | only SwiftShader 0.39 FPS; no real-GPU measurement |

## Findings (sharply prioritized)

1. **HIGH — FPS windows are contaminated by boot and tab-hide, so adaptive quality drops permanently.** `fpsMark`, `framesThisSecond`, `lastQualityDrop` start at module evaluation (61-62) and are never baselined when the rAF loop starts (286); the first 1 s window includes the whole boot, and `visibilitychange` (282) restores only `lastFrameAt`. On return after a hidden gap H, the next window computes fps ≈ frames/H (<28) and `now - lastQualityDrop > 6000` (184) → another 0.22 DPR cut. There is **no upscale path** (184 only subtracts). Observable proof: first benchmark cover snapshot already shows `pixelRatio 0.8` at DPR 1, and the benchmark caveat attributes it to `fps < 28`. Tab switches can drive it to the 0.8 floor and it never recovers.
2. **HIGH — resize and context-loss lifecycle is incomplete.** `resize()` never re-reads `window.devicePixelRatio` (186-188), so browser zoom / monitor change keeps a stale buffer; resize events are undebounced (mobile URL-bar / orientation storms call `setSize` each time); no `webglcontextlost/restored` handler means a context loss (common on mobile) leaves a black canvas; `pagehide` (283) disposes audio only. `QUALITY` config is dead code vs hard-coded 1.75 cap.
3. **MEDIUM — `setFacadeAnisotropy` is called too early and is a no-op.** Called at 268, before `world.init()` (272) builds tiles; facade materials are created lazily during tile build (`tileGeometry.ts:298` → `getFacadeMaterial`), when `facadeMats` is still empty. The forEach in `facadeMaterials.ts:139-142` iterates nothing, textures keep baked `anisotropy=4` (122). Move the call after `world.init()`/first tiles, or have `getFacadeMaterial` apply the stored max.

Other gaps (not separately prioritised): every 650 ms `locationLabelAt` (136-141, 208) walks **all** loaded tiles and every road point in ±330 m; minimap does `getElementById` + a full canvas redraw every 110 ms (210); `history.replaceState` every 900 ms (211); low-quality URL mode still leaves antialias on (264); `AtmosphereController` re-enables shadows during construction (176) then main disables them (276); no visibility-aware animation clamp (animDt up to 2 s) beyond the `lastFrameAt` reset; no centralised engine module for this ownership area.

## Top 3 recommendations

1. **Fix the adaptive-quality clock.** Baseline `lastFrameAt/fpsMark/framesThisSecond` when the loop starts and on visibility changes; cap/skip the hidden gap; add hysteresis with upward recovery and a separate `adaptiveScale` × DPR; expose it in `getStats`. This alone removes the observed rail-0.8 blur after boot/tab switches.
2. **Harden the display/context lifecycle.** Debounce (or ResizeObserver) resize, recompute DPR from `window.devicePixelRatio`, add `webglcontextlost` (`preventDefault`) / `webglcontextrestored` handling, and dispose renderer/world on real unload; either use `QUALITY` from config or delete it and the unused import.
3. **Fix material init order and trim hot-path work.** Call `setFacadeAnisotropy` after first tiles (or lazily), cache the minimap canvas, reduce `locationLabelAt` to a bounded spatial index/throttle, and write the URL on place change/visibility rather than every 900 ms; then re-measure real-GPU FPS and first-playable (current SwiftShader mean 0.394 fps, FCP 4.24 s, first playable 23.98 s cannot support the acceptance target).

Evidence line: static reads only — `src/main.ts` 305 lines, `render/*` 1,219 lines (no engine.ts), `data/benchmarks/first-run.json` (measured 15:27–15:28 MSK), grep for visibility/webglcontext/resize, git diff of main.ts vs 11fc79a. Commands not run: tsc, build, Playwright. No source files edited.
