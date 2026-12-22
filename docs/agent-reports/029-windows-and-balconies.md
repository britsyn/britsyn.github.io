# Agent 029 — Windows and Balconies (Buildings and Architecture)

**Role:** 029 — Windows and Balconies. Owned file: `src/render/facadeMaterials.ts`.
**Method:** static source read + all-tile data scan (1,404 tile JSONs). No source edits, no browser/Playwright run, no screenshots, no tests run. Visual quality claims below are derived from the drawing code, not eyeballed in the app.
**Date:** 2026-12-22. Only this report was written.

## Verdict: PARTIAL

- **Windows — PARTIAL (texture-level only).** All 8 styles get a repeating 4×4 window texture; but every style is forced onto a 3.0 m / 3.0 m grid, 97.1% of buildings end mid-window-row at the roof, and there is no ground-floor band.
- **Balconies — MISSING.** No balcony geometry, no balcony data, no balcony field. The only reference is one 48×11 px dark strip painted in the Soviet (`style 2`) texture on alternating cells — not a balcony in silhouette, not a railing, not depth, not present in any other residential style.
- Acceptance in AGENTS.md ("Window pattern repeats; residential styles distinguish balconies"): the window half is partly met; the balcony half is not met. Overall **PARTIAL**.

## 1. What is actually implemented

### 1.1 Window textures (8 style variants)

- `STYLE_NAMES` = historic, stalin, soviet, modern, industrial, civic, church, glass — `src/render/facadeMaterials.ts:4`; per-style tint palettes `:6–15`.
- `facadeTexture(style)` draws one 256×256 canvas per style (`facadeMaterials.ts:38–125`); materials are lazily cached per style `:127–137`. Base is near-white `#efede7` `:42` because per-building vertex tint supplies colour; shared `windowFill` `:43–53` draws pane `#45535b`, 4 px frame, 2 px mullion, glint, 3 px sill shadow.
- Per-style window designs: historic sash + floor bands `:54–60`; Stalin larger windows + pilaster bands `:61–69`; Soviet wide windows + panel seams `:70–76`; modern glazing panels `:77–84`; industrial 30×26 px windows `:85–94`; civic arched `:95–100`; church arched in pairs `:101–109`; glass curtain wall `:110–118`.
- **4×4 window cells per 256 px tile.** UV mapping uses a 12 m period: `u = uOffset + cum/12`, `v1 = h/12` at `src/world/tileGeometry.ts:269`. Result: **3.0 m bay pitch and 3.0 m storey pitch for all 8 styles** (16 window cells per 12×12 m facade area).
- Per-building deterministic horizontal phase `uOffset = hash32(…) % 1000 / 125` at `tileGeometry.ts:263`, with `cum` accumulated around the footprint ring `:265–275`; tint from `pickBuildingTint` `facadeMaterials.ts:26–29`, applied `tileGeometry.ts:262`, `:270–273`.
- Repeat: `RepeatWrapping` both axes, `SRGBColorSpace`, `anisotropy = 4` at creation (`facadeMaterials.ts:119–124`); at runtime up to 8 via `setFacadeAnisotropy` `:139–142`, called at `src/main.ts:269`. 8 textures × 256² RGBA ≈ **2.0 MiB raw** (+ mip chain, estimated ~2.8 MiB).
- One merged wall mesh per style present per tile (`wallBatches`, `tileGeometry.ts:253`, built `:297–299`), so up to 8 wall draws per tile. Material: `MeshStandardMaterial`, roughness 0.92 / metalness 0 for all but glass (`:132–133`); glass gets roughness 0.28, metalness 0.3, envMapIntensity 0.6. There is **no normal map, no roughness map, no emissive map, no window geometry/mullions, no door or shopfront band**.
- Window cells are identical within a style: no lit/unlit variation, no per-window randomisation, no emissive map in `getFacadeMaterial` (`:132`), so the night preset cannot light windows from this material.
- Industrial (32,671 buildings, 16.4%) is *not* sparse: it uses the same 4×4 grid at 3 m pitch, only with smaller 30×26 px panes.

### 1.2 Vertical alignment defects (measured)

A Node scan of all 1,404 tile JSONs (198,951 buildings) gives:

| Check | Value |
|---|---:
| Buildings with `h % 3` outside ±0.05 m (top window row cut mid-row by `v1 = h/12`) | **193,215 / 198,951 = 97.1%** |
| Buildings ending cleanly on a 3 m boundary | 5,736 (2.9%) |
| Buildings with `h < 3 m` (less than one storey) | 249 |
| Footprint perimeter (sum) | ~22,420 km |
| Perimeter × height (nominal facade area) | ~608.6 million m² |
| Implied window cells at the 9 m² grid | ~67.6 million (derived, not counted in DOM) |

- `h` is clamped 3–360 m (`tileGeometry.ts:260`); because the texture starts at `v0 = 0` at `bottom = gY − 0.55` `:261`, the top row is sliced wherever height is not a multiple of 3 m (97.1%).
- Ground row: the wall starts at `gY − 0.55`; the style-2 window sill is at 8 px = 0.375 m above bottom (`facadeMaterials.ts:74`, 64 px = 3 m) → **gY − 0.175 m**, i.e. the lowest window row is partly buried; same for other styles (sill offsets 7–9 px). There is no plinth/storey band and no door/shop panel.
- Terrain is sampled once at the footprint centroid (`tileGeometry.ts:260`), so on sloped sites the whole ring's window rows can sink/float relative to local ground.
- Seam check: window quads stay inside their 64 px cell (e.g. x 17–47), so the 256 px repeat boundary has no window cut; styles 2/5 start a 2 px band at x=0 and style 3 fills to y=64, all relying on wrap. **Not pixel-verified.**

### 1.3 Balconies

- `grep -rniE 'balcon|лодж|балкон' src docs` → **0 matches**. No balcony/loggia geometry, count, or house number is created anywhere.
- Tile schema is `v, tx, tz, size, buildings, roads, water, green, trees`; building fields are only `p, h, s, n` (keys verified across all 1,404 tiles via scan). **No balcony flag exists in the data.**
- The only balcony-like element is in the Soviet texture: `facadeMaterials.ts:75` — inside the `(c+r) % 2 === 0` cells it draws a 48×11 px dark rectangle `rgba(46,58,54,.45)` with a light 2 px outline at y = 40–51 px. That is **2.25 m wide × 0.52 m tall** sitting 1.875–2.39 m above the storey base. It is flat paint: no depth, slab, railing, shadow, or variation; with the arbitrary `uOffset` it can be cut by a building corner. It could just as easily read as a sill/AC band.
- No other style has any balcony marking (modern 21,139; historic 10,185; Stalin 918; civic; industrial; church; glass). So only style 2 = **123,439 buildings (62.0% of 198,951)** carries the strip.
- Note: the only modelled window geometry in the codebase is on hand-built landmarks (`src/world/landmarks.ts:315–330`, `addArchedWindow` / `addWindow`); those too have no balconies and are outside the general building facades.

### 1.4 Data counts (authoritative)

`data/processed/stats.json` → `buildings.byStyle` (same values in `public/world/manifest.json` → `buildingsByStyle`): historic 10,185 · Stalin 918 · soviet 123,439 · modern 21,139 · industrial 32,671 · civic 9,670 · church 878 · glass 51 · **total 198,951**. Height source: 3,085 measured / 195,866 inferred (`data/processed/stats.json`).

### 1.5 Evidence / limits

- Read: `src/render/facadeMaterials.ts` (all 196 lines), `src/world/tileGeometry.ts:230–330`, `src/main.ts:269`; scanned all 1,404 `public/world/tiles/*.json` in Node for key sets, perimeter, height mod 3; read `data/processed/stats.json`, `public/world/manifest.json`.
- Not run: browser/Playwright, screenshots, `tsc`, any test. No test covers facades.
- Static conclusions about what the texture looks like at distance are inferences; a screenshot spot-check (e.g. a Soviet panel district 55.690,37.745 from report 018) is still needed.

## 2. Top recommendations (priority order)

1. **P1 — Build real balcony geometry for Soviet panel blocks (and a seeded subset of modern).** In the building loop (`tileGeometry.ts:265–276`), for style 2 and some style 3, emit per-bay balconies: ~2.4 m wide, 0.9 m deep slab (0.15 m thick) + 0.9–1.0 m railing (2–3 quads) + a dark recess panel, at 0.9 m above each storey base. Select bays/floors with `hash32(tx,tz,index)` (same parity idea as the strip), skip ground floor, cap at ~16–24 per building; append to one merged per-tile `Batch` (a new `balconyBatch` => +1 draw/tile, or merge into the wall batch) to avoid draw-call growth. Delete the painted 48×11 px strip at `facadeMaterials.ts:75` once geometry exists. This is the only way to satisfy "residential styles distinguish balconies"; style 2 alone is 62% of the building stock.
2. **P2 — Floor-align the window grid per style; stop clipped/buried rows.** Replace the universal `v1 = h/12` (`tileGeometry.ts:269`) with a per-style storey table (e.g. soviet 2.8 m, historic 3.8, stalin 3.6, modern 3.3, industrial 4.5, civic 4.2, church 4.5, glass 3.8), `rows = floor(h/storey)`, `v1 = rows*storey/12` and offset `v0` by the remainder so the top ends on a floor band; add a 3.5–4 m ground-floor band with shopfront/door rather than a window row buried 0.175 m below `gY`. Also sample terrain per wall vertex instead of centroid (`:260`). Pure UV maths, no extra texture memory.
3. **P3 — Add cheap window variety and night lighting.** All cells are identical and there is no emissive map (`facadeMaterials.ts:132`). Generate 2–3 256² variants per style (same canvas code path, chosen by `hash32(tx,tz,index)`) and add an emissive lit-window pattern for the night preset (or a shared night emissiveMap); make industrial genuinely sparse (wide blank piers, 6–9 m bay) instead of its current 4×4 grid. Extra texture cost ≈ 1–2 MiB raw at 256²; reuse the existing material cache.

---
*Evidence line: static read of facadeMaterials.ts / tileGeometry.ts / main.ts; all-1404-tile Node scan (198,951 buildings: 193,215 ≠ 3 m-aligned heights, 22,420 km perimeter, 608.6e6 m² facade); balcony grep = 0 hits; no source edits; only this file written; no browser or tests run.*
