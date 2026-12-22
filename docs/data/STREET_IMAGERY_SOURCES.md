# Street and Historical Imagery Sources — D14 evaluation

**Status:** complete — reference-only source evaluation (Phase 0A, data work) · **Task:** task-14 / D14 · **Date:** 2026-12-22
**Machine-readable register:** [data/reference/imagery_refs.json](../../data/reference/imagery_refs.json) (24 records, 3 source evaluations, 21 coverage probes, 8 coverage tiles)

> **No image content was copied.** No image bytes were downloaded, stored or viewed; all records are API metadata plus source links. Nothing here is loaded by the renderer or any shipped asset; graphics remain frozen under Phase 0A. All 24 records carry `inspection: "metadata_only_uninspected"` and `image_copied: false`.

## 0. Bottom line

| Source | Public access | Image licence | Coverage evidence (this snapshot) | Verdict |
|---|---|---|---|---|
| **PastVu** | Public site + anonymous documented API | **No blanket licence.** Per-image rights; Rules 1.15–1.16: personal non-commercial use; commercial reuse needs the specific rights holder's permission | **Very strong.** All 11 Moscow probes hit the 30-result API cap (≥30 photos within 400–450 m); observed years 1856–2000 | **GO — reference-only, primary historical reference** |
| **KartaView** | Public site + keyless public API | **CC BY-SA 4.0**; credit "© Grab and KartaView Contributors" (Terms §4) | **Sparse.** 54 photos total across 10 probes (1–13 per 250–300 m), 2016–2022; 8 coverage tiles sampled | **GO — reference-only, spot checks / central Moscow** |
| **Mapillary** | Public map; API requires a registered OAuth token | **CC BY-SA 4.0** for User Content unless otherwise indicated; developer terms + Mapillary attribution | **Unverified.** Graph API returns OAuth error 190 without a token; third-party Global Streetscapes lists Moscow `img_count` 198,350 (sampled) | **HOLD — token required; do not scrape** |
| Yandex Panoramas, Google Street View | — | — | — | **Excluded** by MASTER_GOAL_V2 §6.4; not accessed |

**Records collected:** 24 — 14 PastVu + 10 KartaView. No Mapillary record was collected (no token).
**Samples:** 10 KartaView nearby-photo probes (54 photos returned, all `hasMoreData=false`), 11 PastVu nearby-photo probes (each returned the maximum 30), 8 KartaView coverage tiles.

Decision for Phase 0A: **PastVu links are the primary historical reference index; KartaView links are secondary spot checks.** Neither is an ingestion source. Nothing may be copied into textures, models or shipped assets without a separate rights decision (D19) and the permission required per image.

---

## 1. Method, ethics and evidence

- **Window:** 2026-12-22 (API responses carry HTTP Date 13:59–14:20 UTC). Reproducible `curl` calls are in [§9](#9-reproduction).
- **Only documented public interfaces were used.** No scraping, no auth bypass, no uploads, no paid access, no bulk download, no profile pages. Yandex Panorama and Google Street View harvesting was not attempted (explicitly excluded by MASTER_GOAL_V2 §6.4).
- **No image bytes were requested:** only JSON metadata endpoints. No vision review was done — every record is metadata-only and marked uninspected. `architectural_use` notes are derived from record title, year, coordinates and source topic, not from looking at the image.
- **KartaView:** 10 nearby-photo queries + 8 coverage-tile JSON fetches (~26 API HTTP requests including an initial probe and 6 failed `.topojson` attempts; `.json` worked). Anonymous rate limit is stated as 100 requests/hour — we stayed far below it.
- **PastVu:** 11 nearby-photo queries + 14 `photo.giveForPage` detail fetches (~40 API HTTP requests including retries and an empty-order probe). Sequential, 0.4–0.8 s apart; no numeric rate limit was documented on the API page.
- **Mapillary:** 1 unauthenticated Graph API probe and a handful of ordinary page loads. No data harvested.
- **Counts are not citywide totals.** KartaView counts are complete for the stated radius when `hasMoreData=false`. PastVu 30 is the API's maximum `limit` — "30" means *at least* 30, not a total. Coverage tiles are samples of 8 tiles, not a city statistic.
- **Creator data:** only public display name / public numeric user id already returned by the API; no profile lookup. This is attribution metadata, not a user profile.

---

## 2. PastVu — GO (reference-only, historical)

**Site:** https://pastvu.com/ · **API docs:** https://docs.pastvu.com/dev/api · **Rules:** https://docs.pastvu.com/en/rules (revision 17 Nov 2025)

### 2.1 Access and API (verified working)

- Documented API: `GET https://api.pastvu.com/api2` with `method=` and URL-encoded JSON `params`. The old `pastvu.com/api2` is deprecated in favour of `api.pastvu.com/api2` (docs).
- **No API key, no login, no registration** was needed for the read methods used: `photo.giveNearestPhotos` and `photo.giveForPage`. Other documented read methods: `photo.getByBounds`, `comment.giveForObj`.
- `photo.giveNearestPhotos` params: `geo=[lat, lon]` (per the parameter table; the docs *example* is inconsistent — the table explicitly says latitude, longitude), `distance` 1…1,000,000 m, `limit` 1…30 (default 30), `skip` 0…999, `year`/`year2` filters. `photo.getByBounds` GeoJSON uses `[lon, lat]` and `localWork`.
- **Pitfall:** a request with Python's default User-Agent returned **HTTP 403**; sending a descriptive User-Agent made the same queries succeed. Send a normal UA; be polite and sequential. No numeric rate limit was stated in the API docs.
- **Pitfall:** API errors can arrive with HTTP 200 and a top-level `code`; check the body. One transient connection reset (Moscow City probe) succeeded on retry.
- Example (works without auth):

  `curl --get 'https://api.pastvu.com/api2' --data-urlencode 'method=photo.giveNearestPhotos' --data-urlencode 'params={"geo":[55.7539,37.6208],"limit":30,"distance":400}' -H 'User-Agent: <descriptive UA>'`

### 2.2 Licence and terms (read in full)

- **Photos are not under a blanket open licence.** Rules §1.15–1.16: users allow free personal, non-commercial use of posted materials; "Any use of materials published by the user for commercial purposes is only possible with appropriate permission from the copyright holder of the specific image."
- The CC-BY 4.0 notice on `docs.pastvu.com` covers the **documentation site**, not the photos.
- **Attribution:** creator display name shown on the photo page + link `https://pastvu.com/p/<cid>`. The record's `source` field gives the original source where the uploader supplied it (free text, sometimes a URL or scan provenance) — preserved as `source_credit`.
- **Download:** the first `giveForPage` response included `can.download = "login"` (downloads gated behind a logged-in account); later detail responses omitted the `can` object. No download was attempted. Site is a non-commercial private project.
- **Verdict:** reference-only, link-out and metadata only. Any reuse beyond personal viewing needs the specific rights holder's permission. Do not copy into textures or redistribute.

### 2.3 Measured coverage (11 probes, 2026-12-22)

All probes returned the API's maximum 30 records → **≥30 photos within the stated radius at every probe** (not a total). Years are the API's `year` field (first year of the date range).

| Probe | lat, lon | radius m | ↑ photos | year span |
|---|---|---:|---:|---|
| red square | 55.7539, 37.6208 | 400 | 30 (cap) | 1856–1997 |
| tverskaya | 55.7642, 37.6065 | 400 | 30 (cap) | 1907–2000 |
| kotelnicheskaya | 55.748, 37.647 | 400 | 30 (cap) | 1881–1999 |
| khamovniki | 55.727, 37.585 | 450 | 30 (cap) | 1935–1998 |
| cheryomushki | 55.664, 37.552 | 450 | 30 (cap) | 1963–1998 |
| yasenevo | 55.606, 37.533 | 450 | 30 (cap) | 1979–2000 |
| moscow city | 55.7495, 37.539 | 450 | 30 (cap) | 1962–2000 |
| msu | 55.701, 37.53 | 450 | 30 (cap) | 1949–2000 |
| vdnkh | 55.826, 37.637 | 450 | 30 (cap) | 1954–1994 |
| gorky park | 55.729, 37.601 | 450 | 30 (cap) | 1922–1995 |
| kutuzovsky | 55.74, 37.56 | 450 | 30 (cap) | 1915–1998 |

The probe topics cover pre-revolutionary centre and Stalinist landmarks (Red Square, Tverskaya, Kotelnicheskaya, MSU), Khrushchyovka-era districts (Cheryomushki, Khamovniki), late-Soviet panel districts (Yasenevo), VDNKh, Gorky Park, Kutuzovsky and the Moscow-City site (1962–2000, mostly pre-construction). This is the strongest and deepest historical coverage of the three sources.

### 2.4 Record-level examples (14 selected; full metadata in the JSON)

| cid (link) | year | topic | title (ru) | creator | lat, lon |
|---|---|---|---|---|---|
| [645384](https://pastvu.com/p/645384) | 1933 | historic_centre | Панорама улицы Горького. Дома 39, 41, 43, церковь Дмитрия Солунского | Юрий Людников | 55.76416, 37.60649 |
| [1525430](https://pastvu.com/p/1525430) | 1953 | seven_sisters_stalinist | У высотки на Котельнической набережной | Barsukov | 55.74824, 37.64625 |
| [1104789](https://pastvu.com/p/1104789) | 1960 | stalinist_landmark | Главное здание МГУ | oitru | 55.70136, 37.53041 |
| [65304](https://pastvu.com/p/65304) | 1963 | khrushchyovka_district | Новые Черемушки, 30-й квартал | ag84 | 55.66371, 37.55405 |
| [479007](https://pastvu.com/p/479007) | 1963 | vdnkh_landmark | Центральный павильон | mr.Burns | 55.82610, 37.63686 |
| [4577](https://pastvu.com/p/4577) | 1966 | khrushchyovka_street | 1-я Фрунзенская улица | aznazn | 55.72727, 37.58532 |
| [855420](https://pastvu.com/p/855420) | 1970–1979 | gum_landmark | ГУМ | Alx52 | 55.75389, 37.62088 |
| [2177939](https://pastvu.com/p/2177939) | 1972–1974 | khrushchyovka_street | Улица Наметкина | QBkitsune | 55.66388, 37.55030 |
| [854374](https://pastvu.com/p/854374) | 1976–1978 | kremlin_landmark | Кремль, Спасская башня | BAN51 | 55.75397, 37.62083 |
| [1751537](https://pastvu.com/p/1751537) | 1983–1984 | brezhnevka_facade | Тарусская улица, дом № 14, корпус 1 | mave13 | 55.60558, 37.53320 |
| [1752860](https://pastvu.com/p/1752860) | 1983–1984 | brezhnevka_street | Тарусская улица у Новоясеневского проспекта | mave13 | 55.60590, 37.53302 |
| [1997181](https://pastvu.com/p/1997181) | 1983 | brezhnevka_facade_detail | Новый жилой дом в Ясеневе. Фрагмент фасада | Robokop | 55.60569, 37.53081 |
| [1268706](https://pastvu.com/p/1268706) | 1997–1998 | moscow_city_modern | Котлован Делового центра на Пресне | ТrаvеIеrCar | 55.74949, 37.53935 |
| [1008769](https://pastvu.com/p/1008769) | 2000 | moscow_city_modern | Строительство ядра ММДЦ "Москва-Сити" | ashley4 | 55.74907, 37.53937 |

- Full record includes: `cid`, `url`, `api_record_url`, `title_ru`, `year`/`year2`/`year_label`, `location`, `view_direction`, `creator {display_name, login}`, `source_credit`, `regions_en`, `first_published`, `licence`, `licence_url`, `attribution_text`, `topic`, `architectural_use`.
- Topics map to the D15 architectural-feature work: historic-centre facades, Stalinist and Seven Sisters massing, Khrushchyovka/panel residential streets, VDNKh pavilions, Gorky Park, Moscow-City.

---

## 3. KartaView — GO (reference-only, sparse)

**Site:** https://kartaview.org/ · **Docs:** https://kartaview.org/doc · **Terms:** https://kartaview.org/terms (effective 2019-12-13, last modified 2025-06-17)

### 3.1 Access and API (verified working)

- **Keyless public read API works.** Base: `https://api.kartaview.org/2.0`. Used:
  - nearby photos: `GET /photo/?lat=&lng=&radius=&zoomLevel=16&join=sequence&itemsPerPage=50&orderBy=id&orderDirection=desc`
  - photo detail: `GET /photo/{photoId}`
  - coverage tile JSON: `GET /sequence/tiles/{x}/{y}/{z}.json`
  - also documented: `/sequence/{sequenceId}`, `/sequence/?sequenceId=`, tiles `.png` / `.topojson` / `.canvas`.
- **Authentication:** public endpoints need none (verified). OAuth (Google / OSM) via `Access-Token` header is only for uploads, user profiles, own content and higher limits.
- **Rate limit:** FAQ states most endpoints are publicly accessible; **100 requests/hour anonymous** vs 1,000/hour with an access token. No rate-limit headers were observed. We used ~26 API requests.
- **Notes:** docs use `api.kartaview.org` (legacy `api.openstreetcam.org` not needed). Coverage `.topojson` returned HTTP 400; `.json` worked and was used. `fieldOfView` on nearby records is often `0` / not populated — do not treat it as a real FOV.

### 3.2 Licence and terms (read in full)

- **Terms §4:** street images offered on KartaView and 3D spatial data are licensed **CC BY-SA 4.0**; code is MIT. Required credit: **"© Grab and KartaView Contributors"**; link to the licence.
- CC BY-SA permits reuse/adaptation including commercial use **with attribution and share-alike**. Reference-only reading does not trigger share-alike; if imagery were ever adapted into an asset, the adaptation would have to be CC BY-SA. Project policy is no imagery ingestion.
- Terms page (rendered): no explicit anti-scraping clause was found. We still used only the documented public API at low volume and did not bulk-download. Do not harvest.
- **Attribution:** "© Grab and KartaView Contributors" + link to https://kartaview.org/ (+ record link when citing a photo).

### 3.3 Measured coverage (10 probes + 8 coverage tiles)

Nearby-photo API probes, radius 250–300 m, up to 50 per page, newest id first. All returned `hasMoreData=false` → these are complete counts for the stated circle.

| Probe | lat, lon | radius m | photos | hasMore | capture window |
|---|---|---:|---:|---|---|
| red square | 55.7539, 37.6208 | 250 | 5 | false | 2020-07-01 → 2021-01-15 |
| tverskaya | 55.7642, 37.6065 | 300 | 10 | false | 2020-06-21 → 2022-03-14 |
| kotelnicheskaya | 55.748, 37.647 | 300 | 13 | false | 2016-09-28 → 2022-03-14 |
| khamovniki | 55.727, 37.585 | 300 | 5 | false | 2018-02-18 → 2020-07-09 |
| cheryomushki | 55.664, 37.552 | 300 | 3 | false | 2016-09-27 → 2020-09-12 |
| yasenevo | 55.606, 37.533 | 300 | 3 | false | 2018-04-08 → 2020-06-13 |
| moscow city | 55.7495, 37.539 | 300 | 1 | false | 2020-06-27 → 2020-06-27 |
| msu | 55.701, 37.53 | 300 | 2 | false | 2016-09-27 → 2016-09-27 |
| vdnkh | 55.826, 37.637 | 300 | 10 | false | 2019-11-19 → 2020-08-02 |
| gorky park | 55.729, 37.601 | 300 | 2 | false | 2019-05-02 → 2020-06-27 |

**Total: 54 photos across 10 probes (range 1–13).** Captures are 2016–2022 and mostly 2020–2022; **no photo newer than 2022-03-14 was returned**. Outer residential districts are especially thin: Cheryomushki 3, Yasenevo 3, MSU 2, Gorky Park 2, Moscow City 1.

Coverage tiles (slippy tile XYZ, `/sequence/tiles/{x}/{y}/{z}.json` → `lines` and `track` points; all sampled lines were `matched:"1"`):

| Probe tile | zoom | x / y | lines | track points | matched lines |
|---|---:|---|---:|---:|---:|
| center | z15 | 19808/10243 | 78 | 203 | 78 |
| center | z14 | 9904/5121 | 464 | 1274 | 464 |
| cheryomushki | z14 | 9901/5129 | 10 | 26 | 10 |
| yasenevo | z14 | 9900/5133 | 87 | 210 | 87 |
| vdnkh | z14 | 9904/5115 | 339 | 1062 | 339 |
| msu | z14 | 9900/5126 | 95 | 219 | 95 |
| gorky | z15 | 19806/10247 | 29 | 100 | 29 |
| tverskaya | z15 | 19807/10242 | 97 | 226 | 97 |

Coverage exists across the centre and the VDNKh corridor (centre z14: 464 lines / 1,274 points) but is thin in outer residential districts (Cheryomushki z14: 10 lines). These are single-tile samples, not a city total.

### 3.4 Record-level examples (10 selected, one per probe; full metadata in the JSON)

| photo id (API link) | captured | topic | heading | projection | lat, lon |
|---|---|---|---|---|---:|
| [9656795](https://api.kartaview.org/2.0/photo/9656795) | 2016-09-27 | msu_stalinist | 3.09° | PLANE | 55.70192, 37.52950 |
| [1063375158](https://api.kartaview.org/2.0/photo/1063375158) | 2019-05-02 | gorky_park | 249.3° | SPHERE | 55.72909, 37.60096 |
| [978908450](https://api.kartaview.org/2.0/photo/978908450) | 2020-06-13 | yasenevo_residential | 283.72° | SPHERE | 55.60600, 37.53196 |
| [979277642](https://api.kartaview.org/2.0/photo/979277642) | 2020-06-27 | moscow_city_modern | 230.77° | SPHERE | 55.74979, 37.53872 |
| [978306546](https://api.kartaview.org/2.0/photo/978306546) | 2020-07-09 | khamovniki_residential | 36.68° | PLANE | 55.72766, 37.58306 |
| [1311957661](https://api.kartaview.org/2.0/photo/1311957661) | 2020-07-11 | vdnkh_landmark | 199.88° | SPHERE | 55.82599, 37.63723 |
| [1312204677](https://api.kartaview.org/2.0/photo/1312204677) | 2020-09-12 | cheryomushki_residential | 30.56° | PLANE | 55.66511, 37.54933 |
| [1312303469](https://api.kartaview.org/2.0/photo/1312303469) | 2021-01-15 | red_square_kremlin | 318° | PLANE | 55.75422, 37.62131 |
| [1312416997](https://api.kartaview.org/2.0/photo/1312416997) | 2021-04-12 | tverskaya_centre | 257.58° | SPHERE | 55.76434, 37.60626 |
| [1450513913](https://api.kartaview.org/2.0/photo/1450513913) | 2022-03-14 | kotelnicheskaya_stalinist | 331.99° | PLANE | 55.74786, 37.64643 |

- Full record includes: `record_id`, `url` (API photo record), `viewer_map_url` (map viewer at the photo coordinate, documented `/map/@lat,lng,zoomz` format — not a photo permalink), `captured_at`, `location`, `heading_deg`, `projection`, `sequence {id, index, creator_user_id, count_active_photos, address_recorded}`, `visibility`, `quality_level`, `auto_img_processing_result` (sampled values: "BLURRED"), `licence`, `attribution_text`, `topic`, `architectural_use`.
- **Caution:** `sequence.address_recorded` is sequence-level capture metadata and can be stale/wrong for the individual photo (e.g. a Tverskaya photo carrying a Yauzskaya Street sequence address). Never geocode a building from it alone — use the photo coordinates.
- No public per-photo HTML page URL was identified; cite the documented API record URL and/or the map viewer link.

---

## 4. Mapillary — HOLD (token required; likely best coverage)

**Site:** https://www.mapillary.com/ · **API docs:** https://www.mapillary.com/developer/api-documentation · **Terms:** https://www.mapillary.com/terms (effective 2024-02-15)

### 4.1 Access — blocked by missing token

- The public map website loads (HTTP 200); the photo page loaded but exposed no record metadata without login; document body was only site chrome.
- **All Graph API and tile requests require a client or user access token** (Authorization: OAuth … or `access_token=`). A client token requires registering an app at https://www.mapillary.com/dashboard/developers.
- Unauthenticated probe 2026-12-22:

  `GET https://graph.mapillary.com/images?fields=id&bbox=37.6,55.7,37.7,55.8&limit=1`
  → HTTP 200 · `{"error":{"message":"Invalid OAuth 2.0 Access Token","type":"MLYApiException","code":190,...}}`

- **No Mapillary access token existed in this session.** No Mapillary record-level metadata was collected and no census was run.
- Documented API: `GET https://graph.mapillary.com/images?bbox=minx,miny,maxx,maxy&fields=id,captured_at,geometry,compass_angle,camera_type,is_pano,creator,…`; vector coverage tiles `https://tiles.mapillary.com/maps/vtp/mly1_public/2/{z}/{x}/{y}`. Limits: 60,000 requests/min entity APIs, 10,000/min bbox search APIs, 50,000/day tiles; bbox returns up to 5,000 images.
- Google's/Yandex's street view was not touched.

### 4.2 Licence and terms (read in full)

- Terms §3(b): "Your use of any User Content provided by other users is subject to the Creative Commons Share Alike (CC BY-SA) license, unless we indicate otherwise" (some datasets are explicitly CC BY-NC-SA).
- Developer terms §11: register each application for a `client_id`; use the current developer tools; display the **Mapillary logo** and link back to mapillary.com or the image page when using images/data; apps must supplement, not replicate, Mapillary.
- Terms prohibit "data mining, robots or similar data gathering or extraction methods not approved by Mapillary designed to scrape or extract data" and require access through the published interfaces. **Do not scrape the website.**
- Terms also add commercial-use conditions (§12: no re-identification/unblurring, etc.).

### 4.3 Coverage — indirect evidence only

- No Mapillary API census. Indirect public evidence: **Global Streetscapes** (NUS Urban Analytics Lab; HF dataset `NUS-UAL/global-streetscapes`, CC BY-SA 4.0) `cities688.csv` lists **Moscow `img_count` = 198,350** (`city_id` 1643318494; 55.7558, 37.6178). This is a sampled third-party dataset count, not a current Mapillary total and not a licence check of individual images.
- A search-index snippet of that dataset's viewer showed a Moscow Mapillary link `https://www.mapillary.com/app/?pKey=255923762987787&focus=photo` (55.762155, 37.624172, 2020-08-04). It is recorded only as an **unverified lead** in the JSON; the HF dataset viewer API failed (dataset builder cast error) and the Mapillary page would not expose metadata without login, so it is not part of the record catalogue.
- **Assessment:** likely the deepest modern street-level coverage of the three, but unverified by district. Treat the 198,350 number as indirect and dated.

### 4.4 Next step (proposed, not done)

Register a free Mapillary developer app → keep the token in an environment variable (`MAPILLARY_TOKEN`, never committed) → run a small bbox census over the same 10–11 probes with `fields=id,captured_at,geometry,compass_angle,creator,camera_type,is_pano` → derive district coverage and record links within documented limits, with Mapillary attribution. This needs lead approval because it depends on an account/token.

---

## 5. Cross-source assessment and permitted-use rules

| Question | Answer |
|---|---|
| Can we use these for visual reference (view a public photo page)? | Yes — public access, no login needed for PastVu/KartaView. Do not copy images into the repo. |
| Can we copy an image into a texture / redistribute it? | **No blanket permission from these evaluations.** KartaView and Mapillary are CC BY-SA 4.0 (attribution + share-alike). PastVu needs the specific rights holder's permission for any reuse beyond personal non-commercial viewing. Project policy: no imagery ingestion in Phase 0A. |
| Can we claim the images were reviewed / verified? | No — all 24 records are **uninspected metadata-only**. |
| May we automate collection? | Only via documented APIs, low volume, with a descriptive UA, honouring limits. No scraping; no Selenium crawling of galleries; no bulk harvest. |
| What is safe to integrate now? | Links, cids, coordinates, years, creator attribution, licence status. Nothing image-derived. |
| What about the renderer? | Untouched. No loaders, no assets, no code changes from D14. |

**Attribution strings (when a record is cited):**
- PastVu: `<creator display name> — PastVu, photo <cid>, https://pastvu.com/p/<cid>` (plus the original `source` if shown).
- KartaView: `© Grab and KartaView Contributors` — https://kartaview.org/ (CC BY-SA 4.0).
- Mapillary (if later used): Mapillary logo + link to mapillary.com or the image page; CC BY-SA 4.0.

**Recommended use in this phase:** D15/architecture review may open a handful of these public pages manually to compare typical facade features, materials, balcony/entrance patterns and massing. Any observations must be logged as human/visual *reference notes* (with link + date), **not** merged as measured building attributes. The record `architectural_use` text is a lead list, not a finding.

---

## 6. Limitations and open issues

1. **Mapillary token missing** — no census, no records, only indirect coverage count. Biggest open gap; solves the "best coverage" question if the lead approves an account.
2. **KartaView is sparse and dated** — 54 photos at 10 probes, 2016–2022, 1 photo at Moscow City, 3 at Cheryomushki/Yasenevo. It cannot support systematic series-level facade mapping by itself.
3. **PastVu's rights position** — no blanket licence; each image's rights holder must be identified for any reuse; the site is non-commercial. Rule 1.16 requires permission for commercial use.
4. **PastVu coverage stops at year 2000** and dates are crowdsourced (year ranges vary; the year filter tests only the first year).
5. **No image inspection** — titles/coordinates only; "architecture" tags are proposed leads. Need a vision-capable review before using any feature claim.
6. **Sample-based counts** — 30 = PastVu API cap; KartaView counts are per-probe circles; 8 coverage tiles are samples. No citywide number is claimed.
7. **KartaView sequence addresses can be misleading** for an individual photo; use photo coordinates.
8. **No stable public KartaView photo web page URL** was identified; API record URL + map viewer link are the citations.
9. Query answers change over time; all numbers are a 2026-12-22 snapshot. Reproduce with the commands below.
10. The unverified Mapillary pKey lead in the JSON must not be cited as confirmed.

---

## 7. Files and ownership

| File | Role |
|---|---|
| `docs/data/STREET_IMAGERY_SOURCES.md` | This evaluation (read-only reference guidance) |
| `data/reference/imagery_refs.json` | Machine-readable source register: 3 source evaluations, 24 metadata records, 21 coverage probes, 8 coverage tiles, method/limitations, reproduction calls |

Only these two files were written by D14. No other repo file, script, asset, loader or renderer file was changed. No raw API dumps are committed (the single persistent output is the curated JSON).

---

## 8. Reproduction

```bash
# KartaView — keyless, anonymous (keep to a few requests; 100/hour limit)
curl 'https://api.kartaview.org/2.0/photo/?lat=55.7539&lng=37.6208&radius=250&zoomLevel=16&join=sequence&itemsPerPage=50&orderBy=id&orderDirection=desc'
curl 'https://api.kartaview.org/2.0/sequence/tiles/19808/10243/15.json'      # z15 centre tile
curl 'https://api.kartaview.org/2.0/photo/1312303469'                        # photo detail

# PastVu — anonymous documented API; descriptive User-Agent required (403 otherwise)
curl --get 'https://api.pastvu.com/api2' \
  --data-urlencode 'method=photo.giveNearestPhotos' \
  --data-urlencode 'params={"geo":[55.7539,37.6208],"limit":30,"distance":400}' \
  -H 'User-Agent: <descriptive UA>'
curl --get 'https://api.pastvu.com/api2' \
  --data-urlencode 'method=photo.giveForPage' \
  --data-urlencode 'params={"cid":645384}' \
  -H 'User-Agent: <descriptive UA>'

# Mapillary — requires a registered token; without it -> OAuth error 190
curl 'https://graph.mapillary.com/images?fields=id,captured_at,geometry&bbox=37.60,55.74,37.65,55.77&limit=5&access_token=$MAPILLARY_TOKEN'
```

For the per-probe coordinates and query parameters see the `coverage_samples` arrays in the JSON (each entry has `probe_id`, `lat`, `lon`, `radius_m`).

---

*D14 — street/historical imagery sources evaluation — BIKE MOSCOW 2.0 Phase 0A — 2026-12-22. Reference metadata only; no images copied.*
