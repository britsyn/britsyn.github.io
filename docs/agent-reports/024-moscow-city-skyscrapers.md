# 024 — Moscow City Skyscrapers (Buildings and Architecture)

**Verdict: PARTIAL.** A recognisable, deterministic 9-tower City cluster exists with good height fidelity, but its placement is a hand-authored local layout, not real per-tower coordinates; coverage is incomplete; the 270 m anchor circle is misaligned with both the model and the real OSM cluster; and collision is inconsistent with the visual model. Acceptance for agents 24/38 ("cluster reads as Moscow City from the air and at street level"; "All principal City towers placed at real coordinates") is **not met**.

Scope: read-only review. No source edits, no Playwright/browser runs, no commit. Evidence = source read + deterministic Node geometry measurement + a pre-exclusion OSM tile scan.

## 1. What is actually implemented

### Data and placement — `src/data/landmarks.ts`

- `LANDMARKS` has **17** entries; exactly one is the City: `moscow-city` (`src/data/landmarks.ts:14`) — lat **55.74950**, lon **37.53899**, heading **0**, seed **8**, no scale, era `2000–наши дни`.
- The same anchor is reused as a `START_PLACES` entry (`:36`, heading 20; `START_PLACES` has **13** entries) and as the only `moscow-city` exclusion circle (`:53`, **r = 270 m**; `EXCLUSION_CIRCLES` has **16** entries total). `isLandmarkExcluded` (`:85–88`) tests a building **centroid** against that circle plus the Kremlin hull.
- **There is no per-tower lat/lon, height or footprint data.** The only City location is the single anchor; individual tower coordinates exist only as hard-coded local offsets inside the builder.
- Data row exists but the "placed at real coordinates" acceptance (`AGENTS.md` agent 38) is not satisfied by this dataset.

### Model — `src/world/landmarks.ts`

- `buildMoscowCity` is `:1758–1996`, dispatched at `:2304` from `createLandmark` (`:2292–2327`). `LANDMARK_APPROX_HEIGHT.moscowCity = 380` (`:35`).
- Measured with `npx tsx` (`createLandmark('moscowCity', { seed: 8, scale: 1 })`): **19 meshes, 11,908 triangles**, `userData.height = 379.8 m`, `userData.footprint = [400, 350]`, bbox x −200..200, z −175..175, y 0..379.8. Build is pure geometry, deterministic, no external assets.
- Content: **9 named towers** — Federation A/B (1819–1849), Eurasia (1851–1876), Mercury (1878–1894), City of Capitals (1896–1911), Moscow Towers (1913–1928), Naberezhnaya (1930–1944), OKO (1946–1957), Imperia (1959–1974), Northern Tower (1976–1987) — plus a 400×350 m plaza with ring road, 40 lane dashes, lawn, pool/fountain (1759–1787), **32** perimeter trees (1784–1787) and **8** low retail ring blocks (1990–1995).
- `src/world/streaming.ts:39–42` buckets landmarks by tile; `:99–106` calls `createLandmark(seed, scale)` and places it at `latLonToWorld(...)` with `y = terrain.heightAt(wx,wz) − 0.15`, `rotation.y = heading`. For Moscow City heading is **0**, so the whole plaza is axis-aligned north and ignores the embankment/street orientation.
- No `src/world/landmarks/moscowCity.ts` exists (the file named for agent 24 in `AGENTS.md`); everything is in the 2,335-line monolith.
- Tile building suppression is `isLandmarkExcluded` on the building centroid at `src/world/tileGeometry.ts:258`; OSM height cap is 360 m (`:260`).

### Heights (measured top vs anchor offset vs OSM reference)

Anchor is the origin; +x = east, +z = south. Top = max world Y of generated vertices within each tower's footprint (Node measurement). OSM ref = tallest-pre-exclusion building footprint in a 9-tile scan around the anchor, matched by nearest height (not by name).

| Tower | model top | offset (x,z) → bearing / dist | height-matched OSM footprint |
|---|---:|---|---|
| Federation A (1824–1838) | 379.8 m | (−105,+55) → 242° / 119 m | no OSM match within ±5 m (OSM max 354 m) |
| Federation B (1839–1849) | 265.1 m | (−69,+55) → 231° / 88 m | — |
| Eurasia (1851–1876) | 310.1 m | (98,+56) → 120° / 113 m | 309 m @ 254° / 286 m |
| Mercury (1878–1894) | 337.8 m | (10,+100) → 174° / 101 m | 338 m @ 12° / 112 m |
| City of Capitals (1896–1911) | 295.5 m | (−125,−70) → 299° / 143 m | 302 m @ 179° / 252 m |
| Moscow Towers (1913–1928) | 356.4 m | (92,−80) → 49° / 122 m | no OSM match within ±5 m |
| Naberezhnaya (1930–1944) | 268.4 m | (4,−55) → 4° / 55 m | 267 m @ 331° / 425 m |
| OKO (1946–1957) | 352.4 m | (−60,−100) → 329° / 117 m | 354 m @ 268° / 311 m |
| Imperia (1959–1974) | 239.4 m | (128,−8) → 86° / 128 m | 238 m @ 155° / 164 m |
| Northern Tower (1976–1987) | 158.0 m | (−20,−145) → 352° / 146 m | no 158 ±5 m match (108 m @ 304° / 487 m) |

Height fidelity is good: compared with commonly published figures (SkyscraperCenter: Federation 373.7, OKO 354.2, Mercury 338.8; Eurasia 309) the model is within about ±2% (Federation +1.6%, OKO −0.5%, Mercury −0.3%, Eurasia +0.4%); Naberezhnaya 268.4 and Imperia 239.4 match. This part works.

## 2. What fails / gaps

1. **Positions are synthetic, not real (P0 for agent 38 acceptance).** Every tower is a hard-coded local offset around a single centroid. Height-matched OSM footprints are 165–380 m from where the model places the corresponding tower: Mercury 337.8 m is 101 m **south** of the anchor while the 338 m OSM footprint is 112 m **north** (≈210 m apart); OKO 352.4 m is NW/117 m but the 354 m OSM footprint is W/311 m (≈275 m apart); Eurasia 310.1 m is ESE/113 m vs 309 m at WSW/286 m (≈375 m apart); Naberezhnaya is ≈380 m from its 267 m OSM reference; Imperia ≈167 m. (Assignments are by matching heights, not OSM names, so treat OSM references as strong indicators, not proofs.)
2. **Exclusion does not cover the real cluster.** Pre-exclusion scan: **1,729** buildings in 9 tiles, **85** within 520 m of the anchor, **12** at ≥100 m. Only **4 of those 12** have centroids inside the 270 m exclusion circle (338@112, 302@252, 238@164, 199@189); the other **8** stay as plain OSM extrusions (354@311, 309@286, 302@382, 267@425, 254@408, 245@292, 308@500, 108@487), so the synthetic cluster duplicates/inflates a set of real towers instead of replacing them. The circle is also a crude centroid test: a footprint straddling the boundary survives whole or disappears if its centroid is barely inside.
3. **Principal towers are absent.** The 9 named towers omit Evolution Tower, Neva Towers (2), Capital Towers (3), the second OKO tower, the second City of Capitals tower and smaller City buildings. With 12 OSM footprints ≥100 m inside 520 m before exclusion, a 9-tower replacement is incomplete for a "principal City towers" claim.
4. **Collision is inconsistent with the visuals (P0 for street-level / "bike never enters a building").** `WorldStream.installTile` calls `collision.addTile(tile.data)` on the *raw* OSM tile (`src/world/streaming.ts:119`); `CollisionWorld.addTile` adds **every** building (`src/gameplay/collision.ts:45–59`) without `isLandmarkExcluded`. The only landmark-specific collider is `KREMLIN_HULL_WORLD` (`collision.ts:42, 77–95`). Consequently the OSM buildings removed from rendering inside the 270 m circle still block the bike as **invisible walls**, while the 9 visible model towers (and plaza furniture) have **no collision at all** and can be ridden through. This directly contradicts "cluster reads as Moscow City … at street level".
5. **Plaza is not terrain-conformed and covers live OSM roads/water.** The entire 400×350 m flat disc is pinned to one anchor terrain sample (`streaming.ts:103`); only buildings (not roads/water) are excluded. At City's sloping embankment this can clip/sink or cover surviving OSM roads and the Moskva river edge. Not measured in this pass.
6. **No current visual evidence.** The only landmark spotcheck report (`docs/agent-reports/038-landmark-spotcheck.md`) was PAUSED after 1 of 9 screenshots (Saint Basil); no City screenshot exists. I was told not to run browser tests, so aerial/street recognisability is unverified.

## 3. Priority recommendations (max 3)

1. **P0 — Fix collision parity first.** Exclude `isLandmarkExcluded` buildings from `CollisionWorld.addTile` and add real colliders for the 9 towers + ring blocks (derive from the same generated footprint or explicit polygons), plus a regression test at the anchor: no blocked point in the open plaza, `isBlockedAt` true inside each tower shell, and no phantom OSM blockers in the replaced area.
2. **P0/P1 — Replace offsets with real per-tower coordinates and complete the set.** Store lat/lon/height (and rotation) per tower taken from pre-exclusion OSM/inspected footprints; relocate all 9 and add Evolution, Neva ×2, Capital ×3, second OKO/City of Capitals towers. Change exclusion from one 270 m centroid circle to the union of real tower footprints (or a correctly sized polygon), then add an assertion comparing every tower's height/centroid to the reference within an explicit tolerance (e.g. 5%/15 m).
3. **P1 — Make it verifiable and ownable.** Move `buildMoscowCity` into `src/world/landmarks/moscowCity.ts` (owner 24's declared path), add a deterministic node check that asserts counts/heights (capture the numbers above), conform the plaza to terrain and align it with the embankment, then capture one aerial and one street screenshot as acceptance evidence. Also compare the shorter Federation twin against published ~242 m (currently 265.1 m).

## 4. Evidence (commands actually run)

- Read: `docs/AGENT_BRIEF.md`, `CHECKPOINT.md`, `src/data/landmarks.ts`, `src/world/landmarks.ts` (lines 1–130, 1740–2019, 2270–2335), `src/world/streaming.ts` (1–162), `src/world/tileGeometry.ts` (238–282), `src/gameplay/collision.ts` (1–160), `docs/agent-reports/038-landmark-spotcheck.md`.
- Node geometry: `NPM_CONFIG_CACHE=$PWD/.npm-cache npx tsx tmp-024-geom.ts` → `UD {"height":379.8,"footprint":[400,350],"triangles":11908,"kind":"moscowCity","seed":8,"unscaledHeight":379.8,"scale":1}`; `MESHES 19 TRIS 11908`; per-tower max-Y table above. Temp script removed; no source changed.
- OSM scan: `npx tsx tmp-024-scan.ts` → anchor world (-4900.0, 700.5), tile -5/0; 9 tiles, 1,729 buildings, 85 within 520 m, 12 with h≥100 m (top: 354@268°/311 m, 338@12°/112 m, 309@254°/286 m, 302@179°/252 m, 302@299°/382 m, 267@331°/425 m, 254@310°/408 m, 245@282°/292 m, 238@155°/164 m, 199@31°/189 m); 4 inside r=270, 8 outside. Temp script removed.
- Web sanity check (height comparison only): skyscrapercenter.com/city/moscow (Federation 373.7, OKO 354.2, Mercury 338.8), plus a Moscow skyscraper list giving Eurasia 309.
- Not run: `tsc`, build, Playwright, screenshots, git commit. No source edits, no commit. Only this report was written.
