# 068 — Collision Detection (Gameplay and Simulation)

**Date:** 2026-12-22 · **Review:** read-only after lead seam fixes. No source files edited, no commits, no browser/Playwright runs.

## Verdict: PARTIAL

| Area | Verdict | Basis |
|---|---|---|
| OSM building collision + tile-seam fix | **PASS** (narrow acceptance) | 10/10 collision tests incl. 2 seam regressions; seam scan covers neighbouring tiles |
| Water / island holes | **PARTIAL** | hole rings stay tile-local → islands blocked (L2); latent radius bug |
| Bridges | **PARTIAL** | only OSM `b:1` roads; `w/2 + 1.4` m corridor, no deck geometry |
| Landmark / solid-object coverage | **GAP** | no dedicated landmark collider; render-suppressed OSM footprints remain invisible colliders (L1) |
| Slide response + collider shape | **PARTIAL** | axis-only slide, one 0.48 m circle (L3) |
| Tests | **PASS** | 28/28 run, 0 fail |

The literal acceptance ('Bike never enters a building; slide response tested') is met for **loaded OSM building footprints**. It is not a complete guarantee for the built scene: landmarks, render-suppressed footprints, water holes and non-building props are outside or only accidentally covered.

## 1. What is actually implemented

### 1.1 Collider data (1,404 tiles)
- `CollisionWorld.addTile()` (`src/gameplay/collision.ts:45-69`) builds per loaded tile: a 16×16 grid of 64 m cells (`CELL`/`GRID`, L5-6); world-space building polygons + AABBs (L50-59); world-shifted water outer rings + AABB with hole rings left in local coords (L60-61); bridge segments from every road with `b:1` (L62-66). `removeTile` L71.
- Tile scan of `public/world/tiles/*.json`: **1,404 tiles**, **198,951 buildings** (0 with <3 vertices), **0 building holes**, **479,461 road records** of which **5,683** carry `b:1`, **2,548 water polygons** of which **120** have holes (**198** hole rings), and **164** building ring-centroids inside a landmark exclusion circle/hull (77 in the Kremlin hull, 87 in circles). Schema: `RawBuilding {p,h,s,n?}`, `RawRoad {p,c,w,n?,b?}`, `RawPolygon {o,h?,k?}` (`src/types.ts:2-4`). The exclusion count uses the same `isLandmarkExcluded` predicate on the raw ring centroid; it approximates the renderer's `buildingsReplaced` (cleanRing may drop degenerate points).
- Streaming wiring: `installTile` calls `collision.addTile(tile.data, ...)` (`src/world/streaming.ts:119`), prune calls `removeTile` (L135), dispose clears (L161). Collision covers **loaded tiles only**; `isBlocked` is fail-open where no tile is loaded (L84-93 skips missing keys).
- Only one non-tile solid: `KREMLIN_HULL_WORLD` (convex hull of OSM relation 1360641), `extraPolys` (`collision.ts:42-43`, tested at L78-80; data `src/data/landmarks.ts:66-68`). grep for `landmark` in collision.ts/player.ts finds only that import.

### 1.2 Building collision (seam fix verified)
- `isInsideBuilding` L77-95: candidate tiles = every loaded tile touched by `x±r, z±r` (L81-84); per-building `seen` set L86; AABB reject L91; then `circleIntersectsPolygon` = centre inside (`pointInPolygon` L16-23) or edge distance < r (`distPointSeg` L25-29; L31-37). This closes 094-01 (building reaching a neighbour-tile seam).
- Player radius is `RIDER.radius = 0.48` (`src/config.ts:9`), passed at `player.ts:86`.
- Tests: `tests/collision-seam.test.ts:6-16` (neighbour-tile building at seam), `tests/collision.test.ts:93-103` (radius closes the wall gap), seam water test L18-24. All pass.
- Minor: debug `isBlockedAt(..., r = 0.45)` defaults 3 cm below the real radius (`src/main.ts:237`), so QA calls at the default can call a pose free that gameplay blocks.

### 1.3 Water, bridges, Kremlin
- `isWaterAt(x,z,r)` L97-112: loaded 3×3 neighbourhood, AABB reject; outer-ring point test (r=0) or circle test (r>0); hole subtraction is run against untranslated hole rings (L2). `isOnBridge` L114-123: within `w/2 + 1.4` m of any `b:1` road segment (L119), scanning all loaded tiles (L115). `isBlocked` L125-129 = building OR (water AND not bridge).
- Water seam regression (`tests/collision-seam.test.ts:18-24`) passes, but uses a hole-free polygon.
- Bridge exception is geometric only (distance to centreline), not tied to an actual deck; 5,683 flagged records feed it. No test covers real bridges missing a `b:1` flag.

### 1.4 Motion, slide, recovery
- `BicyclePhysics.update` (`src/gameplay/player.ts:32-95`): `dt` clamp 0.001–0.05 (L33); substeps `ceil(|speed·dt|/0.3)` (L77) → at max (11.2×1.12 m/s, 0.05 s ≈ 0.627 m) ~0.21 m per substep, below the 0.48 m radius, so no straight-line tunnelling from substep size alone.
- Per substep `collision.slide` (L86; `collision.ts:132-138`): full move → x-only → z-only → stay; a hit multiplies `speed *= 0.55` (L87); world bounds L84-85; `lastSafe` L92; `recover` L25-30 and `findNearestFree` (collision.ts:141-155).
- `beginAt` awaits 3×3 `ensureLoadedAround` (`main.ts:164`) then `safeTeleportTarget(..., 350)` (L169). Debug `advance()` awaits `ensureLoadedAround` per 2 s chunk (L247-250), so collision is hydrated before those moves.
- `findNearestFree` samples 20 angles × 2.5 m steps; if it returns null, `safeTeleportTarget` returns the original (possibly blocked) point with no final assertion (`player.ts:98-101`).

### 1.5 Tests actually run in this review
- Test count via `grep -c '^test(' tests/*.ts`: collision 8 + seam 2 + coords 9 + player 9 = **28**.
- `npx tsx --test tests/collision.test.ts tests/collision-seam.test.ts tests/player.test.ts` → **19/19 pass** (10 collision, 9 player).
- `npx tsx --test tests/coords.test.ts` → **9/9 pass**.
- Not run: any Playwright/browser or long-ride telemetry; no performance benchmark.

## 2. Remaining limitations

### L1 — HIGH — landmark collision is accidental: no dedicated landmark collider, and render-suppressed OSM footprints remain invisible colliders
- **No landmark collider is registered.** `CollisionWorld.extraPolys` contains only the Kremlin hull (collision.ts:42); procedural landmark meshes are added to the built scene group only (`streaming.ts:99-105`). A grep for `landmark` in collision.ts and player.ts finds only the `KREMLIN_HULL_WORLD` import.
- **Collision ignores the renderer's visibility mask.** `tileGeometry.ts:258` skips any building whose centroid passes `isLandmarkExcluded` (circles `landmarks.ts:46-63`, Kremlin hull; function L85-88), while `collision.addTile(tile.data, ...)` ingests raw `tile.data` with no exclusion. Tile scan: **164 buildings** (raw ring centroid in an exclusion circle/hull; 77 in the Kremlin hull, 87 in circles) are invisible in the render but remain building colliders — invisible walls around landmark zones. In the other direction, the procedural landmark model can extend past whatever residual OSM footprint is still collidable.
- Live probe (loaded the 3×3 tiles around every declared landmark; `isInsideBuilding(centre, 0.48)` / `isWaterAt` / `isBlocked`): 17 landmark centres → **16 building-blocked, 1 free** (`seven-leningradskaya`), 0 water-only blocked; 15 m N/S/E/W offsets were building-blocked at all 17 centres (2–4 of 4). Building-blocked: st-basil, kremlin, gum, history-museum, christ-saviour, bolshoi, msu, moscow-city, vdnkh, ostankino, luzhniki, seven-ukraina, seven-kotelnicheskaya, seven-kudrinskaya, seven-mid, seven-redgates. See probe table below.
- Verdict: the blockers at 16/17 centres are raw OSM building footprints, while the only designed landmark solid is the coarse Kremlin convex hull. Coverage is accidental and inconsistent: one declared landmark centre is free, and at the rest the blocker is an OSM footprint the renderer suppressed (it may not match the visible model). This is a real gap for 'bike never enters a building' and for 'what you see is what blocks you'.

### L2 — MEDIUM — island holes are never applied (hole rings stay tile-local); fixing the offset exposes a second radius bug
- `addTile` offsets the outer water ring into world space (`o: w.o.map(p => [p[0] + ox, p[1] + oz])`) but copies holes unchanged: `h: w.h` (`collision.ts:60`). `isWaterAt` then tests those local-coordinate hole rings against world `x,z` (L107-108). For any tile with a non-zero origin the hole test can never match.
- Probe over all 1,404 tiles: **98 tiles** contain holes, **120 water polygons** have holes, **198 hole rings**; for the **192** ring centroids that fall inside their own ring, `isWaterAt(worldPoint, 0)` returns **true for all 192**. Example: tile `-10_-11.json`, hole local bbox x 134.8–194.5, z 595–627.9, centroid world = (-10×1024+161.1, -11×1024+611.5); `pointInPolygon(centroid, hole)` is true yet `isWaterAt = true`. The code calls these 'island hole[s]' (L104), so islands are blocked as water → over-blocking (safe, but wrong).
- **Latent once fixed:** with world-shifted holes, the current r>0 branch marks any circle that *touches* a hole as dry (`inHole = circleIntersectsPolygon(x,z,r,h)`, L107). Synthetic example: outer water 0–1000, island hole 100–300 at (99.8, 200), r=0.48 → it would report dry although the centre is 0.2 m inside water. So the offset fix must come with a containment-aware hole test.
- The only water seam regression (`tests/collision-seam.test.ts:18-24`) uses a hole-free polygon and cannot detect either defect. This hole-offset bug pre-dates the seam fix.

### L3 — MEDIUM — collider shape, slide quality, and other solids
- **One circle at the centre, r=0.48.** No capsule / wheelbase: wheelbase 1.05 m (`src/world/bikeModel.ts:23`; axles ±HALF_BASE, L34), so the front wheel/handlebar reach beyond the circle. Head-on, the model can visibly enter a facade before the centre circle blocks (inferred; not measured in a browser).
- **No colliders** for trees, street furniture (lamps, benches, bins, railings, bollards), traffic and pedestrians: `src/world/traffic.ts:8` ('never touch the collision world'), `src/world/streetFurniture.ts:15-16` ('No collision ... registered'). This is an explicit design choice for decor, but it is not stated in the role acceptance.
- **Slide is axis-only and costly.** `slide` has no tangential projection; at a diagonal wall `hit` fires and each substep multiplies speed by 0.55 (`player.ts:87`) — with 2–3 substeps at top speed a grazing wall collapses speed; corners where both axis candidates are blocked stop dead. Tests exercise only axis-aligned synthetic geometry.
- **Bridge corridor is generous:** any `b:1` segment unlocks a strip of `w/2 + 1.4` m around the centreline (`collision.ts:119`); there is no deck polygon and no test against real bridge data. `isOnBridge` scans all loaded tiles (L115), unmeasured for cost.
- **Building courtyards:** 0 building holes exist and `RawBuilding` has no hole field; the geo pipeline dropped inner rings (CHECKPOINT §6.7) → any OSM perimeter block's courtyard is solidly blocked (over-blocking, safe).
- **Fail-open on missing tiles:** `isBlocked` silently skips un-loaded tiles (L85). Normal streaming pre-loads the neighbouring ring and `advance()` awaits it, but the per-frame `ride` path has no 'current tile collider is loaded' assertion; a slow/failed tile fetch is treated as free space. Not reproduced here.

## 3. Prioritized recommendations (max 3)

1. **P0 — Make landmark collision intentional and match the render mask.** Build colliders from the visible landmark footprints/massing (or a tight `extraPolys` entry, as done for the Kremlin) and stop feeding render-suppressed raw footprints into collision by applying `isLandmarkExcluded` in `addTile` (or at tile-data build time). Add a test that every declared landmark's visible massing is blocked and that no collision exists where nothing is rendered. Until then scope 'never enters a building' to OSM footprints and list the landmark mismatch in KNOWN_ISSUES.
2. **P1 — Fix water-hole coordinates and radius semantics together, with regressions.** In `addTile`, translate each hole ring by `ox/oz` exactly like the outer ring. Then replace the r>0 `inHole = circleIntersectsPolygon(...)` test with a containment-aware one (a hole is dry only when the centre is inside it; a circle merely touching a hole must not cancel wetness). Add tests: (a) a point inside a real island hole is dry at r=0 and 0.48; (b) a point 0.2 m inside water beside a hole at r=0.48 is blocked; (c) seam + hole; keep existing seam tests green.
3. **P2 — Model the bike volume and slide; declare the solids policy.** Use a two-circle capsule along the wheelbase (front/rear) or a forward-shifted capsule for buildings; add tangential projection to `slide` and apply the speed penalty once per frame rather than per substep; align `isBlockedAt` default r with `RIDER.radius`. State in acceptance/KNOWN_ISSUES that trees/furniture/traffic are intentionally non-solid, or add cheap circle colliders for the largest ones.

## Evidence
- Commands: `npx tsx --test tests/collision.test.ts tests/collision-seam.test.ts tests/player.test.ts` → 19 pass, 0 fail; `npx tsx --test tests/coords.test.ts` → 9 pass, 0 fail; `grep -c '^test(' tests/*.ts` → 8 collision + 2 seam + 9 coords + 9 player = 28.
- Data scans/probes: `public/world/tiles/*.json` → 1,404 tiles, 198,951 buildings, 479,461 roads, 5,683 `b:1`, 2,548 water (120 with holes; 198 rings), 164 masked-building centroids; landmark probe `/tmp/probe068.mts`; hole probe `/tmp/hole068.mts` → 192/192 island-hole centroids still reported as water. Not committed.
- No source files changed; no commits; no browser/Playwright; no performance claims.

## Probe table — landmark centres (r=0.48)

| Landmark | isInsideBuilding | isWaterAt | isBlocked | 15 m offset building-blocked |
|---|---|---|---|---|
| st-basil | blocked | dry | blocked | 4/4 |
| kremlin | blocked | dry | blocked | 4/4 |
| gum | blocked | dry | blocked | 4/4 |
| history-museum | blocked | dry | blocked | 4/4 |
| christ-saviour | blocked | dry | blocked | 4/4 |
| bolshoi | blocked | dry | blocked | 4/4 |
| msu | blocked | dry | blocked | 2/4 |
| moscow-city | blocked | dry | blocked | 2/4 |
| vdnkh | blocked | dry | blocked | 4/4 |
| ostankino | blocked | dry | blocked | 4/4 |
| luzhniki | blocked | dry | blocked | 4/4 |
| seven-ukraina | blocked | dry | blocked | 2/4 |
| seven-kotelnicheskaya | blocked | dry | blocked | 2/4 |
| seven-kudrinskaya | blocked | dry | blocked | 3/4 |
| seven-leningradskaya | free | dry | free | 2/4 |
| seven-mid | blocked | dry | blocked | 3/4 |
| seven-redgates | blocked | dry | blocked | 3/4 |
