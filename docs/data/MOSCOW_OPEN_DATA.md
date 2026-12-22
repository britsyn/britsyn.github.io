# Moscow Open Data — evaluation (Agent 008, Moscow Open Data Integration)

**Verification date:** 2026-12-22 (Europe/Moscow)  
**Status:** evaluated, **not ingested** — [DECISIONS.md](../../DECISIONS.md) **D-010** (Overture/Moscow open data not ingested in v1) remains in force.  
**Verdict:** **NO-GO for v1 ingestion**; **conditional GO for a bounded, attributed post-v1 (v2) POI enrichment** only.

This is a desk verification: portal metadata was read live from data.mos.ru's own JSON endpoints on 2026-12-22; no rows, exports or bulk files were downloaded and no API key was requested. Counts below are the portal's `release.cntObjects` values at that moment, not independently re-counted geometry. A portal `hasGeo` flag is reported, not proof of clean polygon geometry.

## 1. Portal, catalogue and licence

- Portal: [data.mos.ru](https://data.mos.ru) · catalogue: [data.mos.ru/opendata](https://data.mos.ru/opendata) · developers: [data.mos.ru/developers](https://data.mos.ru/developers) · API docs: [data.mos.ru/developers/documentation](https://data.mos.ru/developers/documentation) · terms: [data.mos.ru/terms](https://data.mos.ru/terms).
- The live dataset search returned **1,248 datasets** (`x-total-count: 1248`) on 2026-12-22; this review inspected that full list for names and fetched detail metadata for the candidates below.
- **Portal-wide licence: Creative Commons Attribution 4.0 (CC BY 4.0).** Every dataset page footer states: «Все материалы сайта доступны по лицензии Creative Commons Attribution 4.0. при условии ссылки на первоисточник.» It links to [the CC BY 4.0 deed](https://creativecommons.org/licenses/by/4.0/deed.ru) and to the [normative base](https://data.gov.ru/normative_base); the same footer is in the portal locale payload (`FOOTER.LICENCE`, `FOOTER.LICENCE_LAST`, `FOOTER.REGARDING` — [ru-RU.json](https://data.mos.ru/assets/locale/ru-RU.json)). The page also links the [Moscow information-systems user agreement](https://www.mos.ru/legal/rules/).
- No per-dataset licence field exists in the dataset detail JSON (only `generalInfo`, `stat`, `actualData`, `version`, `release`). The portal-wide statement is therefore the licence basis; no other dataset-level licence was surfaced. CC BY 4.0 permits commercial reuse with attribution, a licence link and an indication of changes — **licence is not a blocker**.
- Required attribution for any use: «Данные: Портал открытых данных Правительства Москвы, data.mos.ru, набор … (ссылка), CC BY 4.0» — with a link to the dataset page and to https://creativecommons.org/licenses/by/4.0/deed.ru. State any modifications. Do not describe derived geometry as surveyed.

## 2. Access, API and formats

**Public pages are a client-rendered SPA.** Every dataset URL and `data.mos.ru/developers/documentation` returned the same ~91 KB HTML shell to a plain request; content is loaded by JavaScript. This is a warning for naive scraping. For this evaluation, metadata came from the portal's own JSON API:

- Dataset search (undocumented, no auth): `POST https://data.mos.ru/api/v2/odata/datasets/search` with JSON body `{}` and query `limit` / `offset` (e.g. `?limit=100&offset=0`) → array of dataset summaries; response header `x-total-count: 1248`.
- Dataset detail (undocumented, no auth): `GET https://data.mos.ru/api/v2/odata/datasets/{id}` → `generalInfo`, `actualData`, `version.attributes`, `release.cntObjects`, `version.hasGeo`. Example: https://data.mos.ru/api/v2/odata/datasets/2941 .
- **These `/api/v2/...` paths are the portal front-end's internal API and are not a published contract.** Use them for reconnaissance only, not as a production dependency.

**Official v1 API:** base [apidata.mos.ru/v1](https://apidata.mos.ru/v1). Docs at [data.mos.ru/developers/documentation](https://data.mos.ru/developers/documentation) (the docs page itself is JS-rendered).

- **An API key is mandatory.** `GET https://apidata.mos.ru/v1/datasets` without a key returned HTTP 401: `{"code":401,"messageType":"Unauthorized","message":"Доступ запрещён. Необходимо указать api_key для доступа к API портала."}`. The key is passed as the `api_key` query parameter. The portal's developer cabinet at [data.mos.ru/developers](https://data.mos.ru/developers) is where the key is obtained (login required; no key was requested for this desk review).
- Public documentation and community wrappers use: `GET /v1/datasets`, `/v1/datasets/{id}` (structure), `/v1/datasets/{id}/rows` (data; `$top` / `$skip` paging, default page up to 1,000 rows per third-party summary), `/v1/datasets/{id}/count`, `/v1/datasets/{id}/version`, and `/v1/datasets/{id}/features` (GeoJSON; bbox supported). Verified against the API error response for the host; row endpoints were not called because a key is required. See [POAPI summary](https://poapi.ru/goverment-of-moscow/api-portala-otkrytyh-dannyh) and the [community wrapper README](https://github.com/MaxOvcharov/DataMosAPI).
- **Formats:** portal export dialog offers JSON, XML, XLSX and CSV; a passport download is offered as JSON/CSV; GeoJSON is marked «only available via API». The API returns JSON. All rows below except the two OMK UM sections have `hasGeo=true` and carry `geoData` / `geodata_center` (and, for several, explicit WGS-84 lon/lat or coordinate-string fields). Geometry type, CRS and validity were not sampled without a key.
- **Rate limits:** no published quota was found in the sources reviewed (the documentation is JS-rendered and behind the developer cabinet); do not assume a limit. Keep requests small and spaced, cache responses, and never put `api_key` in logs or committed files. The internal metadata endpoints set a session cookie but did not require login on 2026-12-22.

## 3. Verified coverage — buildings, roads and public spaces/landmarks

All links go to the dataset page (`https://data.mos.ru/opendata/{id}`); append `/passport` for the passport route. Counts are `release.cntObjects`, dates are `release.openDate` (Moscow time), versions are `actualData.versionNum` / `releaseNum`. Cadence is the portal's `periodUpdate`.

### 3.1 Buildings and the built environment

| Dataset (link) | Records | Latest release | Cadence | Key fields / geometry |
|---|---:|---|---|---|
| [60562 — Адресный реестр объектов недвижимости города Москвы](https://data.mos.ru/opendata/60562) | 562,650 | 22.12.2026 (v4, r254) | weekly | `ADDRESS`, `SIMPLE_ADDRESS`, `UNOM`, `OBJ_TYPE`, `ADM_AREA`, `KAD_N`, `geoData`; hasGeo=true. Address register for land parcels, buildings, structures, premises and parking spaces — **no area, floor or height columns, no dedicated footprint attribute** (only generic `geoData` with `coordinates` / `type`). |
| [2941 — Объекты капитального строительства](https://data.mos.ru/opendata/2941) | 1,757 | 22.12.2026 (v2, r254) | as source changes | `ObjectName`, `ObjectAddress`, `FloorsAmount`, `TotalArea`, `DevelopmentArea`, `ObjectStatus`, `PointsCoordinates` / `LinesCoordinates` / `PolygonsCoordinates`, `geoData`; hasGeo=true. First published 12.12.2025 — a partial Department of Urban-Planning register, not the citywide building stock. |

**Result:** there is no usable citywide building-footprint or building-height dataset in the 1,248-dataset catalogue. A name scan found no footprint, contour or height layer; facade-related hits are decoration-passport or 2014 repair lists, not geometry. `2941` is the only candidate with floors/area/polygon field names (1,757 records); `60562` is address data (562,650 mixed objects) with no area/floor fields and only generic `geoData`. Neither is fit for v1 geometry.

### 3.2 Roads, cycling and street infrastructure

| Dataset (link) | Records | Latest release | Cadence | Notes |
|---|---:|---|---|---|
| [897 — Дорожки велосипедные](https://data.mos.ru/opendata/897) | 415 | 09.09.2026 (v6, r194) | quarterly | `Name`, `PortionName`, `Type`, `Width`, `Location`, `geoData`; hasGeo=true |
| [916 — Велосипедные парковки (Дептранс)](https://data.mos.ru/opendata/916) | 1,697 | 14.10.2026 (v8, r1) | quarterly | `Name`, `Address`, `Capacity`, `Longitude_WGS84`, `Latitude_WGS84`, `geoData` |
| [64061 — Крытые велосипедные парковки](https://data.mos.ru/opendata/64061) | 14 | 22.09.2026 (v1, r10) | quarterly | small; hasGeo=true |
| [62662 — Выделенные полосы на улично-дорожной сети](https://data.mos.ru/opendata/62662) | 305 | 16.10.2026 (v1, r78) | monthly | `LaneCoordinates`, `LengthKM`, `Location`; bus-priority lanes, not cycle lanes |
| [62603 — Карта улиц с односторонним движением](https://data.mos.ru/opendata/62603) | 1,078 | 16.10.2026 (v1, r24) | quarterly | street-level line/traffic regulation data |
| [62601 — Карта улиц с уменьшенной скоростью «Безопасные улицы»](https://data.mos.ru/opendata/62601) | 749 | 16.10.2026 (v1, r24) | quarterly | street-level speed regulation data |
| [62059 — Светофорные объекты на улично-дорожной сети](https://data.mos.ru/opendata/62059) | 4,351 | 21.12.2026 (v2, r280) | weekly | traffic-signal objects; hasGeo=true |
| [752 — Остановочные пункты](https://data.mos.ru/opendata/752) | 12,580 | 02.12.2026 (v8, r101) | monthly | `Latitude_WGS84`, `Longitude_WGS84`, `RouteNumbers`, `StationName` |
| [745 — Пешеходные тоннели](https://data.mos.ru/opendata/745) | 561 | 09.09.2026 (v3, r83) | quarterly | GBU «Гормост» balance; hasGeo=true |
| [1344 — Выходы из пешеходных тоннелей](https://data.mos.ru/opendata/1344) | 1,759 | 13.08.2026 (v3, r63) | quarterly | hasGeo=true |
| [2044 — ОМК УМ (ОМК 001-2013), Раздел 1](https://data.mos.ru/opendata/2044) | 5,597 | 14.12.2026 (v1, r108) | as source changes | **hasGeo=false** — street-name classifier only |
| [2045 — ОМК УМ, Раздел 2](https://data.mos.ru/opendata/2045) | 18 | 16.09.2024 (v1, r6) | as source changes | **hasGeo=false** |

**Result:** no citywide road-centreline/road-graph geometry dataset exists in the catalogue (searched all names for road/street/network/linear/plan terms). The nearest are traffic-regulation layers, 415 bicycle-path records and 305 bus-lane records. These can annotate, but cannot replace, the OSM `highway` network already integrated in v1.

### 3.3 Public spaces, transport and landmarks

| Dataset (link) | Records | Latest release | Cadence | Notes |
|---|---:|---|---|---|
| [1465 — Парковые территории](https://data.mos.ru/opendata/1465) | 1,456 | 21.12.2026 (v7, r4021) | weekly | `CommonName`, `Location`, `HasWater`, `HasPlayground`, `HasSportground`, `geoData`; hasGeo=true |
| [530 — Объекты культурного наследия](https://data.mos.ru/opendata/530) | 7,023 | 03.12.2026 (v10, r597) | weekly | protected and identified heritage objects; `ObjectName`, `ObjectType`, `Category`, `SecurityStatus`, `Location`, `geoData` |
| [614 — Границы территорий объектов культурного наследия](https://data.mos.ru/opendata/614) | 3,335 | 05.02.2026 (v4, r456) | weekly | геометрия границ; hasGeo=true |
| [613 — Границы зон охраны объектов культурного наследия](https://data.mos.ru/opendata/613) | 763 | 16.11.2026 (v3, r471) | weekly | protection-zone boundaries; hasGeo=true |
| [2069 — Мосты](https://data.mos.ru/opendata/2069) | 1,004 | 07.12.2026 (v2, r130) | monthly | только баланс ГБУ «Гормост»; автодорожные/пешеходные мосты, путепроводы, эстакады; `Crossing`, `YearOfComissioning`, `geoData` |
| [624 — Входы и выходы вестибюлей станций Московского метрополитена](https://data.mos.ru/opendata/624) | 1,177 | 21.12.2026 (v6, r12) | quarterly | `NameOfStation`, `Line`, `ExitNumber`, `Latitude_WGS84`, `Longitude_WGS84` |
| [981 — Фонтаны](https://data.mos.ru/opendata/981) | 330 | 06.10.2026 (v9, r180) | as source changes | hasGeo=true |
| [64026 — Объекты археологического наследия](https://data.mos.ru/opendata/64026) | 190 | 17.12.2026 (v3, r6) | weekly | hasGeo=true |
| [2624 — Религиозные объекты Русской православной церкви](https://data.mos.ru/opendata/2624) | 551 | 25.09.2025 (v1, r122) | monthly | hasGeo=true |
| [60869 — Скульптуры под открытым небом (Департамент культуры)](https://data.mos.ru/opendata/60869) | 699 | 05.09.2025 (v1, r16) | yearly | hasGeo=true |
| [61223 — Смотровые площадки со стационарными биноклями](https://data.mos.ru/opendata/61223) | 3 | 16.09.2024 (v1, r23) | as source changes | only 3 records |
| [2265 — Католические храмы](https://data.mos.ru/opendata/2265) | 3 | 25.09.2025 (v1, r120) | monthly | only 3 records |

**Result:** useful, licensed POI enrichment for landmarks/parks, but coverage is partial and scope is specific: heritage list = 7,023 protected/identified objects; bridges = only Gormost's balance (1,004); parks = 1,456 park territories. They are object registers, not a complete landmark geometry layer; sampled geometry and matches against OSM were not validated without an API key.

## 4. v1 go/no-go and conditions

**NO-GO for v1 ingestion.** Keep v1 exactly on OSM + SRTM as recorded in [DATA_SOURCES.md](../../DATA_SOURCES.md); claim no Moscow Open Data in v1, and leave D-010 untouched.

Why:
1. **No usable citywide geometry.** The catalogue has no building-footprint or road-centreline layer. The two building candidates are an address register without area/floor fields and with only generic `geoData` (562,650 mixed address records), and a 1,757-record capital-construction subset with floors/area/polygon field names. 2941 is ~0.3% of the address-register count, not a building layer.
2. **Access cost.** The documented API is key-gated (HTTP 401 without `api_key`); no key exists in this repo, and the unauthenticated `/api/v2` JSON is an undocumented front-end API. Registering, rate-limiting and validating geometry would add engineering for low marginal value against the already-integrated OSM.
3. **Licence is compatible but obliges attribution.** CC BY 4.0 requires source, licence link and change indication. Add the attribution line in §1 if any use is later approved; never imply government endorsement.

**Conditional GO for post-v1 (v2), bounded.** If a developer API key is obtained and a small sample proves geometry quality: ingest only point/line/polygon enrichment from 530, 1465, 2069, 624, 916, 897, 752, 62059, 62662, 981, 64026 and 1344 (in that priority order), record `datasetId`, `versionNum`, `releaseNum`, `release.openDate` and `hasGeo` with each batch, match/dedupe against OSM, store the attribution, and keep the source flag. Do not use 2941/60562 as building-footprint substitutes without a full spatial-coverage check.

## 5. Evidence and exact URLs checked (2026-12-22)

- Portal: https://data.mos.ru · catalogue: https://data.mos.ru/opendata · developers: https://data.mos.ru/developers · docs: https://data.mos.ru/developers/documentation · terms: https://data.mos.ru/terms
- Licence text payload: https://data.mos.ru/assets/locale/ru-RU.json · CC BY 4.0 deed: https://creativecommons.org/licenses/by/4.0/deed.ru · normative base: https://data.gov.ru/normative_base · user agreement: https://www.mos.ru/legal/rules/
- API host (401 without key): https://apidata.mos.ru/v1/datasets · API docs: https://data.mos.ru/developers/documentation · key cabinet: https://data.mos.ru/developers · third-party API summary: https://poapi.ru/goverment-of-moscow/api-portala-otkrytyh-dannyh · community wrapper: https://github.com/MaxOvcharov/DataMosAPI
- Live metadata examples: https://data.mos.ru/api/v2/odata/datasets/2941 , https://data.mos.ru/api/v2/odata/datasets/60562 , https://data.mos.ru/api/v2/odata/datasets/530 , https://data.mos.ru/api/v2/odata/datasets/1465 ; search: POST https://data.mos.ru/api/v2/odata/datasets/search (body `{}`, `?limit=100&offset=0`)
- Dataset pages: each dataset name in §3 links to its https://data.mos.ru/opendata/{id} page; passport at https://data.mos.ru/opendata/{id}/passport .
- All rows: `release.cntObjects`, `release.openDate`, `actualData.versionNum`, `actualData.releaseNum`, `generalInfo.periodUpdate`, `version.hasGeo` and `version.attributes` read from the detail JSON on 2026-12-22 (Europe/Moscow, UTC+3). Dataset search returned 1,248 datasets (`x-total-count`).

**Caveats:** counts are snapshot metadata, not a content audit; field lists are schema labels and were not row-sampled; the official API /rows, /features, query paging and any quota must be re-tested with a real key before ingestion. No data from data.mos.ru was ingested for v1.
