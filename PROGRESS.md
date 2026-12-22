# PROGRESS — BIKE MOSCOW

## Current state — 2026-12-22 15:58 MSK

**Live:** <https://britsyn.github.io/> — final build `index-BvF87TzA.js`, deployed from repo commit `570e3dd`; live JS matches local `dist/` sha256.
**Verdict:** working playable MVP; acceptance **PARTIAL**; independent final evaluation **NOT COMPLETE / PARTIAL — 6/10**. See [docs/ACCEPTANCE.md](docs/ACCEPTANCE.md) and [docs/FINAL_EVALUATION.md](docs/FINAL_EVALUATION.md).

### Completed
- [x] Repository initialized, Vite + TS + Three.js build, 1404 OSM/SRTM-derived tiles, SRTM heights, search, overview, attribution, validation.
- [x] Playable cover → choose place/search → landing → ride loop; URL share; first/third view; map/minimap; Esc/M/F/R; pointer lock; touch controls incl. R.
- [x] 14 procedural landmark kinds, street furniture, labels, traffic, pedestrians, audio, day/golden/night, lazy overview.
- [x] 30/30 unit tests (coords 9, collision 8, collision-seam 2, player 9, streaming 2); `npm run verify`; 0 console/page errors in QA flows (local + live).
- [x] QA: robot-cyclist 52 executed specs/1040 generated, 30 pass + 22 blocked-stop, 0 failures; device 108/108; visual 9/9; benchmark measured; geography 12/14.
- [x] 100-role registry fully assigned: 75 actual subagent calls (67 completed, 8 paused partial), 100 roles covered; task ledger with dependencies/report links reconciled.
- [x] Public GitHub Pages deployment enabled and verified; README, KNOWN_ISSUES, DEPLOYMENT, ACCEPTANCE, FINAL_EVALUATION delivered.

### Remaining gaps (see KNOWN_ISSUES)
- No player route planner / turn-by-turn navigation (free ride + maps + teleport only).
- Real-GPU/mobile-GPU FPS and default-quality performance unmeasured; SwiftShader 1.91 FPS is not a performance claim.
- Coverage is OSM extract bbox (not audited MKAD polygon); 1.55% measured heights; seam mismatches; landmark fidelity offsets; limited QA scope (Chromium, 5% robot specs).
- Missing breadth: LOD, Web Workers, traffic lights, signs, metro markers, bus stops, shopfronts, balconies; only 2 tree species; 8 paused partial audits.

## Prior checkpoint
See [CHECKPOINT.md](CHECKPOINT.md) for the earlier pause snapshot (35 calls, 20 completed, public URL 404 at that time).
## Round 4 additions — 16:11 MSK
- Bike route planner: `tools/geo/build_routing.py` → 249,944-node/261,673-edge graph; menu route mode + A*; route chip + minimap/big-map line; tests/routing.test.ts and UI route-check.
- Hardware-GPU benchmark (Apple M2 ANGLE Metal): 60.02 FPS default / 60.07 low / 60.03 mobile-emulated idle (3×10s); after movement 56.17/54.28/55.95 with one 200–300 ms hitch (data/benchmarks/gpu-run.json).
- Tests 32/32. Final live build `index-CGB0d1Ed.js` (deploy commit c007275) after determinism fingerprint + search fix; prior route build B7Td6Qks (62266b6), heading fix BNva3umS (584732d). ACCEPTANCE and FINAL_EVALUATION got lead addenda; underlying verdict remains PARTIAL.
