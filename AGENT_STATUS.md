# AGENT_STATUS — live execution dashboard

Updated: 2026-12-22T12:12:53.237Z

## Orchestration facts

- Harness-reported subagent concurrency limit: **100** (live `list_agents` result).
- Active subagents now: **0** ().
- Actual subagent calls launched: **35**; completed: **20**.
- Nested subagents: **supported via shared toolset (confirmed by orchestration-probe 002)**.
- 100-role registry: `agents/registry.json`; task ledger: `TASKS.json`.
- This dashboard separates actual worker execution from the 100-role accountability roster.

## Coverage summary

- lead-active: 2
- completed: 43
- paused: 15
- queued: 40

## Actual subagent calls

| # | Worker | Roles | Status | Deliverable |
|---:|---|---|---|---|
| 1 | geodata | 006, 010, 011, 012, 013, 014, 015, 016, 017 | completed | OSM/SRTM pipeline → public/world tiles, terrain, search, overview, validation |
| 2 | landmarks | 027, 033, 034, 035, 036, 037, 039, 040, 041, 042, 043, 044 | completed | Original procedural 3D landmark models in src/world/landmarks.ts |
| 3 | bike | 066 | completed | Procedural bicycle + rider rig in src/world/bikeModel.ts |
| 4 | audio | 090, 091 | completed | WebAudio city ambience, freewheel, wind, birds, bell in src/audio/audio.ts |
| 5 | atmosphere | 063, 064 | completed | Procedural summer sky + animated water shader in src/render/sky.ts, waterMaterial.ts |
| 6 | orchestration-probe | 002 | completed | docs/agent-reports/002-orchestration.md — registry/capacity audit |
| 7 | overture-research | 007 | completed | docs/data/OVERTURE.md — verified Overture availability/licence verdict |
| 8 | moscow-open-data | 008 | completed | docs/data/MOSCOW_OPEN_DATA.md — verified data.mos.ru assessment |
| 9 | crs-tests | 009 | completed | tests/coords.test.ts — coordinate system unit tests |
| 10 | touch-controls | 070 | completed | src/ui/touch.ts — mobile joystick, brake, touch-look |
| 11 | traffic | 071 | completed | src/world/traffic.ts — deterministic instanced traffic |
| 12 | pedestrians | 072 | completed | src/world/pedestrians.ts — low-poly walkers on paths |
| 13 | atmosphere-controller | 092 | completed | src/render/atmosphere.ts — lights, fog, three time presets |
| 14 | street-furniture | 050, 053, 054 | completed | src/world/streetFurniture.ts — lamps, benches, railings builder |
| 15 | street-labels | 055 | completed | src/world/streetLabels.ts — Cyrillic street name sprites |
| 16 | collision-tests | 094 | completed | tests/collision.test.ts — building/water/bridge collision tests |
| 17 | player-tests | 065 | completed | tests/player.test.ts — bicycle physics tests |
| 18 | camera-review | 067 | completed | src/gameplay/camera.ts audit/fixes + 067 report |
| 19 | input-review | 069 | completed | src/gameplay/input.ts audit/fixes + 069 report |
| 20 | deployment-scout | 099 | completed | docs/DEPLOYMENT.md — verified public-hosting path |
| 21 | qa-robot-cyclist | 093 | paused | tools/qa/robot-cyclist.mjs + data/qa/robot-cyclist.json — seeded robot rides and failures |
| 22 | qa-geography | 095 | paused | tools/qa/geography-check.mjs + data/qa/geography.json — geography checks |
| 23 | qa-visual | 096 | paused | tools/qa/visual-check.mjs + research/qa/visual/ — baseline captures |
| 24 | qa-performance | 097 | paused | tools/qa/benchmark.mjs + data/benchmarks/first-run.json + BENCHMARKS.md |
| 25 | qa-device | 098 | paused | tools/qa/device-check.mjs + data/qa/device.json — desktop/mobile smoke |
| 26 | integration-audit | 003 | paused | docs/agent-reports/003-integration.md — clean build/test audit |
| 27 | acceptance-qc | 005 | paused | docs/ACCEPTANCE.md + 005-acceptance.md — definition-of-done gate |
| 28 | ui-audit | 089 | paused | docs/agent-reports/089-ui-audit.md — UI/a11y defect list |
| 29 | landmark-spotcheck | 038 | paused | research/qa/landmarks/ + 038-landmark-spotcheck.md |
| 30 | building-spotcheck | 018 | paused | research/qa/018/ + 018-building-audit.md |
| 31 | streaming-audit | 076 | paused | 076-streaming-audit.md (+ tests) — streaming/memory review |
| 32 | instancing-audit | 078 | paused | 078-instancing-audit.md — measured draw-call audit |
| 33 | mobile-gpu-audit | 086 | paused | 086-mobile-gpu-audit.md — mobile quality path review |
| 34 | opening-review | 087 | paused | 087-opening-review.md — cover flyover review |
| 35 | landing-review | 088 | paused | 088-landing-review.md — landing timing/race review |

## Queue (scoped, next actual subagent calls)

- 001 Chief Architect and Technical Director
- 003 Integration and Dependency Management
- 004 Product Experience and Visual Direction
- 005 Quality Control and Acceptance
- 018 Procedural Building Engine
- 019 Soviet Khrushchyovka Buildings
- 020 Soviet Brezhnevka Buildings
- 021 Stalinist Architecture
- 022 Pre-Revolutionary Moscow Architecture
- 023 Modern Residential Complexes
- 024 Moscow City Skyscrapers
- 025 Industrial Buildings
- 026 Commercial and Office Buildings
- 028 Building Facades and Materials
- 029 Windows and Balconies
- 030 Roofs and Rooftop Structures
- 031 Ground-Floor Shops and Entrances
- 032 Courtyards and Residential Spaces
- 038 Moscow City Business District
- 045 Road Geometry and Asphalt
- 046 Sidewalks and Curbs
- 047 Road Markings and Crosswalks
- 048 Russian Traffic Signs
- 049 Traffic Lights
- 051 Bus Stops and Public Transport Infrastructure
- 052 Moscow Metro Entrances
- 056 Bicycle Infrastructure and Rental Stations
- 057 Tree Placement and Distribution
- 058 Procedural Tree Species
- 059 Grass, Bushes and Vegetation
- 060 Gorky Park and Muzeon
- 061 Zaryadye Park
- 062 Sokolniki and Forest Parks
- 068 Collision Detection
- 073 Route Navigation and Minimap
- 074 Location Search and Teleportation
- 075 Core Rendering Engine
- 076 World Streaming
- 077 Level of Detail System
- 078 GPU Instancing
- 079 Geometry Optimization
- 080 Texture Compression and Atlases
- 081 Web Workers and Background Processing
- 082 Occlusion and Frustum Culling
- 083 Lighting and Shadows
- 084 Memory Management
- 085 Startup Time Optimization
- 086 Mobile GPU Optimization
- 087 Opening Aerial Cinematic
- 088 Landing and Bicycle Transition
- 089 Minimalist User Interface
- 093 Autonomous Robot Cyclist
- 095 Geographic Accuracy Testing
- 096 Visual Regression Testing
- 097 Performance Benchmarking
- 098 Cross-Browser and Device Testing
- 100 Final Independent Product Evaluation

## All 100 assignments

| ID | Specialist role | Team | Worker | Status | Progress | Deliverable |
|---|---|---|---|---|---|---|
| 001 | Chief Architect and Technical Director | Leadership and Architecture | lead | lead-active | lead integration | Architecture review: every module has an owner and a typed interface |
| 002 | Agent Orchestration and Task Distribution | Leadership and Architecture | orchestration-probe | completed | delivered | docs/agent-reports/002-orchestration.md — registry/capacity audit |
| 003 | Integration and Dependency Management | Leadership and Architecture | integration-audit | paused | executing | docs/agent-reports/003-integration.md — clean build/test audit |
| 004 | Product Experience and Visual Direction | Leadership and Architecture | lead | lead-active | lead integration | Design checklist passes: warm summer light, Cyrillic UI, unmistakable Moscow cues |
| 005 | Quality Control and Acceptance | Leadership and Architecture | acceptance-qc | paused | executing | docs/ACCEPTANCE.md + 005-acceptance.md — definition-of-done gate |
| 006 | OpenStreetMap Data Pipeline | Geographic Data | geodata | completed | delivered | OSM/SRTM pipeline → public/world tiles, terrain, search, overview, validation |
| 007 | Overture Maps Data Pipeline | Geographic Data | overture-research | completed | delivered | docs/data/OVERTURE.md — verified Overture availability/licence verdict |
| 008 | Moscow Open Data Integration | Geographic Data | moscow-open-data | completed | delivered | docs/data/MOSCOW_OPEN_DATA.md — verified data.mos.ru assessment |
| 009 | Coordinate Systems and Geospatial Alignment | Geographic Data | crs-tests | completed | delivered | tests/coords.test.ts — coordinate system unit tests |
| 010 | Building Footprint Processing | Geographic Data | geodata | completed | delivered | OSM/SRTM pipeline → public/world tiles, terrain, search, overview, validation |
| 011 | Building Height and Floor Estimation | Geographic Data | geodata | completed | delivered | OSM/SRTM pipeline → public/world tiles, terrain, search, overview, validation |
| 012 | Road Network Extraction | Geographic Data | geodata | completed | delivered | OSM/SRTM pipeline → public/world tiles, terrain, search, overview, validation |
| 013 | Pedestrian and Cycling Network | Geographic Data | geodata | completed | delivered | OSM/SRTM pipeline → public/world tiles, terrain, search, overview, validation |
| 014 | Terrain and Elevation | Geographic Data | geodata | completed | delivered | OSM/SRTM pipeline → public/world tiles, terrain, search, overview, validation |
| 015 | Rivers and Water Geometry | Geographic Data | geodata | completed | delivered | OSM/SRTM pipeline → public/world tiles, terrain, search, overview, validation |
| 016 | Geographic Tile Generation | Geographic Data | geodata | completed | delivered | OSM/SRTM pipeline → public/world tiles, terrain, search, overview, validation |
| 017 | Data Validation and Deduplication | Geographic Data | geodata | completed | delivered | OSM/SRTM pipeline → public/world tiles, terrain, search, overview, validation |
| 018 | Procedural Building Engine | Buildings and Architecture | building-spotcheck | paused | executing | research/qa/018/ + 018-building-audit.md |
| 019 | Soviet Khrushchyovka Buildings | Buildings and Architecture | — | queued | in next wave | Panel style has low-rise facade, district context and roof parapet |
| 020 | Soviet Brezhnevka Buildings | Buildings and Architecture | — | queued | in next wave | Tall panel style distinct from Khrushchyovka |
| 021 | Stalinist Architecture | Buildings and Architecture | — | queued | in next wave | Stalin style applied near Garden Ring and major avenues |
| 022 | Pre-Revolutionary Moscow Architecture | Buildings and Architecture | — | queued | in next wave | Historic style applied to central core |
| 023 | Modern Residential Complexes | Buildings and Architecture | — | queued | in next wave | Modern palette and tower/plate massing in outer districts |
| 024 | Moscow City Skyscrapers | Buildings and Architecture | — | queued | in next wave | Cluster reads as Moscow City from the air and at street level |
| 025 | Industrial Buildings | Buildings and Architecture | — | queued | in next wave | Industrial style has brick/concrete tones and sparse windows |
| 026 | Commercial and Office Buildings | Buildings and Architecture | — | queued | in next wave | Commercial styles and roof signage band applied |
| 027 | Churches and Religious Architecture | Buildings and Architecture | landmarks | completed | delivered | Original procedural 3D landmark models in src/world/landmarks.ts |
| 028 | Building Facades and Materials | Buildings and Architecture | — | queued | in next wave | Atlas textures repeat without seams; no per-frame allocations |
| 029 | Windows and Balconies | Buildings and Architecture | — | queued | in next wave | Window pattern repeats; residential styles distinguish balconies |
| 030 | Roofs and Rooftop Structures | Buildings and Architecture | — | queued | in next wave | Rooftop units sparse, deterministically seeded, never floating |
| 031 | Ground-Floor Shops and Entrances | Buildings and Architecture | — | queued | in next wave | Central building bases show shop bands and doors |
| 032 | Courtyards and Residential Spaces | Buildings and Architecture | — | queued | in next wave | Selected residential tiles contain courtyard trees and benches |
| 033 | Moscow Kremlin Exterior and Red Square | Moscow Landmarks | landmarks | completed | delivered | Original procedural 3D landmark models in src/world/landmarks.ts |
| 034 | Saint Basil's Cathedral | Moscow Landmarks | landmarks | completed | delivered | Original procedural 3D landmark models in src/world/landmarks.ts |
| 035 | GUM and Historical Museum | Moscow Landmarks | landmarks | completed | delivered | Original procedural 3D landmark models in src/world/landmarks.ts |
| 036 | Cathedral of Christ the Saviour | Moscow Landmarks | landmarks | completed | delivered | Original procedural 3D landmark models in src/world/landmarks.ts |
| 037 | Moscow State University | Moscow Landmarks | landmarks | completed | delivered | Original procedural 3D landmark models in src/world/landmarks.ts |
| 038 | Moscow City Business District | Moscow Landmarks | landmark-spotcheck | paused | executing | research/qa/landmarks/ + 038-landmark-spotcheck.md |
| 039 | Bolshoi Theatre and Theatre Square | Moscow Landmarks | landmarks | completed | delivered | Original procedural 3D landmark models in src/world/landmarks.ts |
| 040 | VDNKh | Moscow Landmarks | landmarks | completed | delivered | Original procedural 3D landmark models in src/world/landmarks.ts |
| 041 | Ostankino Tower | Moscow Landmarks | landmarks | completed | delivered | Original procedural 3D landmark models in src/world/landmarks.ts |
| 042 | Seven Sisters Skyscrapers | Moscow Landmarks | landmarks | completed | delivered | Original procedural 3D landmark models in src/world/landmarks.ts |
| 043 | Luzhniki Stadium | Moscow Landmarks | landmarks | completed | delivered | Original procedural 3D landmark models in src/world/landmarks.ts |
| 044 | Major Bridges and Architectural Monuments | Moscow Landmarks | landmarks | completed | delivered | Original procedural 3D landmark models in src/world/landmarks.ts |
| 045 | Road Geometry and Asphalt | Streets and Urban Environment | — | queued | in next wave | Roads have smooth miter joins, endpoint caps and per-class colors |
| 046 | Sidewalks and Curbs | Streets and Urban Environment | — | queued | in next wave | Major roads show raised/sidewalk contrast, no z-fighting |
| 047 | Road Markings and Crosswalks | Streets and Urban Environment | — | queued | in next wave | Lane dashes on primary roads; crosswalk geometry at nodes |
| 048 | Russian Traffic Signs | Streets and Urban Environment | — | queued | in next wave | Yield/pedestrian/priority signs use Russian forms, no copyrighted art |
| 049 | Traffic Lights | Streets and Urban Environment | — | queued | in next wave | Signal heads appear at selected major junctions |
| 050 | Moscow Street Lamps | Streets and Urban Environment | street-furniture | completed | delivered | src/world/streetFurniture.ts — lamps, benches, railings builder |
| 051 | Bus Stops and Public Transport Infrastructure | Streets and Urban Environment | — | queued | in next wave | Selected stops visually distinct and placed on roadside |
| 052 | Moscow Metro Entrances | Streets and Urban Environment | — | queued | in next wave | Red M marker and station names visible in central area |
| 053 | Benches, Bins and Street Furniture | Streets and Urban Environment | street-furniture | completed | delivered | src/world/streetFurniture.ts — lamps, benches, railings builder |
| 054 | Fences, Bollards and Barriers | Streets and Urban Environment | street-furniture | completed | delivered | src/world/streetFurniture.ts — lamps, benches, railings builder |
| 055 | Cyrillic Street Names and Address Plates | Streets and Urban Environment | street-labels | completed | delivered | src/world/streetLabels.ts — Cyrillic street name sprites |
| 056 | Bicycle Infrastructure and Rental Stations | Streets and Urban Environment | — | queued | in next wave | Cycle lanes highlighted; rental station markers placed centrally |
| 057 | Tree Placement and Distribution | Nature and Environment | — | queued | in next wave | Trees do not enter waterways or building footprints |
| 058 | Procedural Tree Species | Nature and Environment | — | queued | in next wave | At least four distinct tree silhouettes with vertex colors |
| 059 | Grass, Bushes and Vegetation | Nature and Environment | — | queued | in next wave | Green polygons follow real OSM land cover and sit above terrain |
| 060 | Gorky Park and Muzeon | Nature and Environment | — | queued | in next wave | Park trees, paths and river edge read clearly at Gorky Park |
| 061 | Zaryadye Park | Nature and Environment | — | queued | in next wave | Green wedge, paths and floating bridge placed near Kremlin |
| 062 | Sokolniki and Forest Parks | Nature and Environment | — | queued | in next wave | Tree density scales with forest tags; no catastrophic draw count |
| 063 | Moscow River Water Rendering | Nature and Environment | atmosphere | completed | delivered | Procedural summer sky + animated water shader in src/render/sky.ts, waterMaterial.ts |
| 064 | Sky, Clouds and Atmospheric Perspective | Nature and Environment | atmosphere | completed | delivered | Procedural summer sky + animated water shader in src/render/sky.ts, waterMaterial.ts |
| 065 | Bicycle Physics | Gameplay and Simulation | player-tests | completed | delivered | tests/player.test.ts — bicycle physics tests |
| 066 | Bicycle Model and Animations | Gameplay and Simulation | bike | completed | delivered | Procedural bicycle + rider rig in src/world/bikeModel.ts |
| 067 | First-Person Camera | Gameplay and Simulation | camera-review | completed | delivered | src/gameplay/camera.ts audit/fixes + 067 report |
| 068 | Collision Detection | Gameplay and Simulation | — | queued | in next wave | Bike never enters a building; slide response tested |
| 069 | Keyboard and Mouse Controls | Gameplay and Simulation | input-review | completed | delivered | src/gameplay/input.ts audit/fixes + 069 report |
| 070 | Mobile and Touch Controls | Gameplay and Simulation | touch-controls | completed | delivered | src/ui/touch.ts — mobile joystick, brake, touch-look |
| 071 | Vehicle Traffic Simulation | Gameplay and Simulation | traffic | completed | delivered | src/world/traffic.ts — deterministic instanced traffic |
| 072 | Pedestrian Simulation | Gameplay and Simulation | pedestrians | completed | delivered | src/world/pedestrians.ts — low-poly walkers on paths |
| 073 | Route Navigation and Minimap | Gameplay and Simulation | — | queued | in next wave | M toggles map; player and heading shown accurately |
| 074 | Location Search and Teleportation | Gameplay and Simulation | — | queued | in next wave | Search by Russian/English name lands at valid coordinate |
| 075 | Core Rendering Engine | Rendering and Performance | — | queued | in next wave | Renderer starts WebGL2, handles resize/visibility |
| 076 | World Streaming | Rendering and Performance | streaming-audit | paused | executing | 076-streaming-audit.md (+ tests) — streaming/memory review |
| 077 | Level of Detail System | Rendering and Performance | — | queued | in next wave | Near tiles full geometry, far tiles reduce decorative instances |
| 078 | GPU Instancing | Rendering and Performance | instancing-audit | paused | executing | 078-instancing-audit.md — measured draw-call audit |
| 079 | Geometry Optimization | Rendering and Performance | — | queued | in next wave | One merged mesh per material family; draw calls bounded |
| 080 | Texture Compression and Atlases | Rendering and Performance | — | queued | in next wave | No oversized textures; texture bytes budget respected |
| 081 | Web Workers and Background Processing | Rendering and Performance | — | queued | in next wave | Worker path optional and falls back safely |
| 082 | Occlusion and Frustum Culling | Rendering and Performance | — | queued | in next wave | Frustum culling active; far group visibility toggled |
| 083 | Lighting and Shadows | Rendering and Performance | — | queued | in next wave | Shadows follow player; low quality can disable them |
| 084 | Memory Management | Rendering and Performance | — | queued | in next wave | Steady-state memory after 5 minutes bounded in benchmark |
| 085 | Startup Time Optimization | Rendering and Performance | — | queued | in next wave | First interactive cover under target on test connection |
| 086 | Mobile GPU Optimization | Rendering and Performance | mobile-gpu-audit | paused | executing | 086-mobile-gpu-audit.md — mobile quality path review |
| 087 | Opening Aerial Cinematic | Experience and Audio | opening-review | paused | executing | 087-opening-review.md — cover flyover review |
| 088 | Landing and Bicycle Transition | Experience and Audio | landing-review | paused | executing | 088-landing-review.md — landing timing/race review |
| 089 | Minimalist User Interface | Experience and Audio | ui-audit | paused | executing | docs/agent-reports/089-ui-audit.md — UI/a11y defect list |
| 090 | Moscow Ambient Audio | Experience and Audio | audio | completed | delivered | WebAudio city ambience, freewheel, wind, birds, bell in src/audio/audio.ts |
| 091 | Bicycle and Environmental Sound Effects | Experience and Audio | audio | completed | delivered | WebAudio city ambience, freewheel, wind, birds, bell in src/audio/audio.ts |
| 092 | Time of Day and Weather | Experience and Audio | atmosphere-controller | completed | delivered | src/render/atmosphere.ts — lights, fog, three time presets |
| 093 | Autonomous Robot Cyclist | Autonomous Testing and Release | qa-robot-cyclist | paused | executing | tools/qa/robot-cyclist.mjs + data/qa/robot-cyclist.json — seeded robot rides and failures |
| 094 | Automated Collision Testing | Autonomous Testing and Release | collision-tests | completed | delivered | tests/collision.test.ts — building/water/bridge collision tests |
| 095 | Geographic Accuracy Testing | Autonomous Testing and Release | qa-geography | paused | executing | tools/qa/geography-check.mjs + data/qa/geography.json — geography checks |
| 096 | Visual Regression Testing | Autonomous Testing and Release | qa-visual | paused | executing | tools/qa/visual-check.mjs + research/qa/visual/ — baseline captures |
| 097 | Performance Benchmarking | Autonomous Testing and Release | qa-performance | paused | executing | tools/qa/benchmark.mjs + data/benchmarks/first-run.json + BENCHMARKS.md |
| 098 | Cross-Browser and Device Testing | Autonomous Testing and Release | qa-device | paused | executing | tools/qa/device-check.mjs + data/qa/device.json — desktop/mobile smoke |
| 099 | Deployment and Infrastructure | Autonomous Testing and Release | deployment-scout | completed | delivered | docs/DEPLOYMENT.md — verified public-hosting path |
| 100 | Final Independent Product Evaluation | Autonomous Testing and Release | — | queued | in next wave | Findings and unmet items listed without euphemism |
