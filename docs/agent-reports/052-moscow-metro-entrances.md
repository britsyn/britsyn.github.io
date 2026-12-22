# 052 — Moscow Metro Entrances (Team 05: Streets and Urban Environment)

**Verdict: MISSING (search-index groundwork only).** The acceptance criterion “Red M marker and station names visible in central area” is not met: no metro marker, station label or entrance geometry exists in the current build. Only a searchable metro-station index and its generic search → teleport path are present.

_Scope/method: static inspection of the current workspace on 2026-12-22; file reads, greps and Python counts only. No source edits, no browser/Playwright runs, no typecheck. Counts below are from the workspace as read._

## What is actually implemented

### 1. Metro stations exist in the search index only

- `tools/geo/build_world.py:131-140` defines `is_metro_station_tags()`: `station=subway`, or `subway=yes` with `public_transport=station`, or `subway=yes` with `railway=station|halt`. Station nodes/ways/areas call `add_metro` at `tools/geo/build_world.py:257-258`, `279-287`, `411-412`, `712-725`. `add_metro` (`build_world.py:216-232`) aggregates same-name entries into one name with **averaged** lat/lon (and a count). `railway=subway_entrance` is not matched — no entrance data is collected.
- Search emission: `tools/geo/build_world.py:877-880` adds each aggregated station to search with score 9500 and kind `metro`.
- Counts in the current data:
  - `data/processed/stats.json:152-153`: `byKind.metro = 443` of 5,000 search items (street 2458, poi 847, building 551, park 450, water 251).
  - `public/world/search.json`: 443 items with `k: "metro"`, 422 with a Cyrillic `t`, 21 without `t` (e.g. “Бутырская” has `t: null`); 0 duplicate station names. 74 metro names are within 3 km of Red Square, 116 within 5 km (crude haversine from 55.7539, 37.6208).
  - `public/world/manifest.json:1` has no metro count or layer. A sampled tile JSON has only `v, tx, tz, size, buildings, roads, water, green, trees` — no metro layer.
- Generic UI path: `src/ui/ui.ts:33` maps kind `metro` → label “метро”; `src/ui/ui.ts:227` feeds search items into results; `ui.ts:209` renders the kind label; `ui.ts:189` (result click; also Enter via `ui.ts:173-178`) calls `onBeginAt`. `src/main.ts:158-181` (`beginAt`) teleports to the station lat/lon and uses the name for the landing overlay/HUD (`main.ts:171`, `main.ts:152`). So searching “Арбатская”/“Охотный ряд” returns a “метро” result and lands there — but that is a transient search result, not a visible marker or in-world station name.

### 2. No visible marker, label or entrance geometry

- `src/world/metroMarkers.ts` — the module named for BM-052 in `TASKS.json` — **does not exist** (`ls` → No such file or directory). `src/world/` has only terrain, bikeModel, streetLabels, streetFurniture, pedestrians, traffic, landmarks, streaming, tileGeometry. `src/data/landmarks.ts` contains no metro markers/entries of kind metro.
- `grep -i metro src/` matches only two places: `src/ui/ui.ts:33` (the KIND_LABEL string) and `src/data/landmarks.ts:23` (a landmark blurb that happens to mention “метро «Красные Ворота»”). No reference in `src/world/landmarks.ts`, `src/world/streetFurniture.ts`, `src/world/streetLabels.ts`, `src/main.ts` or `src/ui/minimap.ts`.
- Consequence: there is no red “M” sprite/mesh/texture, no station-name label, no entrance canopy, no minimap/big-map metro icon, and no tile geometry to stream. Tiles carry no metro fields.
- Ledger: `TASKS.json` BM-052 has `status: "planned"`, `integration_status: "not_started"`, `test_results: "assigned; awaiting dependency"`. The role's owned deliverable was never implemented.

## Verdict

**MISSING.** The acceptance criterion “Red M marker and station names visible in central area” fails. Present: latent searchable data (443 metro search entries; 74 within 3 km of Red Square; 422 Cyrillic labels) plus a generic search → teleport path that shows the station name only in landing/HUD. Absent: `src/world/metroMarkers.ts`, any visible red M, any in-world station labels, any entrance geometry/layer. No runtime or browser verification was performed.

## Recommendations (prioritized)

1. **P0 — implement the actual marker (BM-052's missing deliverable).** Create `src/world/metroMarkers.ts` and wire it from `src/main.ts` plus streaming/near-tile LOD. Place a red “M” billboard/sign and a Cyrillic station-name label at least for the 74 stations within 3 km of Red Square (or a curated central subset) using the existing 443-item index. Acceptance evidence: smoke check that e.g. “Охотный ряд” has a visible red M + label after landing, with a screenshot. Call them station markers, not entrances, until entrance geometry exists.
2. **P1 — add real entrance data instead of averaged station centroids.** Extend `tools/geo/build_world.py` to collect `railway=subway_entrance` (name/ref, coordinates), write it as a `public/world/metro.json` list or a tile `metro` layer + manifest count, and stop collapsing multiple same-name candidates with averaged lat/lon (`add_metro`); 21/443 entries also lack Cyrillic `t`. Regenerate data and record counts; then place markers at entrances.
3. **P2 — close the ledger and acceptance gap.** Update `TASKS.json` BM-052 status/integration, add a small assertion (static or smoke) that `src/world/metroMarkers.ts` exists, is imported and that searching “Арбатская” returns a “метро” result and a visible marker after landing; keep `docs/AGENTS.md` acceptance as the target until proven on-screen.

**Evidence line:** read `docs/AGENT_BRIEF.md` + `CHECKPOINT.md`; `grep -i metro` over src/tools/docs; Python counts of `public/world/search.json` (443 metro / 5,000; 74 ≤3 km); `data/processed/stats.json:152-153`; `TASKS.json` BM-052 planned; `ls src/world/metroMarkers.ts` → absent. Static inspection only; no tests or screenshots run.
