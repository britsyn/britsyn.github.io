# TASKS — assignment ledger

Status legend: planned · in_progress · done · blocked. Machine-readable acceptance, ownership and test results live in TASKS.json.

| Task | # | Agent | Status | Acceptance |
|---|---:|---|---|---|
| BM-001 | 1 | Chief Architect and Technical Director | done | Architecture review: every module has an owner and a typed interface. |
| BM-002 | 2 | Agent Orchestration and Task Distribution | in_progress | Registry validates: 100 unique agents, 100 tasks, valid dependency ids. |
| BM-003 | 3 | Integration and Dependency Management | in_progress | Clean install, typecheck and production build succeed. |
| BM-004 | 4 | Product Experience and Visual Direction | in_progress | Design checklist passes: warm summer light, Cyrillic UI, unmistakable Moscow cues. |
| BM-005 | 5 | Quality Control and Acceptance | in_progress | Every definition-of-done item is evidenced or flagged as not met. |
| BM-006 | 6 | OpenStreetMap Data Pipeline | in_progress | Pipeline runs from raw PBF and emits valid tile schema v1. |
| BM-007 | 7 | Overture Maps Data Pipeline | planned | Availability, coverage, license and a go/no-go decision documented. |
| BM-008 | 8 | Moscow Open Data Integration | planned | Dataset URLs, licenses, formats and coverage verified; no unlicensed ingestion. |
| BM-009 | 9 | Coordinate Systems and Geospatial Alignment | in_progress | Round trip error under 1 mm at 20 km; tile origin is deterministic. |
| BM-010 | 10 | Building Footprint Processing | planned | Invalid rings dropped; minimum area applied; no self-intersections. |
| BM-011 | 11 | Building Height and Floor Estimation | planned | Measured vs inferred share reported per tile; deterministic fallback. |
| BM-012 | 12 | Road Network Extraction | planned | All driveable and cycleable OSM highway classes mapped; counts reported. |
| BM-013 | 13 | Pedestrian and Cycling Network | planned | Pedestrian/cycle classes present in tiles; bridges flagged. |
| BM-014 | 14 | Terrain and Elevation | planned | Height sampler bilinear; provenance and no-data handling documented. |
| BM-015 | 15 | Rivers and Water Geometry | planned | Water rings closed and clipped to tiles; river/canal coverage verified. |
| BM-016 | 16 | Geographic Tile Generation | in_progress | Every non-empty tile validates; feature count variance acceptable. |
| BM-017 | 17 | Data Validation and Deduplication | planned | Zero schema errors; known dedupe limitations documented. |
| BM-018 | 18 | Procedural Building Engine | in_progress | Extrusions watertight; roofs triangulated; deterministic. |
| BM-019 | 19 | Soviet Khrushchyovka Buildings | planned | Panel style has low-rise facade, district context and roof parapet. |
| BM-020 | 20 | Soviet Brezhnevka Buildings | planned | Tall panel style distinct from Khrushchyovka. |
| BM-021 | 21 | Stalinist Architecture | planned | Stalin style applied near Garden Ring and major avenues. |
| BM-022 | 22 | Pre-Revolutionary Moscow Architecture | planned | Historic style applied to central core. |
| BM-023 | 23 | Modern Residential Complexes | planned | Modern palette and tower/plate massing in outer districts. |
| BM-024 | 24 | Moscow City Skyscrapers | planned | Cluster reads as Moscow City from the air and at street level. |
| BM-025 | 25 | Industrial Buildings | planned | Industrial style has brick/concrete tones and sparse windows. |
| BM-026 | 26 | Commercial and Office Buildings | planned | Commercial styles and roof signage band applied. |
| BM-027 | 27 | Churches and Religious Architecture | planned | Gold onion dome silhouette; cross visible against sky. |
| BM-028 | 28 | Building Facades and Materials | planned | Atlas textures repeat without seams; no per-frame allocations. |
| BM-029 | 29 | Windows and Balconies | planned | Window pattern repeats; residential styles distinguish balconies. |
| BM-030 | 30 | Roofs and Rooftop Structures | planned | Rooftop units sparse, deterministically seeded, never floating. |
| BM-031 | 31 | Ground-Floor Shops and Entrances | planned | Central building bases show shop bands and doors. |
| BM-032 | 32 | Courtyards and Residential Spaces | planned | Selected residential tiles contain courtyard trees and benches. |
| BM-033 | 33 | Moscow Kremlin Exterior and Red Square | in_progress | Red brick walls, Spasskaya clock tower and crenellations recognizable. |
| BM-034 | 34 | Saint Basil's Cathedral | in_progress | Patterned onion domes and tent tower visible from aerial start. |
| BM-035 | 35 | GUM and Historical Museum | planned | Long GUM arcade and red-brick museum facade present. |
| BM-036 | 36 | Cathedral of Christ the Saviour | planned | White massing, four gold domes and tall central silhouettes. |
| BM-037 | 37 | Moscow State University | planned | Stalinist tiered main building with spire on Vorobyovy Gory. |
| BM-038 | 38 | Moscow City Business District | planned | All principal City towers placed at real coordinates. |
| BM-039 | 39 | Bolshoi Theatre and Theatre Square | planned | Portico columns, pediment and Apollo quadriga silhouette. |
| BM-040 | 40 | VDNKh | planned | Triumphal arch and central pavilion recognizable. |
| BM-041 | 41 | Ostankino Tower | planned | Tower silhouette over 500 m high with observation deck. |
| BM-042 | 42 | Seven Sisters Skyscrapers | planned | Seven distinct tiered spire buildings placed at real sites. |
| BM-043 | 43 | Luzhniki Stadium | planned | Oval arena with stadium floodlight rim distinguishable from air. |
| BM-044 | 44 | Major Bridges and Architectural Monuments | planned | Moskvoretsky and embankment bridge spans sit on the river correctly. |
| BM-045 | 45 | Road Geometry and Asphalt | planned | Roads have smooth miter joins, endpoint caps and per-class colors. |
| BM-046 | 46 | Sidewalks and Curbs | planned | Major roads show raised/sidewalk contrast, no z-fighting. |
| BM-047 | 47 | Road Markings and Crosswalks | planned | Lane dashes on primary roads; crosswalk geometry at nodes. |
| BM-048 | 48 | Russian Traffic Signs | planned | Yield/pedestrian/priority signs use Russian forms, no copyrighted art. |
| BM-049 | 49 | Traffic Lights | planned | Signal heads appear at selected major junctions. |
| BM-050 | 50 | Moscow Street Lamps | planned | Double-arm lamps on selected avenues; instanced. |
| BM-051 | 51 | Bus Stops and Public Transport Infrastructure | planned | Selected stops visually distinct and placed on roadside. |
| BM-052 | 52 | Moscow Metro Entrances | planned | Red M marker and station names visible in central area. |
| BM-053 | 53 | Benches, Bins and Street Furniture | planned | Instanced benches/bins along central park paths. |
| BM-054 | 54 | Fences, Bollards and Barriers | planned | Embankment railing present along Moscow River. |
| BM-055 | 55 | Cyrillic Street Names and Address Plates | planned | Street names remain Cyrillic and legible up close. |
| BM-056 | 56 | Bicycle Infrastructure and Rental Stations | planned | Cycle lanes highlighted; rental station markers placed centrally. |
| BM-057 | 57 | Tree Placement and Distribution | planned | Trees do not enter waterways or building footprints. |
| BM-058 | 58 | Procedural Tree Species | planned | At least four distinct tree silhouettes with vertex colors. |
| BM-059 | 59 | Grass, Bushes and Vegetation | planned | Green polygons follow real OSM land cover and sit above terrain. |
| BM-060 | 60 | Gorky Park and Muzeon | planned | Park trees, paths and river edge read clearly at Gorky Park. |
| BM-061 | 61 | Zaryadye Park | planned | Green wedge, paths and floating bridge placed near Kremlin. |
| BM-062 | 62 | Sokolniki and Forest Parks | planned | Tree density scales with forest tags; no catastrophic draw count. |
| BM-063 | 63 | Moscow River Water Rendering | planned | Animated Fresnel water reads as river in summer light. |
| BM-064 | 64 | Sky, Clouds and Atmospheric Perspective | planned | Warm afternoon gradient, cloud wisps, believable horizon haze. |
| BM-065 | 65 | Bicycle Physics | in_progress | Ride feels responsive: brake, coast, sprint; dt clamped. |
| BM-066 | 66 | Bicycle Model and Animations | in_progress | Wheels spin, steering turns, visible third-person bicycle. |
| BM-067 | 67 | First-Person Camera | in_progress | Camera at 1.65 m above ground; no clipping through facade. |
| BM-068 | 68 | Collision Detection | in_progress | Bike never enters a building; slide response tested. |
| BM-069 | 69 | Keyboard and Mouse Controls | in_progress | All specified controls work and pointer lock releases cleanly. |
| BM-070 | 70 | Mobile and Touch Controls | planned | Touch can ride and look on a phone viewport. |
| BM-071 | 71 | Vehicle Traffic Simulation | planned | Traffic moves at plausible speed and does not block collisions. |
| BM-072 | 72 | Pedestrian Simulation | planned | Pedestrians loop near squares, deterministic, capped. |
| BM-073 | 73 | Route Navigation and Minimap | in_progress | M toggles map; player and heading shown accurately. |
| BM-074 | 74 | Location Search and Teleportation | in_progress | Search by Russian/English name lands at valid coordinate. |
| BM-075 | 75 | Core Rendering Engine | in_progress | Renderer starts WebGL2, handles resize/visibility. |
| BM-076 | 76 | World Streaming | in_progress | No all-city load; far tiles disposed; seams closed. |
| BM-077 | 77 | Level of Detail System | planned | Near tiles full geometry, far tiles reduce decorative instances. |
| BM-078 | 78 | GPU Instancing | planned | Repeated props use InstancedMesh; instance counts reported. |
| BM-079 | 79 | Geometry Optimization | planned | One merged mesh per material family; draw calls bounded. |
| BM-080 | 80 | Texture Compression and Atlases | planned | No oversized textures; texture bytes budget respected. |
| BM-081 | 81 | Web Workers and Background Processing | planned | Worker path optional and falls back safely. |
| BM-082 | 82 | Occlusion and Frustum Culling | planned | Frustum culling active; far group visibility toggled. |
| BM-083 | 83 | Lighting and Shadows | planned | Shadows follow player; low quality can disable them. |
| BM-084 | 84 | Memory Management | planned | Steady-state memory after 5 minutes bounded in benchmark. |
| BM-085 | 85 | Startup Time Optimization | planned | First interactive cover under target on test connection. |
| BM-086 | 86 | Mobile GPU Optimization | planned | Mobile preset lowers DPR/shadow/vegetation. |
| BM-087 | 87 | Opening Aerial Cinematic | in_progress | Aerial view clearly reads Red Square/Kremlin at load. |
| BM-088 | 88 | Landing and Bicycle Transition | in_progress | Transition ends in valid bike pose with no camera jump. |
| BM-089 | 89 | Minimalist User Interface | in_progress | Clean usable UI with no sign-up or installation. |
| BM-090 | 90 | Moscow Ambient Audio | planned | Audio starts only after gesture; mute works. |
| BM-091 | 91 | Bicycle and Environmental Sound Effects | planned | Sounds respond to speed; no assets required. |
| BM-092 | 92 | Time of Day and Weather | planned | Warm afternoon default; presets documented and switchable. |
| BM-093 | 93 | Autonomous Robot Cyclist | in_progress | Robot exercises routes from seeded starts and records structured failures. |
| BM-094 | 94 | Automated Collision Testing | planned | Collision tests cover inside/outside/slide cases. |
| BM-095 | 95 | Geographic Accuracy Testing | planned | Known places within 25 m of expected coordinates. |
| BM-096 | 96 | Visual Regression Testing | planned | Screenshots stored for aerial, ride, map, mobile. |
| BM-097 | 97 | Performance Benchmarking | in_progress | Benchmark hardware/browser/conditions documented honestly. |
| BM-098 | 98 | Cross-Browser and Device Testing | planned | Desktop and 390x844 mobile pass smoke. |
| BM-099 | 99 | Deployment and Infrastructure | in_progress | Live URL returns 200; deployment evidence recorded. |
| BM-100 | 100 | Final Independent Product Evaluation | planned | Findings and unmet items listed without euphemism. |

