# 021 — Stalinist Architecture (style 1) audit

**Date:** 2026-12-22 · **Verdict: PARTIAL** — classification and a distinct facade texture exist; spatial placement fails the Garden Ring/avenue acceptance; massing is generic; the AGENTS.md-owned `src/world/styles.ts` does not exist.

**Method / limits:** Static code/data audit only. Read `docs/AGENT_BRIEF.md`, `CHECKPOINT.md`, `src/world/tileGeometry.ts`, `src/render/facadeMaterials.ts`, `tools/geo/buildings.py`, `tools/geo/heights.py`, `src/config.ts`, `src/geo/coords.ts`, `docs/agent-reports/018-building-audit.md`; scanned all 1,404 `public/world/tiles/*.json` with a Python script. No browser/Playwright run, no edits, no tests executed. Visual judgement is from code; not screenshot-verified.

## What is actually implemented

### Classification and count — PASS
- Style code 1 = `stalin` (`src/render/facadeMaterials.ts:4`, `STYLE_NAMES`).
- **918 buildings (0.46% of 198,951) across 229 of 1,404 tiles** — reproduced by summing `b.s` over every tile. Full distribution: `[10185, 918, 123439, 21139, 32671, 9670, 878, 51]` for styles 0–7. The 918 figure is correct.
- Assignment (`tools/geo/buildings.py:84–132`): functional type signals first (church/industrial/civic/historic), then OSM year: ≤1917→0, 1918–1955→1, 1956–1994→2, >1994→3 (`buildings.py:100–106`). Otherwise glass towers, then a **3 km central radius defaults to historic** (`buildings.py:16,115–117`), apartments→Soviet, modern/high-rise→modern, default modern.
- **There is no Garden Ring or avenue rule.** Grepping `tools/geo/buildings.py`, `tiny...` no: grepping `tools/geo/buildings.py`, `tools/geo/heights.py` and `src/world/tileGeometry.ts` for garden/ring/avenue/radial found nothing. Placement is therefore an OSM-year side effect, not the requested spatial policy.
- The registry-owned `src/world/styles.ts` is **missing** (`ls src/world` has no such file); style logic is split across `buildings.py`, `heights.py`, `tileGeometry.ts` and `facadeMaterials.ts`.

### Spatial placement — GAP
Computed from building centroids (tile origin + centroid; `ORIGIN` 55.7558/37.6173 and 1024 m tiles, `src/config.ts:2–3`). Distance from ORIGIN; the “ring” column is an operational 1.2–2.2 km band, not a GIS Garden Ring layer:

| distance band | all buildings | style 1 | style-1 share |
|---|---:|---:|---:|
| 0–1 km | 1,184 | 7 | 0.6% |
| 1–2 km | 5,349 | 46 | 0.9% |
| 2–3 km | 6,440 | 43 | 0.7% |
| 3–5 km | 13,079 | 156 | 1.2% |
| 5–8 km | 23,094 | 132 | 0.6% |
| 8–15 km | 66,021 | 273 | 0.4% |
| 15–40 km | 83,784 | 261 | 0.3% |

Only **53 (5.8%)** are within 2 km of the centre; **52 (5.7%)** fall in the 1.2–2.2 km ring band; **96 (10.5%)** within 3 km. **666 (72.5%) are ≥5 km out**, and 318 (34.6%) ≥8 km. Centroids span the whole extract (lat 55.5684–55.9160, lon 37.3253–37.8811). The largest clusters are tile (-5,1) with 44 around 55.742,37.544 (west/Kutuzovsky direction; exact street not verified) and tile (7,-18) with 28 around 55.917,37.740 (far NE, not a major-avenue location). Bottom line: the “near Garden Ring and major avenues” acceptance is not met by the classifier; the central 3 km historic default actively works against ring placement.

### Height and massing — GAP
- Every building is one straight extrusion: ring → `bottom`/`top` from a single centroid terrain sample, facade UV `v = h/12`, 12 m texture repeat (`src/world/tileGeometry.ts:255–275`). Then a flat roof triangulation (`:277–283`), one shared roof material (`:300`), and an optional generic 1.6–4.0 m rooftop box for any building with area >420 m² and h>12 m (`:285–294`). Only the wall batch/tint and facade texture vary by style (`:259`, `:298`, `facadeMaterials.ts:26–29`).
- **No style-1 massing grammar exists**: no stepped/tiered setback, central tower, cornice, parapet, pilaster relief, balconies or shop band (grep for cornice/balcon/stepback/stepped/tier/pilaster in tileGeometry and facadeMaterials returned none). `roofs.ts`, `groundFloor.ts`, `courtyards.ts` from AGENTS.md are also absent.
- Heights: fallback range for Stalin is 20–55 m (`tools/geo/heights.py:13–21`, Stalin at :15; `fallback_height` :76–78); tagged height/levels override it (`estimate_height` :85–101). Measured over 918 style-1 buildings: **median 17.0 m**, p75 17.0, p90 23.4, max 172.0; only 200 (21.8%) ≥20 m, 32 ≥30 m, 14 ≥40 m, 5 ≥55 m. City median is 23.7 m — Stalin-classified stock is **shorter than the city average**, so the skyline reads as ordinary mid-rise, not monumental Stalinist. Median footprint 869 m², total 1.00 km².

### Facade presentation — PARTIAL
- A dedicated warm stone palette exists: 6 beige/ochre tones at `STYLE_PALETTES[1]` (`src/render/facadeMaterials.ts:8`), chosen per building by deterministic hash (`:26–29`), vertex-coloured into 8 per-style wall batches (`tileGeometry.ts:259,298`).
- Style-1 texture (`facadeMaterials.ts:61–69`): 4×4 window bays per 256 px tile; each storey row has a 5 px horizontal rustication band, a dark joint, a 5 px vertical pilaster strip per bay, and a tall 34×47 window. It is the only style with this rusticated/pilaster pattern; the shared `windowFill` gives it arched/window detail.
- It is a **flat 2D repeat** only: UV `u` advances by façade length/12 m and `v=h/12` (`tileGeometry.ts:269–270`), so 4 rows = 3 m storeys. No separate ground floor, cornice, doorway/entrance or material relief; narrow façades can split the 4-window repeat. This is the strongest implemented part of the style but is not visually verified and shared with the generic extruded box.

### Verdict summary
| Aspect | Verdict | Evidence |
|---|---|---|
| Classification count | **PASS** | 918/198,951 (0.46%), 229 tiles; deterministic year rule |
| Garden Ring / avenue placement | **GAP** | 5.7% in ring band; 72.5% ≥5 km; no spatial rule |
| Facade character | **PARTIAL** | stone palette + rusticated pilaster texture; no geometric detail |
| Massing / height profile | **GAP** | uniform extrusion; median 17.0 m; no tiers/cornice |
| Owned module `src/world/styles.ts` | **MISSING** | file absent (AGENTS.md lists it) |
| **Overall** | **PARTIAL** | |

## Recommendations (prioritized)
1. **P1 — Make style 1 spatial, not just year-filtered.** In `classify_style` (`tools/geo/buildings.py:84–132`), after functional overrides and before the year heuristic, add an explicit ring/avenue mask: approx. 1.2–2.2 km from ORIGIN (`src/config.ts:2`) plus corridors for Tverskaya/Kutuzovsky/Leninsky/Mira/Leningradsky etc.; let year be a tie-breaker, and let the ring overwrite the 3 km historic default for Stalin-appropriate stock. Regenerate tiles and report the new count (do not hard-code 918); add a data assertion that ring share is high and far-out clusters without a named avenue are rare. Current measured baseline: 52/918 in ring, 666/918 ≥5 km.
2. **P2 — Give style 1 its own massing and height profile.** In the `tileGeometry.ts:255–294` building loop, branch on `style===1`: add a stepped setback tier for tall/wide buildings (e.g. h≥24 m or area≥800 m²), a cornice/parapet band and style-specific roof colour, and keep those out of the generic roofbox path. Replace the 20–55 m fallback with a narrower 28–48 m band and a floor/area-aware height so the 17.0 m median and only 14 buildings ≥40 m stop reading as ordinary mid-rise. Add one deterministic test for the tier/cornice vertices.
3. **P3 — Create the owned style module and a data/visual guard.** Add `src/world/styles.ts` exporting the style-1 spec (palette, atlas builder, height range, tier profile) consumed by `facadeMaterials.ts`/`tileGeometry.ts`, closing the AGENTS.md ownership gap. Add a cheap Node check (style counts, ring share, median height) and after the next allowed QA window one Garden Ring/Kutuzovsky screenshot pair; record both in the report. Do not claim facade success until that visual evidence exists.

**Evidence line:** Python scan of 1,404 tile JSONs → 198,951 buildings, 918 style 1 (0.46%), 229 tiles; band counts 7/46/43/156/132/273/261; style-1 h median 17.0 m, 14 ≥40 m. Static source reads only; no tests run, no browser, no source edits. Report written to `docs/agent-reports/021-stalinist-architecture.md`.
