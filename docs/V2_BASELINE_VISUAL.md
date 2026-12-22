# V2 BASELINE VISUAL EVALUATION — 25 LOCATIONS

**Task:** `task-22` · **Agent:** baseline-visual · **Date:** 2026-12-22 · **Status:** COMPLETE (baseline evidence only; no source/graphic code was changed).

Authority: [MASTER_GOAL_V2.md](../MASTER_GOAL_V2.md) §5 *Visual quality control* (25 locations, ground-level bicycle view + elevated view where practical, real browser with hardware acceleration; inspect the actual rendered images).

---

## 1. What was captured

| Item | Value |
|---|---|
| Locations | **25 / 25** from MASTER_GOAL_V2 §5, in the mandated order (01–25) |
| Shots | **50 PNGs**: 25 ground + 25 elevated, all **1440×900** |
| Missing locations | **none** — every location has both a ground and an elevated shot |
| Missing elevated views | **none** |
| Blank / suspect shots | **0** (luminance std-dev floor 4; all 50 pass) |
| Console errors / page errors / failed requests | **0 / 0 / 0** |
| Total image bytes | 40,133,963 (~38.3 MiB) |
| Baseline index | [research/visual_v2/baseline_index.json](../research/visual_v2/baseline_index.json) |
| Notes source | [research/visual_v2/baseline_notes.json](../research/visual_v2/baseline_notes.json) (merged into the index) |
| Contact sheets | [contact_ground.png](../research/visual_v2/contact_ground.png) · [contact_elevated.png](../research/visual_v2/contact_elevated.png) |
| Local gallery (actual screenshots + notes) | [research/visual_v2/baseline/index.html](../research/visual_v2/baseline/index.html) |
| Capture script | [tools/qa/visual-suite-v2.mjs](../tools/qa/visual-suite-v2.mjs) |

**Build under test:** served `assets/index-CGB0d1Ed.js` (matches `dist/index.html`), JS sha256 `8c56617a6a110216278a169eb75412a6db9945ac98990ff8c40e5d3ba3aa8ee6`, HTML sha256 `9e3c1cf4c637fb8f5ef6f82267175f99f7138b67051b11b2ac261187c888cb85`.

**Hardware GPU (required, verified):** `ANGLE (Apple, ANGLE Metal Renderer: Apple M2, Unspecified Version)` · vendor `Google Inc. (Apple)` · headless system Chrome 158.0.8127.37 · Apple M2 · macOS arm64. **No SwiftShader flags were used** (`--no-sandbox --enable-webgl --ignore-gpu-blocklist --enable-precise-memory-info`), and the script refuses a software renderer unless explicitly overridden with the non-default `--allow-software`.

**Conditions (consistent for all 50 shots):** `http://127.0.0.1:4173/?quality=low` (the same low preset as the existing QA visual baseline), 1440×900, DPR 1, reducedMotion reduce, locale ru-RU, app default afternoon time, first-person bicycle camera, HUD hidden for the screenshots with a runtime-injected CSS rule (`#ui { display: none !important; }` — no source change). Low quality means no shadows and pixel-ratio 1: the images deliberately show the flat, unshadowed baseline, and before/after comparisons must use the same quality.

## 2. Method (reproducible)

```bash
node tools/qa/visual-suite-v2.mjs                       # all 25 -> research/visual_v2/baseline/
node tools/qa/visual-suite-v2.mjs --only=14,16,24       # recapture a subset; merges into index
node tools/qa/visual-suite-v2.mjs --tag=after-fix       # another suite -> research/visual_v2/after-fix/
node tools/qa/visual-suite-v2.mjs --skip-elevated | --quality=default | --url=...
```

For each location the script calls the app's public QA API only: `window.__bikeMoscow.teleport(lat, lon, heading)` and `setView('first')`.

- **Ground shot** — after `teleport` resolves and `getState().phase === 'ride'`: wait until `getStats().pending === 0 && queued === 0`, then 900 ms settle, 2 rAF, 150 ms, then a 1440×900 PNG screenshot. The HUD is hidden by the injected CSS; `getState()` is recorded in full.
- **Elevated shot** — captured immediately after `phase === 'landing'` is observed during the same teleport: this is the app's own landing-approach pose (camera ≈245 m above the target at ~490 m stand-off, FOV 51), before it interpolates down to eye level. No camera hack or source modification. Because the approach descends over 2.3 s, the frame is captured roughly 0.5–2.2 s into it, so altitude varies between locations (see `screenshotMs` per shot). It is an elevated district view, **not** a framed landmark portrait, and the camera is always SW of the target.
- The ground view is the requested *ground-level bicycle perspective*; **no separate third-person or architectural-perspective shot was captured** (the §5 wording lists three perspectives; this pass delivers the bicycle ground view + elevated).
- **Missing time-of-day variants:** sunrise, sunset and night were **not** captured in this baseline pass (afternoon default only). They are listed as not covered, not silently dropped.
- **Determinism:** coordinates/headings are fixed, but traffic, pedestrians, water, clouds and exact landing altitude are live. Pixel hashes vary between runs — compare frames by eye (the index stores sha256, luminance and std-dev as evidence only).

Viewpoint selection: curated `START_PLACES` where they worked; otherwise road/path centrelines and building/green statistics read from `public/world/tiles` (e.g. courtyard = green-polygon centroid with 13 style-2 blocks within 70 m; modern district = Malaya Semyonovskaya in tile 5_-4 with 112 style-3 buildings). Exactly two locations landed displaced by safe teleport: **03 Kremlin Embankment 15.0 m** and **08 Moscow City 67.5 m**; both are recorded in the index (`shiftM`, `requested` vs `landed`).

## 3. Per-location verdicts (all images inspected)

Every one of the 50 PNGs was inspected on the two contact sheets and the full-size spot checks; per-shot notes (ground, elevated, verdict) are in the index and the gallery. Short form:

| # | Location | Ground | Elevated | Verdict |
|---:|---|---|---|---|
| 01 | Red Square | GUM arcade left, Kremlin wall + Spasskaya right, St Basil's centre; empty paving | Kremlin/Red Square/GUM/Zaryadye read clearly | **GOOD** |
| 02 | Saint Basil's | Cathedral readable but small (~129 m); blank paving foreground | Same aerial cluster as 01 | PARTIAL |
| 03 | Kremlin Embankment | River left, wall + towers right, bridge ahead | Kremlin wall, river, bridge | **GOOD** (15 m shift) |
| 04 | Tverskaya Street | Wide avenue, lamps, lane dashes; flat facades, no traffic | Straight avenue through dense blocks | PARTIAL |
| 05 | Bolshoi Theatre | White colonnade + pediment centred (columns visible) | Theatre hard to identify from air | **GOOD ground** / weak air |
| 06 | Old Arbat | Pedestrian street, low-rise facades; no people, shops, lamps | Arbat quarter roofs/street pattern | PARTIAL |
| 07 | New Arbat | Book-house slabs both sides; lane markings partial | Avenue and slabs stand out | PARTIAL |
| 08 | Moscow City | Glass cluster across the river; tops clipped; 67.5 m shift | Towers clipped at left edge | **GOOD ground** / cropped air |
| 09 | Gorky Park | **Almost entirely empty lawn + skyline** | River bend, green park mass | **WEAK ground** |
| 10 | Zaryadye | **Flat lawn + one tree; no bridge/river/paths** | Green wedge, river, bridge | **WEAK ground** |
| 11 | MSU | Tower left of centre, spire near top edge | Tower clipped at left edge; sports field | PARTIAL |
| 12 | Vorobyovy Gory | Paved park path + skyline; no river/MSU in frame | Luzhniki bowl, river, road interchange | **WEAK ground** |
| 13 | VDNKh | Gate arch visible but small at distance | Avenue/pavilion axis, green grounds | PARTIAL |
| 14 | Ostankino | White tower clearly centre-frame above blocks | Tower, park, pond, blocks | **GOOD** |
| 15 | Luzhniki | Grey ribbed arena drum + rim on grass; empty foreground | Stadium bowl, river, roads | PARTIAL |
| 16 | Patriarch's Ponds | **Lawn at the pond's edge — no water visible** (water exists in tiles and in the aerial) | Small blue pond visible | **WEAK — baseline defect** |
| 17 | Kitay-Gorod | Wide avenue + lamps/trees; place label «Новая площадь»; not dense old fabric | Dense blocks + open square | PARTIAL |
| 18 | Chistye Prudy | Street corridor on Мясницкая; pond not in frame | Pond + boulevard ring | PARTIAL |
| 19 | Soviet courtyard | Panel block + wide road; **no enclosed courtyard, no yard detail** | Soviet residential district, river top | **WEAK** |
| 20 | Modern residential | Park lawn/trees; no distinctive modern massing | Mixed blocks, no clear modern complex | **WEAK** |
| 21 | Major intersection | Tverskaya × Garden Ring junction; **large floating Cyrillic street label**; no signals/traffic | Multi-lane junction + boulevard corners | PARTIAL |
| 22 | Residential street | Symmetrical corridor of Soviet residential blocks + lamps | Long avenue, repetitive flat roofs | **GOOD** |
| 23 | Forest park | **Wide empty lawn, tiny sparse trees** (tile 3_-5: 234 tree instances) | Sokolniki green park, radial paths, pond | **WEAK ground** |
| 24 | River bridge | Нагатинский мост mid-span; river visible both sides, lamps, lane dashes | Bridge + metro bridge across the Moskva | **GOOD** |
| 25 | Peripheral district near MKAD | Tall apartment rows both sides; no MKAD cue in frame | Vast block grid; MKAD not in frame | **WEAK** |

## 4. Honest findings — what this baseline does and does not evidence

### Locations that are visually missing or inadequate at ground level
- **09 Gorky Park** — empty lawn, skyline only; no park features visible at the start point.
- **10 Zaryadye** — flat lawn and one tree; no floating bridge, river, paths or pavilion.
- **12 Vorobyovy Gory** — generic park path; neither river nor MSU visible in the ground frame (the elevated frame shows Luzhniki/river instead).
- **16 Patriarch's Ponds** — **no pond water is visible from the pond's western edge**, although water polygons exist in tile -2_-1 and the small pond appears in the elevated shot. This looks like a ground-level water-surface defect (occlusion / rendering) and should be checked before any graphics pass.
- **19 Soviet courtyard** — the chosen green centroid yields a roadside panel-block view, not an enclosed yard; no benches/playground/entrance detail. A second central candidate produced a wall close-up.
- **20 Modern residential district** — park lawn/trees; no distinguishable modern tower/plate massing in either view.
- **23 Forest park** — wide empty lawn with a sparse line of trees (234 tree instances in the tile); no canopy or forest feel from the ground.
- **25 Peripheral district near MKAD** — coordinate-only claim; no MKAD, forest or low-rise periphery cue in frame.

### Other visible baseline defects worth tracking
- **Floating Cyrillic street label** at the Tverskaya / Garden Ring intersection (21) — large label over the roadway, not anchored to a plate.
- **Small text and fine facade detail are illegible** in most ground views; facades are flat window grids (low-quality preset, no shadows).
- **No people or cars** appear in any of the 50 frames (pedestrian/traffic systems exist, but none are visible here); streets and squares mostly read as empty.
- **Water reads as flat sky-blue with repeating highlights** (03, 24, aerial views); no Fresnel/reflection feel in these low-quality frames.
- **Elevated frames are landing-approach flybys**, mostly at roughly 100–245 m, always from the SW, and vary in altitude/framing (e.g. 11 MSU tower clipped, 08 towers cut); they are context views, not composed landmark portraits.
- **Roofs are mostly uniform dark planes**, including the large GUM/Kremlin-area roofs.
- **13 VDNKh gate is small** from the sampled viewpoint; 11 MSU is off-centre/clipped; 14 tower lacks deck detail at 450 m.

### Not captured in this pass (explicit gaps, not failures)
- Sunrise, sunset and night variants (afternoon default only).
- Default-quality (shadowed / DPR 1.75) versions; only `?quality=low` was captured, consistently.
- A separate third-person or dedicated architectural-perspective shot.
- Any moving-cyclist / ride-motion frame; all shots are stationary after teleport and settle.
- Cloud/water/traffic animation variants; single frame per view.

## 5. Files written (task-22 scope only)

- `tools/qa/visual-suite-v2.mjs` — capture + metrics + note merge + gallery generator.
- `research/visual_v2/baseline/01_red-square_ground.png` … `25_peripheral-mkad_elevated.png` — 50 PNGs, 1440×900.
- `research/visual_v2/baseline/index.html` — local gallery of the actual screenshots with notes.
- `research/visual_v2/baseline_index.json` — schema `bike-moscow/visual-v2-baseline@1`: build, environment, methodology, summary, 25 `locations` (requested/landed/shiftM/state/stats/ground/elevated/notes) and a flat 25×2 `shots` list.
- `research/visual_v2/baseline_notes.json` — per-location notes (ground/elevated/verdict), merged into the index.
- `research/visual_v2/contact_ground.png`, `contact_elevated.png` — 5×5 contact sheets used for the inspection.
- `research/visual_v2/_make_contact.py` — contact-sheet helper (Pillow).
- `docs/V2_BASELINE_VISUAL.md` — this report.

**Nothing else was modified.** No renderer, graphics, source, data or existing working system was changed. `git status` should show only these paths for this task.

## 6. Verification / evidence

- `node tools/qa/visual-suite-v2.mjs` → 25/25 ground, 25/25 elevated, 0 missing, 0 blank, 0 page/console errors, 0 failed requests; boot 13.3 s; GPU `ANGLE Metal Renderer: Apple M2`; served build matched dist (`index-CGB0d1Ed.js`).
- `pngMetrics` (minimal PNG decoder) recorded `meanLuminance` and `luminanceStdDev` for every shot; blanks would be flagged at sd < 4 (none). These are sanity signals only — verdicts above come from viewing the images.
- `research/visual_v2/contact_ground.png` (1920×1330, 5×5) and `contact_elevated.png` (1920×1330, 5×5) were reviewed via `read_image`; 01, 16 and 24 were also opened full-size.
- The index's `captureLog` records `bootMs`, page errors, console errors and failed requests.

**Bottom line:** the 25-location baseline exists, is complete at 50/50 images, and is honest: 8 of 25 ground views are recognised as weak/missing (09, 10, 12, 16, 19, 20, 23, 25); the single clearest product defect to investigate is the missing pond water at Patriarch's Ponds (16). Time-of-day variants and default quality were not captured.
