# ASSET LICENCES

BIKE MOSCOW ships no third-party 3D models, photographic textures or copied UI assets.

- **Procedural 3D geometry, canvas facade textures, UI and icons**: original to BIKE MOSCOW.
- **OpenStreetMap-derived geometry**: ODbL 1.0 — © OpenStreetMap contributors. Derived tile database must retain attribution and share alike terms.
- **SRTM elevation**: public domain (NASA).
- **Three.js** (MIT), Vite (MIT), TypeScript (Apache-2.0), Playwright-core (Apache-2.0) — package licences remain with dependencies.
- **Fonts**: system / Georgia / Arial fallbacks only; no downloaded font files.
- **Audio**: generated at runtime with WebAudio oscillators/noise; no samples.
- **Reference study**: https://bikenyc.netlify.app/ studied for interaction ambition only. No source code, models, or assets copied.


---

## v2 enrichment and reference material (2026-12-22 Phase 0A)

- **OSM-derived enrichment sidecar** (`data/enrichment/export/v2`, series catalogue and alias map, architecture features): ODbL 1.0 — © OpenStreetMap contributors, https://www.openstreetmap.org/copyright. Share-alike applies to the Derivative Database. Source evidence register: `docs/data/SOURCE_REGISTER_V2.md` / `data/enrichment/source_register.json`.
- **SRTM**: Elevation: NASA SRTM 1-arcsecond N55E037, public domain; SRTM data courtesy of the U.S. Geological Survey; tile source AWS Open Data Terrain Tiles / Tilezen — https://github.com/tilezen/joerd/blob/master/docs/attribution.md.
- **Reference only, no asset shipped:** no Wikimedia Commons, Mapillary, KartaView or PastVu images/models are in the build; no rights are conveyed. Wikidata CC0 structured data and Commons links were consulted only as references (D13/D14).
- **Not ingested into profiles:** Overture buildings (ODbL 1.0 with OpenStreetMap/Overture Foundation attribution if ever used), Moscow Open Data (CC BY 4.0 portal-wide, attribution + licence link + change notice; public CSV samples staged in `data/raw/mos_open`), Copernicus DEM GLO-30 (free licence with notices). No Overture/Moscow Open Data/Copernicus DEM contribution is claimed in v2 profiles.
- **README/attribution source register** link: `docs/data/SOURCE_REGISTER_V2.md`. Visible runtime attribution copy must include © OpenStreetMap contributors, ODbL 1.0 link and the USGS SRTM credit (to be updated in the next runtime pass).
