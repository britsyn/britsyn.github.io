# TASKS — reconciled assignment ledger

Updated: 2026-12-22T12:56:17.606Z

Status: done 92 · in_progress 8 (includes paused/partial) · planned 0. Machine-readable acceptance, dependencies, ownership, test results and reports are in TASKS.json.

| Task | Agent | Status | Dependencies | Acceptance |
|---|---|---|---|---|
| BM-001 | Chief Architect and Technical Director | done |  | Architecture review: every module has an owner and a typed interface. |
| BM-002 | Agent Orchestration and Task Distribution | done | 001 | Registry validates: 100 unique agents, 100 tasks, valid dependency ids. |
| BM-003 | Integration and Dependency Management | done | 001, 002 | Clean install, typecheck and production build succeed. |
| BM-004 | Product Experience and Visual Direction | done | 001 | Design checklist passes: warm summer light, Cyrillic UI, unmistakable Moscow cues. |
| BM-005 | Quality Control and Acceptance | done | 001, 003, 004 | Every definition-of-done item is evidenced or flagged as not met. |
| BM-006 | OpenStreetMap Data Pipeline | done | 002, 009 | Pipeline runs from raw PBF and emits valid tile schema v1. |
| BM-007 | Overture Maps Data Pipeline | done | 002, 006 | Availability, coverage, license and a go/no-go decision documented. |
| BM-008 | Moscow Open Data Integration | done | 002, 006 | Dataset URLs, licenses, formats and coverage verified; no unlicensed ingestion. |
| BM-009 | Coordinate Systems and Geospatial Alignment | done | 001 | Round trip error under 1 mm at 20 km; tile origin is deterministic. |
| BM-010 | Building Footprint Processing | done | 006, 009 | Invalid rings dropped; minimum area applied; no self-intersections. |
| BM-011 | Building Height and Floor Estimation | done | 006, 010 | Measured vs inferred share reported per tile; deterministic fallback. |
| BM-012 | Road Network Extraction | done | 006, 009 | All driveable and cycleable OSM highway classes mapped; counts reported. |
| BM-013 | Pedestrian and Cycling Network | done | 012 | Pedestrian/cycle classes present in tiles; bridges flagged. |
| BM-014 | Terrain and Elevation | done | 006, 009 | Height sampler bilinear; provenance and no-data handling documented. |
| BM-015 | Rivers and Water Geometry | done | 006, 009 | Water rings closed and clipped to tiles; river/canal coverage verified. |
| BM-016 | Geographic Tile Generation | done | 010, 011, 012, 013, 014, 015 | Every non-empty tile validates; feature count variance acceptable. |
| BM-017 | Data Validation and Deduplication | done | 016 | Zero schema errors; known dedupe limitations documented. |
| BM-018 | Procedural Building Engine | in_progress | 010, 011, 012, 016 | Extrusions watertight; roofs triangulated; deterministic. |
| BM-019 | Soviet Khrushchyovka Buildings | done | 018 | Panel style has low-rise facade, district context and roof parapet. |
| BM-020 | Soviet Brezhnevka Buildings | done | 018 | Tall panel style distinct from Khrushchyovka. |
| BM-021 | Stalinist Architecture | done | 018 | Stalin style applied near Garden Ring and major avenues. |
| BM-022 | Pre-Revolutionary Moscow Architecture | done | 018 | Historic style applied to central core. |
| BM-023 | Modern Residential Complexes | done | 018 | Modern palette and tower/plate massing in outer districts. |
| BM-024 | Moscow City Skyscrapers | done | 018 | Cluster reads as Moscow City from the air and at street level. |
| BM-025 | Industrial Buildings | done | 018 | Industrial style has brick/concrete tones and sparse windows. |
| BM-026 | Commercial and Office Buildings | done | 018 | Commercial styles and roof signage band applied. |
| BM-027 | Churches and Religious Architecture | done | 018 | Gold onion dome silhouette; cross visible against sky. |
| BM-028 | Building Facades and Materials | done | 018 | Atlas textures repeat without seams; no per-frame allocations. |
| BM-029 | Windows and Balconies | done | 018 | Window pattern repeats; residential styles distinguish balconies. |
| BM-030 | Roofs and Rooftop Structures | done | 018 | Rooftop units sparse, deterministically seeded, never floating. |
| BM-031 | Ground-Floor Shops and Entrances | done | 018 | Central building bases show shop bands and doors. |
| BM-032 | Courtyards and Residential Spaces | done | 018 | Selected residential tiles contain courtyard trees and benches. |
| BM-033 | Moscow Kremlin Exterior and Red Square | done | 006, 009, 018, 028 | Red brick walls, Spasskaya clock tower and crenellations recognizable. |
| BM-034 | Saint Basil's Cathedral | done | 006, 009, 018, 028 | Patterned onion domes and tent tower visible from aerial start. |
| BM-035 | GUM and Historical Museum | done | 006, 009, 018, 028 | Long GUM arcade and red-brick museum facade present. |
| BM-036 | Cathedral of Christ the Saviour | done | 006, 009, 018, 028 | White massing, four gold domes and tall central silhouettes. |
| BM-037 | Moscow State University | done | 006, 009, 018, 028 | Stalinist tiered main building with spire on Vorobyovy Gory. |
| BM-038 | Moscow City Business District | in_progress | 006, 009, 018, 028 | All principal City towers placed at real coordinates. |
| BM-039 | Bolshoi Theatre and Theatre Square | done | 006, 009, 018, 028 | Portico columns, pediment and Apollo quadriga silhouette. |
| BM-040 | VDNKh | done | 006, 009, 018, 028 | Triumphal arch and central pavilion recognizable. |
| BM-041 | Ostankino Tower | done | 006, 009, 018, 028 | Tower silhouette over 500 m high with observation deck. |
| BM-042 | Seven Sisters Skyscrapers | done | 006, 009, 018, 028 | Seven distinct tiered spire buildings placed at real sites. |
| BM-043 | Luzhniki Stadium | done | 006, 009, 018, 028 | Oval arena with stadium floodlight rim distinguishable from air. |
| BM-044 | Major Bridges and Architectural Monuments | done | 006, 009, 018, 028 | Moskvoretsky and embankment bridge spans sit on the river correctly. |
| BM-045 | Road Geometry and Asphalt | done | 006, 012, 014 | Roads have smooth miter joins, endpoint caps and per-class colors. |
| BM-046 | Sidewalks and Curbs | done | 006, 012, 014 | Major roads show raised/sidewalk contrast, no z-fighting. |
| BM-047 | Road Markings and Crosswalks | done | 006, 012, 014 | Lane dashes on primary roads; crosswalk geometry at nodes. |
| BM-048 | Russian Traffic Signs | done | 006, 012, 014 | Yield/pedestrian/priority signs use Russian forms, no copyrighted art. |
| BM-049 | Traffic Lights | done | 006, 012, 014 | Signal heads appear at selected major junctions. |
| BM-050 | Moscow Street Lamps | done | 006, 012, 014 | Double-arm lamps on selected avenues; instanced. |
| BM-051 | Bus Stops and Public Transport Infrastructure | done | 006, 012, 014 | Selected stops visually distinct and placed on roadside. |
| BM-052 | Moscow Metro Entrances | done | 006, 012, 014 | Red M marker and station names visible in central area. |
| BM-053 | Benches, Bins and Street Furniture | done | 006, 012, 014 | Instanced benches/bins along central park paths. |
| BM-054 | Fences, Bollards and Barriers | done | 006, 012, 014 | Embankment railing present along Moscow River. |
| BM-055 | Cyrillic Street Names and Address Plates | done | 006, 012, 014 | Street names remain Cyrillic and legible up close. |
| BM-056 | Bicycle Infrastructure and Rental Stations | done | 006, 012, 014 | Cycle lanes highlighted; rental station markers placed centrally. |
| BM-057 | Tree Placement and Distribution | done | 016, 018 | Trees do not enter waterways or building footprints. |
| BM-058 | Procedural Tree Species | done | 016, 018 | At least four distinct tree silhouettes with vertex colors. |
| BM-059 | Grass, Bushes and Vegetation | done | 016, 018 | Green polygons follow real OSM land cover and sit above terrain. |
| BM-060 | Gorky Park and Muzeon | done | 016, 018 | Park trees, paths and river edge read clearly at Gorky Park. |
| BM-061 | Zaryadye Park | done | 016, 018 | Green wedge, paths and floating bridge placed near Kremlin. |
| BM-062 | Sokolniki and Forest Parks | done | 016, 018 | Tree density scales with forest tags; no catastrophic draw count. |
| BM-063 | Moscow River Water Rendering | done | 016, 018 | Animated Fresnel water reads as river in summer light. |
| BM-064 | Sky, Clouds and Atmospheric Perspective | done | 016, 018 | Warm afternoon gradient, cloud wisps, believable horizon haze. |
| BM-065 | Bicycle Physics | done | 018, 045 | Ride feels responsive: brake, coast, sprint; dt clamped. |
| BM-066 | Bicycle Model and Animations | done | 018, 045 | Wheels spin, steering turns, visible third-person bicycle. |
| BM-067 | First-Person Camera | done | 018, 045 | Camera at 1.65 m above ground; no clipping through facade. |
| BM-068 | Collision Detection | done | 018, 045 | Bike never enters a building; slide response tested. |
| BM-069 | Keyboard and Mouse Controls | done | 018, 045 | All specified controls work and pointer lock releases cleanly. |
| BM-070 | Mobile and Touch Controls | done | 018, 045 | Touch can ride and look on a phone viewport. |
| BM-071 | Vehicle Traffic Simulation | done | 018, 045 | Traffic moves at plausible speed and does not block collisions. |
| BM-072 | Pedestrian Simulation | done | 018, 045 | Pedestrians loop near squares, deterministic, capped. |
| BM-073 | Route Navigation and Minimap | done | 018, 045 | M toggles map; player and heading shown accurately. |
| BM-074 | Location Search and Teleportation | done | 018, 045 | Search by Russian/English name lands at valid coordinate. |
| BM-075 | Core Rendering Engine | done | 018 | Renderer starts WebGL2, handles resize/visibility. |
| BM-076 | World Streaming | in_progress | 075 | No all-city load; far tiles disposed; seams closed. |
| BM-077 | Level of Detail System | done | 076 | Near tiles full geometry, far tiles reduce decorative instances. |
| BM-078 | GPU Instancing | in_progress | 075, 076 | Repeated props use InstancedMesh; instance counts reported. |
| BM-079 | Geometry Optimization | done | 075, 076 | One merged mesh per material family; draw calls bounded. |
| BM-080 | Texture Compression and Atlases | done | 075, 076 | No oversized textures; texture bytes budget respected. |
| BM-081 | Web Workers and Background Processing | done | 075, 076 | Worker path optional and falls back safely. |
| BM-082 | Occlusion and Frustum Culling | done | 075, 076 | Frustum culling active; far group visibility toggled. |
| BM-083 | Lighting and Shadows | done | 075, 076 | Shadows follow player; low quality can disable them. |
| BM-084 | Memory Management | done | 075, 076 | Steady-state memory after 5 minutes bounded in benchmark. |
| BM-085 | Startup Time Optimization | done | 075, 076 | First interactive cover under target on test connection. |
| BM-086 | Mobile GPU Optimization | in_progress | 075, 076 | Mobile preset lowers DPR/shadow/vegetation. |
| BM-087 | Opening Aerial Cinematic | in_progress | 075 | Aerial view clearly reads Red Square/Kremlin at load. |
| BM-088 | Landing and Bicycle Transition | in_progress | 087 | Transition ends in valid bike pose with no camera jump. |
| BM-089 | Minimalist User Interface | in_progress | 075 | Clean usable UI with no sign-up or installation. |
| BM-090 | Moscow Ambient Audio | done | 089 | Audio starts only after gesture; mute works. |
| BM-091 | Bicycle and Environmental Sound Effects | done | 089 | Sounds respond to speed; no assets required. |
| BM-092 | Time of Day and Weather | done | 089 | Warm afternoon default; presets documented and switchable. |
| BM-093 | Autonomous Robot Cyclist | done | 018, 065, 068, 075, 076 | Robot exercises routes from seeded starts and records structured failures. |
| BM-094 | Automated Collision Testing | done | 018, 065, 068, 075, 076 | Collision tests cover inside/outside/slide cases. |
| BM-095 | Geographic Accuracy Testing | done | 018, 065, 068, 075, 076 | Known places within 25 m of expected coordinates. |
| BM-096 | Visual Regression Testing | done | 018, 065, 068, 075, 076 | Screenshots stored for aerial, ride, map, mobile. |
| BM-097 | Performance Benchmarking | done | 018, 065, 068, 075, 076 | Benchmark hardware/browser/conditions documented honestly. |
| BM-098 | Cross-Browser and Device Testing | done | 018, 065, 068, 075, 076 | Desktop and 390x844 mobile pass smoke. |
| BM-099 | Deployment and Infrastructure | done | 018, 065, 068, 075, 076 | Live URL returns 200; deployment evidence recorded. |
| BM-100 | Final Independent Product Evaluation | done | 005, 093, 097 | Findings and unmet items listed without euphemism. |
