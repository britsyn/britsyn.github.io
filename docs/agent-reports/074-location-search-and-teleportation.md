# 074 — Location Search and Teleportation (Gameplay and Simulation)

**Agent:** role-074 · **Date:** 2026-12-22
**Method:** read-only source + data audit. No browser/Playwright, no build, no source edits, no commits. Only this report written.
**Overall verdict: PARTIAL** — search → filter → teleport is wired and the client-side extent filter does drop the 2 invalid rows, but search ranking is misleading and many named destinations are relocated at teleport time.

## 1. What is actually implemented

### Ownership gap
- The registry owns `src/ui/search.ts` and `src/data/places.ts`; **neither file exists**. The real code is `src/ui/ui.ts` (GameUI.searchPlaces:216–230), `src/data/landmarks.ts` (LANDMARKS 17 items:6–24; START_PLACES 13 items:27–41) and `src/main.ts` (beginAt:158–181; search load/filter:287). No dedicated search module and no search-specific test file (`tests/` has no search test; see Evidence).

### Search UI and matching (`src/ui/ui.ts`)
- `openPlaces()` builds the modal, `<input id="place-search">`, results container and hint (`133–139`). `onInput` (`199–202`) updates the query and calls `refreshPlaceResults()` (`204–210`). Query `<2` normalised characters → 13 curated place cards (`206`, `212–214`); otherwise up to 40 results (`229`).
- Sources and base scores: START_PLACES + LANDMARKS = 1 (`225–226`), the 5,000-row OSM index = 4 (`227`). Text is normalised: lowercase, ё→е, punctuation collapsed (`27`).
- Match: **every token must occur in `norm(name) + " " + norm(sub)`** (`220`); `sub` for curated rows includes the blurb (`225–226`). Score: exact name 0, name prefix 1, name substring 2, else base (`222`); sort by score then name length (`228`); capped at 40 (`229`). Dedupe key = normalised name + lat/lon rounded to 3 decimals (`221`).
- Results render as buttons `data-action="go-result"` (`209`); click handler `189` → `onBeginAt`. Enter is handled by a form `submit` listener: `preventDefault()`, take `lastResults[0]` (`173–178`). Escape closes and Tab is trapped (`161–171`). Thus the Checkpoint `6.2 note “Enter in search reloads the app” is stale against current code (not browser-tested here).

### Search index and out-of-extent filtering
- `public/world/search.json` v1 has **5,000 items**: metro 443, street 2,458, building 551, water 251, poi 847, park 450; 0 empty names, 0 non-finite coords.
- Loaded in `main.ts:287` and filtered **before** `ui.setSearchItems` by `world.manifestTiles.has(tx + "_" + tz)` (tile = floor(latLonToWorld/1024)). Only client-side wiring does this; the JSON itself is unchanged.
- Manifest: **1,404 tiles**, tx −19..16, tz −18..20; world extent minX −19456, minZ −18432, maxX 17408, maxZ 21504; coverage bbox lat 55.566..55.916, lon 37.322..37.881.
- Filter result: **4,998/5,000 pass; exactly 2 dropped** — Калужское шоссе (55.560766, 37.443143 → tile −11,21) and Осташковское шоссе (55.921571, 37.663881 → tile 2,−19); both target tiles are absent from the manifest.
- Replicated the UI filter in the probe: query «Осташковское шоссе» → 0 results; «Калужское шоссе» → 1 in-extent row «Калужское шоссе (дублёр)». So the 2 invalid rows do not surface.
- Additionally **50/5,000** items are outside the raw coverage bbox yet inside the snapped extent (40 street, 9 park, 1 water). The manifest-tile filter does not remove these; they are teleportable because their tiles exist. Report 095 still records the coverage acceptance row as FAIL; runtime is safe.
- Curated sets bypass the filter, but all **13 START_PLACES + 17 LANDMARKS** were checked and resolve to manifest tiles.

### Teleport path
- `beginAt(req)` `main.ts:158–181`: phase guard (`159`) → loader (`161`) → `await world.ensureLoadedAround(wx, wz, 1)` (`163`; `streaming.ts:142–148`) → if `!world.getTileAt(wx, wz)` toast «нет данных карты» and restore phase (`165–168`) → `safeTeleportTarget(collision, wx, wz, 350)` (`169`; `player.ts:98–102` → `collision.findNearestFree`, `collision.ts:141–155`) → yaw from heading, or facing the displacement if heading undefined and shift >18 m (`170`) → `physics.teleport` + landing (`171–180`) → `world.updateFocus` (`179`).
- `findNearestFree` returns the point if free; else scans 20 angles × 2.5 m radial steps to maxRadius (`collision.ts:142–152`). **If nothing is found, `safeTeleportTarget` returns the original, blocked point** (`player.ts:100–101`).
- `findNearestFree` scans 350 m but collision holds only the loaded 3×3 tiles, so it can accept points outside the loaded collision footprint (latent false-free); the 100-item sample showed 0 such escapes.
- URL round-trip: `writeShareUrl` writes lat/lon/h/view (`113–118`); `initialRequestFromUrl` (`104–111`) accepts lat 55.2–56.3, lon 36.8–38.5 and schedules `beginAt` (`288`); out-of-tile case is handled by the toast guard. Debug API: `teleport` `main.ts:233`, `go` `234`.
- Heading units: START_PLACES headings are degrees (`data/landmarks.ts:26`) used by `main.ts:169`; LANDMARKS carry radians for model rotation, and search explicitly gives landmarks heading 0 (`ui.ts:226`), so landmark results face north by design.

## 2. Verification evidence (static + data probes, no browser)

| Check | Result |
|---|---|
| Query «Арбат» / «Arbat» | 9 / 8 results; top 3 = Арбат place, Арбат building, Арбатская metro |
| Queries «Тверская» / «Зарядье» / «ВДНХ» / «Останкино» | 8 / 2 / 8 / 4 results |
| **Ranking bug: «Кремль»** | 4 results, order: **Зарядье** (score 1 via blurb «…видом на Кремль»), **Красная площадь** (score 1 via blurb «Кремль слева»), **Московский Кремль** (score 2 — name «московский кремль» does not start with «кремль»), … |
| **Ranking bug: «метро»** | 6 results led by «Метрополь», «Останкинская башня», «Высотка на Красных Воротах» — no metro stations; plain substring match, no category awareness |
| Teleport sample: every 50th filtered item = 100 items, collision rebuilt from the 3×3 tile set (same as ensureLoadedAround), `isBlocked(x,z,0.65)` + `findNearestFree(…,350,0.65)` | **32/100 blocked**; 0 no-free; 0 landed outside the 3×3; **max shift 62.5 m** («Vorobyovy Gory» metro) |
| START_PLACES: isBlocked at the stated coordinate, r=0.65 | **9/13 blocked** → safeTeleport shifts: bolshoi 40.0 m, christ-saviour 87.5 m, luzhniki 122.5 m, arbat 2.5 m, patriarch 2.5 m, moscow-city 2.5 m, msu 15.0 m, vdnkh 12.5 m, ostankino 25.0 m; free: red-square, zaryadye, gorky, sokolniki. All safe results stayed inside the loaded 3×3 |
| Heading after relocation | For the 13 starts (all have explicit headings) `main.ts:170` does **not** recompute yaw: e.g. christ-saviour shifted 87.5 m still faces heading 20°. Search rows without heading get a facing calculation only when shift >18 m |

Commands run: source reads (`ui.ts`, `main.ts`, `player.ts`, `collision.ts`, `streaming.ts`, `landmarks.ts`, data files); one read-only `npx tsx` probe (`/tmp/analyze074.mts`, exit 0) for counts/filter/search/collision; `ls tests`; `git status --short`. No Playwright/browser, no typecheck/build. No source files modified.

## 3. Verdict

- **Search UI, RU/EN substring matching, result → teleport: PARTIAL.** It is wired and works in the replicated logic, but blurb word matches outrank real name matches (ui.ts:220–226), and the index has no category synonym handling.
- **Out-of-extent UI filtering: PASS at the client layer.** 2/5,000 dropped by manifest-tile membership; 4,998 + 30 curated all tile-valid; query replication confirms the invalid rows do not show. **GAP upstream:** search.json still emits the 2 invalid rows, the runtime filter is untested by any test, and 50 coverage-bbox outsiders remain. The data acceptance row from report 095 stays FAIL.
- **Teleport to a valid coordinate: PARTIAL.** safeTeleportTarget relocates blocked targets (32/100 sampled; 0 unsafe landings in sample), but 9/13 curated starts are blocked at their nominal point and are shifted 2.5–122.5 m with the original heading retained; the no-free fallback can return a blocked point.
- **Ownership: GAP.** `src/ui/search.ts` and `src/data/places.ts` do not exist; logic is embedded in GameUI/main, data in landmarks.ts.

## 4. Recommendations (prioritised, max 3)

1. **P1 — Fix search relevance tiers.** Match and score the name first (exact 0 → prefix 1 → substring 2); only then allow `sub`/`t`/blurb matches at a strictly worse tier, so a blurb hit can never tie a name-prefix hit. Add category synonyms/kind filter so «метро» returns the 443 metro items. Expected: «Кремль» ranks «Московский Кремль» first; «метро» returns stations.
2. **P1 — Remove invalid rows at the source, keep runtime filter as defence.** Change `tools/geo/search.py` so emitted items only target existing manifest tiles (drop or flag the 2 out-of-extent rows) and decide the policy for the 50 coverage-bbox outsiders; add a test that asserts 0 out-of-manifest search items and add a small unit test for the `main.ts:287` filter. Log the number dropped rather than silently filtering.
3. **P2 — Make teleport landing deterministic and tested.** Precompute collision-free landing coordinates/headings for the 13 START_PLACES (or recalculate yaw after `safeTeleportTarget`), report displacement, constrain `findNearestFree` to loaded tiles, and never return a blocked point when the radius is exhausted. Add a test that every START_PLACE and a sample of search results lands `isBlocked === false`.
