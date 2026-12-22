# BIKE MOSCOW

**Москва с высоты седла.** An original browser-based 3D Moscow you can fly over, drop into and ride on a bicycle — no install, no registration.

**Live:** <https://britsyn.github.io/>

## What this is

A playable, data-driven vertical slice of central Moscow on top of a full 1,404-tile Moscow OSM extract. Fly over the Kremlin in the opening aerial shot, pick a place, land on a bicycle and ride through real streets, across bridges, along embankments and through courtyards. Landmark silhouettes are original procedural models — not copied assets and not survey reconstructions.

## What works

- Opening 3D flyover around Red Square, Kremlin and Zaryadye, then place picker with 13 built-in starts and search over 5,000 OSM names.
- Landing transition, HUD, first/third-person view, URL-shareable location (`lat`, `lon`, `h`, `view`).
- Bicycle physics: throttle, coasting, braking, sprint, steering, lean, slope; collisions against buildings, water and bridges; `R` recovery.
- Streaming 1024 m world tiles around the rider (5×5 at normal quality; 3×3 at `?quality=low`), generated streets, sidewalks, lane dashes, water, parks, trees, roofs, façades, Russian street labels, lamps, benches, railings, traffic and pedestrians.
- 14 original landmark kinds, including Saint Basil's, the Kremlin, GUM, Christ the Saviour, Bolshoi, MSU, Moscow City, VDNKh, Ostankino and Luzhniki.
- Day, golden hour and night presets; procedurally generated city ambience, wind, birds, freewheel and bell audio.
- Minimap, city overview map, place search, minimalist Russian UI, mobile touch controls, share-by-URL.
- **Bike route planner:** Esc → «Построить маршрут» → choose a place. A* over a 249,944-node citywide bike-weighted graph returns distance and a route line on the minimap and city map, plus a route chip. It is waypoint guidance, not turn-by-turn navigation.

## Run it

```bash
npm install
npm run dev        # http://localhost:5173
npm run build      # tsc --noEmit + Vite production build → dist/
npm run preview    # http://localhost:4173
npm test           # 32 unit tests (tsx + node:test)
```

Useful URL parameters: `?quality=low` (light mode for software WebGL / fast QA), `?time=golden|night`, `?view=first|third`, and `?lat=55.75373&lon=37.62076&h=180`.

## Controls

`W A S D` / arrows — ride and steer · mouse — look · `Space` — brake · `Shift` — sprint · `F` — first/third person · `M` — map · `R` — recover to a safe spot · `Esc` — menu · `B` — bell.

On touch devices a joystick, brake and **R · с места** button appear; swipe the city to look around.

## Data, accuracy and licensing

- OpenStreetMap Moscow extract (BBBike, ODbL): 198,951 buildings, 479,461 road records, 2,548 water polygons, 86,566 green areas in 1,404 tiles; 0 validation errors.
- SRTM 1-arc-second elevation (NASA, public domain): 257×257 resampled field, 108.4–260.5 m.
- Heights: 3,085 measured OSM heights (1.55%); 101,183 levels-derived; 94,683 deterministic fallback. 1.55% measured is an honest limitation, not hidden. Building holes are dropped; `tunnel=yes` roads are omitted.
- Routing graph: `tools/geo/build_routing.py` → `public/world/routing.json` (11.5 MB, lazy-loaded): 249,944 nodes / 261,673 undirected edges in the largest connected component, classes 0–5,7,8,10 weighted for cycling. `tests/routing.test.ts` checks A* across five city destinations.
- Coverage is the whole BBBike Moscow extract bbox, snapped to whole 1024 m tiles (1,472.2 km²). The boundary is declared as that tile extent, not a cadastral MKAD polygon. `node tools/qa/coverage-audit.mjs` (→ [docs/COVERAGE.md](docs/COVERAGE.md)) confirms all 922 MKAD-named road records (3,353 vertices) lie inside it with at least 1,046 m margin. `geography-check` is 14/14 after fixing the two out-of-extent search rows at source.
- All 3D landmark models, facade textures, UI graphics and audio are original/procedural code. No map tiles, photos, or third-party models are shipped.
- Data provenance: [DATA_SOURCES.md](DATA_SOURCES.md), [ASSET_LICENSES.md](ASSET_LICENSES.md), [public/world/attribution.txt](public/world/attribution.txt).

## Status and honesty

**Release acceptance: PASS — definition of done met (6/6 gates), with residual caveats** (re-checked 2026-12-22 16:35). Independent final evaluation: **PASS WITH CAVEATS, 7.5/10**. See [docs/ACCEPTANCE.md](docs/ACCEPTANCE.md), [docs/FINAL_EVALUATION.md](docs/FINAL_EVALUATION.md) and [docs/agent-reports/005-acceptance.md](docs/agent-reports/005-acceptance.md).

Residual caveats: real mid-range GPUs and real phones have not been measured. On Apple M2 via ANGLE Metal, 3×10 s idle samples give 59.98 / 60.03 / 60.05 FPS (desktop default / low / mobile-emulated), but after 20 s of movement they fall to 56.22 / 55.75 / 52.98 with one 200–417 ms tile-streaming hitch. SwiftShader is 0.1–4 FPS and is not a benchmark. Route planning is waypoint guidance (line + distance chip), with no turn-by-turn or rerouting. Seam mismatches, partial landmark fidelity, 1.55% measured heights, and P2/P3 polish remain.

Performance numbers are in [BENCHMARKS.md](BENCHMARKS.md) only when actually measured. Reported counts are evidence from scripts in [tools/qa](tools/qa).

## Repository map

- [src/main.ts](src/main.ts) — wiring, streaming, input, landing and frame loop
- [src/world](src/world) — terrain, tile geometry, streaming, landmark models, bike, traffic, street furniture, labels
- [src/gameplay](src/gameplay) — physics, camera, collisions, input, flyover, landing
- [src/render](src/render) — sky, water, atmosphere, facade materials
- [src/ui](src/ui) — cover, HUD, modals, minimap, touch controls
- [tools/geo](tools/geo) — reproducible OSM+SRTM world pipeline
- [tests](tests) — coordinate, collision, bicycle-physics, routing and streaming tests (32)
- [docs/agent-reports](docs/agent-reports) — per-specialist audits and partial QA reports
- [AGENT_STATUS.md](AGENT_STATUS.md) · [agents/registry.json](agents/registry.json) · [TASKS.json](TASKS.json) — 100-role accountability registry and live execution ledger

## Attribution

Map data © OpenStreetMap contributors, available under the Open Database License (ODbL). SRTM elevation: NASA/USGS, public domain. Three.js: MIT. BIKE MOSCOW is an independent, non-commercial project.