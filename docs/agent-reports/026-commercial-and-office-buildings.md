# 026 — Commercial and Office Buildings (style 5) audit

Snapshot: 2026-12-22, current working tree (HEAD `11fc79a` checkpoint + uncommitted post-pause edits).
Read-only audit: no source edits, no browser, no tests/typecheck. Scope: commercial/office/civic style-5
representation — counts, façades, missing signage.

## Verdict

**GAP — acceptance «Commercial styles and roof signage band applied» is not met.**

Style 5 exists, is fully wired, and gets a distinct civic façade, but it is **civic** (schools, clinics,
kindergartens), not commercial/office. There is **no commercial/office style mapping** and **no building
signage or roof sign band** anywhere in `src/`. Honest sub-verdicts: civic façade token = PARTIAL;
commercial/office class = MISSING; roof signage band = MISSING.

## What is actually implemented

### Style 5 is civic, not commercial

- `STYLE_NAMES = ['historic','stalin','soviet','modern','industrial','civic','church','glass']` —
  `src/render/facadeMaterials.ts:4`; s=5 is named **civic**.
- `tools/geo/buildings.py:33-43` (`CIVIC_BUILDINGS`: kindergarten, school, college, university, hospital,
  theatre, museum, transport…) and `:45-50` (`CIVIC_AMENITIES`) are checked first and return 5 (`:95-96`).
- Commercial/office tags live in `MODERN_BUILDINGS` (`tools/geo/buildings.py:52-55`: office, retail,
  commercial, hotel, supermarket, store, mall, shop, kiosk, parking…). That set is only reached at
  `:124-125`, after year heuristics (`:100-108`) and after the central-3-km default `:115-118` (`return 0`);
  its return value is **3 (modern)**, never 5.
- `data/processed/stats.json:38-48` (my recount matches exactly): 198,951 buildings; **s=5 = 9,670 (4.86%)**,
  5th-largest style (after soviet 123,439, industrial 32,671, modern 21,139, historic 10,185). 971/1,404
  tiles contain at least one s=5. s=5 is low-rise: h min 2.0, p25 7.4, median 10.6, p75 17.0, p90 24.5,
  max 235.0 m; 3,038 buildings <8 m, 33 ≥40 m, 1 ≥80 m — an institutions profile, not offices.

### Commercial/office tags do not become style 5 (way-level OSM tag audit)

Replicated `classify_style` over all building-tagged OSM ways (`.venv/bin/python` + pyosmium
`apply_file(locations=True)`, 186,134 ways; multipolygon relations excluded from this scan):

- `MODERN_BUILDINGS` group **12,435 ways** → style 3 = **10,097 (81.2%)**, style 0 = 2,100 (16.9%),
  style 2 = 89, style 1 = 36, **style 5 = 68 (0.55%)**, style 6 = 14, style 7 = 31.
- Raw tags: retail 4,518, office 3,929, commercial 2,882, kiosk 438, parking 361, hotel 224,
  supermarket 26, shop 19, mall 2, parking_entrance 4.
- Style-5 composition is institutional: kindergarten 2,073; school 1,737; hospital 922; yes 675;
  public 634; university 586; transportation 322; train_station 193; college 186; civic 155;
  sports_centre 137; government 125; bridge 122; sports_hall 104; clinic 73; grandstand 46. Only 68
  s=5 ways are in the commercial group (42 retail, 18 office, 8 other).

### What style 5 actually looks like

- A cached 256×256 procedural CanvasTexture (`src/render/facadeMaterials.ts:38-125`); style-5 branch
  `:95-100`: 4×4 bays, 7 px white pilaster strips every 64 px, a 4 px horizontal sill/cornice band at
  y=56, and arched 28×44 px windows (`windowFill(..., true)`). This is the only civic-specific signal.
- Palette `:12` gives six muted stone/beige swatches for s=5; tint is deterministic per building
  (`pickBuildingTint`, `:26-29`); material `:128-137`: shared `MeshStandardMaterial`, roughness 0.92,
  metalness 0. All s=5 walls of a tile are one merged mesh (`src/world/tileGeometry.ts:253, 259, 297-299`).
- Everything else is shared with all seven other styles and is not civic/commercial-specific: a single-
  prism extrusion bottom gY−0.55 / top gY+h (`tileGeometry.ts:255-261`), one UV grid u=cum/12, v=h/12
  (`:269-273`; four texture rows = 3 m storeys, no ground-floor row), flat-roof triangulation (`:277-283`),
  shared flat roof material (`:300`), style-agnostic hash rooftop boxes (`:284-294`). No setback, parapet,
  cornice geometry, entrance or storefront band; `RawBuilding` has no signage/subtype field (`src/types.ts:2`).
- The AGENTS.md-owned files `src/world/styles.ts`, `src/world/roofs.ts`, `src/world/groundFloor.ts` do not
  exist in the tree (see also reports 031 ground-floor, 029 windows, 021 Stalin, 018 building audit).

### Roof signage band — MISSING

- Grep of `src/` and `public/` for `signage|roof.?sign|shop.?band|storefront|billboard` → **0 hits**.
  The only `sign` hits in `src` are traffic-sign/furniture variables in `src/world/streetFurniture.ts`
  (e.g. :500-502), not building signage.
- No geometry, UV, material or atlas path exists for a roof band: rooftop boxes are plain boxes
  (`tileGeometry.ts:288-293`); there is no Cyrillic sign canvas texture and no per-style band branch.
- Consequence: «roof signage band applied» cannot be satisfied by the current build; a civic building
  renders with the same flat roof and generic window grid as residential ones.

## Recommendations (priority order)

1. **P0 — Fix the class contract before adding art: make a real commercial/office class.** Route
   `building=office|commercial|retail|hotel|supermarket|store|mall` (plus tag/amenity mixes) to a new
   commercial style/subtype before the year and central fallbacks at `tools/geo/buildings.py:100-125`.
   Today 10,097/12,435 commercial-group ways (81.2%) fall through to modern s=3 and 2,100 to historic
   s=0; only 68 reach s=5. Keep s=5 civic. This needs schema/type + `STYLE_NAMES` + palette + facade-map
   updates by the owning roles (001/006), and a tile/stats rebuild; do not relabel these counts as commercial.
2. **P0 — Implement the missing roof sign band.** In the building loop after top/roof
   (`src/world/tileGeometry.ts:255-300`), add a deterministic merged (or instanced) band for a seeded
   subset of commercial/central s=5 buildings: 1.2–2.2 m tall, 0.15–0.3 m proud of the street edge,
   0.15–0.3 m thick, aligned to one long ring edge just below the roofline, never floating. Use a shared
   CanvasTexture atlas with Cyrillic words (ОФИС, БАНК, МАГАЗИН), bounded to ≤1 extra draw call per tile;
   add a non-browser unit test for determinism/edge placement and screenshot evidence later.
3. **P1 — Give the class street-level legibility instead of a repeated grid.** Add a 3.0–3.5 m storefront/
   entrance band + door for central civic/commercial buildings and a hood/cornice/parapet for s=5; today
   the 4×4 texture is rescaled to h/12 for every style (`tileGeometry.ts:269-273`) and there is no base-level
   geometry (report 031). Coordinate with 029/031 owners to avoid duplicate overlays; secondary to the
   class and sign-band gaps.

## Evidence line

Read-only: `python3` scan of 1,404 `public/world/tiles/*.json` → 198,951 buildings, 9,670 s=5 (4.86%),
971 tiles, height stats above; `.venv/bin/python` pyosmium scan of `data/raw/Moscow.osm.pbf` → 186,134
building-tagged ways, 12,435 commercial-group → 10,097 s=3 / 2,100 s=0 / 68 s=5, institutional tag counts;
source reads `tools/geo/buildings.py:84-128`, `src/render/facadeMaterials.ts:4,12,95-100,128-137`,
`src/world/tileGeometry.ts:253-300`, `data/processed/stats.json:38-48`; signage/storefront greps → 0 hits.
No tests, typecheck, build or browser run (static audit). No source files changed; only this report was written.
