# 086 — Mobile GPU audit (partial, PAUSED)

Status: paused by lead after the first mobile-viewport run. No source edits. Report written from completed measurements and source review; follow-up measurements did not run.

## Evidence run

- Command: headless Chromium via `playwright-core` (SwiftShader args: `--no-sandbox --enable-webgl --ignore-gpu-blocklist --use-angle=swiftshader --enable-unsafe-swiftshader --disable-gpu-sandbox`).
- Context: `viewport 390x844`, `deviceScaleFactor 3`, `isMobile true`, `hasTouch true`; URL `http://127.0.0.1:4173/?quality=low`.
- Runtime env: `matchMedia('(pointer: coarse)').matches === true`, DPR 3, viewport 390x844. Canvas backing store was 312x675 (pixelRatio 0.8 after the FPS-based auto-drop; source starts it at 1 for LOW_QUALITY).
- Cover screenshot saved to `/tmp/086-mobile-cover.png` (1170x2532). The screenshot after starting to ride timed out after 30 s, so the script stopped before the `advance`/tile-growth test.

### getStats — cover phase (after `.cover` + 2.5 s)

```json
{"loaded":9,"pending":0,"queued":0,"buildings":4219,"trees":1270,"triangles":376529,"landmarks":7,"fps":0.11385760967334252,"rendererCalls":136,"rendererTriangles":600092,"pixelRatio":0.8,"phase":"cover","view":"first","modal":null,"cars":42,"pedestrians":120}
```

### getStats — ride phase (after `[data-action=go-start]`, 1.2 s after phase became `ride`)

```json
{"loaded":9,"pending":0,"queued":0,"buildings":4219,"trees":1270,"triangles":376529,"landmarks":7,"fps":0.5825468950250475,"rendererCalls":107,"rendererTriangles":624392,"pixelRatio":0.8,"phase":"ride","view":"first","modal":null,"cars":42,"pedestrians":120}
```

State at ride: lat 55.75373 lon 37.62076, x 216.5 z 230.2, yaw/heading 180 (Red Square start).

FPS numbers are software SwiftShader only (0.11 → 0.58 fps). Do not use them as a real-GPU benchmark. They also mean the automatic quality drop fired almost immediately.

## What LOW_QUALITY / COARSE reduces today (source + measured)

| Lever | Default | LOW_QUALITY / COARSE | Where |
|---|---|---|---|
| Initial pixel-ratio cap | min(dpr, 1.75) | min(dpr, 1) | `src/main.ts:60` |
| Auto pixel-ratio floor | same | adapts to 0.8 (measured) | `src/main.ts:182-184` |
| Tile view radius | 2 → 5x5 | 1 → 3x3 (measured loaded 9) | `src/main.ts:271`, `src/world/streaming.ts:58` |
| Shadow map | on | off; `sun.castShadow=false` | `src/main.ts:265,275` |
| Cars | 90 | 42 (measured) | `src/main.ts:278` |
| Antialias | on | off only when COARSE (not for desktop `?quality=low`) | `src/main.ts:263` |

`const LOW_QUALITY = urlParams.get('quality') === 'low' || COARSE` (`src/main.ts:33`): on a coarse-pointer phone `quality=low` is redundant — the mobile path is always LOW_QUALITY.

## What is still heavy (measured / source)

- **Trees: 1,270 instances in 9 tiles; no reduction hook.** `buildTileGroup` has no quality argument and always instantiates all tile.trees (two InstancedMesh, one per species). `tileGeometry.ts:302-323`.
- **Tile mesh estimate 376,529 triangles for 9 tiles (~41.8k/tile)**, while `rendererTriangles` is 600,092 (cover) / 624,392 (ride): ~224k–248k triangles (36–40% of the rendered total) are outside the per-tile estimate — landmarks (7 loaded), street furniture, labels, sky, bike rig etc. No per-category breakdown was captured.
- **Draw calls are still 107–136** for 9 tiles. Per tile the base group can issue: ground, green, water, roads, markings, up to 8 wall material batches, roofs, 2 tree InstancedMeshes, plus furniture (up to 5 InstancedMeshes) and labels (up to 8 sprites, each 1 draw call).
- **Labels are not reduced:** `MAX_LABELS_PER_TILE = 8` (sprites with shared canvas textures but one draw call each) → up to 72 sprite draws for a 9-tile low-quality set. `streetLabels.ts:17,295-326`.
- **Street furniture is not reduced:** up to 5 InstancedMesh draws/tile at caps MAX_LAMPS 120, MAX_BENCHES 48, MAX_BINS 32, MAX_RAILING_POSTS 160, MAX_BOLLARDS 40. `streetFurniture.ts:25-29,633`. No LOW_QUALITY branch.
- **Pedestrians are not reduced: 120 in both cover and ride** (3 InstancedMeshes, hard cap 120). `pedestrians.ts:18,194-196`. They are already synced/drawn during cover.
- **Lighting is not reduced:** sun + hemi + ambient always exist; `AtmosphereController.applyPreset` still sets shadow map sizes (2048/1024/512), disposes the shadow map and sets `shadow.needsUpdate`/`renderer.shadowMap.needsUpdate`. It has no LOW_QUALITY branch at all. `atmosphere.ts:137-180,187-228`.
- **Fog is not reduced / not used as a distance cutoff:** FogExp2 density 0.00042 afternoon, 0.00052 golden, 0.00062 night; unchanged by LOW_QUALITY. At 0.00042, visibility factor is ~0.84 at 1024 m, ~0.66 at 1500 m, ~0.47 at 2048 m — it does not hide the 3x3 boundary (~1–1.5 km away). `atmosphere.ts:69-108,211`.
- **Sky and facade anisotropy unchanged:** full sky shader clouds/star path runs; `setFacadeAnisotropy(max)` is called regardless of quality (`main.ts:267`).
- **Quality constants are dead:** `QUALITY = { pixelRatioCap: 2, viewDistance: 1300 }` is imported in main.ts (`main.ts:3`) but never read; actual cap is hardcoded 1.75/1 and view distance is only the tile radius.

## Bugs / gaps

1. **`viewRadius=1` does not bound steady-state loaded tiles.** Pruning still uses `STREAM_KEEP_RADIUS` (=3): `if (Chebyshev(t, center) > STREAM_KEEP_RADIUS) dispose` (`streaming.ts:125`). After moving across tile boundaries, previously loaded 3x3 tiles stay loaded (and queued tiles are kept up to radius 4 via `STREAM_KEEP_RADIUS + 1`, lines 73/77). Worst case ~7x7 = 49 tiles instead of 9. Source-implied; the dynamic `advance` test did not run before the pause.
2. **Antialias is tied to COARSE only.** Desktop `?quality=low` keeps MSAA because `antialias: !COARSE`. Should be `!LOW_QUALITY` (or its own flag).
3. **No quality downgrade exists beyond pixel ratio.** `maybeAdaptQuality` only lowers currentPixelRatio from 1 to a 0.8 floor (0.22 steps, 6 s apart) and never lowers tile radius, vegetation, labels, pedestrians or lights; no recovery path. It also runs during cover.
4. **Atmosphere ignores LOW_QUALITY.** It sets shadow sizes/flags and map disposal on every preset change even though shadowMap is disabled at boot; lights/fog/sky are never tiered.
5. **No distance-based cutoffs for trees, labels, furniture or landmarks.** Every mesh in every loaded tile is drawn.
6. **Cover phase already pays for the world:** loaded 9 tiles, 136 renderer calls, 600,092 triangles, 42 cars, 120 pedestrians (measured). Pedestrians and traffic are populated before the user starts.
7. **Shadow-state ordering is fragile:** `AtmosphereController` constructor sets `renderer.shadowMap.enabled = true` and `sun.castShadow = true`; `main.ts:275` disables them only immediately afterwards. Any later constructor/order change would re-enable shadows under LOW_QUALITY.
8. `setViewRadius` only stores the value; it does not request or prune tiles until `updateFocus` runs (fine in steady state, surprising if called alone).

## Concrete cutoffs to adopt (proposal — no source edits made)

- **Trees:** deterministic stride on LOW_QUALITY: keep every second tree (1,270 → ~635 at Red Square), cap ~60/tile and skip trees farther than ~400 m from focus. Same deterministic hash as placement; scale does not change geometry. Optionally use one tree geometry for both species.
- **Labels:** LOW_QUALITY max 2 labels/tile (→ 18 vs up to 72 sprite draws), hide labels beyond ~250–300 m; keep the shared texture cache.
- **Lights:** drop AmbientLight on low (sun without shadows + hemi only = 2 lights); fully skip shadow-map setup/update code. If needed, lower sky shader cloud octaves instead of the whole sky.
- **Fog / far cutoff:** set low FogExp2 density ~0.0010 (visibility ~0.35 at 1024 m) and cap camera.far ~1100 m (or fog out at 900–1100 m) so the 3x3 boundary cannot be seen. Current density must rise from 0.00042; add a LOW_QUALITY fog preset rather than reusing afternoon.
- **Tiles:** make LOW_QUALITY pruning radius = viewRadius (=1) so loaded tiles cap at 9; this is the single biggest fix (theoretically 49 tiles).
- **Crowds:** pedestrians 120 → 40 on LOW_QUALITY, traffic 42 → 24, and don't populate them during cover.
- **Sanity targets after those cuts:** ≤40 rendererCalls and ≤250k rendererTriangles for 9 low tiles (today 107–136 calls / 600–624k triangles).
- Priority: (1) tile-prune/radius bug, (2) tree + label + pedestrian cuts, (3) fog/far cutoff, (4) lights/shadow code.

## Not done / blockers

- PAUSED on lead instruction before `advance()` tile-growth measurement, per-category triangle breakdown, or a desktop `?quality=low` contrast run.
- No typecheck/build/tests were run (no source edits were made).
- No real phone / real GPU measurement; all FPS evidence is SwiftShader and not a performance verdict.
- Only the mobile `quality=low` cover + first ride stats were captured; the screenshot at ride timed out at 30 s on SwiftShader.