# 049 — Traffic Lights (Streets and Urban Environment)

**Date:** 2026-12-22 · **Owner:** role-049 · **Verdict: MISSING**

Scope: whether traffic-light signal heads exist at selected major junctions (registry acceptance; `AGENTS.md` row 49, `src/world/streetFurniture.ts`). Read-only review of current source and data; no source edits, no browser/Playwright run, no commit.

## What is actually implemented

**Nothing for traffic lights: zero signal geometry, zero placement, zero data field, zero stats.**

- `src/world/streetFurniture.ts:8-18` states the module's full scope: double-arm lamps, benches + bins, embankment railings and bridge bollards. There is no signal head, pole, lens, phase, or junction-attachment logic anywhere in the file (669 lines read).
- The only instance families are the five caps at `streetFurniture.ts:25-29` (`MAX_LAMPS=120`, `MAX_BENCHES=48`, `MAX_BINS=32`, `MAX_RAILING_POSTS=160`, `MAX_BOLLARDS=40`). `buildStreetFurniture` (`:633-660`) adds only `street_furniture_lamps`, `_benches`, `_bins`, `_railings`, `_bollards` (`:650-655`). `StreetFurnitureStats` (`:631`) has `lamps, benches, bins, railingPosts, bollards, drawCalls` — no signal key. So a loaded tile always contributes **0 traffic lights**.
- Runtime wiring is generic (`src/world/streaming.ts:10` import, `:97` `buildStreetFurniture`, `:107` `furnitureStats`, `:113` dispose); there is no other traffic-light module. Searches of `src/` for `traffic light`, `TrafficLight`, `trafficSignals`, `signal head`, `светофор`, `junction` returned **0 implementation hits**.
- **Tile schema has no place to put signals.** `src/types.ts:5-9` defines `RawTile` as `buildings, roads, water, green, trees` only; a scan of all **1,404** tile JSON files in `public/world/tiles/` found exactly the keys `buildings, green, roads, size, trees, tx, tz, v, water`. `src/types.ts:3` `RawRoad` also has no signal/junction field. `data/processed/stats.json:6-15` counts 1,404 tiles, 479,461 road records, etc., with no traffic-signal count.
- **The signal source data exists but is dropped.** `tools/geo/build_world.py:243-260` is the node handler: it only indexes named nodes into metro and POI search; there is no `highway=traffic_signals` branch and no node-derived signal layer is emitted. `docs/data/MOSCOW_OPEN_DATA.md:55` lists dataset 62059 "Светофорные объекты на улично-дорожной сети" (**4,351 objects**, weekly, hasGeo=true) as available — planning documentation only; no ingestion path exists. Neither source is represented in tiles.
- Related neighbour gap: `src/world/roadMarkings.ts` (role 047) does not exist, so there are also no stop lines/crosswalks at junctions.

### Data counts (measured this review)

- OSM PBF `data/raw/Moscow.osm.pbf` node scan via `.venv/bin/python` + pyosmium: traffic_signals_nodes=5514
crossing_nodes=34290
dirs={'none': 4594, 'forward': 667, 'both': 43, 'backward': 210}
top_tags=[(Tag(k='highway', v='traffic_signals'), 5514), (Tag(k='traffic_signals', v='signal'), 1025), (Tag(k='traffic_signals:direction', v='forward'), 667), (Tag(k='traffic_signals:direction', v='backward'), 210), (Tag(k='crossing', v='traffic_signals'), 98), (Tag(k='button_operated', v='yes'), 58), (Tag(k='traffic_signals:direction', v='both'), 43), (Tag(k='tactile_paving', v='no'), 32), (Tag(k='button_operated', v='no'), 22), (Tag(k='crossing', v='no'), 20), (Tag(k='traffic_signals:sound', v='no'), 17), (Tag(k='traffic_signals', v='traffic_lights'), 15)]
elapsed=30.9. These nodes never reach the tile pipeline.
- 1,404/1,404 tiles scanned: **0** signal records/fields.
- Furniture: **5** instanced families per tile max; **0** traffic-light instances.
- Moscow Open Data: **4,351** documented signal objects; **0** ingested.

## Verdict

**MISSING** (not PARTIAL): there is no partially working signal feature to credit; the acceptance criterion "signal heads appear at selected major junctions" is unmet. Signals are neither extracted nor modelled nor placed. This is a data-pipeline gap as well as a rendering gap.

## Recommendations (max 3, prioritized)

1. **P1 — Extract signal data into tiles.** In `tools/geo/build_world.py`, add a `highway=traffic_signals` node branch (capture x/z and `traffic_signals:direction` plus nearby road class/width), and/or ingest Moscow Open Data dataset 62059 after its licence is cleared. Extend `RawTile` in `src/types.ts` and the tile validator; regenerate tiles and record counts in `stats.json`. Do not place invented signals.
2. **P1 — Render true signal heads at major junctions.** In `src/world/streetFurniture.ts`, add one instanced family (`street_furniture_signals`, shared geometry/material, deterministic placement capped per tile, e.g. 24–40) with a pole and a three-lens red/amber/green head, attached only to signal records on roads class 0–2. Add a `signals` stat and keep mobile/LOD budgets in mind (currently up to five InstancedMesh draws/tile).
3. **P2 — Prove and document it.** Add a focused test/assertion that a central tile yields N>0 signals (with counts) and one visual spot-check; state honestly that phases are static and not simulated, adding residual limits to `KNOWN_ISSUES.md`.

## Evidence log

- Read `docs/AGENT_BRIEF.md`, `CHECKPOINT.md`, `src/world/streetFurniture.ts` (669 lines), `src/types.ts`, `src/world/streaming.ts` (relevant range), `tools/geo/build_world.py` (node handler), `data/processed/stats.json`, `docs/data/MOSCOW_OPEN_DATA.md:55`.
- Searches: repo-wide grep for signal/traffic-light/Cyrillic terms (13 hits: only registry/tasks/docs, 0 code); scan of 1,404 tile schemas via python3; pyosmium node count on the source PBF (above).
- Tests: **none run** (no code changed; no browser/Playwright used).
