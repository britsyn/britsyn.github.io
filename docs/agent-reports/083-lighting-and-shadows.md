# 083 — Lighting and Shadows (Rendering and Performance)

**Agent:** 083 · **Date:** 2026-12-22 · **Scope:** `src/render/atmosphere.ts` and its wiring. Static review + a Node computation over `public/world/terrain.json`; no source edits, no browser/Playwright run, no benchmark, no commit. All line numbers are from the current workspace.

## Verdict

**PARTIAL.** The three time presets are implemented and switchable (static PASS); the shadow rig exists and follows the player in XZ, and `quality=low` disables it at boot. **However the shadow frustum is anchored to sea level (y=0), not to the local terrain (108.4–260.5 m), so over most of the map the shadow camera does not contain the ground at the player and the golden-hour sun is actually below the terrain.** This is a likely P1 rendering defect (not visually confirmed — browser tests were out of scope). A separate gap: adaptive quality only reduces DPR and never lowers/disables shadows. `src/render/quality.ts` named in AGENTS.md does not exist.

## 1. What is actually implemented

### Rig (`src/render/atmosphere.ts`)
- `AtmosphereController` owns exactly three lights plus a sky rig and fog: one `DirectionalLight` (`sun`, the only shadow caster, 148–162), `HemisphereLight` (164–166), `AmbientLight` (168–170), `FogExp2` assigned to `scene.fog` (172–174), and `createSky()` (146). No `PointLight`/`SpotLight`/`RectAreaLight` exists anywhere in `src/` (grep).
- Constructor sets `renderer.shadowMap.enabled = true`, type `PCFShadowMap`, ortho bounds ±120 m (`SHADOW_EXTENT`, 48), light distance 600 m (50), near/far 1/800 (51–52), initial 2048 map (159), PCF bias defaults (150–151), then applies `afternoon` (179).
- `applyPreset` (187–228) is the single source of truth: runs `sky.setPreset(name)` then mirrors `sunColor`, `sunDirection`, `sunIntensity` from the sky uniforms (196–201); mirrors `hazeColor` into fog; applies `hemi`/`ambient` colours+intensities; `toneMappingExposure`; `shadow.mapSize` (2048/1024/512) with dispose+null of the old target (216–221); `bias`/`normalBias`; sets `shadow.needsUpdate` and `renderer.shadowMap.needsUpdate` (224–225); updates the shared river material via `applyWaterPreset(getSharedWaterMaterial(), name)` (194; presets in `waterMaterial.ts:43–75`); calls `placeSun` (227).
- `cycle()` → afternoon→golden→night (44–45, 230–237). `update(dt,camera)` only advances the sky clock (243–246). `setShadowFocus(x,z)` moves sun target + position (249–256, 276–285); it rejects non-finite values and short-circuits unchanged positions. `dispose()` removes lights and restores renderer/scene state (259–273) — defined but never called in `main.ts` (pagehide only disposes audio, `main.ts:283`).
- `placeSun` (276–285): `target = (focusX, 0, focusZ)`; `position = (focusX + d.x*600, d.y*600, focusZ + d.z*600)`. **Y is absolute sea level; no terrain height is passed in.**

### Presets (`atmosphere.ts:69–109`; sky source of truth `sky.ts:62–105`)
| Preset | sky sun direction / intensity | DirectionalLight | exposure | fog density | shadow map | bias / normalBias |
|---|---|---|---|---|---|---|
| afternoon (default) | (-0.86, 0.42, 0.29), 1.0 → elev ~24.8° | 2.8 | 1.00 | 0.00042 | 2048² | -0.00035 / 0.22 |
| golden | (-0.94, 0.18, 0.30), 1.25 → elev ~10.3° | 3.0 | 1.05 | 0.00052 | 1024² | -0.0007 / 0.40 |
| night (moon) | (0.42, 0.52, -0.42), 0.45 → elev ~41.2° | 0.72 | 0.82 | 0.00062 | 512² | -0.0011 / 0.60 |

Hemi intensities 1.0 / 0.78 / 0.46; ambient 0.14 / 0.12 / 0.10; hemi and ambient colours per preset. Shadow texel footprint from the 240 m ortho box: **0.117 m** (afternoon), **0.234 m** (golden), **0.469 m** (night). Night uses an above-horizon moon (`sunUp` branch in sky shader; stars 1.0) — no separate moon rig.

### Wiring and switching (`src/main.ts`)
- Default is afternoon (constructor 179; `atmosphereAppliedTime = 'afternoon'`, 65). URL `?time=golden|night` handled at 277; other values fall back to afternoon. UI cycle → `cycleTime()` (89–92) → `atmosphere.cycle()`; menu label via `timeLabel` (88); test API `setTimePreset` at 236. `atmosphere.update(dt,camera)` runs every frame (222).
- `setShadowFocus` is called every frame in ride (206) and cover (196); the 120 m half-extent box therefore follows the player/centre. It is **not** called in the `landing` phase (198–201), so after a teleport the shadow focus stays on the old location for the 2.3–2.75 s landing transition (178) and snaps at ride start (minor).
- Low quality: `LOW_QUALITY = quality=low || coarse pointer` (33); initial `shadowMap.enabled = !LOW_QUALITY` (266); AtmosphereController is constructed (275) — its constructor re-enables shadows (atmosphere.ts:176) — then 276 turns `shadowMap.enabled=false` and `sun.castShadow=false`. `applyPreset` does not touch `enabled`, so the override holds; however it still allocates/resizes/disposes `shadow.map` and sets `needsUpdate` even when shadows are off (216–225; also flagged in `086-mobile-gpu-audit.md:49,59,62`).
- Adaptive quality (`maybeAdaptQuality`, 183–185) only lowers `currentPixelRatio` from 1.75→0.8 in 0.22 steps; it never disables or shrinks shadows. No `src/render/quality.ts` exists (grep of `src/render/*` shows only sky/water/atmosphere/facadeMaterials).
- `atmosphere.dispose()` is never called; `pagehide` disposes only audio (283). Small app-lifetime leak on a single-page app; not a runtime failure.

### Casters and receivers (data counts)
- World data (`data/processed/stats.json`): **1,404 tiles, 198,951 buildings** (8 styles, 0–7), **276,843 trees**, 479,461 road records; terrain **257×257** samples, 108.4–260.5 m.
- Cast shadows: building wall batches (`tileGeometry.ts:298`), roofs (`300`), all landmark meshes (`landmarks.ts:190`), bike/rider meshes (`bikeModel.ts:725`, 147 meshes / 18 materials per CHECKPOINT).
- Receive only: ground (`tileGeometry.ts:222`), roads (`249`), instanced trees (`320`), street furniture (`streetFurniture.ts:613–614`), traffic (`traffic.ts:201–202`), pedestrians (`pedestrians.ts:203–204`).
- **Not** casting: all 276,843 trees, 90 cars / 120 pedestrians max, street furniture (lamps/benches/railings); pedestrian receiveShadow is also false. Landmarks and bike do cast.
- Night: no point lights and `streetFurniture.ts` has no `emissive` term (grep) — lamps are unlit instanced geometry (651). Night illumination = moon directional + hemi + ambient, so it is globally blue/dim with no warm local pools.

## 2. Elevation mismatch — quantified

Terrain stats computed from `public/world/terrain.json` (n = 66,049): min 108.4, p10 130.8, **median 161.5**, mean 162.0, p90 191.6, max 260.5 m. Ground/world Y uses these SRTM heights (`terrain.ts:14–24`). The ortho shadow camera is centred on the target at **y = 0** with ±120 m in the light view's vertical axis.

- Afternoon: light at y = 600·0.42 = 252.0 m; the shadow-camera up vector is almost world-up (y ≈ 0.907), so ground at the focus is inside the ±120 m vertical range only below **≈132.3 m** — **89.0 %** of terrain samples exceed that. Median terrain ground is ~26 m outside the top boundary.
- Golden: light at y = 600·0.1795 ≈ **107.7 m**, below 100 % of the terrain samples; the vertical clip threshold is ~123.9 m and **94.9 %** exceed it. The sun direction is usable for lambert shading (three uses position−target only for direction), but the shadow camera is below/outside the ground it is meant to shadow.
- Night: moon at y ≈ 395 m; up.y ≈ 0.752 → ~159.6 m vertical clip threshold; roughly half the terrain (median 161.5 m) exceeds it.

Consequence: Three's shadow lookup returns «lit» for points outside the shadow map (in-frustum test), so ground shadows are likely absent or clipped in most of Moscow (nearly everywhere in golden hour). Buildings' upper parts may still sample the map. This is a code-level derivation, **not** a screenshot-verified result; it should be validated with a targeted screenshot/console probe before being called confirmed.

## 3. Other issues found (lower priority)
- **P2** LOW_QUALITY relies on post-constructor override and `applyPreset` still touches shadow map sizing when disabled; fragile ordering (086 audit agrees).
- **P2** Adaptive quality never disables shadows; mobile/coarse path gets them off at boot, weak desktops do not.
- **P2** Night has no local light sources (lamps not emissive, no point lights), making `night` flat; trees never cast shadows (276,843) so afternoon/golden canopy shade is missing.
- **P3** Stale shadow focus during landing; `dispose()` not wired; shadow-caster list is scattered and not owned by atmosphere (tile geometry decides `castShadow`), so no central budget; default `shadow.autoUpdate` re-renders the 2048² map every frame even when the world is static apart from the bike.

## 4. Top 3 recommendations (priority order)
1. **Re-anchor the shadow frustum to local terrain height (P1).** Pass ground height to `setShadowFocus(x, z, y)` (e.g. `terrain.heightAt`), set `sun.target.position.y = y` and `sun.position.y = y + d.y*SUN_DISTANCE` in `placeSun`, and re-check near/far. Also recompute focus during landing. Add a projection sanity check for the three presets against the terrain range; verify with afternoon/golden screenshots at Red Square and a high-elevation location. Without this, shadow implementation is largely wasted.
2. **Make shadow quality an explicit tier (P1/P2).** Add the missing `src/render/quality.ts` (shadow on/off, map size, extent, casters) and have `AtmosphereController` consume it instead of enabling shadows in its constructor; make `maybeAdaptQuality` step down map size/disable shadows before further DPR cuts. Keep `applyPreset` from allocating shadow targets when the tier is off.
3. **Close night/shadow-coverage gaps cheaply (P2).** Give street-lamp heads an emissive material and add a small number of pooled warm `PointLight`s or additive glow sprites for night; add near-only tree/prop shadow proxies (or explicitly document the exclusion) so 276,843 trees do not leave unshaded parks; consider `sun.shadow.autoUpdate = false` with `needsUpdate = true` on focus/preset/tile changes to cut the per-frame 2048² shadow pass.

## Evidence

- Read/greps: `src/render/atmosphere.ts` (all 287 lines), `src/render/sky.ts` (sky presets 62–105, uniforms 244–321), `src/render/waterMaterial.ts:1–40`, `src/main.ts` (1–120, 175–304), `src/world/terrain.ts:1–49`, `src/world/tileGeometry.ts` (shadow flags), `src/world/streetFurniture.ts`, `src/world/landmarks.ts`, `src/world/bikeModel.ts`, `src/world/traffic.ts`, `src/world/pedestrians.ts`, `src/render/quality.ts` (does not exist).
- Node computation over `public/world/terrain.json` (257×257 = 66,049 samples) and `data/processed/stats.json`; counts/sizes above are from those files, not copied from prior reports.
- **Not run:** any browser/Playwright session, screenshot comparison, or FPS/benchmark. No runtime claim is made; all performance notes are architectural. Only this report was written.
