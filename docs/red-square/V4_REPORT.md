# MISSION V4 — RED SQUARE: wave 1 report

**Date:** 2026-12-23 · **Baseline:** V3 HEAD `3b9e5af` (build `assets/index-Ck79Kcca.js`) · **After:** build
`assets/index-KSvqJVFc.js` · **Tests:** 159/159 pass · **Build:** green · **Captures:** 1440×900,
default quality (shadows + postfx + IBL) and low quality, 0 page/console errors, 0 m landing shift.

Plan and baseline gap analysis: [V4_PLAN.md](V4_PLAN.md). Baseline + after captures live under
`research/red-square/` (gitignored); committed evidence under [v4/](v4/).

## Evidence at a glance

| view | draw calls (before→after) | triangles | mean luminance |
|---|---:|---:|---:|
| start | 785 → 798 | 5.78 → 5.82 M | 130.2 → 134.7 |
| hero | 751 → 768 | 5.56 → 5.60 M | 131.3 → 124.9 |
| basil | 741 → 748 | 5.28 → 5.32 M | 125.0 → 117.8 |
| gum | 661 → 660 | 5.00 → 4.96 M | 137.3 → 151.7 |
| kremlin | 722 → 726 | 5.38 → 5.42 M | 136.3 → 140.7 |
| north | 725 → 742 | 5.42 → 5.49 M | 114.5 → 125.5 |
| mausoleum | 728 → 746 | 5.38 → 5.46 M | 123.7 → 126.0 |
| aerial (landing) | 744 → 761 | 5.53 → 5.58 M | 132.5 → 136.1 |

- Low-quality capture (`?quality=low`): 8/8 views, 0 errors, 221–339 calls, 2.55–3.27 M tris (see
  `research/red-square/v4-after-low/index.json`); no regression. Boot 5.9 s.
- Aerial/elevated survey (`tools/qa/v4-survey-check.mjs`, new QA-only `window.__bikeMoscow.survey`):
  satellite (360 m, pitch 58°, r=4) 523 calls / 5.02 M; elevated-north 694 / 6.27 M; elevated-south
  804 / 6.80 M; 0 errors. Committed: [aerial-satellite.png](v4/aerial-satellite.png),
  [aerial-elevated-north.png](v4/aerial-elevated-north.png), [aerial-elevated-south.png](v4/aerial-elevated-south.png),
  [aerial-cover-clean.png](v4/aerial-cover-clean.png).
- Before/after sheets: [v4-before-after-key.jpg](v4/v4-before-after-key.jpg) (start, gum, basil, kremlin),
  [v4-before-after-rest.jpg](v4/v4-before-after-rest.jpg) (hero, north, mausoleum, aerial),
  [contact.jpg](v4/contact.jpg).

## What changed (wave 1, six parallel scopes)

**Paving (`src/world/redSquare.ts`) — task-47.** 1024²/6 m sett map → 2048²/10 m (same ~19 cm scale but
4.88 mm/px); 88 variable-height courses with per-row irregular partition, x-drift, joint warp; warm-grey
granite palette; custom 12-level box-filtered mip chain with contrast fade (mip ≥2 is ~97% flat),
normalScale 0.85→0.60; 1024² macro overlay with grime/wear/dust and granite apron tint; GUM/St Basil
aprons + `pointInRedSquare` etc. preserved. Far-field moire mostly gone (FFT start y550 peak 281→116;
row sd y520 16.0→8.4; near setts unchanged), +0 tris/calls, +~50 MB texture memory and ~1 s tile-build
time (manual mip gen).

**GUM (`src/world/redSquareGum.ts`) — task-48.** 22 red awning canopies with pleated valances + 22 Russian
shop-name plaques + 66 lit vitrines + globe lamps; rusticated ashlar piers (352 blocks) and granite steps;
triple-light second-tier windows with colonnettes, carved hoods/crown bosses, pediment coat-of-arms;
reworked gold ГУМ sign; glass vaults raised to R 5.2 with denser ribs and 30 oculi; two projecting risalit
attics with green tent roofs; 10 crimson lamp-post banners; grime streaks. GUM tris 59,256→72,350
(<75k cap), 28 layers (+10 calls), footprint/height invariants unchanged.

**Light / sky / atmosphere (`src/render/{sky,atmosphere,postfx}.ts`) — task-49.** Sun lowered to ~20.3°
and warmed, tighter Mie halo (no blown-out white), rewritten multi-octave cloud field with directional
lit/shade sampling, deeper cloud shadows; afternoon hemi fill raised (hemi .70→.90, ambient .055→.072,
exposure 1.015) to keep the long afternoon shadows readable; per-preset shadow radius, tighter shadow
camera; filmic S-curve + warm WB + restrained unsharp + dither in the grade. No geometry/draw-call cost.

**Kremlin east wall + Spasskaya (`src/world/redSquareKremlin.ts`) — task-50.** 1024×512 brick map with
3-tone brick palette + lime mortar + grime, new brick normal map + vertex-colour weathering; white-stone
plinth/cornice/corbels; chevron white copings on re-spaced merlons; upper/lower slit loopholes; Spasskaya
clock dials (512² black face, gold Roman numerals, minute track, shaped hands, white bezel), kokoshnik
gables, belfry openings with bells/balustrade, white tent ribs, faceted star. Kremlin tris 267,284→277,444
(<280k budget); height/footprint invariants unchanged.

**St Basil's + south (`src/world/landmarks.ts` St Basil block; `src/world/redSquareSouth.ts`) — task-51.**
Red-brick tent (was green), white ribs/limestone rings; patterned onion domes (striped, pineapple,
lattice, copper); rosette medallions on kokoshnik tiers (152), narrower arcade arches, balustrade; gallery
tile bands; Mausoleum labradorite/red-granite lifted for legibility. St Basil own tris 63,820→66,616
(<80k cap); footprint/height unchanged.

**Historical Museum / north (`src/world/redSquareMuseum.ts`, `redSquareNorth.ts`) — task-52.** Warm red
brick canvas map + bump, weather streaks; hipped green roof + cresting; roofline kokoshnik gables, brick
pilasters/capitals, blind arcature, white window surrounds/hoods, 8-face belfry tiers with kokoshnik crowns;
Resurrection Gate arcature/dentils/colonnettes; Kazan Cathedral white surrounds/hoods/soft salmon palette.
Museum 37,284→56,324 tris, Kazan 17,488→20,932, gates 11,596→19,796 (caps respected).

**Survey QA (`tools/qa/v4-survey-check.mjs` + `main.ts` QA-only `survey()/endSurvey()`).** `window.__bikeMoscow.survey`
places a camera at height/heading/pitch and loads a larger tile radius; normal gameplay is untouched when
unused. Captures satellite and elevated frames reproducibly for V4.

## Honest read of the result

Improved and verified: the largest artificial cue (periodic sett moire) is greatly reduced; GUM now has
arcade depth, awnings and shopfronts; the sky/sun are no longer flat midday; the Kremlin wall has brick
relief, white trim and readable clock dials; St Basil's tent/domes/rosettes are closer to the real
cathedral; the north ensemble reads as a rich red-brick palace rather than a flat box.

Still clearly not photographic: human figures, trees and vehicles remain low-poly (separate later phases);
generic surrounding blocks / Moscow skyline are low-detail; material microdetail/weathering is procedural
canvas-level; the far paving now fades to a plain grey field (intentional anti-moire trade-off); no SSAO /
screen-space GI; lighting is still one directional sun + hemi rig. Next wave should target: low-poly
periphery/skyline, ambient occlusion/contact shading, per-material PBR weathering, and a dedicated aerial
exploration camera UI (the survey camera is QA-only for now).

## Commands

```bash
npm test                       # 159/159
npm run build                  # assets/index-KSvqJVFc.js
# capture (preview server at 127.0.0.1:4175 from current dist):
node tools/qa/red-square-check.mjs --tag=v4-after --quality=default --url=http://127.0.0.1:4175 --compare=v4-baseline-default
node tools/qa/red-square-check.mjs --tag=v4-after-low --quality=low --url=http://127.0.0.1:4175 --compare=v4-baseline
node tools/qa/v4-survey-check.mjs --tag=v4-after-aerial --url=http://127.0.0.1:4175 --quality=default
```

## Files changed

`src/main.ts` (QA survey camera), `src/render/{atmosphere,postfx,sky}.ts`, `src/world/{landmarks,redSquare,
redSquareGum,redSquareKremlin,redSquareMuseum,redSquareNorth,redSquareSouth}.ts`, tests: `redSquare.test.ts`,
`redSquareGum.test.ts`, `redSquareSouth.test.ts`, `stbasil.test.ts`; new: `docs/red-square/V4_PLAN.md`,
`docs/red-square/V4_REPORT.md`, `docs/red-square/v4/*`, `tools/qa/v4-survey-check.mjs`.
