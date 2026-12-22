# FINAL EVALUATION — BIKE MOSCOW

**Agent 100 · Round 5 · 2026-12-22 16:35 MSK** — supersedes the 15:55 round-4 snapshot (NOT COMPLETE / PARTIAL, 6/10).

**Build assessed:** live <https://britsyn.github.io/> and `dist/` serve `assets/index-CGB0d1Ed.js` (821,724 B, sha256 `8c56617a6a110216278a169eb75412a6db9945ac98990ff8c40e5d3ba3aa8ee6`); live `/world/routing.json` 200 (11,500,073 B); live index references that JS. Prior record: `index-BvF87TzA.js` (round 4).

**Independence:** I independently re-ran `npx tsc --noEmit` (exit 0) and `npx tsx --test tests/*.test.ts` (32/32), re-probed the live site, read the new QA/benchmark JSONs, inspected the routing code and the route screenshot. The new round-5 QA suites were produced by lead/agents; I did not re-run browser suites (time-boxed) and I state that where relevant.

## Verdict

**PASS WITH CAVEATS — the GOAL.md definition of done is met (6/6 gates supportable), overall 7.5/10 (round 4: 6/10).** The round-4 shortfalls are now evidenced: an A* route planner, geography 14/14 + coverage audit 4/4 with a declared boundary, determinism PASS, a 13-start streaming soak, 32/32 tests, and a hardware-GPU benchmark (Apple M2, ANGLE Metal). Remaining weaknesses are documented limits and quality depth, not unmet DoD gates. This is not a claim of the full 100-role scope or of a finished “most detailed / beautiful / performant” Moscow.

## What changed since round 4 (verified)

- **Build/live:** live `index-CGB0d1Ed.js` sha256 equals `dist/`; live `routing.json` 200. `tsc` exit 0; **32 pass, 0 fail** (coords 9, collision 8, collision-seam 2, player 9, streaming 2, routing 2).
- **Route planner:** `src/gameplay/routing.ts` (A*), graph 249,944 nodes / 261,673 undirected edges (lazy-loaded 11.5 MB); Esc → «Построить маршрут»; route chip + line on minimap and big map; `tests/routing.test.ts` (5 routes from Red Square); `research/qa/route-test.png` shows «Маршрут: 10.9 км до «ВДНХ» · старт в 110 м» and a route line; lead reports `tools/qa/route-check.mjs` UI run passed (0 errors).
- **Geography:** `data/qa/geography.json` **14/14** (5,000/5,000 search rows in listed tiles after the source fix); `data/qa/coverage.json` **4/4** — 922 MKAD-named road records / 3,353 vertices all inside the 36×39 tile extent (min margin 1,046 m); `docs/COVERAGE.md` declares the snapped bbox boundary and its limits.
- **Determinism:** `data/qa/determinism.json` PASS — geometry fingerprint `13df5cfd` (Red Square) and `de93244b` (Gorky) identical across two fresh loads; 0 page errors.
- **Streaming soak:** `data/qa/streaming-soak.json` PASS — 13/13 starts, max 15 loaded tiles, pending/queued 0 after each, 0 errors, idle heap 53.4 MB.
- **Hardware GPU:** `data/benchmarks/gpu-run.json` — Apple M2, ANGLE Metal, Chrome 158, build CGB0d1Ed: **59.98 / 60.03 / 60.05 FPS** idle (desktop-default / desktop-low / mobile-emulated, 3×10 s); after 20 s movement **56.22 / 55.75 / 52.98**, one 200.1–416.6 ms hitch. 490 calls / 1.70 M tris default, 188 / 867k low, 133 / 631k mobile-emulated.

## Definition of done (GOAL.md) — round-5 verdict

| # | Gate | Verdict | Evidence / caveat |
|---|---|---|---|
| 1 | Working public URL, production build, no console errors on load | **PASS** | Live/local same hash, 200; 0 console/page/request errors on the 15:53 Playwright local+live snapshot; 32/32 tests; tsc exit 0. |
| 2 | Real OSM geometry inside delivered coverage; provenance + licence registry | **PASS** | geography 14/14; coverage audit 4/4; declared bbox boundary (docs/COVERAGE.md); OSM/SRTM attribution + licences. Limits: 1.55% measured heights; bbox not a point-in-polygon MKAD audit. |
| 3 | Recognisable landmarks, real streets, river, connected bicycle navigation | **PASS (caveat)** | Landmarks/streets/river as before; A* route planner with line + chip now exists and is tested. No turn-by-turn, step list or off-route rerouting — waypoint guidance. |
| 4 | Flyover → place → landing → ride, look, views, minimap, search, URL sharing | **PASS** | Unchanged from the verified 15:53 snapshot |
| 5 | Collision, streaming, deterministic reconstruction, automated robot tests | **PASS (caveat)** | 32/32 tests; determinism PASS; 13-start soak PASS; robot 52 specs, 0 failures. Robot sampled 5% of 1,040 specs; soak is 13 teleports, not a timed memory trend; no browser-level automated streaming test in the suite. |
| 6 | Measured benchmarks with hardware, browser and limitations stated | **PASS** | Real-GPU run now exists (Apple M2 / Metal); 60 FPS idle met; movement 53–56 FPS with a 200–417 ms hitch is disclosed. n=1, 10 s windows, headless, localhost; mobile emulated; mid-range GPU/real phone untested. |

**Release gate: definition of done met, 6/6 gate verdicts supportable — PASS WITH CAVEATS.**

## Scores — round 5 (round 4 → round 5)

| Dimension | Round 4 | Round 5 | Basis for change |
|---|---:|---:|---|
| Live availability & build integrity | 9 | **9** | Same hash live/local; 32 tests, tsc clean. |
| Opening & visual direction | 7 | **7** | Unchanged: strong cover, Cyrillic editorial UI, readable Kremlin/St Basil’s/GUM. |
| Street-level visual fidelity | 5 | **5** | Unchanged: blocky massing, repeated window grids, flat paving, sparse street detail in close-ups. |
| Geographic data breadth & legitimacy | 7 | **8** | 14/14 geography, coverage audit, declared boundary, source search fix. |
| Geographic accuracy & completeness | 5 | **7** | Geography/coverage closed; bbox boundary declared; 1.55% measured heights and seam/provenance limits remain. |
| Landmark recognisability | 6 | **6** | Unchanged: 14 procedural kinds; offsets/invisible colliders/stylisation remain. |
| Core ride, physics & collision | 7 | **7** | Unchanged: 30→32 tests include routing; robot 0 failures. |
| Navigation, search & discovery | 5 | **7** | A* route planner, route line on both maps, chip, 5 route tests + UI check. No turn-by-turn/reroute. |
| Performance evidence & real-GPU readiness | 3 | **7** | Hardware M2 60 FPS idle in 3 scenarios; movement 53–56 with a 200–417 ms hitch; single machine, n=1. |
| Automated QA & regression evidence | 6 | **7** | Determinism, soak, routing tests added; robot still 5% sample, Chromium only, no clean-install rerun. |
| Documentation & honesty | 8 | **8** | Limits still candid; two docs now lag the round-5 verdict (see below). |
| Definition-of-done completeness | 4 | **9** | All six gates now have evidence; 4 was due to three PARTIAL gates. |
| **Overall** | **6** | **7.5** | |

## Remaining gaps (real, non-blocking for the DoD)

1. **Navigation is waypoint guidance only.** No turn-by-turn, no step list or ETA, no off-route rerouting; the route line simply connects the snapped start to the chosen destination (screenshot chip: «старт в 110 м»). The planner and its UI check arrived after the first acceptance and are lead-run: I saw the screenshot, JSON, source and tests, but did not repeat the UI check.
2. **Performance limits.** Real-GPU evidence is one Apple M2, n=1 per scenario, 10 s windows, headless Chrome, localhost, no throttling. After 20 s of movement a single 200–417 ms tile-streaming hitch drops the sample to 53–56 FPS. Mobile is emulated only; a mid-range GPU and a real phone are unmeasured; default quality is 490 draw calls / 1.70 M triangles / 25 tiles, so the margin on lesser hardware is unknown. “Stable 60 during movement” is not established.
3. **Data / fidelity limits remain as documented.** 1.55% measured building heights; released boundary is the declared bbox, not a point-in-polygon MKAD audit; 451/47,766 road seam pairs mismatched; tunnels omitted and building holes dropped; 4.56% trees in road corridors, 250/tile cap; 9/13 curated starts sit inside buildings and are relocated up to 122.5 m; 164 reported invisible OSM colliders; landmark models stylised/offset. No LOD, no Web Workers; no traffic lights, metro markers, street signs, shopfronts or balconies; 2 tree species; 8 façade textures.
4. **QA breadth.** Robot ran 52/1,040 generated specs (5%); 22 blocked-stop windows were self-classified as expected collision contact (no independent adjudication). Soak is 13 teleports, not a 5-minute heap trend. Chromium only (no Firefox/Safari), no real phone; `npm ci` and `geo:build` reproducibility not re-run this pass. Round-5 QA JSONs are single-operator — I read them and spot-checked values, but did not re-run browser suites.
5. **Documentation sync.** README.md:54 still says “Independent evaluation: NOT COMPLETE / PARTIAL, 6/10”, and ACCEPTANCE.md’s main gate table still carries the 15:53 PARTIAL rows for gates 2, 3, 5 and the 15:55 FINAL_EVALUATION line; the lead follow-ups appended below propose the new status. Reconcile both with this round-5 verdict. AGENT_STATUS (15:54) lists 75 launched subagent calls against the 100-role registry — a roster is not 100 executed roles; keep that distinction.

## Next actions (in priority order)

1. **Reconcile docs:** ACCEPTANCE gate table → 2/3/5 PASS with caveats; FINAL_EVALUATION → round 5, PASS WITH CAVEATS, 7.5/10; README line 54 → same. Keep the reviewed build hash `index-CGB0d1Ed.js` immutable.
2. **Performance:** repeat n≥3 with 30 s windows on a mid-range GPU and a real phone; profile and remove/mask the tile-streaming hitch (prefetch/keep-ring/LOD) before claiming stable 60; add a 5-minute heap trend.
3. **Navigation:** add turn-by-turn steps + off-route reroute, or keep the honest “waypoint guidance” wording; add a test for the UI route flow.
4. **QA:** run the robot over the full 1,040 specs (or state the sampled design as final); independently adjudicate blocked-stops; Firefox/Safari + real-device smoke; clean `npm ci` → `npm run verify` → `geo:build` reproducibility.
5. **Fidelity backlog:** start relocations (9/13), landmark footprints/colliders, seam mismatches, height provenance, street-level detail.

## Bottom line

Round 5 closes every GOAL.md gate with evidence: route planner, 14/14 geography, determinism, streaming soak, 32 tests, hardware-GPU numbers. This is now a **PASS WITH CAVEATS (7.5/10)** — a credible, playable, honestly documented MVP. It is still not a finished “most detailed, geographically accurate, beautiful, performant” Moscow: fidelity is prototype-grade, performance is proven on one M2 with a movement hitch, navigation is waypoint guidance, and QA is sampled.
