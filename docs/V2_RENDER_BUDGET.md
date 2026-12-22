# V2 render / graphics budget notes

Owner: @bike-12 (lighting, post-FX, quality presets, render budget watch). Measured with headless Chrome/SwiftShader on the local lab host; **hardware-GPU FPS is NOT MEASURED** on this machine (every FPS figure here would be software WebGL).

## Quality presets (`?quality=`)

| preset | tiles | shadows | sky PMREM IBL | post-FX (bloom + grade) | DPR cap | high-poly trees |
|---|---|---|---|---|---|---|
| `low` (and coarse pointer default) | 3×3 | off | off (`?env=1` forces) | off (`?postfx=1` forces) | 1.0 | low LOD (`?trees=high` forces) |
| `default` | 5×5 | 2048 map, 120 m frustum | on (0.36/0.30/0.16 by time preset) | on (bloom 0.16) | 1.75 | high |
| `high` | 5×5 | 4096 map, 150 m frustum | on | on (bloom 0.24) | 2.0 | high |

Adaptive pixel-ratio drop (fps < 28) still applies to all presets down to 0.8. URL overrides: `?env=1|0`, `?postfx=1|0`, `?trees=low|high`, `?time=golden|night`.

## Measured budget — combined tree LOD + grounding + shopfronts on `origin/main b4ff572` (quality=low, 960×600, SwiftShader)

| view | tiles | trees | world tris | renderer tris | renderer calls |
|---|---:|---:|---:|---:|---:|
| cover | 9 | 1549 | 708,016 | 2,850,004 | 327 |
| Red Square start | 9 | 1549 | 708,016 | 2,803,874 | 305 |
| Zaryadye | 9 | 1549 | 708,016 | 2,915,101 | 306 |
| Gorky Park | 12 | 1975 | 732,694 | 2,408,462 | 213 |
| Tverskaya (dense central) | 13 | 2563 | 1,105,243 | 3,948,610 | 515 |

Same-build tree LOD A/B (`?trees=high` vs default low, same views): cover world 1,290,066 → 708,016 (−45.1%), renderer 3,181,882 → 2,850,004 (−10.4%); Red Square renderer 3,116,602 → 2,803,874 (−10.0%); Zaryadye 3,278,627 → 2,915,101 (−11.1%); Gorky world 1,471,028 → 732,694 (−50.2%), renderer 2,806,450 → 2,408,462 (−14.2%); Tverskaya world 2,048,525 → 1,105,243 (−46.0%), renderer 4,700,894 → 3,948,610 (−16.0%), calls unchanged (515) in every view.

Composition after LOD: tree share ≈ 0.57M world tris (9 tiles) / 0.67M (12 tiles); the remaining ~2.2M renderer triangles are landmarks (Saint Basil ~64k, Bolshoi ~88k, MSU ~80k, Christ the Saviour ~82k, Kremlin ensemble incl. perimeter + cathedrals ~300k+, Moscow City ~12k), OSM buildings/roads/green, street furniture and the 430-person crowd. The OSM visual-quality lane's ground-floor shopfront bands (4,348 central buildings) + cornice/parapet bands add ≈ +137k world tris on a 9-tile window and ≈ +13 calls in the dense centre (Tverskaya: 13 tiles, 3.95M renderer tris / 515 calls at low LOD) — the new most expensive low-quality view; keep an eye on this when adding further central geometry. Every figure is software SwiftShader; hardware-GPU FPS remains NOT MEASURED.

## Graphics features in the lighting lane

- Sky-derived PMREM IBL (`scene.environment`) rebuilt per time preset (afternoon/golden/night); adds blue-sky fill/specular to PBR landmarks, glass, gold and stone; disabled on `low`.
- ACES filmic tone mapping + post-FX chain: MSAA 4× HalfFloat render target → subtle UnrealBloom → OutputPass (tone map + sRGB) → display-space grade (contrast 1.045, saturation 1.09, warm/cool split tone, vignette 0.20).
- Light rig: sun 3.25× sky intensity afternoon (2.9× golden, 1.6× night), hemisphere fill 0.88 with warm ground bounce, ambient 0.08, FogExp2 0.00030 (afternoon).
- Opening flyover: ~332 m out / 176 m up framing St Basil, Kremlin wall, Red Square, GUM and ~30% sky.


## Update after the detail wave — main `dc43be6` (quality=low, 960×600, SwiftShader, 0 console errors)

New high-fidelity models merged since the previous table: Christ the Saviour (~82k tris), Bolshoi (~88k), MSU + Seven Sisters, Kremlin perimeter + Cathedrals + palaces + Faceted Chamber/Patriarch's/Terem, Moscow City (~12k), Middle Rows, Kitay-Gorod (Gostiny Dvor + 2 churches), Zaryadye/Varvarka, VDNKh arch (~19k), Ostankino Tower (~17k), Luzhniki Stadium (~33k), Alexander Garden + memorials, plus tree/shrub LOD, grounding and OSM shopfront/cornice bands.

| view | tiles | trees | world tris | renderer tris | renderer calls |
|---|---:|---:|---:|---:|---:|
| cover | 9 | 1465 | 689,569 | 3,138,455 | 363 |
| Red Square start | 9 | 1465 | 689,569 | 3,090,352 | 341 |
| Tverskaya (perf sentinel, dense centre) | 14 | 2599 | 1,161,619 | 4,255,826 | 582 |
| Alexander Garden | 9 | 1738 | 771,319 | 2,929,621 | 257 |
| VDNKh entrance | 9 | 1879 | 547,415 | 707,004 | 136 |
| Ostankino | 13 | 3097 | 861,547 | 985,575 | 157 |
| Luzhniki | 9 | 1759 | 462,640 | 726,885 | 138 |

Compared with the previous snapshot (`b4ff572`): central views grew ~+10% renderer tris / ~+7–13% draw calls because of Kitay-Gorod + Zaryadye/Varvarka + Alexander Garden + the new lane-7 landmarks and shopfront geometry (Tverskaya 3.95M/515 → 4.26M/582); the big off-centre landmark views remain cheap (VDNKh 0.71M/136, Ostankino 0.99M/157, Luzhniki 0.73M/138). Tverskaya stays the low-quality perf sentinel. Every figure is software SwiftShader; hardware-GPU FPS remains NOT MEASURED.
