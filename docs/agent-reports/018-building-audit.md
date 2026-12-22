# 018 — Procedural Building Engine audit (final, build index-B7Td6Qks.js)

Date: 2026-12-22. Role 018. **No source edits.** Screenshots + scripts in `research/qa/018/`.

Verdict: OSM massing and roofs are geometrically clean after the 15:37 fix wave, but street-level
buildings still read as abstract extrusions: no ground-floor band, no parapet/cornice, one repeated
window sheet per facade, very dark wall tones, and implausibly tall random fallback heights.

## What was run

- `curl http://127.0.0.1:4173/` → `index-B7Td6Qks.js` (final build, CSS index-D6ZIhDrB.css).
- Playwright headless Chrome + SwiftShader, viewport 1024x640, `?quality=low` (3x3 tiles, pixelRatio 0.8).
- `research/qa/018/_shoot.mjs` (exit 0): three `__bikeMoscow.teleport(lat,lon,0)` calls; after each,
  `phase=ride`; `shots.json` stores state + stats. Empty pageerror / console-error log.
  Captured `*-street.png` (first person), `*-third.png` (third person), `*-aerial.png` (late landing).
- `_aerial.mjs`, `_aerial_top.mjs` (exit 0): re-teleport with scaled rAF timestamps (0.1x / 0.01x,
  no app source change) to hold the landing camera and get real oblique aerials:
  `*-aerial-high.png`, `*-aerial-mid.png`, `*-aerial-top.png`, `*-aerial-top2.png`.
  The 0.01x `-aerial-top` frames are the true landing-start views used for the massing/roof judgement.
  `crop-*.png` are 1.4–1.8x crops of these for detail (not re-rendered).
- After `teleport`, `safeTeleportTarget` moved the rider: Tverskaya 0.0 m; panel 25.0 m
  (→55.690219,37.744911); modern 40.0 m (→55.754356,37.566090). These are the actually-viewed spots.

### State after teleport (shots.json)

| site | loadedTiles | buildings | trees | rendererCalls | rendererTriangles | landmarks | fps (SwiftShader) | pixelRatio |
|---|---:|---:|---:|---:|---:|---:|---:|---:|
| tverskaya | 14 | 7315 | 2274 | 83 | 591,738 | 7 | 0.65 | 0.8 |
| panel | 9 | 1505 | 1958 | 59 | 334,832 | 0 | 1.10 | 0.8 |
| modern | 9 | 2011 | 1259 | 84 | 501,233 | 4 | 0.71 | 0.8 |

pedestrians 120 / 0 / 0; cars 42 in all. Places: «Тверской бульвар», «Москва»,
«Краснопресненская набережная».

## Data: manifest + tile schema (computed with node, all 1404 tile JSONs)

- `counts`: 1404 tiles, 198,951 buildings, 479,461 roads, 276,843 trees, 86,566 green, 2,548 water.
- Tile schema: `RawBuilding {p: Vec2[] ring, h: metres, s: style, n?: name}` (`src/types.ts:2`).
- `buildingsByStyle` with STYLE_NAMES (`src/render/facadeMaterials.ts:4`):
  historic 10,185 (5.1%) · stalin 918 (0.46%) · **soviet 123,439 (62.0%)** · modern 21,139 (10.6%) ·
  industrial 32,671 (16.4%) · civic 9,670 (4.9%) · church 878 (0.44%) · glass 51 (0.03%).
- Height provenance: measured/height_tag 3,085 (1.55%), levels 101,183 (50.9%), **fallback 94,683 (47.6%)**.
- All-tile heights (n=198,951): min 1.5 · p10 4.2 · p25 7.4 · **median 23.7** · p75 41.9 · p90 54.0 ·
  p99 77.8 · max 540 m. 17.6% <6 m; 20.4% 6–15; 35.0% 15–40; **27.0% ≥40 m**.
  Top repeats: 4.2 (33,793), 7.4 (15,223), 17 (11,555), 10.6 (8,540), 29.8 (6,007), 13.8 (5,291).
- 250 m around the requested point: Tverskaya 50 bld {historic 41, civic 2, industrial 7},
  h median 10.6, max 33.0; panel 12 bld {soviet 8, civic 4}, h 10.6–54.6, median 26.2;
  modern 25 bld {soviet 19, modern 5, industrial 1}, h median 22.2, max 59.6.
- Tile totals: tverskaya (-1_-1) 560 bld / 1744 roads / 206 trees; panel (7_7) 111 / 346 / 132;
  modern (-4_0) 139 / 465 / 65.
- validation.json: ok, 0 errors, 0 warnings; matches manifest releaseHash 31e64f5e…; counts match.

## Screenshot judgement

### Massing — plausible fabric, inflated / over-tall aggregate skyline
- Tverskaya (-1_-1): 4–9 storey perimeter blocks, coherent historic street wall; one 33 m hero block.
  Good city scale at street level. Block walls are perfectly flat/unadorned though.
- Panel (7_7): 10–16 storey slabs + tower (max 54.6 m) around a huge empty riverside field. This reads
  as a generic high-rise district, not a low-rise Khrushchyovka/Brezhnevka district: 8/12 nearby
  buildings are `soviet` but have the same tall random slabs. No perimeter courtyard logic.
- Modern (-4_0): 10–20-storey dark blocks fill the frame; only 5/25 within 250 m are `modern` (19 are
  `soviet`), so this sample is mostly a wall of dark panel blocks, not a modern-glazing test.
- Everywhere: **flat-topped extruded prisms**: no parapet, cornice, setback, roof pitch or tier. The
  "wall of boxes" silhouette is frozen. This is the main massing weakness left.
- Height realism: 47.6% of heights are a random style-range fallback (`tools/geo/heights.py:13-20`);
  median 23.7 m, 27% ≥40 m worldwide. Fallback Soviet 22–60, modern 18–80, Stalin 20–55 is too tall.

### Facade scale — top-align fix works; ground floor and detail do not exist
- Window rows now finish cleanly at the roofline (v1 rounding, `tileGeometry.ts:269-271`); no
  half-cut row seen in the aerial/street crops. This fix is visibly effective.
- Texture repeats every 12 m in V with 4 rows → 3.0 m storey, and 12 m in U → 3.0 m window bays,
  **for every style and every height**: a 5-storey block and a 20-storey tower get the same cell.
  Fine windows stay tiny squares on high-rises; 3×4 window sheets read as graph paper.
- **No ground floor treatment.** The window grid runs straight to the pavement: no doors, shopfronts,
  plinths, awnings, or entrances in any of the 9 primary shots. There is no `groundFloor.ts` module
  in `src/world` and no shop/ground-floor code in tileGeometry. (`KNOWN_ISSUES.md` K-008 confirms
  "no ... shopfronts, balconies".) The `tileGeometry.ts:262-277` wall quad uses one v range bottom→top.
- No balconies either (K-008): style-2 band rectangles are painted in the texture only. All facade
  walls are single tint (one vertex colour per building) — no per-wall/per-floor variation.
- Palette: window glass is fixed `#45535b` (`facadeMaterials.ts:48`), wall near-white texture ×
  tint. Tints are 6–10 colours per style (`facadeMaterials.ts:6-17`); many read brown/olive/grey.

### Roof artifacts — none seen; roofs are just huge empty flat slabs
- Checked 6 oblique/top views + 4 crops: **no holes, spikes, flipped triangles, z-fighting, or
  floating rooftop boxes**. The compactness filter (area ratio >0.55) + 4-corner
  `pointInPoly2D` test (`tileGeometry.ts:291-297`) is working; no overhanging box was seen.
- Roof surfaces are one flat charcoal lambert/standard material (`facadeMaterials.ts:146-149`) with no
  texture, random colour or seams; the large roofs look like blank cut-outs. No parapet edge at all.
- Residual code risk (not observed): the fan fallback in `triangulatePolygon` (`tileGeometry.ts:78-82`)
  is still applied to *any* failed ring, including concave ones → possible overlapping roof triangles.
  Gate it on convexity; only fan-fill provably convex rings.
- Terrain: one sample at the ring's vertex-average centroid sets bottom/top for the whole footprint
  (`tileGeometry.ts:260-261`) → sloped perimeters can float/sink. Use per-ring min/max height.

### Tree / furniture integration — populated on Tverskaya, area-random elsewhere
- Tverskaya: double-arm lamps, a bench by the path, street-name label, park trees, 120 pedestrians —
  the best public realm of the three. Trees are the same 2-species, 3–5-lobed "lollipop" geometry;
  one foreground canopy eats ~1/5 of the first-person frame (no spawn-clearance). Trees cluster in
  green polygons and do not enter walls in these views.
- Panel: **a lone bench sits in the middle of an empty field, with no path, lamp, bin or tree near
  it**. Benches are sampled uniformly inside large green polygons with only a 3 m edge clearance and
  orientation toward the polygon centroid (`streetFurniture.ts:484-496`) — no path/road proximity
  check. 0 pedestrians here; no cars in view.
- Modern: 3 lamps along the avenue, an embankment railing, but 0 pedestrians; no trees in the street
  view (only 65 trees in the 1 km² tile); the river band showing at the bottom of the third-person
  shot is the adjacent Moskva river (not a water bug). Sidewalk/road areas are large and bare.
- Tree species variety: 2 (K-008); colour variation via instance colour only; no contact shadow at
  the trunk base in low quality.

### Dark / monotone surfaces
- modern-street top-68% crop: mean luma 91/255, 31.0% pixels <60, only 15% >140 (vs tverskaya-street
  mean 133, 21.8% <60). Large shaded walls go near-black olive and the window grid loses contrast.
- Palettes are all similarly desaturated; big slabs use exactly one tint; no window lit/reflective
  variation; roof is a single colour. The result is a brown/grey wall of blocks at the modern site.
- Sky and sunlight are fine (warm, not blown out); the darkness is on the shading/palette side.

## Ranked highest-impact concrete fixes

1. **De-inflate and de-randomise fallback heights (massing).**
   `tools/geo/heights.py:13-20` (fallback ranges) and `:76-82` (uniform hash interpolation), consumed
   at `src/world/tileGeometry.ts:260`. 47.6% fallback; median 23.7 m; 27% ≥40 m; a 54.6 m slab in
   the panel district. Lower Soviet to ~9–30 m, modern ~15–45 m, Stalin stays; add a footprint-area
   prior / storey-count histogram so panels cluster 5, 9, 12 and 16 floors instead of a uniform
   hash. Cheap, data-only, changes the whole skyline silhouette.
2. **Add a real ground-floor band (street-level scale).**
   `tileGeometry.ts:262-277`: the single wall loop uses v0=…→v1 for the whole height and its face
   texture starts at a window. Split the bottom ~4 m into its own ground-floor batch/material:
   doors, shop windows, dark plinth, awnings; use style-specific ground texture. Acceptance for
   role 31 is currently unmet (no `src/world/groundFloor.ts` exists).
3. **Add a parapet/cornice ring and a roof colour/texture variant.**
   `tileGeometry.ts:279-285` puts the roof exactly at wall top; add a 0.3 m-wide, 0.6–1.0 m-high
   parapet quad ring (or cornice band) and vary the roof tint per building / add a subtle roof
   texture. Also reuse the compact-footprint roof-box test (`:291-297`) with a lower `area`
   threshold (420 m² is rare) for more skyline detail. This converts flat prisms into buildings.
4. **Break facade monotony + lift dark tones.**
   `tileGeometry.ts:262,272-275` (one tint for the whole facade): jitter tint ±8–12% per wall
   (hash + edge index) and vary window colour / add a second window sheet. Brighten the soviet
   palette (`facadeMaterials.ts:9`) and/or raise afternoon fill: `atmosphere.ts:71-77` has
   hemi 1.0, ambient 0.14, exposure 1.0 — the measured dark fill is from low ambient/vertex colours.
   Glass windows are a flat `#45535b` (`:48`); add slight reflection/brightness variance.
5. **Path-aware bench placement (tree/furniture integration).**
   `streetFurniture.ts:484-496`: the bench position is a uniform random point inside an entire
   green polygon. Require e.g. distance-to-path ≤3 m (or place along the polygon boundary band
   next to roads), rotate along the path tangent, and split large-meadow polygons into edge-band
   candidates. The lone panel-field bench disappears; benches then look designed.
6. **Two low-cost correctness guards.**
   (a) `tileGeometry.ts:78-82`: only fan-fill a ring after a convexity test (concave rings can get
   overlapping roof triangles after a triangulateShape failure).
   (b) `:260-261`: derive `bottom/top` from min/max terrain over ring vertices, not one centroid
   sample. Neither was visually observed here; both are latent.

## Limitations / what was not checked

- `quality=low` only (no shadows, pixelRatio 0.8, 3x3 tiles); SwiftShader 0.65–1.1 fps. Shadows,
  high quality and other times of day were not inspected. No source edits made.
- Aerial shots are oblique landing-start frames (camera 26° down from ~450 m horizontal); no exact
  top-down view. No artifact claim for roofs outside the visible faces / these 3 sites.
- Teleport landing shifted panel 25.0 m and modern 40.0 m (safeTeleportTarget); the "modern" sample
  is 19/25 `soviet` style, so it does not fully exercise style 3.
- Small sample (3 sites, 87 nearby buildings); no numeric draw-call/triangle regression claims.
- Water tiling (large checkerboard) is outside buildings but visible in panel/modern aerials.

## Evidence line

`node research/qa/018/_shoot.mjs` → exit 0, 3 teleports, 9 shots, shots.json; `node _aerial.mjs`,
`node _aerial_top.mjs` → exit 0, 12 more aerial shots; node manifest/tile scan computed the counts
above; `curl` confirmed index-B7Td6Qks.js; screenshots judged visually (crops) + luma stats.
