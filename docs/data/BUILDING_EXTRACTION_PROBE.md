# Building Extraction + Stable-ID Join Probe (D03)

**Status:** prototype complete, 2026-12-22 · task board `task-3` (D03) · Phase 0A data work only.
**Deliverables:** [extract_buildings_probe.py](../../tools/geo/enrich/extract_buildings_probe.py) · [extract_probe.json](../../data/enrichment/extract_probe.json) · this report.
**Not modified:** `tools/geo/build_world.py`, `public/world/tiles/*`, `public/world/manifest.json` and all renderer code.

## TL;DR

- An **independent osmium area scan** of `data/raw/Moscow.osm.pbf` reproduces all **198,951** building records that exist in the current v1 tiles: **198,951 / 198,951 matched (100%)** by canonical rounded-ring hash, 0 lost and 0 extra tile records.
- A 1,200-record deterministic **centroid + IoU sample join** (36 spread tiles, no hash used to pick candidates) matched **1,200 / 1,200**; best-IoU median **0.9952**, min 0.9090; centroid distance to the matched tile record median **0.021 m**, max **0.184 m**. One sample had two candidates at IoU ≥ 0.90; an exact hash disambiguated it. Centroid-only selection picked the correct record in 1,200 / 1,200 sampled cases (dense-block risk remains; see below).
- The only real losses are export filters: **2,097** outer rings below 12 m² and **5** `building=no` areas. Geometry is lossy after export: 12,688 buildings are clipped to their centroid tile (≈5.54 km² of footprint outside the stored part), 812 holes dropped (≈1.26 km²), 275 records lose non-largest clipped parts (≈0.067 km²), plus 0.5 m simplification and decimetre rounding (net raw→recorded area −4.47 km² on 150.06 km²).
- **No stable source ID exists in tile schema v1.** Recommended addition: per-building `"id"` = `osm:<way|relation>/<osm_id>#<outer_ring_index>`, e.g. `"osm:way/23414592#0"`. Source OSM id alone is *not* unique: **628** building objects have several outer rings and export **1,777** records (max 18 rings in one relation). Also, the geometry ring hash is not a key: **60** hash groups occur twice from different OSM sources (60 extra records).
- `Area.orig_id()` was validated against an independent way/relation pass: the set of **186,122** closed building ways equals the set of way ids returned by `orig_id()` exactly. Relation areas cover 13,769 of 13,827 building-tagged relations; 58 relations (34 `type=building`, 4 `building:part`, 1 `collection`, 2 no type, 17 multipolygon) were not assembled by osmium and produce no building area (not an export loss).

## Inputs and reproducibility

| Input | Value |
|---|---|
| PBF | `data/raw/Moscow.osm.pbf`, 85,994,364 bytes, SHA-256 `518ee6f002a93324cbbc4e457eae3a77f2bd9b0904de2c647cfa0a81d1d293c9` |
| Tiles | `public/world/tiles` — 1,404 files, schema v1, **198,951** building records |
| Manifest | `generated 2026-12-22T11:59:41Z`, release hash `sha256:31e64f5e522bb337f4e9cd812476aac971985c3a9aa991bf3876dc9be8e67589` |
| Output | `data/enrichment/extract_probe.json` (55,017 bytes), generated `2026-12-22T14:11:03Z` |
| Runtime | 216.7 s on the repo `.venv` (pyosmium 4.4.0, shapely 2.2.0, Python 3.11) |

```bash
.venv/bin/python tools/geo/enrich/extract_buildings_probe.py
# optional: --sample-tiles 36 --sample-max 1200 --seed 20261222 --skip-id-validation
```

The probe imports only pure helpers from `tools/geo/crs.py` + `tools/geo/tiles.py` (projection, polygon construction, decimetre rounding); it has its own osmium handler, its own counters and its own copy of the export steps. `build_world.py` is never imported or written.

## Method

1. **Tile pass.** Read all 1,404 tiles; for every building ring compute the canonical tile-ring hash (0.1 m integer decimetres, rotate to lexicographically smallest vertex, orientation-independent, blake2b-64). Choose 36 spread building-bearing tiles and cache their polygon centroids for the sample join.
2. **Independent OSM area scan.** `osmium.SimpleHandler.area` with `locations=True, idx="flex_mem"` — the area manager assembles closed ways and multipolygon relations (see [pyosmium working with geometries](https://docs.osmcode.org/pyosmium/latest/user_manual/03-Working-with-Geometries/)). For every outer ring: raw centroid (area-weighted shapely centroid, world x/z and WGS84), raw area m², world bbox 0.1 m, raw outer-ring hash, `osm_type` / `osm_id` / `outer_index`, kind (`way`|`relation`), address fields and the building/roof/date/material tag coverage. Object-level tags are counted once per building area, not per outer ring.
3. **Export reconstruction** (mirrors `build_world.py:451–567`): `simplify(0.5 m, preserve_topology=True)` → clip to centroid tile (1024 m) → largest clipped part → local decimetre ring (`min 0.5 m²`) → same rounding-invalid recovery (unsimplified retry, then `make_valid` largest piece). This produces the **expected tile ring hash** for an exhaustive multiset join. 11 rings hit the rounding-invalid path; all 11 were recovered via `make_valid` and now match tiles exactly.
4. **Centroid + IoU sample join.** Deterministic sample (seed 20261222) of 1,200 exported records from 36 spread tiles. The raw outer ring is clipped to its centroid tile (no simplify/round, holes dropped), then compared with the top-20 same-tile tile records nearest by centroid. IoU = intersection/union; match threshold 0.90 (0.95 = strong). No hash is used to select candidates.
5. **Identity evidence.** A second lightweight osmium pass over ways/relations compares ids with those from `Area.orig_id()`. pyosmium documents `orig_id()` as the original OSM id and warns it is not unique across way/relation id spaces — hence the type prefix in the proposal ([Dataclasses reference](https://docs.osmcode.org/pyosmium/latest/reference/Dataclasses/)).

## Accounting — all 201,048 building outer rings

| Step | Count |
|---|---:|
| Building-tagged area objects (after `building=no`) | 199,891 |
| `building=no` skipped areas | 5 |
| Outer rings total | 201,048 |
| Invalid ring / area / centroid | 0 / 0 / 0 |
| Too small (< 12 m²), dropped | **2,097** |
| Outside tile extent / clipped empty / clip exception | 0 / 0 / 0 |
| Rounded-invalid dropped | 0 (11 invalid → 11 recovered → 11 kept) |
| **Exported building records** | **198,951** |
| Tiles have building records | **198,951** |

Invariant `records + tooSmall + other rejects = outerRings` holds: 198,951 + 2,097 + 0 + 0 + 0 + 0 + 0 = 201,048. Per-type records: 184,113 way + 14,838 relation. Outer-ring histogram: 199,261 objects with 1 ring, 373 with 2, 124 with 3, 56 with 4, 41 with 5, 23 with 6, 7 with 7, 1 each with 8, 11, 16, 18 (plus 2 objects with 0 outers).

## Join result

### Exhaustive ring-hash join

| Metric | Value |
|---|---:|
| Expected (scan) records | 198,951 |
| Tile records | 198,951 |
| Matched (multiset) | **198,951 (100.000%)** |
| Expected without tile | **0** |
| Tile without expected | **0** |
| Strictly 1:1 hash matches | 198,831 |
| Duplicate hash groups (both sides) | 60 groups, +60 records each side |

So the scan is complete with respect to the current export. A 64-bit ring hash is a good *checksum* but **not a unique id** — 60 pairs of records share it across distinct OSM sources (e.g. duplicate/stacked footprints; see `duplicates.duplicateTileExamples` in JSON).

### Centroid + IoU sample (n = 1,200; seed 20261222; 36 tiles; 4,770 candidate records in those tiles)

| Metric | Value |
|---|---:|
| Matched at IoU ≥ 0.90 | **1,200 (100%)** |
| Strong match at IoU ≥ 0.95 | 1,191 (99.25%) |
| IoU min / p50 / p90 / p99 / max | 0.9090 / 0.9952 / 0.9977 / 0.9988 / 0.9996 |
| Centroid distance to matched record, p50 / p90 / p99 / max | 0.021 m / 0.043 m / 0.113 m / 0.184 m |
| Nearest-centroid candidate == best-IoU candidate | 1,200 / 1,200 |
| Ambiguous (≥ 2 candidates at IoU ≥ 0.90) | **1** — `way/1167924831#0`, tile `-10_-12`, 2 candidates, best IoU 0.9935; exact ring hash disambiguates |
| Unmatched | 0 |

The lowest IoUs (0.909–0.936) are ordinary unclipped, non-recovered, hole-free buildings — the gap is the 0.5 m simplification + 0.1 m rounding, not a missing record. All 10 lowest cases are listed in `join.centroidSample.lowIouExamples`.

**Interpretation.** On the current data, centroid+IoU recovers the source record for the sample. Centroid-only would also have worked in all 1,200 sampled cases, but it is not a safe key: it is not unique in dense blocks and can collide for adjacent or stacked buildings. The join's basis for a *stable* link should be the source id, with centroid + hash used for verification/legacy fallback.

## Lost and lossy cases (full scan)

| Case | Count | Evidence |
|---|---:|---|
| Too small (< 12 m²) | 2,097 | all 2,097 in `lost.rejected`; e.g. `way/37214126#0` 5.93 m², tile `8_16` |
| `building=no` skipped | 5 | counted before outer-ring accounting |
| Rounded-invalid recovered via `make_valid` | 11 | e.g. `way/55353687#0` tile `-15_-2` 275.8→276.1 m² |
| Cross-tile clipping (exported only to centroid tile) | **12,688** records | 5,542,387.8 m² of raw footprint outside the stored part (≈3.7% of raw area) |
| Additional clipped parts dropped (only largest kept) | 275 records | 67,038.5 m² |
| Holes dropped (tile schema has no hole field) | 812 records | 1,256,123.9 m² |
| Simplification + rounding | all | raw 150,057,049.6 m² → recorded 145,586,446.1 m²; delta 4,470,603.5 m² |
| Building-tagged relations not assembled as areas | 58 of 13,827 | 34 `type=building`, 4 `building:part`, 1 `collection`, 2 empty, 17 multipolygon — no area, hence no record; **not** counted in the 199,891 areas |

**Left/duplicate cases in the join itself:** none on the exhaustive join (0 expected without tile, 0 tile without expected). The only join ambiguity is the 1 sampled pair above and the 60 ring-hash duplicate groups; both disappear once the source id is stored.

## Duplicates and stable-ID evidence

- **Outer-ring index is required.** 628 building objects have >1 outer ring and emit 1,777 tile records (1,149 extra records beyond one per object). 199,261 objects have exactly 1 outer ring. Example: relation `7574874` has 2 outer rings → `osm:relation/7574874#0`, `#1`. A stable id built only from `type+id` would collide in these 628 objects.
- `type + orig_id + outer_index` is 1:1 with the 198,951 records by construction; no duplicate stable ids were observed.
- `Area.orig_id()` validation: closed building ways 186,122 = area-origin way ids 186,122 (sets equal, 0 only-left, 0 only-right). Open building ways: 7. Relation areas: 13,769; 13,827 building-tagged relations → 58 not assembled (table above).
- 60 tile ring-hash groups appear twice; all 60 are also shared by different OSM sources (e.g. `way/129537882#0` and `way/313965310#0` both hash `3db2574fdef10243`; `way/...` details in JSON `duplicates.multiSourceHashExamples`).
- 60 duplicate tile examples include tile `-14_-2` idx 19 (1243.8 m²) and idx 21 (1937.7 m²) both counted twice, and tile `-14_0` idx 21 "ПАК" (2744.7 m²) twice.

## Recommended tile-schema addition (proposal; not applied here)

Add an optional stable field to every building record in `public/world/tiles/*.json`:

```json
{"p":[[...]], "h": 12.3, "s": 2, "n": "…",
 "id": "osm:way/23414592#0",
 "ringHash": "52de253180a265eb"}
```

- **`id`** — stable key: `osm:<way|relation>/<osm_id>#<outer_ring_index>`. `outer_ring_index` is the `enumerate(a.outer_rings())` index already used for `seed_key = f"bld:{src_flag}:{aid}:{idx}"` in `build_world.py:499`. It is 1:1 with exported records. `ringHash` is optional (geometry checksum, **not** a primary key).
- `osm_type` and `osm_id` can be derived from `id`; structured fields are optional.
- **Emit in `build_world.py`** at the `rec = {...}` site (`build_world.py:563`), from `src_flag`, `aid`, `idx`. This is owned by the pipeline owner (not D03); the probe is a read-only prototype. Backward compatibility: extra key is optional; v1 validator ignores unknown keys and the game loader only reads `p/h/s/n` today. A schema bump (v2) should document `id` as optional-string and `ringHash` as optional 16-hex string.
- **Do not use centroid or ring hash as the primary key.** 60 ring-hash groups collide across sources; centroid proximity merges adjacent or stacked buildings (1 of 1,200 sampled has two candidates ≥ 0.90 IoU). Use id for enrichment joins; fallback: same-tile centroid + IoU ≥ 0.90 and reject if >1 candidate.

## Tag / address coverage (building area objects, n = 199,891)

Presence counts (not survey measurements; OSM tags can be stale or absent) — full list in `tags.presenceAllKeys` (957 distinct keys):

| Field | Count | | Field | Count |
|---|---:|---|---|---:|
| `building` | 199,891 | | `start_date` | 30,578 |
| `addr:housenumber` | 123,280 | | `design:ref` | 22,015 |
| `addr:street` | 114,462 | | `building:material` | 22,581 |
| `addr:place` | 9,099 | | `building:colour` | 27,830 |
| `building:levels` | 103,344 | | `roof:shape` | 37,914 |
| `height` | 3,062 | | `roof:colour` | 23,532 |
| `building:architecture` | 2,703 | | `roof:material` | 23,342 |
| `name` | 9,024 | | `building:part` | 400 |

Address combinations: housenumber 123,280; street 114,462; street or place 123,538; housenumber + (street or place) **122,620**; housenumber + street 113,800. Matches D01's raw OSM audit within a few units (they count areas+relations differently; this probe counts building area objects after `building=no`, not raw relation tags).

## Limitations / open points

- Reconstruction mirrors the current `build_world.py` steps and constants; if the export algorithm changes (simplify tolerance, clip rule), the exhaustive hash join must be re-run. The centroid+IoU sample is independent of those constants (it compares an unsimplified raw clip with the tile ring).
- Hashes use 0.1 m world/tile-local quantisation and canonical orientation; two different sources can still collide (60 cases observed) — a checksum, not a key.
- The sample covers 36 tiles (1,200 of 4,770 records in them); 100% is a sample estimate for the centroid+IoU path, while the exhaustive hash join covers all 198,951.
- A ring-hash "duplicate" is not a dedupe recommendation: duplicated footprints may be legitimate multi-part or stacked buildings. Do not merge them.
- Building holes and clipped-away parts are real data loss in schema v1; they do not affect the join but limit geometry fidelity for enrichment.
- `building:part` areas (400) are currently exported as ordinary building records; no building-part reconciliation was attempted here.

## Evidence pointers

- `data/enrichment/extract_probe.json` → `accounting`, `join`, `lost`, `duplicates`, `stableId.origIdValidation`, `tags`, `examples` (12 concrete extracted records with centroid, area, bbox, raw + tile ring hashes, address, tags).
- Sources: OSM extract provenance in `public/world/attribution.txt` (© OpenStreetMap contributors, ODbL); BBBike Moscow extract `https://download.bbbike.org/osm/bbbike/Moscow/`; pyosmium docs https://docs.osmcode.org/pyosmium/latest/user_manual/03-Working-with-Geometries/ and https://docs.osmcode.org/pyosmium/latest/reference/Dataclasses/ ; OSM tag docs https://wiki.openstreetmap.org/wiki/Key:building and https://wiki.openstreetmap.org/wiki/Key:addr .
- Reproduce / verify: rerun the command above; `jq '.join.exhaustiveRingHash.allExpectedMatched' data/enrichment/extract_probe.json` → true.
