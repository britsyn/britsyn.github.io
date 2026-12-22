# 028 — Building Facades and Materials — review (role-028)

Date: 2026-12-22 (Europe/Moscow). Scope: `src/render/facadeMaterials.ts` and its consumers `src/world/tileGeometry.ts` / `src/main.ts`. **Review only** — no source edits, no commit, no browser or Playwright run (per instruction). Verdicts come from static code reading plus an independent recount of the 1,404 tile JSON files; seam appearance was not screenshot-tested.

## Verdict: PARTIAL

Implemented and sound: 8 procedural facade style textures; 52-colour palette with deterministic per-building vertex tint; module-level material cache; no per-frame allocations in this module; small texture footprint. Not met: the role-28 acceptance says "Atlas textures repeat without seams" — there is **no atlas** (8 separate 256² textures and 8 materials → up to 8 wall draw calls per tile), the renderer-max anisotropy call is a no-op (**GAP**), and the UV maths clips window rows at building tops/corners with no ground-floor band (**PARTIAL**). Seam-free repeat is plausible from the drawing code but unverified visually.

| Criterion / area | Verdict | Basis |
|---|---|---|
| 8 style textures + palette + vertex tint | PASS | facadeMaterials.ts:4-29, 38-125 |
| Deterministic, cached, no per-frame allocation | PASS | caches :127,144,150,164,170,176,182; called at tile build only |
| Texture byte budget | PASS | 8×256² RGBA ≈ 2.0 MiB level 0 (≈2.8 MiB with mips) + 64 KiB ground |
| UV scale / repeat | PARTIAL | 12 m repeat = 4×4 cells of 3 m (21.3 px/m); not snapped |
| Atlas textures | MISSING | 8 CanvasTextures / 8 MeshStandardMaterials; no atlas, array or instancing |
| Repeat without seams | PARTIAL | RepeatWrapping, edge-safe drawings; no visual check; corner cuts remain |
| Max anisotropy | GAP | `setFacadeAnisotropy` runs before any facade material exists → stays 4 |
| Night / material response | MISSING | no emissive or env map; one roughness per style; no normal maps |

## What is actually implemented

### Data counts (recounted from `public/world/tiles/*.json`)
- **1,404 tiles, 198,951 buildings.** Style histogram 0→7: **10,185 / 918 / 123,439 / 21,139 / 32,671 / 9,670 / 878 / 51** → historic 5.1%, stalin 0.46%, soviet **62.0%**, modern 10.6%, industrial 16.4%, civic 4.9%, church 0.44%, glass 0.026%. Matches `manifest.buildingsByStyle` and report 018. Consequence: 62% of the city shares the single Soviet texture; styles 1, 6 and 7 cover only 1,847 buildings.
- **Textures:** 8 × 256×256, 4×4 cells per texture; 12 m UV repeat on both axes ⇒ one 64 px cell = 3 m, 21.3 px/m. 8 palettes hold 52 hex tones (10/6/7/7/6/6/4/6).

### Mechanics, with line refs
- **Style codes and tint.** `STYLE_NAMES` at facadeMaterials.ts:4 (`historic, stalin, soviet, modern, industrial, civic, church, glass`). `STYLE_PALETTES` :6-15; `TINT_CACHE` :17 (THREE.Color → linear RGB, computed once); `hash32` :19-23; `pickBuildingTint` :26-29 clamps style, hashes `(tx,tz,index)`, returns a cached tuple. Called once per non-landmark building at tileGeometry.ts:262; style clamped 0-7 at :259.
- **Textures.** `facadeTexture(s)` :38-125 draws 256² canvas, near-white base `#efede7` with dark `#45535b` windows so vertex tint multiplies through. Per-style content: 0 historic courses + 30×44 windows (:54-60); 1 stalin pilasters + 34×47 windows (:61-69); 2 soviet 2 px panel grid, 40×30 windows and a 48×11 painted balcony band on (c+r)%2 cells (:70-76); 3 modern 60×44 panels + 52×36 glazing (:77-84); 4 industrial 8 px brick courses + 30×26 windows (:85-94); 5 civic pilasters + 28×44 arched windows (:95-100); 6 church 20×38 arched windows with mullion (:101-109); 7 glass 58×58 curtain-wall panes, 3 px mullions (:110-117). Texture settings :119-124: SRGBColorSpace, RepeatWrapping S/T, anisotropy 4, default mipmaps.
- **Materials.** `facadeMats` Map :127; `getFacadeMaterial` :128-137 builds `MeshStandardMaterial({map, vertexColors:true})`, roughness 0.92 (glass 0.28), metalness 0 (glass 0.3), glass envMapIntensity 0.6. No emissive, normalMap or roughnessMap. No `scene.environment` exists anywhere in `src` (grep), so the glass envMapIntensity samples nothing; glass has only direct-light highlights. `setFacadeAnisotropy` :139-142 caps at 8 and flags existing maps only.
- **Other shared materials** (:144-196): roof = one flat 0x575d5b MeshStandardMaterial, roughness .96, no vertex colours (tileGeometry.ts:300 builds roofs with useColor=false); ground = 128² deterministic noise map, UV x/16, z/16 (tileGeometry.ts:220) = 16 m repeat; road/green/tree = vertex-colour MeshLambertMaterial; markings = MeshBasicMaterial opacity .82 depthWrite false. ROAD_COLORS = 13 entries (:188-192); GREEN_COLORS = 6 (:194-196).
- **UV mapping.** tileGeometry.ts:263-275: `uOffset = hash32(tx*7+13, tz*11+5, index)%1000/125` (0-7.99 repeats); `u0=uOffset+cum/12`, `u1=uOffset+(cum+len)/12`, `v0=0`, `v1=h/12`; `h = clamp(b.h||12, 3, 360)` :260; bottom = centroid terrain − 0.55, top = centroid + h :261. Edge normals `(dz,−dx)/len` point outward for the CCW-rewritten ring (cleanRing :27-32); triangle winding at :274 is outward (checked by hand).
- **Draw structure.** wallBatches[8] :253; one mesh per non-empty style :297-299; roof mesh :300. Up to 8 wall draws/tile; report 078 counted up to 18 drawables/tile and up to 72 wall draws in a 3×3 view. `disposeTileGroup` :339-346 disposes geometry only (shared materials correctly kept).
- **Allocations.** No per-frame path in facadeMaterials: `pickBuildingTint` returns cached tuple references; textures build once per style; `getFacadeMaterial` is called only at tile build. PASS.

## Findings, priority order

**F1 (high) — UVs are not snapped to storeys/bays; top windows and corner bays are cut; no base storey.** `v1=h/12` over 4 rows means 3 m floors for every style. Measuring the top-boundary offset `((h/12 mod 1)*256) mod 64` against each style window rectangle across all 198,951 buildings: **151658 (76.2%) cut through the top window row, 10537 (5.3%) leave a blank top band/sliver, and 36756 (18.5%) show complete top windows.** Horizontally `cum/12` runs continuously around the whole ring and `uOffset` is arbitrary, so edges rarely end on a 64 px cell — the last bay at a corner is sliced, and at the ring start the two sides of the shared corner get different u (P/12 is rarely an integer). No base band: the bottom row sits at v=0, 0.55 m below centroid terrain; the first window starts about −0.03 / −0.08 / −0.41 m relative to terrain for styles 0/1/7 (partly buried) and +0.67 / +0.48 / +0.58 m for 2/3/4 — never a door/plinth/shop band. `src/world/groundFloor.ts` does not exist (glob: 0 files). Confirms 018 item 5 and 078 rec 2.

**F2 (medium) — `setFacadeAnisotropy` is a no-op.** It only touches materials already in `facadeMats` (:139-142). `main.ts:268` calls it right after renderer creation, before `world = new WorldStream(...)` / `world.init()` / `ensureLoadedAround` at :272-273, and `getFacadeMaterial` is first reached only during tile build (`tileGeometry.ts:298`). `facadeMats` is therefore empty; no later call exists (grep). All facade maps stay at the hard-coded anisotropy 4 (:122) regardless of the renderer max the code intended. Result: oblique/grazing facade views blur sooner than hardware allows; report 086 also notes anisotropy stays on in low quality.

**F3 (medium) — no night window response and flat material response.** Grep for `emissive` in facadeMaterials: 0 hits. Night preset only dims the lights (atmosphere.ts:96-102: hemi 0.46, ambient 0.10) — no lit windows, so the city is a uniformly dark mass at night. No env map (`scene.environment` assignments: 0 in src) means glass metalness .3 / envMapIntensity .6 is inert. One roughness per style (0.92) covers both plaster and painted glazing; no normal/bump/roughness maps. 256 px over 12 m = 21.3 px/m is visibly soft at first-person distance (1.65 m eye height).

**F4 (medium) — atlas is missing (acceptance miss).** 8 CanvasTextures + 8 MeshStandardMaterials → up to 8 wall meshes per tile (`tileGeometry.ts:297-299`), up to 72 wall draws in a 3×3 view (078). No atlas, texture array, or style attribute. For comparison, textures themselves are small: 8×256²×4 = 2.0 MiB level 0 (≈2.8 MiB with mips) + 64 KiB ground. Roofs are a single flat colour with no vertex colour or texture (`:144-148`, `tileGeometry.ts:300`); all roofs look identical.

**F5 (low, unverified) — seam behaviour and detail limits.** RepeatWrapping + edge-safe drawing makes the 256² edges plausibly continuous (no alpha, no baked border); I did not render it, so no PASS claim. The proven deficiencies are the corner/top UV cuts in F1, not the texture edges. Balconies exist only as a flat painted band in style 2 (123,439 Soviet buildings) — no relief; there is no separate Khrushchyovka vs Brezhnevka material; style 1/6/7 each have one texture for 918/878/51 buildings.

## Recommendations (≤3, prioritized)

1. **Snap facade UVs to whole 3 m bays/storeys and add a base band (fixes F1).** In tileGeometry.ts:263-275 use `bays = max(1, round(len/3))`, `u1 = u0 + bays` with per-edge integer bays (and a per-edge offset from the hash), and `rows = max(1, round(h/3))`, `v1 = rows/4`. Add a reserved bottom band (or separate plinth/shop geometry) instead of letting the window row reach grade; use per-style storey targets (historic ~4–4.5 m, Stalin ~4 m, modern 3.5 m). This alone removes the most pervasive facade artifact.
2. **Make anisotropy effective and add the night/glass response (fixes F2, F3).** Store the requested anisotropy in a module variable in `setFacadeAnisotropy` and apply it inside `getFacadeMaterial` when a style is first created (or re-call after `ensureLoadedAround`). Add a window-mask `emissiveMap` (or a second lit-window texture) and switch `emissiveIntensity` on the night preset; give glazing a real env source or drop the inert envMapIntensity/metalness path.
3. **Consolidate the 8 materials into one atlas / texture array wall material (fixes F4, acceptance).** Pack the 8 style tiles into an atlas (or DataArrayTexture / style vertex attribute) and emit one wall batch per tile; that meets "atlas textures" and removes up to 8 wall draw calls per tile (72 in 3×3). Then spend the saved calls on a per-style roughness/emissive channel. Keep the existing 52-colour vertex tint, which already provides variation cheaply.

## Not verified / limits
- No browser, WebGL, screenshot, FPS or seam test was run (per instruction). All judgements about look come from code/maths; actual visibility under tone mapping and lighting was not checked.
- Data was recounted directly from tile JSON (`fs.readdirSync` + parse); counts agree with the manifest and earlier reports.
- No source files edited; no commit. Only this report was written.

Evidence line: read `docs/AGENT_BRIEF.md`, `CHECKPOINT.md`, `src/render/facadeMaterials.ts`, `src/world/tileGeometry.ts`, `src/main.ts`, `src/render/atmosphere.ts`, `docs/agent-reports/018-building-audit.md`; grepped consumers/emissive/environment; counted 1,404 tile JSON → 198,951 buildings, style histogram [10,185, 918, 123,439, 21,139, 32,671, 9,670, 878, 51]; top-window cut 151658 / 76.2%, blank sliver 10537 / 5.3%, complete 36756 / 18.5%. No tests run.
