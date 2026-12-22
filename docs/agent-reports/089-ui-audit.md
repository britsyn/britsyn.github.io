# 089 — Minimalist User Interface audit

**Status: PARTIAL — paused by lead mid-review. No source files were edited.**

Scope: `src/ui/ui.ts` (196 lines), `src/style.css` (192 lines), `src/ui/touch.ts` (127 lines),
plus read-only checks of `index.html`, `src/main.ts`, `src/gameplay/input.ts`, `src/ui/minimap.ts`
for line references and integration context. Screenshots: `research/qa/089/`.

## Evidence actually run

- `node research/qa/089/capture.mjs` (Playwright, Chrome headless SwiftShader, `http://127.0.0.1:4173/?quality=low`), exit 0; 17 PNG + `audit.json` in `research/qa/089/`.
- Desktop context 1280x800 (no touch) and mobile context 390x844 (`isMobile`, `hasTouch`, DPR 1). `matchMedia('(pointer: coarse)')` = true on mobile and `.is-touch` was set (`audit.json`).
- Console/page errors: `[]` on both.
- Caveat: SwiftShader is ~1 fps; screenshots were taken with `animations:'disabled'` and timeouts up to 180 s. No performance claim.
- Not done before the pause: contrast measurements, landscape, night-preset cover, real screen-reader (VoiceOver) pass, touch-drag pointer simulation.

## Prioritized defects

### P1-1 — Modal focus is not moved, trapped, or restored; focus stays on the HUD button behind the dialog

- Reproduced: after opening the menu, `document.activeElement` = `BUTTON.icon-btn | Меню — Esc` (the background button); 6 Tab presses then moved focus to `BODY` (`audit.json` → `menuActiveAfterOpen`, `menuTabEscapesAfter: 6`). The places dialog also escapes after 9 tabs (`modalTabEscapesAfter: 9`).
- On mobile the untouched background button is visibly highlighted as a blue square at top-right while a dialog is open: [m06-menu.png](../../research/qa/089/m06-menu.png), [m07-map.png](../../research/qa/089/m07-map.png).
- After Escape, focus is `BODY`, not the opener (`afterMenuEscape.active: "BODY."`). `closeModal()` (ui.ts:143) clears the DOM without restoring focus. `openMenu`/`openMap` (ui.ts:128-141) never move focus; `openPlaces` (ui.ts:125) only focuses the search field on desktop and explicitly skips it on touch. There is no Tab trap and `#ui-shell` is never `inert`, so background controls remain in the tab order behind `aria-modal="true"`.
- Refs: ui.ts:52-58 (only Escape is handled), 119-143, style.css:98-100. Patch: in the constructor keydown listener add a Tab cycle over focusable descendants of `this.modalRoot`; on open store `this.opener = document.activeElement as HTMLElement`, set `this.shell.inert = true`, focus the dialog's first control (for menu/map focus `.modal-close`); on `closeModal()` set `this.shell.inert = false` and call `this.opener?.focus(); this.opener = null`.

```ts
// add to the existing window keydown listener (ui.ts:57)
if (e.key === 'Tab' && this.modal) {
  const f = [...this.modalRoot.querySelectorAll<HTMLElement>('button,[href],input,[tabindex]:not([tabindex="-1"])')];
  if (f.length) { const i = f.indexOf(document.activeElement as HTMLElement);
    if (e.shiftKey && i <= 0) { e.preventDefault(); f[f.length - 1].focus(); }
    else if (!e.shiftKey && i === f.length - 1) { e.preventDefault(); f[0].focus(); } }
}
// open*: this.opener = document.activeElement as HTMLElement; this.shell.inert = true; after innerHTML: (this.modalRoot.querySelector('.modal-close') as HTMLElement)?.focus();
// closeModal(): this.shell.inert = false; this.opener?.focus(); this.opener = null;
```

### P1-2 — Pressing Enter in the place search reloads the whole app (form has no submit handler)

- `ui.ts:122` renders `<form class="searchbox" data-search-form role="search">` with an `<kbd>Enter</kbd>` hint, but the constructor binds only click/input/keydown (ui.ts:55-57); there is no `submit` listener anywhere, and `[data-search-form]` is never read.
- Reproduced: after typing «Тверская», Enter produced a full boot loader («Москва загружается»): [d06-after-enter-no-reload.png](/Users/artembritsyn/Downloads/bike_msc/research/qa/089/d06-after-enter-no-reload.png). `audit.json` `enterReload:false` only because the 4 s `waitForNavigation` timed out before the slow reload finished; the screenshot taken afterwards is the loader, so the query/dialog state is lost.
- Patch (ui.ts constructor): `this.root.addEventListener('submit', (e) => { e.preventDefault(); const first = this.modalRoot.querySelector<HTMLElement>('.result-row'); if (first) first.click(); });` — or drop the Enter `<kbd>` hint.

### P1-3 — 390x844: touch hint overlaps the place-name chip

- Measured boxes: `.hud-place` (125,57)-(265,91); `.touch-hint` (98,82)-(293,110) → a 140x9 px overlap. Visible in [m05-hud.png](../../research/qa/089/m05-hud.png): "Веди пальцем — руль и газ · свайп по городу — осмотр" is drawn across «Красная площадь».
- Refs: style.css:166 `.touch-hint{top:82px}`; style.css:173 `.hud-place{top:44px}` inside `.hud-top{top:15px}` → 57px; mobile `.hud-place` is at style.css:183.
- Patch: inside `@media (max-width:560px)` add `.touch-hint { top: 100px; }` (hud-place bottom is 91) — or move the hint below the chip/`.hud-top` flow. Verify at 390x844 afterwards.

### P1-4 — Touch users cannot recover: the only trigger is the R key, and the toast says «нажмите R»

- `src/main.ts:212` shows `Застряли? Нажмите R — вернуться на свободное место` unconditionally; touch UI has only pad + brake (`touch.ts:10-16`) and the menu has no recover action (ui.ts:132 buttons: continue / choose place / share / time). `ui` already handles `data-action="recover"` at ui.ts:161, but `main.ts:93` returns early when `ui.isModalOpen()` is true, so a menu item needs the modal closed first.
- Patch: add `<button class="btn line" data-action="recover">Вернуться на свободное место</button>` to the menu-actions in ui.ts:132; in onClick change the recover branch to `{ this.closeModal(); this.handlers.onRecover(); return; }`. In main.ts:212 use `ui.isTouch() ? 'Застряли? Меню → «Вернуться на свободное место»' : 'Застряли? Нажмите R — вернуться на свободное место'`.

### P2-1 — Touch pad is absent from the accessibility tree (label on a plain div, no role, not focusable)

- `touch.ts:13`: `<div class="touch-pad" aria-label="Руль и газ">`. The `.hud` ariaSnapshot (audit.json → `mobile.aria`) contains the sound/view/map/menu buttons, the brake button and the hint text, but no «Руль и газ» entry: generic divs are not exposed with a name. It cannot be focused or operated by keyboard / switch control.
- Patch: give it `role="group" tabindex="0"` (name is then exposed) and arrow-key handlers mirroring `setPad`, or replace with two accessible controls; connect the hint via `aria-describedby` (and give `.touch-hint` an id).

### P2-2 — Viewport meta disables zoom

- `index.html:5` has `user-scalable=no` (also no maximum-scale allowance). This is a WCAG 1.4.4 failure, aggravated by 9–10px labels (style.css:88, 94, 144, 166).
- Patch: `<meta name="viewport" content="width=device-width, initial-scale=1.0, viewport-fit=cover" />` (drop `user-scalable=no`).

### P2-3 — Big-map labels collide (desktop and mobile)

- [d10-map.png](../../research/qa/089/d10-map.png) and [m07-map.png](../../research/qa/089/m07-map.png): «ВДНХ · главный вход» / «Останкинская башня» overlap, and the central cluster (Кремль / Москва-Сити / Большой театр / МГУ) is unreadable at 390 px. `src/ui/minimap.ts:84-90` draws every `big` landmark label with no collision test or width breakpoint (on mobile the canvas is 328x422).
- Patch sketch in `drawBig`: keep a `placed: number[][]` rect array; compute `const tw = ctx.measureText(label).width` and skip the label if its `[px+7, py-15, px+7+tw, py+5]` box intersects one already placed (then draw the dot only). Optionally skip labels when `w < 480`.

### P2-4 — Search result changes are never announced; mobile dialog focus remains on a background button

- `ui.ts:173-174` rewrites `#place-results` (counts, «Ничего не нашлось») with no live region; `#place-results` has no `aria-live`/`role=status`. The only live region is `#ui-toasts` (ui.ts:52).
- On mobile `openPlaces` deliberately skips the focus call (ui.ts:125 `if (!this.touchMode)`), so `document.activeElement` is still the tapped cover button (`mobile.placesActive = 'BUTTON#'`).
- Patch: `<div id="place-results" class="place-results" aria-live="polite" aria-atomic="true">` for the empty/summary state (or a visually-hidden `role=status` node set to `Найдено: N`); focus the dialog container (`tabindex="-1"` on `.modal`) on touch instead of the input so the mobile keyboard does not pop.

### P2-5 — `#view` is a tab stop with its focus outline removed

- index.html:12 `tabindex="0"` on the canvas plus style.css:7 `#view { outline: none }`. `coverTabOrder[0]` = CANVAS#view with `outline: none` → first Tab press lands on an invisible focus target. Keyboard shortcuts are window-level (`input.ts`), so the canvas does not need to be tabbable.
- Patch: set `tabindex="-1"` on `#view`, or add `#view:focus-visible { outline: 2px solid var(--gold); outline-offset: -4px; }`.

### P3 — Touch target sizing and modal reachability (390x844)

- 36x36 icon buttons on mobile (style.css:183), 38x38 `.modal-close` (style.css:105), quick-place 34px min-height (style.css:182, also 37px at style.css:47), menu actions 45px: below the 44 pt guideline. Enlarging `.icon-btn` to 44 px needs `.hud-place` moved from top:42px to ~48px.
- The places dialog is 768 px tall with `scrollHeight 1930` at 390x844 (audit.json): the heading, close button and search field scroll away. Patch: make `.modal-head` `position: sticky; top: 0; background: #f3eedf; z-index: 1` (with padding), or use a `dvh`-based max-height; `91vh` includes mobile browser chrome.

### P3 — Copy / consistency

- Recover wording is inconsistent: HUD hint «R на дорогу» (ui.ts:99), menu «R вернуться на свободное место» (ui.ts:133), toast «вернуться на свободное место» (main.ts:212). Use one phrase; «на дорогу» promises more than recover() does.
- `ui.ts:178` sets `place-card-index` to «01» only for red-square; every other card has an empty 12px index row (visible in [d03-places.png](../../research/qa/089/d03-places.png)). Number all cards or drop the element.
- `weatherLine()` is hard-coded «ЛЕТО · 17:30 · +24°» (ui.ts:28) and ignores `?time=night` (atmosphere applies before `showCover`, main.ts:276-284), so the cover claims 17:30 in a night scene. Derive the pill from the chosen preset or hide it for night.
- At 1280x800 the places dialog shows only 3 of 4 card rows and needs scrolling (clientHeight 704, scrollHeight 1081) with no scroll cue; the footer is below the fold.

## Passed / no defect found

- No horizontal page scroll or clipping at 1280x800 or 390x844 (`docScroll` equals viewport).
- Icon buttons have aria-labels + titles; audio toggle has `aria-pressed`; dialogs have `role=dialog`, `aria-modal`, `aria-label`; Escape closes all three dialogs; `aria-live` toasts exist.
- Buttons get a visible Chrome default focus ring (`outline: auto 1px rgb(0,95,204)`, `coverTabOrder`), contrast of body text on cream is fine by inspection; `prefers-reduced-motion` rule exists (style.css:192).
- Search: 8 results for «Тверская», empty state copy is correct; mobile search results list and empty state render without clipping (d04, d05, m03, m04).

## Files

- `research/qa/089/capture.mjs` — reproducible capture script
- `research/qa/089/audit.json` — measurements / tab order / aria snapshot
- `research/qa/089/d01..d10-*.png` (10 desktop), `m01..m07-*.png` (7 mobile)
