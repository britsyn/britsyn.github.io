# V2 render / graphics budget notes

Owner: @bike-12 (lighting, post-FX, quality presets, render budget watch). Measured with headless Chrome/SwiftShader on the local lab host; **hardware-GPU FPS is NOT MEASURED** on this machine (every FPS figure here would be software WebGL).

## Quality presets (`?quality=`)

| preset | tiles | shadows | sky PMREM IBL | post-FX (bloom + grade) | DPR cap | high-poly trees |
|---|---|---|---|---|---|---|
| `low` (and coarse pointer default) | 3×3 | off | off (`?env=1` forces) | off (`?postfx=1` forces) | 1.0 | low LOD (`?trees=high` forces) |
| `default` | 5×5 | 2048 map, 120 m frustum | on (0.36/0.30/0.16 by time preset) | on (bloom 0.16) | 1.75 | high |
| `high` | 5×5 | 4096 map, 150 m frustum | on | on (bloom 0.24) | 2.0 | high |

Adaptive pixel-ratio drop (fps < 28) still applies to all presets down to 0.8. URL overrides: `?env=1|0`, `?postfx=1|0`, `?trees=low|high`, `?time=golden|night`.

## Measured budget on `origin/main 89aa6ab` (quality=low, 960×600, SwiftShader)

| view | world tris | renderer tris | renderer calls |
|---|---:|---:|---:|
| cover (9 tiles, 1549 trees) | 571,214 | 2,769,202 | 317 |
| Red Square start | 571,214 | 2,742,992 | 292 |
| Zaryadye | 571,214 | 2,836,343 | 292 |
| Gorky Park (12 tiles, 1975 trees) | 670,580 | 2,397,072 | 211 |

Same-build tree LOD A/B (`?trees=high`): world tris −50.5% (cover, 9 tiles) / −52.4% (Gorky), renderer tris −10.2…−14.2%, calls unchanged. Tree share after LOD ≈ 0.57M world tris; the remaining ~2.2M renderer triangles are landmarks (Saint Basil ~64k, Bolshoi ~88k, MSU ~80k, Christ the Saviour ~82k, Kremlin ensemble incl. perimeter + cathedrals ~300k+, Moscow City ~12k), OSM buildings/roads/green, furniture and the 430-person crowd. New shopfront/cornice bands from the OSM visual-quality lane were reported at ~260k tris city-wide and are not yet merged at this snapshot — re-measure after they land.

## Graphics features in the lighting lane

- Sky-derived PMREM IBL (`scene.environment`) rebuilt per time preset (afternoon/golden/night); adds blue-sky fill/specular to PBR landmarks, glass, gold and stone; disabled on `low`.
- ACES filmic tone mapping + post-FX chain: MSAA 4× HalfFloat render target → subtle UnrealBloom → OutputPass (tone map + sRGB) → display-space grade (contrast 1.045, saturation 1.09, warm/cool split tone, vignette 0.20).
- Light rig: sun 3.25× sky intensity afternoon (2.9× golden, 1.6× night), hemisphere fill 0.88 with warm ground bounce, ambient 0.08, FogExp2 0.00030 (afternoon).
- Opening flyover: ~332 m out / 176 m up framing St Basil, Kremlin wall, Red Square, GUM and ~30% sky.
