# 098 — Cross-Browser and Device Testing (PAUSED)

**Status: PAUSED by the lead before the deliverables were written.** No source edits. No commits.
This is a partial progress report from a desktop pilot only.

## Files
- Written: `/tmp/pilot-device.mjs` (throwaway pilot script outside the repo).
- NOT yet written: `tools/qa/device-check.mjs`, `data/qa/device.json`.
- `data/qa/` does not exist yet.

## Pilot that was run
`node /tmp/pilot-device.mjs` — Chromium via playwright-core, headless, Chrome at `/Applications/Google Chrome.app/Contents/MacOS/Google Chrome`,
args `--no-sandbox --enable-webgl --ignore-gpu-blocklist --use-angle=swiftshader --enable-unsafe-swiftshader --disable-gpu-sandbox`.
Viewport 1280x800, no touch, URL `http://127.0.0.1:4173/?quality=low`.

### Passed (desktop only, one pilot run)
- Boot → cover in ~9.3 s; cover H1 rendered as `Город` / `под колёсами.`
- Click `[data-action=go-start]` → phase `landing` at ~29.9 s; `.landing-reveal` text `ПРИЗЕМЛЯЕМСЯ` / `Красная площадь`.
- Reached phase `ride` at ~46.2 s with `.hud` present; state `place: Красная площадь`, `modal: null`, `view: first`.
- After-ride horizontal overflow: `innerWidth = documentElement.scrollWidth = body.scrollWidth = 1280` (0 px).
- `F`: view changed `first` → `third`.
- `M`: modal `null` → `map`; second `M` → `null` (map toggles closed).
- No page errors and no console errors were printed during the pilot.

### Issue found — Escape does not close the menu (desktop)
- After riding, press `Escape`: modal becomes `menu` (correct). Press `Escape` again: modal remains `menu` (bug; expected `null`).
- Exact reproduction: open `/?quality=low` at 1280x800 → click `[data-action=go-start]` → wait `__bikeMoscow.getState().phase === 'ride'` → `page.keyboard.press('Escape')` → modal `menu` → `page.keyboard.press('Escape')` → modal still `menu`.
- Likely cause (from code read, not yet proven with instrumentation): `GameUI`'s window keydown listener is registered before `Input`'s (GameUI is constructed at src/main.ts ~line 34, Input at ~line 53). On the second Escape, GameUI's handler calls `closeModal()` first; then `Input.onEscapeKey()` sees `isModalOpen() === false` and emits `menu`, which calls `openMenu()` again. Escape over the map modal would likely swap it to the menu for the same reason. Owner of src/gameplay/input.ts or src/ui/ui.ts should confirm.

### Other observations
- Software WebGL was extremely slow after landing (pilot `fps` read ~0.17). Boot took 9.3 s and the full landing→HUD flow 46.2 s; timeouts must be generous.
- `page.screenshot()` timed out after 30 s in the pilot (TimeoutError while taking screenshot), so no screenshot evidence was captured.
- These desktop results are one pilot only, not a repeatable assertion suite.

## Remaining (not done)
- Build `tools/qa/device-check.mjs` (structured checks, exits non-zero on failure) and `data/qa/device.json`.
- Mobile 390x844 run: hasTouch/isMobile, deviceScaleFactor 2, `?quality=low`.
- Validate mobile touch controls existence: `#touch-root .touch-controls` with pad/brake; touch interactions via pointer/touch dispatch (throttle→speed, brake→speed drop, look).
- Cover content assertions, start button → landing → HUD assertions, overflow at cover/HUD/modal states, map/menu open/close via mouse/button + Escape, and F/M/Escape on mobile.
- Confirm the Escape bug and write the final report.

## Blockers
- Paused by lead instruction; not resumed. Software-WebGL slowness and a 30 s screenshot timeout add test friction.
