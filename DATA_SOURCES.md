# DATA SOURCES & PROVENANCE

All integrated data are open-licensed. Inferred geometry is clearly marked.

| Dataset | Source / access | Retrieved | Licence | Use | Integration |
|---|---|---|---|---|---|
| OpenStreetMap (Moscow extract) | BBBike city extract https://download.bbbike.org/osm/bbbike/Moscow/Moscow.osm.pbf | 2026-12-22; extract timestamp 2026-12-19 | ODbL 1.0 — © OpenStreetMap contributors | Buildings, roads, footpaths, water polygons, parks, trees seeds, metro/POI names | **Integrated** via `tools/geo/build_world.py` |
| SRTM 1 arc-second elevation | AWS elevation tiles `https://s3.amazonaws.com/elevation-tiles-prod/skadi/N55/N55E037.hgt.gz` | 2026-12-22 | Public domain (NASA SRTM); tile packaging by Mapzen/Tilezen | Terrain height field | **Integrated** via `tools/geo/build_world.py` |
| Overture Maps | https://overturemaps.org / AWS open data | not ingested | CDLA-Permissive-2.0 per dataset | Possible future building height enrichment | Evaluated only: see docs/data/OVERTURE.md |
| Moscow Open Data | https://data.mos.ru | not ingested | varies per dataset | Possible building/POI enrichment | Evaluated only: see docs/data/MOSCOW_OPEN_DATA.md |
| Wikidata | https://www.wikidata.org | not ingested | CC0 | Landmark coordinate cross-check | Coordinates used for orientation only, hand-curated |
| Wikimedia Commons | https://commons.wikimedia.org | not ingested | varies | Reference only | No images or models copied |

## Landmark models
All landmark 3D models are original procedural geometry created in this repository. Positions come from OpenStreetMap footprints/Nominatim geocoding and public geographic knowledge. Shapes are simplified, inferred representations — not surveyed models.

## Licence text
Map data © OpenStreetMap contributors, available under the Open Database License (ODbL) https://www.openstreetmap.org/copyright. SRTM elevation: NASA/USGS, public domain. The application code is original and dedicated to the project.

## Honest provenance rules
- `height_source` in preprocessed stats distinguishes measured OSM heights/levels from inferred defaults.
- Ground-level details (trees, furniture, roofs, facade patterns) are procedural and seeded by position, not claimed as measured.
- No proprietary tiles, imagery or paid APIs are used.
