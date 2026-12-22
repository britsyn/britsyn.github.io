# BIKE MOSCOW geodata pipeline

Run from the repository root:

```sh
.venv/bin/python tools/geo/build_world.py \
  --pbf data/raw/Moscow.osm.pbf --dem data/raw/N55E037.hgt.gz \
  --out public/world --report data/processed/stats.json
.venv/bin/python tools/geo/validate_world.py \
  --world public/world --report data/processed/validation.json
.venv/bin/python tools/geo/test_buildings.py
```

`build_world.py` runs the validator automatically at the end and exits non-zero
if validation fails. Expected wall time is about 1.5–2 minutes on the target
machine (osmium scan ~70 s, tile composition, SRTM, overview, validation).

## Modules

| file | role |
|---|---|
| `crs.py` | world projection (same numbers as `src/geo/coords.ts`), tile math, extent snapping |
| `heights.py` | OSM height/feet parsers, levels*3.2+1 estimate, deterministic blake2b fallback |
| `buildings.py` | building style 0..7 classification (type, year, central location, material) |
| `roads.py` | highway class 0..12, width, bridge / tunnel rules |
| `water.py` | water polygon test and green k classifier (0 park, 1 wood, 2 grass, 3 garden, 4 recreation) |
| `terrain.py` | gzip HGT decode, 257×257 area-averaged sea-level terrain over the whole tile extent |
| `tiles.py` | shapely clipping helpers, decimetre ring rounding, sharded JSONL sink, seeded tree scatter |
| `search.py` | dedupe by (name, kind), quotas → 5000 items, optional name:en variants as `t` |
| `overview.py` | 1400 px overview.png from the written tiles (water/green/buildings/roads) |
| `validate_world.py` | re-reads every tile, validates schema/geometry/counts/hash, writes validation.json |
| `test_buildings.py` | unittest suite for height, style, road, water, ring and tree rules |

## Coordinates & output

- x east, z south, origin lat0 55.7558 / lon0 37.6173, R = 6371008.8 m.
- Coverage from PBF header: lon 37.322..37.881, lat 55.566..55.916.
- World extent snapped to 1024 m tiles: x −19456..17408, z −18432..21504
  (36 × 39 = 1404 possible tiles; every one is non-empty). Tile tx range −19..16,
  tz range −18..20.
- `tiles/{tx}_{tz}.json` is the exact RawTile shape (plus the optional trees
  field). Coordinates are tile-local metres rounded to 0.1 m; every ring closed.
- `terrain.json` is a 257×257 float grid, row-major, north→south (z increasing):
  `heights[iz*width + ix]`, node at `minX + ix*(maxX-minX)/(width-1)` etc.
  `base=0`, values are raw SRTM sea-level metres (min 108.4, max 260.5).
  Each node is an area average of SRTM samples around it (no voids in N55E037).
- `manifest.json` has extent, tileRange, tile list with per-tile counts/bytes,
  counts, roadClasses, buildingsByStyle, height source counts, hash/releaseHash,
  overview mapping and input hashes. Tile entries also carry optional
  water/green/trees/measured/inferred fields.
- `search.json` kinds: street, park, water, metro, building, poi. Dedupe key is
  (casefold name, kind): a metro station and a street sharing a name remain two
  records. `t` is the alternate/English name; `name:en` entries are added as
  separate items while the 5000 cap allows.
- `overview.png` is 1400×1517 (north up); mapping:
  `px=(x-minX)/(maxX-minX)*width`, `py=(z-minZ)/(maxZ-minZ)*height`.

## Method and honest caveats

- osmium `SimpleHandler.apply_file(locations=True, idx='flex_mem')` with an
  `area` callback: libosmium AreaManager assembles multipolygon relations and
  closed-way areas in a two-pass scan. This is how relation-based landmarks
  (GUM, Historical Museum, St Basil's, Christ the Saviour) enter the data.
  Member ways of relations are not re-added (no double counting).
- Building polygons are assigned to the tile of their polygon centroid, then
  clipped to that tile with shapely. Building holes are dropped because
  RawBuilding has no hole field (water/green holes are preserved).
- Buildings: area >= 12 m² before clipping, simplify 0.5 m (preserve topology),
  decimetre rounding. Invalid source rings and tiny rings are dropped. 11
  rings became invalid only after decimetre rounding on this input; they were
  repaired with shapely.make_valid (largest valid part) and re-validated
  (counters buildingRoundedInvalid / buildingRoundedRecovered in stats.json).
  `building=no` is the only building tag skipped.
- Style: 6 religious, 4 industrial, 5 civic from building/amenity tags;
  explicit start_date/year buckets ≤1917→0, ≤1955→1, ≤1994→2, >1994→3;
  central 3 km radius defaults ordinary buildings to 0; outer apartments and
  prefab/panel →2; modern/commercial/high-rise →3. Style 7 only for rare
  explicit glass + 10+ levels buildings.
- Height: explicit OSM `height` (m or ft) is measured; else
  `building:levels*3.2+1`; else a deterministic style-range fallback seeded
  with blake2b (never Python's salted hash). Counts by source are in
  stats.json (measured 3,085; levels 101,183; fallback 94,683 on this input).
- Roads: highway classes mapped 0..12; construction/proposed and point-like
  highway values skipped; tunnel=yes roads are omitted; bridge!=no sets b:1.
  Width uses `width`, else `lanes`*3.4 for classes 0..5, else a class default.
  Ways are clipped per tile with shapely; shared boundary endpoints round to the
  same 0.1 m value so pieces meet. Footways/cycleways/paths are included (9/10/11).
- Water uses actual polygons only: natural=water, waterway=riverbank,
  landuse=reservoir/basin, leisure=swimming_pool (plus multipolygon areas).
  Linear waterway=river ways are not emitted. Green covers park/forest/grass/
  garden/recreation polygons; polygons can overlap in OSM, so summed areas are
  not a union.
- Trees: deterministic PCG64 scatter per tile inside the clipped green
  polygons (density by k; forest 0.012/m², park 0.0045/m², grass 0.0012/m²),
  rejected inside building and water polygons via STRtree, max 250 per tile,
  scale 0.75–1.25. Inferred decoration, not surveyed.
- Search candidate scoring is heuristic. 25k candidate names compete for the
  5000 item cap via kind quotas + score. English names cost extra items.
- `generated` is the only non-deterministic output field; tile geometry,
  tree scatter, overview pixels and hashes are deterministic for this input.
- releaseHash = sha256 over tile files in manifest order then terrain.json,
  search.json, overview.png, attribution.txt (the manifest itself is excluded).
