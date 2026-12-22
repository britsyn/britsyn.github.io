# 098 — Cross-Browser and Device Testing

**Status: PASS — final run 2026-12-22 (15:40 MSK).** 108/108 checks passed: desktop 47/47, mobile 61/61. No open issues.

## Command and target

- `node tools/qa/device-check.mjs` → exit 0, wrote `data/qa/device.json` (full per-check detail).
- Preview: `http://127.0.0.1:4173/?quality=low`; build `/assets/index-BvF87TzA.js` + `/assets/index-DV7YSGnn.css`.
  Preview identity sampled before and after the run is byte-identical (etag `W/"32e-D/j0fm6azYj+B5SvplEvni2jRhk"`, `previewStable: true`).
- Browser: headless Chromium via playwright-core, Chrome 158.0.8127.37 at `/Applications/Google Chrome.app/Contents/MacOS/Google Chrome`,
  args `--no-sandbox --enable-webgl --ignore-gpu-blocklist --use-angle=swiftshader --enable-unsafe-swiftshader --disable-gpu-sandbox`.
- Every wait used a **120 000 ms** timeout (`meta.timeoutMs`); total run 53.0 s.

| Device | Context | Checks | Wall time | Boot | Landing after click | Ride/HUD after click |
|---|---|---:|---:|---:|---:|---:|
| desktop-1280x800 | 1280×800, DPR 1, hasTouch/isMobile false | 47/47 PASS | 28.6 s | 6.7 s | 7.8 s | 9.4 s |
| mobile-390x844 | 390×844, DPR 2, hasTouch true, isMobile true | 61/61 PASS | 23.6 s | 4.8 s | 1.3 s | 4.0 s |

Emulation confirmed inside the page: desktop `innerWidth=1280`, `dpr=1`, `maxTouchPoints=0`, `pointer: coarse=false`, `.is-touch=false`;
mobile `innerWidth=390`, `dpr=2`, `maxTouchPoints=1`, `pointer: coarse=true`, `.is-touch=true`.

## What passed (evidence in device.json checks[] / detail)

**Cover content (both):** `.cover` visible; H1 `Город под колёсами.`; subtitle; BIKE MOSCOW brand;
`[data-action=go-start]` visible/enabled with label `Начать на Красной площади →`; `Выбрать место` secondary;
5 quick places; H1 and CTA fully inside the viewport at both sizes.

**Flow (both):** clicking `[data-action=go-start]` → `.landing-reveal` text `ПРИЗЕМЛЯЕМСЯ Красная площадь` →
phase `ride` with `.hud` visible, `#hud-place-name` = `Красная площадь`, numeric `#speedo-value`,
landing overlay removed, HUD has audio/view/map/menu buttons, canvas minimap populated. Final state: phase `ride`, modal `null`.

**No horizontal overflow (both, every measured state):** cover, HUD, map (keyboard and button paths), menu —
`innerWidth = documentElement.scrollWidth = body.scrollWidth`, `overflowPx: 0`, `offenderCount: 0` at 1280 and 390 widths.

**Keyboard (both):** `KeyF` first→third→first; `KeyM` opens map (canvas drawn) and the same `KeyM` closes it;
`Escape` opens menu and the next `Escape` closes it; `Escape` also closes an open map. Button paths: map/menu buttons open,
`.modal-close` closes. No page errors, no console errors, no failed requests on either device.

**Mobile touch only:** `#touch-root .touch-controls` exists with `display:block`; `.touch-pad` (110×110 at 16,584),
`.touch-brake` (82×60), `.touch-recover` (82×42) visible; aria labels; all inside viewport; hint fits (57–333 px);
no overlaps among pad/brake/recover, HUD speedo/minimap and hint.

Touch interactions (CDP `Input.dispatchTouchEvent`, pointerType `touch`):
- pointerdown on pad → knob `translate(0px, -30.3px)`; throttle raised speed 0.002→0.313 m/s in 757 ms.
- drag to pad top-right → knob `translate(27.5px, -27.5px)`, yaw −2.4435→−2.4719; pointerup resets knob.
- hold touch brake → speed 0.945→0 (no `advance` preparation needed).
- tap `.touch-recover` → toast `Вернулись на свободное место`.
- canvas touch drag at (195,422), element hit `view`: probe down 1 / move 2 / up 1 with pointerType `touch`.
  (This verifies the touch-look pointer path reaches the canvas; camera rotation itself was not measured.)

**Desktop only:** no `.touch-controls` and no `.is-touch` class (expected for a non-touch context).

Final sample (SwiftShader, not a GPU benchmark): desktop fps 1.52, renderer 188 calls / 867,501 triangles, pixelRatio 0.80,
9 loaded tiles; mobile fps 5.22, 111 calls / 493,071 triangles, pixelRatio 0.80, 9 loaded tiles. Pixel ratio 0.80 is the
existing adaptive-quality behaviour, not a test mutation.

## Issues encountered and resolved during this task

No issue is open against the current build. For traceability:

1. **Escape did not close the menu (found in the earlier paused pilot; since fixed).** Repro then: load `/?quality=low`, click
   `[data-action=go-start]`, wait for `phase==='ride'`, press Escape (menu opens), press Escape again → modal stayed `menu`.
   Final run: `keyboard-escape-closes-menu` and `keyboard-escape-closes-map` PASS.
2. **Minimap blank immediately after HUD mount (found during this task; fixed by lead).** After `go-start` reached `phase==='ride'`, the
   canvas still had its default 300×150 size and 0 sampled pixels: the first `drawLocal` waited for the next rAF. The lead now draws it
   synchronously in `completeLanding`; final run canvas 196×196 (desktop) / 232×232 (mobile) with 397 / 555 sampled alpha>0 pixels.
3. **Harness false negative at mobile boot (test code, fixed in device-check.mjs).** A `waitForFunction` predicate called
   `window.__bikeMoscow.getState()` in the window after `installDebugApi()` but before `world` exists, throwing
   `Cannot read properties of undefined (reading 'tiles')` and aborting the boot wait after 624 ms (reported as `boot-to-cover` FAIL).
   Not an app bug. The predicate now try/catches; the 120 s boot wait completes and PASSes on both devices.
4. **Preview rebuilt during runs.** The bundle changed mid-run twice (`…EJ3D1QmM` → `…CQ8raF0v` → `…BvF87TzA`); those runs were
   discarded. The reported run has identical before/after preview identity: `index-BvF87TzA.js`, `previewStable: true`.

## Caveats / not covered

- Chromium only (one engine, headless, software SwiftShader WebGL). No Firefox/Safari, real phones, landscape, or throttled-network runs.
- FPS numbers are SwiftShader artifacts, not performance claims; no benchmark conclusion is drawn.
- No screenshots: `page.screenshot()` timed out in the earlier pilot under SwiftShader. Evidence is DOM/state/geometry based.
- The touch-look assertion proves the pointer events reach the canvas; it does not read the camera matrix.
- Search Enter/focus-trap fixes were outside this task's checks (lead's tools/qa/fix-check.mjs covered them).
- One final pass of the suite, not a flakiness study; `data/qa/device.json` holds the exact sampled values for every check.
