import fs from 'node:fs';
import path from 'node:path';

// BIKE MOSCOW accountability roster. 100 scoped specialist agents in ten teams.
const teams = {
  '01': ['Leadership and Architecture', [
    ['Chief Architect and Technical Director','own system boundaries, coordinate conventions and release decisions','ARCHITECTURE.md,src/config.ts,src/types.ts','Architecture review: every module has an owner and a typed interface.'],
    ['Agent Orchestration and Task Distribution','maintain the 100-role roster, dependency graph and assignment ledger','tools/agents/seed.mjs,agents/registry.json,TASKS.json','Registry validates: 100 unique agents, 100 tasks, valid dependency ids.'],
    ['Integration and Dependency Management','keep the build reproducible and integrate changes from worker branches','package.json,vite.config.ts,scripts/verify.mjs','Clean install, typecheck and production build succeed.'],
    ['Product Experience and Visual Direction','define the Moscow art direction and interaction flow','docs/VISUAL_DIRECTION.md,src/render/palette.ts','Design checklist passes: warm summer light, Cyrillic UI, unmistakable Moscow cues.'],
    ['Quality Control and Acceptance','run acceptance gates and maintain defects','docs/ACCEPTANCE.md,KNOWN_ISSUES.md,tests/acceptance.mjs','Every definition-of-done item is evidenced or flagged as not met.']
  ]],
  '02': ['Geographic Data', [
    ['OpenStreetMap Data Pipeline','build the reproducible PBF-to-tile pipeline','tools/geo/build_world.py,data/processed/stats.json','Pipeline runs from raw PBF and emits valid tile schema v1.'],
    ['Overture Maps Data Pipeline','evaluate Overture releases for missing footprints/heights and document licensing','docs/data/OVERTURE.md','Availability, coverage, license and a go/no-go decision documented.'],
    ['Moscow Open Data Integration','evaluate data.mos.ru datasets for buildings, roads and public spaces','docs/data/MOSCOW_OPEN_DATA.md','Dataset URLs, licenses, formats and coverage verified; no unlicensed ingestion.'],
    ['Coordinate Systems and Geospatial Alignment','own local metric CRS and round-trip transforms','src/geo/coords.ts,tools/geo/crs.py','Round trip error under 1 mm at 20 km; tile origin is deterministic.'],
    ['Building Footprint Processing','clean, simplify, orient and filter building polygons','tools/geo/buildings.py,tools/geo/test_buildings.py','Invalid rings dropped; minimum area applied; no self-intersections.'],
    ['Building Height and Floor Estimation','parse measured height/levels and document inferred defaults','tools/geo/heights.py,src/world/buildingHeights.ts','Measured vs inferred share reported per tile; deterministic fallback.'],
    ['Road Network Extraction','extract highway classes, widths and connectivity','tools/geo/roads.py,src/world/roadTypes.ts','All driveable and cycleable OSM highway classes mapped; counts reported.'],
    ['Pedestrian and Cycling Network','extract footways, cycleways, paths, steps and pedestrian areas','tools/geo/paths.py,src/gameplay/surfaces.ts','Pedestrian/cycle classes present in tiles; bridges flagged.'],
    ['Terrain and Elevation','sample SRTM into a sea-level height field and expose terrain sampler','tools/geo/terrain.py,src/world/terrain.ts','Height sampler bilinear; provenance and no-data handling documented.'],
    ['Rivers and Water Geometry','extract multipolygon water and waterways including Moscow River','tools/geo/water.py','Water rings closed and clipped to tiles; river/canal coverage verified.'],
    ['Geographic Tile Generation','partition features into 1024 m streaming tiles without seams','tools/geo/tiles.py','Every non-empty tile validates; feature count variance acceptable.'],
    ['Data Validation and Deduplication','validate schema, rings, coordinate ranges and duplicate features','tools/geo/validate_world.py,data/processed/validation.json','Zero schema errors; known dedupe limitations documented.']
  ]],
  '03': ['Buildings and Architecture', [
    ['Procedural Building Engine','turn raw footprints/heights into merged extruded geometry','src/world/tileGeometry.ts','Extrusions watertight; roofs triangulated; deterministic.'],
    ['Soviet Khrushchyovka Buildings','classify and render 5-storey panel housing rows','src/world/styles.ts','Panel style has low-rise facade, district context and roof parapet.'],
    ['Soviet Brezhnevka Buildings','classify and render 9-16-storey panel housing','src/world/styles.ts','Tall panel style distinct from Khrushchyovka.'],
    ['Stalinist Architecture','render monumental stone buildings with heavy cornices','src/world/styles.ts','Stalin style applied near Garden Ring and major avenues.'],
    ['Pre-Revolutionary Moscow Architecture','render warm stucco historic facades','src/world/styles.ts','Historic style applied to central core.'],
    ['Modern Residential Complexes','render contemporary residential blocks','src/world/styles.ts','Modern palette and tower/plate massing in outer districts.'],
    ['Moscow City Skyscrapers','build model of the glass towers cluster','src/world/landmarks/moscowCity.ts','Cluster reads as Moscow City from the air and at street level.'],
    ['Industrial Buildings','render low industrial, warehouse and utility polygons','src/world/styles.ts','Industrial style has brick/concrete tones and sparse windows.'],
    ['Commercial and Office Buildings','render offices, malls and mixed-use blocks','src/world/styles.ts','Commercial styles and roof signage band applied.'],
    ['Churches and Religious Architecture','render Orthodox church massing and onion domes','src/world/landmarks/church.ts','Gold onion dome silhouette; cross visible against sky.'],
    ['Building Facades and Materials','own shared facade textures and tint system','src/render/facadeMaterials.ts','Atlas textures repeat without seams; no per-frame allocations.'],
    ['Windows and Balconies','add window grids and balcony-like relief to residential facades','src/render/facadeMaterials.ts','Window pattern repeats; residential styles distinguish balconies.'],
    ['Roofs and Rooftop Structures','render parapets and deterministic rooftop boxes','src/world/roofs.ts','Rooftop units sparse, deterministically seeded, never floating.'],
    ['Ground-Floor Shops and Entrances','add lit ground-floor shop bands and entrances','src/world/groundFloor.ts','Central building bases show shop bands and doors.'],
    ['Courtyards and Residential Spaces','fill block interiors with greenery and yard furniture','src/world/courtyards.ts','Selected residential tiles contain courtyard trees and benches.']
  ]],
  '04': ['Moscow Landmarks', [
    ['Moscow Kremlin Exterior and Red Square','build Kremlin walls and tower silhouettes','src/world/landmarks/kremlin.ts','Red brick walls, Spasskaya clock tower and crenellations recognizable.'],
    ['Saint Basil\'s Cathedral','build original multi-dome landmark model','src/world/landmarks/saintBasil.ts','Patterned onion domes and tent tower visible from aerial start.'],
    ['GUM and Historical Museum','build both Red Square landmark facades','src/world/landmarks/gum.ts','Long GUM arcade and red-brick museum facade present.'],
    ['Cathedral of Christ the Saviour','build white cathedral with gold dome','src/world/landmarks/christSaviour.ts','White massing, four gold domes and tall central silhouettes.'],
    ['Moscow State University','build main MSU tower','src/world/landmarks/msu.ts','Stalinist tiered main building with spire on Vorobyovy Gory.'],
    ['Moscow City Business District','own landmark placement and city cluster composition','src/data/landmarks.ts','All principal City towers placed at real coordinates.'],
    ['Bolshoi Theatre and Theatre Square','build neoclassical Bolshoi model','src/world/landmarks/bolshoi.ts','Portico columns, pediment and Apollo quadriga silhouette.'],
    ['VDNKh','build main entrance arch and pavilion forecourt','src/world/landmarks/vdnkh.ts','Triumphal arch and central pavilion recognizable.'],
    ['Ostankino Tower','build slender TV tower with observation deck','src/world/landmarks/ostankino.ts','Tower silhouette over 500 m high with observation deck.'],
    ['Seven Sisters Skyscrapers','build the seven Stalinist high-rises','src/world/landmarks/sevenSisters.ts','Seven distinct tiered spire buildings placed at real sites.'],
    ['Luzhniki Stadium','build large bowl stadium with roof rim','src/world/landmarks/luzhniki.ts','Oval arena with stadium floodlight rim distinguishable from air.'],
    ['Major Bridges and Architectural Monuments','add landmark bridge masonry and typology','src/world/landmarks/bridges.ts','Moskvoretsky and embankment bridge spans sit on the river correctly.']
  ]],
  '05': ['Streets and Urban Environment', [
    ['Road Geometry and Asphalt','generate road ribbon geometry','src/world/tileGeometry.ts','Roads have smooth miter joins, endpoint caps and per-class colors.'],
    ['Sidewalks and Curbs','add sidewalk ribbons and curb edges','src/world/tileGeometry.ts','Major roads show raised/sidewalk contrast, no z-fighting.'],
    ['Road Markings and Crosswalks','add lane dashes and zebra crossings','src/world/roadMarkings.ts','Lane dashes on primary roads; crosswalk geometry at nodes.'],
    ['Russian Traffic Signs','render original Russian sign atlas','src/world/streetFurniture.ts,public/textures/signs.svg','Yield/pedestrian/priority signs use Russian forms, no copyrighted art.'],
    ['Traffic Lights','place traffic lights at major intersections','src/world/streetFurniture.ts','Signal heads appear at selected major junctions.'],
    ['Moscow Street Lamps','render warm street lamps along embankments and boulevards','src/world/streetFurniture.ts','Double-arm lamps on selected avenues; instanced.'], 
    ['Bus Stops and Public Transport Infrastructure','add bus stop shelters and tram stops','src/world/streetFurniture.ts','Selected stops visually distinct and placed on roadside.'],
    ['Moscow Metro Entrances','mark metro entrances and add station beacons','src/data/landmarks.ts,src/world/metroMarkers.ts','Red M marker and station names visible in central area.'],
    ['Benches, Bins and Street Furniture','add benches and bins to parks','src/world/streetFurniture.ts','Instanced benches/bins along central park paths.'],
    ['Fences, Bollards and Barriers','add embankment railings and park bollards','src/world/streetFurniture.ts','Embankment railing present along Moscow River.'],
    ['Cyrillic Street Names and Address Plates','generate original Cyrillic street/address label sprites','src/world/streetLabels.ts,public/fonts','Street names remain Cyrillic and legible up close.'],
    ['Bicycle Infrastructure and Rental Stations','mark cycle lanes and rental stations','src/world/bikeInfra.ts','Cycle lanes highlighted; rental station markers placed centrally.']
  ]],
  '06': ['Nature and Environment', [
    ['Tree Placement and Distribution','place deterministic trees inside real parks','src/world/trees.ts','Trees do not enter waterways or building footprints.'],
    ['Procedural Tree Species','create low-poly birch, linden, poplar and maple materials','src/world/trees.ts','At least four distinct tree silhouettes with vertex colors.'],
    ['Grass, Bushes and Vegetation','layer grass polygons and bushes','src/world/greenery.ts','Green polygons follow real OSM land cover and sit above terrain.'],
    ['Gorky Park and Muzeon','style and furnish Gorky Park/Muzeon','src/world/parks.ts','Park trees, paths and river edge read clearly at Gorky Park.'],
    ['Zaryadye Park','model Zaryadye park landscape','src/world/parks.ts','Green wedge, paths and floating bridge placed near Kremlin.'],
    ['Sokolniki and Forest Parks','add dense tree cover to large parks','src/world/trees.ts','Tree density scales with forest tags; no catastrophic draw count.'],
    ['Moscow River Water Rendering','shader for river reflections, ripples and color','src/render/waterMaterial.ts','Animated Fresnel water reads as river in summer light.'],
    ['Sky, Clouds and Atmospheric Perspective','procedural summer sky, clouds, fog and sun','src/render/sky.ts','Warm afternoon gradient, cloud wisps, believable horizon haze.']
  ]],
  '07': ['Gameplay and Simulation', [
    ['Bicycle Physics','own acceleration, drag, steering, lean and slope model','src/gameplay/player.ts','Ride feels responsive: brake, coast, sprint; dt clamped.'],
    ['Bicycle Model and Animations','build original bicycle and rider model','src/world/bikeModel.ts','Wheels spin, steering turns, visible third-person bicycle.'],
    ['First-Person Camera','own eye-height camera and handlebar framing','src/gameplay/camera.ts','Camera at 1.65 m above ground; no clipping through facade.'],
    ['Collision Detection','own spatial index and circle-vs-building collision','src/gameplay/collision.ts','Bike never enters a building; slide response tested.'],
    ['Keyboard and Mouse Controls','bind WASD/arrows, mouse look, Shift, Space, F, M, R, Esc','src/gameplay/input.ts','All specified controls work and pointer lock releases cleanly.'],
    ['Mobile and Touch Controls','add virtual joystick, brake and look area','src/ui/touch.ts','Touch can ride and look on a phone viewport.'],
    ['Vehicle Traffic Simulation','animate modest deterministic traffic on primary roads','src/world/traffic.ts','Traffic moves at plausible speed and does not block collisions.'],
    ['Pedestrian Simulation','animate low-poly pedestrians on central sidewalks','src/world/pedestrians.ts','Pedestrians loop near squares, deterministic, capped.'],
    ['Route Navigation and Minimap','draw local minimap with roads, water and rider arrow','src/ui/minimap.ts','M toggles map; player and heading shown accurately.'],
    ['Location Search and Teleportation','search index + fly-to location selection','src/ui/search.ts,src/data/places.ts','Search by Russian/English name lands at valid coordinate.']
  ]],
  '08': ['Rendering and Performance', [
    ['Core Rendering Engine','own renderer setup, resize and frame loop','src/main.ts,src/render/engine.ts','Renderer starts WebGL2, handles resize/visibility.'],
    ['World Streaming','load tiles around player with cancellation and LRU','src/world/streaming.ts','No all-city load; far tiles disposed; seams closed.'],
    ['Level of Detail System','distance-based detail and reduced distant decoration','src/world/lod.ts','Near tiles full geometry, far tiles reduce decorative instances.'],
    ['GPU Instancing','instance trees, lamps and repeated furniture','src/world/instancing.ts','Repeated props use InstancedMesh; instance counts reported.'],
    ['Geometry Optimization','merge tile geometry and quantize attributes','src/world/tileGeometry.ts','One merged mesh per material family; draw calls bounded.'],
    ['Texture Compression and Atlases','use compact generated facades and atlases','src/render/facadeMaterials.ts','No oversized textures; texture bytes budget respected.'],
    ['Web Workers and Background Processing','move optional tile hydration off main thread','src/workers/tile.worker.ts','Worker path optional and falls back safely.'],
    ['Occlusion and Frustum Culling','enable culling and bounds tuning','src/world/streaming.ts','Frustum culling active; far group visibility toggled.'],
    ['Lighting and Shadows','sun, hemisphere and shadow budget','src/render/lighting.ts','Shadows follow player; low quality can disable them.'],
    ['Memory Management','dispose geometries/materials and cap cache','src/world/streaming.ts','Steady-state memory after 5 minutes bounded in benchmark.'],
    ['Startup Time Optimization','ship small entry bundle, lazy load geodata','src/main.ts','First interactive cover under target on test connection.'],
    ['Mobile GPU Optimization','dynamic pixel ratio and reduced quality preset','src/render/quality.ts','Mobile preset lowers DPR/shadow/vegetation.']
  ]],
  '09': ['Experience and Audio', [
    ['Opening Aerial Cinematic','choreograph flyover around Kremlin and Moscow River','src/ui/cover.ts,src/gameplay/flyover.ts','Aerial view clearly reads Red Square/Kremlin at load.'],
    ['Landing and Bicycle Transition','smoothly land camera into bike mode','src/gameplay/landing.ts','Transition ends in valid bike pose with no camera jump.'],
    ['Minimalist User Interface','own title card, HUD and hint chips','index.html,src/style.css,src/ui/hud.ts','Clean usable UI with no sign-up or installation.'],
    ['Moscow Ambient Audio','procedural city ambience and birds','src/audio/audio.ts','Audio starts only after gesture; mute works.'],
    ['Bicycle and Environmental Sound Effects','freewheel ticks, wind and bell sounds','src/audio/audio.ts','Sounds respond to speed; no assets required.'],
    ['Time of Day and Weather','day/golden hour/night presets','src/render/atmosphere.ts','Warm afternoon default; presets documented and switchable.']
  ]],
  '10': ['Autonomous Testing and Release', [
    ['Autonomous Robot Cyclist','headless robot rides routes and reports failures','tools/qa/robot-cyclist.mjs','Robot exercises routes from seeded starts and records structured failures.'],
    ['Automated Collision Testing','test collision index against building polygons','tests/collision.test.mjs','Collision tests cover inside/outside/slide cases.'],
    ['Geographic Accuracy Testing','check known landmark coordinates and tile bounds','tools/qa/geography-check.mjs','Known places within 25 m of expected coordinates.'],
    ['Visual Regression Testing','screenshot baseline and pixel-diff gate','tools/qa/visual-check.mjs','Screenshots stored for aerial, ride, map, mobile.'],
    ['Performance Benchmarking','measure FPS, load, memory, draw calls','tools/qa/benchmark.mjs,BENCHMARKS.md','Benchmark hardware/browser/conditions documented honestly.'],
    ['Cross-Browser and Device Testing','test Chromium plus mobile viewport','tools/qa/device-check.mjs','Desktop and 390x844 mobile pass smoke.'],
    ['Deployment and Infrastructure','publish production build and verify URL','tools/deploy,README.md','Live URL returns 200; deployment evidence recorded.'],
    ['Final Independent Product Evaluation','audit delivered experience against brief','docs/FINAL_EVALUATION.md','Findings and unmet items listed without euphemism.']
  ]]
};

const titleToSlug = s => s.toLowerCase().replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'').slice(0,42);
let agents=[]; let id=1;
const teamOrder=['01','02','03','04','05','06','07','08','09','10'];
for (const teamCode of teamOrder) {
  const [teamName,rows]=teams[teamCode];
  for (const [role,mission,owns,acceptance] of rows) {
    agents.push({agent_id:String(id).padStart(3,'0'), agent_number:id, team:Number(teamCode), team_code:teamCode, team_name:teamName,
      name:role, slug:titleToSlug(role), mission, owned_files:owns.split(',').map(x=>x.trim()),
      deliverable:acceptance.split('.')[0], acceptance_criteria:acceptance, runtime:id===1?'lead':'roster'});
    id++;
  }
}
if(agents.length!==100) throw new Error('Roster must contain exactly 100 agents, got '+agents.length);
const taskOverrides = {
 1:['done','architecture established; interfaces typed'],2:['in_progress','roster seeded; task ledger generated'],3:['in_progress','manifest and dependencies installed'],4:['in_progress','art direction documented'],5:['in_progress','acceptance gates defined'],6:['in_progress','tile pipeline underway'],9:['in_progress','local CRS being tested'],16:['in_progress','tile generation running'],18:['in_progress','procedural tile geometry underway'],33:['in_progress','Kremlin exterior underway'],34:['in_progress','Saint Basil model underway'],65:['in_progress','bicycle physics underway'],66:['in_progress','bike model underway'],67:['in_progress','camera system underway'],68:['in_progress','collision index underway'],69:['in_progress','input map underway'],73:['in_progress','minimap underway'],74:['in_progress','search underway'],75:['in_progress','renderer bootstrap underway'],76:['in_progress','streaming underway'],89:['in_progress','HUD underway'],87:['in_progress','opening flyover underway'],88:['in_progress','landing transition underway'],93:['in_progress','robot harness underway'],97:['in_progress','benchmark harness underway'],99:['in_progress','deployment investigation underway'],100:['planned','final audit pending']
};
const now=new Date().toISOString();
const tasks=agents.map(a=>{
  const [status,note]=taskOverrides[a.agent_number]||['planned','assigned; awaiting dependency'];
  return {task_id:'BM-'+String(a.agent_number).padStart(3,'0'),agent_id:a.agent_id,agent_name:a.name,title:a.name,status,dependencies:[],
    owned_files:a.owned_files,acceptance_criteria:a.acceptance_criteria,test_results:note,blockers:[],
    integration_status:status==='done'?'integrated':status==='in_progress'?'in_progress':'not_started',updated_at:now};
});

const root=process.cwd();
fs.mkdirSync(path.join(root,'agents'),{recursive:true});
fs.writeFileSync(path.join(root,'agents/registry.json'),JSON.stringify({project:'BIKE MOSCOW',version:1,count:100,note:'100 scoped accountability roles; runtime concurrency is bounded by the harness (max 8).',agents},null,2)+'\n');
fs.writeFileSync(path.join(root,'TASKS.json'),JSON.stringify({project:'BIKE MOSCOW',version:1,count:100,tasks},null,2)+'\n');
let md='# BIKE MOSCOW — 100-role agent registry\n\nThe organization is defined as exactly 100 specialist accountability roles. A rotating runtime council (max 8 concurrent subagents) executes scoped work while the roster records ownership and acceptance. This is an ownership ledger, not a claim that 100 models run simultaneously.\n\n';
for (const code of teamOrder) {
  const [teamName,rows]=teams[code];
  md+='## Team '+code+' — '+teamName+' ('+rows.length+' agents)\n\n| # | Agent | Owned files | Acceptance |\n|---:|---|---|---|\n';
  for (const [role,mission,owns,acceptance] of rows) { const n=agents.find(a=>a.name===role).agent_number; md+='| '+n+' | '+role.replaceAll('|','\\|')+' | '+owns.split(',').map(x=>'<code>'+x.trim()+'</code>').join('<br>')+' | '+acceptance.replaceAll('|','\\|')+' |\n'; }
  md+='\n';
}
fs.writeFileSync(path.join(root,'AGENTS.md'),md+'\nMachine-readable roster: agents/registry.json. Task ledger: TASKS.json and TASKS.md.\n');

let tmd='# TASKS — assignment ledger\n\nStatus legend: planned · in_progress · done · blocked. Machine-readable acceptance, ownership and test results live in TASKS.json.\n\n| Task | # | Agent | Status | Acceptance |\n|---|---:|---|---|---|\n';
for(const t of tasks){ tmd+='| '+t.task_id+' | '+Number(t.agent_id)+' | '+t.agent_name.replaceAll('|','\\|')+' | '+t.status+' | '+t.acceptance_criteria.replaceAll('|','\\|')+' |\n'; }
fs.writeFileSync(path.join(root,'TASKS.md'),tmd+'\n');
console.log('Seeded '+agents.length+' agents and '+tasks.length+' tasks');
