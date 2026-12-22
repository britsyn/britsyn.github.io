# 018 — Procedural Building Engine audit (PAUSED, partial)

Status: PAUSED on lead instruction after screenshot capture; screenshot evaluation and final
ranked fix list are NOT complete. No source files were edited. Nothing below is a pass claim.

## Evidence captured
- `research/qa/018/_shoot.mjs` — Playwright (headless Chrome + SwiftShader), viewport 1024x640,
  URL `http://127.0.0.1:4173/?quality=low`, three `__bikeMoscow.teleport(lat,lon,0)` calls:
  Tverskaya 55.7646,37.6045 → tile -1_-1; panel 55.690,37.745 → 7_7; modern 55.754,37.566 → -4_0.
  Caught landing/aerial for panel + modern; landing-phase poll missed Tverskaya (no aerial shot).
- Screenshots (1024x640, 8 files): `tverskaya-street.png`, `tverskaya-third.png`,
  `panel-aerial.png`, `panel-street.png`, `panel-third.png`, `modern-aerial.png`,
  `modern-street.png`, `modern-third.png`.
- Teleport results: tverskaya x=-800.9 z=-978.5 place «Тверской бульвар»; panel x=7988.7 z=7294.2
  place «Москва»; modern x=-3204.3 z=160.6 place «Краснопресненская набережная». Stats at arrival:
  tverskaya loaded 14 tiles / 7315 buildings / 641,027 tris / 232 calls / pixelRatio 0.8;
  panel 9 / 1505 / 252,547 / 207 calls / 0.8; modern 9 / 2011 / 255,528 / 233 calls / 0.8.
  fps under SwiftShader 0.09–3.95. No pageerror or console-error lines were logged.

### Manifest / tile-schema numbers (computed, not eyeballed)
- Manifest `counts`: 1404 tiles, 198,951 buildings, 479,461 roads, 276,843 trees.
- `buildingsByStyle` (STYLE_NAMES at src/render/facadeMaterials.ts:6: historic, stalin, soviet, modern,
  industrial, civic, church, glass): 0=10,185; 1=918; 2=123,439 (62.0%); 3=21,139 (10.6%);
  4=32,671 (16.4%); 5=9,670; 6=878; 7=51.
- Height provenance: measured/`height_tag` 3,085 (1.55%); `levels` 101,183 (50.9%);
  fallback 94,683 (47.6%). Tile building fields: `p` ring, `h` metres, `s` style code.
- All-tile height distribution (n=198,951): min 1.5, p10 4.2, p25 7.4, median 23.7, p75 41.9,
  p90 54.0, p99 77.8, max 540 m. Counts: <6 m 34,951; 6–15 m 40,636; 15–40 m 69,623; >40 m 53,741.
- Nearest-250 m vicinity: Tverskaya 50 buildings {historic 41, civic 2, industrial 7}, h median 10.6, max 33;
  panel 12 {soviet 8, civic 4}, h 10.6–54.6; modern 25 {soviet 19, modern 5, industrial 1}, h median 22.2, max 59.6.
  (Modern site is dominated by `soviet`, not `modern` style — verify against the design intent.)
- Tile trees/green/roads: tverskaya 206/166/1744; panel 132/62/346; modern 65/93/465. water 4/1/6.
  Validation.json reports schemaErrors 0, warnings 0, errorCount 0.

## Candidate fixes for the post-resume review (hypotheses; screenshot review still pending)
1. Over-tall default massing: 47.6% of heights are style-random fallbacks. tools/geo/heights.py:12-20 sets
   Soviet 22–60 m, Stalin 20–55, modern 18–80 → inflated skyline (median 23.7 m). Lower Soviet/modern
   ranges (e.g. Soviet 9–30) and use footprint-area/footprint-shape priors instead of a uniform hash.
   Line refs: tools/geo/heights.py:12-20, :76-84, :95-101; consumer clamp src/world/tileGeometry.ts:260.
2. Terrain-relative foundations: tileGeometry.ts:260-261 samples terrain once at the footprint centroid
   and sets bottom=gY-0.55 / top=gY+h for the whole ring → sloped perimeters can float/sink. Use
   per-vertex terrain min/max (also stops over-long window rows).
3. Roof triangulation fallback: tileGeometry.ts:78-84 (fan fallback) applies to any polygon when
   ShapeUtils.triangulateShape returns nothing; a concave ring can get overlapping roof triangles.
   Only fan-fill provably convex rings; drop otherwise. Called at :278-283.
4. Rooftop boxes: tileGeometry.ts:285-292 places deterministic boxes at the ring's mean point
   (cx,cz), which can be outside a concave/L-shaped roof; no containment test. Sample a point inside
   the ring (e.g. ear-clipped triangle centroid) and cull boxes that overhang; box width uses full bbox.
5. Facade vertical scale: tileGeometry.ts:269 maps v=h/12 with textures made of 4 rows (3 m rows) for
   every style; styles with ground-floor/shop bands, tall modern glazing, or Soviet bands cannot read at
   true storey scale; re-check after screenshot review (facadeMaterials.ts:54-109, esp. style 3).
Also flagged by data: modern sample area has 19 soviet vs 5 modern, so the 'modern' landmark test site
may not show the modern style at all; style assignment lives outside this role's file (tiles.py).

## Remaining after resume
- Open the 8 screenshots and judge: massing, facade scale, roof artifacts, tree/furniture integration,
  dark/monotone surfaces. Re-capture tverskaya aerial if wanted (landing poll missed it).
- Reconcile the candidate fixes against what is actually visible, add line-referenced ranked fixes,
  and remove any hypothesis not supported by the imagery.
- Final ≤80-word summary to lead.

Evidence line: `node research/qa/018/_shoot.mjs` exit 0; 3 teleports completed; 8 screenshots saved;
manifest/tile JSON analysis run via node; no edits to source; report left partial by pause order.
