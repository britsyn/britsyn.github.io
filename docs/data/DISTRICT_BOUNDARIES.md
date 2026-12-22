# DISTRICT BOUNDARIES — Moscow okrugs and districts for the world extent

**Task:** `task-25` (district-boundaries, Phase 0A) · **Status:** delivered (data-only, no renderer changes)\
**Artifacts:** `data/enrichment/districts.json`, `tools/geo/enrich/districts.py`, this document\
**Generated:** 2026-12-22T14:13:55Z · **Input:** `data/raw/Moscow.osm.pbf` (86,000,000 bytes, sha256 `518ee6f002a93324cbbc4e457eae3a77f2bd9b0904de2c647cfa0a81d1d293c9`)\
**Licence:** OSM data © OpenStreetMap contributors, ODbL 1.0. Attribution: "Boundary data © OpenStreetMap contributors, ODbL 1.0".

## TL;DR

* The PBF contains **120 admin_level=8 districts**, **10 admin_level=5 administrative okrugs** and 2 admin_level=4 regions (Moscow, Moscow Oblast).
* **111 districts** have complete stitched boundary polygons (924.65 km², 62.8% of the 1472.20 km² world extent).
* **5 districts** have only a provisional clipped **fragment polygon** (27.31 km²) — `kosino-ukhtomsky`, `kuntsevo`, `molzhaninovsky`, `severny`, `vostochny`. These are useful for point lookup but do **not** cover the whole district.
* **4 districts are unresolved** because the extract clipped their boundary ways and no reliable closure exists: `kommunarka`, `filimonkovsky`, `vnukovo`, `severnoye-butovo`. Their geometry is `null`; candidates are recorded in `unresolved_faces`.
* **Lookup geometry** (111 complete + 5 fragments) covers **951.96 km² = 64.66%** of the world extent. The remaining **520.24 km² (35.34%)** is unresolved and is a mix of clipped Moscow districts and Moscow Oblast land — it is not all city territory.
* **1013 / 1404 tiles** intersect a district; 811 are fully covered by resolved geometry, 202 partially, 391 only unresolved. 633 tiles are mixed (≥2 districts), 520 have ≥2 districts holding ≥5% each ("ambiguous" by the JSON flag).
* No district polygons overlap (0.0000 km²). The planar face partition covers the extent exactly (1472.201 km², 122 faces).
* All 111 complete districts contain their OSM `label`/`admin_centre` point; 17/17 curated landmarks in `src/data/landmarks.ts` resolve to a district with no boundary ambiguity (sanity check only).

## 1. What the PBF actually contains

Scanned with pyosmium 4.4.0 (relations with `boundary=administrative`, levels 4/5/8; all 2,853 referenced way ids; labels read separately). Values below are from the current PBF, not from prior notes.

| admin_level | relations | meaning | geometry result |
|---:|---:|---|---|
| 4 | 2 | Москва (102269), Московская область (51490) | both clipped/open: 189 / 389 way members missing; **no level-4 polygon produced** |
| 5 | 10 | administrative okrugs | 4 complete okrug polygons: `cao`, `szao`, `yuvao`, `yuao`; 6 clipped (no polygon) |
| 8 | 120 | city districts (районы) | 111 complete, 5 partial fragments, 4 unresolved |

District count by okrug (from the okrug relations' `subarea` members; all 120 districts are assigned to one of the 10 okrugs):

| okrug | ref | districts | okrug polygon | known district area km² |
|---|---|---:|---|---:|
| `sao` | САО | 16 | clipped | 88.104 |
| `zao` | ЗАО | 12 | clipped | 148.749 |
| `szao` | СЗАО | 8 | complete | 92.970 |
| `svao` | СВАО | 17 | clipped | 93.260 |
| `yuvao` | ЮВАО | 11 | complete | 110.877 |
| `yuao` | ЮАО | 16 | complete | 130.578 |
| `yuzao` | ЮЗАО | 11 | clipped | 75.899 |
| `vao` | ВАО | 16 | clipped | 145.630 |
| `cao` | ЦАО | 10 | complete | 65.889 |
| `nao` | НАО | 3 | clipped | 0.000 (all 3 districts unresolved) |

**No okrug/district relations exist in this PBF for Зеленоградский (ЗелАО) or Троицкий (ТАО) okrugs** — they lie outside the current world extent/coverage. `admin_level=4` rings are also clipped (16 odd endpoints each), so the level-4 Moscow boundary cannot be used to separate "Moscow but unresolved" from Moscow Oblast.

The PBF header bbox is `37.322..37.881 lon / 55.566..55.916 lat`, but boundary ways are kept whole where they cross it (e.g. northern chains reach z ≈ −22,400 m, outside the world extent z ∈ [−18,432, 21,504]). **121 way members of 9 district relations are missing from the extract**, which is what opens those rings. No missing arc was invented.

## 2. Method (reproducible, deterministic except timestamp)

`tools/geo/enrich/districts.py` (uses .venv: Python 3.11.5, pyosmium 4.4.0, Shapely 2.2.0):

1. **Read** all `boundary=administrative` relations (levels 4/5/8) and the ways/nodes they reference; project lon/lat → world metres with the existing CRS (`x east, z south; lat0=55.7558, lon0=37.6173; R=6371008.8`).
2. **Stitch** way node-sequences by endpoint node id into closed rings / open chains, separately for `outer` and `inner` roles. A relation is **complete** only when no outer or inner chain is open. Its polygon = outer rings with inner rings assigned by containment.
3. **Planar partition of the world extent** `[-19456,-18432,17408,21504]` from all 2,420 present district `outer` way lines clipped to the extent + the extent ring. Shapely `unary_union` + `polygonize` → **122 faces**, total area 1472.201 km² = extent area (asserted). Faces are disjoint.
4. **Complete faces:** face representative point inside a complete district polygon (asserted overlap > 0.999 of the face). This assigns 111 faces to the 111 complete districts.
5. **Clipped district fragments:** for each residual face, measure how much of its boundary (2 m buffer) lies on each incomplete district's clipped linework. Accept a **provisional fragment** only when **exactly one** incomplete district overlaps ≥100 m and its overlap is **≥50% of the face perimeter**. Result: 6 faces → 5 districts (`kuntsevo` has two faces: its 12.88 km² main ring + a 0.36 km² pocket; the other four have one face each). This rule is a geometric adjacency heuristic, not proof of administrative identity — treat these geometries as **partial**.
6. **Everything else is unresolved.** No polygon is created from label points: for example the `Восточный` and `Северное Бутово` labels fall inside 149.16 km² and 113.97 km² residual faces that also contain Moscow Oblast land, so label containment alone would misattribute oblast territory. Those faces are listed with areas and candidate districts.
7. **Tile lookup** by exact area intersection of the 116 lookup geometries with each of the 1,404 1024 m tiles; shares rounded to 4 decimals, sub-0.01% slivers dropped. `unresolved_share = 1 − Σ district shares` (raw area, not rounded shares).
8. **Validation** and JSON export.

### Unresolved faces (5; 520.24 km²)

| face | area km² | candidate districts (boundary overlap / face perimeter) |
|---:|---:|---|
| 0 | 149.158 | Kosino-Ukhtomsky 0.043 · Severny 0.016 · Vostochny 0.013 |
| 2 | 113.971 | Severnoye Butovo 0.123 · Kommunarka 0.065 · Kosino-Ukhtomsky 0.040 |
| 3 | 58.811 | Kommunarka 0.721 · Filimonkovsky 0.208 · Severnoye Butovo 0.134 |
| 4 | 166.584 | Kuntsevo 0.059 · Kommunarka 0.054 · Filimonkovsky 0.054 · Vnukovo 0.045 · Molzhaninovsky 0.013 |
| 6 | 31.719 | Severny 0.063 · Molzhaninovsky 0.052 |

A face is a contiguous region of the partition, not a district: faces 0, 2, 4 and 6 mix clipped district residuals with oblast land. Each entry in `unresolved_faces` also carries `osm_relation_id`, `name_ru` and `label_points_inside` (empty for all 5).

## 3. `data/enrichment/districts.json` — schema (bike-moscow/districts/v1)

Top-level keys: `schema`, `generated_at`, `provenance`, `crs`, `world_extent`, `tile_range`, `counts`, `coverage`, `validation`, `okrugs[]`, `districts[]`, `unresolved_faces[]`, `tile_lookup`. 842,152 bytes.

**`districts[]`** (120 records, sorted by key; keys are stable English slugs, e.g. `tverskoy`, `kuntsevo`, `kosino-ukhtomsky`):

| field | meaning |
|---|---|
| `key`, `osm_relation_id` | stable lookup key and OSM relation id |
| `name_ru`, `name_en`, `alt_name`, `wikidata`, `wikipedia` | names / ids from relation tags (3 PBF districts lack `name:en`: Kommunarka, Filimonkovsky, Vnukovo — English fallbacks supplied) |
| `okrug` | okrug key from the okrug relation's `subarea` membership; non-null for all 120 |
| `geometry_status` | `complete` (111) · `partial_fragment` (5) · `unresolved` (4) |
| `geometry` | GeoJSON Polygon/MultiPolygon in **world metres** (x east, z south); `null` for unresolved. 29,345 outer vertices; 115 Polygons + 1 MultiPolygon; rounded to 0.1 m |
| `area_km2` | area of the geometry at hand (null if unresolved). **Not** the official district area for partial fragments |
| `bbox_world`, `label_world` | bbox [minX,minZ,maxX,maxZ] and representative point; `null` when unresolved |
| `osm_label_world`, `osm_label_role` | OSM `label`/`admin_centre` node coordinate when present (114/120) |
| `tiles_touched` | number of tiles whose lookup lists this district with share ≥ 0.1% |
| `osm_relation_complete`, `outer_rings`, `open_outer_chains`, `missing_way_members`, `osm_relation_members` | ring topology evidence |

**`okrugs[]`** (10): `key`, `ref` (ЦАО…), names, wikidata, `district_keys`, `district_count`, `geometry_status` (`complete`/`clipped_incomplete`), `geometry` (only for the 4 complete okrugs), `area_km2` (complete only), `known_district_area_km2` (sum of resolved district areas in that okrug), `missing_way_members`.

**`tile_lookup.tiles`** — key `"tx_tz"` for all 1,404 tiles (tx = floor(x/1024), tz = floor(z/1024)):
```json
"0_0": {"districts": {"tverskoy": 0.72, "zamoskvorechye": 0.1323, "yakimanka": 0.1195, "tagansky": 0.0277, "basmanny": 0.0006},
        "unresolved_share": 0.0, "ambiguous": true}
```
* `districts` values are **area shares of the 1024×1024 m tile** (0..1), sorted desc; district keys match `districts[].key`.
* `unresolved_share` = 1 − Σ district shares (unresolved areas; includes non-Moscow land).
* `ambiguous` is **not an error flag**: true when ≥2 districts each hold ≥5% of the tile. 520 of 1013 district-bearing tiles are like this because districts are small relative to a 1 km tile. Use the shares, not a single "dominant district", for statistics.
* Tiles with no district (`districts: {}`, unclear share 1.0): 391 — mostly outskirts/oblast plus unresolved districts.

**`unresolved_faces[]`**: `face_index`, `area_km2`, `bbox_world`, `candidate_districts[]` (`key`, `osm_relation_id`, `name_ru`, `boundary_overlap_m`, `boundary_overlap_ratio`), `label_points_inside`.

**`coverage`**: the numbers in TL;DR and §4 (areas, shares, unresolved/partial district keys).
**`validation`**: area asserts, overlap, face/polygon area difference, label counts, 17 landmark → district checks.
**`counts`**: relation, district-status, tile counts.
**`provenance`**: PBF sha256/bytes, OSM replication timestamp (`2026-12-19T00:00:00Z` from header), licence, method, rebuild command.

### Lookup helpers

```bash
.venv/bin/python tools/geo/enrich/districts.py --lookup 0 0           # -> tverskoy (Kremlin area)
.venv/bin/python tools/geo/enrich/districts.py --lookup-tile -1 -1   # tile share record
.venv/bin/python tools/geo/enrich/districts.py                        # rebuild JSON from PBF (~10–35 s)
```

A point lookup in JS/Python: unproject world metres are already the polygon CRS, so test `districts[].geometry` directly with a point-in-polygon test (ray casting / turf `booleanPointInPolygon`; GeoJSON coords are [x,z], **not** [lon,lat]). Check `geometry_status`; on a shared boundary more than one polygon `covers` the point — flag `boundary_ambiguous` and pick a deterministic tie-break. Point (0,0) → `tverskoy`; tile `0_0` → tverskoy 72.0%, zamoskvorechye 13.23%, yakimanka 11.95%, tagansky 2.77%, basmanny 0.06%.

## 4. Coverage & validation evidence

| metric | value |
|---|---:|
| world extent | 1472.20 km² (36×39 tiles, 1404) |
| complete districts (111) | 924.65 km² (62.8% of extent) |
| partial-fragment districts (5, 6 faces) | 27.31 km² |
| lookup geometry total (116 districts) | 951.96 km² → **64.66%** of extent |
| unresolved faces (5) | 520.24 km² → 35.34% of extent |
| number of partition faces | 122 → area 1472.201 km² == extent area (assert) |
| district polygon overlap | 0.0000 km² |
| max complete polygon vs assigned-face area difference | 159.34 m² |
| label points inside own geometry | 112 (111 complete + Kuntsevo) |
| label points outside own geometry | 2: `vostochny` (label lies in unresolved face 0), `severnoye-butovo` (in unresolved face 2) |
| districts with no label/admin_centre node | 6: `kosino-ukhtomsky`, `molzhaninovsky`, `severny`, `filimonkovsky`, `vnukovo`, `kommunarka` |
| tiles total / with district / full coverage | 1404 / 1013 / 811 |
| tiles mixed (≥2 districts ≥0.1%) / "ambiguous" (≥2 ≥5%) | 633 / 520 |
| tiles only unresolved | 391 |
| landmarks resolved | 17/17, 0 ambiguous |

Partial fragment detail: `kuntsevo` 13.235 km² / 26 tiles (2 faces; complete main ring + pocket), `kosino-ukhtomsky` 9.84 / 18, `severny` 2.315 / 6, `molzhaninovsky` 1.864 / 5, `vostochny` 0.054 / 1. These areas are **partial**: e.g. `vostochny` is only a 0.054 km² sliver while its label lies in a 149 km² unresolved face. Do not use them as district areas.

Landmark sanity check (world metre lookup, not a geographic-accuracy claim): Kremlin / St Basil / GUM / Historical Museum / Bolshoi → `tverskoy`; Christ the Saviour / Luzhniki → `khamovniki`; MSU → `ramenki`; Moscow City → `presnensky`; VDNKh / Ostankino → `ostankinsky`; Seven Sisters → dorogomilovo, tagansky, presnensky, krasnoselsky, arbat (matching the file's sites); details in `validation.landmarks`.

## 5. Ambiguity, limitations, and what not to claim

1. **Extract clipping is the dominant limitation.** 121 missing way members across 9 district relations → 5 residual faces; only 111 of 120 districts have a trustworthy full polygon. This is an input-data boundary, not an extraction failure; the missing arcs are outside the PBF and were not invented.
2. **Unresolved area ≠ Moscow.** 520.24 km² contains the 4 unresolved districts *and* Moscow Oblast land. The level-4 boundary is itself clipped, so we cannot give an "inside Moscow" denominator. Do not present 35.34% as "uncovered Moscow".
3. **Partial fragments are provisional.** Assigned by perimeter adjacency (≥50%, unique). They can under-cover a district substantially; always branch on `geometry_status`. Never quote their `area_km2` as official area.
4. **Tile "ambiguous" is expected.** 520 tile entries have ≥2 districts ≥5% (633 ≥0.1%). Tiles are 1 km²; districts average ~8 km². For per-district statistics use building-centroid point-in-polygon (with `unresolved` bucket) or area-share weighting — not a single dominant district. `ambiguous=true` is informational.
5. **Boundary points.** Polygons share exact edges. A `covers`-style lookup returns both districts on the edge (truthful ambiguity); `contains` misses the edge. Use a documented tolerance + tie-break, or report `boundary_ambiguous`.
6. **Geography scope.** 120 districts = all districts of the 10 okrugs present in this PBF; ЗелАО, ТАО and their districts are absent (outside world extent/coverage). No claim is made about those parts of Moscow.
7. **Not used for rendering.** No files other than the three in the task's write scope were modified; no palette/visual identity is proposed here. `districts.json` is an offline data layer only.
8. **Area semantics.** `area_km2` for complete districts is the geometry area of the OSM boundary clipped/stitched within the world extent (unioned faces), not an official statistical area.

### Recommended downstream contract

* Per-building / point stats: test centroid against complete (or fragment) polygons; write `district_key` only when `geometry_status` is complete; for partial fold into `district_partial`; otherwise `unresolved` (and optionally record candidate set from `unresolved_faces`).
* Per-tile stats: use `tile_lookup` shares (they sum to 1 with `unresolved_share` within 1e-4) — good for area-weighted aggregates; do not rename `ambiguous` to "error".
* Visual identity / district styling: restrict to `geometry_status: complete`; treat partial/unresolved as no-data (deterministic fallback) until a full-extract boundary refresh.
* Refreshing: if full coverage is required, re-extract the 9 clipped relations from a full Moscow OSM extract (same ODbL source) and rerun the same stitcher; no schema change needed.

## 6. Reproduce

```bash
# cwd = repo root; .venv has pyosmium 4.4.0, shapely 2.2.0, Python 3.11.5
.venv/bin/python tools/geo/enrich/districts.py
# -> wrote data/enrichment/districts.json (842,152 bytes) in ~10–35 s
sha256sum data/enrichment/districts.json   # verified: ca6631533df00f4940709550734c79282ef847ed86239312021feaeedc66d26f
sha256sum data/raw/Moscow.osm.pbf          # 518ee6f002a93324cbbc4e457eae3a77f2bd9b0904de2c647cfa0a81d1d293c9
```

Rebuild is deterministic in all content except `generated_at` (so the JSON hash changes on rerun after that field). Internal asserts fail the build if the face partition does not cover the extent, a complete polygon does not match its face, or area totals drift. No network access is used; only the local PBF, `public/world/manifest.json` and `src/data/landmarks.ts` are read. PBF header: `osmosis_replication_timestamp = 2026-12-19T00:00:00Z`, generator `https://download.BBBike.org`.
