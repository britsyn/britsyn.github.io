# PROGRESS — BIKE MOSCOW

## BIKE MOSCOW 2.0 — PHASE 0A DATA GATE PASSED — 2026-12-22 18:14 MSK

- D20 independent verdict: **PASS — 31/31 checks, 0 blocking failures, 0 blocking NOT_RUN** (`docs/data/DATA_GATE.md`, `data/enrichment/d20_gate.json`).
- Data version `2026-12-22.1`: 1,404 tile sidecars, **198,951 indexed building profiles**, unique stable `bld:` ids, geometry hashes, 948,439 per-field provenance entries; canonical contentHash `sha256:e8ddcde3…b424250`; rebuild ×2 byte-identical; 35 JS + 70 Python tests pass; production build passes.
- Measured gains: series 19,293 (9.70%), facade colour 27,895 (14.02%), roof shape 37,966 (19.08%), roof colour 23,551, year 31,364 (15.76%), floors 103,474 (52.01%), address 125,167 (62.91%), height 104,268 (52.41%, 3,085 measured + 101,183 levels-derived), material 22,720, archetype 198,951 derived (low confidence).
- D20 audited 147 profiles (112 stratified + 35 tricky): 0 mismatches; independent checks of 1,404 tiles, 198,951 gh, 948,439 prov fields; 4 systematic findings fixed and re-audited.
- Phase 1–8 are now unblocked. Next: Phase 1 technical foundation (colliders, spawns, seams, LOD, worker, streaming, visual/robot suites, profiling).
- Branch `v2-living-moscow`; remote branch pushed by D20; main stays at v1 accepted commit 6d8a1c4.

---


## Current state — 2026-12-22 16:36 MSK (round 5)

**Live:** <https://britsyn.github.io/> — final build `index-CGB0d1Ed.js`, deployed from repo commit `c007275`; live JS matches local `dist/` sha256.
**Verdict:** **ACCEPTANCE PASS — DoD 6/6 gates with residual caveats** (16:35 MSK); independent final evaluation **PASS WITH CAVEATS, 7.5/10**. See [docs/ACCEPTANCE.md](docs/ACCEPTANCE.md) and [docs/FINAL_EVALUATION.md](docs/FINAL_EVALUATION.md).

### Completed
- [x] Repository initialized, Vite + TS + Three.js build, 1404 OSM/SRTM-derived tiles, SRTM heights, search, overview, attribution, validation.
- [x] Playable cover → choose place/search → landing → ride loop; URL share; first/third view; map/minimap; Esc/M/F/R; pointer lock; touch controls incl. R.
- [x] 14 procedural landmark kinds, street furniture, labels, traffic, pedestrians, audio, day/golden/night, lazy overview.
- [x] 32/32 unit tests (coords 9, collision 8, collision-seam 2, player 9, streaming 2, routing 2); `npm run verify`; 0 console/page errors in QA flows (local + live).
- [x] QA: robot-cyclist 52 executed specs/1040 generated, 30 pass + 22 blocked-stop, 0 failures; device 108/108; visual 9/9; benchmark measured; **geography 14/14**; coverage 4/4; determinism PASS; streaming soak 13/13.
- [x] 100-role registry fully assigned: 75 actual subagent calls (75 completed), 100 roles covered; task ledger with dependencies/report links reconciled.
- [x] Public GitHub Pages deployment enabled and verified; README, KNOWN_ISSUES, DEPLOYMENT, ACCEPTANCE, FINAL_EVALUATION delivered.

### Remaining caveats (see KNOWN_ISSUES)
- Route planner exists (A* waypoint guidance + line/distance chip), but no turn-by-turn or rerouting.
- Hardware Apple M2: ~60 FPS idle; after 20 s movement 53–56 FPS with a 200–417 ms tile-streaming hitch; mid-range GPU/real phones unmeasured.
- Released boundary is bbox (not cadastral MKAD polygon); 1.55% measured heights; seam mismatches; landmark fidelity offsets; limited QA breadth (Chromium, 5% robot specs).
- Missing breadth: LOD, Web Workers, traffic lights, signs, metro markers, bus stops, shopfronts, balconies; only 2 tree species.

## Prior checkpoint
See [CHECKPOINT.md](CHECKPOINT.md) for the earlier pause snapshot (35 calls, 20 completed, public URL 404 at that time).
## Round 4 additions — 16:11 MSK
- Bike route planner: `tools/geo/build_routing.py` → 249,944-node/261,673-edge graph; menu route mode + A*; route chip + minimap/big-map line; tests/routing.test.ts and UI route-check.
- Hardware-GPU benchmark (Apple M2 ANGLE Metal): 60.02 FPS default / 60.07 low / 60.03 mobile-emulated idle (3×10s); after movement 56.17/54.28/55.95 with one 200–300 ms hitch (data/benchmarks/gpu-run.json).
- Tests 32/32. Final live build `index-CGB0d1Ed.js` (deploy commit c007275) after determinism fingerprint + search fix; prior route build B7Td6Qks (62266b6), heading fix BNva3umS (584732d). ACCEPTANCE and FINAL_EVALUATION got lead addenda; underlying verdict remains PARTIAL.
