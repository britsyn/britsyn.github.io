# Moscow Open Data — Phase 0A dataset audit (D07)

**Date:** 2026-12-22 (Europe/Moscow) · **Agent:** d07-mos-open-audit · **Task:** task-7 · **Status:** complete with caveats
**Machine-readable evidence:** [data/enrichment/mos_open_audit.json](../../data/enrichment/mos_open_audit.json)
**Cross-reference:** [D08 fetch manifest](../../data/enrichment/mos_open_fetch.json) · [raw downloads](../../data/raw/mos_open/) · [v1 desk review](MOSCOW_OPEN_DATA.md) · [MASTER_GOAL_V2 §6](../../MASTER_GOAL_V2.md)

## 1. Verdict

- **Access achieved:** 10/10 prioritized datasets returned **HTTP 200** from the portal metadata API and 10/10 had a finished JSON public export, downloaded **without an API key** via the portal's public export flow. Total export = **67,260 rows**. The official documented API (`apidata.mos.ru/v1`) was **not** accessible: **HTTP 401** without a key and **HTTP 403** for a deliberately invalid probe key. No rows were obtained through the official API.
- **Row-level integrity:** 9/10 exports match portal `release.cntObjects` exactly. **60562 does not**: portal reports **562,650** objects, but its JSON and CSV export contain only **44,500** rows (7.9%), all `OBJ_TYPE_PUBLIC = здание` (building). Treat 60562 as a building-only address/footprint subset, **not** a complete address register.
- **Licence:** portal-wide **CC BY 4.0** (attribution + licence link + change indication required). No per-dataset licence field exists; licence is not a blocker.
- **GO (bounded, attributed, version-pinned):** 62059 traffic lights, 752 stops, 897 cycle paths, 916 bike parking, 64061 covered bike parking, 745 pedestrian tunnels, 1344 tunnel exits, 62603 one-way streets (after review of 5 duplicate-geometry pairs).
- **GO WITH CAUTION:** 62662 reserved lanes — use `geoData` only; `LaneCoordinates` disagrees with geometry and `LengthKM` disagrees with measured length; these are bus-priority lanes, not cycle lanes. 1344 — use `geoData`/`geodata_center` only; its explicit WGS84 columns are defective for 393 rows and invalid for 2 rows.
- **BOUNDED USE ONLY:** 60562 as building polygons (44,500), never as the full 562,650-row address register.
- This audit closes no gate and performs **no OSM matching or tile ingestion** (that is D09). It supplies source evidence for D09/D18/D20.

### 1.1 Priority register — verified snapshot (2026-12-22)

All dates are portal release open dates (Moscow time). `cntObjects` is portal-reported; `JSON rows` is our count of the downloaded export. Full field lists, hashes and per-dataset checks are in the JSON.

| ID | Dataset (RU) | cntObjects | JSON rows | Geometry | Release, v/r | Cadence | Call |
|---:|---|---:|---:|---|---|---|---|
| 60562 | Адресный реестр объектов недвижимости города Москвы | 562,650 | 44,500 (7.9%) | MultiPolygon 44,500 | 22.12.2026, v4/r254 | weekly | bounded use only |
| 62059 | Светофорные объекты на улично-дорожной сети | 4,351 | 4,351 | Point 4,351 | 21.12.2026, v2/r280 | weekly | GO |
| 752 | Остановочные пункты | 12,580 | 12,580 | Point 12,580 | 02.12.2026, v8/r101 | monthly | GO |
| 897 | Дорожки велосипедные | 415 | 415 | MultiLineString 415 | 09.09.2026, v6/r194 | quarterly | GO |
| 916 | Велосипедные парковки (Дептранс) | 1,697 | 1,697 | Point 1,697 | 14.10.2026, v8/r1 | quarterly | GO |
| 64061 | Крытые велосипедные парковки | 14 | 14 | Point 14 | 22.09.2026, v1/r10 | quarterly | GO |
| 62662 | Выделенные полосы на улично-дорожной сети | 305 | 305 | MultiLineString 305 | 16.10.2026, v1/r78 | monthly | GO with caution |
| 62603 | Карта улиц с односторонним движением | 1,078 | 1,078 | MultiLineString 1,078 | 16.10.2026, v1/r24 | quarterly | GO with caution |
| 745 | Пешеходные тоннели | 561 | 561 | Polygon 349 + MultiPolygon 212 | 09.09.2026, v3/r83 | quarterly | GO |
| 1344 | Выходы из пешеходных тоннелей | 1,759 | 1,759 | Point 1,759 | 13.08.2026, v3/r63 | quarterly | GO with caution |

Totals: portal `cntObjects` **585,410**; JSON export rows **67,260**; the entire 518,150 difference is 60562. Point features: **20,401**; line features: **1,798**; polygon features: **45,061**.

Priority dataset pages: https://data.mos.ru/opendata/{id} (passport at `/passport`). Metadata counts/dates are unchanged from the 15:02 MSK v1 desk review; this audit adds downloaded export rows and row-level checks.

## 2. Access evidence — what actually answered

### 2.1 Official API (`apidata.mos.ru/v1`) — key-gated, no rows obtained

| Probe | HTTP | Bytes |
|---|---:|---:|
| `GET https://apidata.mos.ru/v1/datasets` (no api_key) | 401 | 173 |
| `GET https://apidata.mos.ru/v1/datasets/62059` (no api_key) | 401 | 173 |
| `GET https://apidata.mos.ru/v1/datasets/62059/rows?$top=1` (no api_key) | 401 | 173 |
| `GET https://apidata.mos.ru/v1/datasets/62059/count` (no api_key) | 401 | 173 |
| `GET https://apidata.mos.ru/v1/datasets/62059/features?$top=1` (no api_key) | 401 | 173 |
| `GET https://apidata.mos.ru/v1/datasets/62059?api_key=invalid-probe-key` | 403 | 195 |
| `GET https://apidata.mos.ru/v1/datasets/62059/rows?api_key=invalid-probe-key&$top=1` | 403 | 195 |

401 body: `{"code":401,"messageType":"Unauthorized","message":"Доступ запрещён. Необходимо указать api_key для доступа к API портала."}`. 403 body: `{...,"messageType":"Forbidden","message":"...Указанный api_key заблокирован или не зарегистрирован..."}`. No API key existed in the repo; none was requested. The invalid probe key was a deliberately fake string used only to test the error path. The documented routes (`/datasets`, `/datasets/{id}`, `/rows`, `/count`, `/features`) are not claimed as accessed.

### 2.2 Portal route actually used (public, no API key)

1. **Metadata:** `GET https://data.mos.ru/api/v2/odata/datasets/{id}` → **200 for all 10** (10,855–28,676 bytes each). Used for name, OIV, version/release, dates, `cntObjects`, `hasGeo`, attribute schema.
2. **Export status:** `POST https://data.mos.ru/api/v2/odataExports/status` with `{"datasetId": <id>}` → **200 for all 10**; returned a `finished` JSON fileId with the current versionNum/releaseNum. Example for 62059: JSON fileId `c143a856-39ca-4ebf-9df8-55a31b91ed1d`, 267 KB (portal label), 0.27 MB zip.
3. **Export request:** `POST https://data.mos.ru/api/v2/odataExports/export` with `{"datasetId": 60562, "format": ["JSON"]}` → **200**, `Экспорт успешно запущен`; after 3 s status returned the same finished export (no larger file appeared).
4. **Download:** `GET https://data.mos.ru/api/v2/odata/MEDIA/getFile?id=<fileId>` → **200 for 10/10**; `application/octet-stream`, `Content-Disposition: attachment; filename=data-<id>-<date>.zip`. Each zip contains one `data-<id>-<date>.json`.
5. **Release history:** `GET https://data.mos.ru/api/v2/odata/datasets/60562/releases?limit=10&offset=0` → **200**, `x-total-count: 3340`; `cntObjects` 562,650 (r254) falling to 562,526 (r245) — the count is stable, not a one-off.

These `/api/v2/...` endpoints are the portal front-end's internal API, found in the portal JS bundle (export modal and metadata client), **not a published contract**. No login was performed; only anonymous session cookies set by the endpoints were used. No auth was bypassed. The portal HTML itself is an SPA: `/opendata/62059`, `/opendata/62059/passport`, `/developers/documentation`, `/terms` each return the same 91,233-byte HTML shell (HTTP 200).

### 2.3 Download inventory (JSON export, this run)

| ID | zip bytes | unzipped JSON bytes | rows |
|---:|---:|---:|---:|
| 60562 | 14,284,645 | 88,299,735 | 44,500 |
| 62059 | 273,920 | 2,853,636 | 4,351 |
| 752 | 895,510 | 9,695,563 | 12,580 |
| 897 | 161,138 | 660,428 | 415 |
| 916 | 138,960 | 1,714,441 | 1,697 |
| 64061 | 1,817 | 13,024 | 14 |
| 62662 | 305,869 | 913,836 | 305 |
| 62603 | 121,230 | 786,076 | 1,078 |
| 745 | 107,469 | 560,967 | 561 |
| 1344 | 104,918 | 1,079,335 | 1,759 |

Zip and JSON sha256 values are recorded per dataset in [mos_open_audit.json](../../data/enrichment/mos_open_audit.json). The CSV export for 60562 was also downloaded to confirm the count: zip 13,916,184 B → 74,258,298-byte CSV, 44,502 lines including 2 header rows = **44,500 data rows** (same as JSON). D08 independently preserved CSV copies under [data/raw/mos_open](../../data/raw/mos_open/). D08's manifest reports the same 44,500-row 60562 export; cross-check agrees.

## 3. Licence and terms

- **Portal-wide CC BY 4.0.** Footer wording loaded live from `https://data.mos.ru/assets/locale/ru-RU.json` (HTTP 200, 48,081 B), keys `FOOTER.LICENCE` and `FOOTER.LICENCE_LAST`: «Все материалы сайта доступны по лицензии Creative Commons Attribution 4.0. при условии ссылки на первоисточник».
- Deed: https://creativecommons.org/licenses/by/4.0/deed.ru · terms/SPA: https://data.mos.ru/terms (200 shell) · user agreement: https://www.mos.ru/legal/rules/.
- The dataset detail JSON has **no per-dataset licence field**; the portal-wide footer is the licence basis (same finding as the v1 desk review).
- Obligations for any ingestion: attribute the source and dataset page, link CC BY 4.0, **state modifications** (e.g. coordinate fallback, de-duplication, clustering), do not imply government endorsement. Suggested line: «Данные: Портал открытых данных Правительства Москвы, data.mos.ru, набор «…», https://data.mos.ru/opendata/<id>, CC BY 4.0; изменения: …».
- This is a source-terms assessment, not legal advice; D19 owns the consolidated source/licence register.

## 4. CRS and coordinate order

- **CRS:** WGS 84 / EPSG:4326 decimal degrees. No CRS field is returned; confirmed by explicit `Longitude_WGS84` / `Latitude_WGS84` field names and by range checks (lon 36.8–38.0, lat 55.1–56.1 for all datasets).
- **GeoJSON order is `[longitude, latitude]` for all 10 datasets** (verified by checking every vertex/point lies in the Moscow lon/lat range).
- **Text coordinate columns are reversed (`lat,lon`)** where present: `62662 LaneCoordinates` (grouped by `#`, points by `;`) and `62603 AreaCoordinates` (same grouping). 62603 matches geoData exactly after the swap; 62662 does not match at all (see §5.7).

| Dataset | Geometry | Explicit coordinate fields | Order / caveat |
|---:|---|---|---|
| 60562 | MultiPolygon | none (no WGS84 columns) | `geoData` and `geodata_center` are [lon,lat]; all 44,500 centroids valid |
| 62059 | Point | `Longitude_WGS84`, `Latitude_WGS84` | equal to `geoData`/`geodata_center` for all 4,351 (delta < 1e-6°) |
| 752 | Point | same | equal for 12,579/12,580; one row ~54.6 m apart (see §5.3) |
| 897 | MultiLineString | none | `geoData` [lon,lat] |
| 916 | Point | same | equal for all 1,697 |
| 64061 | Point | declared in metadata, **absent from export** | use `geoData`/`geodata_center` [lon,lat] |
| 62662 | MultiLineString | `LaneCoordinates` (lat,lon text) | **do not use** text column: only 6/207 within 1 m, 60/207 within 10 m of geoData, max 337 m; use `geoData` |
| 62603 | MultiLineString | `AreaCoordinates` (lat,lon text) | all 1,078 match geoData within 1 m after order swap; safe |
| 745 | Polygon/MultiPolygon | none | `geoData` [lon,lat]; `geodata_center` null for 349/561 |
| 1344 | Point | `Longitude_WGS84`, `Latitude_WGS84` | **defective** — use `geoData`/`geodata_center` (all 1,759 valid) |

Key traps: the two text-coordinate columns are lat-first; 1344's WGS84 columns disagree with its own geometry for 393 rows and are invalid in 2 rows; 62662 `geodata_center` and 745 `geodata_center` are often null. Never infer order from field name alone.

## 5. Per-dataset findings

### 5.1 60562 — Адресный реестр объектов недвижимости (address register) — BOUNDED
- Publisher: Департамент городского имущества города Москвы · weekly · first published 21.03.2018 · v4/r254, release 22.12.2026 12:00:40, valid 29.12.2026 · `hasGeo=true`.
- Export: **44,500** MultiPolygon features (45,436 polygons, 45,803 rings, 770,717 vertices; all rings closed; min ring 4 vertices); bbox lon 37.139871–37.960749, lat 55.461939–56.017495; all centroids valid.
- **Count mismatch:** `release.cntObjects` = **562,650**, export = **44,500** (7.9%). All rows have `OBJ_TYPE_PUBLIC='здание'`; the export is building-only. The `OBJ_TYPE` attribute exists in metadata but is not in the JSON export. Releases r245–r254 report 562,526–562,650, so the discrepancy is not a transient. Use only as a **building-polygon/address subset**.
- Schema: 50 metadata attributes, 36 JSON-export keys; omitted from JSON export: `system_object_id, signature_date, AID, OBJ_TYPE, UNAD, UNOM_OKS, P0, P1, P3, P5, L4_TYPE, L4_VALUE, L5_TYPE, L5_VALUE`.
- Keys/duplicates: `global_id` 44,500 distinct; `UNOM` 44,500 distinct; 0 duplicate rows, 0 duplicate geometries, 0 duplicate centroids; **ADDRESS/SIMPLE_ADDRESS: 23 repeated strings covering 50 rows (max 3)** — likely several buildings at one address string; do not dedupe on address alone. No blank UNOM/ADDRESS.
- Coordinates: `geoData` MultiPolygon [lon,lat] + `geodata_center` Point [lon,lat] for all 44,500; no explicit lon/lat columns.

### 5.2 62059 — Светофорные объекты (traffic lights) — GO
- Publisher: Дептранс · weekly · first published 20.03.2020 · v2/r280, release 21.12.2026 15:00:28, valid 28.12.2026 · `hasGeo=true`.
- 4,351 Point features; all valid, in-bounds, no duplicate rows, no duplicate global_id, **0 duplicate coordinate pairs**. `geoData` = `geodata_center` = WGS84 columns for all 4,351.
- `Status`: Эксплуатация 3,186 · Реконструкция 799 · Строительство 366. `TrafficLightQty` (signal heads per object): sum **59,591**, min 1, max 104 — not the row count.
- Metadata's `ID` attribute is absent from JSON export (16 exported keys of 17 attributes); use `global_id`.
- 4,351 objects at 4,351 distinct points: a clean, high-value signal layer. Natural candidates for street-furniture placement; filter Status for operational only if required.

### 5.3 752 — Остановочные пункты (stops) — GO
- Publisher: Дептранс · monthly · first published 24.04.2014 · v8/r101, release 02.12.2026 21:01:07, valid 02.01.2027.
- 12,580 Point features; all valid and in-bounds; JSON export contains all 17 attributes; `global_id` and `ID` both unique; **0 duplicate coordinates**, 0 duplicate rows.
- `EntryState` = активна for all 12,580; 5,010 distinct `StationName`; no blank `RouteNumbers`; `Direction` and `Pavilion` present.
- **One geometry conflict:** global_id `889088483` (Южный речной вкз.) has WGS84 columns [37.66573773, 55.6919533] vs `geoData` [37.66566103, 55.69146449] — **54.6 m apart**. Use `geoData`/`geodata_center` for all rows.

### 5.4 897 — Дорожки велосипедные (cycle paths) — GO
- Publisher: Департамент информационных технологий города Москвы · quarterly · first published 27.01.2014 · v6/r194, release 09.09.2026 21:00:18, valid 09.12.2026.
- 415 MultiLineString features; 816 line parts; 12,635 vertices; **621.62 km** total haversine length; all vertices in bounds; no null geometry; 0 duplicate geometries.
- **`ID` is not unique: 242 distinct IDs for 415 rows** (51 duplicate groups, 224 rows, max 8 rows per ID) — use `global_id` (unique) as the key. `Name` differs inside duplicate-ID groups.
- `Type` is a multi-valued list (e.g. велопешеходная/велополоса classes); top counts: велопешеходная совмещённая 125, двухсторонняя велодорожка 92, велополоса попутного движения 67, раздельная велопешеходная 59, велопешеходная зона 41, двусторонняя велополоса 33, односторонняя велодорожка 30. `Width` present for all, 0.7–7.5 (metres; no unit attribute) — no nulls.
- No source length field; 621.62 km is this audit's haversine measurement over the geometry (shared with the JSON as `total_length_km_haversine`). `geodata_center` present for all.

### 5.5 916 — Велосипедные парковки (bike parking) — GO, keep coordinate clusters
- Publisher: Дептранс · quarterly · first published 29.05.2014 · v8/r1, release 14.10.2026 15:11:06, valid 14.01.2027.
- 1,697 Point features; all valid; WGS84 columns = geoData for all; `global_id` and `ID` unique; 0 duplicate rows; `Capacity` total **9,744**, max 24, 13 distinct values, no null/zero.
- **147 duplicate-coordinate groups cover 440 of 1,697 rows** (1,404 distinct coordinates; 149 groups/450 rows at 1 m rounding); max cluster **12 rows at [37.515397, 55.537939]** (Южное Бутово); also 6 at [37.561495,55.72177] (Хамовники), 5 at [37.520769,55.840856] (Коптево), 5 at [37.572747,55.740162] (Хамовники). These are separate `global_id` records with separate Capacity — multiple racks at one address. **Do not drop rows by coordinate**; cluster for rendering and sum Capacity by cluster.
- Two metadata attributes (`system_object_id`, `signature_date`) are absent from the JSON export.

### 5.6 64061 — Крытые велосипедные парковки (covered bike parking) — GO
- Publisher: Дептранс · quarterly · first published 25.10.2024 · v1/r10, release 22.09.2026 18:00:11, valid 22.12.2026.
- Only **14** Point features; all valid; 0 duplicates; Capacity total **600**, max 64.
- Metadata declares `Longitude_WGS84`/`Latitude_WGS84`, but **neither column is in the JSON export** (15 attributes vs 13 keys). Use `geoData`/`geodata_center` (identical, all 14).
- Merge with 916 only with source flags and coordinate clustering; small coverage (14 sites).

### 5.7 62662 — Выделенные полосы (reserved lanes) — GO WITH CAUTION (bus-priority, not cycling)
- Publisher: Дептранс · monthly · first published 02.09.2021 · v1/r78, release 16.10.2026 18:00:42, valid 16.11.2026.
- 305 MultiLineString features; 542 line parts; 14,046 vertices; **802.53 km** haversine; no duplicates of ID, global_id or geometry; all vertices in bounds.
- **`LaneCoordinates` is unreliable:** populated in 207/305 rows (groups by `#`, points `lat,lon` by `;`; all parse as lat-first). Only **6/207** rows have every text point within 1 m of the corresponding `geoData` line, **60/207 within 10 m**; max nearest-point distance **337 m**. Treat it as stale: build exclusively from `geoData`.
- **`LengthKM` vs geometry:** sum reported 811.5 km vs measured 802.53 km (−1.1% aggregate), but only **146/305 (47.9%)** rows within 5% per-row (median 5.3%, p90 44.3%, max 249%). Store `LengthKM` as source-reported with a discrepancy flag; do not silently replace with measured length.
- `geodata_center` is **null for 279/305** — derive centres from `geoData`. `Taxi`: Запрещено 221, Разрешено 78, null 6.
- These are dedicated lanes for public transport / taxis, **not cycle lanes**; do not use as a cycling network layer.

### 5.8 62603 — Карта улиц с односторонним движением (one-way streets) — GO WITH CAUTION
- Publisher: Дептранс · quarterly · first published 22.07.2021 · v1/r24, release 16.10.2026 18:00:20, valid 16.01.2027.
- 1,078 MultiLineString features; 1,150 line parts; 6,740 vertices; **666.68 km** haversine; all vertices in bounds; `global_id`/`ID` unique; 0 duplicate rows.
- **`AreaCoordinates` (lat,lon text) is trustworthy:** 1,078/1,078 non-empty and parse; group count equals geometry for all; all match `geoData` within 1 m (max delta 0). Text is lat-first, GeoJSON is [lon,lat].
- **5 duplicate-geometry groups covering 10 rows:** IDs 57/187 (2-я Брестская ул.), 685/688 (**different names: Преображенская площадь vs набережная Ганнушкина — same geometry**), 870/872 (Мытная ул.), 1009/1010 (ул. Героев Панфиловцев), 1012/1027 (1-й Новомихалковский проезд). Review/flag before dedupe.
- `DirectionOfMovement`: A-Б 958, Б-A 120 · `OppositeLane=да` 23 · `TwoCarriageways=да` 223. Coverage is one-way streets only — not a substitute for the OSM road graph.

### 5.9 745 — Пешеходные тоннели (pedestrian tunnels) — GO
- Publisher: Департамент жилищно-коммунального хозяйства города Москвы · quarterly · first published 26.02.2014 · v3/r83, release 09.09.2026 18:00:23, valid 09.12.2026.
- 561 features: Polygon 349 + MultiPolygon 212 → 561 polygons, 562 rings, 7,721 vertices; all rings closed; 0 OOB vertices; 0 duplicate geometry; no duplicate IDs; `global_id` = `ID` unique.
- **`geodata_center` is null for 349/561** — derive centroids. **`District` is an array** (111 rows span >1 district).
- Tunnel ↔ exit linkage: all 1,759 exits in 1344 resolve via `1344.Tunnel.global_id` to these 561 `global_id`s. 506 distinct tunnels are referenced; **55 tunnels have no exits**; max 13 exits per tunnel.

### 5.10 1344 — Выходы из пешеходных тоннелей (tunnel exits) — GO WITH CAUTION (use geometry, not WGS84 columns)
- Publisher: Департамент жилищно-коммунального хозяйства города Москвы · quarterly · first published 07.07.2014 · v3/r63, release 13.08.2026 18:00:23, valid 13.11.2026.
- 1,759 Point features; **`geoData`/`geodata_center` are valid for all 1,759**; `global_id`/`ID` unique; 0 duplicate rows; 1 duplicate-coordinate pair (global_id 171516601 + 171520762 at [37.471287, 55.690392]; two exits of the Lobachevskogo 116 tunnel — keep both).
- **Do not use `Longitude_WGS84`/`Latitude_WGS84`:** 2 rows invalid and 393/1,759 rows are >1 m from their geoData point (308 >2 m; 115 >10 m; 15 >100 m; max 25.2 km at global_id 20762083). Invalid rows: `642001695` — lon/lat swapped (Longitude_WGS84=55.781642, Latitude_WGS84=37.573585; geoData [37.573606137, 55.781627422]); `1010964296` — Latitude_WGS84=37.721261 equals longitude (geoData [37.721281241, 55.731032954]). The WGS-field duplicate analysis (6 groups /16 rows) is an artefact of these bad columns; based on geoData there is only the 1 pair above.
- All 1,759 exits join to 745 by `Tunnel.global_id`; 0 unmatched refs; 506 distinct tunnels referenced; 55 tunnels have no exit; max 13 exits per tunnel.

## 6. Cross-dataset and integrity notes

- **Count gate:** 9/10 datasets have export rows == `release.cntObjects`; only 60562 differs (44,500 vs 562,650). Never publish an aggregate “Moscow Open Data features” number that sums portal counts without noting this.
- **Identity keys:** `global_id` is unique in all 10 exports. `ID` is unique wherever exported except **897** (51 duplicate groups / 224 rows) — do not join 897 on ID. For 1344→745 use `Tunnel.global_id` (100% matched), not names.
- **Duplicate geometry:** absent in 62059, 752, 916, 64061, 897, 62662, 745, 60562. Present in 62603 (5 groups / 10 rows; review) and 1344 (1 group / 2 rows; legitimate twin exits). 916's 147 coordinate clusters are separate records and must not be deduped by coordinate.
- **Weak geometric siblings:** 1344 WGS84 columns conflict with geometry (393 rows >1 m); 62662 LaneCoordinates conflict (only 60/207 ≤10 m); 752 has one 54.6 m conflict. Treat `geoData` as canonical everywhere; keep raw WGS field values only as attributes with a validation flag.
- **Lengths (haversine over geometry, our derived values):** 897 621.62 km; 62662 802.53 km (reported sum 811.5); 62603 666.68 km. Only 62662 has a source length field; store source and derived separately.
- **No OSM comparison / road-side / grade-separation checks** were done in D07. Those remain with D09 before any tile or renderer use. D07 makes no claim about false-positive rates or OSM overlap.

## 7. Rules for downstream use (D09 / D18 / D20)

1. **Pin the snapshot** with dataset id, `versionNum`, `releaseNum`, `release.openDate`, `hasGeo`, and zip/json sha256 from the JSON. Do not mix releases; the current release dates are 13.08–22.12.2026.
2. **Use `geoData` geometry as canonical** ([lon,lat]). Derive centers when `geodata_center` is null (62662, 745). Ignore 1344 WGS84 columns for geometry; ignore 62662 LaneCoordinates for geometry. For 64061 only `geoData`/`geodata_center` exists in the export.
3. **Join on `global_id`**; never on 897 `ID`; 1344→745 via `Tunnel.global_id`. For 916 keep every row (coordinate clusters), aggregate Capacity explicitly if rendering one rack per cluster.
4. **Dedupe policy:** only exact duplicate geometry after review (62603 five pairs; 1344 one pair is legitimate). Do not drop 916 clusters or 60562 address-string repeats. Never drop by coordinate alone.
5. **Keep source flags and attribution** (CC BY 4.0) on every layer; record modifications (coordinate fallback, clustering, dedupe, length recalculation). Do not imply government endorsement.
6. **Keep raw files:** D08 preserved CSV/manifest; do not treat this audit's derived metrics as replacements for the raw export.
7. **Before release:** validate geometry bounds (`lon 36.5–38.5`, `lat 55.0–56.2`), join resolution, and count expectations (e.g. 4,351 traffic lights, 12,580 stops, 415 cycle-path records, 1,697 + 14 bike parking, 305 lanes, 1,078 one-way, 561 tunnels, 1,759 exits; 44,500 building polygons from 60562).

## 8. Caveats and unresolved issues

- The official documented API with a real API key was never called; no official API access is claimed. Everything row-level is from the portal's public export flow (undocumented `/api/v2` internal endpoints; a portal change can break reproducibility).
- 60562's 44,500 building-only export cannot be reconciled to `cntObjects` 562,650 from the public export; the cause is unknown (export cap vs register scope). We report both and label the export as subset.
- 1344 conflicts: whether WGS84 columns or geoData reflect the field truth was not field-verified; geoData is chosen because it is internally valid for all 1,759 rows. 62662 LengthKM discrepancy is documented, not resolved.
- Polygon checks were limited to closure, min vertex count, bounds and duplicate hashes; full self-intersection/area validation was not run in this pass.
- OSM overlap, matching rate, road side, grade separation and tile alignment are not measured here (D09).
- Counts are snapshot metadata; `cntObjects` itself was not independently surveyed (only export row counts were counted).

## 9. Evidence index (all checked 2026-12-22, ~13:53–14:08 UTC)

- Metadata: `https://data.mos.ru/api/v2/odata/datasets/{id}` (10/10 → 200). Example: https://data.mos.ru/api/v2/odata/datasets/62059
- Export status/request: `POST https://data.mos.ru/api/v2/odataExports/status` · `POST https://data.mos.ru/api/v2/odataExports/export` · download: `GET https://data.mos.ru/api/v2/odata/MEDIA/getFile?id=<fileId>`
- Official API (401/403 probes): https://apidata.mos.ru/v1/datasets · https://apidata.mos.ru/v1/datasets/62059 · `/rows` · `/count` · `/features`
- Dataset pages: https://data.mos.ru/opendata/60562 , /62059 , /752 , /897 , /916 , /64061 , /62662 , /62603 , /745 , /1344 (passport: `/passport`)
- Release history: https://data.mos.ru/api/v2/odata/datasets/60562/releases?limit=10&offset=0 (x-total-count 3340)
- Licence payload: https://data.mos.ru/assets/locale/ru-RU.json · https://creativecommons.org/licenses/by/4.0/deed.ru · https://data.mos.ru/terms · https://www.mos.ru/legal/rules/
- Machine-readable audit: [data/enrichment/mos_open_audit.json](../../data/enrichment/mos_open_audit.json) (per-dataset fields, hashes, probe log, exact numbers).

*Prepared by d07-mos-open-audit under MASTER_GOAL_V2 §6.B.2; this audit is evidence for D09/D18/D20 and does not itself pass the Phase 0A gate.*
