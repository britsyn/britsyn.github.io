# COVERAGE — released boundary and MKAD evidence

Declared release boundary: the tile-aligned extent of the BBBike Moscow OSM extract, **not** a point-in-polygon cadastral/MKAD polygon. The bbox is `lat 55.566..55.916`, `lon 37.322..37.881`; the snapped world extent is `x -19456..17408`, `z -18432..21504` (36×39 = 1,404 tiles; 36,864 m × 39,936 m = 1,472.2 km²). Margins from the raw bbox to the tile extent: W 978.5 m, E 907.8 m, N 618.5 m, S 399.2 m.

## What is audited

- `node tools/qa/geography-check.mjs` → **14/14 PASS** after the search-index fix (`data/qa/geography.json`, 2026-12-22T13:26:57Z).
- `node tools/qa/coverage-audit.mjs` → **4/4 PASS**, `data/qa/coverage.json`.
- Every tile in the 36×39 manifest grid exists and is referenced (1,404/1,404).
- Every search item (5,000/5,000) maps to a listed non-empty tile. Earlier two out-of-extent rows (Калужское ш., Осташковское ш.) were removed at source and replaced with real in-tile street names (Лыжная трасса Альфа-Битца, улица Лебедева).
- Every MKAD-named road vertex in the tile dataset is inside the tile extent: **922 road records, 3,353 vertices, 115 distinct names, 0 outside**. MKAD geometry bounds: lat 55.5718..55.9111, lon 37.3720..37.8395. Margins to the extent: W 3,834.2 m, E 3,254.6 m, N 1,158.1 m, S 1,046.1 m.

## Search fix (reproducible)

- `tools/geo/search.py`: `SearchIndex.finalize(accept=None)` filters candidates by a coordinate predicate before quota/fill selection.
- `tools/geo/build_world.py`: passes a predicate requiring the tile at `tile_of(lonlat_to_world(lon, lat))` to exist, so a future full build cannot emit un-servable search rows.
- `tools/geo/patch_search_extent.py`: the already-built `search.json` was refilled from existing tile road names (most frequent non-indexed names) to keep the 5,000 cap.

## Honest limits

- This is not an official point-in-polygon MKAD boundary audit. 'MKAD-named' relies on OSM `name` values; the extracted 922 records include ramps/duplicate carriageways and 115 name variants.
- Coverage is the extract bbox per the release scope; 50 of 5,000 search rows sit outside the strict bbox but inside the snapped tile extent (48) or were fixed (2). The geometry in those tiles is real OSM data.
- 1.55% measured heights and other data limits remain in [KNOWN_ISSUES.md](../KNOWN_ISSUES.md).
