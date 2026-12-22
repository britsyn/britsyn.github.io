# 019 — Soviet Khrushchyovka Buildings (Buildings and Architecture)

**Read-only audit, 2026-12-22.** No source edits, no browser/Playwright runs, no commits. Workspace data is authoritative. Owned file under AGENTS.md is `src/world/styles.ts` — **it does not exist** (verified with `ls src/world` and `find src`). The style code actually lives in `src/render/facadeMaterials.ts` / `src/world/tileGeometry.ts`; classification is in `tools/geo/buildings.py` / `tools/geo/heights.py`.

## Overall verdict: PARTIAL (coarse style only; Khrushchyovka-specific acceptance NOT met)

There is a style-2 **`soviet` bucket**, palette, and facade texture, and it covers the clear majority of buildings. There is **no explicit Khrushchyovka type/subtype**, no 5-storey-specific geometry or facade, no district context, and no roof parapet. AGENTS.md role-19 acceptance — “Panel style has low-rise facade, district context and roof parapet” — is not satisfied.

| Acceptance sub-item | Verdict | Evidence |
|---|---|---|
| Khrushchyovka type implemented / classifiable | **MISSING** | No `khrush` / `пятиэтаж` / `5-этаж` identifier in `src`, `tools` or `docs` (grep). Style 2 is named only `'soviet'`. |
| Style-2 mapping | **PASS as a coarse Soviet bucket** | `STYLE_NAMES[2] = 'soviet'` `src/render/facadeMaterials.ts:4`; palette `:9`; facade texture `:70-76`; material `:128-136`; tint `:26-29`. |
| Heights | **GAP** | Style-2 fallback is **22–60 m** (`tools/geo/heights.py:13-22`, `:16`) — 7–19 storeys, not a 5-storey block. `building:levels=5` → `5*3.2+1 = 17.0 m` (`heights.py:95-99`). Tiles keep only `{p,h,s,n?}` (`src/types.ts:4`) — no levels/year/material. |
| Facade | **PARTIAL / generic** | Style 2 paints a 4×4 window grid with panel joint lines and balcony slabs on half the bays (`facadeMaterials.ts:70-76`). One vertical texture repeat is `h/12` for every style (`tileGeometry.ts:269`), so window rows do not align to storeys. |
| Low-rise facade | **MISSING** | No height-conditional facade choice: `tileGeometry.ts:259-262` selects one material/tint per style only. |
| District context | **MISSING** | No district/era context code in `src` (grep). Classification uses only OSM tags/year and a central-core radius (`buildings.py:100-128`). |
| Roof parapet | **MISSING** | Roof is a flat triangulated ring (`tileGeometry.ts:277-283`); rooftop boxes only for area>420 m² and h>12 m (`:284-294`). No parapet/cornice on ordinary buildings (only a comment at `src/world/landmarks.ts:583`, landmark-specific). |

## What is actually implemented

- **Classification — `tools/geo/buildings.py:84-128`.** `classify_style()`: year 1956–1994 → 2 (`:106-107`); `APARTMENT_BUILDINGS` → 2 (`:120-121`); `panel`/`prefab` material → 2 (`:122-123`); otherwise 3 (`:128`). Central-core default → 0 (`:115-118`). This is a catch-all “Soviet” bucket: 1960s 5-storey Khrushchyovka, 1970s–80s Brezhnevka and other 1956–1994 stock all become `s=2`. There is no storey test or subtype.
- **Data counts — recounted from all 1,404 `public/world/tiles/**/*.json`, identical to `data/processed/stats.json` `buildings.byStyle` (starts line 39).** Total 198,951; by style: 0=10,185 · 1=918 · **2=123,439 (62.0%)** · 3=21,139 · 4=32,671 · 5=9,670 · 6=878 · 7=51. Building record keys: exactly `p,h,s` plus optional `n` (8,977 named).
- **Style-2 height distribution (same recount).** 14–18 m = **8,752** (7.1% of s=2); 15–17 m = 8,738; 16–18 m = 8,722; 14–16 m = 40; 18–22 m = 918; **22–60 m = 89,829 (72.8%)**; min 1.5 m, max 540.0 m. Most common s=2 heights: 4 m = 11,784; 17 m = 8,701; 30 m = 7,419; 7 m = 6,575; 39 m = 5,143; 52 m = 4,134. So the bucket includes low sheds/garages and Brezhnevka-scale blocks; only a small band resembles 5 storeys.
- **Height source pipeline — `tools/geo/heights.py`.** `height` tag → measured; `building:levels` → `levels*3.2 + 1` (`:95-99`); else deterministic style fallback; `STYLE_HEIGHT_RANGE[2] = (22.0, 60.0)` (`:13-22`, `:16`). Overall: 3,085 measured (1.55%), 101,183 levels-estimated, 94,683 fallback (`stats.json` `buildings.heightSources`/`heights`). Since tiles drop levels/year, runtime cannot recover the 5-storey signal.
- **Facade — `src/render/facadeMaterials.ts:70-76`.** A near-white 256 px canvas: 4×4 windows, dark panel joint lines (`:71-72`), balcony slab/rail on alternating bays (`:75`). Style-2 tint palette is greys/beiges (`:9`), chosen by hash (`pickBuildingTint` `:26-29`). Shared `MeshStandardMaterial` from `getFacadeMaterial` `:128-136`. No Khrushchyovka-specific 5-row rhythm, parapet/cornice, plinth, or entrance treatment.
- **Walls/roofs — `src/world/tileGeometry.ts:252-300`.** 8 wall batches (`:253`, `:297-299`); height clamped 3–360 m (`:260-261`); UV `v1 = h/12` (`:269`, using `col=64,row=64` in `facadeMaterials.ts:40`); flat roof `:277-283`; deterministic roof boxes `:284-294`; no parapet/low-rise/district branch.
- **Ownership mismatch.** `src/world/styles.ts` (AGENTS.md owned file for roles 19–23, 25–26) is absent; styles are spread across `facadeMaterials.ts`, `tileGeometry.ts`, `tools/geo/buildings.py`, `heights.py`. Fixes should target those files (and optionally add `styles.ts` or correct the registry).

## Bottom line

62% of the city shares one `soviet` texture and a single continuous extrusion. A 5-storey Khrushchyovka is only *roughly approximable* by filtering `s=2` to 14–18 m (8,752 buildings, 7.1% of s=2) — not cleanly classifiable, and most s=2 buildings are not that band. Role-19 acceptance is unmet.

## Recommendations (max 3, priority order)

1. **Add an explicit, data-backed Khrushchyovka subtype.** In `tools/geo/buildings.py` `classify_style` (and the tile schema), persist `building:levels` (and year/material if available) in `RawBuilding` (`src/types.ts:4`) or add a subtype field/style code; classify residential 5-storey 1956–1985 panel/brick blocks as Khrushchyovka, distinct from ≥9-storey Brezhnevka. Do not claim the type where levels are unknown.
2. **Fix style-2 fallback heights and split by subtype.** Change `STYLE_HEIGHT_RANGE[2]` `(22.0, 60.0)` (`tools/geo/heights.py:16`) to a 5-storey band (~14–18 m); give taller Soviet blocks their own range. Rebuild stats. Today 72.8% of s=2 buildings sit in the 22–60 m band — wrong Khrushchyovka massing.
3. **Implement the missing facade features.** Height-aware UV mapping (`tileGeometry.ts:269`: ~3.0–3.2 m per storey rather than `h/12`), a low-rise-specific style-2 texture in `facadeMaterials.ts:70-76` (5-row rhythm, balcony runs, ground-floor band), add a roof parapet/cornice strip in the roof builder (`tileGeometry.ts:277-294`), and add a district/era context rule in `classify_style` (residential 1956–1985 outside the central core).

## Evidence executed

- `ls src/world` + `find src` → no `styles.ts`.
- `grep -rniE 'parapet|khrush|пятиэтаж|5-этаж|low-rise|lowrise|district context' src tools docs` → only landmark comment and role-020 report; no building feature.
- Python recount of 1,404 tile JSONs → counts/bands above; matches `data/processed/stats.json` byStyle.
- Read: `docs/AGENT_BRIEF.md`, `CHECKPOINT.md`, `tools/geo/buildings.py:80-160`, `tools/geo/heights.py:1-30,84-101`, `src/render/facadeMaterials.ts:1-140`, `src/world/tileGeometry.ts:240-348`, `src/types.ts`.
- Not run: typecheck/build/browser tests (out of scope; no source changes).
