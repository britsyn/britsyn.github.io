# OVERTURE_V2_COMPARISON — OSM vs Overture buildings on a 2.783 km² sample

**Owner:** D18 (`d18-schema-overture`) · **Phase:** 0A · **Measured:** 2026-12-22 (Europe/Moscow) · **Status:** measurement complete; **Overture is NOT integrated**. No Overture id, attribute or geometry enters the v2 schema export. This is a bounded comparison, not a citywide claim.

Companion schema: [`ENRICHMENT_SCHEMA_V2.md`](ENRICHMENT_SCHEMA_V2.md) / [`schema_v2.json`](../../data/enrichment/schema_v2.json). Prior citywide availability note: [`OVERTURE.md`](OVERTURE.md).

## 1. Bottom line

- **Overture is an OSM copy in this area, not an independent source.** 731 of 850 Overture buildings match an OSM building object one-to-one at **IoU ≥ 0.5** (99.9% of OSM objects, 86.0% of Overture features); all 731 carry an `OpenStreetMap` source dataset. Matched IoU is essentially 1 (min 0.996, median 1.0, p10 0.999); centroid distance max 0.04 m; area ratio 1.0. After matching, these are duplicates.
- **The only Overture-only geometry is 117 Microsoft ML Buildings footprints** (all 117 ML features unmatched): 10,302.2 m², median 25.4 m², max 2,186.4 m², 83 under 50 m². They carry **no** height, `num_floors`, class, subtype, roof, facade or name (all zero on the 117).
- **Zero incremental attributes.** On the 731 matched pairs there is **no field where Overture is non-null and OSM is null** for any of the eight comparable attribute pairs (height, floors, roof height, roof shape, roof material, roof colour, facade colour, facade material). All 25 Overture heights equal the matched OSM height; 554 floor counts agree; 7 floor mismatches are OSM fractional values rounded by Overture’s integer `num_floors`.
- **Overture has no year, series, architecture or address.** `start_date`, `design:ref`, `building:architecture`, `addr:housenumber`, `addr:street` are absent from the Overture building schema; coverage of roof/facade attributes is lower than OSM, not higher.
- **Recommendation: NO-GO for attribute enrichment.** Do not ingest Overture attributes in v2; keep the OSM-derived baseline. The 117 ML-only footprints are a low-priority geometry candidate for separate manual review only (small structures, no attributes); they are not adopted here. The prior `OVERTURE.md` NO-GO for v1 ingestion stands for v2 attributes.

## 2. Study area, inputs and versions

| Item | Value |
|---|---|
| Bounding box (WGS84) | lon 37.585–37.610 E, lat 55.723–55.739 N (Ostozhenka–Prechistenka / Khamovniki, central Moscow) |
| World extent (project CRS) | x −2021.07…−456.77 m, z 1868.08…3647.20 m; **2.783 km²** |
| Tiles touched | `-2_1`, `-1_1`, `-2_2`, `-1_2`, `-2_3`, `-1_3` (v1 tile size 1024 m) |
| OSM input | `data/raw/Moscow.osm.pbf`, 85,994,364 bytes, sha256 `518ee6f002a93324cbbc4e457eae3a77f2bd9b0904de2c647cfa0a81d1d293c9`, PBF header timestamp **2026-12-19T00:00:00Z** |
| Overture release | **2026-12-16.0**, buildings schema **v2.1.0**; STAC catalog `latest` re-checked 2026-12-22 |
| Overture access | anonymous S3/STAC bbox download with `overturemaps` **2.2.0** (+ pyarrow 27.0.0) |
| Overture extract | 850 `building` features, 647,602-byte GeoJSON, sha256 `14cb838a5e119e860855c918349f5af463953c2133245ef86f9ebb2f7ec17764` |
| OSM read | pyosmium **4.4.0**, `apply_file(locations=True, idx="flex_mem")` area handler; building ≠ `no`; all outer rings and holes |
| Comparison code | temporary scripts in `/tmp/d18_ov/` (not committed; write scope was the three D18 files); method below is fully specified for rerun |

Coordinates use the project transform (`x=(lon−37.6173)·M_lon`, `z=−(lat−55.7558)·M_lat`, `R=6371008.8`, same as `tools/geo/crs.py`). Areas are planar m² on that local tangent plane. No feature was clipped to the bbox: both sides are “intersects the study bbox”, so boundary-straddling polygons keep full area. The count is a sample, not an estimate for Moscow.

## 3. Method

1. **OSM objects.** From the PBF, take every area with a `building` tag other than `no` that intersects the study bbox. Group outer rings per area object (628 closed ways + 104 multipolygon relations = **732 objects**, **736 outer rings**, union area with holes **570,426.8 m²**; 12 objects contain holes; 10 objects are smaller than 12 m²). `building=part` objects are included as they carry `building`; they are not merged. The comparison is at **object level** (union of that object’s outer rings minus holes), not per outer ring: a per-ring pass unfairly understates multi-ring relations, so it was replaced by this object-level computation.
2. **Overture features.** Read the full building table for the same bbox with `overturemaps.core.record_batch_reader("building", bbox, "2026-12-16.0")` and project geometry to the same world CRS. All **850** features; total area **585,341.7 m²**. Source dataset is taken from each feature’s `sources[].dataset`: 733 `OpenStreetMap`, 117 `Microsoft ML Buildings`.
3. **Matching.** Build a shapely STRtree on the 732 OSM objects. For each Overture feature take the OSM candidate with the highest IoU = area(intersection)/area(union). A pair is **matched at IoU ≥ 0.5** (best candidate, one-to-one; no OSM object was matched by two Overture features). Sensitivity was checked at 0.3, 0.5, 0.7, 0.8 and 0.9. No address join was attempted: Overture buildings carry no address fields, and a proximity-only join is forbidden by the mission.
4. **Field availability.** Count non-null values in the full Overture table (not only the GeoJSON projection, which omits all-null columns) and in the OSM object tags (n = 732). On matched pairs build a 2×2 table per comparable field: OSM-only / both / Overture-only / neither. “Comparable” means the same physical concept, not the same string format.
5. **Conflicts.** Compare plain values for matched pairs: height in metres; floors after numeric parsing (OSM fractional values kept); names; normalised material/roof strings; colour labels vs Overture hex.

## 4. Geometric result

| Quality gate | Overture features matched | Share of 850 | OSM objects matched | Share of 732 |
|---|---:|---:|---:|---:|
| IoU ≥ 0.3 | 732 | 86.1% | 732 | 100.0% |
| **IoU ≥ 0.5 (reported match)** | **731** | **86.0%** | **731** | **99.9%** |
| IoU ≥ 0.7 | 731 | 86.0% | 731 | 99.9% |
| IoU ≥ 0.8 | 731 | 86.0% | 731 | 99.9% |
| IoU ≥ 0.9 | 731 | 86.0% | 731 | 99.9% |

Matched-pair geometry (n = 731): IoU min 0.996, p10 0.999, median 1.000, p90 1.000; centroid distance median 0.00 m, p99 0.01 m, max 0.04 m; Overture/OSM area ratio p0–p99 all 1.00. The match set is stable from IoU 0.5 to 0.9; the result is not a threshold artefact.

**Matched:** 731 pairs, all 731 Overture features sourced from `OpenStreetMap` (their `record_id` values are OSM way/relation ids, e.g. `w52434621@15`, `r4036824@10`). Matched share by area: **99.3%** of OSM object area (570,426.8 → 4,243.9 m² unmatched) and **96.7%** of Overture area (585,341.7 → 19,158.8 m² unmatched).

**Unmatched Overture: 119 features, 19,158.8 m² (3.3% of Overture area).**

| Group | Features | Area m² | Attributes |
|---|---:|---:|---|
| Microsoft ML Buildings | 117 | 10,302.2 | height 0, num_floors 0, class 0, subtype 0, roof/facade 0, name 0, has_parts 0 |
| OpenStreetMap-sourced | 2 | 8,856.7 | one is `r3879120@11` (8,720.1 m², best IoU 0.487 vs OSM relation 3879120); the other is `r6913352@3` (136.6 m², no OSM candidate) |

ML-only geometry is small: median **25.4 m²**, p90 184.7 m², max 2,186.4 m²; 83 of 117 are under 50 m² and 99 under 100 m². These are likely small auxiliary structures, but they were **not manually reviewed**, so that stays a hypothesis — their measured attributes are simply absent.

**Unmatched OSM: 1 object, 4,243.9 m² (0.7% of OSM object area).** OSM relation `3879120` (apartments, 6 storeys, one outer ring). Its best Overture candidate is `r3879120@11` (8,720.1 m², 2.05× the OSM area, IoU 0.487) — i.e. Overture has a larger, differently shaped feature for this building, so this is **not evidence that the building is missing from Overture**. No other OSM object is unmatched. (An OSM PBF newer than the Overture OSM cut-off could also explain differences; that was not investigated.)

## 5. Field availability in the same 850/732 features

OSM n = 732 objects (tag present, non-empty); Overture n = 850 features (non-null). Percentages are of the respective total.

| Concept | OSM tag | OSM n | OSM % | Overture field | OV n | OV % |
|---|---|---:|---:|---|---:|---:|
| Height (m) | `height` | 25 | 3.4% | `height` | 25 | 2.9% |
| Storeys | `building:levels` | 555 | 75.8% | `num_floors` | 556 | 65.4% |
| Min height (m) | `min_height` | 3 | 0.4% | `min_height` | 3 | 0.4% |
| Min floor | `building:min_level` | 5 | 0.7% | `min_floor` | 5 | 0.6% |
| Roof height (m) | `roof:height` | 1 | 0.1% | `roof_height` | 1 | 0.1% |
| Roof storeys | `roof:levels` | 15 | 2.0% | — | 0 | 0% |
| Roof shape | `roof:shape` | 282 | 38.5% | `roof_shape` | 279 | 32.8% |
| Roof material | `roof:material` | 268 | 36.6% | `roof_material` | 266 | 31.3% |
| Roof colour | `roof:colour` | 264 | 36.1% | `roof_color` | 149 | 17.5% |
| Facade material | `building:material` | 234 | 32.0% | `facade_material` | 210 | 24.7% |
| Facade colour | `building:colour` | 240 | 32.8% | `facade_color` | 100 | 11.8% |
| Construction year | `start_date` | 39 | 5.3% | **no field** | 0 | 0% |
| Series designator | `design:ref` | 24 | 3.3% | **no field** | 0 | 0% |
| Architectural style | `building:architecture` | 49 | 6.7% | **no field** | 0 | 0% |
| Building use | `building=*` (filter) | 732 | 100% | `class` / `subtype` | 501 / 522 | 58.9% / 61.4% |
| Address: house | `addr:housenumber` | 547 | 74.7% | **no field** | 0 | 0% |
| Address: street | `addr:street` | 546 | 74.6% | **no field** | 0 | 0% |
| Name | `name` | 91 | 12.4% | `names.primary` | 91 | 10.7% |
| Building parts | `building:part` (object tag) | 5 | 0.7% | `has_parts=true` | 41 | 4.8% |

Overture-only fields measured: `version` 850, `has_parts` present 850 (true 41), `level` 7, `roof_direction` 0, `roof_orientation` 0, `num_floors_underground` 0, `is_underground=true` 0, `min_floor` 5. OSM fields not in the comparison above: `addr:city` 52, `building:use` 1, `building:part` 5, `facade:*` 0. `class`/`subtype` is a normalised mapping of the OSM `building=*` value (e.g. `apartments` → `apartments`); it is not new evidence and is mostly null where OSM says `building=yes`. `has_parts` was counted only: building_part features were not analysed.

**Reading the table:** Overture matches the absolute OSM height count exactly (25) but offers it for 2.9% of its 850 features because it carries 117 extra ML footprints. Every roof/facade field has fewer non-null values than OSM. `num_floors` has 556 values vs 555 for OSM `building:levels`: on the matched pairs both are 554; the one extra OSM value is on the unmatched OSM relation 3879120, and the two extra Overture values are on the two unmatched OSM-sourced Overture features (the 117 ML features have no floor count). Overture has no representation at all for year, series, architecture and address — the fields most needed for Moscow’s period/series identity.

## 6. Incremental gain on the 731 matched pairs

| Concept | OSM only | both | **Overture only** | neither |
|---|---:|---:|---:|---:|
| Height | 0 | 25 | **0** | 706 |
| Floors | 0 | 554 | **0** | 177 |
| Roof height | 0 | 1 | **0** | 730 |
| Roof shape | 3 | 279 | **0** | 449 |
| Roof material | 2 | 266 | **0** | 463 |
| Roof colour | 115 | 149 | **0** | 467 |
| Facade colour | 140 | 100 | **0** | 491 |
| Facade material | 24 | 210 | **0** | 497 |

**Overture-only is 0 in every row.** Where OSM is missing a value, Overture is also null in this area; where both exist, Overture mostly repeats OSM. Consequently the measured increment to the v2 enrichment layer from Overture attributes is **zero** here. Adding Overture would not raise measured-height coverage in this area: OSM has 25 heights on 732 objects (3.4%); Overture has 25 on 850 features (2.9%).

**Agreement and conflicts (matched pairs).**

- **Height:** 25 pairs both present; all 25 equal (max |Δ| = 0 m). All 25 Overture heights are on `OpenStreetMap`-sourced features — consistent with OSM being their origin.
- **Floors:** 554 pairs both present; 547 equal, **7 disagree** — all 7 are fractional OSM `building:levels` (0.5, 1.5, 2.5, 4.5) rounded by Overture’s integer `num_floors` (0.5→1, 1.5→2, 2.5→3, 4.5→5). Overture is lossier; keep the OSM number and `floorsRaw`.
- **Names:** 91 pairs both present; 91 identical.
- **Roof shape:** 279 both; 279 identical. **Roof material:** 266 both; a small number differ only by broad-taxonomy collapse (`zinc`→`metal`). **Facade material:** 210 both; broad collapse (`metal_plates`→`metal`, `tiles`→`stone`). Overture never adds detail; it sometimes loses it.
- **Colours:** Overture converts OSM names to CSS hex (`yellow`→`#FFFF00`, `grey`→`#778899`); facade colour 100 both vs 140 OSM-only; roof colour 149 both vs 115 OSM-only. This is a lossy re-encoding of the same OSM value, not new information.
- **`class`/`subtype`:** derived from `building=*`; not an independent observation.

## 7. Interpretation and decision

1. **Attribute enrichment: NO-GO.** All matched geometry (731) is OSM-sourced duplicate; matched attributes are copies (measurement above), with no field gained where OSM is null. Using Overture would at best re-encode OSM and at worst lose precision (fractional floors, material subtypes, colour labels). It does not address the actual gaps: year (5.3%), `design:ref` (3.3%), architecture (6.7%), address (≈75% present, to be normalised, not re-sourced).
2. **Geometry: optional, low priority, not adopted.** The 117 ML-only features are small (median 25.4 m²), attribute-free, and not manually reviewed. If pursued at all, they belong to a separate candidate layer with Overture provenance and ODbL attribution, never as a replacement for OSM footprints and never for attribute facts. D18 does not adopt them.
3. **Licence impact avoided.** No Overture data is ingested, so no new ODbL attribution obligation is created by D18. If anything changes later, D19 must first correct the buildings-theme licence row (ODbL-1.0; see `OVERTURE.md`) and the attribution block; that is out of scope here.
4. **Keep the v1 path.** Existing OSM heights/floors remain the factual baseline; v1 fallbacks stay untouched. The v2 schema has no Overture-specific field and no Overture ids.

## 8. Limitations (do not over-read this sample)

- **One 2.783 km² central sample (Ostozhenka–Prechistenka / Khamovniki),** not a citywide measurement. Percentages are not extrapolated to Moscow. Prior citywide figures in `OVERTURE.md` (320,726 bbox features, height 0.95%) remain the only citywide check and were not re-run by D18.
- **Snapshots differ:** OSM PBF header 2026-12-19; Overture 2026-12-16.0 uses an OSM cut-off of 2026-12-04 (per `OVERTURE.md`). Some mismatches (especially unmatched new footprints/relations) may be temporal. Not investigated.
- **Matching is geometric only** (IoU on union polygons). It has no address confirmation (Overture buildings expose no address), no manual review and no confidence score beyond IoU. Threshold sensitivity is shown; the 0.3–0.9 range gives the same 731 matches.
- **Overture address theme, building_part theme, `class`/`subtype` semantics and `names` were not separately evaluated.** Only a null count of names was used. `has_parts=true` was counted, not matched to building_part features.
- **Feature-level sources.** Overture `sources[]` is per feature (property field empty in the sample), not per property. “OSM-sourced” means the feature’s source dataset is OpenStreetMap, which is consistent with record ids and identical heights; per-attribute provenance is not published by Overture.
- **OSM geometry here is the raw area-object union** (with holes, unclipped, 12 objects have holes); the v1 export additionally simplifies (0.5 m), clips per tile and drops per-ring area < 12 m². Counts in §4 are therefore not v1 tile-record counts.
- **Boundary effects:** both layers filtered by bbox intersection, not polygon clip; boundary-straddling features keep full area.
- **No Overture data was downloaded into the repository** (temporary files in `/tmp` only) and none is shipped to the browser.

## 9. Reproduction trail

```bash
# 1. Overture extract (anonymous, pinned release)
python3 -m venv /tmp/d18venv
/tmp/d18venv/bin/pip install overturemaps==2.2.0
/tmp/d18venv/bin/python -m overturemaps download \
  --bbox=37.585,55.723,37.610,55.739 -f geojson -t building \
  -r 2026-12-16.0 -o /tmp/d18_ov/buildings_kham.geojson
# 2. full-column availability: overturemaps.core.record_batch_reader("building", bbox, "2026-12-16.0")
# 3. OSM: pyosmium apply_file(data/raw/Moscow.osm.pbf, locations=True, idx="flex_mem"), area handler, bbox filter
# 4. STRtree + IoU>=0.5 match; 2x2 crosstabs; conflicts (scripts in /tmp/d18_ov/, not committed)
```

Observed in this run: Overture `count_rows`/download returned **850** features (647,602-byte GeoJSON, sha256 `14cb838a…`); full-table scan 850 rows × 24 columns (34 s cold); OSM scan 79 s, 736 outer-ring records → 732 objects. STAC catalog `latest` was `2026-12-16.0`; `overturemaps` version 2.2.0. The two `overturemaps` reads are network-dependent; the counts above are what this run actually returned on 2026-12-22.

**Not claimed:** no citywide Overture coverage statistic is produced here; no Overture integration, no Overture-derived value in `schema_v2.json` or the proposed export; no manual review of unmatched features; no licence conclusion (D19 owns it).
