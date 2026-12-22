# Agent 088 — Landing and Bicycle Transition review

**Status: COMPLETE (resumed on final build B7Td6Qks).** No source edits. Landing tested twice: Красная площадь via the cover CTA, then Зарядье via HUD → menu → «Выбрать другое место» → place card. Evidence: `docs/agent-reports/088-shots/`.

## Conditions
- Build `index-B7Td6Qks.js`, 1440×900, DPR 1, `?quality=low`, headless Chrome, `--no-sandbox`; WebGL renderer **ANGLE (Apple, ANGLE Metal Renderer: Apple M2)**. No SwiftShader flags.
- Cold boot to `.cover`: **5,898 ms**. FPS after settle sampled 51–60.
- Timing probe = a parallel requestAnimationFrame tick recording `getState().phase` per frame plus a MutationObserver on `#ui-shell`; screenshots via Playwright (long timeout). All times are ms of `performance.now()` within one page (frame timestamps ± one frame).

## Timing (measured)
| | Красная площадь (from cover) | Зарядье (from ride) |
|---|---:|---:|
| Configured duration (`main.ts:200`) | 2.75 s | 2.30 s |
| Click → phase `landing` (first frame) | 11 ms | 505 ms (landing set 3 ms after click; rAF stalled ~0.5 s) |
| First `landing` frame → first `ride` frame | **2,750 ms** | 1,750 ms (see note) |
| Click → first `ride` frame | **2,761 ms** | **2,255 ms** |
| Mid snapshot after click | 1,020 ms → phase `landing` | 1,012 ms → phase `landing` |
| Mid screenshot request / arrival | t=+1.03 s / HUD at +2.76 s | t=+1.02 s / HUD at +2.26 s |

- The click→ride spans match the two configured values (2.75 s from cover, 2.30 s from ride) within one frame plus the loading stall. In the Зарядье run the first animation frame came 0.5 s after `landing` was set (tile build blocked the main thread), and `animDt` includes that elapsed time, so the first `landing` frame seen was late but arrival still occurred at ~2.26 s. The 2,750 ms figure is exactly the configured cover duration.
- MutationObserver stamps are delayed while the main thread is blocked (e.g. Red Square loader logged at +535 ms although the phase frame was already `landing` at +11 ms); rAF transitions above are the timing authority.

## Visual / copy / flash
- **Mid (~1 s)**: `.landing-reveal` text is `ПРИЗЕМЛЯЕМСЯ` + `Красная площадь` / `Зарядье`; screenshot `088-red-square-mid-1s.png` (aerial, full city) and `088-zaryadye-mid-1s.png`. Luminance of the Red Square shot matches the screencast frame at ~1.08 s after click.
- **Loader copy**: `Летим: <name>…` (seen briefly, 3–11 ms in DOM). **Arrival HUD**: `#hud-place-name` = Красная площадь / Зарядье; speed 0 км/ч; minimap and hints present (`088-red-square-arrival.png`, `088-zaryadye-arrival.png`).
- **No flash**: 167-frame CDP screencast of the Red Square landing (−182…+3,268 ms): mean luminance 87.0–149.9 / std 43.5–72.4 (0–255); no frame >200 or <20; only abrupt change is cover 87 → aerial 131 at +268 ms (the intended reveal; loader barely rendered). DOM label never became BLANK (`cover → loader → landing → hud`); `blankCount` probe 0. Luminance data: `088-screencast-luminance.json`. No camera jump: frame before/after the HUD swap shows the same view (only HUD draws).

## Camera clipping check
- Analytic walk of the full eased path (4001 samples): minimum height above terrain = **1.68 m, exactly at the final eye point**; **0 samples penetrated any tile building volume** (terrain + building h). Nearest building edge to final camera: Красная площадь 29.8 m (Mausoleum), Зарядье 84.8 m.
- Red Square path crosses the Kremlin wall footprint at e≈0.839 at y=193.8 vs wall top≈168.4 → ≈25.4 m clearance; nearest simulated Kremlin tower surface 39.7 m. No near-plane cut or void in the mid/arrival shots or the 1.8/2.0/2.2 s approach frames (also saved as `.jpg`).
- Caveat: non-tile procedural landmark interiors were checked only against wall/tower approximations and the screenshots, not exhaustively. No clipping was observed.

## Race conditions (confirmed + static)
1. **CONFIRMED — concurrent requests are silently dropped.** Same task: `go('bolshoi'); go('zaryadye')` → final place `Театральная площадь`; the second promise resolved after **2 ms** (p2At 24661 vs t=24659) and never took effect. `go('zaryadye')`, then `teleport(moscow-city)` 52 ms later while phase `landing`: teleport promise resolved same ms (27552 → 27552), final place stayed `Зарядье`. Cause: `beginAt` guard `if (phase==='wait'||phase==='landing'||phase==='boot') return;` (main.ts:181). UI paths prevent this, but debug/API callers get a resolved promise for a request that did nothing.
2. **CONFIRMED — URL deep-link race.** With `?lat=55.82628&lon=37.63761&h=0` and an immediate cover CTA click, final place = `Красная площадь` (control without the click = `ВДНХ`). The 650 ms `setTimeout(beginAt)` is lost if the user starts sooner; no feedback.
3. **Static** — no try/catch around `await world.ensureLoadedAround(...)` (main.ts:185): a rejection would leave phase `wait` forever (loader, input disabled). Not observed.
4. **Static** — `landing.cancel()` (main.ts:183) is unreachable: the guard already returns while a landing is active. Dead defensive call.
5. **Static** — landing path has no terrain/occlusion test in `LandingTransition.update`; not a defect here (analytic check passed) but a risk for other places. `landingDoneResolve` single slot is safe only because of the phase guard.
- **Double-click** (genuine `page.mouse.dblclick` on the cover CTA): one landing only — DOM events `cover → loader → landing → hud` once, phase transition `cover → landing → ride` once, final place `Красная площадь`, blankCount 0. No duplicate/re-entrant landing.

## Files
- `088-shots/088-cover.png`, `088-red-square-mid-1s.png`, `088-red-square-arrival.png`, `088-zaryadye-mid-1s.png`, `088-zaryadye-arrival.png`, `088-red-square-approach-{1.8s,2.0s,2.2s}.jpg`, `088-screencast-luminance.json`.
- Temporary scripts/data (not deliverables): `/tmp/088-landing-test2.mjs`, `/tmp/088-landing-test3.mjs`, `/tmp/088-screencast.mjs`, `/tmp/088-run-*.json`, `/tmp/088-clip-check.mjs`, `/tmp/088-kremlin-prox.mjs`.

**Evidence summary:** GPU Metal run, 2 starts captured at ~1 s + arrival, durations 2.76 s / 2.26 s (configured 2.75 / 2.30), copy correct, 167-frame flash scan clean, no clipping found, double-click safe; 2 confirmed request-drop races (API/teleport; URL timer). No source changes.