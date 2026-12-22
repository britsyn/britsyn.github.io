# 025 — Industrial style (style 4) audit — Buildings and Architecture

**Verdict: PARTIAL.** Style 4 exists, is heavily used and has a distinct brick/concrete facade palette, but its roof presentation is fully generic and its window treatment is only weakly "sparse". No screenshot or runtime test was run (browser work forbidden); evidence is static code reading plus a Node analysis of all 1,404 tile JSONs. No source files were edited.

## What is actually implemented

### Classification and counts
- `tools/geo/buildings.py:24-31` defines `INDUSTRIAL_BUILDINGS` (industrial, warehouse, hangar, factory, manufacture, garages, garage_boxes, substation, service, roof, silo, power_plant, workshop, etc.); `buildings.py:93-94` returns style 4 for any of these. It is a pure `building=*` tag test — no `landuse=industrial` or footprint signal (`classify_style` at 84-128).
- Height fallback for style 4 is 8–18 m (`tools/geo/heights.py:18`, `fallback_height` 76-82); `estimate_height` (85-101) prefers `height` then `building:levels` then the style fallback. Tiles store only `p,h,s` (`public/world/tiles/*.json`), so per-building height provenance is not recoverable from tiles.
- Node count over all 1,404 `public/world/tiles/*.json` (matches `data/processed/stats.json` `buildings.byStyle` and `docs/agent-reports/018-building-audit.md`): **32,671 / 198,951 = 16.42%** of buildings are style 4 — the second-largest class after Soviet (123,439, 62.0%). Present in **1,142 / 1,404 tiles (81.3%)**; top tiles 1_13=191, -12_-10=177, -5_-11=171, -12_-9=155, 9_-7=149.
- Footprint area: **22,772,182 m² = 15.64%** of 145,586,446 m² total. Only 626 style-4 buildings (1.9%) carry a name (e.g. «Карамышевская ГЭС», «ЦТП №317/064», «Электротяговая подстанция №11»).
- Height distribution (n=32,671): min 1.5, median **4.2 m**, mean 8.2, p90 15.7, max 250. **18,585 (56.9%) are < 8 m** (16,552 cluster at ~4.2 m, i.e. one-storey garages/substations); 8,305 (25.4%) are > 12 m. The class visually reads mostly as low utility sheds, not factories.

### Facade presentation
- `src/render/facadeMaterials.ts:4` names index 4 "industrial"; `:11` gives six brick/concrete tones (`#9b6554 #8d6f5a #a17f63 #7f776d #987d6a #8b8277`), chosen deterministically per building via `pickBuildingTint` (`:26-29`, used at `src/world/tileGeometry.ts:262`). This satisfies the brick/concrete-tone requirement.
- Texture branch `facadeMaterials.ts:85-94`: horizontal brick courses every 8 px, staggered vertical joints, and a 4×4 grid of **30×26 px** windows with 3 px frames. Window coverage is 16×30×26 / 65,536 = **19.0%**, the lowest of the eight styles (historic 30×44 = 32.2%; Soviet adds balconies; modern/glass are mostly glazing). It is sparser only by window **area**; the window **count** (16 per 256 px, i.e. 4 per 12 m) is the same grid as historic/Stalin.
- UVs are style-agnostic: `tileGeometry.ts:269` uses `u = cum/12`, `v = h/12`; the 4 texture rows become 3 m storeys. For the median 4.2 m industrial building only the bottom 0.35 of the texture is used, so the 4×4 window pattern collapses to one window row. There is no ground-floor/entrance/shop band module at all (no `src/world/groundFloor.ts` exists).

### Roof / rooftop presentation
- **All 8 styles share one flat roof material**: `facadeMaterials.ts:144-148` — a single `MeshStandardMaterial({ color: 0x575d5b, roughness: 0.96 })`. No style-specific roof colour, metal/tar texture, parapet, sawtooth, skylight or gable geometry exists.
- Every building's roof is the same upward flat triangulation (`tileGeometry.ts:277-283`) pushed into one shared `roofBatch` (`:254`, built at `:300`); walls are the only per-style batches (`:253`, `:297-299`).
- Rooftop boxes are generic boxes gated only by `area > 420 && h > 12 && bboxW > 6 && bboxD > 6` (`tileGeometry.ts:284-294`, condition at `:288`) then a `hash32 & 3` coin flip (`:290`). Exact Node count: 3,651 style-4 buildings (11.2%) are eligible; 2,748 boxes (75.3% of eligible, i.e. **8.4% of all style 4**) are actually produced. 91.6% of industrial buildings get no rooftop detail.
- The box is placed at the ring centroid (`cx,cz`) with no point-in-polygon/containment check, so on concave/L-shaped industrial footprints it can hang off the roof (same issue as 018-building-audit candidate 4). No industrial-only geometry was found.
- `src/world/styles.ts`, `src/world/roofs.ts`, `src/world/groundFloor.ts`, `src/world/courtyards.ts` do not exist in the current tree (`ls src/world src/render`); the AGENTS.md ownership map is aspirational. Style 4 is implemented only by the two files above plus `tools/geo/buildings.py` / `heights.py`.

## Verdict against role 25 acceptance
| Criterion | Verdict | Evidence |
|---|---|---|
| Brick/concrete tones | **PASS** | Six brown/brick/grey tones at facadeMaterials.ts:11; deterministic per-building tint; brick-course texture at :85-94 |
| Sparse windows | **PARTIAL** | Window area is lowest (19.0% vs 32.2% historic) but the 4×4 grid count equals historic; no subtype-aware sparsity; UV scale h/12 yields one window row on median 4.2 m shed |
| Industrial roof presentation | **GAP** | One flat `#575d5b` roof material for every style; 8.4% of style-4 buildings get a generic rooftop box; no parapets/sawtooth/skylights; box can overhang concave rings |
| Style-4 data coverage | **PARTIAL** | 16.4% is a healthy count, but classification is purely `building=*`; `landuse=industrial` and generic `building=yes` factories are ignored (unmeasured miss); `building=roof` is classed industrial |
| Visual evidence for industrial | **MISSING** | 018 audit screenshots cover Tverskaya, a panel district and a modern site only; no industrial screenshot exists and none was captured under this task |

## Up to 3 prioritised recommendations
1. **P1 — give style 4 a real roof, not the shared grey plate.** Make roof material/batch style-aware (dark tar/rusting metal for industrial, low parapet; gabled or sawtooth volumes for large footprints) and reuse the existing `roofBatch` path. Also make rooftop-box gating style-aware and add a point-in-polygon/containment test (fixes the 018 candidate-4 overhang); today only 8.4% of 32,671 industrial buildings show any roof detail.
2. **P2 — split the class and make the facade read as industrial.** Derive subtype (factory/warehouse/garage/utility) from `building=*` + `landuse=industrial` (or footprint area) and vary palette/window rhythm: large shed glazing strips for >420 m² buildings, blind walls for substations/garages. Normalise window density by area and fix the h/12 UV so 4.2 m sheds do not show a full 3 m storey band; clamp the 180–250 m style-4 outliers. This turns the present "smaller-window 4×4 grid" into genuinely sparse industrial fenestration and catches `landuse=industrial` buildings currently lost.
3. **P3 — one targeted visual/QA check.** Add a deterministic style-4 assertion (count 32,671, per-tile counts, rooftop-box count 2,748) and one teleport screenshot at a dense industrial tile (e.g. 1_13 or the ЗИЛ/«Карамышевская ГЭС» area) to confirm brick tone, window scale and roof read in-engine. No industrial screenshot or runtime evidence exists today (018 covered only Tverskaya/panel/modern).

**Evidence line.** Node analysis of 1,404/1,404 tile JSONs (`public/world/tiles/*.json`): 198,951 buildings; style 4 = 32,671 (16.42%), 1,142 tiles, 22.77M m² (15.64%), median 4.2 m (56.9% <8 m), 626 named, 3,651 rooftop-eligible, 2,748 boxes (8.4%). Manifest totals match `data/processed/stats.json`. Static reads: `tools/geo/buildings.py`, `tools/geo/heights.py`, `src/render/facadeMaterials.ts`, `src/world/tileGeometry.ts`; directory listing confirms missing styles/roofs/groundFloor modules. No builds, no browsers, no source edits; PASS/PARTIAL/GAP are code+data judgements only.
