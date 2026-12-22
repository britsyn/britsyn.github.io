# 048 — Russian Traffic Signs — gap review

Date: 2026-12-22. Scope: role 048 / BM-048 «Russian Traffic Signs» — acceptance: «Yield/pedestrian/priority signs use Russian forms, no copyrighted art.»
Mode: static inspection of source, assets, tile schema, pipeline and ledger. No browser/Playwright run, no build, no source edits.

## Verdict: MISSING

No Russian traffic signs exist in source, assets or tile data. There is no sign geometry, texture, placement code, sign field in the tile schema, or sign-relevant input in the geo pipeline. The street-furniture pipeline is wired and runs, but it builds only five unrelated furniture families.

## What is actually implemented (evidence)

- `src/world/streetFurniture.ts` is the roster-owned module. Its header (lines 8–17) lists exactly five families: double-arm lamps, benches, litter bins, embankment railings, bridge bollards. Budgets at lines 25–29 are `MAX_LAMPS`, `MAX_BENCHES`, `MAX_BINS`, `MAX_RAILING_POSTS`, `MAX_BOLLARDS` — no sign budget. `buildStreetFurniture()` (lines 633–660) adds exactly five `InstancedMesh`es: lamps (651), benches (652), bins (653), railings (654), bollards (655); its `StreetFurnitureStats` (631, 657–658) has no sign counter.
- The only `sign` identifier in that file is local arithmetic — `const sign = rng() < 0.5 ? -1 : 1` at lines 500–502 for bin offset. A repo grep for `traffic sign|дорожн|signs.svg|streetSigns|trafficLight|traffic light|светофор|bus stop|остановк|yield|priority` finds no sign geometry/material/placement code (only `priority` in the unrelated traffic.ts vehicle sorter and the data-doc rows noted below).
- Assets: `public/` contains only `favicon.svg` and `world/`. There is no `public/textures/` directory, so the roster-owned `public/textures/signs.svg` is absent. `find dist -iname '*sign*'` returns nothing. No source loads a sign texture (texture creation in `src/render/facadeMaterials.ts` and `src/world/streetLabels.ts` is facades and street-name labels only).
- Data schema: `src/types.ts:3` `RawRoad = { p, c, w, n?, b? }`; `RawTile` (lines 6–11) has `buildings, roads, water, green, trees` only — no POIs or sign records. A sampled tile `public/world/tiles/-2_-16.json` has exactly `['v','tx','tz','size','buildings','roads','water','green','trees']`.
- Pipeline input: grep for `give_way|traffic_sign|traffic_signals|crossing|traffic_calming|maxspeed` in `tools/geo/*.py` returns 0 hits — sign-relevant OSM nodes/tags are not read or emitted. `docs/data/MOSCOW_OPEN_DATA.md:55` documents traffic-signal objects (62059) and `:52` lane priority, but no road-sign dataset is documented (`grep 'знак'` = 0 hits). So no georeferenced sign source exists in the repo.
- Integration is live: `buildStreetFurniture` is imported at `src/world/streaming.ts:10` and called per tile at `src/world/streaming.ts:97`. Existing audit `docs/agent-reports/078-instancing-audit.md:28` enumerates the same five families only. Ledger: `TASKS.md:54` shows BM-048 `planned`; `TASKS.json` BM-048 has `integration_status: not_started`, `test_results: "assigned; awaiting dependency"`. No earlier 048 report existed.

## Counts

| Measure | Value |
|---|---|
| Tiles built with street furniture | 1404 (`data/processed/stats.json:1`; pipeline from `src/world/streaming.ts:97`) |
| Road records available for placement | 479,461 (`data/processed/stats.json:1`) |
| Traffic-sign instances / placements | 0 |
| Traffic-sign mesh or geometry families | 0 (of 5 furniture families) |
| Tiles with sign records | 0 / 1404 |
| Sign texture/atlas files | 0 (`public/textures/` missing) |
| Sign-specific source references | 0 |
| Sign fields in tile schema | 0 |
| Sign-relevant OSM tag reads in pipeline | 0 |

## Caveats

- This is a static audit only: no runtime screenshot or browser check was performed, so I do not claim visual absence beyond what code/assets/data show. The code path is deterministic and contains no sign generation, so no runtime check could make signs appear.
- Adjacent roles 049 (traffic lights) and 051 (bus stops) also show no implementation in this module; that is their scope, noted only for context.

## Recommendations (prioritized)

1. **P0 — Implement a minimal original Russian sign set and integrate it into `streetFurniture`.** Add a sixth `InstancedMesh` family (one shared material/geometry or small atlas) for at least the acceptance trio: 2.4 «Уступите дорогу» (inverted white triangle, red border), 5.19.1/5.19.2 «Пешеходный переход» (blue square, white triangle + walking figure), 2.1 «Главная дорога» (yellow diamond, white border). Draw shapes/colors procedurally (CanvasTexture/SVG) as original art; add a per-tile placement budget (e.g. 24–48), deterministic road-approach stations, right-side offset, and `signs` in `StreetFurnitureStats` (lines 631, 657–658).
2. **P1 — Secure real placement input before wide rollout.** Extend the tile schema/pipeline with a compact `signs` array (`type, x, z, yaw`) sourced from OSM nodes (`highway=give_way`, `highway=stop`, `highway=traffic_signals`, `crossing=*`, `maxspeed`) or a licensed Moscow open-data road-sign dataset (none documented today), and validate it. If no source is licensed/parsed, label signs explicitly as procedural set-dressing, not geodata.
3. **P2 — Add acceptance evidence and asset hygiene.** Add a Node/unit test on a central tile asserting signs > 0 and the Russian form catalogue (inverted triangle / diamond / blue square), add a sign entry to `ASSET_LICENSES.md` (original artwork), and reconcile the TASKS-owned `public/textures/signs.svg` path (create it or change ownership/path if procedural).
