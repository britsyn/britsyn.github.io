# Elevation, DEM and satellite imagery — coverage assessment (D16, Phase 0A)

**Assessment date:** 2026-12-22 (Europe/Moscow; network checks 13:53–14:20 UTC)  
**Agent / board task:** `d16-elevation` / `task-16`  
**Machine-readable register:** [data/enrichment/landscape_sources.json](../../data/enrichment/landscape_sources.json)  
**Scope:** elevation, satellite imagery and derived landscape context for Moscow against the current SRTM baseline: resolution, access, licence, coverage, alignment and usefulness for terrain, vegetation and district palettes. Vegetation ground inventories are D17's file; licence wording is D19's source register.  
**Ingestion status:** **ASSESSED — NOTHING NEW INGESTED.** The active SRTM terrain and all runtime files are unchanged.

## 0. Verdict

**Keep the existing SRTM terrain for Phase 0A. Do not switch or add a DEM to the runtime now.**

| Source | What it is | Moscow coverage / resolution | Access check (2026-12-22) | Licence | Decision |
|---|---|---|---|---|---|
| **NASA SRTM 1″ N55E037** (active) | DEM, Feb 2000, EGM96 | tile 55–56 N, 37–38 E fully contains world extent; 1″ = 30.9 m N–S × 17.4 m E–W | local file; 3601×3601, 0 voids | public domain | **KEEP — integrated** |
| **Copernicus DEM GLO-30 Public** | DSM (buildings, infrastructure, vegetation), TanDEM-X 2011–2015, EGM2008 | tile N55_00_E037_00 covers 55–56 N, 37–38 E; 1″ lat × 1.5″ lon ≈ 30.9 × 26.1 m; 2400×3600 px | **anonymous S3 HTTP 200**, 30,719,198 B; TIFF header + XML + EULA read | COP-DEM-GLO-30-F **Full, Free & Open** (attribution required) | **GO (conditional), not ingested** |
| **Copernicus DEM GLO-90** | 90 m global DEM | coarser than active SRTM | listed by registry; not exercised | free/open family | **NO-GO** (coarser) |
| **NASA SRTMGL1 via LP DAAC / Earthdata** | same data as baseline, second path | 1 granule | CMR 200; granule GET **302 → Earthdata Login** | NASA public domain, login for access | reference only; no switch |
| **NASA NASADEM** | reprocessed SRTM 1″ | 1 granule | CMR 200; login for download | NASA public domain | LOW; not ingested |
| **NASA HLS L30 / S30 v2.0** | harmonised Landsat/Sentinel 30 m | 130 / 259 granules, 2026-05-01…09-30 | CMR 200; login for download | NASA (+Sentinel attribution for S30) | secondary; not ingested |
| **NASA MODIS MOD09A1** | 500 m, 8-day | 40 granules, summer 2026 | CMR 200 | NASA public domain | **NO-GO** (too coarse) |
| **USGS Landsat C2 L2** (Landsat 8/9) | 30 m, 16-day | 50 summer-2026 scenes, 3 ≤10 % cloud | EarthExplorer 200 (Log In); M2M 200; account/token needed | U.S. Gov. public domain | secondary; not ingested |
| **Copernicus Sentinel-2 L2A** | 10/20/60 m optical, nominal 5-day revisit class (A/B; 2C also present) | **350** summer-2026 items on CDSE; **39 ≤10 % cloud**, **50 ≤20 %**, **70 ≤30 %**; 4 MGRS tiles | CDSE STAC 200 (anonymous search); Planetary Computer STAC 200 | Copernicus Sentinel: **free, full and open** (attribution) | **GO (conditional) — preferred optical source, not ingested** |

**Кратко (RU).** Действующий SRTM 1″ (N55E037, public domain) остаётся активным слоем рельефа: 3601×3601, 0 пустот, но в рантайме он усреднён до сетки 257×257 (шаг 144×156 м). Copernicus DEM GLO-30 — единственный кандидат на замену/проверку рельефа: доступ по анонимному S3 проверен (HTTP 200, 30,7 МБ), лицензия COP-DEM-GLO-30-F разрешает использование и распространение с обязательной атрибуцией; но пиксельного сравнения с SRTM не выполнено, поэтому **в Phase 0A ничего не загружаем**. Sentinel-2 L2A — лучший оптический источник для агрегированной растительности/ландшафтного контекста (10 м, лето 2026: 350 сцен, 39 с ≤10 % облачности), но не для отдельных деревьев и не для цветов фасадов. Никакие данные не интегрированы.

## 1. Baseline in the repository (recomputed, not trusted from prose)

| Item | Value |
|---|---|
| Raw input | [data/raw/N55E037.hgt.gz](../../data/raw/N55E037.hgt.gz), 4,975,519 B, SHA-256 `63c6093906e5a4a40f113b1c31fb3d3acb7734abae0034f03f7e7d70d8688aba` |
| Decoded HGT | 25,934,402 B → 3601 × 3601 int16 (12,967,201 cells), big-endian, gzip; 1 arc-second; row 0 = 56 N, col 0 = 37 E |
| Raw SRTM stats (full 1° tile) | min **100.0 m**, max **264.0 m**, mean **175.02 m**; **0 voids**; valid cells 12,967,201 |
| World extent | x −19,456…17,408 m, z −18,432…21,504 m → 36,864 × 39,936 m = **1,472.20 km²**; lon 37.3064–37.8955 E, lat 55.5624–55.9216 N |
| Tile containment | fully inside N55E037 (55–56 N, 37–38 E); ~2.54 M SRTM cells fall inside the extent |
| Runtime grid | [public/world/terrain.json](../../public/world/terrain.json), 396,744 B, SHA-256 `4c4cd8f344bc6a10ead00b91f9a999f94cfc1d45d326f7b59ee7cb5222099adb`; 257 × 257 = **66,049 nodes**; **144.0 × 156.0 m** node spacing; min 108.4, max 260.5, mean 161.95 m |
| Resampling | [tools/geo/terrain.py](../../tools/geo/terrain.py): area average of SRTM cells around each world-aligned node, rounded to 0.1 m; row-major north→south |
| Consumer | [src/world/terrain.ts](../../src/world/terrain.ts): `TerrainSampler.heightAt()` bilinear + `slopeAt()`; `groundAt()`; used for ground/roads/buildings, labels, traffic, pedestrians, camera, bicycle slope physics |
| Vertical datum | SRTM orthometric metres, EGM96 (per baseline docs); horizontal WGS84 |
| Attribution already in repo | [public/world/attribution.txt](../../public/world/attribution.txt): “Elevation: NASA SRTM 1-arcsecond tile N55E037 (public domain), via the AWS elevation-tiles-prod / Tilezen packaging.” |

**What this means.** The effective terrain surface is already ~5.0–8.3× coarser in each axis than the 1″ source (66,049 nodes for ~2.54 M source cells). Any higher-resolution DEM would be downsampled into this same 257² field unless the runtime grid size, loader and attribution are deliberately changed. That is the dominant constraint on “worth it”, not the source DEM's nominal 30 m.

Source: [DATA_SOURCES.md](../../DATA_SOURCES.md) row; [tools/geo/README.md](../../tools/geo/README.md); [data/processed/stats.json](../../data/processed/stats.json). I did not modify any of them — they are cited only.

## 2. Copernicus DEM GLO-30 Public — the main elevation candidate

### 2.1 Product, tile and resolution (read from the tile itself)

- Product: **Copernicus DEM GLO-30 Public**, instance **COP-DEM-GLO-30-F**, “Copernicus DEM 2021 release”, **Digital Surface Model** including buildings, infrastructure and vegetation (water flattened, rivers edited). Derived from WorldDEM / TanDEM-X, 2011–2015.
- Tile: `Copernicus_DSM_COG_10_N55_00_E037_00_DEM` — 1°×1° tile 55–56 N, 37–38 E, **fully contains** the world extent (and the SRTM tile).
- From the HTTP range-read TIFF IFD: width **2400**, height **3600**, Float32, DEFLATE; `ModelPixelScale` = **(0.0004166666666666667°, 0.0002777777777777778°)** → **1.5″ longitude × 1″ latitude**, i.e. **~26.1 m E–W × 30.9 m N–S at 55.75 N**; `ModelTiepoint` top-left = **(37.0 E, 56.0 N)**; GeoKeys EPSG:4326 (GeogAngularUnits = degree); vertical EGM2008 per XML.
- Tile metadata XML: `nrValidPixels 8646001`, min **104.714 m**, max **276.994 m**, mean **178.906 m**, std 25.15 m; `productQuality`: Approved, `absolutePositionalAccuracyLE90` **1.936 m**, `LE68` **1.531 m**, analysis date 2019-02-25.
- Acquisition dates in the tile XML: **2011-01-06T15:18:02Z → 2013-05-19T15:10:21Z** (TanDEM-X, SAR, bistatic SM). Global collection describes acquisitions 2011–2015. SAR DEM → “cloud cover” is not applicable. SRTM is Feb 2000 (STS-99).

### 2.2 Access actually verified (anonymous, no account)

All checks below were made on 2026-12-22 with plain `curl` (no credentials):

| Check | Result |
|---|---|
| `registry.opendata.aws/copernicus-dem/` | HTTP 200; states GLO-30 Public is 30 m, COG, “Copernicus DEM 2021 release”, AWS region `eu-central-1`, “No AWS account required” |
| S3 `list-type=2&prefix=Copernicus_DSM_COG_10_N55_00_E037_00_DEM/` | HTTP 200; tile + AUXFILES + XML + INFO/eula_F.pdf; `LastModified 2022-05-09T14:33:21Z` |
| `HEAD` on `…_DEM.tif` | **HTTP 200**, `Content-Length: 30719198` (30.7 MB), ETag `…664ed528b2124a4f435df8503f84bd66`, `Content-Type: image/tiff` |
| Range read `/tmp` (first 131,072 B), parse IFD | width 2400, height 3600, scale 1.5″×1″, tiepoint 37 E/56 N, EPSG 4326 |
| Tile XML (44,712 B) | HTTP 200; acquisition, quality and geodetic metadata as above |
| Tile `INFO/eula_F.pdf` (117,522 B) | HTTP 200; 3-page COP-DEM-GLO-30-F licence text extracted and read |
| CDSE collection page | HTTP 200; describes GLO-30/GLO-90 and says registered users can freely access 30 m/90 m; GLO-30 gets to the public via AWS without registration |

**Not done:** the full 30.7 MB tile was not downloaded inside the timebox, and no height comparison was run. **No ingest.**

### 2.3 Licence — COP-DEM-GLO-30-F “Full, Free & Open” (read from the tile EULA)

Title: *“Licence for Copernicus DEM instance COP-DEM-GLO-30-F Global 30m Full, Free & Open — Licence for the use of the Copernicus WorldDEM-30”* (issue not dated in the text; file shipped inside the tile; 3 pages).

- Rights **worldwide and without limitation in time**, non-exclusive, **free of charge**: (a) reproduction, (b) distribution, (c) communication to the General Public, (d) adaptation, modification and combination with other data and information (Art. 3–5).
- **Required source notice (Art. 6a):** “© DLR e.V. 2010-2014 and © Airbus Defence and Space GmbH 2014-2018 provided under COPERNICUS by the European Union and ESA; all rights reserved.”
- **If adapted/modified (Art. 6b):** “produced using Copernicus WorldDEM-30 © DLR e.V. 2010-2014 and © Airbus Defence and Space GmbH 2014-2018 provided under COPERNICUS by the European Union and ESA; all rights reserved”.
- Must add the no-liability sentence, not imply endorsement, and pass obligations to subsequent users (Art. 6c–e).
- **Verdict:** reuse and redistribution are permitted with attribution and the modified-data notice. **D19 must record the exact wording in `source_register.json` before anything is ingested.** No ingest occurred here.

### 2.4 Comparison with the active SRTM and usefulness

| Property | SRTM N55E037 (active) | Copernicus GLO-30 N55E037 (candidate) |
|---|---|---|
| Type / epoch | DEM, Feb 2000, C-band | **DSM** (buildings, infrastructure, vegetation), TanDEM-X 2011–2015 |
| Tile | 55–56 N, 37–38 E | same 1° bounds |
| Grid | 1″ × 1″; 30.9 × 17.4 m | 1.5″ lon × 1″ lat; 26.1 × 30.9 m; 2400×3600 |
| Vertical datum | EGM96 | **EGM2008** |
| Full-tile stats | 100–264 m, mean 175.02, 0 voids | 104.7–277.0 m, mean 178.91 (metadata; 8.65 M valid pixels) |
| Accuracy metadata | not stated in repo | LE90 1.936 m, LE68 1.531 m (per-tile quality block) |
| Access | AWS skadi, anonymous | AWS Open Data `copernicus-dem-30m`, anonymous |
| Licence | public domain | free/open + attribution + modified-data notice |

**Do not read the summary difference as a measured win.** The two sets differ in grid (1″ vs 1.5″ lon → 2400×3600 vs 3601×3601), vertical datum (EGM96 vs EGM2008), acquisition epoch, and DSM treatment. A real comparison requires: same datum, common grid, then n/mean/median/P95 |Δ| overall and split by built-up vs forest/water. That was **not done**. The only defensible conclusion is: Copernicus is a credible, newer, better-documented alternative; eligibility verified; not yet shown to improve the 257² runtime field.

**Usefulness by purpose**
- *Terrain:* candidate for a future terrain refresh / independent check; a source swap into the same 257² field would have limited effect; DTM-type products would be needed if we wanted to remove building/canopy bias (not assessed here).
- *Vegetation:* DSM includes canopy, but an elevation difference is not a canopy classification; no per-tree value. Use Sentinel-2/OSM/D17 instead.
- *District palettes:* no direct use; relief context only.

**Verdict:** **GO (conditional) for a bounded post-0A terrain experiment; NOT ingested now.** First step if resumed: fix the existing 257² resampling/representation question, then a like-for-like diff; only then choose.

## 3. NASA Earthdata

NASA CMR is the public metadata index; all queries are anonymous HTTP 200. CMR hit counts from the `cmr-hits` response header, bbox `37.322,55.566,37.881,55.916`:

| Collection (`short_name`) | Window | CMR hits | Note |
|---|---|---:|---|
| `SRTMGL1` | any | **1** | `N55E037.SRTMGL1.hgt`; the same data as the active baseline, different path |
| `SRTMGL3` | any | 1 | 3″ variant; not needed |
| `NASADEM_HGT` | any | **1** | `NASADEM_HGT_n55e037`; reprocessed SRTM 1″ |
| `HLSL30` | 2026-05-01…09-30 | **130** | HLS Landsat 30 m v2.0 |
| `HLSS30` | 2026-05-01…09-30 | **259** | HLS Sentinel-2 30 m v2.0 |
| `MOD09A1` | 2026-05-01…09-30 | **40** | MODIS 500 m 8-day; too coarse |

- **Access proof:** the LP DAAC granule URL for SRTMGL1 (`…/SRTMGL1.003/N55E037.SRTMGL1.hgt/N55E037.SRTMGL1.hgt.zip`) returned **HTTP 302** to Earthdata Login on an unauthenticated GET. CMR metadata is public; data download needs a NASA Earthdata Login. No account was created, no download attempted.
- **Licence:** NASA/U.S. Government data, public domain; Earthdata asks for acknowledgement. (D19 to confirm exact wording; the NASA policy page returned HTTP 403 to the automated request.)
- **Assessment:** Earthdata is useful mainly as the authoritative catalogue and as an alternative access route to the same SRTM data; **no incremental value over the existing AWS baseline**. NASADEM is a low-priority reprocessing (same 2000 epoch, void-fill; this SRTM tile has 0 voids). HLS is a secondary 30 m harmonised optical option (HLS includes modified Copernicus Sentinel data → Sentinel attribution terms also apply); native Sentinel-2 at 10 m is better. **No NASA data were ingested.**

## 4. USGS EarthExplorer and Landsat

- `https://earthexplorer.usgs.gov/` → HTTP 200, page exposes **Log In**; `https://m2m.cr.usgs.gov/` → HTTP 200. EarthExplorer access is account-based; the USGS M2M API requires a registered EROS account and API application token. **No account was created and no order/API call was made.** (The legacy inventory endpoint gave HTTP 500 when probed without auth.)
- USGS distributes **Landsat Collection 2 Level-2** (Landsat 8/9 OLI-TIRS, 30 m multispectral, 16-day revisit) and Sentinel-2 L2A (ESA terms). USGS 3DEP is U.S.-only → out of area.
- **Landsat C2 L2 counts via the Planetary Computer STAC mirror**, same bbox and 2026-05-01…09-30 window: **50 scenes**, **3 ≤10 % cloud**, **6 ≤20 %**, **11 ≤30 %**, median **67.54 %**, min 1.42 %; 44 distinct dates; WRS tiles `178/021` 19, `179/021` 19, `177/022` 6, `177/021` 6; platforms Landsat-9 27, Landsat-8 23. Lowest-cloud: 2026-09-30 (1.42 %), 2026-07-19 (1.78 %), 2026-05-17 (8.5 %).
- **Licence:** Landsat data are U.S. Government works, public domain, with source acknowledgement requested. (USGS data-licence page returned HTTP 403 to the automated check; D19 to confirm the wording.)
- **Assessment:** secondary; worse spatial detail and far fewer low-cloud scenes than Sentinel-2 in summer 2026; useful only as an independent cross-check of persistent land-cover features. **No Landsat data were ingested.**

## 5. Satellite imagery observations over Moscow (2026 summer)

Window: **2026-05-01T00:00:00Z → 2026-09-30T23:59:59Z**; bbox `[37.322, 55.566, 37.881, 55.916]`; scene-level `eo:cloud_cover` in percent.

| Collection | Source / API | Items | ≤10 % cloud | ≤20 % cloud | ≤30 % cloud | Median cloud | Dates |
|---|---|---:|---:|---:|---:|---:|---:|
| **Sentinel-2 L2A** | CDSE STAC (official), 2 pages | **350** | **39** | **50** | **70** | not computed | — |
| **Sentinel-2 L2A** | Planetary Computer STAC mirror, fields ext. | **332** | **39** | **50** | **67** | **72.58 %** | **70** distinct days |
| **Landsat C2 L2** | Planetary Computer STAC mirror | **50** | 3 | 6 | 11 | 67.54 % | 44 |

- **Coverage:** the Moscow bbox intersects **4 MGRS tiles** in the mirror fields: `37UDB` 86, `37UCB` 86, `37VDC` 80, `37VCC` 80 (Sentinel-2). Mirror platforms: Sentinel-2C 131, Sentinel-2B 110, Sentinel-2A 91 (so the 2026 summer archive is recent, not only 2015–2020).
- **Why the 350 vs 332 gap?** CDSE is the official catalogue and returned 350 items (200 + 150); the Planetary Computer mirror had 332 at query time. The **≤10 % and ≤20 % counts agree exactly (39 and 50)**; ≤30 % is 70 vs 67. Treat CDSE as authoritative for counts and cite both; do not claim a single exact number without the API URL.
- **Usable dates (at least one Sentinel-2 scene ≤20 % cloud, from the mirror):** 14 dates — 2026-05-03, 05-05, 06-12, 06-21, 07-02, 07-17, 07-19, 08-01, 08-06, 08-10, 08-23, 08-28, 09-10, 09-30. Lowest cloud: 0.00 % on 2026-05-03 (S2C 37VCC), 2026-08-06 (S2B 37UCB), 2026-07-17 (S2B 37UDB), 2026-07-19 (S2C 37VCC/37UCB), 2026-09-10 (S2C 37VCC/37VDC/37UDB).
- **Season caveat:** the median scene is **72.6 % cloud**; naive single-scene sampling is unreliable. Any use needs per-pixel SCL cloud/shadow masking and a summer composite (all four tiles, 14 candidate dates). This assessment computed no NDVI, no land-cover classification and downloaded no scene.

**Access**
- **CDSE STAC** `POST https://catalogue.dataspace.copernicus.eu/stac/search` → HTTP 200 anonymously; fields extension; limit 200 (the API rejects >200 for this heavy collection); 350 items over 2 pages; next link POSTs to `https://stac.dataspace.copernicus.eu/v1/search`. Anonymous search works; downloading/processing needs an account per the collection page. No account was created.
- **Planetary Computer STAC** `POST https://planetarycomputer.microsoft.com/api/stac/v1/search` → HTTP 200 anonymously; 332 items via `rel=next`; item assets (B02…B12, SCL, visual, etc.) listed; asset URLs not fetched.
- **Element84 Earth Search** returned **HTTP 502** on this query; not used. (Recorded in the JSON register.)

**Licence** — Copernicus Sentinel data are **free, full and open** under the Copernicus Sentinel Data Terms and Conditions / Legal Notice. The CDSE [Terms and Conditions](https://dataspace.copernicus.eu/terms-and-conditions) page (HTTP 200) says: *“The access and use of Copernicus Sentinel data is available on a free, full and open basis through the Copernicus Data Space Ecosystem and shall be governed by the Legal Notice on the use of Copernicus Sentinel Data and Service …”* (link to the Legal Notice cited there). Attribution: **“Contains modified Copernicus Sentinel data 2026”** (wording to be finalised by D19). The linked Legal Notice PDF itself was not opened in this timebox.

## 6. Usefulness for terrain, vegetation and district palettes

| Need | Best available | How far it can be trusted |
|---|---|---|
| Terrain relief / cycle grades / distant silhouettes | Current SRTM 1″ (active; 257² runtime) | Keep. Copernicus GLO-30 is a plausible but **unproven** upgrade; it is a DSM (buildings/canopy included), EGM2008. Any switch needs a datum-corrected like-for-like diff. |
| Green polygons / tree placement | OSM green (86,566 records, 548.66 km²; 75,201 area objects), D17 inventories | Authoritative geometry; **not satellite-derived**. 276,843 procedural trees are inferred, 250/tile cap (D17). |
| Aggregate greenness / canopy proxy | **Sentinel-2 L2A** 10 m (NDVI from B04/B08; SCL classes; B11/B12 SWIR) | Useful as derived district context only; 14 good dates; needs cloud-free composite; not individual trees. |
| District landscape palettes | aggregate Sentinel-2/Landsat statistics | **Not** for individual facade colours. Do not assign building colours from 10–30 m pixels; any aggregate must be labelled derived, with scene IDs/dates. No aggregation was run. |
| Water / cloud masks | Sentinel-2 SCL; OSM water polygons (2,548 records already) | OSM water stays the geometry source. |
| Historical reference | none for landscape (SRTM 2000 vs Copernicus 2011–2015 merely different epochs) | Not a change-detection product; do not claim temporal change. |

**Guardrail:** the current runtime uses the terrain for geometry placement, labels, traffic, pedestrians and bicycle slope physics (`src/world/terrain.ts`, `src/main.ts`). `tools/geo/terrain.py` area-averages 2.54 M source cells into 66,049 nodes. A DEM swap without re-deriving that pipeline and re-checking 20–30 curated slopes/landmarks would be a regression risk, and it is out of scope for Phase 0A (graphics frozen).

## 7. What was NOT done (limits)

- No data ingested: **0 new files**, runtime terrain untouched. `public/world/terrain.json` hash unchanged.
- No pixel-level SRTM vs Copernicus comparison; no numeric validation of the LE90/LE68 claims; no datum offset computed.
- No satellite scene downloaded; no NDVI, land cover, canopy or district aggregation; no palette change.
- No NASA Earthdata, USGS EROS or CDSE account created / login attempted; no restricted data accessed.
- No commercial high-resolution imagery considered or purchased; no street-view panorama harvesting (out of scope for D16).
- Timebox: ~30 minutes wall-clock; network evidence captured 13:53–14:20 UTC. Copernicus tile download (30.7 MB) was started but exceeded the timebox and is not claimed.

## 8. Recommended next steps (only after the Phase 0A gate; none is done now)

1. **Keep SRTM active** for 0A; add no landscape files to the runtime or building schema.
2. **Copernicus GLO-30 experiment (optional, post-gate):** download the tile to a scratch path; convert EGM2008→EGM96; resample to the same grid; report n / mean / median / P95 |Δ| height overall and split by built-up vs forest/water; then decide whether the 257² runtime grid or its representation is worth changing. If ingested, add the exact EULA notices (incl. “produced using…”) via D19 and attribution.txt.
3. **Optical context (optional, post-gate):** if a greenness/canopy proxy is needed, use Sentinel-2 L2A summer 2026 with SCL cloud/shadow masking over the 14 good dates and 4 MGRS tiles; keep scene IDs, dates and licence; aggregate to districts only, never to individual buildings. Cross-reference D17 `vegetation_sources.json` for ground truth.
4. **Reject** GLO-90, MODIS 500 m, USGS 3DEP (out of area) for this purpose. NASADEM/HLS/Landsat: low priority; do not spend budget now.
5. **Licence coordination:** D19 owns the consolidated register; this file's licence quotes are evidence, not the final legal register. D18/D20: `landscape_sources.json` is an assessment register with `status` fields — nothing in it is an integrated layer.

## 9. Reproducibility — the evidence requests

```bash
# SRTM baseline (local)
python3 -c "import gzip, numpy as np, math; raw=gzip.open('data/raw/N55E037.hgt.gz','rb').read(); a=np.frombuffer(raw,dtype='>i2').astype(np.float32).reshape(3601,3601); print(len(raw), a.min(), a.max(), a.mean(), (a<=-32768).sum())"
shasum -a 256 data/raw/N55E037.hgt.gz public/world/terrain.json

# Copernicus DEM — anonymous S3
curl -sS -I 'https://copernicus-dem-30m.s3.amazonaws.com/Copernicus_DSM_COG_10_N55_00_E037_00_DEM/Copernicus_DSM_COG_10_N55_00_E037_00_DEM.tif'
curl -sS -r 0-131071 'https://copernicus-dem-30m.s3.amazonaws.com/Copernicus_DSM_COG_10_N55_00_E037_00_DEM/Copernicus_DSM_COG_10_N55_00_E037_00_DEM.tif' -o /tmp/cop_tile_head.tif
curl -sS 'https://copernicus-dem-30m.s3.amazonaws.com/Copernicus_DSM_COG_10_N55_00_E037_00_DEM/Copernicus_DSM_10_N55_00_E037_00.xml' -o /tmp/cop_tile.xml
curl -sS 'https://copernicus-dem-30m.s3.amazonaws.com/Copernicus_DSM_COG_10_N55_00_E037_00_DEM/INFO/eula_F.pdf' -o /tmp/cop_eula_f.pdf

# NASA CMR counts (read CMR-Hits response header)
curl -sS -D - -o /dev/null 'https://cmr.earthdata.nasa.gov/search/granules.json?short_name=HLSS30&bounding_box=37.322,55.566,37.881,55.916&temporal=2026-05-01T00:00:00Z,2026-09-30T23:59:59Z&page_size=1'
# SRTMGL1 / NASADEM_HGT / SRTMGL3 / HLSL30 / MOD09A1: same call with short_name changed.

# CDSE STAC (Sentinel-2 L2A), fields ext., limit 200, follow rel=next -> 350
# POST https://catalogue.dataspace.copernicus.eu/stac/search
# body: {"collections":["sentinel-2-l2a"],"bbox":[37.322,55.566,37.881,55.916],"datetime":"2026-05-01T00:00:00Z/2026-09-30T23:59:59Z","limit":200,"fields":{"include":["id","properties.datetime","properties.eo:cloud_cover"],"exclude":[]}}

# Planetary Computer STAC (Sentinel-2 & Landsat), fields ext., limit 1000, follow rel=next
# POST https://planetarycomputer.microsoft.com/api/stac/v1/search
# fields: id, properties.datetime, properties.eo:cloud_cover, properties.s2:mgrs_tile, properties.platform, properties.landsat:wrs_path, properties.landsat:wrs_row
```

Key URLs: [AWS registry](https://registry.opendata.aws/copernicus-dem/) · [Copernicus DEM readme](https://copernicus-dem-30m.s3.amazonaws.com/readme.html) · [COP-DEM collection page](https://dataspace.copernicus.eu/explore-data/data-collections/copernicus-contributing-missions/collections-description/COP-DEM) · [CDSE Terms](https://dataspace.copernicus.eu/terms-and-conditions) · [Copernicus data policy](https://www.copernicus.eu/en/data-policy) · [CMR](https://cmr.earthdata.nasa.gov/) · [USGS EarthExplorer](https://earthexplorer.usgs.gov/) · [USGS M2M](https://m2m.cr.usgs.gov/) · [Planetary Computer STAC](https://planetarycomputer.microsoft.com/api/stac/v1) · [CDSE STAC](https://catalogue.dataspace.copernicus.eu/stac).

## 10. Files, cross-references, ownership

- **Written by D16 (only these two):** `docs/data/ELEVATION_IMAGERY_V2.md` (this file), `data/enrichment/landscape_sources.json`.
- **Not modified:** any runtime file, `public/world/terrain.json`, `data/raw/*`, `DATA_SOURCES.md`, `ASSET_LICENSES.md`, anything under `src/`.
- **Cross-references (owned by others):** `data/enrichment/vegetation_sources.json` + `docs/data/VEGETATION_SOURCES.md` (D17); `data/enrichment/source_register.json` + `docs/data/SOURCE_REGISTER_V2.md` (D19); `docs/data/ENRICHMENT_SCHEMA_V2.md` (D18); `docs/data/DATA_GATE.md` (D20).
- **Baseline:** `tools/geo/terrain.py`, `src/world/terrain.ts`, `data/processed/stats.json`, `public/world/attribution.txt`.

*D16 — d16-elevation, task-16, 2026-12-22. Facts above were obtained from live network responses and local files; anything not executed is marked “not done”.*
