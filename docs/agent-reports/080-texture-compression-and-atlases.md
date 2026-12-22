# 080 — Texture Compression and Atlases (Rendering and Performance)

**Date:** 2026-12-22 · **Role:** 080 · **Scope:** `src/render/facadeMaterials.ts` plus its texture consumers.
**Method:** static source + tile-data audit only. No browser run, no build, no source edits, no commit. Every byte figure below is an **estimate derived from declared canvas dimensions** (RGBA8 + full mip chain), not a GPU or `renderer.info` measurement.

## Verdict: **PARTIAL**

| Criterion (from `AGENTS.md:123` / `TASKS.md:86`) | Verdict | Basis |
|---|---|---|
| No oversized textures | **PASS** | Only 256×256 facade, 128×128 ground, 512×128 label canvases; no static texture files shipped; device maxTextureSize 8192 (`data/benchmarks/first-run.json`). |
| Texture bytes budget respected | **MISSING** | No numeric budget exists anywhere in the repo; no texture-byte accounting; no measurement. |
| Atlases | **MISSING** | No atlas: 8 separate per-style textures and materials; up to 8 wall draws per tile. |
| Compression | **MISSING** | No KTX2/Basis/WebP/compressed textures; all textures are runtime RGBA8 `CanvasTexture`s. |
| Sharing / repeat | **PASS** | One material per style process-wide, RepeatWrapping, 12 m UV repeat, all 8 styles populated. |

One correctness defect (G2: anisotropy setter is a pre-init no-op); one real size risk outside the facades (unbounded street-label texture cache).

## What is actually implemented

### Facade textures — procedural, per-style, not an atlas

- **8 style codes** `STYLE_NAMES` (`src/render/facadeMaterials.ts:4`) match tile schema codes 0–7; 8 palettes (`:6-15`) feed deterministic per-building linear-RGB vertex tint via `pickBuildingTint` (`:26-29`). Texture is deliberately near-white; the tint supplies building colour (`:41`).
- **`facadeTexture(style)`** (`:38-125`): 256×256 2D canvas (`:31-36`, `:39`), 4×4 window grid with 64 px cells (`:40`), 8 hand-drawn style branches (`:54-118`). Texture: `CanvasTexture`, sRGB, RepeatWrapping, anisotropy 4, `needsUpdate` (`:119-124`); power-of-two so default mip chains apply. No external image fetch, no compression.
- **`getFacadeMaterial(style)`** (`:127-137`): lazily creates and caches **one `MeshStandardMaterial` per style** in a module-level `Map` (`:127`); `map` is the facade texture; `vertexColors: true`; glass (style 7) gets roughness 0.28 / metalness 0.3. Cache is shared by every tile and never rebuilt → at most 8 facade textures for the whole 1404-tile city.
- **UV procedure:** `src/world/tileGeometry.ts:263-274` sets per-building `uOffset` (`:263`) and `u0/u1 = uOffset + cum/12`, `v1 = h/12` (`:269`). One texture repeat = **12 m**, so 256 px / 12 m ≈ **21.3 px/m**; per-building fractional u offset desynchronises windows. Vertices/UVs are written once at tile build (no per-frame alloc).
- **Wall batching is per style:** `tileGeometry.ts:253` allocates 8 `Batch`es; `:297-299` builds one mesh `walls_s` per present style with the shared style material. So the material count is 8 but the *draw* count scales with distinct styles per tile (up to 8/tile; see below).
- **Other facade-family materials** (`:144-186`): roof, road, green, marking, tree are untextured vertex-colour materials. Only **ground** gets a texture: 128×128 noise `CanvasTexture` (`:150-162`), RepeatWrapping, anisotropy 2.
- **No static texture assets:** there is no `public/textures/` directory; grep for `CanvasTexture|DataTexture|TextureLoader|CompressedTexture|KTX2|generateMipmaps|anisotropy` in `src` returns only `facadeMaterials.ts`, `streetLabels.ts` (plus comments in `sky.ts`/`waterMaterial.ts`). `public/world` is 98 MB, all JSON/PNG map data, no texture files.

### Adjacent texture consumer — street labels (the likely texture-memory king)

`src/world/streetLabels.ts` creates one **512×128 `CanvasTexture` per unique Cyrillic street name** (`:27-28`, `:252-271`), cached/ref-counted per name (`:53-55`, `:273-292`, released at `:329-345`), up to `MAX_LABELS_PER_TILE = 8` sprites per tile (`:17`). 078 audit: one `Sprite`/draw call each, up to 72 sprites in a 3×3 view. The cache has **no global count/byte cap** — bounded only by the number of distinct names currently loaded.

### Data counts (computed over `public/world/tiles/*.json`, matches `manifest.buildingsByStyle`)

| Metric | Value |
|---|---|
| Tiles / buildings | 1404 tiles; 198,951 buildings; 1319 tiles contain buildings |
| Buildings per style (0..7) | 10,185 · 918 · 123,439 · 21,139 · 32,671 · 9,670 · 878 · 51 |
| Distinct styles per non-empty tile | mean 4.07 · median 4 · max 8 |

All 8 styles occur → all 8 facade textures/materials will be instantiated once the view covers the city. Typical 3×3 view therefore holds ~4 wall draws per tile (≈36), worst-case 72 (as flagged in `docs/agent-reports/078-instancing-audit.md:41`).

### Estimated texture bytes (not measured)

| Item | Base RGBA8 | + mips (×4/3) | Count | Total |
|---|---:|---:|---:|---:|
| Facade 256×256 | 262,144 B | 349,525 B | 8 | **2,796,203 B ≈ 2.67 MiB** |
| Ground 128×128 | 65,536 B | 87,381 B | 1 | 87,381 B ≈ 85 KiB |
| Street label 512×128 | 262,144 B | 349,525 B | per distinct name | 349,525 B each |

- Facade + ground textures total ≈ **2.75 MiB** — comfortably small, well below the 8192 max texture edge. "No oversized textures" is satisfied.
- Label textures dominate: if all 72 sprites in a 3×3 view were distinct names → 25,165,824 B ≈ **24.0 MiB** (upper bound); 200 sprites (5×5) → ≈ 67 MiB. Not measured; actual distinct-name count is lower because the cache shares names across tiles.
- There is **no measurement to check any of this**: `getStats()` (`src/main.ts:232`) exposes `rendererCalls`, `rendererTriangles`, `pixelRatio` but not `renderer.info.memory.textures/geometries` or byte totals; `data/benchmarks/first-run.json` only records `maxTextureSize: 8192`.

## Gaps

- **G1 — No texture budget, no accounting, no tier.** The acceptance sentence is the only budget. `src/config.ts:18` `QUALITY` has only `pixelRatioCap` and `viewDistance`; `LOW_QUALITY` (`main.ts:33, 266-279`) lowers shadows/view radius/cars/pixelRatio but does **not** change texture size or label count. Nothing reports texture bytes.
- **G2 — Anisotropy call is a no-op.** `main.ts:268` calls `setFacadeAnisotropy(renderer.capabilities.getMaxAnisotropy())` before `world.init()` / first tile build; `facadeMats` (`facadeMaterials.ts:127`) is still empty so the `forEach` loop (`:139-142`) does nothing. Later-created facade textures keep hard-coded `anisotropy = 4` (`:122`); only `getFacadeMaterial` is ever called for them (`tileGeometry.ts:298`). `maxAnisotropy` therefore never reaches the facades.
- **G3 — No atlas / no batch collapse.** 8 separate textures → 8 separate materials → up to 8 `walls_s` meshes per tile (4.07 mean). The role-028 acceptance wording 'Atlas textures repeat without seams' is not met by an atlas; it is met only in the sense that repeats are seamless per 12 m tile.
- **G4 — No compression path.** All procedural RGBA8 canvas textures; no KTX2/Basis/`CompressedTexture`. For 2.75 MiB of facade textures this is a non-issue; it only matters for label memory and load time.
- **G5 — Label cache unbounded** (see above): the biggest texture-byte risk is outside `facadeMaterials.ts`, and label textures are not counted anywhere.

## Top 3 recommendations (priority order)

1. **P1 — Add texture-byte accounting and a stated budget (cheap, do first).** Extend `getStats()` (`src/main.ts:232`) with `renderer.info.memory.textures` and a byte tally (8 facade + 1 ground + label-cache count × 349,525 B); write a concrete budget (e.g. ≤ 8 MiB steady-state in a 3×3 view) into `config.ts`/docs; cap `labelCache` (`streetLabels.ts:55`) by count/bytes or atlas labels. This is the only way to turn 'budget respected' from an unverified sentence into a pass/fail number.
2. **P1 — Fix the anisotropy no-op.** Move `setFacadeAnisotropy(...)` after initial tiles are built (after `world.init()` / `ensureLoadedAround`, `main.ts:272-273`) or set anisotropy from `getFacadeMaterial` per creation. One-line procedure fix; restores up-to-8 anisotropic filtering on all 8 facade textures for oblique street-level views.
3. **P2 — Combine the 8 style textures into one atlas, only after measuring wall-draw share.** Use one 512×1024 2×4-page atlas (same ≈2.67 MiB incl. mips at unchanged texel density) or a texture array; remap UVs in `tileGeometry.ts:269` by style cell (mind the 12 m RepeatWrapping: use fract per cell plus padding to prevent bleeding) and merge the wall batches at `:297-299` from up to 8 draws to 1 per tile (≈4.07 → 1; 3×3 ≈36 → 9; 078's 72 → 9). Compression (KTX2/Basis) is not worth the complexity at 2.75 MiB — skip it unless labels are left as individual textures and overrun the budget.

## Evidence / what ran

- Read: `docs/AGENT_BRIEF.md`, `CHECKPOINT.md`, `src/render/facadeMaterials.ts` (196 lines), `src/world/tileGeometry.ts` (relevant ranges), `src/world/streetLabels.ts`, `src/main.ts`, `src/config.ts`, reports 078 and 097, `data/benchmarks/first-run.json` keys.
- Counted with Node over `public/world/tiles/*.json`: 1404 tiles, 198,951 buildings, 1319 building-bearing tiles, style histogram above, distinct styles/tile mean 4.07/median 4/max 8; byte arithmetic derives from 256²/128²/512×128 canvases.
- Greps: `CanvasTexture` sites = facadeMaterials (2) + streetLabels (1); `KTX2|CompressedTexture|basis|compressed` = 0; `public/textures` absent; `setFacadeAnisotropy` only called at `main.ts:268`; `getFacadeMaterial(` only called at `tileGeometry.ts:298`.
- **Not run:** browser/WebGL probe, tests, build, typecheck. No measurements claimed. No source edits; this report is the only file written.
