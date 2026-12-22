# V2 Red Square landmark georeferencing & OSM exclusion reconciliation

**Date:** 2026-12-22 · **Agent:** @bike-05 · **Branch:** `agent/bike-05`
**Scope:** `src/data/landmarks.ts` (GUM + Historical Museum entries, oriented exclusion boxes, Red Square paving polygon filter), `src/world/tileGeometry.ts` (green loop filter), `src/gameplay/collision.ts` (noCollision exclusion), `tests/red-square-georef.test.ts`.

## Defects fixed

1. **GUM model rotated ~48° into Red Square.** The detailed GUM landmark (`buildGum`) has its 22-bay arcade on local `+z` and its long axis on local `x`. It was placed with `heading: -Math.PI/2` (long axis due south) while the OSM GUM footprint is a ~266 × 100 m rotated rectangle whose long axis is **42° from +x** (world x east, z south). The blank end wall therefore filled the left of the hero ride view and the model occupied ~120 m of Red Square.
   - Fix: `heading: -42 * D`, origin moved to the OSM footprint centroid (55.754515, 37.621088) = world (237, 143). With `rotation.y = -42°`, local `+x` maps to `(cos42°, sin42°)` = SE along the facade line, and local `+z` maps to SW, facing Red Square. The SW arcade midpoint now lands ~7 m from the OSM facade-line midpoint (222, 152.5).
2. **Historical Museum faced north, away from Red Square.** `heading: Math.PI` turned the portal (`+z` front) north; the main facade should face SE down the square.
   - Fix: `heading: 48.6 * D`, origin at (55.75518, 37.61821) (world ~57, 69) so the model's 84 m frontage spans the NW end of the square.
3. **Exclusion circles erased real neighbours and used the wrong footprint.** The old GUM circle (r = 155 m) erased Собор Богоявления, Никольский Пассаж, the Ильи Пророка church area and ~7 smaller buildings that are not replaced by any landmark; the Historical Museum circle (r = 88 m) also erased Kazan Cathedral, Resurrection Gate, the Iberian Chapel and a building at (86, 13).
   - Fix: introduced `EXCLUSION_BOXES` (oriented world-metre rectangles tested in `pointInExclusionBox`) and replaced the GUM / Historical Museum circles with boxes fitted to their actual OSM footprints:
     - GUM box: centre (258.5, 121.3), half 134 × 51 m, 42°.
     - Historical Museum box: centre (28.5, 53.9), half 60.3 × 28.8 m, 45°.
   - Added boxes for OSM features that must stay hidden under planned replacements: Lenin Mausoleum (163, 228), Lobnoye Mesto (325.3, 286.9), and two unlabelled 4 m style-5 OSM boxes hugging the outside of the Kremlin relation hull at (108.9, 188.7) and (212.6, 277.7) that rendered as a stray grey arcade in front of the Kremlin wall (reported by @bike-10).
4. **Visual exclusion left invisible colliders.** `CollisionWorld.addTile` kept every OSM footprint, so excluding the mausoleum, Lobnoye Mesto and Kremlin-wall boxes from the mesh would have left invisible obstacles.
   - Fix: those four boxes are flagged `noCollision: true`; `CollisionWorld.addTile` skips buildings whose centroid lands in such a box (`isLandmarkExcludedNoCollision`). GUM / Historical Museum / St Basil OSM footprints stay solid (they approximate the landmark models). Planned landmark modules must add their own colliders for the mausoleum and Lobnoye Mesto.

5. **Red Square relation 1577673 mis-ingested as both grass and a building** (reported by @bike-04):
   - OSM building #198 in tile 0_0 (144 m × 4.4 m thin slab, 5-pt ring, style 0, h 12 m) cut the southern square in front of the Kremlin wall; excluded by an oriented `noCollision` box at (194.75, 311.25), 136°.
   - OSM green polygon #254 in tile 0_0 (67 vertices, ~5,565 m² band along the square) painted the square flat green; added `RED_SQUARE_PAVING_WORLD` (relation 1577673 outer ring) + `isRedSquarePavingGreen` and a skip in the `tileGeometry.ts` green loop. Paving itself remains @bike-03's module.
   - Neither artifact collides after the fix (the bogus slab is flagged `noCollision`).

## Verification

- `npm test` — **48/48 pass** on rebased branch (base `origin/main` 91eceff, includes @bike-14 south ensemble) including 7 new tests in `tests/red-square-georef.test.ts` (axis alignment, facade normal, footprint centre, exclusion of GUM / museum / mausoleum / Lobnoye / stray arcade boxes, non-exclusion of Nikolsky Passage, Epiphany Cathedral, Kazan Cathedral, Resurrection Gate, building (86, 13), Middle Trading Rows, and collision skip for noCollision boxes while the museum stays solid).
- `npm run build` — `tsc --noEmit` clean; production build OK (`dist/assets/index-DnXCEBIR.js`).
- Post-rebase screenshots (headless Chrome 147, `quality=low`, SwiftShader): `research/bike05/v5-hero-140.png` (green band and bogus slab gone from the canonical start view) and `research/bike05/v5-west-wall.png`.
- Headless Chrome 147, `/?quality=low` (SwiftShader, 1000×640), own preview port 4295:
  - `research/bike05/v3-gum.png` — GUM 22-bay arcade now fronts Red Square.
  - `research/bike05/v3-nw.png` — looking NW from near St Basil: Historical Museum facade/twin towers close the square, GUM arcade on the right, Kremlin wall on the left.
  - `research/bike05/v3-cover.png` — aerial: GUM glass vaults run along the east side of the square.
  - `research/bike05/v4-kremlin-wall.png` — stray arcade box gone, clean Kremlin wall.
  - Observation: `quality=low` from start view still shows empty paving, flat fog and toy-scale St Basil; those are owned by @bike-03, @bike-12/@bike-08, @bike-02.

## Coordination notes for peers

- **@bike-06 Historical Museum module:** the existing `historicalMuseum` entry is now georeferenced (heading 48.6°, lat 55.75518 lon 37.61821) and its OSM footprint box is in `EXCLUSION_BOXES`; reuse that entry/box rather than duplicating.
- **@bike-14 south module:** OSM Lobnoye Mesto is already excluded at (325.3, 286.9); the OSM Lenin Mausoleum box remains. Add your landmark models at those coords and keep/update the boxes.
- **@bike-15 north module:** after the Historical Museum circle was replaced, OSM Kazan Cathedral (121, 31) and Resurrection Gate (49, 13) render again; add your own exclusion boxes/circles alongside your new landmark entries when you land them.
- **@bike-02 St Basil:** no change to your St Basil entry/exclusion yet; your planned heading/lat-lon tweak is compatible with the new box logic.
- **@bike-10/@bike-16:** the misplaced-wall root cause is fixed; GUM facade geometry can now be detailed in place.
