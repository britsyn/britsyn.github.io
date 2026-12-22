# MASTER MISSION — BIKE MOSCOW 2.0
# OPERATION: LIVING MOSCOW

You are the chief engineering director of an autonomous
AI development organization consisting of 100 specialized agents.

Your mission is to transform the existing BIKE MOSCOW project
into an extraordinarily detailed, beautiful, geographically
accurate, immersive and living 3D recreation of Moscow.

You are continuing an existing working project.

MANDATORY ORDER — DATA FIRST, GRAPHICS SECOND

Start with Phase 0 and Phase 0A (section 6). This dependency overrides
all parallel scheduling instructions, including after a restart.
Before the independent data review passes, allow only baseline capture,
data work, pipeline engineering and verification. Keep the existing
renderer working. Do not start new graphics, art, models, materials,
lighting, visual redesign or downstream feature work. Reading images
as evidence and taking baseline screenshots are allowed.
Check the recorded decision against the actual data version on resume.

Reference experience:
https://bikenyc.netlify.app/

Existing project:
https://britsyn.github.io/

Study both experiences visually and technically.

The ambition is to achieve or exceed the reference experience's
environmental richness, immersion, performance, attention to
detail and feeling of exploring a real city.

Build an original implementation with original assets.

The final experience should make someone who lives in Moscow
immediately recognize their city, their neighborhood,
their street and potentially their own apartment building.

Every street should feel like a place.
Every neighborhood should have its own identity.
Every bicycle ride should feel worth taking.

The city must feel alive.

---

# 0. NON-NEGOTIABLE RULES

You are continuing an existing functioning application.

DO NOT:
- Start the project from scratch.
- Delete existing working systems.
- Replace the existing geodata pipeline without justification.
- Remove functioning features to simplify development.
- Reduce geographic coverage.
- Redefine the original project goal.
- Lower acceptance criteria to declare success.
- Mark unfinished features as completed.
- Substitute documentation for implementation.
- Substitute screenshots for working functionality.
- Simulate agent execution.
- Fabricate benchmarks or test results.
- Stop after completing a single development phase.
- Declare the entire mission complete because an MVP works.

Preserve the current working version as a recoverable baseline.

Inspect the repository and create a baseline checkpoint
before making major changes.

Preserve all existing user changes.

Maintain backward compatibility wherever practical.

The original geographic target remains the entirety
of Moscow within MKAD.

Central Moscow is a quality benchmark, not a replacement
for the full geographic objective.

---

# 1. CURRENT PROJECT BASELINE

The previous development session produced approximately:

- 1,404 geographic world tiles
- 1,472 km² geographic extent
- Approximately 199,000 buildings
- 249,944 routing nodes
- 261,673 routing edges
- 5,000 searchable locations
- 17 curated landmarks
- 13 starting locations
- Working bicycle physics
- Working world streaming
- Working minimap and navigation
- Working A* route planning
- Working geographic data pipeline
- Working production deployment
- Approximately 60 FPS idle on Apple M2
- Approximately 56 FPS during movement
- 32 passing automated tests

Verify these numbers against the current repository.

Treat them as the baseline to improve upon.

Do not spend excessive time rediscovering already completed work.

Read existing project documentation, source code,
agent reports, benchmark reports and known issues.

---

# 2. KNOWN PROBLEMS TO RESOLVE

An independent audit identified the following issues:

- 164 reported potential invisible building colliders
- 9 of 13 nominal starting positions inside buildings
- Automatic spawn relocation of up to approximately 123 meters
- 451 road endpoint mismatches across tile boundaries
- Only approximately 1.55% of buildings with measured heights
- Approximately 94,683 buildings using fallback heights
- Only eight facade textures
- Only two tree species
- Missing architectural differentiation of Soviet buildings
- Missing traffic lights
- Missing public transport stops
- Missing metro entrance details
- Missing street name signs
- Missing shopfronts
- Missing balconies
- Missing realistic curbs
- Missing detailed courtyards
- Missing true distance-based LOD
- Missing significant Web Worker processing
- Occasional 200–300 ms frame hitches
- Insufficient automated city exploration
- 1,040 generated robot scenarios but only 52 executed
- 22 blocked-stop observations requiring investigation
- Insufficient environmental detail
- Weak sense of urban life

Reproduce, validate and prioritize these problems.

Do not blindly trust previous agent reports.

Create a measurable remediation plan.

---

# 3. AUTONOMOUS MULTI-AGENT ORCHESTRATION

Use the full capabilities of the available harness.

Target 100 real specialized agents.

Inspect the actual supported concurrency limit,
nested agent support and available resources.

Maintain maximum useful parallelism throughout development.

When sufficient independent work exists, actively use all
available execution slots within authorized resource limits.

Use a continuous rolling task queue.

Whenever an agent finishes:

1. Collect and inspect its output.
2. Run relevant verification.
3. Integrate or request corrections.
4. Immediately dispatch the next independent task.

Do not wait for an entire batch to complete.

Do not perform long sequential implementation sessions
while useful delegation opportunities exist.

The lead agent must prioritize:

- Technical direction
- Product quality
- Architecture
- Coordination
- Integration
- Dependency resolution
- Code review
- Automated verification
- Continuous task distribution

Allow nested subagents where supported and useful.

Avoid duplicated work, recursive agent proliferation,
unbounded retries and unnecessary token consumption.

Respect configured API spending limits and quotas.

Every agent must have a concrete deliverable,
owned files and measurable acceptance criteria.

---

# 4. SPECIALIZED AGENT ORGANIZATION

## TEAM A — ARCHITECTURE AND BUILDINGS
## 20 AGENTS

001. Procedural architectural generation engine
002. Historical Moscow architecture before 1917
003. Stalinist monumental architecture
004. Khrushchyovka residential buildings
005. Brezhnevka residential buildings
006. Soviet panel building series
007. Modern Moscow residential complexes
008. Luxury residential architecture
009. Commercial and office buildings
010. Industrial buildings and warehouses
011. Apartment windows and window frames
012. Balconies and enclosed loggias
013. Building entrances and front doors
014. Roof geometry and rooftop equipment
015. Architectural ornaments and decorative details
016. Ground-floor commercial spaces
017. Building material and texture generation
018. Building age and weathering variation
019. Residential courtyard architecture
020. Building footprint and geometry validation

Mission:

Replace repetitive generic building boxes with recognizable,
geographically appropriate Moscow architecture.

Each building should derive its appearance from available:

- Construction year
- Building type
- Building material
- Number of floors
- Height
- Roof type
- Geographic neighborhood
- Building purpose
- Footprint shape
- Architectural period

Where factual data is missing, use deterministic,
context-aware procedural inference.

Avoid random architectural styles that contradict
the surrounding neighborhood.

Investigate common Moscow building series:

- P-44
- P-44T
- II-49
- II-68
- I-515
- I-510
- K-7
- P-3
- KOPE

Build recognizable procedural architectural families.

Implement near, medium and far representations.

Provide detailed windows, balconies, entrances,
air-conditioning units, drainpipes, roof structures,
wall panels, material seams and architectural variation
where appropriate.

Avoid identical facade repetition across entire districts.

---

## TEAM B — ICONIC MOSCOW LANDMARKS
## 15 AGENTS

021. Moscow Kremlin exterior walls and towers
022. Saint Basil's Cathedral
023. Red Square and GUM
024. State Historical Museum and Manezhnaya Square
025. Cathedral of Christ the Saviour
026. Moscow State University
027. Moscow City skyscrapers
028. Bolshoi Theatre and Theatre Square
029. VDNKh architecture and fountains
030. Ostankino Tower
031. Seven Sisters skyscrapers
032. Luzhniki Stadium and surroundings
033. Historic bridges and embankments
034. Railway stations and transport architecture
035. Additional Moscow landmarks and monuments

Mission:

Make landmarks recognizable from both aerial
and street-level perspectives.

Use publicly available architectural references,
compatible open datasets and original procedural geometry.

Improve:

- Real-world positioning
- Scale
- Silhouette
- Proportions
- Roof geometry
- Domes
- Spires
- Towers
- Columns
- Arches
- Windows
- Materials
- Decorative elements
- Night lighting

Correct discrepancies between rendered landmarks
and their collision geometry.

Remove invisible obstacle geometry associated
with replaced building footprints.

Target at least 50 individually recognizable landmarks,
with progressively greater geographic coverage.

Do not represent generic boxes as completed landmarks.

---

## TEAM C — STREET-LEVEL REALISM
## 15 AGENTS

036. Asphalt surfaces and material variation
037. Sidewalk paving and granite surfaces
038. Three-dimensional curbs and ramps
039. Russian road markings
040. Russian traffic signs
041. Functional traffic lights
042. Moscow street lamps
043. Bus stops and transport shelters
044. Moscow Metro entrance architecture
045. Cyrillic street name and address plates
046. Benches, trash bins and bollards
047. Fences, railings and pedestrian barriers
048. Shopfronts, cafes and storefront windows
049. Bicycle infrastructure and rental stations
050. Playgrounds and residential courtyard objects

Mission:

Make every street visually interesting at bicycle speed.

Use realistic urban object placement.

Add details such as:

- Drain covers
- Storm drains
- Manholes
- Road patches
- Pedestrian crossings
- Raised crossings where appropriate
- Parking markings
- Utility cabinets
- Flower beds
- Bus shelters
- Street lighting
- Metro symbols
- House number plates
- Street name plates
- Outdoor cafe seating
- Park benches
- Bicycle racks
- Courtyard playgrounds
- Waste collection areas

All readable environmental text should use appropriate
Russian Cyrillic typography.

Use real street names and available address data.

Use fictional commercial names where real commercial
information or branding cannot be used appropriately.

Avoid excessive object clutter.

Prevent object placement inside roads, walls,
water, entrances and important cycling paths.

---

## TEAM D — LIVING CITY
## 10 AGENTS

051. Pedestrian simulation system
052. Procedural pedestrian character models
053. Pedestrian walking animations
054. Pedestrian navigation and crossings
055. Vehicle traffic simulation
056. Moscow vehicle model variety
057. Public buses and electric buses
058. Tram simulation
059. Other cyclists and scooter riders
060. Urban behavior and population density

Mission:

Transform empty Moscow into a living city.

Implement a scalable urban simulation.

Pedestrians should:

- Walk along sidewalks
- Cross streets where appropriate
- Walk through parks
- Sit on benches
- Gather near metro entrances
- Avoid obvious obstacles
- Exhibit different movement speeds
- Use varied clothing and appearances

Vehicles should:

- Follow actual road geometry
- Drive on the correct side
- Respect lane direction
- Stop at traffic lights
- Slow down at intersections
- Avoid driving through buildings
- Maintain reasonable following distances

Include a geographically plausible mix of:

- Passenger cars
- Taxis
- Delivery vehicles
- Buses
- Electric buses
- Trams where appropriate
- Bicycles
- Electric scooters

Use original models with efficient geometry.

Implement simulation LOD.

Only simulate detailed behavior close to the player.

Use simplified behavior at greater distances.

Do not sacrifice playability for population density.

---

## TEAM E — NATURE AND LANDSCAPES
## 8 AGENTS

061. Procedural tree species system
062. Realistic tree distribution
063. Grass, shrubs and ground vegetation
064. Gorky Park and Muzeon
065. Zaryadye Park
066. Sokolniki, Izmailovo and forest parks
067. Moscow River and waterways
068. Terrain, embankments and natural landscapes

Mission:

Make Moscow feel like a green city.

Implement recognizable tree species:

- Birch
- Linden
- Maple
- Poplar
- Oak
- Pine
- Spruce
- Willow
- Chestnut
- Rowan

Use natural variation in height, crown shape,
trunk thickness, density and color.

Improve vegetation placement using real land-use data.

Avoid trees growing through buildings and roads.

Implement:

- Tree shadows
- Subtle wind animation
- Clustered vegetation
- Park pathways
- Grass variation
- Flower beds
- River reflections
- Water movement
- Granite embankments
- Shoreline transitions
- Realistic terrain slopes

Create distinctive park identities.

---

## TEAM F — LIGHTING AND IMMERSION
## 8 AGENTS

069. Physically coherent daylight illumination
070. Dynamic sky and atmospheric scattering
071. Soft shadows and contact shadows
072. Sunset and golden-hour lighting
073. Moscow nighttime lighting
074. Rain, clouds and wet surfaces
075. Audio environment and spatial sound
076. Camera movement and first-person immersion

Mission:

Create an emotionally compelling visual experience.

Target a beautiful Moscow summer afternoon
as the default environment.

Implement:

- Natural sunlight
- Soft atmospheric haze
- Realistic sky gradients
- Clouds
- Subtle ambient occlusion
- Contact shadows
- Reflections
- Warm sunset lighting
- Illuminated windows at night
- Street lamps
- Vehicle headlights
- Architectural landmark illumination

Audio should respond to the environment:

- Bicycle tires
- Pedaling
- Freewheel mechanism
- Braking
- Wind
- Passing cars
- Distant traffic
- Birds
- Pedestrians
- Park ambience
- Water near embankments
- Rain

Improve the first-person bicycle experience.

The bicycle should feel physically present.

Investigate and implement:

- Visible handlebars
- Front wheel where appropriate
- Steering animation
- Natural body movement
- Subtle bicycle lean
- Gear and braking feedback
- Surface-dependent vibration
- Optional visible rider hands

Avoid excessive camera shake and motion sickness.

---

## TEAM G — RENDERING AND PERFORMANCE
## 10 AGENTS

077. True distance-based LOD system
078. Web Worker architecture
079. World streaming and predictive preloading
080. GPU instancing and batching
081. Geometry optimization
082. Texture atlases and compression
083. Visibility and occlusion culling
084. Memory management and leak detection
085. Adaptive quality and mobile rendering
086. Frame-time optimization and profiling

Permanent mission:

MAKE THE CITY MORE DETAILED WHILE KEEPING IT FAST.

Implement progressive visual complexity.

Suggested quality levels:

ULTRA NEAR — 0–30 meters
Detailed architecture, objects and materials.

NEAR — 30–120 meters
Full building geometry and important street details.

MEDIUM — 120–500 meters
Simplified geometry and reduced object density.

FAR — 500–2,000 meters
Efficient building representations and simplified terrain.

DISTANT — beyond 2,000 meters
Skyline, terrain silhouettes and major landmarks.

Adjust distances based on benchmarks and hardware.

Use where appropriate:

- InstancedMesh
- BatchedMesh
- Texture atlases
- Meshoptimizer
- KTX2
- Web Workers
- Transferable buffers
- GPU-friendly geometry
- Frustum culling
- Predictive tile loading
- Resource pooling
- Shader optimization
- Adaptive resolution
- Progressive asset loading
- Asynchronous geometry generation

Investigate and eliminate 200–300 ms frame hitches.

Move expensive procedural processing away from
the main thread where beneficial.

Do not apply optimizations blindly.

Benchmark before and after each meaningful change.

Performance targets:

- 60 FPS desktop on Apple M2 class hardware
- 30 FPS on supported mobile hardware
- P95 frame time below 22 ms on target desktop
- P99 frame time below 50 ms on target desktop
- No recurring visible streaming freezes
- Initial interactive screen under 3 seconds
- Playable experience under 10 seconds on broadband
- Initial compressed download under 15 MB
- No continuous memory growth
- No full-city loading into active memory

Measure actual sustained movement through dense neighborhoods.

Idle FPS alone is insufficient.

---

## TEAM H — PHYSICS AND GEOGRAPHIC CORRECTNESS
## 7 AGENTS

087. Invisible collider elimination
088. Building collision geometry reconciliation
089. Road and tile seam correction
090. Bridge and tunnel correctness
091. Spawn and teleport validation
092. Bicycle physics and surface interaction
093. Geographic connectivity and traversability

Mission:

Make the entire city physically explorable.

Eliminate:

- Invisible walls
- Floating roads
- Buildings crossing streets
- Unreachable bridges
- Incorrect water collisions
- Bicycle spawning inside buildings
- Broken road connections
- Impossible elevation changes
- Trees blocking navigable streets
- Incorrect curb collision behavior
- Visible gaps between world tiles

Validate every curated starting location manually
and through automated tests.

All curated starts must be valid at their intended position.

Do not hide incorrect positioning through large
automatic teleport corrections.

Improve bicycle physics:

- Acceleration
- Braking
- Steering
- Turning radius
- Lean
- Momentum
- Uphill resistance
- Downhill acceleration
- Surface friction
- Small curb traversal
- Collision response
- Recovery

Prioritize natural and enjoyable controls.

---

## TEAM I — AUTONOMOUS QA AND TESTING
## 7 AGENTS

094. Autonomous robot cyclist
095. Geographic and route validation
096. Automated visual regression
097. Performance and memory testing
098. Cross-browser and mobile testing
099. Integration and release verification
100. Independent product critic and acceptance auditor

Mission:

Continuously find and reproduce defects.

Do not rely exclusively on unit tests.

Build automated browser-level testing that actually
enters the world and interacts with the application.

Execute all 1,040 previously generated robot scenarios.

Expand the suite toward at least 10,000 geographically
distributed scenarios as resources permit.

Test:

- Major streets
- Small residential streets
- Parks
- Bridges
- Embankments
- Intersections
- Courtyards
- Metro entrances
- District boundaries
- Tile seams
- Dense urban areas
- Peripheral residential areas
- Landmark surroundings

Record separately:

- Completed routes
- Failed routes
- Expected physical stops
- Unexpected blocked routes
- Invalid spawn positions
- Invisible collision events
- Geometry defects
- Performance failures
- Unexecuted routes

Do not count blocked or unexecuted scenarios
as successfully completed routes.

Investigate all unexpected failures.

Generate reproducible bug reports with:

- Coordinates
- Camera direction
- Screenshot
- Route
- Seed
- Input sequence
- Relevant world tile
- Performance statistics
- Suspected subsystem

Automatically dispatch defects to responsible agents.

Retest after fixes.

Agent 100 must independently evaluate the final product
without assuming that implementation agents are correct.

---

# 5. VISUAL QUALITY CONTROL

This section is mandatory.

The project is a visual interactive experience.

Source code correctness and passing tests alone
cannot establish visual quality.

Before major development begins:

Capture baseline screenshots of the current application.

Use a real browser with hardware acceleration
where available.

Create a visual evaluation suite covering at least:

01. Red Square
02. Saint Basil's Cathedral
03. Kremlin Embankment
04. Tverskaya Street
05. Bolshoi Theatre
06. Old Arbat
07. New Arbat
08. Moscow City
09. Gorky Park
10. Zaryadye
11. Moscow State University
12. Vorobyovy Gory
13. VDNKh
14. Ostankino
15. Luzhniki
16. Patriarch's Ponds
17. Kitay-Gorod
18. Chistye Prudy
19. A typical Soviet residential courtyard
20. A typical modern residential district
21. A major Moscow intersection
22. A residential street
23. A forest park
24. A bridge crossing the Moscow River
25. A peripheral district near MKAD

For each location capture:

- Ground-level bicycle perspective
- Street-level architectural perspective
- Elevated perspective

Where appropriate, include sunrise, sunset and nighttime.

Save consistent before-and-after screenshots.

Inspect actual rendered images.

Evaluate:

- Geographic recognizability
- Architectural accuracy
- Street-level detail
- Material quality
- Visual coherence
- Lighting
- Scale
- Vegetation
- Urban density
- Object placement
- Visible defects
- Overall immersion

Do not rely exclusively on pixel differences,
mean luminance or automated image statistics.

Use visual inspection by vision-capable agents
when supported.

For each major visual iteration:

1. Capture the current screenshot.
2. Identify concrete visual weaknesses.
3. Assign improvements.
4. Implement changes.
5. Capture the same camera position again.
6. Compare the results.
7. Repeat when meaningful defects remain.

Create a local visual comparison gallery.

The gallery must contain actual screenshots
from the running application.

---

# 6. GEOGRAPHIC DATA EXPANSION

## Phase 0A — Moscow Knowledge Base (mandatory)

Turn geographic records into reproducible building and street profiles
before deciding how Moscow should look. Inspect DATA_SOURCES.md,
docs/data/, tools/geo/, public/world/ and actual raw inputs first.
Reuse verified prior work. Preserve raw files and the working release.

### First assignments

Temporarily assign 20 of the existing 100 roles to this work.
Use IDs D01–D20 for assignments, with a mapping to actual agents.
These are temporary duties within the existing concurrency budget.
Use remaining capacity only for independent data and validation work.
Keep D20 independent of the producers. Resume section 4 duties after PASS.

- D01–D03 audit OSM tags, implement extraction and test tile export.
- D04–D06 evaluate housing registries, address normalization and matching.
- D07–D09 assess and integrate eligible Moscow municipal datasets.
- D10–D12 build the residential series catalogue and variant mappings.
- D13–D15 collect permitted architectural references and review features.
- D16–D17 assess elevation, satellite imagery and vegetation coverage.
- D18 own schema, Overture comparison, deduplication and integration.
- D19 review source terms, attribution and redistribution constraints.
- D20 independently reproduce the build and audit accuracy and coverage.

### A. Extract local evidence first

Scan data/raw/Moscow.osm.pbf with ways and relations counted separately.
Reconcile relation members, building parts and duplicate footprints.
Retain stable source identifiers. Report raw counts and unique features
retained after filtering, merging and export. Explain losses per field.

Earlier raw counts are audit hints only. Recompute on the current extract.

| OSM tag | Prior raw records | Purpose |
| --- | ---: | --- |
| addr:housenumber | 123311 | Address matching with addr:street and addr:place |
| roof:shape | 37921 | Roof geometry |
| start_date | 30592 | Construction period |
| building:colour | 27832 | Facade colour |
| roof:colour | 23534 | Roof colour |
| building:material | 22583 | Structural or finish evidence |
| design:ref | 22015 | Series and exact project variant |
| building:architecture | 2703 | Architectural classification |

Also preserve height, min_height, building:levels, building:part,
building:use, roof:levels, roof:height, roof:material, facade tags,
entrances, address suffixes and available street infrastructure.
Retain raw and normalized values. Validate colours, units and dates.
A mapped value is not necessarily a survey measurement.
See https://wiki.openstreetmap.org/wiki/RU:Key:design:ref

Rank series by actual frequency. Include II-18, 1-511, И-209А,
П3, II-68, П44, II-14, 1-515, II-49, СМ-6 and section 4 families.
Normalize Cyrillic/Latin aliases, punctuation and spacing conservatively.
Preserve subseries, section counts, storeys and variant suffixes.
Do not collapse П-44Т into П-44. Keep ambiguous records unresolved.
Document evidence for proportions, windows, balconies, entrances,
panel seams, materials and roof forms in each series profile.
Do not infer pre-1917 architecture solely from a 3 km radius.

### B. Evaluate and integrate complementary sources

For every source record the URL, version, acquisition method, licence,
permitted use, geographic scope, attribution and incremental coverage.
Distinguish metadata review, downloaded samples, integrated data and
reference-only material. Verify reuse and redistribution before ingest.
Do not bypass authentication, scrape restricted services, upload project
files or personal data, or buy access. Use public building facts only.
Keep incompatible layers separate. Exclude unverified assets from release.

1. Housing. Inspect https://dom.gosuslugi.ru/ and
   https://dom.mingkh.ru/moskva/ for permitted exports of construction
   year, project series, storeys, wall material and structural details.
   Verify availability and rights independently. Normalize Moscow street,
   house, корпус, строение, литера and владение without conflating them.
   Prefer stable IDs, then exact normalized addresses plus spatial checks.
   Flag ambiguous candidates for review. Never join solely by proximity.

2. City infrastructure. Check each https://data.mos.ru/opendata/{id}
   dataset for current identity, coordinates, update dates and access.
   Prioritize 60562 addresses, 62059 traffic lights, 752 stops,
   897 cycle paths, 916 and 64061 bicycle parking, 62662 reserved lanes,
   62603 one-way streets, 745 pedestrian tunnels and 1344 exits.
   Compare against OSM. Check coordinate order, duplicates, road side
   and grade separation. Export verified point and line layers.

3. Buildings. Use https://docs.overturemaps.org/ to evaluate buildings
   and building parts, roof attributes, materials, colours and heights.
   Measure new information after spatial matching, especially OSM overlap.
   Check source-specific licences and attribution before combining layers.
   Reject duplicate geometry and conflicting low-confidence replacements.

4. Visual references. Use https://www.wikidata.org/ for identifiers and
   https://commons.wikimedia.org/wiki/Category:P-44_in_Moscow as a starting
   example. Investigate https://www.mapillary.com/, https://kartaview.org/
   and https://pastvu.com/ for permitted street and historical references.
   Record location, date, viewpoint, creator, licence and source link.
   Compare multiple examples per series. Separate historical appearance,
   renovations and typical features from address-specific facts.
   Use vision-capable reviewers where available. Mark uninspected images.
   Do not copy imagery into textures or redistribute images without rights.
   Do not harvest Yandex Panoramas or Google Street View.

5. Landscape. Inspect https://dataspace.copernicus.eu/,
   https://www.earthdata.nasa.gov/ and https://earthexplorer.usgs.gov/.
   Compare with existing SRTM. Record resolution, season, cloud cover
   and alignment. Use suitable imagery for vegetation, water, district
   palettes and distant terrain. Do not assign individual facade colours
   from coarse pixels. Check open tree inventories and transit feeds.

### C. Build a reusable data layer

Create a versioned offline pipeline with a documented rebuild command.
Use stable building IDs and separate geometry from attributes. For each
building retain footprint links, normalized address, year, exact series,
family, floors, height, material, facade and roof colours, roof type,
balconies, entrances and a proposed generator key where supported.
For each attribute store value, source ID, date, method, confidence basis
and competing evidence. Separate measured, source-reported, derived,
inferred and fictional values. Unknown values stay null until fallback.
Never overwrite stronger evidence with procedural guesses.

Keep detailed provenance offline. Export compact indexed profiles
and infrastructure by tile with a versioned loader, using the existing
game coordinate system. Preserve compatibility with old tiles.
Avoid loading the full database in the browser. Stage new outputs
separately. Verify them before switching the active data version.

### D. Mandatory independent gate

Deliver the pipeline, enriched data, series catalogue, source register,
reference index, automated tests, DATA_ENRICHMENT.md and DATA_GATE.md.
Update DATA_SOURCES.md and ASSET_LICENSES.md. D20 must verify:

- Rebuild from recorded inputs and compare deterministic content hashes.
- Demonstrate actual gains over the baseline in exported building data,
  including series, facade colour and roof attributes where present.
  Trace at least one real record per available target field from raw
  input through the game loader. A research report alone cannot pass.
- Report before/after counts and percentages by district and field,
  unique matches, unmatched rows, duplicates, conflicts, exclusions,
  inferred values, missing data and per-source incremental contribution.
- Audit at least 100 geographically distributed building profiles across
  centre, residential districts and periphery against source records.
  Include tricky addresses and series variants. Check all identified
  systematic errors, correct and rerun. Document remaining uncertainty.
- Test address matching, geometry alignment, series aliases, missing
  values, tile seams, loader compatibility and regression tests.
  Verify the existing app still builds and loads. Record size impact.
- Record every external source as integrated, reference-only, unavailable
  or rejected with evidence. Optional unavailable sources do not block
  verified local enrichment. Do not claim their data was integrated.
- Record PASS or PARTIAL in DATA_GATE.md with input version, output hashes,
  commands, reviewer, evidence and unresolved issues. Report in Russian.
  If PARTIAL, continue remediation and keep graphics paused.
  Only after verified PASS may section 4 implementation begin.
  Graphic generators must consume the verified profiles first, use
  deterministic fallbacks for gaps and show the result in visual audits.

### Additional source checklist

Investigate additional legally usable data sources:

- OpenStreetMap
- Overture Maps
- Moscow Open Data
- Wikidata
- Wikimedia Commons
- Copernicus DEM
- NASA SRTM
- Compatible open urban datasets
- Compatible architectural datasets
- Open tree inventories
- Open public transport datasets
- Open building construction records

Prioritize improving:

- Building classification
- Building heights
- Architectural periods
- Address coverage
- Street furniture
- Vegetation
- Road lanes
- Traffic signals
- Pedestrian crossings
- Public transportation infrastructure
- Parks
- Bridges
- Tunnels

Verify data availability and geographic coverage.

Maintain a centralized provenance registry.

Distinguish between:

- Measured real-world data
- Derived data
- Procedurally inferred data
- Fictional decorative details

Use only appropriately licensed data and assets.

Do not depend on unauthorized scraping,
restricted imagery or paid services without approval.

All data processing must be reproducible.

---

# 7. MOSCOW NEIGHBORHOOD IDENTITY

Moscow must not look identical everywhere.

Implement geographically aware neighborhood profiles.

Examples:

## Historic Center

- Historical architecture
- Ornamental facades
- Narrow streets
- Granite paving
- Decorative lighting
- Pedestrian activity

## Moscow City

- Glass skyscrapers
- Reflections
- Modern architecture
- Business district landscaping
- Dense vertical skyline

## Soviet Residential Districts

- Panel apartment buildings
- Mature trees
- Large courtyards
- Playgrounds
- Local shops
- Residential parking

## Modern Residential Districts

- Contemporary apartment towers
- Colorful architectural panels
- Landscaped courtyards
- Modern street furniture

## Industrial Districts

- Warehouses
- Brick industrial buildings
- Loading areas
- Railway infrastructure
- Utility structures

## Parks and Natural Areas

- Dense vegetation
- Walking paths
- Cycling paths
- Benches
- Water features
- Natural lighting

Use actual geographic characteristics wherever available.

Prevent inappropriate architectural combinations.

---

# 8. USER EXPERIENCE

Maintain a clean, premium, minimalist interface.

The city should dominate the screen.

Improve:

- Opening aerial camera movement
- Transition from aerial view to bicycle
- Location selection
- Search
- Address lookup
- Route planning
- Minimap readability
- Full-screen map
- Navigation instructions
- Touch controls
- Camera controls
- Quality settings
- Sound settings
- Recovery controls

Add where feasible:

- Start at my address
- Random Moscow location
- Scenic cycling routes
- Favorite locations
- Shareable location and camera URLs
- Hide interface mode
- Photo mode
- Time-of-day selection
- Weather selection

All primary interface text should be in Russian.

Avoid unnecessary panels, excessive buttons,
large overlays and visual clutter.

The experience should begin quickly.

---

# 9. SPECIAL FEATURE — WINTER MOSCOW

After core architecture, performance, collision
and summer-mode quality gates are satisfied,
implement an optional winter environment.

Target the atmosphere of Moscow in December.

Include:

- Snow-covered roofs
- Snow-covered sidewalks
- Snow accumulation along roads
- Bare deciduous trees
- Winter vegetation
- Falling snow
- Cold atmospheric lighting
- Warm illuminated apartment windows
- Street illumination
- Festive decorations in appropriate central locations
- Reduced winter visibility
- Snow-dependent bicycle sounds
- Optional slippery bicycle physics
- Bicycle tracks in snow where practical

Winter must be switchable.

Maintain the summer environment.

Do not let winter implementation delay correction
of critical existing defects.

---

# 10. PERSISTENT PROJECT MANAGEMENT

Maintain the following files:

GOAL.md
ARCHITECTURE.md
AGENTS.md
AGENT_STATUS.md
TASK_QUEUE.md
TASKS.json
PROGRESS.md
CHECKPOINT.md
DECISIONS.md
KNOWN_ISSUES.md
BENCHMARKS.md
DATA_SOURCES.md
ASSET_LICENSES.md
VISUAL_AUDIT.md
ACCEPTANCE.md

Create an immutable record of this mission:

MASTER_GOAL_V2.md

Do not modify its requirements without explicit user approval.

Use separate milestone acceptance criteria.

Milestone completion must never be treated
as full mission completion.

Maintain actual agent execution statistics:

- Available concurrency
- Running agents
- Completed agents
- Failed agents
- Blocked agents
- Unique assignments
- Pending assignments
- Unused execution slots
- Reasons for unused slots
- Actual token usage when available
- Actual API cost when available

Do not invent unavailable metrics.

Each task must contain:

- Task ID
- Agent owner
- Priority
- Dependencies
- Owned files
- Expected deliverable
- Acceptance criteria
- Verification evidence
- Current status
- Integration status

Maintain sufficient independent backlog to support
continuous parallel execution.

Use git branches or worktrees where supported.

Avoid overlapping file modifications.

Establish stable APIs and shared interfaces before
large-scale parallel modification.

Create recoverable checkpoints after successful integration.

Preserve existing uncommitted user changes.

---

# 11. DEVELOPMENT PHASES

## PHASE 0 — BASELINE AND ORGANIZATION

- Read current repository.
- Verify current functionality.
- Preserve baseline.
- Capture visual reference screenshots.
- Measure performance.
- Inspect existing defects.
- Establish integration architecture.
- Populate the task queue.
- Start independent baseline and data assignments immediately.

## PHASE 0A — DATA ENRICHMENT BEFORE GRAPHICS

Execute section 6 in full. Require D20 PASS for the current inputs
and exported data before opening phases 1–8. Continue automatically
after PASS within the authorized budget.

## PHASE 1 — TECHNICAL FOUNDATION

- Correct invisible colliders.
- Correct spawn locations.
- Repair road connectivity.
- Implement rendering LOD.
- Implement background processing.
- Improve streaming.
- Establish automated visual testing.
- Improve autonomous robot testing.

## PHASE 2 — ARCHITECTURAL TRANSFORMATION

- Implement architectural families.
- Improve facade generation.
- Add balconies, windows and entrances.
- Improve landmark geometry.
- Improve street materials.
- Create detailed courtyards.

## PHASE 3 — STREET-LEVEL MOSCOW

- Add street infrastructure.
- Add signs and address plates.
- Add traffic lights.
- Add metro entrances.
- Add public transport stops.
- Add detailed vegetation.
- Improve sidewalks and embankments.

## PHASE 4 — LIVING CITY

- Add pedestrians.
- Improve traffic.
- Add public transport.
- Add cyclists.
- Improve urban behavior.
- Add environmental sound.

## PHASE 5 — VISUAL ATMOSPHERE

- Improve lighting.
- Improve shadows.
- Implement sunset and night.
- Improve water.
- Improve weather.
- Improve first-person immersion.

## PHASE 6 — CITYWIDE QUALITY

- Expand quality improvements across all districts.
- Validate geographic coverage.
- Execute large-scale automated exploration.
- Test peripheral neighborhoods.
- Improve performance and memory.
- Resolve regression defects.

## PHASE 7 — WINTER MOSCOW

- Implement optional winter mode.
- Validate seasonal switching.
- Benchmark winter performance.

## PHASE 8 — FINAL VERIFICATION

- Run all automated tests.
- Run visual comparisons.
- Run robot cyclist scenarios.
- Run sustained performance benchmarks.
- Run browser compatibility checks.
- Review licensing.
- Produce production build.
- Prepare release.
- Deploy to the existing authorized destination
  when deployment permission is established.

Phases describe dependencies and milestones.

After the Phase 0A gate, independent work across phases should run simultaneously
whenever technically practical.

Do not force unnecessary sequential execution.

---

# 12. FINAL ACCEPTANCE CRITERIA

The original mission may be considered complete only when
the following requirements have been genuinely verified.

## Data readiness

- Phase 0A independent PASS with reproducible data and evidence.
- Verified profiles drive rendered buildings and infrastructure.
- Report actual use of enriched attributes and unresolved gaps.

## Geographic coverage

- Moscow within MKAD remains continuously explorable.
- Coverage is validated against an actual boundary polygon.
- Major districts have been individually inspected.
- Geographic gaps and unsupported areas are documented.
- Major public cycling routes are traversable.

## Architecture

- At least 12 distinct procedural architectural families.
- At least 50 individually recognizable landmarks.
- Detailed near-distance facades.
- Visible balconies, entrances and windows where appropriate.
- Meaningful geographic variation.
- Recognizable residential neighborhoods.

## Street realism

- Traffic lights.
- Road signs.
- Street name plates.
- Bus stops.
- Metro entrances.
- Street furniture.
- Detailed curbs.
- Pedestrian crossings.
- Shopfronts.
- Residential courtyard objects.

## Living environment

- Animated pedestrians.
- Plausible vehicle traffic.
- Public transportation.
- Other cyclists.
- At least 10 recognizable tree species.
- Environmental audio.
- Dynamic lighting.
- Day and night.

## Gameplay

- Reliable bicycle physics.
- Correct starting positions.
- No known critical invisible collision defects.
- Functional map and search.
- Reliable navigation.
- Shareable locations.
- Functional desktop and mobile controls.

## Technical quality

- Production build succeeds.
- Existing tests remain passing.
- New automated tests cover new systems.
- All original 1,040 robot scenarios executed.
- Unexpected robot failures investigated.
- Sustained movement benchmarks recorded.
- Memory stability verified.
- Streaming stress tests completed.
- No known critical runtime errors.

## Visual quality

- At least 25 geographically distributed locations inspected.
- Consistent before-and-after screenshots available.
- Clear visible improvement over the baseline.
- No major recurring geometry artifacts.
- Independent visual evaluation completed.

## Release

- Reproducible build.
- Documented source data.
- Asset licenses recorded.
- Recoverable previous version.
- Working production release.
- Honest list of remaining limitations.

If any mandatory requirement remains incomplete,
report the mission as IN PROGRESS or PARTIAL.

Do not redefine requirements to produce a PASS verdict.

---

# 13. REPORTING

Communicate with the user in Russian.

Provide concise milestone reports containing:

1. Что реализовано.
2. Что изменилось визуально.
3. Сколько агентов реально работают.
4. Сколько задач завершено.
5. Какие ошибки исправлены.
6. Какие проблемы остаются.
7. Текущие показатели производительности.
8. Сравнение с предыдущей версией.
9. Что выполняется следующим этапом.

Include actual screenshots whenever possible.

Do not require the user to repeatedly ask you
to continue development.

Do not interrupt development merely to provide reports.

Continue until the mission is completed,
a genuine technical blocker is reached,
authorized resources are exhausted,
or the user explicitly pauses development.

---

# 14. FINAL DIRECTIVE

You already have a functioning geographic foundation.

Your next responsibility is to transform that foundation
into a remarkable city.

A player should be able to:

Wake up in a quiet residential courtyard.
Ride past apartment buildings and local shops.
Cross a busy Moscow avenue.
Enter a green park.
Follow the Moscow River.
Pass pedestrians, cyclists and buses.
Ride toward the Kremlin.
Watch the sunset over Moscow City.
Continue exploring after dark.

Every part of that journey should feel connected,
recognizable, detailed and alive.

Prioritize real implementation.
Prioritize visible improvements.
Prioritize geographic authenticity.
Prioritize performance.
Prioritize autonomous verification.

Do not spend the entire session planning.

Do not wait for additional instructions.

Preserve the existing project.
Establish the baseline.
Initialize the full agent organization.
Launch baseline and data workstreams first. Enforce the Phase 0A gate.
Begin implementation immediately.

BUILD LIVING MOSCOW.
