# Agent 078 — GPU instancing / draw-call audit (FINAL)

Resumed after the lead's pause and finalised against the **`index-B7Td6Qks.js`** build served from http://127.0.0.1:4173 (HTTP 200). **No source edits** (`src/world/instancing.ts` does not exist); only `docs/agent-reports/078-*` evidence files were written.

- Role: 078, Team 08 — GPU Instancing (owned file `src/world/instancing.ts`, absent in this workspace).
- Measured: 2026-12-22 ~16:12–16:20 MSK with Playwright + bundled Chrome (`--use-angle=swiftshader`), 1280×720, headless.
- Location: `__bikeMoscow.go('red-square')` → ride, `view: first`, heading 140; same tile for both modes.
- Methods: `window.__bikeMoscow.getStats()` only for the headline numbers. A separate run additionally used a test-time route rewrite that exposed scene objects (getter, not a stale copy) and toggled family visibility to attribute `renderer.info.render.calls`; it wrote no source file. Breakdown family deltas sum exactly to the baseline (181 calls / 796,019 tris at low).

## 1. Headline numbers (getStats, after tiles settle)

| Metric | low (`?quality=low`, 3×3) | default (no param, 5×5) |
|---|---:|---:|
| loaded tiles | 9 | 25 |
| buildings | 4,219 | 12,317 |
| trees | 1,270 | 4,056 |
| world `triangles` (getStats) | 369,197 | 1,049,451 |
| landmarks | 7 | 9 |
| cars | 42 | 90 |
| pedestrians | 120 | 120 |
| pixelRatio | 0.8 | 0.8 |
| **rendererCalls** | **166 → 175** (settled); breakdown run 181 | **467 → 492** (settled); breakdown run 484 |
| **rendererTriangles** | **746,881 → 778,222**; breakdown 796,019 | **1,588,297 → 1,699,440**; breakdown 1,694,262 |
| fps (SwiftShader, not GPU benchmark) | 0.40–1.32 | 0.35–3.75 |

Default therefore costs ~**2.8× the low-quality calls** and ~**2.2× the triangles** (settled 492/175 calls, 1,699,440/778,222 tris). Cover snapshots just for context: low 174 calls / 696,933 tris; default 351–353 / ~1.58M.

Caveat: one earlier default run reported 347 calls / 1,473,486 tris (close to a shadow-off count of 339); it was not reproduced by three later default runs (475/484/492/499 calls) and is excluded from the representative range. Adaptive resolution also drops pixelRatio from 1 to 0.8 within seconds. Run-to-run culling noise is ~±10 calls at low.

## 2. Where the draw calls come from — low quality (9 tiles, 181 calls, 796,019 tris)

Family totals from per-family visibility toggles (exact; sums equal baseline):

| Family | calls | share | triangles | share | instances |
|---|---:|---:|---:|---:|---:|
| landmarks (per-material merged meshes) | **45** | 24.9% | 53,913 | 6.8% | — |
| facade style batches `walls_0…6` | **32** | 17.7% | 39,338 | 4.9% | — |
| street labels (`THREE.Sprite` ×72) | **28** | 15.5% | 56 | <0.1% | 72 sprites |
| street furniture (5 InstancedMesh kinds) | **26** | 14.4% | **485,656** | **61.0%** | 3,346 |
| ground+green+water+roads+markings+roofs | 35 | 19.3% | 119,728 | 15.0% | — |
| trees (linden + birch InstancedMesh) | 10 | 5.5% | 59,120 | 7.4% | 1,270 |
| ambient: traffic 1 + pedestrians 3 + sky 1 | 5 | 2.8% | 38,208 | 4.8% | 42 cars, 120 peds |
| bike rig | 0 | — | 0 | — | 100 culled meshes |
| **total** | **181** | | **796,019** | | |

Style-batch detail: `walls_0` 6, `walls_1` 3, `walls_2` 4, `walls_3` 5, `walls_4` 5, `walls_5` 4, `walls_6` 5, `walls_7` 0 calls. 58 wall meshes exist in view; 7 of 8 styles per tile are typical.

Furniture detail (calls / tris / instances): lamps 5 / 314,400 / 1,080 — **39.5% of all triangles by itself**; benches 7 / 59,580 / 427; bins 6 / 29,568 / 259; railings 4 / 75,520 / 1,441 posts; bollards 4 / 6,588 / 139. Draws are already instanced (45 InstancedMesh → 26 drawn after frustum culling), but the 6-segment lamp geometry is the triangle hotspot.

Labels: 72 sprites exist (8 per tile, `MAX_LABELS_PER_TILE = 8`), 28 are drawn after culling. Every sprite is its own draw call and its own cached SpriteMaterial/512×128 CanvasTexture. This is pure draw-call overhead (56 triangles total).

### Per-tile children / calls (low)

- 9 loaded tiles, each **14–20 top-level children**. Per-tile toggle calls: `0_-1`=3, `-1_-1`=0, `-1_0`=8, `1_-1`=0, **`0_0`=63**, `1_0`=34, `0_1`=27, `-1_1`=13, `1_1`=28. Tile total 176 calls + 5 global (sky/traffic/pedestrians) = 181.
- Centre tile `0_0`: 20 children, 88 visible renderable leaves, 63 calls, 199,515 tris, 193 buildings, 210 trees, 8 labels, 4 landmarks (st-basil, kremlin, gum, history-museum). Children: ground, green, water, roads, markings, walls_0/2/3/4/5/6, roofs, trees_linden, trees_birch, street_furniture, street_labels, 4 landmark children.
- Tiles are not uniformly visible: frustum culling turns off several loaded tiles in the first-person view (0 calls), so cost concentrates in the 3 tiles ahead.
- Default (25 tiles): also 14–20 children/tile; centre tile 104 calls / 246,594 tris; tile deltas 379 + 105 global = 484.

### Instance counts (verified against stats)

| Instanced kind | low | default | draws (low) |
|---|---:|---:|---:|
| trees linden / birch | 639 / 631 | 2,028 / 2,028 | 10 |
| lamps | 1,080 | 3,000 | 5 |
| benches | 427 | 1,182 | 7 |
| bins | 259 | 733 | 6 |
| railing posts | 1,441 | 2,616 | 4 |
| bollards | 139 | 235 | 4 |
| traffic cars | 42 | 90 | 1 |
| pedestrians | 120 people / 600 instance slots | same | 3 (body+arms+legs) |

Instance counts equal `world.getStats().trees` and the summed `tile.furnitureStats`; furniture is at the documented caps for lamps (120/tile ×9 = 1,080). **Traffic candidate “slots” are not draw calls**: only the single `traffic_cars` InstancedMesh is drawn (42 low / 90 default). Pedestrians amortise 600 slots into 3 draws. Labels are the only repeated prop that is NOT instanced (72 separate sprites → 28 calls).

## 3. Default-quality nuance — the shadow pass

Default baseline is 484 calls / 1,694,262 tris. `renderer.info.render.calls` includes the shadow-map pass. In a matched in-session check, setting `renderer.shadowMap.enabled=false` dropped **499 → 339 calls** (≈160 calls, 98,691 triangles) and re-enabling restored 499. Default family totals including shadows: walls 87, landmarks 80, labels 67, furniture 51, **bike-rig 100**, ground/green/water/roads/markings/roofs 71, trees 23, ambient 5 = 484.

The 100 default-only “other” calls are bicycle-rig meshes (84 unnamed + 16 named, 4,928 triangles). Low quality shows 0 calls for them (shadows off, first-person culling); all bike meshes have `castShadow = true` (`bikeModel.ts:722-728`), so they appear only in the default shadow pass. They are a shadow-pass cost, not a main-view cost.

## 4. Three highest-impact fixes (ranked by measured low-quality calls)

1. **Collapse landmark material buckets (45 calls, 24.9%; 53,913 tris).** `Builder.finish()` (`src/world/landmarks.ts:181-192`) emits one merged mesh per material bucket for each landmark — 82 visible landmark meshes for 7 landmarks. Share a palette/atlas material (vertex-colour or texture-atlas) and/or instance repeated domes/spires; approaching 1 draw per landmark would remove ~38 calls (and otherwise default-quality landmarks are 80 calls).
2. **Merge facade style batches (32 calls, 17.7%; 39,338 tris).** `buildTileGroup` emits up to 8 `walls_<style>` meshes per tile (`src/world/tileGeometry.ts:302-305`); 7 styles are present in these 9 tiles and some walls repeats/tints could share a facade atlas or texture array. One merged wall draw per tile (style chosen by atlas/attribute) would save roughly 25–26 calls in this 3×3 view.
3. **Batch street-label sprites (28 calls, 15.5% for only 56 triangles).** `buildStreetLabels` creates up to 8 independent `THREE.Sprite`s per tile (`src/world/streetLabels.ts:308-321`), each a draw call with its own material. Replace them with one InstancedMesh/merged billboard quad per tile (atlas or texture array) → ~1 call per tile instead of up to 8 (≈21–27 calls saved here; 67 labels calls at default).

Honourable mention (triangle, not call, hotspot): furniture lamps 314,400 tris (39.5% of all low-quality triangles, 1,080 instances, only 5 calls) — cut lamp geometry LOD or use distance-based simplification. Rest of furniture 171,256 tris; furniture total is 61% of triangles.

## 5. Evidence / reproducibility

```
node docs/agent-reports/078-getstats-probe.mjs low       # getStats-only, 9 tiles
node docs/agent-reports/078-getstats-probe.mjs default   # getStats-only, 25 tiles
node docs/agent-reports/078-breakdown-probe.mjs low      # getter-injected family/tile toggles
node docs/agent-reports/078-breakdown-probe.mjs default
node docs/agent-reports/078-shadow-check.mjs             # default shadow on/off
```

- `078-measurements.json` — 5 getStats samples per mode + cover snapshot + state.
- `078-breakdown.json` — per-family/per-tile calls, triangles, object/instance counts, children.
- `078-low-red-square.png`, `078-default-red-square.png` — ride screenshots.
- `078-probe.mjs` — earlier superseded probe (crashed on an eager world copy); not used for any number.
- No source files, config, or dist were edited. No git commit.

Limits: SwiftShader software WebGL is extremely slow (fps above is not a hardware benchmark); counts include frustum/shadow culling for the actual first-person view; pixelRatio adapts to 0.8 during runs; run-to-run variation noted above.
