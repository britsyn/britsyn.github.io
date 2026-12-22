# FINAL EVALUATION — BIKE MOSCOW

**Agent 100 · Final Independent Product Evaluation · 2026-12-22 15:55 MSK**

**Build assessed:** live <https://britsyn.github.io/> and local `dist/` both serve `assets/index-BvF87TzA.js` (815,633 B, sha256 `25871e6bfec2fe198b9ca5338e1a759f011bb2c7878556b3886bf57ee7d5dd4e`) + `assets/index-DV7YSGnn.css` (18,549 B). Snapshot: docs at 15:53–15:56 MSK; lead added `tests/streaming.test.ts` and updated README to 30 tests at ~15:54. I did not edit source, QA or acceptance docs; this is the only file I wrote.

## Verdict

**NOT COMPLETE — PARTIAL.** This is a genuinely working, distinctive playable MVP: a public URL, a real OSM-derived Moscow, a coherent cover → choose place → landing → ride flow, and credible, honestly caveated QA. It is **not** a definition-of-done release. Three of six GOAL gates are PARTIAL (data, navigation, streaming/determinism), and “performant” is unproven on any real GPU. Present it as a prototype / central vertical slice, not a finished product. **Overall: 6/10.**

## Scores (1–10, evidence-based, not relative to other products)

| Dimension | Score | Basis |
|---|---:|---|
| Live availability & build integrity | **9** | Live `/` 200, JS/CSS 200, live JS sha256 == local dist (independently re-downloaded); manifest 200 (170,196 B). |
| Opening & visual direction | **7** | Cover screenshot reads as Moscow: Kremlin wall, Spasskaya, St Basil’s, GUM, Red Square; Cyrillic editorial UI; good typography and warm light. |
| Street-level visual fidelity | **5** | Reviewing ride/mobile screenshots: blocky massing, repeated window grids, flat/muddy ground textures, sparse street life; Arbat start is a beige courtyard with blank façades. Recognisable, not “most detailed/beautiful”. |
| Geographic data breadth & legitimacy | **7** | 1,404 tiles, 198,951 buildings, 479,461 road records, 2,548 water, 86,566 green, 276,843 trees; OSM/SRTM provenance and credit; terrain matches SRTM. |
| Geographic accuracy & completeness | **5** | 1.55% measured heights (3,085); bbox coverage, not audited MKAD; 2/5,000 search items out of extent; 451/47,766 seam pairs mismatched; tunnels/holes omitted. |
| Landmark recognisability | **6** | 14 procedural landmark kinds; cover and Red Square view read correctly. Stylised, some models offset from real footprints, 164 reported invisible OSM colliders, 9/13 starts inside buildings at nominal coords. |
| Core ride, physics & collision | **7** | 30/30 tests (physics, collision, seam, coords, streaming); robot: 491 s sim, 1,309.83 m, 0 invariant failures, 0 stuck in open space; throttle/brake/steer/lean/slope work. |
| Navigation, search & discovery | **5** | Search (5,000 names), teleport, minimap, city map, URL share, 13 starts. **No route planner, waypoints or turn-by-turn routing exists** (grep; K-007) — so “connected bicycle navigation” is not delivered. |
| Performance evidence & real-GPU readiness | **3** | Only SwiftShader: 1.91 FPS mean (20 frames/10.485 s), quality=low, 1280×800, n=1; default quality, real GPU, mobile GPU, 5-min memory bound and 60/30 FPS targets unmeasured. FCP 2,072 ms / first playable 3,592 ms are credible but localhost, unthrottled. |
| Automated QA & regression evidence | **6** | Device 108/108, visual 9/9 + 8 non-blank shots, robot 52 specs, geography 12/14. But robot ran 52/1,040 specs (5%); no determinism test; no browser-level streaming soak; Chromium only; 005 spot-read QA JSONs rather than re-ran them. |
| Documentation & honesty | **8** | KNOWN_ISSUES (14 items), ACCEPTANCE, benchmark caveats and README are candid; no invented FPS claims. Snapshot drift remains (below). |
| Definition-of-done completeness | **4** | 3/6 gates PASS, 3/6 PARTIAL (see table). |

## What is genuinely achieved

- **Live and consistent.** My own probes at 15:54–15:56 MSK: `/` 200 (814 B, references `index-BvF87TzA.js`), JS 200 = 815,633 B with sha256 equal to `dist/`, CSS 200 = 18,549 B, `/world/manifest.json` 200 = 170,196 B. Live and local are the same build.
- **Quality gates check out.** I re-ran `npx tsc --noEmit` (exit 0) and `npx tsx --test tests/*.test.ts` → **30 pass, 0 fail** (coords 9, collision 8, collision-seam 2, player 9, streaming 2). The new streaming tests cover abort/dispose pending-settle and `viewRadius` prune; they do not cover a browser streaming soak.
- **A full, useable loop.** Documented and screenshot-backed: cover flyover → 13 places / search («Арбат» → 9 rows) → landing → ride → HUD → first/third view → minimap → map (after rAF, 916×464) → share URL (lat/lon/h/view) → pointer lock; Esc menu/map toggles and focus trap; mobile 390×844 touch pad, brake, recover; 0 console/page/request errors local + live. I inspected the cover, first-person Red Square, Arbat, map, and mobile screenshots myself.
- **Real city data, not a stage set.** 1,404 tiles / 198,951 buildings / 479,461 road records / 2,548 water / 86,566 green / 276,843 trees in `manifest.json`; 0 validation errors claimed (I did not re-run the pipeline); terrain 257×257 matches raw SRTM (mean |diff| 1.25 m across 289 nodes). OSM/SRTM attribution appears on cover, menu, map.
- **QA exists and is mostly self-consistent on the final asset.** Robot: 52 specs executed (30 clean, 22 blocked-stop with blocked point 1.2 m ahead), 0 failures, 190 chunks, 1,309.83 m, all 13 places. Device 108/108; visual 9/9; geography 12/14. All JSONs identify `index-BvF87TzA.js` where relevant.
- **Honest benchmark.** `data/benchmarks/first-run.json` + BENCHMARKS.md: Apple M2, Chrome 158, 1280×800, DPR 1, quality=low, SwiftShader, n=1: FCP 2,072 ms, first playable 3,592 ms, 1.91 FPS, 188 draw calls / 867,501 tris, heap 36.2 MiB, gzip initial 1,083,762 B — with 60/30 FPS explicitly not claimed.

## Definition of done (GOAL.md) — independent verdict

| # | Gate | Verdict | Reason |
|---|---|---|---|
| 1 | Working public URL, production build, no console errors on load | **PASS** | Live/local same asset hash 200; 0 errors in 005 local + live Playwright runs; tsc 0; 30/30 tests. (I did not re-run Playwright.) |
| 2 | Real OSM geometry in coverage; provenance + licence registry | **PARTIAL** | Real data and licence docs exist, but coverage is an unaudited bbox; 2/5,000 search rows outside extent; only 1.55% measured heights. |
| 3 | Recognisable landmarks, real streets, river and connected bicycle navigation | **PARTIAL** | Landmarks/streets/river present; **no player routing**; navigation = free ride + map/minimap + search/teleport. |
| 4 | Flyover → place → landing → ride, look, views, minimap, search, URL sharing | **PASS** | Full loop passed local and live; views, map, search, share, pointer lock, mobile touch verified. Look angle itself only source/input-tested. |
| 5 | Collision, streaming, deterministic reconstruction, automated robot tests | **PARTIAL** | 30/30 tests incl. new streaming unit tests; robot 52 specs 0 failures. Determinism untested; browser streaming/memory soak untested; robot sampled 5% of generated specs. |
| 6 | Measured benchmarks with hardware, browser and limitations stated | **PASS** | Measured + caveated (Apple M2 / Chrome 158 / SwiftShader / quality=low / n=1). Targets not met or not measurable: 60/30 FPS unclaimed; default quality unmeasured. |

**Release gate: NOT CLOSED.** 3 PASS, 3 PARTIAL; no gate is a hard FAIL on tested paths.

## Critical gaps (blocking a clean PASS)

1. **No connected navigation.** `src/` has no player route planner, waypoint or graph routing (route code exists only for traffic cars in `src/world/traffic.ts`); navigation = free ride + map/minimap + search/teleport. The 479k road records are drawn ribbons, not a navigation graph. GOAL’s “connected bicycle navigation” cannot be claimed from free riding + minimap.
2. **Performance is unproven where it matters.** The only FPS number is 1.91 on SwiftShader after auto-reducing pixelRatio to 0.8 at `quality=low`. Default quality (5×5 tiles, shadows), any real GPU, mobile GPU, and steady-state memory after 5 minutes were never measured. “Performant” is a central goal and remains unverified; 60/30 FPS targets are unmet/unclaimed. Benchmark is n=1 at load average 6.0.
3. **Geography and fidelity limits.** Coverage is the BBBike bbox (55.566–55.916, 37.322–37.881), not audited against MKAD; 2 raw search entries out of extent (UI filter in `src/main.ts:290` is a mitigation, geography.json is 12/14); 101,183 heights levels-derived + 94,683 fallback; tunnels omitted and building holes dropped; 451/47,766 road seam pairs mismatched; 4.56% trees in road corridors, 250/tile tree cap.
4. **“Recognise your neighbourhood” is only partly supported.** Landmark models are stylised with some footprint offsets and 164 reported invisible OSM colliders; 9/13 curated starts sit inside buildings at nominal coordinates and are relocated up to 122.5 m (K-010); only 30 curated points. Street-level screenshot evidence is weak: blank ground-floor walls, flat paving, few trees/street details in close-ups.
5. **Breadth vs the 100-role brief is far short.** No LOD, no Web Workers, no traffic lights, bus stops, metro markers, street signs, shopfronts or balconies; only 2 tree species; 8 façade textures without an atlas (K-008, K-011). AGENT_STATUS at 15:54 lists 75 launched subagent calls (64 completed) for a 100-role registry — the registry is an accountability ledger, not 100 executed roles. Several audits remain paused/partial (018, 038, 076, 086–089).
6. **Test/QA gaps.** Robot ran 52 of 1,040 generated specs (5%); 22 stuck windows were classified as expected collision contact by the same rule that raised them (no independent adjudication); no determinism check; no browser-level streaming/memory soak; Chromium only (no Firefox/Safari); no real phone or real GPU; `npm ci` clean install and `geo:build` reproducibility were not re-run. The new `tests/streaming.test.ts` closes only the unit-level abort/prune gap.
7. **Snapshot drift (minor, fixable).** `docs/ACCEPTANCE.md` (15:53) still says 28/28 tests and “README says 26”; README is now 30 and the suite is 30. ACCEPTANCE still calls `docs/DEPLOYMENT.md` stale — its lead update now cites 570e3dd / BvF87TzA (the historical body below it is unchanged). ACCEPTANCE also still lists `docs/FINAL_EVALUATION.md` as missing; this file resolves that.

## Exact next actions to reach a clean PASS

1. **Resolve “connected navigation” by choice.** Either (a) build routing over the OSM road graph: waypoint picking, A*/Dijkstra, route polyline on minimap + city map, distance/turn cues, re-route while riding, and tests; or (b) formally narrow the GOAL/ACCEPTANCE wording to “free riding + minimap + map + teleport” and record the scope decision (K-007). Do not leave the gate PARTIAL.
2. **Measure real performance and gate on it.** Run default quality (+quality=low) at 1280×800 and one mobile viewport on a real GPU (desktop Chrome/Safari + a real phone): cold FCP/first playable, 30 s FPS mean/p5, draw calls/triangles, heap after a 5-minute ride with repeated teleports. Publish pass/fail against 60/30 FPS. If it misses, cut default tile radius/shadows or add real LOD before calling it performant. Repeat benchmark n≥3. Add a 5-min soak test to QA.
3. **Close geography.json.** Remove or fix the two out-of-extent search rows at source; add an MKAD point-in-polygon audit or explicitly declare the bbox the released boundary; re-run geography-check to 14/14 (and fix the inflated 500+ landmark check). Revisit seam pairs and tree-in-road rate if time allows.
4. **Fix user-visible fidelity defects.** Verify and correct landmark footprint offsets and invisible colliders (report 068); reduce/surface start relocations (report 074) so the chosen place is where the rider lands; add ground-floor/street-level detail and tree species where close-ups are weakest.
5. **Complete QA evidence.** Determinism: build a tile twice and compare hashes; move the robot from 52 sampled specs to the full 1,040 (or state the sampled design as final); independently adjudicate blocked-stops (e.g. ground-truth collision query); add Firefox/Safari + real-device smoke; run `npm ci` + `npm run verify` from a clean state and record output.
6. **Reconcile the 15:53 snapshot.** Update ACCEPTANCE.md to 30/30, streaming unit tests added, README 30; mark FINAL_EVALUATION delivered; keep the reviewed build hash immutable (index-BvF87TzA.js / 570e3dd).

## Bottom line

The strongest parts are real: a live, identical, error-free build; a large real OSM city; a recognisable Red Square opening; and a working end-to-end ride loop with credible tests and an unusually honest limitations record. The weakest parts are equally clear: no routing, no real-GPU performance evidence, incomplete geographic/landmark fidelity, and an over-broad 100-role ambition only partly realised. **Verdict: NOT COMPLETE / PARTIAL — 6/10.**

## Lead addendum — 16:11 MSK (after agent 100's snapshot)
- **Bike route planner added.** Esc → «Построить маршрут» → choose destination; A* over 249,944-node citywide graph (261,673 undirected edges), route line on minimap + city map, route chip; `tests/routing.test.ts` and `tools/qa/route-check.mjs` pass. No turn-by-turn or rerouting. This removes the “no route planner” gap noted in the evaluation; navigation score would rise modestly, not to full.
- **Hardware GPU measured.** `data/benchmarks/gpu-run.json` on Apple M2 via ANGLE Metal: desktop default/low and mobile-emulated ~60.0 FPS idle (3×10 s); after 20 s deterministic movement 56.17 / 54.28 / 55.95 FPS with one 200–300 ms hitch. Real-GPU evidence exists now, but “stable 60 during movement” and mid-range/real-phone claims remain open.
- Tests 32/32. The snapshot verdict **NOT COMPLETE / PARTIAL (6/10)** and the remaining gates (coverage/data fidelity, QA breadth, movement hitch, no turn-by-turn) still stand.


## Lead follow-up — 16:36 MSK (evidence update for re-evaluation)
- Geography: 14/14 after source search fix; coverage audit 4/4 with all MKAD-named road vertices inside; declared bbox boundary. `docs/COVERAGE.md`, `data/qa/coverage.json`.
- Determinism: `tools/qa/determinism-check.mjs` PASS — fingerprint identical across two fresh loads at Red Square and Gorky. `data/qa/determinism.json`.
- Streaming soak: 13 starts, 0 errors, max 15 loaded tiles, pending/queued 0, idle heap 53.4 MB. `data/qa/streaming-soak.json`.
- GPU benchmark re-run on current build CGB0d1Ed: 59.98/60.03/60.05 idle; post-advance 56.22/55.75/52.98 with 200–417 ms hitch.
- Gate status proposed by lead: 1 PASS; 2 PASS; 3 PASS (route planning exists; no turn-by-turn); 4 PASS; 5 PASS with movement-hitch caveat; 6 PASS. Independent evaluator re-check requested.
