# Red Square — reference analysis, visual targets and 7-view check

Owner: @bike-09 (reference/QA slice, no source/landmark edits).
Status: baseline captured on the pre-wave build `0d8e295` (`assets/index-CGB0d1Ed.js`); reference photos and
target spec below are meant to be used by every Red Square owner when judging their "after" frames.

## 1. Reproducible 7-view harness

`tools/qa/red-square-check.mjs` captures the same seven viewpoints, hides the HUD via runtime CSS, records
build asset, arrived lat/lon/heading, render stats, PNG luminance/stddev and all page/console/request errors.

Views (fixed coordinates/headings):

| id | viewpoint | what it judges |
|---|---|---|
| `start` | 55.754164, 37.620042, h=128 (current START_PLACES `red-square`) | the actual first frame a rider sees: GUM arcade left, Mausoleum right, St Basil ahead, Spasskaya right |
| `hero` | 55.75373, 37.62076, h=140 (previous hero viewpoint) | legacy comparison frame: south end looking SE; GUM is behind-left after georef, Средние торговые ряды on the left |
| `basil` | 55.75310, 37.62180, h=150 | St Basil close + Spasskaya on the right |
| `gum` | 55.75400, 37.62030, h=60 | long GUM arcade across the square |
| `kremlin` | 55.75355, 37.62240, h=205 | Kremlin east wall, merlons, towers, Spasskaya clock |
| `north` | 55.75270, 37.62220, h=320 | Historical Museum / Resurrection Gate end + Средние торговые ряды backdrop |
| `mausoleum` | 55.75337, 37.62098, h=305 | on the paved square looking NW at the Mausoleum, Senatskaya tower, wall and GUM |
| `aerial` | first landing-approach frame for the hero teleport | elevated ensemble reading (Kremlin/Red Square/GUM/St Basil) |

```bash
# start any build first, e.g. npx vite preview --host 127.0.0.1 --port 4175
node tools/qa/red-square-check.mjs --url=http://127.0.0.1:4175 --tag=baseline
node tools/qa/red-square-check.mjs --url=http://127.0.0.1:4175 --tag=after-main --compare=baseline
node tools/qa/red-square-check.mjs --only=hero,basil --tag=quick
```

Output: `research/red-square/<tag>/<view>.png`, `index.json` and (with `--compare`) a side-by-side
`compare.html`. The script needs only headless Chrome + playwright-core and uses SwiftShader flags, so it
works on any host. It never edits source. A 7-view run at 1440×900 on SwiftShader takes ~4–5 minutes.

Baseline run (`0d8e295`): 7/7 views, 1440×900, 0 errors, boot 5.7 s, 133–187 draw calls, 620k–864k triangles
per frame. Contact sheet: [baseline-contact.jpg](baseline-contact.jpg).

## 2. Real-photo reference set

Downloaded from Wikimedia Commons for visual comparison only (not shipped in the app build, not used as textures).
See [references/metadata.json](references/metadata.json) for exact source/author/size.

| file | source | author | license |
|---|---|---|---|
| [red-square-aerial-kremlin.jpg](references/red-square-aerial-kremlin.jpg) | [File:Kremlin and Red Square.1.jpg](https://commons.wikimedia.org/wiki/File:Kremlin_and_Red_Square.1.jpg) | mos.ru | CC BY 4.0 |
| [saint-basil.jpg](references/saint-basil.jpg) | [File:Saint Basil's Cathedral in Moscow.jpg](https://commons.wikimedia.org/wiki/File:Saint_Basil%27s_Cathedral_in_Moscow.jpg) | Tsy1980 | CC BY-SA 4.0 |
| [gum.jpg](references/gum.jpg) | [File:GUM, Moscow, Russia.jpg](https://commons.wikimedia.org/wiki/File:GUM,_Moscow,_Russia.jpg) | Josef F. Stuefer | CC BY 2.0 |
| [spasskaya-from-museum.jpg](references/spasskaya-from-museum.jpg) | [File:Вид на Спасскую башню от Исторического музея.jpg](https://commons.wikimedia.org/wiki/File:%D0%92%D0%B8%D0%B4_%D0%BD%D0%B0_%D0%A1%D0%BF%D0%B0%D1%81%D1%81%D0%BA%D1%83%D1%8E_%D0%B1%D0%B0%D1%88%D0%BD%D1%8E_%D0%BE%D1%82_%D0%98%D1%81%D1%82%D0%BE%D1%80%D0%B8%D1%87%D0%B5%D1%81%D0%BA%D0%BE%D0%B3%D0%BE_%D0%BC%D1%83%D0%B7%D0%B5%D1%8F.jpg) | Valeriy1960 | CC BY-SA 4.0 |

Approximate median patch colours sampled from the photos (sRGB hex; lighting varies, use as relative guide):

| surface | sampled colour | note |
|---|---|---|
| Red Square paving (GUM photo, foreground) | `#575b53` | dark warm grey-brown granite/sett field, visible individual stone blocks |
| Red Square paving (aerial photo, sunlit) | `#766254` | lighter warm grey-brown in low sun |
| St Basil photo foreground (low sun) | `#bba694` | sunlit warm granite, joints visible |
| GUM facade wall (upper storey) | `#b9a57e` | warm ivory-beige, NOT saturated yellow cream |
| Kremlin wall brick (Spasskaya photo, lit) | `#845c50` | red-brown brick, lighter and more desaturated than the current dark maroon |
| Sky (summer day) | `#a5b8d3` → `#bed0dc` | blue zenith with white cumulus and pale horizon haze |

## 3. What the references say (photorealism checklist)

### Paving / square surface
- Red Square is a **stone sett / granite block field**, not a smooth olive-brown noise plane. Individual setts
  read at 1–5 m; joints are slightly darker, a few blocks slightly lighter/varied. Overall dark warm grey.
- Long light-grey granite strips and paving bands cross the square (aerial photo: drainage/paving seams,
  kerb lines, and a wide light granite apron along the GUM and Kremlin sides). Around St Basil there is a
  lighter, larger-slab apron and low stone kerb/retaining wall with steps down toward Vasilyevsky Spusk.
- No OSM road ribbons, sidewalk aprons, lawns or green polygons may cross the square surface (the old
  baseline showed hard-edged grey strips and a pale lawn patch in the foreground).
- Crosswalk-style white zebra stripes exist only on the perimeter carriageways, not across the middle of the
  square.

### Saint Basil's Cathedral
- Footprint ~60×57 m, height ~65 m. The centre is a tall **red-brick tent tower** with white/teal
  kokoshnik tiers and a small gold onion on top; it is not a green-and-cream striped tent.
- Eight onion domes (four large, four smaller) with *distinct* patterns: green swirl/scale, blue-white
  vertical stripes, red-white/green faceted "pineapple", gold, yellow-green diamond lattice. They are large
  relative to the drum and have gold finials + Orthodox crosses.
- Red-brick walls with white pilasters/trim, arched zakomara gables, green/teal tiled rooflets, an
  arcaded ground gallery, and a separate white-stone tent-roofed porch on the south-east side.
- Minin & Pozharsky bronze on a red-granite pedestal stands directly in front of the cathedral.

### GUM
- Long 3-storey trading arcade: warm **ivory/beige** stone, rusticated ground floor with **round-arched
  openings** (currently flat dark holes) and red awnings/shop signs inside; second floor has paired arched
  windows with white surrounds; white pilasters and cornice.
- The facade is rhythmically broken by projecting **risalits** with tent roofs/attics (dark green/black
  roofs visible on the roofline) and a central pediment; three glass barrel vaults with white ribs and small
  cupolas rise *above* the roof and are visible from the square and from the air.
- A line of slender lamps, small trees in planters and red banners along the base; people walking along
  the arcade.

### Kremlin east wall + Spasskaya Tower
- Wall: red-brown brick ~18 m high, white-stone base, swallow-tail (dovetail) merlons roughly every 2 m,
  narrow loopholes/embrasures, and a slightly lighter upper cornice. No large white square panels on the wall.
- Spasskaya: 71 m; square brick base with the arched gate and white reliefs; clock tier with **four large
  black dials with gold numerals/hands** in a white-stone surround; white/teal kokoshnik arcade; green
  scaled tent roof with white ribs; **ruby-red star** on the spire. It sits at the OSM position
  55.752529,37.621381 (rel 1360656), not ~35 m south of it.
- Flanking towers (Senatskaya, Nikolskaya, Corner Arsenalnaya, etc.) are brick with white trim and green
  tent roofs; the OSM tower extrusions must not render as separate red window boxes.

### North end (Historical Museum) and east backdrop (Средние торговые ряды)
- Historical Museum: rich red-brick neo-Russian palace with white ornamental bands, arched windows,
  twin/stepped tent towers, green patterned roof, central portal — already a landmark, needs brick/stone
  material and correct heading/placement.
- Средние торговые ряды (behind GUM, east): red/ochre-brick 4-storey long building with white trim and
  arched windows, not a giant blank pale box with 5 oversized windows.

### Atmosphere, light, life
- Summer afternoon: clear blue zenith, bright horizon, cumulus with white tops and soft grey bases, strong
  warm sun, readable soft shadows, slight hazy blue distance.
- At street level the square is full of people: strolling groups, tourists photographing, queues near the
  Mausoleum / St Basil, plus lamps, bollards and benches along the edges. The baseline had zero visible people.
- The elevated view (aerial reference) shows the square as a long open grey-stone wedge between the red
  Kremlin wall and the ochre GUM arcade, terminating at St Basil's patterned dome cluster.

## 4. Baseline defects observed on 0d8e295 (for before/after comparison)

| # | view | observed defect | owner / status |
|---:|---|---|---|
| 1 | hero | huge blank beige wall on the left fills ~20% of frame — south end of GUM model protruding into the square (model centred at 259,122, heading −90° while OSM GUM centroid is 237,143, major axis ~34°) | georef: @bike-05; GUM detail: @bike-10 |
| 2 | hero, north, gum | square foreground is flat olive-brown noise; no stone setts, no light granite strips; hard grey sidewalk strips and green lawn cut across the square | @bike-03 (paving merged into main `e940a56`); @bike-14 noted road/green override |
| 3 | basil, kremlin | Spasskaya tower detail is toy-like; a red block with 4 large pale square panels sits at the wall corner next to the tower; red wall flat, no brick relief/white trim; clock dial small | @bike-07 (Kremlin module) + @bike-04 georef correction |
| 4 | kremlin | beige windowed OSM box in front of St Basil ("Лобное место", OSM id 100, 12×13 m, h=3, style 0) | @bike-14 exclusion circle r=12 on main `91eceff`; landmark model on main `44efc4c` |
| 5 | basil, hero | St Basil toy-like: striped green/cream tent, small mostly plain domes, missing kokoshnik/gallery detail, slightly off OSM footprint/heading | @bike-02 (branch `agent/bike-02` @ `897a624`) |
| 6 | hero, gum | GUM facade flat cream-yellow; arches are dark flat holes; no awnings/risalit tents/glass vaults visible; roof bare | @bike-10 / @bike-11 |
| 7 | hero, basil | sky washed-out grey-beige; flat fill light, no crisp shadows in low quality | @bike-12 (sky/light on main) |
| 8 | hero, gum, north, mausoleum | no people, no lamps/bollards visible on the square | @bike-13 (crowd), @bike-16 (props) |
| 9 | north | giant pale yellow OSM box with sparse oversized windows (Средние торговые ряды, OSM id 232, 174×202 m, h=10.6, style 0) dominates the right; plus grey high-rise silhouette behind | @bike-10 / @bike-08 / facade owners |
| 10 | mausoleum | long grey arcaded OSM block (69×61 m, h=4, style 5, centroid world 210,274) runs along the base of the Kremlin wall; huge flat grey sidewalk slab in the near foreground | @bike-07/14 exclusion circle for bld 195 (55.753334,37.620651 r=52) and @bike-03 paving |
| 11 | mausoleum, north | tall dark generic OSM high-rise tower visible over the Kremlin/Red Square skyline (e.g. Corner Arsenalnaya OSM box h=60 at −48,73; other central OSM towers) | georef/exclusion owner (@bike-05 / @bike-07); check exclusion of OSM named towers |
| 12 | aerial | elevated approach frame shows the same flat models; GUM roof reads as a plain slab; no glass vaults or roof detail | @bike-10, @bike-11 |

All items above were verified from the baseline PNGs in `research/red-square/baseline/` (not committed;
contact sheet committed here) and tile data in `public/world/tiles/0_0.json`.

## 5. How to verify a change

1. Run `npm test` and `npm run build` in the branch.
2. Serve the fresh build (`npx vite preview --host 127.0.0.1 --port <p>`), run
   `node tools/qa/red-square-check.mjs --url=http://127.0.0.1:<p> --tag=<tag> --compare=baseline`.
3. Check `index.json`: `errors` must be empty, `build` must match `dist/index.html`, landing shifts should be
   ~0 m for all views except `mausoleum` (~2.5 m from safe teleport).
4. Inspect the changed views at full resolution; compare against the corresponding real reference photo in
   `references/` and against the checklist in §3. Record what improved and what is still missing.

## 6. After-wave snapshot — `origin/main` 76e56d3 (bike-03 paving + bike-14 south + bike-05 georef)

Independent verification by @bike-09 in a scratch clone (`/tmp/bike09-main`, no shared worktree touched):
`npm test` **52/52 pass**, `npm run build` green (`assets/index-CRHtH3Yy.js`), 7-view harness **7/7** at
1440×900, **0** page/console/request errors. Contact sheet: [after-76e56d3-contact.jpg](after-76e56d3-contact.jpg).

Confirmed improvements vs baseline: granite-sett paving with visible joints; crisp blue sky + cumulus;
Lenin Mausoleum, Lobnoye Mesto white-stone dais and Minin & Pozharsky visible; the old OSM Mausoleum /
Lobnoye / grey-arcade boxes are gone; GUM no longer protrudes into the square.

Remaining defects found in that snapshot:

1. **OSM Никольская башня renders as a 70 m dark grid tower** (`public/world/tiles/0_0.json` building 196,
   h=70.4). The exclusion test uses the `cleanRing` centroid (33.13,141.70) which falls just outside the
   Kremlin hull, while the raw polygon average (31.4,142.3) is inside — so `isLandmarkExcluded` returns
   false. Confirmed by raycast on the `mausoleum` view: hit `walls_0` of `tile_0_0` at world (33,185,152),
   wall top y=221.2 = ground + 70.4 m. Fix: test the whole footprint (any/majority of vertices inside the
   exclusion, or a polygon/buffer test), and/or add an explicit exclusion for building 196.
2. **`mausoleum` view still has large flat grey slabs across the foreground square** (bottom ~25% of frame
   plus a band mid-frame) — OSM road/sidewalk ribbons that the Red Square paving overlay does not suppress.
   Needs clipping of road/green ribbons inside the Red Square polygon.
3. **GUM left the hero frame after correct georeferencing.** With GUM at its OSM position
   (55.754515,37.621088, heading −42°), the old start 55.75373,37.62076,h140 has GUM just outside the left
   FOV; the left horizon is now the flat pink OSM Средние торговые ряды (building 232, 174×202 m, h=10.6).
   Two candidate hero poses were captured on 76e56d3: **55.75490,37.61870,h134** (GUM arcade left, St Basil
   centre, Spasskaya + wall right) and **55.75420,37.62010,h128** (GUM left + Mausoleum right). Moving
   START_PLACES `red-square` to one of these restores the classic composition; Средние торговые ряды would
   also benefit from a real facade (currently flat pink with rows of square windows).
4. St Basil (old model, bike-02 branch not merged in 76e56d3), Spasskaya/Kremlin east wall (bike-07 branch
   not merged), crowd (bike-13) and props (bike-16) are still absent in this snapshot, as expected.
5. Paving texture reads as a regular running-bond grid of elongated bricks; the reference photos show
   smaller, more irregular granite setts with finer joints and occasional lighter slabs. Optional polish
   for the paving owner.

## 7. After-wave snapshot 2 — `origin/main` 9c92c99 (St Basil rebuild + bike-07 Kremlin/north ensemble + crowd + props)

Scratch clone verification: `npm test` **67/67 pass**, `npm run build` green (`assets/index-DYZQE1Du.js`),
7-view harness **7/7** at 1440×900, **0** page/console/request errors, 150–214 draw calls, 0.91–1.12 M
triangles. Contact sheet: [after-9c92c99-contact.jpg](after-9c92c99-contact.jpg).

Now present and reading well: rebuilt St Basil (patterned green/gold, blue-white, red-white, gold domes,
white kokoshnik tiers, arcaded gallery), detailed Spasskaya (clock, ruby star, green tent) + red-brick wall
with white trim and swallow-tail merlons, Kazan/Resurrection north ensemble, 430-person crowd, ornate
double-arm lamps, clear sky.

Still open after this snapshot:

1. **OSM Никольская башня (tile 0_0 bld 196, h=70.4) still renders** — `isLandmarkExcluded(33.1,141.7)`
   is still false (2/8 ring vertices are inside the exclusion, centroid just outside the Kremlin hull).
   Visible as a tall dark/brown grid tower behind the wall in the `north` view and at the right edge of the
   `mausoleum` view. Fix: footprint/vertex-based exclusion or an explicit exclusion box for bld 196.
2. **Paving polygon does not reach the Kremlin wall around the Mausoleum** — `pointInRedSquare(226.4,157.9)`
   and `(222,162)` are false while `(215,170)`/`(205,178)` are true; the `mausoleum` viewpoint sits in that
   ~10–20 m strip, which renders as flat grey base/sidewalk with a dark band across the foreground. Road
   ribbons that survive inside the square: class 6 near (215,170) (suppression only applies when a majority
   of the whole way lies inside) and footways class 9 at (224.4,159.5)–(227.1,156.5)–(253.8,126.5).
   Extend the paving outer ring to the wall/necropolis or clip every ribbon segment inside the square.
3. **GUM still absent from the hero frame**: START_PLACES `red-square` is still 55.75373,37.62076,h140;
   with correct GUM at 55.754515,37.621088,−42° the arcade is just outside the left FOV and the hero left is
   the flat pink Средние торговые ряды. Candidate starts tested on 9c92c99: 55.75420,37.62010,h128
   (GUM left + Mausoleum right + Spasskaya) and 55.75490,37.61870,h134 (GUM left + St Basil centre).
4. **Lenin Mausoleum still reads near-black** in midday light; granite tiers, granite trim and «ЛЕНИН»
   frieze are barely legible. Needs lighter labradorite/red-granite values or fill light.
5. **GUM facade** is still flat pale cream with dark rectangular holes, no awnings/shopfronts/ГУМ lettering/
   glass vaults seen from the square; Средние торговые ряды is still a flat pink OSM box (facade branch not
   merged in 9c92c99).
6. Paving texture reads as a regular running-bond brick grid; references show smaller irregular granite
   setts with finer joints and occasional lighter slabs/blocks.


## 8. After-wave snapshot 3 — `origin/main` 0928d10

Scratch clone verification of the integrated wave after bike-02/03/05/06/07/08/12/13/14/15: `npm test` **73/73
pass**, `npm run build` green (`assets/index-DzYZPQ-c.js`), updated 8-view harness (added `start` = real
START_PLACES pose; fixed `mausoleum` viewpoint) **8/8** at 1440×900, **0** page/console/request errors,
161–261 draw calls, 0.97–1.36 M triangles, 0 m landing shift on every view. Contact sheet:
[after-0928d10-contact.jpg](after-0928d10-contact.jpg).

Verified fixed / now reading well: Никольская башня OSM extrusion gone (bld 196 now excluded 8/8 vertices);
GUM facade with glass windows, warm arcades, ГУМ pediment; Средние торговые ряды replaced by a detailed
red-brick/white-stone arcaded landmark; Mausoleum/Lobnoye/Minin materials readable in the start view;
Historic Museum/Resurrection/Kazan north ensemble; crowd, lamps, setts. Default start pose shows
GUM arcade left + Mausoleum right + St Basil centre + Spasskaya right.

Harness correction: the old `mausoleum` view (55.75440,37.62090,h230) turned out to sit on GUM's SW
footprint edge after correct georeferencing — outside the Red Square paving polygon — so its flat grey
foreground was NOT a paving hole in the square; the view was replaced with 55.75337,37.62098,h305.
The paving ribbon-suppression fix is confirmed working on the square itself.

Remaining polish items (minor): paving rows still form a visibly regular moiré at distance; Mausoleum is
still a dark silhouette when back-lit from the NE (readable from the west/start side); a hard-edged light
granite apron strip remains between the setts and the wall near the Senatskaya tower; crowd figures are
blocky up close; landmark PBR materials (bike-11) still awaiting merge for brick/stucco realism.

## 9. MISSION V4 wave 1 — 2026-12-23 (build `assets/index-KSvqJVFc.js`)

Full report: [V4_REPORT.md](V4_REPORT.md); plan/gap analysis: [V4_PLAN.md](V4_PLAN.md).

- Test suite 159/159, build green, 8-view default + low captures 0 errors, 0 m landing shift.
- New evidence: [v4/contact.jpg](v4/contact.jpg), [v4/v4-before-after-key.jpg](v4/v4-before-after-key.jpg),
  [v4/v4-before-after-rest.jpg](v4/v4-before-after-rest.jpg), aerial survey frames
  [v4/aerial-satellite.png](v4/aerial-satellite.png), [v4/aerial-elevated-north.png](v4/aerial-elevated-north.png),
  [v4/aerial-elevated-south.png](v4/aerial-elevated-south.png), [v4/aerial-cover-clean.png](v4/aerial-cover-clean.png).
- Changes: 2048²/10 m irregular sett paving with manual mip fade (far moire greatly reduced); GUM awnings,
  lit shopfronts, rustication, risalit attics, roof oculi; lower warm sun + rewritten cumulus/cloud shade +
  haze + filmic grade; Kremlin brick relief/normal, white trim, chevron merlons, Spasskaya clock dials/belfry/star;
  St Basil red-brick tent, rosette kokoshniki, patterned domes; Historical Museum/Kazan/Resurrection Gate ornament;
  QA aerial/elevated survey camera (`window.__bikeMoscow.survey`, QA-only) and `tools/qa/v4-survey-check.mjs`.
- Still not photographic: crowd/trees/vehicles (separate phases), generic periphery city blocks, no SSAO/GI,
  procedural-only surface weathering, far paving fades to plain grey (anti-moire trade-off).
