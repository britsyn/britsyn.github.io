# 022 — Pre-Revolutionary Moscow Architecture (style 0) audit

**Date:** 2026-12-22 · **Agent:** role-022 · **Scope:** style 0 (historic) only
**Method:** read-only code/data audit. Parsed all 1,404 `public/world/tiles/*.json` in Python; distances from the world origin `ORIGIN` (55.7558, 37.6173, `src/config.ts:2`, near the Kremlin). No browser/Playwright run, no build or tests, no source edits; only this report was written.

## Verdict: PARTIAL

Acceptance "Historic style applied to central core" is **PASS** mechanically: the style exists, is fully wired end to end, and 97.7% of its buildings lie inside the 3 km core. **Fidelity is the gap**: one generic warm window-grid texture, no material split, ground floor, ornament, or historic roof language. **Overall: PARTIAL.**

| Area | Verdict | One-line evidence |
|---|---|---|
| Style code, classification, render path | PASS | 10,185 style-0 buildings; classifier + wall batch + material all wired |
| Central distribution | PASS (mechanical) | 9,953 / 10,185 (97.7%) inside 3 km; 76.7% of all inner buildings |
| Historic facade material | PARTIAL | 10 warm tints + one 4×4 window grid; no brick/stucco split |
| Historic-specific architecture | MISSING/GAP | plain extrusion, flat roof; no shopfronts, ornament, roof type, courtyards |
| Assignment provenance | GAP | 3 km radius blanket-default with hard boundary; no style-source field |

## 1. What is actually implemented

### 1.1 Schema and classification

- `tools/geo/buildings.py:3-9` defines codes 0–7; style 0 is "historic". `src/render/facadeMaterials.ts:4` names it `'historic'`; `tools/geo/build_world.py:44` imports `classify_style` and calls it at `:498`.
- Rule order in `buildings.py:84-128`: religious→6, industrial→4, civic→5 (`:91-96`), `HISTORIC_BUILDINGS` types (`historic/mansion/ruins/palace/castle/manor`)→0 (`:57, :97-98`), then explicit year: ≤1917→0, ≤1955→1, ≤1994→2, else 3 (`:100-108`), glass+≥10 levels→7 (`:110-113`), then **inside 3 km →0** (`:16` `CENTRAL_RADIUS_M=3000`, `:115-118`), then outer defaults apartment→2, office etc.→3 (`:120-128`).
- Note the precedence: functional tags beat year, so a pre-1917 theatre, museum, hospital, church or factory is coded 5/6/4, not 0. `classify_style` receives the building's world centroid (`build_world.py:498`).
- Output record is only `{p, h, s}` (`build_world.py:563`); style source/reason is not stored. `style_counts` is aggregated at `:569` into `data/processed/stats.json:39-48`.

### 1.2 Count and central distribution (recomputed from all tiles)

`stats.json` and the tile sum agree exactly: **10,185 style-0 of 198,951 buildings = 5.12%** (byStyle: 0=10,185; 1=918; 2=123,439; 3=21,139; 4=32,671; 5=9,670; 6=878; 7=51).

| Ring, m from origin | style 0 | % of all buildings in ring |
|---|---:|---:|
| 0–500 | 173 | 74.2% |
| 500–1,000 | 794 | 83.5% |
| 1,000–1,500 | 1,575 | 76.9% |
| 1,500–2,000 | 2,652 | 80.3% |
| 2,000–2,500 | 2,620 | 77.1% |
| 2,500–3,000 | 2,139 | 70.3% |
| 3,000–5,000 | 95 | 0.7% |
| 5,000–8,000 | 49 | 0.2% |
| 8,000–12,000 | 42 | 0.1% |
| >12,000 | 46 | 0.0% |

- **9,953 / 10,185 = 97.7%** of style 0 is within 3 km; it is **76.7%** of the 12,973 buildings in that circle. Only **232** style-0 buildings are outside (0.12% of 185,978 outer buildings).
- Hard cliff at the radius: 70.3% → 0.7% (≈100×) across the 3 km boundary. 132 / 1,404 tiles contain any style 0. Top tiles: `-2_1` 607 (84.3% of tile), `-2_0` 534 (87.5%), `0_1` 531, `-1_-2` 527, `-2_-1` 523. Highest shares: `-2_0` 87.5%, `-1_1` 85.3%.
- Style-0 massing: median height 10.6 m, mean 12.7 m, max 103.4 m; 76.3% ≤16 m, 84.5% ≤20 m, 286 >30 m. This is consistent with the style-0 fallback range **8–16 m** (`tools/geo/heights.py:14`, fallback logic `:76-101`). Mean footprint 649 m²; style 0 is 4.5% of total building footprint area.

### 1.3 Facade materials and geometry in the renderer

- **Tint/palette.** `STYLE_PALETTES[0]` has 10 warm plaster/stucco colours (`facadeMaterials.ts:6-7`: e.g. `#d7b88a`, `#d9c4a0`, `#c89b7e`, `#e0d1b8`, `#b5bbb4`, `#d6a879`); each building deterministically picks one by `hash32(tx,tz,index)` (`:19-29`), applied at `tileGeometry.ts:262`. No red-brick family.
- **Texture.** `facadeTexture(0)` at `facadeMaterials.ts:54-60` is a near-white 256×256 canvas painted with 4×4 rectangular windows per repeat (`windowFill`, `:43-53`; no arched variant), a horizontal string course per floor, and sill/gain highlights. `getFacadeMaterial(0)` wraps it in a `MeshStandardMaterial` with vertexColors, roughness 0.92 (`:128-137`). It is tileable (`RepeatWrapping`, `:121`) with no visible atlas seam.
- **UV scale.** `tileGeometry.ts:263,269`: perimeter U = cumulative length / 12 m, V = height / 12 m. A 256-px repeat = 4 window bays = 3 m per bay and 4 floors = 3 m per storey, so windows read at plausible storey scale; per-building `uOffset` varies the phase.
- **Geometry.** Style 0 shares the generic extruder: vertical wall quads from the footprint ring, bottom `gY-0.55`, top `gY+h`, flat roof triangulation, then the shared roof batch (`tileGeometry.ts:255-300`). Walls are merged in one mesh per style per tile (`:253, :259, :297-299`), so draw calls stay bounded. Landmark footprints are skipped (`:258`; `isLandmarkExcluded`, `src/data/landmarks.ts`) and replaced by procedural landmark models.
- **No historic-specific kit.** Roof is the single shared flat `getRoofMaterial()` mesh (`:278-283, :300`) — no pitch/mansard/cornice; rooftop boxes are generic `hash` seeded (`:288-294`); no ground-floor/shop band, doors, pilasters, cornices, bay windows or balconies exist in the generic building renderer. `src/world/styles.ts`, `groundFloor.ts`, `roofs.ts`, `courtyards.ts` named in AGENTS.md are absent from `src/world/`. `building:material` is read only for glass (`buildings.py:75-81, :111-113`) and never used to choose the style-0 facade/palette.
- **Tests.** Classifier unit checks exist (`tools/geo/test_buildings.py:72-77`: central default→0, outer apartment→2, office→3). `stats.json:201-206` reports schema validation ok (0 errors/warnings) but no style distribution. I found no test asserting style-0 share, boundary distribution, or facade output. (Not run in this read-only audit.)

## 2. Gaps (ranked)

1. **Blanket central attribution.** Every year-less building within 3 km defaults to style 0 (`buildings.py:115-118`), irrespective of morphology, address or era. The result is an artificial 76.7% central share and a 100× cliff at the radius (70.3% → 0.7%); the boundary is a plain circle, not a historic-quarter boundary. There is no provenance flag separating year/historic-tag assignments from radius defaults, so this cannot be quantified without re-running the pipeline.
2. **Style 0 is "generic warm extrusion", not pre-revolutionary architecture.** One 4×4 window tile + palette, sharing every other style's flat roof and simple footprint extrusion. Missing: brick vs stucco vs stone material families, arched/segmented windows, pilasters/cornices/string courses at the actual modelling level, ground-floor shopfronts/entrances, pitched roofs and courtyard/perimeter-block massing.
3. **Functional tagging erases old civic stock.** The early-return order (`buildings.py:90-98`) sends pre-1917 theatres, museums, schools, hospitals and factories to styles 5/6/4, so "historic" undercounts pre-revolutionary architecture as a whole.
4. **No distribution/QA guardrail.** No count or central-share regression, no check that a given teleport view actually contains style 0, and no material-variant coverage assertion. The only unit tests cover a handful of classifier examples.

## 3. Top 3 recommendations (prioritized)

1. **Make historic attribution evidence-based, not just radial.** In `buildings.py:115-118`, do not default every untagged inner building to 0: require year/historic-type evidence inside the core, and use a narrower, quarter/historic-district mask or tag-based scoring for the rest (with an explicit low-confidence fallback). Add per-rule counters / a `style_source` value to `build_world.py:563` so the share from `year ≤1917` vs the radius can be reported; expect the present 76.7% central share and 70.3→0.7% cliff to drop or smooth.
2. **Give style 0 its own architectural family.** In `facadeMaterials.ts:54-60` + `tileGeometry.ts:255-300`, split style 0 into at least stucco-ochre and red-brick palettes/textures, use `building:material` (already parsed at `buildings.py:75-81`), add arched window variants, a ground-floor plinth/shopfront band with entrances, a cornice/parapet, and a pitched or mansard roof only for style 0. This is the highest-visibility fidelity gain for the central 10,185 buildings.
3. **Add a style-0 distribution QA gate.** Assert tile totals equal `stats.json` (`10,185`; 9,953 inside 3 km; 76.7% inner share), record the boundary histogram above, and add one central teleport screenshot check plus material-variant coverage. Flag the 70.3%→0.7% boundary cliff in the report rather than treating the 3 km share alone as PASS.

## Evidence

- Read `docs/AGENT_BRIEF.md`, `CHECKPOINT.md`, `src/config.ts`, `src/geo/coords.ts`, `src/render/facadeMaterials.ts`, `src/world/tileGeometry.ts`, `tools/geo/buildings.py`, `tools/geo/heights.py`, `tools/geo/build_world.py:488-517`, `data/processed/stats.json`, `docs/agent-reports/018-building-audit.md`.
- Ran a Python aggregation over all 1,404 `public/world/tiles/*.json`; counts match `stats.json` exactly (10,185; 198,951).
- No browser/Playwright, no build, no tests, no source edits, no commit. Only file written: this report.
