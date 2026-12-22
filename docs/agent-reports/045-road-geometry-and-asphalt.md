# Agent 045 — Road Geometry and Asphalt (Streets and Urban Environment)

2026-12-22 · read-only specialist review. No source edits, no browser/Playwright run, no commit.

## Verdict: PARTIAL

| #45 acceptance item | Verdict | Evidence |
|---|---|---|
| Smooth miter joins | PARTIAL | interior-vertex miter is present but biased; boundary vertices are single-ended |
| Endpoint caps | MISSING | open quad strip only; no cap or skirt geometry in the file |
| Per-class colours | PASS | clamped class → ROAD_COLORS (243, 246); 13 observed class ids; getRoadMaterial uses vertexColors |
| Cross-tile seam closed | GAP | QA 076's 451 / 47,766 mismatch reproduces exactly; no fix or test landed |

## What is actually implemented

**Road construction — `src/world/tileGeometry.ts:239-250`.** `buildTileGroup` walks `tile.roads`. Per road: the class `c` is clamped to the ROAD_COLORS range (243), `w = max(0.7, road.w || 3)` (244). Classes 0–5 get a sidewalk-coloured apron at `SIDEWALK_LIFT = 0.035`, width `w + 4.8` for 0–4 and `w + 2.5` for 5 (245); the carriageway ribbon is drawn at `ROAD_LIFT = 0.065` with `ROAD_COLORS[cls]` (246). Centre dashes (0.17 m wide, 2.8 m on / 7.5 m cycle, 140–154) only for class ≤4 and width ≥6 (247). Vertical separation: ground −0.30, green 0.02, sidewalk 0.035, road 0.065, markings 0.085 (13–17). All road geometry is merged into one `roads` mesh plus one `markings` mesh per tile (249–250). The colour attribute is supplied per vertex (`Batch.addVertex` 36–40; `Batch.build` 51; `useColor=true` 249) and `getRoadMaterial()` is defined at `src/render/facadeMaterials.ts:166` with `vertexColors: true`; `ROAD_COLORS` is at `src/render/facadeMaterials.ts:188` (13 entries), `SIDEWALK_COLOR` at :193.

**Ribbon — `addRoadRibbon`, `src/world/tileGeometry.ts:106-138`.** Each point derives a unit tangent and normal (114–115). Interior vertices (1…n−2) get a miter: the chord normal from `pts[i−1]…pts[i+1]` is added to the next-segment normal, renormalised, then divided by `max(0.35, dot)` (116–119; miter length capped at ≈2.86× half-width). The first and last vertices use only the one-sided end tangent. It emits 2 vertices per point (125–129) and a quad per consecutive pair with winding fixed by a 2-D cross product (130–136); normals are (0,1,0) and UVs (0,0). There is **no endpoint cap, skirt, bevel or round end**, **no adjacent-tile input** (neither `addRoadRibbon` nor `buildTileGroup`'s signature receives a neighbour), and no special border-vertex normal. Both edges use `terrain.heightAt(centre)+lift` (121–123), i.e. no crossfall / edge-height sampling.

**Data counts (independent scan of all 1,404 tile JSONs).** 479,461 road records, all with ≥2 points (0 skipped); 38,957 km total centreline length. Class histogram: 0:58, 1:1,791, 2:7,114, 3:16,869, 4:15,610, 5:18,364, 6:151,409, 7:404, 8:589, 9:224,387, 10:2,442, 11:22,000, 12:18,424. 59,806 roads get a sidewalk apron; 36,619 qualify for dashes; widths span 1–60 m.

## QA 076 seam finding — confirmed, still open

QA 076 (`docs/agent-reports/076-streaming-audit.md:15`) scanned all 1,404 tiles: 47,766 cross-seam endpoint pairs, 451 with tangent dot > −0.97, 36 same name+class, 359/451 <1 m clip stubs. My independent Node scan reproduces every aggregate **exactly: 47,766 pairs; 451 mismatches (241 E–W + 210 S–N); 359 short; 36 same name+class**. Mismatch dots: min -0.97, p10 -0.963, median -0.896, max 0.748.

- QA's example is consistent: улица Реутовская, w=13.6, tile 13_-3 endpoint (1024,19) leaves toward (1017.9,0), tile 14_-3 endpoint (0,19) leaves toward (17.5,14.8) — dot −0.08, i.e. one continuous street whose two ribbon ends leave the boundary ~100° apart.
- Of 958,922 path endpoints, 95,404 are matched across a seam (47,766 pairs; 95,512 border records, 108 unmatched by the 0.01 m coordinate key). 863,518 endpoints are not part of any seam pair — ordinary road ends.
- Severity of the 451: 12 have dot > 0 (both inward tangents point the same way), 20 also have unequal widths. Using each tile's own endpoint normal and the better of the two non-twisted edge pairings in global coordinates, 333 pairs have a boundary-edge gap >1 m and 90 >3 m; max 18.5 m at class 5, tile (13,-3) local (1024,19), dot -0.075 (улица Реутовская). The mean is 2.13 m.
- Cause is exactly as QA stated: the miter exists only for interior vertices (116–119); border endpoints use one-sided normals. Because both tile paths terminate at the same boundary coordinate, a shared boundary miter could be computed without changing the tile data; no such code exists.
- **Fix status: not landed.** The post-checkpoint `git diff -- src/world/tileGeometry.ts` is 3 insertions / 1 deletion: `disposeTileGroup` now calls `inst.dispose()` (339–344). `addRoadRibbon` and lines 239–250 are unchanged. QA 076 was paused before writing a test (its line 3); `tests/` has no road-seam test (only collision, collision-seam, coords, player).

## Code-review gaps beyond QA

1. **The interior miter is not an exact angle bisector.** Lines 114–119 build the chord normal (the bisector for equal adjacent lengths) and then add the next-segment normal again before dividing by the dot with that chord normal. At a 90° bend with half-width h the code's offset is (h, −0.414h) instead of the true (h, −h): one edge sits 0.414h from the centreline at the vertex, i.e. width 1.414h rather than 2h — a pinch at sharp corners. Gentle bends are nearly unaffected.
2. **No caps at all.** 863,518 seam-unpaired endpoints are bare open ribbon ends; the #45 acceptance explicitly asks for endpoint caps.
3. AGENTS.md lists `src/world/roadTypes.ts`, but the file is absent from `src/world`; client-side class ids are raw integers with no name mapping (only numeric ordering is used).

## Recommendations (priority order)

1. **P0 — close the seam joins, then lock them with a test.** For each matched boundary endpoint, compute one shared join normal from both tiles' inward tangents (e.g. `m = normalize(n_prev + n_next)` scaled by `1 / max(0.35, dot)`, clamped; a small round join where the angle is too sharp) and offset both ribbons from it. First merge/drop terminal clip stubs (<1 m, 359/451); treat the 12 dot > 0 pairs as data split errors. Add a Node regression over all 1,404 tiles asserting tangent dot ≤ −0.97 (or edge gap ≤0.05 m) with only documented exceptions. This is the direct QA 076 fix; a "tile overlap" alternative brings z-fighting, so neighbour continuation is cleaner.
2. **P1 — correct the interior miter formula and pin it with a unit test.** Use the previous- and next-segment normals directly: `m = normalize(n_prev + n_next)`, scale by `1 / max(0.35, dot(m, n_prev))`; drop the chord-normal-plus-next shortcut. A 90° synthetic bend test should assert both boundary distances at the vertex equal the half-width.
3. **P1 — implement endpoint caps / skirts for the 863,518 seam-unpaired ends.** Add a flat cap quad at each end at road height (optionally rounded) plus a short vertical skirt; this turns the MISSING endpoint-caps item into a pass. It is potentially ~1.7M extra triangles if every one of the 863k ends gets a 2-triangle cap, so cap only class ≤5 or near-player ends first and measure.

_Evidence: read of src/world/tileGeometry.ts (349 lines), src/render/facadeMaterials.ts; two independent Node scans over all 1,404 public/world/tiles JSONs (first: 47,766 pairs / 451 mismatches; second: severity + 958,922 endpoints); git diff; tests/ listing. No Playwright/browser run._