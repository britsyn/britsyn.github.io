# BIKE MOSCOW — working brief for specialist agents

## Repo and commands
- Workspace: /Users/artembritsyn/Downloads/bike_msc (Vite + TypeScript + Three.js + Python-derived world tiles).
- Typecheck: `NPM_CONFIG_CACHE=$PWD/.npm-cache npx tsc --noEmit`
- Build: `NPM_CONFIG_CACHE=$PWD/.npm-cache npm run build`
- Tests use tsx: `NPM_CONFIG_CACHE=$PWD/.npm-cache npx tsx --test tests/<name>.test.ts`
- A production preview server is running at http://127.0.0.1:4173 (do not kill or restart it; rebuilding replaces dist and the server serves new hashed assets).
- Headless Chrome path: `/Applications/Google Chrome.app/Contents/MacOS/Google Chrome`; playwright-core is installed.
- For software-WebGL headless runs use args: --no-sandbox --enable-webgl --ignore-gpu-blocklist --use-angle=swiftshader --enable-unsafe-swiftshader --disable-gpu-sandbox.

## App state (current)
- Flow: loader → cover orbit → choose place / start → aerial landing → ride. UI is already wired.
- URL params: lat, lon, h (compass heading degrees), view=first|third, time=afternoon|golden|night, quality=low (for fast headless QA; no shadows, 3x3 tiles, 42 cars).
- 1404 OSM-derived tiles in public/world (198,951 buildings; 479,461 road records; 2,548 water; 86,566 green; 276,843 trees); 257×257 SRTM terrain; manifest/search/overview present. Subagent deliverables: streetFurniture, streetLabels, traffic, pedestrians integrated.
- Key modules: src/main.ts (wiring/loop), src/world/tileGeometry.ts, src/world/streaming.ts, src/gameplay/{player,camera,input,collision}.ts, src/ui/{ui,minimap,touch}.ts, src/render/{atmosphere,sky,waterMaterial,facadeMaterials}.ts, src/world/landmarks.ts (original procedural models).
- Known current limits: geometry-heavy (about 155 GPU calls in quality=low; 1.7M triangles) and software WebGL is only ~1-4 fps; this is not a real-GPU benchmark. Full default has 5×5 tiles and shadows. Performance claims must be measured, never assumed.

## Debug API (in the browser, after page boot)
`window.__bikeMoscow` exposes:
- `ready` (promise), `getState()` → `{phase, view, x,z, lat,lon,yaw,heading,speed,speedKmh,place,modal,viewMode,fps,audioMuted,loadedTiles}`
- `getStats()` → world counters + rendererCalls, rendererTriangles, pixelRatio, cars, pedestrians, fps
- `teleport(lat, lon, heading?)` → returns Promise resolving after landing; `go(startPlaceId)`
- `advance(seconds, {throttle, brake, back, steer, sprint})` → deterministic 60 Hz physics advance with guaranteed 3×3 loading; returns state. (Use this instead of holding W while SwiftShader runs at 1 fps.) `steer` +1 = left.
- `setView('first'|'third')`, `setTimePreset('afternoon'|'golden'|'night')`, `isBlockedAt(lat,lon,r)`, `recover()`, `openMap()`, `shareUrl()`.
- Open cover: `.cover`; CTA `[data-action=go-start]`; open places `[data-action=open-places]`; close modal `.modal-close` or Escape; HUD shown on `.hud`; minimap canvas `#minimap-canvas`; big map `#bigmap-canvas`.

## Rules
- Only write the files assigned in your prompt and your report `docs/agent-reports/NNN-*.md`; never edit another owner's source without explicit permission.
- No git commits. No paid services. Never print credentials/env secrets.
- Report actual execution, failures and caveats. Final chat reply ≤80 words; put detail in the report file.
- Leave a short evidence line: commands run, counts, pass/fail. Do not claim tests you did not run.
