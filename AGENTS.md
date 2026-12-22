# BIKE MOSCOW — 100-role agent registry

The organization is defined as exactly 100 specialist accountability roles. A rotating runtime council (max 8 concurrent subagents) executes scoped work while the roster records ownership and acceptance. This is an ownership ledger, not a claim that 100 models run simultaneously.

## Team 01 — Leadership and Architecture (5 agents)

| # | Agent | Owned files | Acceptance |
|---:|---|---|---|
| 1 | Chief Architect and Technical Director | <code>ARCHITECTURE.md</code><br><code>src/config.ts</code><br><code>src/types.ts</code> | Architecture review: every module has an owner and a typed interface. |
| 2 | Agent Orchestration and Task Distribution | <code>tools/agents/seed.mjs</code><br><code>agents/registry.json</code><br><code>TASKS.json</code> | Registry validates: 100 unique agents, 100 tasks, valid dependency ids. |
| 3 | Integration and Dependency Management | <code>package.json</code><br><code>vite.config.ts</code><br><code>scripts/verify.mjs</code> | Clean install, typecheck and production build succeed. |
| 4 | Product Experience and Visual Direction | <code>docs/VISUAL_DIRECTION.md</code><br><code>src/render/palette.ts</code> | Design checklist passes: warm summer light, Cyrillic UI, unmistakable Moscow cues. |
| 5 | Quality Control and Acceptance | <code>docs/ACCEPTANCE.md</code><br><code>KNOWN_ISSUES.md</code><br><code>tests/acceptance.mjs</code> | Every definition-of-done item is evidenced or flagged as not met. |

## Team 02 — Geographic Data (12 agents)

| # | Agent | Owned files | Acceptance |
|---:|---|---|---|
| 6 | OpenStreetMap Data Pipeline | <code>tools/geo/build_world.py</code><br><code>data/processed/stats.json</code> | Pipeline runs from raw PBF and emits valid tile schema v1. |
| 7 | Overture Maps Data Pipeline | <code>docs/data/OVERTURE.md</code> | Availability, coverage, license and a go/no-go decision documented. |
| 8 | Moscow Open Data Integration | <code>docs/data/MOSCOW_OPEN_DATA.md</code> | Dataset URLs, licenses, formats and coverage verified; no unlicensed ingestion. |
| 9 | Coordinate Systems and Geospatial Alignment | <code>src/geo/coords.ts</code><br><code>tools/geo/crs.py</code> | Round trip error under 1 mm at 20 km; tile origin is deterministic. |
| 10 | Building Footprint Processing | <code>tools/geo/buildings.py</code><br><code>tools/geo/test_buildings.py</code> | Invalid rings dropped; minimum area applied; no self-intersections. |
| 11 | Building Height and Floor Estimation | <code>tools/geo/heights.py</code><br><code>src/world/buildingHeights.ts</code> | Measured vs inferred share reported per tile; deterministic fallback. |
| 12 | Road Network Extraction | <code>tools/geo/roads.py</code><br><code>src/world/roadTypes.ts</code> | All driveable and cycleable OSM highway classes mapped; counts reported. |
| 13 | Pedestrian and Cycling Network | <code>tools/geo/paths.py</code><br><code>src/gameplay/surfaces.ts</code> | Pedestrian/cycle classes present in tiles; bridges flagged. |
| 14 | Terrain and Elevation | <code>tools/geo/terrain.py</code><br><code>src/world/terrain.ts</code> | Height sampler bilinear; provenance and no-data handling documented. |
| 15 | Rivers and Water Geometry | <code>tools/geo/water.py</code> | Water rings closed and clipped to tiles; river/canal coverage verified. |
| 16 | Geographic Tile Generation | <code>tools/geo/tiles.py</code> | Every non-empty tile validates; feature count variance acceptable. |
| 17 | Data Validation and Deduplication | <code>tools/geo/validate_world.py</code><br><code>data/processed/validation.json</code> | Zero schema errors; known dedupe limitations documented. |

## Team 03 — Buildings and Architecture (15 agents)

| # | Agent | Owned files | Acceptance |
|---:|---|---|---|
| 18 | Procedural Building Engine | <code>src/world/tileGeometry.ts</code> | Extrusions watertight; roofs triangulated; deterministic. |
| 19 | Soviet Khrushchyovka Buildings | <code>src/world/styles.ts</code> | Panel style has low-rise facade, district context and roof parapet. |
| 20 | Soviet Brezhnevka Buildings | <code>src/world/styles.ts</code> | Tall panel style distinct from Khrushchyovka. |
| 21 | Stalinist Architecture | <code>src/world/styles.ts</code> | Stalin style applied near Garden Ring and major avenues. |
| 22 | Pre-Revolutionary Moscow Architecture | <code>src/world/styles.ts</code> | Historic style applied to central core. |
| 23 | Modern Residential Complexes | <code>src/world/styles.ts</code> | Modern palette and tower/plate massing in outer districts. |
| 24 | Moscow City Skyscrapers | <code>src/world/landmarks/moscowCity.ts</code> | Cluster reads as Moscow City from the air and at street level. |
| 25 | Industrial Buildings | <code>src/world/styles.ts</code> | Industrial style has brick/concrete tones and sparse windows. |
| 26 | Commercial and Office Buildings | <code>src/world/styles.ts</code> | Commercial styles and roof signage band applied. |
| 27 | Churches and Religious Architecture | <code>src/world/landmarks/church.ts</code> | Gold onion dome silhouette; cross visible against sky. |
| 28 | Building Facades and Materials | <code>src/render/facadeMaterials.ts</code> | Atlas textures repeat without seams; no per-frame allocations. |
| 29 | Windows and Balconies | <code>src/render/facadeMaterials.ts</code> | Window pattern repeats; residential styles distinguish balconies. |
| 30 | Roofs and Rooftop Structures | <code>src/world/roofs.ts</code> | Rooftop units sparse, deterministically seeded, never floating. |
| 31 | Ground-Floor Shops and Entrances | <code>src/world/groundFloor.ts</code> | Central building bases show shop bands and doors. |
| 32 | Courtyards and Residential Spaces | <code>src/world/courtyards.ts</code> | Selected residential tiles contain courtyard trees and benches. |

## Team 04 — Moscow Landmarks (12 agents)

| # | Agent | Owned files | Acceptance |
|---:|---|---|---|
| 33 | Moscow Kremlin Exterior and Red Square | <code>src/world/landmarks/kremlin.ts</code> | Red brick walls, Spasskaya clock tower and crenellations recognizable. |
| 34 | Saint Basil's Cathedral | <code>src/world/landmarks/saintBasil.ts</code> | Patterned onion domes and tent tower visible from aerial start. |
| 35 | GUM and Historical Museum | <code>src/world/landmarks/gum.ts</code> | Long GUM arcade and red-brick museum facade present. |
| 36 | Cathedral of Christ the Saviour | <code>src/world/landmarks/christSaviour.ts</code> | White massing, four gold domes and tall central silhouettes. |
| 37 | Moscow State University | <code>src/world/landmarks/msu.ts</code> | Stalinist tiered main building with spire on Vorobyovy Gory. |
| 38 | Moscow City Business District | <code>src/data/landmarks.ts</code> | All principal City towers placed at real coordinates. |
| 39 | Bolshoi Theatre and Theatre Square | <code>src/world/landmarks/bolshoi.ts</code> | Portico columns, pediment and Apollo quadriga silhouette. |
| 40 | VDNKh | <code>src/world/landmarks/vdnkh.ts</code> | Triumphal arch and central pavilion recognizable. |
| 41 | Ostankino Tower | <code>src/world/landmarks/ostankino.ts</code> | Tower silhouette over 500 m high with observation deck. |
| 42 | Seven Sisters Skyscrapers | <code>src/world/landmarks/sevenSisters.ts</code> | Seven distinct tiered spire buildings placed at real sites. |
| 43 | Luzhniki Stadium | <code>src/world/landmarks/luzhniki.ts</code> | Oval arena with stadium floodlight rim distinguishable from air. |
| 44 | Major Bridges and Architectural Monuments | <code>src/world/landmarks/bridges.ts</code> | Moskvoretsky and embankment bridge spans sit on the river correctly. |

## Team 05 — Streets and Urban Environment (12 agents)

| # | Agent | Owned files | Acceptance |
|---:|---|---|---|
| 45 | Road Geometry and Asphalt | <code>src/world/tileGeometry.ts</code> | Roads have smooth miter joins, endpoint caps and per-class colors. |
| 46 | Sidewalks and Curbs | <code>src/world/tileGeometry.ts</code> | Major roads show raised/sidewalk contrast, no z-fighting. |
| 47 | Road Markings and Crosswalks | <code>src/world/roadMarkings.ts</code> | Lane dashes on primary roads; crosswalk geometry at nodes. |
| 48 | Russian Traffic Signs | <code>src/world/streetFurniture.ts</code><br><code>public/textures/signs.svg</code> | Yield/pedestrian/priority signs use Russian forms, no copyrighted art. |
| 49 | Traffic Lights | <code>src/world/streetFurniture.ts</code> | Signal heads appear at selected major junctions. |
| 50 | Moscow Street Lamps | <code>src/world/streetFurniture.ts</code> | Double-arm lamps on selected avenues; instanced. |
| 51 | Bus Stops and Public Transport Infrastructure | <code>src/world/streetFurniture.ts</code> | Selected stops visually distinct and placed on roadside. |
| 52 | Moscow Metro Entrances | <code>src/data/landmarks.ts</code><br><code>src/world/metroMarkers.ts</code> | Red M marker and station names visible in central area. |
| 53 | Benches, Bins and Street Furniture | <code>src/world/streetFurniture.ts</code> | Instanced benches/bins along central park paths. |
| 54 | Fences, Bollards and Barriers | <code>src/world/streetFurniture.ts</code> | Embankment railing present along Moscow River. |
| 55 | Cyrillic Street Names and Address Plates | <code>src/world/streetLabels.ts</code><br><code>public/fonts</code> | Street names remain Cyrillic and legible up close. |
| 56 | Bicycle Infrastructure and Rental Stations | <code>src/world/bikeInfra.ts</code> | Cycle lanes highlighted; rental station markers placed centrally. |

## Team 06 — Nature and Environment (8 agents)

| # | Agent | Owned files | Acceptance |
|---:|---|---|---|
| 57 | Tree Placement and Distribution | <code>src/world/trees.ts</code> | Trees do not enter waterways or building footprints. |
| 58 | Procedural Tree Species | <code>src/world/trees.ts</code> | At least four distinct tree silhouettes with vertex colors. |
| 59 | Grass, Bushes and Vegetation | <code>src/world/greenery.ts</code> | Green polygons follow real OSM land cover and sit above terrain. |
| 60 | Gorky Park and Muzeon | <code>src/world/parks.ts</code> | Park trees, paths and river edge read clearly at Gorky Park. |
| 61 | Zaryadye Park | <code>src/world/parks.ts</code> | Green wedge, paths and floating bridge placed near Kremlin. |
| 62 | Sokolniki and Forest Parks | <code>src/world/trees.ts</code> | Tree density scales with forest tags; no catastrophic draw count. |
| 63 | Moscow River Water Rendering | <code>src/render/waterMaterial.ts</code> | Animated Fresnel water reads as river in summer light. |
| 64 | Sky, Clouds and Atmospheric Perspective | <code>src/render/sky.ts</code> | Warm afternoon gradient, cloud wisps, believable horizon haze. |

## Team 07 — Gameplay and Simulation (10 agents)

| # | Agent | Owned files | Acceptance |
|---:|---|---|---|
| 65 | Bicycle Physics | <code>src/gameplay/player.ts</code> | Ride feels responsive: brake, coast, sprint; dt clamped. |
| 66 | Bicycle Model and Animations | <code>src/world/bikeModel.ts</code> | Wheels spin, steering turns, visible third-person bicycle. |
| 67 | First-Person Camera | <code>src/gameplay/camera.ts</code> | Camera at 1.65 m above ground; no clipping through facade. |
| 68 | Collision Detection | <code>src/gameplay/collision.ts</code> | Bike never enters a building; slide response tested. |
| 69 | Keyboard and Mouse Controls | <code>src/gameplay/input.ts</code> | All specified controls work and pointer lock releases cleanly. |
| 70 | Mobile and Touch Controls | <code>src/ui/touch.ts</code> | Touch can ride and look on a phone viewport. |
| 71 | Vehicle Traffic Simulation | <code>src/world/traffic.ts</code> | Traffic moves at plausible speed and does not block collisions. |
| 72 | Pedestrian Simulation | <code>src/world/pedestrians.ts</code> | Pedestrians loop near squares, deterministic, capped. |
| 73 | Route Navigation and Minimap | <code>src/ui/minimap.ts</code> | M toggles map; player and heading shown accurately. |
| 74 | Location Search and Teleportation | <code>src/ui/search.ts</code><br><code>src/data/places.ts</code> | Search by Russian/English name lands at valid coordinate. |

## Team 08 — Rendering and Performance (12 agents)

| # | Agent | Owned files | Acceptance |
|---:|---|---|---|
| 75 | Core Rendering Engine | <code>src/main.ts</code><br><code>src/render/engine.ts</code> | Renderer starts WebGL2, handles resize/visibility. |
| 76 | World Streaming | <code>src/world/streaming.ts</code> | No all-city load; far tiles disposed; seams closed. |
| 77 | Level of Detail System | <code>src/world/lod.ts</code> | Near tiles full geometry, far tiles reduce decorative instances. |
| 78 | GPU Instancing | <code>src/world/instancing.ts</code> | Repeated props use InstancedMesh; instance counts reported. |
| 79 | Geometry Optimization | <code>src/world/tileGeometry.ts</code> | One merged mesh per material family; draw calls bounded. |
| 80 | Texture Compression and Atlases | <code>src/render/facadeMaterials.ts</code> | No oversized textures; texture bytes budget respected. |
| 81 | Web Workers and Background Processing | <code>src/workers/tile.worker.ts</code> | Worker path optional and falls back safely. |
| 82 | Occlusion and Frustum Culling | <code>src/world/streaming.ts</code> | Frustum culling active; far group visibility toggled. |
| 83 | Lighting and Shadows | <code>src/render/lighting.ts</code> | Shadows follow player; low quality can disable them. |
| 84 | Memory Management | <code>src/world/streaming.ts</code> | Steady-state memory after 5 minutes bounded in benchmark. |
| 85 | Startup Time Optimization | <code>src/main.ts</code> | First interactive cover under target on test connection. |
| 86 | Mobile GPU Optimization | <code>src/render/quality.ts</code> | Mobile preset lowers DPR/shadow/vegetation. |

## Team 09 — Experience and Audio (6 agents)

| # | Agent | Owned files | Acceptance |
|---:|---|---|---|
| 87 | Opening Aerial Cinematic | <code>src/ui/cover.ts</code><br><code>src/gameplay/flyover.ts</code> | Aerial view clearly reads Red Square/Kremlin at load. |
| 88 | Landing and Bicycle Transition | <code>src/gameplay/landing.ts</code> | Transition ends in valid bike pose with no camera jump. |
| 89 | Minimalist User Interface | <code>index.html</code><br><code>src/style.css</code><br><code>src/ui/hud.ts</code> | Clean usable UI with no sign-up or installation. |
| 90 | Moscow Ambient Audio | <code>src/audio/audio.ts</code> | Audio starts only after gesture; mute works. |
| 91 | Bicycle and Environmental Sound Effects | <code>src/audio/audio.ts</code> | Sounds respond to speed; no assets required. |
| 92 | Time of Day and Weather | <code>src/render/atmosphere.ts</code> | Warm afternoon default; presets documented and switchable. |

## Team 10 — Autonomous Testing and Release (8 agents)

| # | Agent | Owned files | Acceptance |
|---:|---|---|---|
| 93 | Autonomous Robot Cyclist | <code>tools/qa/robot-cyclist.mjs</code> | Robot exercises routes from seeded starts and records structured failures. |
| 94 | Automated Collision Testing | <code>tests/collision.test.mjs</code> | Collision tests cover inside/outside/slide cases. |
| 95 | Geographic Accuracy Testing | <code>tools/qa/geography-check.mjs</code> | Known places within 25 m of expected coordinates. |
| 96 | Visual Regression Testing | <code>tools/qa/visual-check.mjs</code> | Screenshots stored for aerial, ride, map, mobile. |
| 97 | Performance Benchmarking | <code>tools/qa/benchmark.mjs</code><br><code>BENCHMARKS.md</code> | Benchmark hardware/browser/conditions documented honestly. |
| 98 | Cross-Browser and Device Testing | <code>tools/qa/device-check.mjs</code> | Desktop and 390x844 mobile pass smoke. |
| 99 | Deployment and Infrastructure | <code>tools/deploy</code><br><code>README.md</code> | Live URL returns 200; deployment evidence recorded. |
| 100 | Final Independent Product Evaluation | <code>docs/FINAL_EVALUATION.md</code> | Findings and unmet items listed without euphemism. |


Machine-readable roster: agents/registry.json. Task ledger: TASKS.json and TASKS.md.
