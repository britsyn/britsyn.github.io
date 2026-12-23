# MISSION V4 — RED SQUARE: visual-fidelity plan (wave 1)

Lead: root agent · 2026-12-23 · baseline: V3 HEAD `3b9e5af`, build `assets/index-Ck79Kcca.js`,
`npm test` 155/155, `npm run build` OK.

## 0. Baseline evidence (captured, not assumed)

- 8 canonical views at 1440×900 on the V3 build: `research/red-square/v4-baseline/` (quality=low) and
  `research/red-square/v4-baseline-default/` (quality=default: shadows + postfx + IBL). Both index.json:
  0 page/console errors, landing shifts 0 m. Default run: 661–751 draw calls, 5.0–5.6 M tris; low:
  221–356 calls, 2.5–3.25 M tris.
- Clean cover-flyover aerial frame (UI hidden): `research/red-square/v4-baseline-aerial/cover-clean.png`
  and the cover frame with UI `cover.png`.
- Real references: `docs/red-square/references/` (aerial Kremlin/Red Square, St Basil, GUM,
  Spasskaya from Museum) + README §2/§3 target notes.
- Baseline contact sheets: `research/red-square/v4-baseline-default/contact.jpg`,
  `research/red-square/v4-baseline/contact.jpg`.

## 1. What looks artificial in the V3 baseline (ranked by frame impact)

1. **Paving** — every ground-level view is dominated by a repeating wavy moire/grid; setts read as an
   indoor brick floor. Real square: irregular warm-grey granite blocks, fine dark joints, light granite
   strips, subtle wear patches, no periodic bands at distance. (#1 defect: bottom 30–45% of frames.)
2. **GUM** — facade is flat cream; identical window stamps; arcade openings are dark rectangles without
   shop depth; no rustication relief, awnings/banners, or readable roof glass-vault silhouette; stone
   looks clean/new. (gum/start views).
3. **Light & sky** — clouds are blurry smears, sky gradient flat, no convincing sun-side warm light on
   the cream stone/brick; distances stay crisp (no aerial perspective); default image slightly washed.
4. **Kremlin wall & Spasskaya** — wall is one flat red tone; brick courses/mortar/relief barely read;
   white trim and merlons simplified; clock dial/numerals/hands small/flat; star/green tent lack detail.
5. **St Basil's** — silhouette and palette read, but dome patterns are graphic/flat, some pattern scale
   too large, white kokoshnik/gallery relief and brick detail simplified; close view still toy-like.
6. **Historical Museum / north ensemble** — far end reads as a small flat red block; ornament, roof /
   tent-tower silhouette and arch surrounds need modelling for the 100–200 m view.
7. **Aerial** — the harness 'aerial' frame is a landing-approach frame, not a true aerial; a dedicated
   clean cover-flyover frame is captured. Surrounding generic OSM boxes and flat lime-green Kremlin
   lawns reduce the aerial read. (Moscow city blocks are out of V4 scope beyond Red Square periphery.)

## 2. Wave-1 work (parallel, disjoint write scopes)

| Task | Scope | Objective |
|---|---|---|
| task-47 v4-paving | src/world/redSquare.ts | irregular granite setts, kill moire, photo colour/wear |
| task-48 v4-gum | src/world/redSquareGum.ts | arcade depth/shop lighting, rustication, roof vaults, lettering |
| task-49 v4-light | src/render/{atmosphere,sky,postfx}.ts | photographic afternoon light, sky/clouds, haze, grade |
| task-50 v4-kremlin | src/world/redSquareKremlin.ts | brick relief, trim, merlons, clock, star/tent detail |
| task-51 v4-basil | src/world/landmarks.ts (saintBasil only) + redSquareSouth.ts | St Basil detail/materials, Mausoleum legibility |
| task-52 v4-north | redSquareMuseum/North/Manezhnaya.ts | History Museum north ensemble ornament + silhouette |

Acceptance per change: tests green, build green, before/after screenshot of the affected canonical views at
quality=default, no material perf regression (keep within ~750 calling / 5.6M tris budget for default),
deterministic output, no unlicensed assets. Lead integrates, re-captures all 8 views, compares against
the real references and decides what ships.

## 3. V4 evaluation lenses

- Ground: start, hero, basil, gum, kremlin, north, mausoleum (same fixed viewpoints as README §1).
- Aerial/elevated: clean cover-flyover frame (`v4-aerial/`), landing-approach frame.
- Against real photos: README §3 checklist + the four references.
- Never declare success on build/tests alone; only after reading the after screenshots.

## 4. Planned later waves (not in this first pass)

- Per-surface PBR/weathering pass (brick, white stone, granite, gold leaf, patinated copper).
- Dedicated aerial survey evidence at matching orbit times; optional aerial/elevated camera mode.
- Surrounding historical frontage polish (Middle Trading Rows / Nikolskaya / Varvarka edges) if time.
- Final independent visual critic pass + docs/red-square before/after report + msgboard screenshots.
