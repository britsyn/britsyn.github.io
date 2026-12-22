# Overture Maps — evaluation (Agent 007, Overture Maps Data Pipeline)

**Verification date:** 2026-12-22 (Europe/Moscow)  
**Status:** evaluated, not ingested — DECISIONS.md **D-010** remains in force for v1.  
**Feasibility verdict:** **GO (conditional) for a bounded, optional post-v1 building-height enrichment; NO-GO for v1 ingestion.** The data is public, licensed and queryable for Moscow without a paid API, but the `height` attribute is populated for only ~1% of buildings in the Moscow bbox scan (details below).

## 1. Current release and availability

- **Latest data release: `2026-12-16.0`; schema version `v2.1.0`**, published 2026-12-16. The [release calendar](https://docs.overturemaps.org/release-calendar/) names it the current release; the [release notes](https://docs.overturemaps.org/blog/2026/12/16/release-notes/) announce the data and schema versions. The [root STAC catalog](https://stac.overturemaps.org/catalog.json) has `"latest": "2026-12-16.0"` (checked 2026-12-22).
- Next scheduled release: 2027-01-20. Previous release `2026-11-18.0` is still in the bucket: a public listing of `release/` returned only these two prefixes, matching Overture’s stated **60-day / two-monthly-release retention**. Pin a release path for reproducibility.
- Buildings theme totals in this release (from the [building collection](https://stac.overturemaps.org/2026-12-16.0/buildings/building/collection.json)): **2,545,042,161** features in **512** GeoParquet files, GeoParquet 1.1.0, schema `2.1.0`, `license: ODbL-1.0`, about 277.7 GB (sum of AWS asset sizes). [building_part](https://stac.overturemaps.org/2026-12-16.0/buildings/building_part/collection.json): 4,771,700 features, 1 file, ~0.65 GB, same licence/schema. OSM cut-off for buildings: 2026-12-04.
- The buildings theme is GA. Release notes list sources: OpenStreetMap, Google Open Buildings, Microsoft ML Buildings, Zenodo, Esri Community Maps, IGN España and City of Vancouver.

## 2. Licence and attribution

- The **buildings theme is ODbL 1.0** ([ODbL text](https://opendatacommons.org/licenses/odbl/)); the STAC collection confirms `license: ODbL-1.0`. The [buildings guide](https://docs.overturemaps.org/guides/buildings/) says: “Because it includes OpenStreetMap data, the buildings theme is published under the ODbL license.”
- Required attribution from the [Attribution and Licensing page](https://docs.overturemaps.org/attribution/): **`© OpenStreetMap contributors, Overture Maps Foundation`**, plus source credits: OSM (ODbL), Esri Community Maps (CC BY 4.0), Microsoft Global ML Building Footprints (ODbL), Google Open Buildings (CC BY 4.0), Zenodo (CC BY 4.0), IGN España (CC BY 4.0), USGS 3DEP, City of Vancouver (OGL). Per-feature `sources[]` records dataset, source licence, record id and update time; the sampled Moscow buildings showed `ODbL-1.0`.
- **Correction needed before any integration:** the existing [DATA_SOURCES.md](../../DATA_SOURCES.md) row says “CDLA-Permissive-2.0 per dataset”. That is **not correct for the buildings theme** (CDLA-Permissive-2.0/Apache-2.0 apply mainly to the places theme). It must become ODbL-1.0 when/if Overture buildings are ingested.
- Share-alike: combining Overture buildings with our OSM-derived tiles keeps the derived database under ODbL; add the attribution above to the runtime and About/Data attribution. This is compatible with the project’s existing OSM licence, provided the additional source credits are carried too.

## 3. Access path — no paid API, no key

- **Public, anonymous access works.** The docs state the files “sit in Amazon S3 and Microsoft Azure Blob Storage, and you read them in place, with no server or API in between” ([Accessing the Overture Catalog](https://docs.overturemaps.org/getting-data/cloud-sources/)). On 2026-12-22 an anonymous S3 ListObjectsV2 request returned HTTP 200 with no credentials. STAC item storage schemes report `requester_pays: false` for AWS and Azure.
- Canonical current-release paths:
  - `s3://overturemaps-us-west-2/release/2026-12-16.0/theme=buildings/type=building/*.parquet`
  - `https://overturemaps-us-west-2.s3.us-west-2.amazonaws.com/release/2026-12-16.0/theme=buildings/type=building/` (HTTPS prefix)
  - Azure mirror: `https://overturemapswestus2.blob.core.windows.net/release/2026-12-16.0/theme=buildings/type=building/`
- Discovery: fetch [`https://stac.overturemaps.org/catalog.json`](https://stac.overturemaps.org/catalog.json) for `latest`, then the [release catalog](https://stac.overturemaps.org/2026-12-16.0/catalog.json) → [buildings catalog](https://stac.overturemaps.org/2026-12-16.0/buildings/catalog.json) → the per-type collection above. The 152 KB [STAC collections index](https://stac.overturemaps.org/2026-12-16.0/collections.parquet) lists every item’s bbox and row count, so a Moscow query only touches the intersecting item (see §4).
- **Tested bbox query (Python client):** `overturemaps` 2.2.0 (`pip install overturemaps`) reads STAC and downloads only the bbox. This command returned **20 building features (Polygons) in ~16 s** on 2026-12-22 without an account or API key:

```bash
# minimal live smoke test (a ~300 x 220 m bbox over the Kremlin/Red Square area)
python3 -m overturemaps download \
  --bbox=37.6170,55.7520,37.6200,55.7540 \
  --type=building -f geojson -o /tmp/overture_moscow_test.geojson
```

- **DuckDB alternative** (documented in [Query with DuckDB](https://docs.overturemaps.org/getting-data/duckdb/) and [Quickstart](https://docs.overturemaps.org/getting-data/)): `LOAD spatial; LOAD httpfs; SET s3_region='us-west-2';` then `read_parquet('s3://overturemaps-us-west-2/release/2026-12-16.0/theme=buildings/type=building/*.parquet')` with a `bbox.xmin/xmax/ymin/ymax` predicate. No DuckDB binary was installed for this check, so only the Python-client path was executed.
- Do **not** scan the whole theme: 512 building files (~278 GB) for 2.5 billion global features. Always use the bbox predicate and STAC item selection. Overture charges no fee, but normal AWS internet data-transfer/request charges can still apply outside AWS.
- Known break: schema `v2.1.0` re-orders the `bbox` struct fields to GeoParquet 1.1 order (`xmin, ymin, xmax, ymax`; previous releases had `xmin, xmax, ymin, ymax`). Read fields by name, never by position. The schema pages linked below still render the v2.0.0 label; field definitions were confirmed against the [v2.1.0 JSON schema release artifact](https://github.com/OvertureMaps/schema/releases/download/overture-schema-v2.1.0/overture-schema.json) and the STAC collection’s `schema:version`. 

## 4. Moscow coverage

- Project bbox (from `tools/geo/build_world.py`, the BBBike OSM extract): **37.322..37.881 E, 55.566..55.916 N**.
- Filtering the STAC collections index with that bbox returns **one** building item: [item `00438`](https://stac.overturemaps.org/2026-12-16.0/buildings/building/00438/00438.json). Its bbox is 36.5317..45.9049 E, 55.4090..56.3195 N; 5,019,368 building rows; 128 row groups; 527,858,911 bytes, one [Parquet part](https://overturemaps-us-west-2.s3.us-west-2.amazonaws.com/release/2026-12-16.0/theme=buildings/type=building/part-00438-f319fed5-a88b-5ced-8ccc-8f96fd9ce1b5-c000.zstd.parquet). This is a large regional tile, not a Moscow-city mask.
- **Live bbox-filtered count: 320,726 building features** intersect the project bbox (`overturemaps.core.count_rows('building', bbox=(37.322,55.566,37.881,55.916), release='2026-12-16.0')`, 2026-12-22, ~12 s). This is a bbox-intersection count, not a polygon clip, so it can include features straddling the edge.
- **Attribute coverage inside that same 320,726-feature Moscow bbox** (own projected-column PyArrow scan, ~23 s): `height` non-null **3,046 = 0.95%**; `num_floors` non-null **103,136 = 32.16%**; either field **104,017 = 32.43%**; both **2,165 = 0.68%**; `has_parts` true **6,173 = 1.92%**; `min_height` 30; `min_floor` 251; `num_floors_underground` 877. Heights that exist have median 6 m, p90 71.9 m, max 540 m. These are measurements of this release, not official coverage claims.
- Takeaway: Moscow is well covered by building footprints (320,726 features), but Overture adds a **measured height for only about 1 in 105 buildings**; `num_floors` is present for roughly one third. Any use must fall back to the existing OSM/inferred height path for the rest.

## 5. Building schema — height/floor fields

Schema reference: [Building](https://docs.overturemaps.org/schema/reference/buildings/building/) and [BuildingPart](https://docs.overturemaps.org/schema/reference/buildings/building_part/); narrative in the [Buildings Guide](https://docs.overturemaps.org/guides/buildings/). Types below are from the v2.1.0 JSON schema. All fields are optional (null allowed).

| Field | Type | Meaning |
|---|---|---|
| `height` | float64 | Building/part height in metres, lowest to highest point; must be > 0. |
| `num_floors` | int32 | Number of above-ground floors; must be > 0. |
| `num_floors_underground` | int32 | Number of below-ground floors. |
| `min_height` | float64 | Height above ground where the bottom of the building/part starts. |
| `min_floor` | int32 | Start floor of a floating/stacked part (proxy for `min_height`). |
| `roof_height` | float64 | Height of the roof in metres. |
| `has_parts` | boolean | Whether associated `building_part` features exist. |
| `is_underground` | boolean | Entire building/part is below ground (omit from modelling). |
| `level`, `subtype`, `class`, `facade_*`, `roof_*`, `names` | mixed | Z-order, classification, materials/colours, names. |
| `geometry` | Polygon / MultiPolygon | Footprint (or roofprint if traced from aerial imagery). |
| `sources[]` | list | `dataset`, `license`, `record_id`, `update_time`, … |
| `bbox` | struct | `xmin, ymin, xmax, ymax` in v2.1.0 order. |

- `building_part` has the same vertical fields plus `building_id`, the parent `Building` id; parts are linked through `building_id` when `has_parts` is true. Building parts come from OpenStreetMap only. `height` on both is a float64, `num_floors` int32.
- For our tile schema, use a measured height only when `height` is non-null; otherwise consider `num_floors` × a documented floor height; otherwise the existing deterministic fallback. Keep provenance (`height_source`) so measured and inferred shares remain honest.

## 6. Feasibility and recommendation

**GO, conditional (post-v1 optional only).** Technically and legally the path is feasible today: anonymous public S3/GeoParquet + STAC, a per-bbox download that completes in seconds, ODbL-compatible with the project’s OSM data, no paid API. **NO-GO for v1 ingestion:** benefit is small (only ~1% have `height`), it adds a second licence/attribution obligation and a geometry-join to our OSM footprints, and v1 already ships OSM heights. D-010 stays; claim no Overture data in v1.

If revisited, do it as a bounded pilot:
1. Pin `2026-12-16.0` / schema `2.1.0`; extract only the project bbox (or a smaller central slice) now and store the small extract, because Overture deletes releases after ~60 days.  
2. Use STAC to select only item `00438` (or the bbox query) — never the 512-file global theme.  
3. Match on geometry (our OSM PBF has no GERS ids); flag unmatched, duplicates and boundary effects; use Overture only to fill missing heights/floors, keeping the source flag.  
4. Add `© OpenStreetMap contributors, Overture Maps Foundation` and the source credits; correct the DATA_SOURCES.md licence row to ODbL-1.0; publish the derived database under ODbL.  
5. Re-measure the height/floor gain against our OSM-only baseline before changing the pipeline.

## 7. Risks and limitations

- **Sparsity of height.** `height` present on only 0.95% of Moscow-bbox buildings; `num_floors` 32.16%. Floor counts look clipped/odd at low values (35,447 buildings at 1 floor), so floor→height inference needs a sanity cap. Net new signal may be small.
- **Licence.** Buildings = ODbL-1.0 (share-alike) with extra source attribution; the current DATA_SOURCES.md line is wrong for this theme. Any integration must change the licence registry and attribution.
- **Freshness/lineage.** Overture’s OSM cut-off is 2026-12-04 while the BBBike extract is dated 2026-12-19; releases are monthly and may lag. Overture building footprints conflate seven sources (OSM first, then ML/authoritative sets); position/quality is not independently validated for Moscow.
- **Identifier mismatch.** Our OSM PBF has OSM ids, not Overture GERS ids; a spatial join and dedupe are required. Do not assume ids match.
- **Schema and release churn.** v2.1.0 is a breaking `bbox` re-order (fixed above); only two monthly releases remain in the bucket (max 60 days), and the schema version can change monthly. Pin versions and re-verify.
- **Volume/cost.** 2,545,042,161 buildings, 512 files, ~277.7 GB; a query without STAC/bbox would scan all 512 files and incur time and AWS egress/request charges. Overture itself is free and `requester_pays: false`.
- **Docs lag.** The schema-reference page was still labelled v2.0.0 while the release and STAC say schema 2.1.0; trust the 2.1.0 JSON schema and STAC metadata.

## 8. Checks performed (all 2026-12-22, Europe/Moscow)

- `https://stac.overturemaps.org/catalog.json` → `latest: 2026-12-16.0`; release calendar current release = 2026-12-16.0 / schema v2.1.0.
- Anonymous S3 ListObjectsV2 → HTTP 200; building prefix → 512 parquet parts; release prefix → only 2026-11-18.0 and 2026-12-16.0.
- STAC collections index → building item 00438 intersects the project bbox; building collection `table:row_count` 2,545,042,161, `license: ODbL-1.0`, `schema:version` 2.1.0.
- `overturemaps` 2.2.0 bbox download (Red Square 37.6170,55.7520,37.6200,55.7540) → 20 polygon features, ~16 s, no credentials.
- `overturemaps.core.count_rows` for the project bbox → 320,726 buildings, ~12 s. Projected scan → coverage figures in §4, ~23 s.
- No dataset was ingested or committed locally; only this note was written.

## Source URLs

- Releases: [release calendar](https://docs.overturemaps.org/release-calendar/) · [2026-12-16 release notes](https://docs.overturemaps.org/blog/2026/12/16/release-notes/) · [STAC root](https://stac.overturemaps.org/catalog.json) · [release catalog](https://stac.overturemaps.org/2026-12-16.0/catalog.json)
- Buildings metadata: [building collection](https://stac.overturemaps.org/2026-12-16.0/buildings/building/collection.json) · [building_part collection](https://stac.overturemaps.org/2026-12-16.0/buildings/building_part/collection.json) · [Moscow item 00438](https://stac.overturemaps.org/2026-12-16.0/buildings/building/00438/00438.json) · [collections index](https://stac.overturemaps.org/2026-12-16.0/collections.parquet)
- Access: [Accessing the Overture Catalog](https://docs.overturemaps.org/getting-data/cloud-sources/) · [Quickstart](https://docs.overturemaps.org/getting-data/) · [Python client](https://docs.overturemaps.org/getting-data/overturemaps-py/) · [DuckDB](https://docs.overturemaps.org/getting-data/duckdb/)
- Schema: [Building](https://docs.overturemaps.org/schema/reference/buildings/building/) · [BuildingPart](https://docs.overturemaps.org/schema/reference/buildings/building_part/) · [Buildings Guide](https://docs.overturemaps.org/guides/buildings/) · [v2.1.0 JSON schema](https://github.com/OvertureMaps/schema/releases/download/overture-schema-v2.1.0/overture-schema.json)
- Licence: [Attribution and Licensing](https://docs.overturemaps.org/attribution/) · [ODbL 1.0](https://opendatacommons.org/licenses/odbl/) · [Overture Maps](https://overturemaps.org)
