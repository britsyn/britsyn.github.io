# 030 — Roofs and Rooftop Structures (Buildings and Architecture)

**Verdict: PARTIAL.** Flat-roof triangulation is numerically sound across every drawn OSM building (198,814), and rooftop boxes are present, sparse and deterministic by construction. However, placement has **no containment check**: 25.41% of boxes have sampled geometry outside the roof ring and 13.37% have their centre outside the building at all. The AGENTS.md acceptance line for role 30 (“Rooftop units sparse, deterministically seeded, never floating”) is therefore **not met**. The role-owned file src/world/roofs.ts does not exist; all roof code is inline in src/world/tileGeometry.ts.

## What is actually implemented

- **Building roof / wall loop** — [tileGeometry.ts:252–300](/Users/artembritsyn/Downloads/bike_msc/src/world/tileGeometry.ts#L252-L300). Every OSM building is a flat-topped extrusion: ring → vertex-mean centroid → landmark exclusion → style batch. `h` is clamped 3–360 m, `gY = terrain.heightAt(centroid)`, `bottom = gY − 0.55`, `top = gY + h` (:260–261). Walls are 8 style batches (:253, :297–299). There is no hole support: `RawBuilding` is only `{ p, h, s, n? }` ([types.ts:2](/Users/artembritsyn/Downloads/bike_msc/src/types.ts#L2)).
- **Roof triangulation** — [tileGeometry.ts:277–283](/Users/artembritsyn/Downloads/bike_msc/src/world/tileGeometry.ts#L277-L283). `triangulatePolygon(ring, [])` (:278; implementation :71–84, via `THREE.ShapeUtils.triangulateShape`, with a fan fallback at :79–82) → one `addUpwardTriYZ` triangle per face at `top` (:282; helper :94–104, which forces the normal to +Y). The loop indexes `ring[f[i]]` rather than `roofTri.pts[f[i]]` (:280). The roof is flat and single-elevation; no parapets, pitched roofs, skylights or edge trim exist for OSM buildings.
- **Roof material / mesh** — [facadeMaterials.ts:144–148](/Users/artembritsyn/Downloads/bike_msc/src/render/facadeMaterials.ts#L144-L148): one shared `MeshStandardMaterial` for all 8 styles, colour `0x575d5b`, roughness 0.96, metalness 0, no vertex colours or texture. All roof triangles and all rooftop boxes go into one per-tile `roofBatch`, built once with `useColor=false` at [tileGeometry.ts:300](/Users/artembritsyn/Downloads/bike_msc/src/world/tileGeometry.ts#L300) (mesh name `roofs`, cast/receive shadow true).
- **Rooftop boxes** — [tileGeometry.ts:284–294](/Users/artembritsyn/Downloads/bike_msc/src/world/tileGeometry.ts#L284-L294), geometry from `addBox` (:156–172, six quads = 12 triangles, axis-aligned). Gate: `area > 420 && h > 12 && bboxW > 6 && bboxD > 6` (:288); `hash32(tx+31, tz+17, index)` (:289, pure hash, no RNG); `(hsh & 3) !== 0` → 75% take-rate (:290); one box maximum per building; `w = min(bboxW*0.24, 5.5)`, `d = min(bboxD*0.24, 5.5)`, `bh = 1.6 + ((hsh>>>8)%24)/10` (1.6–3.9 m); centre = vertex-mean centroid + up-to-±2.1 m jitter on both axes (:292). Base is `top`, so there is no vertical float relative to the roof plane itself.

## Data audit (static, current tiles)

Method: one tsx script (temporary, not committed) read the manifest + all 1,404 tile JSONs (`tx/tz` from manifest, `TILE_SIZE` 1024 from config), imported `isLandmarkExcluded`, reproduced `cleanRing`/`area2D`/`hash32` and the exact box predicate, and called the same `THREE.ShapeUtils.triangulateShape`. Box containment = 17×17 point-in-polygon grid over the rectangle (289 samples/box; ray-casting). No browser, Playwright, build or screenshot was run; no source file was edited; results below are deterministic formula reproductions, not a checked-in test.

| Metric | Result |
|---|---|
| Tiles / buildings | 1,404 tiles; 198,951 buildings; 137 landmark-excluded; **198,814 drawn**; 0 invalid rings |
| Roof faces | **891,897** (avg 4.49/building); **0** earcut fallbacks; **0** out-of-range indices; **0** buildings with area error >1% |
| Roof area fidelity | sum of triangle areas **145,346,187.825 m² = polygon area** (ratio 1.000000); 159 faces (0.018%) < 1e-7 m² rounding slivers |
| Box eligibility | 61,788 buildings (31.07% of drawn) pass the gate; **46,404** boxes chosen (75.10% of eligible, 23.34% of drawn); 15,384 skipped by hash |
| Box area | 1,352,392 m² = **0.93%** of roof area → sparse |
| Box tris | 556,848 = 38.44% of the 1,448,745-triangle roof bucket (roof + box) |
| **Containment** | 34,611 (74.59%) fully inside; **11,793 (25.41%) have ≥1 sample outside**; **6,205 (13.37%) centre outside**; 10,041 (21.64%) have centre-to-edge distance < half-diagonal |
| Overhang estimate | 1,850,351 / 13,410,756 samples outside = 13.80%; ≈ **192,953 m²** of box footprint outside rings (14.3% of box area) |
| Bottom face winding | literal addBox bottom quad raw normal (0,+4,0), passed normal (0,1,0) → dot > 0 → **upward-facing, inward**, at y = top (see below) |

Concrete failures (tile file, building index, polygon area, box, samples outside of 289):
- `-10_-10.json` #19 — 2,401 m², 16-pt ring; 5.5×5.5 box at (247.8, 323.7); **all 289 samples outside, centre outside** (a whole box floating in a courtyard/off the wing).
- `-10_-10.json` #107 — 2,741 m², 64-pt ring; **289/289 outside, centre outside**.
- `-10_-12.json` #25 — 1,304 m², 6-pt ring; **118/289 outside**, centre inside (box overhangs a diagonal edge).
- `-10_-1.json` #9 — 1,929 m², 6-pt ring; 100/289 outside, centre inside.
- `-10_-10.json` #17 — 1,354 m², 26-pt ring; 11/289 outside, centre inside.

Likely cause: the placement point is the arithmetic mean of vertices (not an area centroid), which leaves non-convex/L-shaped/U-shaped rings; no point-in-polygon or edge-clearance test is done; the unrotated 5.5×5.5 m box and ±2.1 m jitter are not constrained by roof margin. The sampled failures are therefore a direct, structural consequence of lines 285–293, not a boundary-sampling artefact (6,205 centres are unambiguously outside).

## Verdict by sub-item

| Sub-item | Verdict | Evidence |
|---|---|---|
| Flat-roof triangulation / winding / coverage | **PASS** | 891,897 faces, 0 fallbacks, 0 bad indices, exact area match, normals forced +Y |
| Rooftop units exist, sparse, deterministic | **PASS (structure only)** | 46,404 boxes; 23.34% of drawn buildings; pure hash32 seed; gate at :288 |
| Rooftop units never floating / contained | **FAIL** | 25.41% partially outside, 13.37% centre outside, ≈193k m² overhang |
| Rooftop box solidity | **PARTIAL** | 5 side/top faces outward; bottom face inverted (+Y), coplanar with roof, hidden under top cap |
| Roof variation beyond flat slab | **MISSING** | single material `0x575d5b` for all 8 styles; no parapets/pitched roofs/trim; no roof colour |
| Role-owned module + dedicated evidence | **GAP** | `src/world/roofs.ts` absent (AGENTS.md role 30 file); no roof-specific test found in this audit; logic inline in tileGeometry |

## Recommendations (prioritized, max 3)

1. **P0 — make rooftop boxes prove they fit inside the roof before drawing** ([tileGeometry.ts:284–294](/Users/artembritsyn/Downloads/bike_msc/src/world/tileGeometry.ts#L284-L294)). Replace the vertex-mean centroid with an interior point from the triangulation (e.g. centroid of the largest earcut triangle) and, for each candidate rectangle, test its 4 corners + edge midpoints (or exact polygon-rectangle intersection) against the cleaned ring; shrink the box to the roof clearance or skip it when it does not fit. Acceptance assertion: 0 of 46,404 boxes with any point outside the ring (currently 11,793; 6,205 centres outside). This directly fixes the “never floating” failure.
2. **P1 — remove or re-orient the upward-facing bottom cap in addBox** ([tileGeometry.ts:166](/Users/artembritsyn/Downloads/bike_msc/src/world/tileGeometry.ts#L166)). The call passes normal [0,1,0] and its raw cross is also +Y, so the face is kept upward/inward instead of outward and is coplanar with the roof at `baseY = top`: 92,808 hidden coincident triangles (16.7% of box tris) and a z-fighting risk at the shared plane. Omit the bottom face (its only neighbour is the roof) or pass [0,−1,0]; add a face-normal unit check. The other five faces verify outward.
3. **P2 — close the ownership/acceptance gap with a deterministic roof test.** Add a Node test/export (or move the block to the owned src/world/roofs.ts and amend AGENTS.md) asserting the numbers above: 891,897 roof faces, 46,404 boxes, 0 fallbacks, area ratio 1.000000, 0 boxes outside. While there, use `roofTri.pts[f]` at :280 instead of `ring[f]` (currently equivalent because holes=[]; silently wrong once building holes are supported), and record that all roofs are flat with one grey material — parapets and per-style roof colour remain unimplemented.

**Evidence line.** Static tsx audit of 1,404/1,404 tiles: 198,951 buildings → 198,814 drawn → 891,897 roof faces with exact area match and 0 fallbacks; 46,404 boxes from 61,788 eligible; containment 34,611 fully inside / 11,793 partial (25.41%) / 6,205 centre-out (13.37%); addBox bottom normal +Y. No browser test, no source edits, no commit.
