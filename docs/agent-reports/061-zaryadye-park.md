# 061 — Zaryadye Park (Nature and Environment)

**Verdict: MISSING — acceptance not met.** The OSM green wedge is present and rendered, and Zaryadye exists as a start place/label, but the Zaryadye landmark model is **never placed**: the assigned `src/world/parks.ts` does not exist, and the procedural `buildZaryadye` model is unreachable because there is no `zaryadye` entry in `LANDMARKS`. No map/world label and no exclusion zone exist for it.

Evidence: read-only inspection of `docs/AGENT_BRIEF.md`, `CHECKPOINT.md`, `src/**`, `tools/geo/water.py`, plus a Python count over `public/world/tiles/`, `manifest.json`, `search.json`. No build, tests, browser or Playwright were run; no source files were edited.

## 1. Green data around Zaryadye — PASS (data only)

- The `zaryadye` start is (55.75121, 37.62895) (`src/data/landmarks.ts:29`). With ORIGIN/TILE_SIZE (`src/config.ts:2–3`) this is world x=729.0, z=510.4 → **tile `0_0`** (`src/geo/coords.ts:16–20`). Tile `0_0` holds 291 green polygons, 210 trees, 247 buildings, 1,640 roads.
- **The park polygon is real**: class k=0 (park; `tools/geo/water.py:8–9,53–54`), **108,711 m²**, 83 vertices, bbox world x 507.4–967.6, z 378.1–670.2 → 461×292 m, relative to the anchor −222..+239 / −132..+160. It contains the start point, centroid is 16 m from the anchor. This is ~10.9 ha of Zaryadye land cover from OSM.
- Inside the 500×300 m box the would-be model footprint occupies: **111 green polygons intersect** (1 park k=0, 1 forest k=1, 109 grass k=2), 185,217 m² summed area; **73 trees** and **16 building centroids**. No building contains the anchor.
- Within 700 m of the anchor (centroid filter): 369 green polygons (430,191 m² summed), 356 trees, 475 buildings.
- World totals (`public/world/manifest.json` → `counts`): 1,404 tiles, 86,566 green, 276,843 trees, 198,951 buildings, 2,548 water.
- Green is genuinely rendered: `buildTileGroup` builds the green mesh from `tile.green` (`src/world/tileGeometry.ts:225–231`) and instances trees (`:302–323`).
- No green polygon carries a name: **0 of 86,566** have an `n` field. A label cannot come from the green layer. `search.json` does contain the OSM POI `Zaryadye park` (k=`park`, 55.751066, 37.628928).

## 2. Zaryadye landmark geometry — code exists, but is dead code → MISSING

- **Assigned file absent**: `src/world/parks.ts` does not exist (`AGENTS.md:94` assigns it to role 61, acceptance “Green wedge, paths and floating bridge placed near Kremlin”). No `parks` import exists anywhere in `src/`.
- The model instead lives in `src/world/landmarks.ts`: `buildZaryadye` at **1607–1754**, dispatched by `case 'zaryadye'` at **2309**; `'zaryadye'` is in the `LandmarkKind` union (`src/types.ts:31`); approx height 19 m at `src/world/landmarks.ts:40`.
- What that function would build (all local metres, origin = anchor):
  - 500×300 m green carpet (`:1609`, 150,000 m²), 5 grass ellipse discs (`:1617–1621`), 7 straight paths (`:1622–1633`);
  - glass concert hall at (−100, 20), 96×62 m base, body to ~18.5 m (`:1635–1668`);
  - 5-ring green amphitheatre centred (70, 30) (`:1670–1690`);
  - V-shaped hovering bridge at deck y=8 m: arms (106,8)→(150,112) and (188,8)→(150,112), ~113 + 111 m, piers and 6.4 m tip drum (`:1692–1721`);
  - pond 26×18 m at (−176, 65) (`:1723–1726`);
  - exactly 64 deterministic trees (`:1740–1745`), 14 benches and 9 lamp posts (`:1747–1753`).
- **It is never instantiated.** `LANDMARKS` (`src/data/landmarks.ts:6–24`) has 17 entries and no `kind: 'zaryadye'`; streaming only creates landmarks from that array (`src/world/streaming.ts:39`, `:99–105`; landmark count :154). `createLandmark` has no other caller in `src/` (grep). So `getStats().landmarks` can never include Zaryadye, and nothing above is rendered.
- `START_PLACES` has a `zaryadye` entry, but it is only a teleport/spawn point — it does not create geometry.
- **No exclusion zone**: `EXCLUSION_CIRCLES` has 16 entries (`src/data/landmarks.ts:46–63`) and none covers Zaryadye. `tileGeometry.ts:257–258` drops buildings only via `isLandmarkExcluded` (circle or Kremlin hull). If the model were switched on as-is, 16 OSM building centroids and 73 trees inside the 500×300 m box (the 150,000 m² carpet vs 108,711 m² OSM park) would overlap it.

## 3. Label — PARTIAL

- Present: `START_PLACES` `zaryadye` appears in the quick-place row (`src/ui/ui.ts:91`), place grid (`:213`) and search (`:225`); HUD location name becomes “Зарядье” via `nearestStartName(..., 360)` (`src/main.ts:136–140`, used at `:208`). OSM `Zaryadye park` is in `search.json`.
- Missing: the big map labels only `LANDMARKS` and only six hard-coded `big` kinds (`src/ui/minimap.ts:93–101`); the small map draws landmark diamonds from `LANDMARKS` only (`:63–66`). With no Zaryadye landmark entry, no marker/label appears on either map. `locationLabelAt` also prefers START_PLACES only within 360 m; farther away there is no Zaryadye name fallback.
- No world-space landmark label exists at all — `streetLabels.ts` handles street names only.

## Verdict summary

| Surface | Verdict |
|---|---|
| OSM green polygon / trees data | **PASS** (real k=0 park polygon 108,711 m², rendered) |
| Zaryadye landmark geometry placed in world | **MISSING** (built in code, never instantiated) |
| Footprint exclusion / clearing | **MISSING** (16 buildings + 73 trees overlap the 500×300 m box) |
| Label | **PARTIAL** (picker, HUD, search; no map or world label) |
| Role 61 acceptance | **MISSING**; file `src/world/parks.ts` absent (GAP) |

## Recommendations (priority order)

1. **P0 — place the existing model and add exclusion.** Add a `LANDMARKS` row `{ id:'zaryadye', kind:'zaryadye', ru:'Зарядье', en:'Zaryadye Park', lat:55.75121, lon:37.62895, heading:…, seed:… }` (or a `START_PLACES`→landmark link) so `streaming.ts:99–105` calls `createLandmark('zaryadye')` in tile `0_0`. Add a matching exclusion entry/polygon (the model box is 500×300 at the anchor; without it 16 building centroids and 73 trees will show through).
2. **P0 — align footprint/orientation to the real OSM park.** The k=0 polygon is 461×292 m, offset −222..+239 / −132..+160 from the anchor; the model's 150,000 m² carpet overhangs it (108,711 m²) and would cover 16 buildings. Clip/shrink the carpet (or plot custom park surfaces) and choose a heading (the start uses heading 260); verify in tile `0_0` that the carpet does not spill onto the Moskvoretskaya embankment or Kremlin, and that the bridge tip points south-west/south correctly.
3. **P1 — add a map label.** After the LANDMARKS entry exists, label Zaryadye on the big map (currently the `big` filter at `src/ui/minimap.ts:95` excludes it; add `l.kind === 'zaryadye'` or an explicit allow-list) and consider a low-priority small-map marker/world label. Green data has zero `n` fields, so the label must come from `LANDMARKS`/`START_PLACES`.
