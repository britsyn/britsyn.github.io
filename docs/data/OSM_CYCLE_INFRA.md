# OSM bicycle infrastructure, parking and ferry audit — Moscow PBF

**Agent:** osm-cycle (task-37) · **Date:** 2026-12-22 (Europe/Moscow)
**Status:** complete, read-only PBF audit. No rendering, no tile changes, no ingest.
**Machine-readable result:** [data/enrichment/osm_cycle_infra.json](../../data/enrichment/osm_cycle_infra.json)
**Script:** [tools/geo/enrich/audit_cycle.py](../../tools/geo/enrich/audit_cycle.py)

**Source:** [data/raw/Moscow.osm.pbf](../../data/raw/Moscow.osm.pbf) — [BBBike Moscow city extract](https://download.bbbike.org/osm/bbbike/Moscow/Moscow.osm.pbf),
85,994,364 bytes, sha256 `518ee6f002a93324cbbc4e457eae3a77f2bd9b0904de2c647cfa0a81d1d293c9`,
header timestamp `2026-12-19T00:00:00Z`. © OpenStreetMap contributors, ODbL 1.0
([copyright](https://www.openstreetmap.org/copyright)). All numbers below were recomputed from that PBF;
nothing is copied from a portal count or from a previous report.

Reproduce from the repository root (≈97 s, needs the existing `.venv` with pyosmium + shapely):

```bash
.venv/bin/python tools/geo/enrich/audit_cycle.py
```

## 1. Headline numbers

| Item | Value |
|---|---:|
| Cycling network (dedicated + designated shared path + on-road lane/track) | **760.07 km / 4,341 ways** |
| — dedicated cycleway (`highway=cycleway`) | **450.61 km / 1,880 ways** (59.3 %) |
| — designated shared path (`bicycle=designated` on path/footway/pedestrian/bridleway) | **104.04 km / 539 ways** (13.7 %) |
| — on-road cycle lane (`cycleway=*lane/shared_lane/share_busway/…`) | **204.62 km / 1,916 ways** (26.9 %) |
| — on-road cycle track (`cycleway=*track`) | **0.79 km / 6 ways** (0.1 %) |
| Separately permitted shared paths (`bicycle=yes/permissive/official`, not in network) | 52.75 km / 340 ways |
| Other bicycle-permitted highways (not in network) | 115.90 km / 825 ways |
| On-road cycle km as share of driveable road km (20,695.57 km) | **0.99 %** |
| Network km as share of driveable road km | 3.67 % |
| Bicycle parking features | **3,283** (3,267 nodes, 15 ways, 1 relation) |
| Bicycle parking known capacity | **14,054 places** across 1,922 features (1,361 features have no `capacity` tag) |
| Bicycle rental features | **90** (75 nodes, 14 ways, 1 relation) |
| Ferry — `route=ferry` relations / way segments | **13 / 29 ways, 67.9 km** |
| Ferry terminals (`amenity=ferry_terminal`) | **72** (63 nodes, 7 ways, 2 relations) |
| Connected components of the network (shared OSM nodes) | **799**; largest 19.5 km = 2.57 % of km |
| Rayons (admin_level=8) with polygon data | 120; **9 boundary-truncated**; 10 okrugs |
| Network km inside assembled rayon polygons | 653.85 km (86.0 %); 106.22 km (14.0 %) unassigned |

The PBF is a rectangular extract: the admin_level=4 Moscow boundary is itself broken in the extract
(189 of 485 member ways absent), and 10 of Moscow's 12 okrugs / 120 of its 125 rayons are present.
All district numbers are therefore **inside the assembled polygons only**; see §6.

## 2. Method and classification rules

All length is great-circle distance (haversine, R = 6,371,008.8 m) over OSM node geometry.
A way is counted **once**, in the highest class it qualifies for; `cycleway:left` + `cycleway:right`
do not double count (km are way length, not summed lane length).

| Class | Rule (in priority order) |
|---|---|
| `dedicated_cycleway` | `highway=cycleway` and `bicycle` not `no`/`dismount` |
| `onroad_cycle_track` | non-cycleway highway with `cycleway[|:left|:right|:both]=track|opposite_track` |
| `onroad_cycle_lane` | same keys = `lane|opposite_lane|shared_lane|opposite_shared_lane|share_busway|opposite_share_busway|shoulder`, or `cycleway:*:lane` present |
| `shared_path_designated` | `highway=path|footway|pedestrian|bridleway` + `bicycle=designated` |
| `shared_path_permitted` | same path classes + `bicycle=yes|permissive|official` (reported, not in network total) |
| `bicycle_access_other` | other highway + `bicycle=designated|yes|permissive|official` (reported, not in network total) |
| `cycleway_blocked` | `highway=cycleway` + `bicycle=no|dismount` (0 in this extract) |

Cycling network total = `dedicated_cycleway + shared_path_designated + onroad_cycle_lane + onroad_cycle_track`.
An ordinary footway without a `bicycle` tag is **not** counted; OSM tag completeness is not ground truth.
Tag semantics follow the OSM wiki: [Key:highway](https://wiki.openstreetmap.org/wiki/Key:highway),
[Key:cycleway](https://wiki.openstreetmap.org/wiki/Key:cycleway), [Key:bicycle](https://wiki.openstreetmap.org/wiki/Key:bicycle).

District assignment clips every network way (shapely) against admin_level=8 rayon polygons assembled
from boundary member ways in the same PBF. A sequential partition removes a district once assigned, so
shared borders cannot double count. 120 rayons → 10 okrugs (okrug geometry = union of its `subarea`
rayons). 106.22 km (14.0 %) of network length lies outside the assembled polygons and is reported as
**unassigned**, not dropped and not reassigned.

## 3. Cycling network by class

| Class | Ways | Length, km | Share of network |
|---|---:|---:|---:|
| dedicated_cycleway | 1,880 | 450.61 | 59.29 % |
| shared_path_designated | 539 | 104.04 | 13.69 % |
| onroad_cycle_lane | 1,916 | 204.62 | 26.92 % |
| onroad_cycle_track | 6 | 0.79 | 0.10 % |
| **network total** | **4,341** | **760.07** | **100 %** |
| shared_path_permitted (excluded) | 340 | 52.75 | — |
| bicycle_access_other (excluded) | 825 | 115.90 | — |

Totals are computed from unrounded metres, so rounded km columns can differ by 0.01.

Attributes of the 4,341 network ways: 58 bridge ways, 6 tunnel ways, 1,881 named ways.
`surface`: asphalt 3,507; missing 499; paving_stones 131; paved 49; compacted 32; tartan 29; unpaved 26;
ground 25; fine_gravel 22; dirt/gravel 12; concrete 6; wood 3. `lit`: yes 2,500; missing 1,716; no 125.
`segregated`: missing 3,518; yes 552; no 271.

### On-road lane tags actually present (way counts, main cycleway keys)

`lane` 1,783 · `no` 1,782 · `separate` 219 · `crossing` 183 · `shared_lane` 121 · `share_busway` 77 ·
`yes` 28 · `shoulder` 25 · `track` 6 · `opposite_lane` 4 · `shared` 3.
Key counts: `cycleway:right` 1,315 · `cycleway` 1,248 · `cycleway:both` 1,022 · `cycleway:left` 646.

`bicycle` values on highway ways: missing 440,063 · `no` 2,591 · `designated` 1,218 · `yes` 1,015 ·
`use_sidepath` 406 · `dismount` 129 · `permissive` 70 · `destination` 14 · `private` 12 · `official` 6.

**Access gap in the same extract:** 2,720 highway ways (600.53 km) carry `bicycle=no|dismount`;
1,025 of them are path-class ways (101.07 km). These are counted separately and excluded from the network.

## 4. Path network (all highway=* paths, whether or not cycleable)

| highway | Ways | Length, km |
|---|---:|---:|
| footway | 212,653 | 14,610.6 |
| path | 18,558 | 2,844.3 |
| track | 1,219 | 343.5 |
| cycleway | 1,880 | 450.6 |
| steps | 17,691 | 213.0 |
| pedestrian | 479 | 88.1 |
| bridleway | 31 | 15.2 |
| **total** | **252,811** | **18,565.3** |

Driveable highway classes total 20,695.57 km. The cycling network (760.07 km) is 3.67 % of that;
the on-road portion (205.41 km) is 0.99 %.

## 5. Connectivity and gaps

Union-find over shared OSM node ids of the 4,341 network ways (33,118 nodes). Interior nodes join;
geometric crossings without a shared node do **not** connect, and legal access is not validated.

| Metric | Value |
|---|---:|
| Connected components | 799 |
| Largest component | 19.55 km (2.57 % of network) |
| Next largest components | 18.79, 18.72, 17.30, 13.79 km |
| Components under 1 km | 601 |
| Dangling endpoints (node used by exactly one way) | 1,872 |
| Ways with at least one dangling endpoint | 1,542 / 351.11 km |
| Ways with two dangling ends | 330 / 109.61 km |

The network is highly fragmented: no component exceeds 2.57 % of total km and 601 of 799 components
are under 1 km. Dangling endpoints alone are not a defect (short access spurs exist), but the
component structure is a clear gap.

**District-level gaps (inside assembled rayons only; 111 of 120 have complete boundary polygons):**

- 17 of 120 rayons have no `dedicated_cycleway` km; 12 of the 111 complete-boundary rayons:
  Бабушкинский, Ломоносовский, Нагорный, Обручевский, Савёловский, район Аэропорт, район Беговой,
  район Зюзино, район Котловка, район Сокол, район Ховрино, район Хорошёво-Мнёвники.
- 12 of 120 rayons have no network km at all; 8 of the complete-boundary rayons:
  Бабушкинский, Ломоносовский, Обручевский, Савёловский, район Аэропорт, район Зюзино,
  район Ховрино, район Хорошёво-Мнёвники.
- 8 rayons have no mapped bicycle parking; only 1 complete-boundary rayon (Ново-Переделкино).
- 83 of 120 rayons have no mapped bicycle rental feature.
- On-road lanes are only 0.99 % of the 20,695.57 km driveable network.

## 6. Districts

### Okrugs (okrug geometry = union of subarea rayons; clipped network length)

| Okrug | Area km² | Dedicated | Shared des. | Lane | Track | Total km | Parking | Rental |
|---|---:|---:|---:|---:|---:|---:|---:|---:|
| Западный АО | 148.2 | 92.7 | 16.0 | 15.6 | 0.0 | 124.3 | 208 | 14 |
| Восточный АО | 136.3 | 51.9 | 10.9 | 41.5 | 0.0 | 104.3 | 411 | 18 |
| Южный АО | 130.3 | 52.6 | 21.5 | 23.6 | 0.0 | 97.8 | 262 | 13 |
| Центральный АО | 65.6 | 37.4 | 3.2 | 35.0 | 0.1 | 75.7 | 889 | 7 |
| Юго-Восточный АО | 110.5 | 45.8 | 3.8 | 24.9 | 0.0 | 74.5 | 246 | 6 |
| Северо-Восточный АО | 91.2 | 22.5 | 4.9 | 23.7 | 0.0 | 51.2 | 262 | 11 |
| Северо-Западный АО | 92.4 | 21.3 | 12.7 | 11.4 | 0.0 | 45.5 | 249 | 4 |
| Северный АО | 87.6 | 24.3 | 7.3 | 12.2 | 0.7 | 44.6 | 227 | 2 |
| Юго-Западный АО | 76.6 | 13.5 | 6.8 | 14.8 | 0.0 | 35.1 | 157 | 2 |
| Новомосковский АО | 4.1 | 0.5 | 0.1 | 0.4 | 0.0 | 1.0 | 0 | 0 |

Central AO concentrates 889 of 2,911 mapped parking features (30.5 %) on 65.6 km² (6.9 % of mapped area).
The Новомосковский row is a sliver: only 4 of its rayons are in the extract and they are truncated —
it is not comparable and must not be read as a district with “no cycling”.

### Top 12 rayons by network km (all 120 rows in the JSON)

| Rayon | Okrug | Dedicated | Shared des. | Lane | Total km | Parking | Rental |
|---|---|---:|---:|---:|---:|---:|---:|
| район Раменки | Западный | 24.9 | 3.0 | 11.2 | 39.1 | 73 | 4 |
| район Крылатское | Западный | 16.8 | 8.7 | 2.0 | 27.4 | 7 | 1 |
| район Марьино | Юго-Восточный | 13.9 | 1.7 | 10.6 | 26.2 | 19 | 4 |
| Можайский район | Западный | 24.0 | 0.1 | 0.1 | 24.3 | 35 | 1 |
| район Измайлово | Восточный | 13.9 | 2.1 | 3.5 | 19.5 | 59 | 5 |
| Тверской район | Центральный | 4.5 | 1.1 | 11.9 | 17.6 | 147 | 0 |
| район Вешняки | Восточный | 15.3 | 0.0 | 1.3 | 16.7 | 31 | 4 |
| район Нагатинский Затон | Южный | 11.8 | 3.8 | 1.0 | 16.6 | 27 | 3 |
| район Отрадное | Северо-Восточный | 5.2 | 1.9 | 8.8 | 15.9 | 11 | 1 |
| район Хамовники | Центральный | 11.1 | 0.1 | 3.0 | 14.1 | 127 | 2 |
| район Братеево | Южный | 10.0 | 2.1 | 1.4 | 13.5 | 3 | 1 |
| район Сокольники | Восточный | 1.4 | 5.1 | 6.8 | 13.3 | 35 | 5 |

### Boundary coverage caveat (must be carried with any district claim)

Boundary relations were assembled from member ways present in the PBF. 121 member ways of the 120
rayon relations (9 rayons) and 183 of the 10 okrug relations are absent from the extract; the
admin_level=4 Москва relation is missing 189 of 485 ways. The 9 partial-boundary rayons
(`boundary_partial: true`, `boundary_missing_member_ways` in the JSON) are:
Молжаниновский (2 missing), Филимонковский (17), район Внуково (27), район Восточный (19),
район Коммунарка (13), район Косино-Ухтомский (2), район Кунцево (32), район Северное Бутово (5),
район Северный (4).

Because of that, 106.22 km of network (13.97 %), 372 parking features and 13 rental features fall
**outside** the assembled rayon polygons (coverage table in `districts.coverage`). They are kept in
the global totals and reported as unassigned. District rows for partial-boundary rayons understate
their true values; the 111 complete-boundary rayons are the reliable district comparison.
The JSON carries per-rayon `area_km2`, all four class km, `network_total_km`, parking/rental counts.

**Cross-check with task-25:** the independent district-boundary artifact
([docs/data/DISTRICT_BOUNDARIES.md](DISTRICT_BOUNDARIES.md), [data/enrichment/districts.json](../../data/enrichment/districts.json))
identifies the same 9 incomplete districts: 5 fragment polygons (`kosino-ukhtomsky`, `kuntsevo`,
`molzhaninovsky`, `severny`, `vostochny`) and 4 unresolved (`kommunarka`, `filimonkovsky`,
`vnukovo`, `severnoye-butovo`); its 951.96 km² lookup area vs this audit's 944.4 km² reflects
different polygon assembly (this audit keeps clipped fragments for all 9). This audit is independent
of that artifact and does not read its geometry.

## 7. Bicycle parking (`amenity=bicycle_parking`)

- **3,283 features**: 3,267 nodes, 15 ways, 1 relation. Tag: [amenity=bicycle_parking](https://wiki.openstreetmap.org/wiki/Tag:amenity%3Dbicycle_parking).
- **Known capacity 14,054 places** across 1,922 features (58.5 %); 1,361 features have no capacity
  tag; median capacity 6, max 100. Capacity is the numeric `capacity` tag, not a survey.
- Type: `stands` 1,311 · `wall_loops` 487 · `rack` 97 · `shed` 13 · `ground_slots` 6 · `building` 5 ·
  `bollard` 5 · `crossbar` 5 · tag missing 1,340 (some non-standard values: `спираль` 1, …).
- `covered`: no 1,790 · missing 1,361 · yes 132. `access`: missing 2,869 · yes 320 · private 61 ·
  permissive 17 · customers 14 · no 1 · permit 1.
- Only 46 of 3,283 carry an operator tag (32 distinct); top: Пятёрочка 8, ГБОУ Школа 1517 3,
  KFC 3, Moscow State University 2, Технопарк Отрадное 2, Whoosh 2.
- 2,911 in assembled rayons (88.7 %), 372 unassigned (boundary coverage).
- ЦАО: 889 features (30.5 % of assigned), 65.6 km²; Марино etc. by district in JSON.

## 8. Bicycle rental (`amenity=bicycle_rental`)

- **90 features**: 75 nodes, 14 ways, 1 relation. Tag: [amenity=bicycle_rental](https://wiki.openstreetmap.org/wiki/Tag:amenity%3Dbicycle_rental).
- `operator` only on 11 of 90: Velobike 4, Яндекс Байк 2, Парк Горького 1, ProkatVeloSport 1,
  Крути Колёса 1, ООО "Спортгранд" 1, КутиКатай 1. 85 of 90 have no `network` tag.
- Names: Крути Педали 2, Прокачу 2, Good Bike 2, КутиКатай 2, Яспорт 2, then singles.
- Known `capacity`: 453 places across 11 features (only 11 tagged).
- District counts: 77 in assembled rayons, 13 unassigned. 83 of 120 rayons have none.
  Top rayons: Останкинский 7, Сокольники 5, Измайлово 5, Даниловский 5, Раменки 4, Вешняки 4, Марьино 4.
  Округ: Восточный 18, Западный 14, Южный 13, Северо-Восточный 11, Центральный 7.

**Gap:** OSM contains only 90 rental features (and just 4 tagged Velobike / 2 Яндекс Байк), i.e. this is
not a usable inventory of Moscow's public bike-share network. Do not present it as the city's full
station list. The Moscow Open Data bicycle layers are separately evaluated (not ingested) in
[docs/data/MOSCOW_OPEN_DATA.md](MOSCOW_OPEN_DATA.md): [897 bike paths](https://data.mos.ru/opendata/897),
[916 bike parking](https://data.mos.ru/opendata/916), [64061 covered bike parking](https://data.mos.ru/opendata/64061).

## 9. Ferry and bicycle routes

- `route=ferry` relations: **13**; `route=ferry` ways: **29** (67.9 km — ferry transit lines, not
  cycling infrastructure). `amenity=ferry_terminal`: **72** (63 nodes, 7 ways, 2 relations).
  Tag: [route=ferry](https://wiki.openstreetmap.org/wiki/Tag:route%3Dferry),
  [amenity=ferry_terminal](https://wiki.openstreetmap.org/wiki/Tag:amenity%3Dferry_terminal).
- Access: only **2 of 13** ferry relations carry `bicycle=yes`; 11 have no `bicycle` tag.
  Presence of a ferry does not imply bicycles are allowed. Treat ferry bike carriage as **unknown**.
- `route=bicycle` relations: **8** only (5 lcn, 1 ncn, 2 no network; top names: Зелёное кольцо ×2,
  Велотрасса Крылатское, Вело1, Ароматы мира, Ракета, Обзорный, Яуза) — too thin to be a route inventory.
- Other bicycle POIs: `amenity=bicycle_repair_station` 12 nodes, `shop=bicycle` 197 (194 nodes,
  3 ways), `shop=bicycle_repair` 0.

## 10. Cross-check against the existing tile pipeline

`data/processed/stats.json` reports road class 10: 2,442 tile records, 1,876 ways; the v1 bike-infra
report (agent 056) counted 2,442 class-10 records = 450,413 m over 483 tiles. This audit independently
finds **1,880 `highway=cycleway` ways = 450.61 km**, consistent (the small difference is tile
clipping/rounding). That is the only part of the network the current tile schema carries: the 204.62 km
of on-road lanes, 0.79 km of on-road tracks and 104.04 km of designated shared paths are **not**
represented (road record `{p,c,w,n?,b?}` has no cycleway/bicycle field and the pipeline never reads
`cycleway=*`), so the current tiles cover ~59.3 % of the cycling network. Rental stations (90 features)
and bicycle parking (3,283) have no loader or rendering in the current build — see the v1 report
[056-bicycle-infrastructure-and-rental-stations.md](../agent-reports/056-bicycle-infrastructure-and-rental-stations.md).

## 11. Limitations

1. OSM completeness is uneven; missing tags are not proof that infrastructure is absent.
2. A way is counted once even when `cycleway:left` + `cycleway:right` describe two separate lanes;
   lengths are way length, not summed lane length. Widths were not summed.
3. District assignment covers only the assembled rayon polygons (653.85 of 760.07 km); the 9
   truncated rayons and 10 okrugs in a rectangular extract are not a complete Moscow boundary.
4. Connectivity is topological via shared node ids only; it does not validate legal access, junction
   design or curb cuts, and crossings without a shared node appear disconnected.
5. Capacity sums use numeric `capacity` tags only (1,361 parking and 79 rental features untagged).
6. Ferry bicycle access is mostly untagged; reported as unknown, not allowed.
7. `shared_path_permitted` and `bicycle_access_other` are reported globally only (not clipped by
   district); district tables use the narrower network definition.
8. No web fetch or external count was used to adjust anything; this is one read-only pass over the
   PBF above. Counts will change when the extract is refreshed.

## 12. Source links

- [OpenStreetMap copyright / ODbL](https://www.openstreetmap.org/copyright)
- [BBBike Moscow extract](https://download.bbbike.org/osm/bbbike/Moscow/Moscow.osm.pbf)
- OSM wiki: [Key:highway](https://wiki.openstreetmap.org/wiki/Key:highway) · [Key:cycleway](https://wiki.openstreetmap.org/wiki/Key:cycleway) ·
  [Key:bicycle](https://wiki.openstreetmap.org/wiki/Key:bicycle) · [Tag:amenity=bicycle_parking](https://wiki.openstreetmap.org/wiki/Tag:amenity%3Dbicycle_parking) ·
  [Tag:amenity=bicycle_rental](https://wiki.openstreetmap.org/wiki/Tag:amenity%3Dbicycle_rental) ·
  [Tag:route=ferry](https://wiki.openstreetmap.org/wiki/Tag:route%3Dferry) ·
  [Key:admin_level](https://wiki.openstreetmap.org/wiki/Key:admin_level)
- Moscow Open Data evaluation: [docs/data/MOSCOW_OPEN_DATA.md](MOSCOW_OPEN_DATA.md)
  ([897 bicycle paths](https://data.mos.ru/opendata/897), [916 bicycle parking](https://data.mos.ru/opendata/916),
  [64061 covered bicycle parking](https://data.mos.ru/opendata/64061)) — evaluated, not ingested here.
- Existing v1 bike-infra audit: [docs/agent-reports/056-bicycle-infrastructure-and-rental-stations.md](../agent-reports/056-bicycle-infrastructure-and-rental-stations.md)
