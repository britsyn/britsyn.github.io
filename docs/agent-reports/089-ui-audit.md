# 089 — Minimalist User Interface audit (final)

**Status: FINAL.** Rechecked against the served production build `index-B7Td6Qks.js` + `index-D6ZIhDrB.css` (confirmed in the HTTP response) at `http://127.0.0.1:4173/?quality=low`, 2026-12-22. No source edits by agent 089.

Read: `src/ui/ui.ts` (256 lines), `src/style.css` (205), `src/ui/touch.ts` (130), plus read-only context in `index.html`, `src/main.ts`, `src/ui/minimap.ts`.

## Final verification summary

| Item (from paused report) | Final | Evidence |
|---|---|---|
| P1-1 modal focus moved / trapped / restored + inert | **FIXED** | places focus `INPUT#place-search`, `#ui-shell.inert=true`; 40 Tab presses → 0 escapes; Escape restores focus to `button.btn.ghost` «Выбрать место». Menu: active `.modal-close`, 30 Tabs → 0 escapes, Shift+Tab inside; Escape → opener `.icon-btn` «Меню — Esc», inert false. Map: same, Escape → «Карта — M». |
| P1-2 Enter in search reloads app | **FIXED** | After 8 «Тверская» results, Enter → `navAfterEnter: 0`, `modal:null`, `phase:'ride'`, `place:'Тверская'` (first result chosen). New `onSubmit` at ui.ts:195-200. |
| P1-3 mobile touch hint overlaps place chip | **FIXED** | 390x844: `.hud-place` ends y=91, `.touch-hint` is (57,98)-(333,112) → 7px gap. `final-m04-hud.png`. |
| P1-4 touch has no recover control | **FIXED** | `.touch-recover` (292,584)-(374,626), ariaSnapshot has `button "Вернуться на свободное место": R · с места`; wired via touch.ts:115 → main.ts:175. |
| P2-1 touch pad missing from a11y tree | **FIXED** | touch.ts:13 now `role="group" tabindex="0" aria-describedby="touch-hint" aria-label="Руль и газ"`; ariaSnapshot shows `group "Руль и газ"`. |
| P2-2 viewport disables zoom | **FIXED** | meta now `width=device-width, initial-scale=1.0, viewport-fit=cover` (index.html:5); `user-scalable=no` gone. |
| P2-3 big-map label collisions | **FIXED** | `minimap.ts:104-116` collision rects + priority order. Re-measured: `Москва-Сити` and `Останкинская башня` are now skipped; visible desktop labels are separated (smallest gap ~1.1px between rect boxes; glyph boxes ~6.3px apart). Mobile shows 3 clean labels. `final-d06-map*.png`, `final-m06-map*.png`. |
| P2-4 search announcements + mobile dialog focus | **FIXED** | ui.ts:154 `#place-results aria-live="polite" aria-atomic="true"`; on mobile opening places focuses `.modal-close`; Escape returns to «Выбрать место». |
| P2-5 #view tab stop with outline:none | **FIXED** | index.html:12 `tabindex="-1"`; first Tab now lands on `button.btn.primary` «Начать на Красной площади». |

Re-run: `node research/qa/089/capture-final.mjs` → exit 0; 12 final screenshots; `audit-final.json`; console/page errors `[]` in both contexts. `node research/qa/089/label-check.mjs` → exit 0 (collision rect audit).

## Fixed details (line references after the fixes)

- Focus: `captureOpener` + `beginModal` ui.ts:65-75 (`shell.inert=true`, focus input on desktop places, else `.modal-close`); `closeModal` ui.ts:173-176 restores `lastFocus` and clears inert; Tab trap ui.ts:178-188; `onSubmit` ui.ts:195-200.
- Touch: `touch.ts:13-16` adds role/describedby group and `.touch-recover` button; `main.ts:175` passes `onRecover`; CSS `.touch-hint{top:98px}` at style.css:168 (was 82), hover-overlap gone.
- Map: `minimap.ts:104-116`; aria-live ui.ts:154; `#view` tabindex=-1 in index.html:12; viewport index.html:5.
- Also fixed from P3: every place card now numbered 01.. (ui.ts:237; `final-d02-places.png`); HUD hint shortened to «R с места» (ui.ts:126).

## Remaining (still open, low priority)

1. **Touch target sizes still small** — mobile `.icon-btn` 36x36 (style.css:186), `.modal-close` 38x38 (style.css:105), `.quick-place` min-height 34 (style.css:185, 37 at :47), `.touch-recover` min-height 42 (style.css:166). Below the 44 pt guideline; WCAG 2.5.8 24px still passes. Enlarging icon buttons needs `.hud-place{top:42px}` adjustment (style.css:186).
2. **Places dialog still scrolls without a cue** — 13 `START_PLACES` cards exist; at 1280x800 the final screenshot shows only 01–09 before the fold (`final-d02-places.png`), at 390x844 the modal is 768px high with `scrollHeight≈1930` (paused audit). `.modal-head` (close button/search) scrolls out of view; consider `position:sticky` head / `dvh` height (`91vh` at style.css:179).
3. **Copy: weatherLine is still hard-coded** — `ui.ts:30` always «ЛЕТО · 17:30 · +24°», so `?time=night` can show a 17:30 summer pill. Derive from the time preset or hide at night.
4. **Copy: touch still says «Нажмите R»** — `main.ts:236` stuck toast is not touch-aware even though a touch recover button exists; change to «Меню → Вернуться на свободное место» or name the button. HUD/menu recover wording also differs («R с места» vs «вернуться на свободное место»).
5. Not re-measured in this final pass: contrast, landscape, real screen-reader speech; new route-planner flows (`open-route`, route-chip) were not exercised by this audit.

## Correction to the paused report

- The blue square at top-right in mobile screenshots is **not** evidence of focus staying on the background button: after the fix `document.activeElement` is `.modal-close`, yet the square still appears in `animations:'disabled'` screenshots. Treat it as a frozen Chrome tap highlight from the tap that opened the dialog, not a focus leak.
- The paused `enterReload:false` field was a 4 s `waitForNavigation` timeout, not evidence that Enter did nothing; the old screenshot showed the boot loader. The final run measures `navAfterEnter: 0` with the fixed submit path.

## Files

- `research/qa/089/capture-final.mjs`, `audit-final.json` — final measurements (tab order, focus, aria, boxes).
- `research/qa/089/final-d01..d06-*.png` (1280x800), `final-m01..m06-*.png` (390x844), plus `final-d06-map-crop*.png`, `final-m06-map-crop.png`.
- `research/qa/089/label-check.mjs` — map-label collision measurement.
- Paused-state evidence retained: `capture.mjs`, `audit.json`, `d01..d10-*.png`, `m01..m07-*.png`.
