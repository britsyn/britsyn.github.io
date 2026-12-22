# 069 — Keyboard and Mouse Controls: input.ts review

Owner: agent 069. Edited only `src/gameplay/input.ts` (+ this report). Reviewed `src/ui/ui.ts`, `src/gameplay/camera.ts`, and `src/ui/touch.ts` for the contract.

## Binding audit (after fix)

| Control | Implementation | Status |
|---|---|---|
| W / ↑ | `throttle` = 1 | OK |
| S / ↓ | `reverseOrBrake` (brake while rolling forward, reverse when slow) | OK |
| A / ←, D / → | `steer` +1 left, −1 right | OK |
| Space | `brake` (also prevents page scroll) | OK |
| ShiftLeft / ShiftRight | `sprint` | OK |
| F | `toggleView` action | OK |
| M | `toggleMap` action | OK |
| R | `recover` action | OK |
| B | `bell` action | OK |
| Esc | `menu` action; while pointer-locked, lock loss also emits `menu` | OK |
| Mouse | pointer lock via canvas click; `movementX/Y` → `lookX/Y` → `consumeLook()` | OK |
| Touch | `touchSteer`, `touchThrottle`, `touchBrake`, `touchLookX/Y` consumed by the same getters | OK |

## Concrete bugs fixed in input.ts

1. **Analog touch throttle was always 1.** `throttle` seeded `v=1` whenever `touchThrottle>0` before clamping, so any pad pressure gave full throttle. Now keyboard gives 1 and the clamped `touchThrottle` contributes its actual 0..1 value.
2. **Hotkeys fired while a modal was open and while input was disabled.** Keydown now only emits actions and records keys when `enabled` and `#ui-modal` is not visible (the GameUI modal root). Getters (`throttle`, `brake`, `sprint`, `steer`, `reverseOrBrake`) are also zero while a modal is open, and `consumeLook()` returns `[0,0]`. Exception: `M` is still emitted while the **map** modal is open so the same key can toggle the map closed; Esc is left to GameUI's own Escape handler to close dialogs instead of re-opening the menu.
3. **Key auto-repeat re-fired one-shot actions.** Holding F/M/R/B toggled repeatedly. Added `e.repeat` guard. Ctrl/Cmd/Alt combinations (e.g. Cmd+R reload) no longer trigger recover or other actions.
4. **Double `menu` on Esc.** Esc now emits `menu` once, then calls `exitLock()`; `exitLock()` sets a suppression flag so the following `pointerlockchange` does not emit a second `menu`. Programmatic unlocks (opening map/menu) also no longer open the menu behind them. Real pointer-lock loss (browser-swallowed Esc) still emits one `menu`.
5. **State leaked on lock loss / blur.** New `clearHeld()` clears held keys, touch state, and accumulated look on pointer-lock loss, blur, and after modal block. `onBlur` previously left `lookX/Y` and `touchLookX/Y` behind.
6. **Click while a modal was open called `requestLock`.** Modal guard added. `requestLock()` also skips when already locked; the promise rejection / synchronous throw remains swallowed.
7. Broadened `isTyping` to `SELECT`, contenteditable descendants and `role=textbox`; typing in the place-search field is ignored (no keys, no actions, no preventDefault).

## Integration notes for main.ts

- Set `input.enabled = true` only during actual riding; the enabled gate now covers all hotkeys too.
- Call `input.exitLock()` before opening map/menu modals (it will not re-emit `menu`). Opening pointer-lock loss (`menu` action) should open the menu.
- Input reads the `#ui-modal` element (`hidden`) directly, so no subscription is needed. For toggleMap use `ui.modal === 'map' ? ui.closeModal() : ui.openMap()`; M is re-emitted in map-modal state to support that toggle.
- Remaining gap (not fixed here): the comment "drag fallback still works" refers to a mouse-drag look path that does not exist in input.ts or elsewhere; if pointer lock is denied, desktop mouse-look is unavailable. Needs an owner decision/drag handler.

## Verification

- `npx tsc --noEmit` — exit 0 (whole project).
- Isolated `input.ts` strict typecheck — exit 0.
- A DOM-stub behaviour script (in /tmp, not committed) exercised: WASD/arrows/Space/Shift, modal blocking, typing-field blocking, repeat/modifier guards, Esc single-emit, pointer-lock loss, exitLock suppression, analog touch throttle, consumeLook reset, blur reset — all passed.
- No browser end-to-end run: `src/main.ts` does not exist in the tree yet, so live wiring could not be exercised.
