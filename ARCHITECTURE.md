# BIKE MOSCOW — architecture (v1)

## Stack
TypeScript · Vite · Three.js (WebGL2) · Python 3.11 (pyosmium, Shapely, NumPy) · Node test harness. Static, client-only, zero backend required.

## Coordinate & unit conventions
- Units: metres; Y up. X = east, Z = south. Origin `lat0=55.7558, lon0=37.6173` (Moscow Kremlin).
- Local tangent-plane transform: `x=(lon-lon0)*cos(lat0)*R*pi/180`, `z=-(lat-lat0)*R*pi/180`, `R=6371008.8`.
- World is partitioned into 1024 m square tiles. `tx=floor(x/1024)`, `tz=floor(z/1024)`. Tile-local geometry coordinates are 0..1024 (decimetre rounded).
- Deterministic seeds: `seed = hash(tx,tz,feature_index)`; geometry never depends on load order.
- Elevation: SRTM N55E037 one-degree tile, block/area averaged to a compact height field; sea-level metres. Render heights are offset so the chosen spawn area sits near y=0.

## Independent layers
1. **Geodata** (`tools/geo`, `public/world`): PBF + DEM → streamed tile JSON.
2. **Hydration** (`src/world`): raw tile → typed data → merged geometry, colliders, instanced vegetation and landmark meshes.
3. **Simulation** (`src/gameplay`): bicycle state, input, collision grid, camera and landing transition.
4. **Presentation** (`src/render`, `src/ui`, `src/audio`): sky, water, lighting, HUD, minimap, audio.
5. **QA** (`tools/qa`, `tests`): headless Chromium robot rides, screenshots, benchmarks, geographic checks.

## Tile schema v1 (`public/world/tiles/{tx}_{tz}.json`)
```ts
interface RawTile {
  v: 1; tx: number; tz: number; size: 1024;
  buildings: { p: [number, number][]; h: number; s: number; n?: string }[];
  roads: { p: [number, number][]; c: number; w: number; n?: string; b?: 1 }[];
  water: { o: [number, number][]; h?: [number, number][][] }[];
  green: { o: [number, number][]; h?: [number, number][][]; k: number }[];
  trees?: [number, number, number][]; // local x, z, scale
}
```
All coordinates are tile-local metres. Road class codes: 0 motorway, 1 trunk, 2 primary, 3 secondary, 4 tertiary, 5 residential, 6 service, 7 living street, 8 pedestrian, 9 footway, 10 cycleway, 11 path, 12 other. Style codes: 0 historic, 1 Stalin, 2 Soviet panel, 3 modern, 4 industrial, 5 civic, 6 religious, 7 glass tower.

Other world files: `world/manifest.json` (coverage, counts, attribution, release hash), `world/terrain.json` (height grid), `world/search.json` (name index), `world/overview.png` (rendered offline map), `world/attribution.txt`.

## World streaming & precision
- `StreamingWorld` keeps a 5×5 tile window at street level (radius 2) plus a low-detail far ring, loads concurrently with AbortController, disposes beyond radius 3.
- A floating-origin offset is applied by shifting the root group by `-player.position`; simulation stays in true world metres.
- Tile visuals are merged by material (≤ 10 draw calls/tile) and static tiles are never rerendered. InstancedMesh handles trees and street lamps.
- LOD: near tiles include decoration and shadows; farther tiles drop decoration. Pixel ratio is capped and lowered on coarse pointers.

## Physics/collision contract
- Bicycle state: x,z,heading,speed,lean,steer. Max 7.5 m/s (sprint 11 m/s), acceleration 3.4 m/s², braking 7 m/s², drag, rolling resistance, slope term.
- Collision: tile-level 16×16 collision cells store circle/polygon indexes. Rider is a 0.45 m circle. Movement is swept in substeps, then projected out of polygons and allowed to slide.
- No collision with roofs/terrain beyond elevation check. Water is blocked unless a road flagged `bridge:1` is within its carriageway; bollards/props are decorative.
- Boundaries: outside delivered tile coverage the bike is stopped and a quiet 'edge of the map' chip appears.

## Experience state machine
`loading → cover-flyover → explore → landing → ride ↔ map/menu`. URL query carries `lat,lon,heading,view`. Start presets are real coordinates.

## Performance budget
Entry JS target < 2 MB compressed; first tile request starts immediately; 5×5 window lazy; sky/water shaders simple; shadows 1024/2048 and optional. Test results belong in BENCHMARKS.md, never assumed.

## Module ownership
See AGENTS.md and agents/registry.json. Shared interfaces live in `src/types.ts`, `src/config.ts`, `src/geo/coords.ts`. Agents must not edit another owner's files without lead integration.
