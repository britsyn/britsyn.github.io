# 051 — Bus Stops and Public Transport Infrastructure (Streets and Urban Environment)

**Agent:** role-051 · **Date:** 2026-12-22 · **Scope:** whether bus stops / public transport infrastructure exist.
**Verdict: MISSING (bus stops and roadside transit furniture). Adjacent transit: PARTIAL — metro names exist in search only.**

## What I actually verified

### Bus stops / roadside public transport: absent
- `src/world/streetFurniture.ts` — the owned module — contains exactly five prop families: lamps, benches, litter bins, embankment railings, bridge bollards (geometry builders at lines 59–214; collection 406–602; instancing/public API at 631–660). The file header (lines 8–17) lists only those same three categories. Budgets are `MAX_LAMPS 120`, `MAX_BENCHES 48`, `MAX_BINS 32`, `MAX_RAILING_POSTS 160`, `MAX_BOLLARDS 40` (lines 25–29); there is no bus-stop counter or stop budget.
- No bus/tram/trolley/shelter/stop code exists anywhere in `src/` (grep for `bus|shelter|tram|trolley|transport` returned only unrelated CSS/landmark comments). No shelter mesh, stop pole, route sign, timetable or 'А' stop marker is built or instanced. `buildStreetFurniture` returns stats `{lamps,benches,bins,railingPosts,bollards,drawCalls}` only (lines 631, 657–658), and is wired once through streaming (`src/world/streaming.ts:97,107`).
- Tile schema has no transit layer: `RawTile` is `buildings; roads; water; green; trees?` only (`src/types.ts:5–8`). Sampled tile `public/world/tiles/-10_-1.json` has exactly keys `v,tx,tz,size,buildings,roads,water,green,trees`. All 1,404 tiles therefore carry zero stop/platform records; counts: 198,951 buildings / 479,461 road records (`data/processed/stats.json`), with no bus-stop count reported anywhere in `stats.json` or the build log.
- The road pipeline deliberately excludes OSM stop nodes: `tools/geo/roads.py:38` skips `bus_stop` and `street_lamp`. (`busway` is only a road class, `roads.py:30`; it is pavement, not a stop.)
- Search has no bus/tram stop entries: `public/world/search.json` kinds are metro 443, street 2,458, building 551, water 251, poi 847, park 450 (also `data/processed/stats.json:150–159`). No kind `bus_stop`/`tram_stop`; no stop IDs.

### Adjacent public transport: metro is searchable only, not rendered
- 443 named metro stations are in search: `data/processed/stats.json:150–159` (search `byKind.metro = 443`); sample `public/world/search.json` entries have `k:"metro"`, e.g. Aeroport / Аэропорт. Built by `tools/geo/build_world.py:131–140` (`is_metro_station_tags`) and added as search kind metro at lines 877–880.
- There is no metro/transit rendering: `grep -n metro src` gives only 3 hits — two landmark blurbs (`src/data/landmarks.ts:16,23`) and a UI label map `metro: 'метро'` (`src/ui/ui.ts:33`). `src/world/metroMarkers.ts` does not exist; no red M marker, entrance, station name or any other 3D public-transport feature exists. The 443 stations are usable only as search/teleport destinations.
- OSM transit POI scoring exists for `amenity=bus_station` (`build_world.py:83`), `railway=tram_stop`/`station`/`halt` (line 105) and `public_transport=station` (lines 161–162), but these only feed generic `poi` search entries (847), not stop geometry, platforms or buses.

## Verdict
- **Bus stops / roadside public transport infrastructure: MISSING.** Role-051 acceptance (AGENTS.md: 'Selected stops visually distinct and placed on roadside') is unmet: 0 bus-stop objects, 0 stop records in tiles, 0 transit geometry in `streetFurniture.ts`.
- **Public transport infrastructure overall: PARTIAL** — searchable metro station names (443) only; no rendered metro markers or entrances, no tram/bus stops, no routes/timetables.

## Prioritized recommendations
1. **Add data + schema for stops (P0).** Emit an OSM `highway=bus_stop` / `public_transport=platform` layer into tiles (new `RawStop`/`transit` field, extend `RawTile`), with counts added to `stats.json`; reserve a stop budget and report it per tile. The build currently drops these nodes at `roads.py:38`.
2. **Model and place stop furniture in `streetFurniture.ts` (P1).** One new instanced kit (shelter canopy + bench + ad panel + route sign pole and 'А' stop marker; optional tram stop), placed roadside at `width/2 + ~2 m` with terrain height and road-tangent yaw, deterministic per-tile cap (e.g. 8–12), and added to `StreetFurnitureStats`. Wire it through the existing `buildStreetFurniture`/`disposeStreetFurniture` path; add one counter test or stats assertion for zero-stop tiles.
3. **Surface public transport in the world/UI (P2).** Render metro entrances/red M markers for the 443 station records (role 52's `metroMarkers.ts` is currently missing) or at minimum localise them in search/UI; add a 'транспорт' search kind and show nearest stop on the HUD/minimap when the new stop layer lands. If time is short, an interim deterministic set of 20–50 stops along class 0–3 roads with one reusable shelter is enough to satisfy 'selected stops visually distinct and placed on roadside'.

## Evidence / commands
- Read: `docs/AGENT_BRIEF.md`, `CHECKPOINT.md`, `src/world/streetFurniture.ts` (full), `tools/geo/build_world.py:70–210`, `src/types.ts` (RawTile), `data/processed/stats.json`, `data/processed/build_world.log`, sample tile and search entries.
- Ran: grep bus/shelter/tram/transport across `src` and `tools`; node counts on `public/world/search.json` and `data/processed/stats.json`; tile key inspection; `grep -rn buildStreetFurniture src`; checked `src/world/*metro*` (none), `data/raw` (Moscow.osm.pbf exists), pyosmium unavailable so no independent PBF recount.
- Not run: no build, no tests, no browser/Playwright (per instruction). No source files edited; only this report is written.
