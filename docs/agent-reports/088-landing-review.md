# Agent 088 — Landing and Bicycle Transition review

**Status: PAUSED on lead instruction (user instruction), 2026-12-22.** Static review below is complete; browser timing evidence is INCOMPLETE. No source files were edited. No screenshots were captured before the pause.

## Files
- Read: `docs/AGENT_BRIEF.md`, `src/gameplay/landing.ts`, `src/gameplay/flyover.ts`, `src/main.ts`, `src/ui/ui.ts`, `src/gameplay/camera.ts`, `src/world/streaming.ts`, `src/world/terrain.ts`, `src/geo/coords.ts`, `src/style.css`.
- Written attempt: Playwright runner `/tmp/088-landing-test.mjs` (not a deliverable); created empty evidence dir `docs/agent-reports/088-shots/`.
- Report file: this file.

## What was attempted
- Headless Chrome (`--use-angle=swiftshader` etc.), 1440x900, `?quality=low`, loading `http://127.0.0.1:4173/`.
- Boot to `.cover`: **13,436 ms** (one sample). Then the cover screenshot call **timed out after 30 s** (`page.screenshot: waiting for fonts to load... fonts loaded`) and Node exited; no click/landing was performed and no PNG was written. The runner did not yet reach the landing measurement.
- Not yet measured: mid-landing/arrival screenshots (Red Square + second preset), landing wall-clock duration, camera clipping, flash scan.

## Static facts
- `LandingTransition.begin()` stores from/to pose and `t=0`; `update(dt)` adds `max(0,dt)/duration`, eases with `easeInOutCubic`, lerps position, slerps quaternion, lerps FOV, and returns true on the frame `t>=1`.
- Nominal durations: **2.75 s** when launched from `cover`, **2.3 s** from an existing ride (`main.ts:177`). Frame-loop supplies `animDt = min(2, rawDt)` (main.ts:192), so wall time = nominal + up to one frame of overshoot at low FPS (SwiftShader); `t` is clamped to 1.
- Landing camera start is fixed: `(wx-310, gy+245, wz+325)` looking at `(wx, gy+24, wz)`, FOV 51 → ride FOV (72 first-person / 63 third-person) via `setViewMode(view)` + `rideCamera.update(0.016,...)`.
- Landing copy: `ПРИЗЕМЛЯЕМСЯ` + esc(name), shown in `.landing-reveal`; `.landing-reveal` CSS is a bottom-left reveal (no backdrop). Loader copy during wait: `Летим: <name>…`.
- `showLanding` replaces the loader DOM; `showHud` replaces the landing DOM, both inside the same rAF/handler tick before the next render, so no blank innerHTML state is intentionally rendered.
- `frame()` covers `landing` phase: input disabled, `landing.update(animDt)`, `updateBikeRig()`, periodic `world.updateFocus`, `completeLanding()` when done.
- `beginAt` synchronous guard: `if (phase === 'wait' || phase === 'landing' || phase === 'boot') return;` then sets `phase='wait'` before its first `await`. A second call in the same task is therefore dropped **silently** (promise resolves to undefined) — correct for blocking a double-click, but `go()/teleport()` callers can believe a request landed when it was ignored.
- `beginAt` awaits `world.ensureLoadedAround(wx,wz,1)`; if that promise ever rejects there is no try/catch, so `phase` stays `'wait'`, input stays disabled and the loader stays up (stuck state). Not observed, static risk only.
- `landingDoneResolve` is a single slot. Re-entrancy during landing is blocked by the phase guard, so no observed overwrite; but an unresolved/abandoned waiter is not defensively handled.
- `ensureLoadedAround` can wait up to 60×40 ms for the core 3x3 after `Promise.all`; landing is only started after it and after `world.getTileAt(wx,wz)` succeeds.
- URL deep-link: `initialRequestFromUrl()` schedules `beginAt(req)` 650 ms after cover is shown. Clicking a cover CTA in that window is silently lost (first beginAt sets wait; the delayed one returns at the guard, or vice versa).
- `landing.cancel()` in `beginAt` is effectively dead: the phase guard already returns while a landing is active.
- No collision/terrain check in `LandingTransition.update`: position is a straight lerp (eased) from aerial pose to eye pose. Whether this intersects terrain/buildings at the tested starts is **not yet verified**.

## Preliminary defect list (not yet browser-confirmed)
1. Silent request drop while `wait`/`landing` (`go`/`teleport` resolves without teleporting) — API/race semantics only; double click behaves safely (one landing).
2. No try/catch around the awaited load in `beginAt`: a rejection leaves the app permanently in `wait` (loader, input disabled).
3. URL deep-link 650 ms timer can race a user's cover click — one of the two requests is silently discarded.
4. (Suspected, to verify) straight-line descent ignores terrain/building occlusion — no clipping test yet.
5. (To verify) exact wall-clock landing duration and frame overshoot in SwiftShader; flash scan pending.

## Evidence / commands
- `ls`, `grep`/`sed` reads of the files above; server `GET /` → 200; dist index references `index-D6MV317D.js` built 15:06 (after main.ts 15:04).
- `node /tmp/088-landing-test.mjs` → cover loaded at 13,436 ms → `page.screenshot` timeout 30,000 ms → uncaught TimeoutError. No PNG files exist.
- Remaining: run both starts (Red Square + one other preset), capture ~1 s post-click and arrival screenshots, measure landing wall time, check clipping/no-flash; then rewrite this report.
