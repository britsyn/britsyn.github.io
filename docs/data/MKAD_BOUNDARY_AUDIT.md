# MKAD BOUNDARY AUDIT — actual polygon and current tile coverage

**Status:** complete (Phase 0A data audit, board task-24, owner `mkad-boundary`)  
**Date:** 2026-12-22 (UTC)  
**Scope:** obtain/derive an actual MKAD boundary polygon, validate it, and measure how much of the MKAD interior the current world tile extent covers. No renderer or visual code was touched.

## 1. Result

| Question | Answer |
|---|---|
| Trustworthy MKAD polygon | **Yes** — derived from OpenStreetMap relation **2094222** «Московская кольцевая автомобильная дорога» (629 member ways, `route=road`, `distance=108.9`, `wikidata=Q925808`) in the local extract `data/raw/Moscow.osm.pbf`. ODbL-1.0, © OpenStreetMap contributors. |
| MKAD interior area (primary polygon) | **865.13 km²** (unsimplified 865.15 km²); perimeter 108.22 km |
| Outer envelope (to outer carriageway edge) | **867.91 km²** (corridor 2.76 km²) |
| Current tile extent | **1,472.2 km²** (1,404 tiles, 36 × 39 × 1,024 m) |
| MKAD interior covered by tile extent | **865.13 / 865.13 km² = 100.000 %** |
| **Uncovered MKAD interior** | **none** — `coverage.uncovered_interior = []`, uncovered area 0.000 km² |
| Tile extent inside MKAD | 865.13 km² = **58.76 %** |
| Tile extent outside MKAD | 607.08 km² = **41.24 %** |
| Tiles intersecting the MKAD interior | 888 (759 fully inside, 129 partial); 516 outside |
| Missing tiles in the 36 × 39 grid | 0 of 1,404 |

**Verdict:** the current tile extent covers the entire MKAD interior. There is no uncovered interior area to list. This replaces the honest limitation in `docs/COVERAGE.md` that its audit was "not a point-in-polygon ... MKAD boundary audit".

## 2. Polygon source, definition and derivation

* **Source:** OpenStreetMap relation [`2094222`](https://www.openstreetmap.org/relation/2094222), `type=route`, `route=road`, `name=Московская кольцевая автомобильная дорога`, `short_name=МКАД`, `distance=108.9`, `start_date=1962-11-05`, `wikidata=Q925808`.
* **Licence:** ODbL-1.0, © OpenStreetMap contributors. The polygon is a derived database product and inherits ODbL attribution.
* **Extract:** `data/raw/Moscow.osm.pbf`, sha256 `518ee6f002a93324cbbc4e457eae3a77f2bd9b0904de2c647cfa0a81d1d293c9` (same PBF the world was built from).
* **Why this relation:** it is the OSM ring-road route for MKAD itself. OSM administrative boundary relation 102269 («Москва») is **not** an MKAD boundary — it includes New Moscow and Zelenograd outside the ring — so it was not used. A web search for an official/open-data "within MKAD" polygon returned no usable polygon within the timebox; no official polygon is claimed.
* **Members:** all 629 relation members are ways (`highway=trunk` for all 629); 2,667 member nodes; 0 missing member ways.
* **Derivation (deterministic):**
  1. Read the relation members and their node geometry from the local PBF with pyosmium (2 passes: relation, then ways with `locations=True`).
  2. `unary_union` the 629 carriageway LineStrings (both directions, ramps included) and `polygonize` the noded linework.
  3. `polygonize` returns exactly **two faces**: the interior face bounded by the **inner carriageway edge** (865.149 km²) and the annular **carriageway corridor** between the inner and outer edges (2.763 km²). The corridor *hole* is exactly the interior face, i.e. the ring is topologically closed.
  4. **Primary boundary** = interior face (conservative "within MKAD"). **Outer envelope** = union of the two faces (boundary at the outer carriageway edge). Both are delivered as features in the GeoJSON; the coverage audit uses the primary (conservative) polygon.
  5. Project to world metres with `tools/geo/crs.py` (`LAT0=55.7558, LON0=37.6173, R=6371008.8`), simplify with Douglas–Peucker, `preserve_topology=True`, tolerance **5 m**, orient CCW, round lon/lat to 7 decimals (≈1 cm), then validate the rounded WGS84 polygon.

## 3. Geometry validation

Validated on the delivered, rounded WGS84 polygon (`boundary.validation` in the JSON):

| Check | Value |
|---|---|
| `shapely.is_valid` | **true** (`Valid Geometry`) |
| Exterior ring simple (no self-intersections) | **true** |
| Ring closed | **true** |
| Interior rings / holes | 0 |
| Orientation | CCW (RFC 7946) |
| Vertex count | 161 (unsimplified: 997) |
| Simplification area delta | 0.0241 km² (0.0028 %) |
| Simplification symmetric difference | 0.140 km² = **0.0162 %** of the interior |
| Simplification Hausdorff distance | 4.85 m |
| Outer envelope | valid, simple, closed, CCW, 160 vertices, 867.891 km² (simplified) |

Sanity point checks (WGS84 → world → `contains`): Kremlin 37.6175,55.7520 **inside**; MSU 37.5306,55.7026 **inside**; VDNKh 37.6325,55.8264 **inside**; Zelenograd 37.2,56.0 **outside**; 37.6,55.56 (south) **outside**; 37.6,55.92 (north) **outside**.

Sanity length check: derived unsimplified inner perimeter 108.23 km vs the relation `distance` tag 108.9 km (0.6 % shorter, consistent with the inner carriageway edge vs the road axis).

Bounds (delivered polygon, WGS84): lon 37.369157 .. 37.843065, lat 55.572061 .. 55.910925  
World metres: x -15526.8 .. 14126.6, z -17249.1 .. 20430.8.

## 4. Coverage method

* **Tile extent:** `public/world/manifest.json` (generated 2026-12-22T11:59:41Z, sha256 `471470e6fa195a16913016a87b6380c1fae8d94ddf57e6f90051335c0950cad3`): tileRange tx -19..16, tz -18..20, tileSize 1024 m, extent x -19456..17408, z -18432..21504, 1,404 tiles. All 1,404 grid cells are present in the manifest and the union of listed tile squares equals the extent rectangle exactly.
* **Covered** = `interior_polygon ∩ union(existing tile squares)`; **uncovered** = `interior_polygon − union(existing tile squares)`. Uncovered components are listed (WGS84 geometry) only when area ≥ 1 m². There are none.
* **Tile classes** from `area(tile ∩ interior) / tile area`: fully inside ≥ 99.9 %, partial >1 m² otherwise, outside ≤ 1 m².
* Margins from the MKAD bounds to the tile extent: north **1,183 m**, south **1,073 m**, west **3,929 m**, east **3,281 m**. The whole polygon lies inside the extent, hence 100 % coverage.

### Coverage numbers

| Metric | km² | % |
|---|---:|---:|
| MKAD interior (primary polygon) | 865.13 | 100.00 of MKAD |
| Covered by existing tile extent | 865.13 | **100.000 %** of MKAD |
| Uncovered MKAD interior | 0.00 | 0.000 % |
| Tile extent | 1,472.20 | 100.00 of extent |
| Tile extent inside MKAD | 865.13 | 58.76 of extent |
| Tile extent outside MKAD | 607.08 | 41.24 of extent |

Tile counts: 888 intersecting = 759 fully inside + 129 partial; 516 outside; 1,404 present, 0 missing.

## 5. Uncovered MKAD interior

**None.** `mkad_coverage.json → coverage.uncovered_interior` is `[]`; the geometric difference is empty (uncovered area 0.000 km²; the 1 m² threshold is far above numerical noise). No MKAD interior polygon lies outside the current tile extent; no interior tiles are absent from the manifest.

## 6. Content gaps (not geometric coverage gaps)

Diagnostic only, recorded in `coverage.content_gaps`: of the 888 tiles intersecting the MKAD interior, **19 have zero buildings** in the manifest. They cover **17.73 km² = 2.05 %** of the MKAD interior and all have roads (5–158 records), green and trees; they are geometrically covered and almost certainly forest/park/water tiles. **0** intersecting tiles have zero roads; **0** have zero features.

Zero-building intersecting tiles (tx,tz): (-16,1) (-15,1) (-4,13) (-4,14) (6,-10) (7,-13) (7,-12) (7,-11) (8,-12) (8,-11) (8,-10) (9,-11) (9,-10) (9,-9) (10,-11) (10,-10) (10,-9) (10,2) (11,-3).

This is a warning about building-data completeness in green/forest areas, not about tile-extent coverage. It does not change the 100 % geometric coverage result.

## 7. Files and reproduction

| File | Content | sha256 |
|---|---|---|
| `data/enrichment/mkad_boundary.geojson` | FeatureCollection: `mkad-interior` (primary) + `mkad-outer-envelope`; WGS84 lon/lat (CRS84); 9,101 bytes | `9f18b21d19782b747191ed0598fc57fac97925832ca324abac7381c1eb0d1bb3` |
| `data/enrichment/mkad_coverage.json` | full coverage audit, validation, provenance, tile lists | `257ebeeaba504593cd13da1c7dc34203b4b5c068bfeb0b6226ed189e0b4b14e7` |
| `tools/geo/enrich/mkad_boundary.py` | reproducible pipeline that writes both above | `d81c2d72dc95390ead77c3af8952b5b591e7bf07a24e2c0fd7c4676fd4da3a5d` |

Reproduce (~25 s, reads the PBF only):

```bash
.venv/bin/python tools/geo/enrich/mkad_boundary.py
```

The run prints the relation/way counts, then writes the GeoJSON and the coverage JSON. Geometry and numbers are deterministic; only `generated` timestamps change on rerun. Requirements: `.venv` with `pyosmium` and `shapely` (already installed), plus `tools/geo/crs.py` for the shared projection.

## 8. Limits and caveats

* The polygon is **derived from OSM road geometry** (crowd-sourced, ODbL), not an official cadastral boundary. It is a faithful operational "within MKAD" boundary but not a legal one.
* "MKAD boundary" has no single official line. We take the **inner carriageway edge** (conservative: excludes the 2.76 km² road corridor). If a consumer needs the boundary at the outer edge, use feature `mkad-outer-envelope` (867.91 km²). Coverage is 100 % under either definition because the extent margins are ≥ 1,073 m.
* Simplification at 5 m changes the polygon by 0.140 km² symmetric difference (0.0162 %); the GeoJSON is the simplified polygon and the coverage numbers use it. The unsimplified interior was 865.149 km².
* Coverage means **tile-extent / tile-existence coverage only**. It does not assert that every square metre has buildings or complete attributes; the 19 zero-building tiles above are the visible content caveat.
* No official Moscow open-data MKAD polygon was obtained (web search produced no usable open polygon in the timebox). The OSM relation derivation is the evidenced source used.
