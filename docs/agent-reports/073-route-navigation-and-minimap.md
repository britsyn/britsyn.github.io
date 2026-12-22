# 073 — Route Navigation and Minimap: review after label-collision fix

**Agent:** 073 — Route Navigation and Minimap (Team 07 — Gameplay and Simulation)  
**Date:** 2026-12-22 (МСК)  
**Scope:** static review of `src/ui/minimap.ts`, its call sites, controls and map data. No source edits, no commit, no app-level Playwright run (per instruction).  
**Verdict: PARTIAL.** Core map logic is sound by code reading and the new collision guard does remove label overlaps, but it over-suppresses labels, overview load handling is not retryable, and there are no automated map tests.

## 1. What is actually implemented

### 1.1 Local minimap — `drawLocal` (`src/ui/minimap.ts:33-73`)
- North-up vector map around the rider, drawn every ~110 ms while riding (`src/main.ts:210`, view radius 430 m; default parameter 420 m at `minimap.ts:33`); scale = `min(w,h)/(2*viewRadius)` (`:36`), so the 196 px canvas spans ~430 m each side.
- Draw order: green polygons (`:42`), water (`:43`), building footprints at 25% alpha (`:45-46`), all 13 road classes sorted by class (`:49-61`, widths clamped 0.7–5.5 px), landmark diamonds for all 17 `LANDMARKS` (`:63-66`), rider arrow at canvas centre rotated `-yaw` (`:68-70`), a second «С» at `:71`, then a radial vignette (`:72`).
- Reads only already-hydrated `world.tiles`; only the green/water/building passes are view-culled (`:40-41`). The 13-pass road loop (`:53-60`) scans every loaded tile with no view cull.
- `prepare` (`:25-30`) clamps DPR to 2, sized the backing store from `clientWidth/Height` (fallback 220) and clears.
- Heading check: `x` east / `z` south (`src/geo/coords.ts:8-14`), forward = `(-sin(yaw), -cos(yaw))` (`src/gameplay/player.ts:35,80`), so compass heading = `-yaw` (`src/main.ts:112`). Canvas `rotate(-yaw)` on a north-up map is therefore correct; `yaw=0` → arrow up = north.

### 1.2 City-scale map — `drawBig` (`src/ui/minimap.ts:76-107`)
- Full-extent overview: projection derived from `world.manifest.extent` (`:80-84`, manifest values minX -19456, minZ -18432, maxX 17408, maxZ 21504 → 36,864 × 39,936 m), overlay `overview.png` 1400×1517 (4,376,106 bytes) stretched to that rect (`:85`), alpha 0.97.
- Manifest overview metadata (width/height/extent/projection) matches the code exactly: projection `px=(x-minX)/(maxX-minX)*width; py=(z-minZ)/(maxZ-minZ)*height`; aspect 1400/1517 = 0.923 and 36864/39936 = 0.9231. `world.manifest.extent` is the only source (fallback object at `:80` is not reached once manifest exists).
- Fallback before the PNG arrives: only water polygons of loaded tiles (`:86-89`) — no roads, parks or park labels.
- Landmarks: only the 6 entries whose `kind` is one of kremlin / msu / moscowCity / vdnkh / ostankino / luzhniki (`:95`); the other 11 of 17 `LANDMARKS` get neither dot nor label. Dots are drawn before the collision test (`:96`). Labels use `600 10px` text, truncate at 27 chars + «…»; text width from `ctx.measureText`; `placed` AABB list (`:92-100`) skips a label if its `[tx-2, ty-7, tx+tw+2, ty+7]` intersects a previous one. Font is set once before the loop (`:91`), so `measureText` is measured in the right font.
- Player marker: ring radius 11 + arrow rotated `-yaw` (`:102-104`); footer «Москва · схема города» (`:105`). No clamping if the player is outside the extent (some search items are; see 095-geography).

### 1.3 Wiring and controls
- `M` opens the map: input `KeyM` → `toggleMap` (`src/gameplay/input.ts:53`), `handleAction` → `openMap` (`src/main.ts:302`); guard requires `phase === ride` and modal ≠ map (`src/main.ts:83`).
- `M` closes an open map: `input.ts:44-46` emits only for the map modal, and `main.ts:301` calls `ui.closeModal()` only when `ui.modal === "map"`. Escape closes via `ui.ts` `onWindowKeyDown`; the map modal is built at `src/ui/ui.ts:150-155`.
- Repaint: `openMap` paints once on the next frame and again at +900 ms and +2400 ms (`src/main.ts:84-87`) — a snapshot, not a loop; no resize repaint. `minimap.preloadOverview()` is called when the ride starts (`src/main.ts:152`); `drawBig` calls `ensureOverview()` again (`minimap.ts:77`).
- Overview loader: lazy `Image`, `decoding="async"` (`minimap.ts:20-23`); `onload` sets `overviewReady=true`; `onerror` sets `overviewReady=false` and `loading=false`.

### 1.4 Data counts (this workspace)
- 1,404 tiles in `public/world/manifest.json`; `world.tiles` used by the minimap contains only currently loaded tiles (9 after a start in 003-integration.md:127).
- `LANDMARKS.length = 17`; 6 are labelled on the big map; `START_PLACES.length = 13`.
- `overview.png`: 1400×1517, 4,376,106 bytes; extent and projection as above.

## 2. Label-collision fix — what it achieves and what it costs

Original defect (pre-fix): `docs/agent-reports/089-ui-audit.md:65-68` (P2-3): overlapping labels on desktop and mobile. Fix under review: uncommitted diff to `src/ui/minimap.ts:90-100` (seen with `git diff -- src/ui/minimap.ts`).

Simulated the exact `drawBig` layout (`minimap.ts:80-100`) with real `ctx.measureText` widths for the 6 labels in headless Chrome canvas (one-off page with only a canvas; the app itself was not loaded):

| Canvas (CSS px) | Labels drawn | Skipped | Pre-fix intersecting pairs | Out-of-canvas |
|---|---:|---|---:|---:|
| 980×522 | 4 | Москва-Сити, Останкинская башня | 3 | 0 |
| 980×620 | 4 | Москва-Сити, Останкинская башня | 2 | 0 |
| 760×500 | 4 | Москва-Сити, Останкинская башня | 3 | 0 |
| 358×422 | 3 | Москва-Сити, Останкинская башня, Лужники | 3 | 0 |
| 328×422 (from 089) | 3 | same 3 | 3 | 0 |
| 300×400 (synthetic) | 3 | same 3 | 3 | 1 |

- After the fix: **0 label–label overlaps** at all tested sizes. PASS for the stated invariant.
- But suppression is blind to importance and order is array order: **Москва-Сити and Останкинская башня are never labelled at any tested desktop/mobile size** (they remain dots only). At mobile 3 of 6 labels vanish including Лужники. No alternate offsets/leader lines are tried; once placed, a label never moves.
- Root cause of the crowding: height-limited scale (`:82-84`). At 980×522 the drawn overview is only ~449 px wide inside a 980 px canvas (ox ≈ 266 px each side); at 980×620 ~539 px. No zoom/pan, no landscape-specific layout.
- Only 6 of 17 landmarks are ever drawn on the city map (`:95-96`); the legend says «ориентиры» without that qualification.
- Collision test ignores landmark dots (dots are drawn before the test and for skipped labels too), the player ring/arrow, and canvas edges — the last only matters for very narrow canvases (1 out-of-canvas label at 300×400).

## 3. Other limits / defects found
1. **Overview error is never retried (bug).** `onerror` at `minimap.ts:22` sets `loading=false` but leaves `this.overview = img` truthy; the guard `if (this.overview || this.loading) return` (`:21`) then blocks every later `ensureOverview()`. A transient failure pins the map to the water-only fallback for the session.
2. **No repaint on overview arrival.** `drawBig` is only painted at rAF, +900 ms, +2400 ms (`main.ts:84-87`); an `onload` firing later does not trigger a repaint. If the 4.4 MB PNG is still loading when the map is opened (preload starts only after landing, `main.ts:152`), the user sees the fallback until the map is reopened.
3. **Duplicate north marker.** HUD inserts `<span class="minimap-n">С</span>` (`ui.ts:112`, `style.css:91`, top 10 px / left 12 px) while `drawLocal` also paints «С» at (8, 14) (`minimap.ts:71`): two glyphs on the same spot.
4. **No tests at all for the map.** `tests/` contains coords, collision, player, collision-seam only. 003-integration.md:127 observed only that `#bigmap-canvas` exists after `openMap()` (no pixels/heading); 005-acceptance.md:47 marks minimap unverified. Nothing asserts the label fix, the `-yaw` arrow math, or the M open/close path.
5. **Local map performance/culling gap.** Road loops (`minimap.ts:53-60`) have no tile cull (green/water/buildings do, `:40-41`); every 110 ms tick re-walks 13 classes × all loaded tiles. Modest at 9 tiles, not measured. Map reads only loaded tiles, so after teleport edges are blank until streaming completes (acceptable but not stated).
6. **Build-bundle linkage unconfirmed by string search.** `dist/assets/index-EJ3D1QmM.js` does not contain literal `placed.some` (minified names). 003-integration.md:20 records a 15:31:42 rebuild after the 15:30:08 change, but I did not verify the fix in `dist` or observe a post-fix screenshot.
7. **Unverified in a real session by this review.** No browser app run, no screenshot after the fix, no measured heading from `getState`. Verdict rests on code + numeric simulation; 005 acceptance still lists ride/map as PARTIAL.

## 4. Recommendations (3, priority order)
1. **P1 — Stop hiding the two most iconic labels; use the unused width.** Give the 6 labels an explicit priority and try alternate offsets (above/left/below, leader line) before dropping; make the big-map canvas aspect follow the extent (or raise the 58vh cap at desktop) since 980×522 wastes ~266 px each side. Target: Москва-Сити and Останкинская башня labelled at 980 px, and at least dot-markers for the other 11 `LANDMARKS` (or fix the legend). Evidence: 4/6 desktop, 3/6 mobile drawn today; those two never drawn.
2. **P1 — Make the overview state retryable and repaint when it loads.** On `onerror` null `this.overview` (or replace the guard with a finished flag) so the next open retries; hook `onload` to a repaint callback while `ui.modal === "map"` (or let `openMap` subscribe to `onOverviewReady`). Also repaint on resize.
3. **P2 — Add deterministic map tests and remove the duplicate «С».** Extract the layout/collision pure part and test: projection inside extent, heading = `-yaw` for 0/90/180/270, no overlapping placed label rects at 328×422 and 980×522 with the expected priority, and the M-open/M-close state path; one cheap browser smoke at the end. Remove either `ui.ts:112` span or `minimap.ts:71` text; add view culling to the road loop; clamp the player marker when outside extent.

## 5. Evidence and commands
- Read: `docs/AGENT_BRIEF.md`, `CHECKPOINT.md`, `src/ui/minimap.ts` (full, 108 lines), `src/main.ts`, `src/ui/ui.ts`, `src/gameplay/input.ts`, `src/gameplay/player.ts`, `src/geo/coords.ts`, `src/style.css`, `public/world/manifest.json`, `src/data/landmarks.ts`, `docs/agent-reports/089-ui-audit.md`, `003-integration.md`, `005-acceptance.md`.
- `git diff -- src/ui/minimap.ts` → label-collision hunk; `git status --short` → minimap.ts modified, uncommitted.
- `NPM_CONFIG_CACHE=$PWD/.npm-cache npx tsx /tmp/bike073-measure.ts` (one-off script outside workspace): Playwright-headless Chrome, `page.setContent` with a single `<canvas>` + `ctx.measureText` for the 6 labels; simulation of the exact scale/placed-rect math for 6 viewport sizes. Measured widths: 106.6, 106.8, 70.1, 107.1, 109.9, 169.3 px. No app boot, no tile load, no screenshot.
- **Not run:** app Playwright E2E, `tsc --noEmit`, build, unit tests (none exist for minimap). No source files changed; only this report was written.
