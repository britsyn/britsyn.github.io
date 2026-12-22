# SOURCE REGISTER V2 — licence, attribution and redistribution

**BIKE MOSCOW 2.0 · Phase 0A · D19**
**Owner:** d19-licences (task-19) · **Evidence snapshot:** 2026-12-22 (Europe/Moscow) · **Machine-readable twin:** [data/enrichment/source_register.json](../../data/enrichment/source_register.json)
**Scope:** read-only licence/attribution audit of the ten sources named in MASTER_GOAL_V2.md §6B and the additional-source checklist. No source was ingested by this task and no files outside the two D19 deliverables were written.

> This is an evidence-based compliance assessment, not legal advice. Terms change; re-check the primary URLs. Quotes are excerpts (whitespace normalised); the URL is the authority. All URLs were fetched 2026-12-22 unless a 403/404 is noted.

## 1. Answer in one screen

| # | Source | Status | Licence verdict | Version / date |
|---:|---|---|---|---|
| 1 | OpenStreetMap — BBBike Moscow extract | **integrated** | **ODbL 1.0** — cleared; attribution + share-alike | extract 2026-12-19; retrieved 2026-12-22 |
| 2 | NASA SRTM 1″ — N55E037 | **integrated** | **Public domain** — cleared; USGS credit requested + Tilezen attribution | HGT tile, 2016-04-27 gzip mtime; retrieved 2026-12-22 |
| 3 | Overture Maps — buildings | evaluated, not ingested | **ODbL 1.0** — conditional; NOT CDLA-Permissive-2.0 | release 2026-12-16.0; schema 2.1.0 |
| 4 | Moscow Open Data (data.mos.ru) | evaluated, sample + preview only | **CC BY 4.0** portal-wide — conditional; attribution | portal terms fetched 2026-12-22; no dataset version pinned |
| 5 | Wikidata | reference-only | **CC0 1.0** structured data; other namespaces CC BY-SA 3.0 | live pages 2026-12-22; rev 1523614187 |
| 6 | Wikimedia Commons | reference-only | **per-file free licence** — no blanket licence | live pages 2026-12-22 |
| 7 | Mapillary | reference-only | **CC BY-SA 4.0** user content default, per-image variations; Terms | Terms effective 2024-02-15 |
| 8 | KartaView | reference-only | **CC BY-SA 4.0**; credit © Grab and KartaView Contributors | Terms eff. 2019-12-13, mod. 2025-06-17 |
| 9 | PastVu | reference-only | **No open licence**; personal non-commercial only; commercial needs rightsholder permission | rules ed. 17.11.2025 |
| 10 | Copernicus DEM GLO-30 | evaluated, not ingested | **Free licence** (not public domain) — conditional; notices required | COP-DEM-GLO-30-F; licence PDF issue 2025-02-21 |

**Counts (computed from source_register.json):** 10 sources audited = **2 integrated** + **3 evaluated-not-ingested** + **5 reference-only**. **9/10** have a verified open licence or public-domain status; **1/10** (PastVu images) has no open reuse licence. **7** would require attribution if used; **5** carry share-alike if used (OSM, Overture, Mapillary, KartaView, Wikimedia per-file). **0 blocking issues for the current release.** **4 documentation defects** found → **9 recommended edits** (7 required, 2 should-update). **35 evidence records**, **30 unique evidence URLs**.

**Bottom line:** the release is compliant for what it actually ships — OSM (ODbL 1.0) + SRTM (public domain). Nothing else is ingested. The main correction is that DATA_SOURCES.md calls Overture "CDLA-Permissive-2.0 per dataset" while the Overture buildings theme is **ODbL 1.0**; this must be fixed before any Overture ingest. SRTM attribution lacks the USGS courtesy credit and the Tilezen attribution link. Both are text-only fixes recommended in §5.

## 2. How to read the verdict codes

| Code | Meaning |
|---|---|
| cleared_integrated | Licence verified; data already in the active world; obligations recorded |
| cleared_conditional_not_ingested | Compatible in principle, but data is not ingested; conditions & pre-ingest checks listed |
| cleared_reference_only | Licence allows reuse, but current use is reference only (nothing shipped) |
| per_file_reference_only | No blanket licence; each item must be individually cleared |
| per_image_reference_only | Per-image terms apply (e.g. Mapillary); currently reference only |
| cleared_reference_only_sharealike | CC BY-SA 4.0 reuse allowed with attribution; currently reference only |
| no_open_licence_reference_only | No open licence for the media; do not copy without permission |

## 3. Source details (URL, version/date, verdict, permitted use, attribution, redistribution)

### 1 · OpenStreetMap — BBBike Moscow city extract — INTEGRATED

- **URLs:** [openstreetmap.org/copyright](https://www.openstreetmap.org/copyright) · [OSMF Attribution Guidelines](https://osmfoundation.org/wiki/Licence/Attribution_Guidelines) · [ODbL 1.0](https://opendatacommons.org/licenses/odbl/1-0/) · source: [BBBike Moscow](https://download.bbbike.org/osm/bbbike/Moscow/Moscow.osm.pbf)
- **Version/date:** BBBike Moscow extract; PBF header timestamp **2026-12-19T00:00:00Z** (osmosis_replication_timestamp); retrieved 2026-12-22; 85,994,364 bytes; SHA-256 518ee6f002a93324cbbc4e457eae3a77f2bd9b0904de2c647cfa0a81d1d293c9 (verified in data/enrichment/input_integrity.json). No explicit version string.
- **Licence / verdict:** **ODbL 1.0 — CLEARED_INTEGRATED.** "OpenStreetMap is open data, licensed under the Open Data Commons Open Database License (ODbL) by the OpenStreetMap Foundation (OSMF)." OSMF Attribution Guideline adopted 2021-06-25, page last edited 2026-09-10.
- **Permitted use:** copy, distribute, transmit and adapt the data (commercial and non-commercial) under ODbL 1.0. This is the source for buildings, roads, paths, water, green, trees seeds, metro/POI names, search index and landmark position cross-checks via OSM/Nominatim.
- **Attribution (required):** **© OpenStreetMap contributors**, with a clear statement that the data is available under the **Open Database License (ODbL) 1.0** and a link to https://www.openstreetmap.org/copyright. OSMF accepts "© OpenStreetMap contributors" or "© OpenStreetMap". Placement per OSMF: for an interactive map credit is typically visible in a corner or adjacent; for computer games it may be a splash/startup screen, in-game view, gameplay, credits page, menu or other suitable location; the licence information must stay discoverable. Current exposure in repo: public/world/attribution.txt (has licence link), src/config.ts WORLD_ATTRIBUTION = "© OpenStreetMap contributors · ODbL · SRTM/NASA", and src/ui/ui.ts loader, cover, About and map footer. The inspected UI text names ODbL but has no clickable licence link.
- **Redistribution:** allowed with conditions. "If you alter or build upon our data, you may distribute the result only under the same license." Our derived world tiles/terrain grid/search index are a **Derivative Database** → must be made available on ODbL terms; a **Produced Work** (e.g. rendered image) is not forced under ODbL but still needs attribution. Keep the notice and licence URL with substantial copies; indicate modifications; do not imply OSM endorsement.
- **Evidence:** [copyright page](https://www.openstreetmap.org/copyright) · [OSMF guidelines](https://osmfoundation.org/wiki/Licence/Attribution_Guidelines) · [ODbL text](https://opendatacommons.org/licenses/odbl/1-0/) · data/enrichment/input_integrity.json.

### 2 · NASA SRTM 1-arc-second elevation — tile N55E037 — INTEGRATED

- **URLs:** [tile](https://s3.amazonaws.com/elevation-tiles-prod/skadi/N55/N55E037.hgt.gz) · [Tilezen attribution](https://github.com/tilezen/joerd/blob/master/docs/attribution.md) · [Tilezen data sources](https://github.com/tilezen/joerd/blob/master/docs/data-sources.md) · [AWS Terrain Tiles registry](https://registry.opendata.aws/terrain-tiles/)
- **Version/date:** HGT tile N55E037, 3601×3601 samples (25,934,402 bytes decompressed; 4,975,519 bytes gzip); gzip header mtime **2016-04-27**; downloaded 2026-12-22; SHA-256 63c6093906e5a4a40f113b1c31fb3d3acb7734abae0034f03f7e7d70d8688aba. SRTM 1 arc-second (~30 m nominal), delivered through the AWS elevation-tiles-prod / Tilezen Skadi packaging.
- **Licence / verdict:** **Public domain — CLEARED_INTEGRATED.** Tilezen: "SRTM is a public domain dataset released as follows, circa 2000 by NASA/NGA with several updates including in 2014, now distributed by USGS." No licence restriction; no permission required.
- **Permitted use:** any use, reproduction, modification, redistribution. Integrated as the terrain height field only. 1 arc-second ≈ 30 m nominal; not a survey measurement, elevation only.
- **Attribution (requested, not a licence condition):** **"SRTM data courtesy of the U.S. Geological Survey"**; the Tilezen required list also carries "United States 3DEP (formerly NED) and global GMTED2010 and SRTM terrain data courtesy of the U.S. Geological Survey." Keep provenance (tile name, SHA-256, URL). Runtime currently shows "SRTM/NASA"; public/world/attribution.txt says "NASA SRTM 1-arcsecond tile N55E037 (public domain), via the AWS elevation-tiles-prod / Tilezen packaging" — the USGS courtesy credit and Tilezen link are missing.
- **Redistribution:** allowed (public domain). USGS requests proper credit; Tilezen's attribution doc frames the USGS line as required attribution for the terrain source data. Do not imply USGS/NASA endorsement.
- **Caveat:** the NASA Earthdata SRTMGL1 v003 product page returned **HTTP 403** (CloudFront) to both curl and web_fetch on 2026-12-22; product identity was therefore not re-verified from NASA directly. It rests on file format/name, Tilezen docs and the existing repo evidence. The USGS/NASA public-domain wording is quoted from Tilezen's attribution doc.
- **Evidence:** [Tilezen attribution](https://github.com/tilezen/joerd/blob/master/docs/attribution.md) · [registry](https://registry.opendata.aws/terrain-tiles/) · [data sources](https://github.com/tilezen/joerd/blob/master/docs/data-sources.md) · data/enrichment/input_integrity.json.

### 3 · Overture Maps — buildings theme, release 2026-12-16.0 — EVALUATED, NOT INGESTED

- **URLs:** [Overture](https://overturemaps.org) · [Attribution and licensing](https://docs.overturemaps.org/attribution/) · [Buildings guide](https://docs.overturemaps.org/guides/buildings/) · [STAC building collection](https://stac.overturemaps.org/2026-12-16.0/buildings/building/collection.json) · [ODbL 1.0](https://opendatacommons.org/licenses/odbl/1-0/)
- **Version/date:** release **2026-12-16.0**; building collection schema 2.1.0; STAC field **license = ODbL-1.0** (re-verified 2026-12-22); OSM cut-off 2026-12-04 (docs/data/OVERTURE.md).
- **Licence / verdict:** **ODbL 1.0 — CLEARED_WITH_CONDITIONS, not ingested.** "Because it includes OpenStreetMap data, the buildings theme is published under the ODbL license." **The buildings theme is not CDLA-Permissive-2.0** (that is the places theme). Current DATA_SOURCES.md row 9 says "CDLA-Permissive-2.0 per dataset" → must be corrected before any ingest; docs/data/OVERTURE.md already has the correct ODbL finding.
- **Permitted use:** reuse/distribute/adapt under ODbL 1.0 (incl. commercial) with attribution and share-alike. Currently evaluation only; no Overture data in the release. docs/data/OVERTURE.md verdict: GO conditional (post-v1 optional), NO-GO for v1 ingestion (height populated ~1%).
- **Attribution (if ingested):** **© OpenStreetMap contributors, Overture Maps Foundation**; theme line "License for theme: ODbL © OpenStreetMap contributors. Available under the Open Database License."; plus buildings-theme source credits from the attribution page: Esri Community Maps contributors (CC BY 4.0), Global ML Building Footprints (Microsoft, ODbL), Google Open Buildings (CC BY 4.0), USGS 3D Elevation Program, Qian Shi et al. Zenodo 2023 (CC BY 4.0), BTN 2024 ign.es (CC BY 4.0), City of Vancouver OGL. Per-feature sources[] in OVERTURE.md list dataset, licence, record id, update time.
- **Redistribution:** ODbL 1.0 with share-alike if combined with our OSM-derived database; carry the additional source credits; offer the derived database under ODbL.
- **Evidence:** STAC collection JSON, buildings guide, attribution page, docs/data/OVERTURE.md.

### 4 · Moscow Open Data portal (data.mos.ru) — EVALUATED, SAMPLE + PREVIEW ONLY

- **URLs:** [data.mos.ru](https://data.mos.ru) · [Catalogue](https://data.mos.ru/opendata) · [Terms](https://data.mos.ru/terms) · [Locale payload](https://data.mos.ru/assets/locale/ru-RU.json) · [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/) · [API](https://apidata.mos.ru/v1)
- **Version/date:** no dataset version pinned because no layer is integrated. Portal licence footer and locale payload fetched 2026-12-22. If any layer is ingested, record dataset id, versionNum, releaseNum and release.openDate (docs/data/MOSCOW_OPEN_DATA.md:92). D09's area-level preview (data/enrichment/mos_open_layer_preview.json) is **PREVIEW_ONLY — not wired into tiles, loader or any active data version**.
- **Licence / verdict:** **CC BY 4.0 portal-wide — CLEARED_WITH_CONDITIONS, not ingested.** Portal footer: «Все материалы сайта доступны по лицензии Creative Commons Attribution 4.0. при условии ссылки на первоисточник.» Locale payload confirms the FOOTER.LICENCE / LICENCE_LAST keys. There is **no per-dataset licence field**; this is the only licence basis and must be re-checked per dataset before ingest. data.mos.ru/terms returned HTTP 200 as a JS shell (43 chars of text; licence text not extractable directly).
- **Permitted use:** reuse, redistribution and adaptation including commercial under CC BY 4.0; attribution, licence link, indication of changes; no endorsement; no share-alike. D08 public sample fetch (data/enrichment/mos_open_fetch.json, status complete-with-caveats) is covered by the same terms.
- **Attribution (if used):** «Данные: Портал открытых данных Правительства Москвы, data.mos.ru, набор «…» (ссылка на набор), CC BY 4.0» with https://creativecommons.org/licenses/by/4.0/deed.ru and a statement of changes. No runtime attribution exists yet because nothing is integrated (correct).
- **Redistribution:** allowed under CC BY 4.0; no share-alike. Exclude personal data and restricted datasets; keep dataset id/version with each batch.
- **Evidence:** locale JSON, docs/data/MOSCOW_OPEN_DATA.md, docs/data/MOSCOW_OPEN_DATA_V2.md, D08/D09 artifacts.

### 5 · Wikidata — REFERENCE-ONLY

- **URLs:** [Wikidata](https://www.wikidata.org/) · [Wikidata:Copyright](https://www.wikidata.org/wiki/Wikidata:Copyright) · [raw text](https://www.wikidata.org/w/index.php?title=Wikidata:Copyright&action=raw)
- **Version/date:** live pages 2026-12-22; copyright page revision **1523614187**. No dataset version pinned because no dump/query output is stored. Use: landmark coordinate cross-check; hand-curated orientation (DATA_SOURCES.md:11).
- **Licence / verdict:** **CC0 1.0 — CLEARED, reference-only now.** "All structured data from the main, Property, Lexeme, and EntitySchema namespaces is available under the Creative Commons CC0 License; text in the other namespaces is available under the Creative Commons Attribution-ShareAlike License." (Other namespaces: CC BY-SA 3.0 per the linked page.)
- **Permitted use:** CC0 structured data may be copied, modified, distributed and used (incl. commercially) without conditions. Do not copy non-CC0 page text without attribution/share-alike. Current use is reference-only; no Wikidata data file is in the repo.
- **Attribution:** no legal requirement for CC0 structured data. Recommended courtesy: "Wikidata (CC0 1.0) — https://www.wikidata.org". No runtime attribution is due today.
- **Redistribution:** allowed for CC0 structured data; other namespaces require CC BY-SA 3.0 attribution + share-alike. Do not imply Wikimedia endorsement.
- **Evidence:** Wikidata copyright raw; live page; DATA_SOURCES.md:11.

### 6 · Wikimedia Commons — REFERENCE-ONLY (per-file)

- **URLs:** [Commons](https://commons.wikimedia.org/) · [Commons:Licensing](https://commons.wikimedia.org/wiki/Commons:Licensing) · [Reusing content outside Wikimedia](https://commons.wikimedia.org/wiki/Commons:Reusing_content_outside_Wikimedia) · [example category P-44](https://commons.wikimedia.org/wiki/Category:P-44_in_Moscow)
- **Version/date:** live pages accessed 2026-12-22; no fixed dataset version. Each file page and its revision date must be recorded at time of reference. D13's reference index was not present at snapshot; no images copied into repo.
- **Licence / verdict:** **PER-FILE ONLY.** Commons accepts only free content; the licence "must be indicated clearly on the file description page"; non-commercial-only licences are not accepted. Licences include CC BY, CC BY-SA, CC0, public domain. No blanket permission.
- **Permitted use:** reference/study only under the current plan. Check every file's licence and conditions before any copy/reuse.
- **Attribution (per file):** original creator (not necessarily the uploader), source page link, specific licence name/link, indication of modifications; follow the file page. Some licences require share-alike.
- **Redistribution:** only if the file licence permits; CC BY-SA → attribution + share-alike; CC BY → attribution; PD/CC0 → no copyright condition. Wikimedia Foundation gives no warranty of licence correctness — verify each file yourself. Do not copy images into textures/models without rights.
- **Evidence:** Commons:Licensing, reuse guide, DATA_SOURCES.md:12.

### 7 · Mapillary — REFERENCE-ONLY (per-image)

- **URLs:** [Mapillary](https://www.mapillary.com/) · [Terms of Use](https://www.mapillary.com/terms) · [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/)
- **Version/date:** Terms of Use **effective 2024-02-15** (accessed 2026-12-22); each image has its own capture date, creator and licence. D14 evaluation in progress at snapshot; no image or metadata captured.
- **Licence / verdict:** **CC BY-SA 4.0 by default; per-image.** "Your use of any User Content provided by other users is subject to the Creative Commons Share Alike (CC BY-SA) license, unless we indicate otherwise." Some content is offered under other terms (e.g. CC BY-NC-SA) — check per image. Terms prohibit scraping / data mining not approved by Mapillary and access outside published interfaces; **API/developer terms apply**; commercial use has additional Terms §12 conditions.
- **Permitted use:** reference/study only; no images/tiles/derived features/metadata dump imported. If ever reused: per-image licence + creator attribution + share-alike, Mapillary logo & link, API terms, commercial conditions.
- **Attribution (Terms §11):** for downloaded images: visibly display the **Mapillary logo** and link back to the Mapillary homepage or corresponding image page; for API-derived data: logo + homepage link; plus CC BY-SA creator/licence attribution where required.
- **Redistribution:** CC BY-SA 4.0 per image (attribution, licence link, changes, share-alike); some images differ (e.g. CC BY-NC-SA); obey Terms and API terms.
- **Evidence:** Mapillary Terms 2024-02-15 (licence, attribution, scraping, commercial).

### 8 · KartaView — REFERENCE-ONLY

- **URLs:** [KartaView](https://kartaview.org/) · [Terms](https://kartaview.org/terms) · [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/legalcode)
- **Version/date:** Terms **effective 2019-12-13, last modified 2025-06-17** (accessed 2026-12-22); per-image capture dates vary. D14 evaluation in progress at snapshot; no image or metadata captured.
- **Licence / verdict:** **CC BY-SA 4.0 — reference-only now.** The Terms' "Open Source License" section: "…licensing the street images made available on KartaView and 3D spatial data under Creative Commons Attribution-ShareAlike 4.0 International ('CC-By-SA License')…". The code is MIT separately.
- **Permitted use:** reference/study only currently. If reused: copy, distribute, transmit and adapt under CC BY-SA 4.0 with credit and share-alike.
- **Attribution (required):** **"© Grab and KartaView Contributors"**, link to CC BY-SA 4.0 and indicate changes.
- **Redistribution:** allowed under CC BY-SA 4.0 (attribution + share-alike). The terms page is JS-rendered; the text was extracted from the served main JS bundle (2026-12-22).
- **Evidence:** kartaview.org/terms text (bundle), CC BY-SA 4.0 legal code.

### 9 · PastVu — REFERENCE-ONLY (no open licence for images)

- **URLs:** [PastVu](https://pastvu.com/) · [Rules](https://docs.pastvu.com/rules) · [rules changelog](https://pastvu.com/news/160). Note: https://pastvu.com/terms returns **404**; the rules live at docs.pastvu.com/rules.
- **Version/date:** rules **edition 17.11.2025** (accessed 2026-12-22); each image has its own author/rightsholder. D14 evaluation in progress at snapshot; no image or metadata captured.
- **Licence / verdict:** **NOT_CLEARED_FOR_REUSE.** Rules §1.15–1.16: the user allows other site users to use their materials "в личных целях, не связанное с извлечением коммерческой выгоды"; "Любое использование опубликованных пользователем материалов в коммерческих целях возможно только на основании соответствующего разрешения правообладателя конкретного изображения." The docs site text itself is CC-BY 4.0 — that does not cover photographs.
- **Permitted use:** reference by link for research; personal non-commercial viewing only. Copying or commercial use requires the specific rightsholder's permission. Do not bulk-download or scrape.
- **Attribution:** cite author and the PastVu photo page URL where shown; rights holder permission before any reuse.
- **Redistribution:** not allowed without permission; no blanket licence.
- **Evidence:** rules (Russian quotes), docs footer, 404 check.

### 10 · Copernicus DEM GLO-30 (COP-DEM-GLO-30-F) — EVALUATED, NOT INGESTED

- **URLs:** [CDSE COP-DEM collection](https://dataspace.copernicus.eu/explore-data/data-collections/copernicus-contributing-missions/collections-description/COP-DEM) · [licence PDF](https://dataspace.copernicus.eu/sites/default/files/media/files/2025-06/copernicus_contributing_mission_data_access_v2_cop_dem_licenses.pdf) · [DOI 10.5270/ESA-c5d3d65](https://doi.org/10.5270/ESA-c5d3d65)
- **Version/date:** COP-DEM-GLO-30-F "Global 30m Full, Free & Open", 1 arc-second (~30 m), **licence PDF issue 2025-02-21** (fetched 2026-12-22); DOI 10.5270/ESA-c5d3d65. D16 read the tile's own undated EULA (eula_F.pdf) with the same GLO-30-F terms: docs/data/ELEVATION_IMAGERY_V2.md; D16 verdict GO conditional, not ingested. No Copernicus file in data/raw.
- **Licence / verdict:** **Free licence — CLEARED_WITH_CONDITIONS, not ingested; NOT public domain.** Article 4 Right of Use: reproduction, distribution, communication to the General Public, adaptation, modification and combination with other data; free of charge, worldwide, unlimited in time, non-exclusive. No share-alike.
- **Attribution (required, exact):**
  - Source notice: **© DLR e.V. 2010-2014 and © Airbus Defence and Space GmbH 2014-2018 provided under COPERNICUS by the European Union and ESA; all rights reserved.**
  - Modified data: **"produced using Copernicus WorldDEM-30 © DLR e.V. 2010-2014 and © Airbus Defence and Space GmbH 2014-2018 provided under COPERNICUS by the European Union and ESA; all rights reserved."**
  - Liability sentence: **"The organisations in charge of the Copernicus programme by law or by delegation do not incur any liability for any use of the Copernicus WorldDEM-30".**
  - No endorsement; do not imply official endorsement by Provider, Licensor or Copernicus entities; subsequent users must be bound by the same obligations.
- **Permitted use:** the four rights above (free of charge). Note: GLO-30 is a **DSM** (includes buildings/vegetation), not bare earth. Not ingested; SRTM remains the only integrated elevation.
- **Redistribution:** allowed with the notices above and liability statement; no share-alike.
- **Evidence:** CDSE page; licence PDF annex "Licence for Copernicus DEM instance COP-DEM-GLO-30-F Global 30m Full, Free & Open"; D16 report.

## 4. Current attribution surface (as inspected 2026-12-22)

- public/world/attribution.txt has the full OSM notice incl. ODbL link and a SRTM note, but **no USGS credit and no Tilezen link**.
- src/config.ts → WORLD_ATTRIBUTION = "© OpenStreetMap contributors · ODbL · SRTM/NASA".
- src/ui/ui.ts → loader credit "OpenStreetMap · SRTM · Three.js"; cover-credit "© OpenStreetMap contributors · SRTM/NASA"; About text "© OpenStreetMap contributors · ODbL · SRTM/NASA"; map footer "© OpenStreetMap contributors · ODbL".
- No runtime attribution exists for Overture/Moscow Open Data/Copernicus DEM (correct: none ingested); no image credits for Commons/Mapillary/KartaView/PastVu (correct: no images shipped).

**Recommended minimum runtime credit (if only OSM+SRTM stay integrated):**
> Map data © OpenStreetMap contributors — available under the Open Database License (ODbL) 1.0 — https://www.openstreetmap.org/copyright
> Elevation: NASA SRTM 1-arcsecond N55E037 (public domain; "SRTM data courtesy of the U.S. Geological Survey") via AWS Open Data Terrain Tiles / Tilezen — https://github.com/tilezen/joerd/blob/master/docs/attribution.md

## 5. Required changes to other docs (recommendations only — D19 does not own these files)

Full clean replacement text is in data/enrichment/source_register.json → required_doc_changes (9 entries: 7 required, 2 should-update). Summary:

| File | Lines | Required change |
|---|---|---|
| DATA_SOURCES.md | 9 | **Fix Overture licence**: buildings theme is **ODbL 1.0** (STAC license field = ODbL-1.0), not "CDLA-Permissive-2.0 per dataset". State evaluated only, not ingested; add attribution "© OpenStreetMap contributors, Overture Maps Foundation" + source credits for any future ingest. |
| DATA_SOURCES.md | 7–8, 18 | Add **"SRTM data courtesy of the U.S. Geological Survey"**, the [Tilezen attribution](https://github.com/tilezen/joerd/blob/master/docs/attribution.md) link, and the [OSM copyright](https://www.openstreetmap.org/copyright) / [attribution guideline](https://osmfoundation.org/wiki/Licence/Attribution_Guidelines) links. |
| DATA_SOURCES.md | 11–12 | Wikidata: CC0 1.0 only for structured data (main/Property/Lexeme/EntitySchema); other namespaces CC BY-SA 3.0. Commons: per-file free licence, attribution/share-alike per licence, reference only, no images copied. |
| DATA_SOURCES.md | after 12 | Add rows for the missing sources: **Mapillary, KartaView, PastVu, Copernicus DEM GLO-30** — status, licence and verdict as in §1 here (all evaluated/reference-only, none ingested). |
| DATA_SOURCES.md | 1–4, 17–19 | Point to this register + JSON (snapshot 2026-12-22). State that OSM-derived tiles/terrain/search are a Derivative Database offered under ODbL 1.0 and derived data may be redistributed only under ODbL. Note the Moscow Open Data portal-wide CC BY 4.0 basis. |
| ASSET_LICENSES.md | 6–7 | Replace OSM/SRTM bullets with full notices incl. ODbL link, share-alike statement, USGS credit and Tilezen link. |
| ASSET_LICENSES.md | 3, 11 | Explicitly state no Commons/Mapillary/KartaView/PastVu images and no Overture/Moscow Open Data/Copernicus DEM data are shipped; record the attribution/conditions if that changes. |
| public/world/attribution.txt | 4–8 | Add USGS credit + Tilezen attribution link; keep the OSM copyright URL. Optionally make the ODbL label a link in the About panel. (should-update) |
| README.md | attribution section | Align credits with this register; point to docs/data/SOURCE_REGISTER_V2.md. (should-update) |

## 6. Adjacent sources (not part of this 10-source audit; quoted from peer reports)

- **Housing registries (D04, docs/data/HOUSING_REGISTRIES_V2.md + data/enrichment/housing_sources.json):** ГИС ЖКХ open-data page links to https://data.gov.ru/information-usage (reuse incl. commercial, source link required); no per-dataset licence field; Дом.МинЖКХ has no accessible terms → rejected. Not independently re-verified here.
- **Copernicus Sentinel-2 (D16, docs/data/ELEVATION_IMAGERY_V2.md):** D16 reports CDSE Terms = free, full, open + Legal Notice; attribution wording for modified Sentinel data is TBC. No Sentinel data ingested.

## 7. Unresolved / limits

1. NASA Earthdata SRTMGL1 v003 page returns **HTTP 403** from this environment; SRTM public-domain status is quoted from Tilezen's attribution doc and repo evidence, not re-read from NASA/USGS pages.
2. Moscow Open Data relies on the portal-wide footer (data.mos.ru/terms is a JS shell; no per-dataset licence field). Re-check per dataset and record version metadata at ingest.
3. Mapillary can differ per image (e.g. CC BY-NC-SA) and API/developer terms were not reviewed in full; per-image clearance is required before any image use.
4. KartaView terms text was extracted from the JS bundle served for /terms (no static versioned permalink); live-site effective text was used.
5. Wikimedia Commons is per-file; no image copied and no per-file licences asserted. D13's reference index was not present at snapshot.
6. D14 imagery evaluation was still in progress at snapshot (no STREET_IMAGERY_SOURCES.md yet). D16 elevation evaluation is complete. D13 reference index was not present. Re-check peer files before the gate.
7. No legal counsel review. Re-check attribution placement/links in the UI before release.

## 8. Evidence log (2026-12-22, all via HTTPS from the working environment)

- 200: openstreetmap.org/copyright; osmfoundation.org Attribution Guidelines; opendatacommons.org ODbL 1.0; Overture STAC collection; Overture buildings guide; Overture attribution page; data.mos.ru/terms (JS shell); data.mos.ru locale JSON; creativecommons.org CC BY 4.0; wikidata.org copyright + raw; commons.wikimedia.org Licensing + reuse raw; mapillary.com/terms; kartaview.org/terms (JS) + CC BY-SA legalcode; docs.pastvu.com/rules; CDSE COP-DEM page; Copernicus licence PDF; Tilezen attribution + data sources; registry.opendata.aws/terrain-tiles; earthdata SRTM page = **403**; pastvu.com/terms = **404**.
- Local evidence: data/enrichment/input_integrity.json; data/enrichment/mos_open_fetch.json; data/enrichment/mos_open_layer_preview.json; docs/data/OVERTURE.md; docs/data/MOSCOW_OPEN_DATA.md; docs/data/ELEVATION_IMAGERY_V2.md; docs/data/HOUSING_REGISTRIES_V2.md.
- Details and verbatim excerpts: [data/enrichment/source_register.json](../../data/enrichment/source_register.json) (35 evidence records, 30 unique URLs).
