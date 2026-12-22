# V2 BASELINE — independent verification of MASTER_GOAL_V2 §1

**Task:** `baseline-audit` (team board `task-23`) · **Audit window:** 2026-12-22 16:57–17:05 MSK · **Writes:** this file + `data/benchmarks/v2-baseline-gpu.json` only. No source, renderer, data or build changes.

**Read for context:** MASTER_GOAL_V2 §0, §1, §2, §6, §13; `BENCHMARKS.md`, `docs/COVERAGE.md`, `KNOWN_ISSUES.md`, `docs/FINAL_EVALUATION.md`, `docs/ACCEPTANCE.md`, `PROGRESS.md`, `docs/DEPLOYMENT.md`.

**Snapshot at audit time**

- `git rev-parse HEAD` = `08cf4c2d3aff05c2dabffb006e2dc9945e53fec3` — «chore(v2): adopt MASTER_GOAL_V2 baseline (v1 accepted, 6d8a1c4)». That commit adds only `MASTER_GOAL_V2.md`; the code/doc baseline is `6d8a1c4`.
- `MASTER_GOAL_V2.md` sha256 `27a87fd0f2e22aaa706bb7b723f70e399ee92b3f8fdeb36209f3c9faa7ed2106`.
- `dist/` mtime 16:36:20 MSK; newest source mtime 16:28:30 MSK (`src/main.ts`). `dist/` is gitignored and untracked.
- Other agents were writing unrelated files at the same time (`TASKS_V2.json`, `agents/registry_v2.json`, `data/enrichment/`, `docs/data/INPUT_INTEGRITY.md`, `tools/geo/enrich/`, `tools/qa/visual-suite-v2.mjs`). None were touched by this audit.

**Method.** Recomputed every §1 figure from the current files with Node; ran the unit suite and typecheck; hashed build artifacts and live downloads; recomputed the hardware-GPU aggregates from the raw sample windows; recomputed the world `releaseHash`. Browser QA suites (geography, coverage, determinism, soak, robot, visual, device) were read from their JSON artifacts, not re-executed. No new benchmark was run: `data/benchmarks/v2-baseline-gpu.json` is a byte-identical copy of the existing `data/benchmarks/gpu-run.json` (sha256 `3089caf1d060f99747573fa6df826b4e7de13acdd03ff090d24c517c08dbeb47`).

---

## 1. MASTER_GOAL_V2 §1 — claim-by-claim verdict

| §1 claim | Verified at 17:00 MSK | Verdict | Evidence |
|---|---|---|---|
| 1,404 geographic world tiles | **1,404** exactly. `manifest.tiles.length` 1404; `public/world/tiles/*.json` 1404 files; 36 × 39 grid over tx −19..16, tz −18..20 = 1404; 0 manifest entries missing a file, 0 unlisted files; per-tile sums equal manifest counts (buildings 198,951; roads 479,461; water 2,548; green 86,566; trees 276,843; bytes 94,823,667). | **MATCH** | `public/world/manifest.json`, `public/world/tiles/`, `data/processed/stats.json` |
| 1,472 km² geographic extent | **1,472.200704 km²** = 36,864 m × 39,936 m = 1,472,200,704 m² = 1,404 × 1,024² m² (x −19,456..17,408; z −18,432..21,504). This is the tile-aligned extract bbox, not a cadastral MKAD polygon (D4). | **MATCH** (bbox area) | `manifest.extent`, `data/qa/coverage.json`, `docs/COVERAGE.md` |
| Approximately 199,000 buildings | **198,951**. 3,085 measured heights + 195,866 inferred; by source: `height_tag` 3,085, `levels` 101,183, `fallback` 94,683; measured share 1.5506 %. 199,891 building area objects → 201,048 outer rings → 2,097 too small dropped → 198,951 records (5 `building=no` areas skipped before that). | **MATCH** | `manifest.counts`, `stats.json` (`buildings`, `heights`) |
| 249,944 routing nodes | **249,944** (`nodeCount`, `stats.largestComponentNodes`). `nodes.length` 499,888 = 2 × 249,944 (x,z pairs); `offsets.length` 249,945. BFS from node 0 reaches all 249,944 nodes; 0 zero-degree nodes. Before component filtering: 267,304 raw nodes, 575 components, 17,360 disconnected nodes dropped. | **MATCH** | `public/world/routing.json`, `tools/geo/build_routing.py` |
| 261,673 routing edges | **261,673** undirected edges (`edgeCount`). CSR `to`/`cost` arrays are 523,346 = 2 × 261,673 directed arcs; `edgeCount` counts undirected pairs. | **MATCH** | `public/world/routing.json` |
| 5,000 searchable locations | **5,000** items: metro 443, street 2,458, building 551, water 251, poi 847, park 450. 5,000/5,000 inside listed non-empty tiles (geography QA); 48 are outside the strict OSM bbox but inside the snapped tile extent (documented). | **MATCH** (caveat) | `public/world/search.json`, `data/qa/geography.json`, `docs/COVERAGE.md` |
| 17 curated landmarks | **17** `LANDMARKS` entries. They use 12 distinct `kind` values (six Seven Sisters entries share `sevenSisters`); `createLandmark` handles 14 `LandmarkKind` cases including `zaryadye` and `genericChurch`. With starts: 30 curated georeferenced entries, 23 distinct ids. | **MATCH** (entry count) | `src/data/landmarks.ts`, `src/world/landmarks.ts`, `data/qa/geography.json` |
| 13 starting locations | **13** `START_PLACES` entries. | **MATCH** | `src/data/landmarks.ts` |
| 32 passing automated tests | **32 tests, 32 pass, 0 fail, 0 skipped, 0 todo** (674.6 ms). Per file: coords 9, collision 8, collision-seam 2, player 9, streaming 2, routing 2. `npx tsc --noEmit` exit 0. Re-run 17:00 MSK. | **MATCH** | `tests/*.test.ts` (re-run) |
| ≈60 FPS idle on Apple M2 | **59.98 / 60.03 / 60.05** mean FPS (desktop-default / desktop-low / mobile-emulated), 3 × 10 s windows each; min window means 59.91 / 60.03 / 60.03. Apple M2, ANGLE Metal, headless Chrome 158, localhost. | **MATCH** (headless, n=1) | `data/benchmarks/gpu-run.json` → `v2-baseline-gpu.json`, `BENCHMARKS.md` |
| ≈56 FPS during movement | **56.22 / 55.75 / 52.98** mean FPS (same order), 5 s window after `advance(20,{throttle:1})`; worst frames 200.1 / 200 / 416.6 ms. Only desktop-default is ≈56; see D2. | **MATCH for desktop-default only** | `gpu-run.json` `moveSample` |
| Working bicycle physics | 9 `player` tests pass (rest, throttle/sprint, brake, steering, slope, slide, recovery, coasting, dt clamp). Not browser-driven here. | TEST EVIDENCE | `tests/player.test.ts` |
| Working world streaming | 2 streaming tests pass. `streaming-soak.json` 13/13 starts, max 15 tiles, pending/queued 0, 0 errors; `determinism.json` PASS — read, not re-run. | TEST EVIDENCE (read) | `tests/streaming.test.ts`, `data/qa/streaming-soak.json`, `data/qa/determinism.json` |
| Working minimap and navigation | Not re-exercised in this audit; covered only by prior round-5 acceptance record. | **NOT RE-VERIFIED** | `docs/ACCEPTANCE.md` (prior) |
| Working A* route planning | 2 routing tests pass (5 routes from Red Square); BFS confirms one connected 249,944-node component. Source: `src/gameplay/routing.ts`. | TEST EVIDENCE | `tests/routing.test.ts`, `routing.json` |
| Working geographic data pipeline | Outputs exist and tally (pipeline wall time 107.0 s recorded). Not rebuilt here. **Current `releaseHash` is stale** — see D1. | NOT REBUILT; D1 | `stats.json`, `validation.json` |
| Working production deployment | Live root + JS + CSS + manifest + routing + search all HTTP 200; bytes and sha256 equal local `dist/`. | **MATCH** | curl at 16:58–17:00 MSK, table in §2 |

**Verdict shorthand.** MATCH = figure reproduced exactly from current files. TEST EVIDENCE = unit-test pass confirms behaviour; no browser play-through. NOT RE-VERIFIED = no fresh evidence in this audit. Every number in the second column is from 2026-12-22 ~17:00 MSK.

## 2. Build identity and live URL

### Local `dist/` artifact hashes (sha256)

| Artifact | Bytes | sha256 |
|---|---:|---|
| `dist/index.html` | 814 | `9e3c1cf4c637fb8f5ef6f82267175f99f7138b67051b11b2ac261187c888cb85` |
| `dist/assets/index-CGB0d1Ed.js` | 821,724 | `8c56617a6a110216278a169eb75412a6db9945ac98990ff8c40e5d3ba3aa8ee6` |
| `dist/assets/index-D6ZIhDrB.css` | 19,477 | `7c9a7712112bfe2ffd7a641a8be065e3227d161271499b18ce5c85ddd76b9b2d` |
| `dist/world/manifest.json` | 170,196 | `471470e6fa195a16913016a87b6380c1fae8d94ddf57e6f90051335c0950cad3` |
| `dist/world/routing.json` | 11,500,073 | `fe4ace7e863ad67dcda56d9f7dd5cef8f1616520fc33d8e7afad72912366fc0f` |
| `dist/world/search.json` | 489,821 | `28902b8b5d3695ea8c18ebdf6f7802746cbc90387053c64961f3ac5d1d00583a` |
| `dist/world/terrain.json` | 396,744 | `4c4cd8f344bc6a10ead00b91f9a999f94cfc1d45d326f7b59ee7cb5222099adb` |
| `dist/world/overview.png` | 4,376,106 | `9ef12e71180ea231c6348cd9a65101b685a4a4a00cdba5d15be6d78207c0f465` |
| `dist/world/attribution.txt` | 832 | `031fd4e162f43f5c451c39c2d84a43a56e99f6e4b25c0f8ae20abf2961706183` |

- `dist/index.html` references `/assets/index-CGB0d1Ed.js` and `/assets/index-D6ZIhDrB.css`; 814 B.
- `diff -rq public/world dist/world` → no differences; `dist/world/tiles` = 1404 files.
- `data/benchmarks/gpu-run.json`'s `build` block matches these values exactly (`js`, `jsBytes`, `jsSha256`, `indexHtmlSha256`, `indexHtmlBytes`).

### Live probe (curl, 2026-12-22 16:58–17:00 MSK)

| URL | Status | Bytes | sha256 = local `dist/` |
|---|---:|---:|---|
| `https://britsyn.github.io/` | 200 | 814 | yes (`9e3c1cf4…c888cb85`) |
| `/assets/index-CGB0d1Ed.js` | 200 | 821,724 | yes (`8c56617a…3aa8ee6`) |
| `/assets/index-D6ZIhDrB.css` | 200 | 19,477 | yes (`7c9a7712…b9b2d`) |
| `/world/manifest.json` | 200 | 170,196 | yes (`471470e6…50cad3`) |
| `/world/routing.json` | 200 | 11,500,073 | yes (`fe4ace7e…66fc0f`) |
| `/world/search.json` | 200 | 489,821 | yes (`28902b8b…00583a`) |

Live HTML references `index-CGB0d1Ed.js`; all six responses returned the expected content type. No redirects or failures observed.

### Build/deploy provenance caveat (D3)

- Docs cite deploy commit **`c007275`** (`docs/ACCEPTANCE.md:5`, `docs/DEPLOYMENT.md:8`, `PROGRESS.md:5`). That object is **not present in this clone**: `git cat-file -t c007275` → `fatal: Not a valid object name c007275`. Current HEAD is `08cf4c2`.
- `dist/` is in `.gitignore` (`git ls-files dist` → 0 files), so the built artifact is not commit-pinned locally. Its mtime (16:36:20 MSK) is ~1 s before the `6d8a1c4` commit (16:36:21), and newer than the last source edit (16:28:30).
- What *is* verified: the live bytes equal the current local `dist/` bytes (hashes above). What is *not* verified: that this `dist/` was built from HEAD in a clean rebuild (not re-run; `npm run build` would rewrite `dist/`). Treat `c007275` as lead-reported, not git-verifiable here.
- `npm run verify` was **not** run because it invokes `npm run build`; its typecheck and test stages were run separately (both pass).

## 3. Benchmarks

`data/benchmarks/v2-baseline-gpu.json` = byte-identical copy of `data/benchmarks/gpu-run.json` (11,068 B; sha256 `3089caf1…dbeb47`). Hardware-GPU run: Apple M2 (Mac14,15, 8 logical CPUs, 8 GB, macOS 26.5.2), Chrome 158.0.8127.37 headless, ANGLE Metal renderer `ANGLE (Apple, ANGLE Metal Renderer: Apple M2, Unspecified Version)`, URL `http://127.0.0.1:4173/`, localhost, no throttling; measured 16:31:46–16:34:02 MSK. Current build `index-CGB0d1Ed.js`. n=1 per scenario; 3 × 10 s rAF windows after a 1.2 s settle; 5 s movement window after 20 s of deterministic `advance(20,{throttle:1})`.

| Scenario | Quality / viewport | Cover → ride (ms) | Draw calls / renderer tris | 3×10 s mean FPS (samples) | min window mean | After 20 s move: mean FPS (worst frame) |
|---|---|---:|---:|---|---:|---|
| desktop-default | 5×5 tiles + shadows, 1280×800, DPR 1 | 3732 → 7819 | 490 / 1,698,716 | **59.98** (59.91, 60.02, 60.02) | 59.91 | **56.22** (200.1 ms) |
| desktop-low | `?quality=low` (3×3, shadows off), 1280×800, DPR 1 | 2015 → 7230 | 188 / 867,501 | **60.03** (60.04, 60.03, 60.03) | 60.03 | **55.75** (200 ms) |
| mobile-emulated | 390×844, DPR 2, hasTouch/isMobile → coarse + LOW | 2082 → 7311 | 133 / 631,441 | **60.05** (60.08, 60.03, 60.03) | 60.03 | **52.98** (416.6 ms) |

Recomputed from the raw JSON: each `avgMeanFps` equals the mean of its three `samples[].meanFps` (59.98, 60.03, 60.05 ✓); min window means and worst frames as shown; afterStats calls/tris as shown. p5 FPS: desktop-default 59.88; desktop-low / mobile-emulated 59.52–59.88. `pageErrors` is empty in all three scenarios. After-move loaded tiles: 25 default, 9 low, 9 mobile; afterStats buildings 12,317 / 4,219 / 4,219.

**Caveats for the §1 FPS claims (D2).**

- “≈60 FPS idle” holds for this one headless Apple M2 hardware-WebGL run only (three 10 s windows, n=1 per scenario, localhost, unthrottled). It is not a claim for other machines; the mobile figure is emulation, not a phone.
- “≈56 FPS during movement” is true only for desktop-default (56.22). desktop-low was 55.75 and mobile-emulated 52.98. Each is a **5 s** window after 20 s of scripted movement, and each contains **one hitch** (200.1 / 200 / 416.6 ms worst frame). “Stable 60 across all movement” is not established.
- The benchmark is 3×10 s windows, not one 30 s window; there is no CPU/network throttling; results are n=1.
- SwiftShader software lab run (`data/benchmarks/first-run.json`, 15:45 MSK, 20 frames / 10.485 s = **1.91 FPS**, FCP 2072 ms, first playable 3591.7 ms, 188 calls / 867,501 tris, heap after GC 37,953,152 B, 16 requests / 1,103,481 B to cover) was measured on the **previous** build `index-BvF87TzA.js` (815,633 B, sha256 `25871e6b…d5dd4e`) — not current. It is lab evidence only, never an FPS target result.

## 4. Discrepancies and caveats

**D1 — `releaseHash` is stale for the current data (material for the Phase 0A gate).**

- `public/world/manifest.json` declared `releaseHash` = `sha256:31e64f5e522bb337f4e9cd812476aac971985c3a9aa991bf3876dc9be8e67589`. `data/processed/validation.json` (generated 12:01:42Z / 15:01 MSK) records the same computed and declared hash, `hash.match: true`.
- Recomputed with the algorithm in `tools/geo/validate_world.py:60-73` over current tiles (manifest order) + `terrain.json` + `search.json` + `overview.png` + `attribution.txt` in Node, then confirmed by calling `validate_world.compute_release_hash` directly: **`sha256:a5fb48e111aa19a9d8a1e06bee1593209ad9f349d73860a96a2593f47191504c` — does not match.**
- Cause: `search.json` was patched at 16:26 MSK (mtime; `tools/geo/patch_search_extent.py`; 5000-row search fix) after manifest/validation were produced at 15:01 MSK. The release hash covers `search.json`. `KNOWN_ISSUES.md` K-014 (line 39) notes it.
- Consequence: `validation.json`'s `ok: true` / `hash.match: true` describes the pre-patch release. Do not use `releaseHash` as the content identity of the current data (D20 should refresh manifest hash or re-run validation). The post-patch geography QA (`data/qa/geography.json`, 13:26:57Z) is 14/14 and reports 5,000/5,000 search rows inside listed tiles.

**D2 — stale GPU figures remain in three docs.** `PROGRESS.md:27` and `KNOWN_ISSUES.md:29` (K-004) still quote the round-4 run: “60.02 / 60.07 / 60.03 idle; 56.17 / 54.28 / 55.95 movement; 200–300 ms hitch” (and K-004 names build `B7Td6Qks`). `docs/agent-reports/086-mobile-gpu-audit.md:5,28-29` likewise has 60.03 / 55.95 / 200 ms. Those are superseded by `data/benchmarks/gpu-run.json` and the current numbers in `BENCHMARKS.md:26-38`, `docs/FINAL_EVALUATION.md:20`, `docs/ACCEPTANCE.md:16`, `README.md:54`: **59.98 / 60.03 / 60.05 idle; 56.22 / 55.75 / 52.98 after 20 s; 200.1–416.6 ms**. Use `gpu-run.json` as the source of truth.

**D3 — deploy commit `c007275` cannot be verified locally.** See §2: object absent; `dist/` gitignored; HEAD is `08cf4c2`; no clean rebuild. Artifact-level live↔local equality is verified; commit-level provenance is documentary only.

**D4 — “1,472 km²” is tile-bbox area, not a measured MKAD interior.** The released boundary is the snapped BBBike extract bbox (lat 55.566..55.916, lon 37.322..37.881), not a point-in-polygon cadastral/MKAD polygon (`docs/COVERAGE.md`, `data/qa/coverage.json` 4/4). All 922 MKAD-named road records / 3,353 vertices are inside the extent with ≥1,046 m margin. 48/5000 search rows are outside the strict bbox but inside the snapped extent (documented warning).

**D5 — 17 curated landmarks = 17 entries, not 17 model kinds.** 6 of the 17 are Seven Sisters entries sharing one `kind`; the curated entries use 12 kinds; `createLandmark` supports 14 kinds incl. `zaryadye` and `genericChurch`. With 13 starts there are 30 curated georeferenced entries / 23 distinct ids (7 ids shared, max separation 3.34 m).

**D6 — what “32 tests” does and does not cover.** `npx tsx --test tests/*.test.ts` was re-run: 32/32 pass, tsc exit 0. Browser QA JSONs were only read: geography 14/14 (13:26:57Z), coverage 4/4, determinism PASS (build CGB0d1Ed), streaming soak 13/13, robot 52 executed of 1,040 generated (30 pass + 22 blocked-stop, 0 failures), visual 9/9, device 108/108. Their timestamps are earlier than this audit; none was re-executed here.

**D7 — `~199,000 buildings` is a rounded claim.** Exact 198,951; 1.55 % measured heights (3,085) and 94,683 fallback confirm the §2 anchors. `stats.json` also records 101,183 levels-derived.

**D8 — other §2 anchors are carried from reports, not independently re-measured.** Spot checks: 1.55 % / 94,683 verified from manifest+stats; 2 tree species verified in `src/world/tileGeometry.ts` (`species 0` broadleaf, `1` birch); 8 facade textures derived from `facadeTexture(style)` for styles 0–7 in `src/render/facadeMaterials.ts`; robot counts verified in `data/qa/robot-cyclist.json` (`generatedSpecs` 1,040, `attemptedSpecs`/`executedSpecs` 52, `blockedStopSpecs` 22, `passedSpecs` 30, `failedSpecs` 0). **Not re-measured:** 164 invisible colliders (`docs/agent-reports/068-collision-detection.md:22,53`), 9/13 blocked starts with 2.5–122.5 m relocation (`074-location-search-and-teleportation.md:43,52`), 451/47,766 road endpoint mismatches (`045-road-geometry-and-asphalt.md:24`, `076-streaming-audit.md:15`). These remain open remediation targets, not baseline facts newly verified here.

**D9 — first-run software benchmark predates the current build.** See §3. Only the hardware GPU run matches current `dist/`.

## 5. Commands and reproducible checks

```bash
# unit suite + typecheck (17:00 MSK)
npx tsx --test tests/*.test.ts   # tests 32, pass 32, fail 0, skipped 0, todo 0; exit 0
npx tsc --noEmit                 # exit 0

# artifact + live hashes
shasum -a 256 dist/index.html dist/assets/index-CGB0d1Ed.js dist/assets/index-D6ZIhDrB.css \
  dist/world/{manifest,routing,search,terrain}.json dist/world/overview.png dist/world/attribution.txt
for u in https://britsyn.github.io/ https://britsyn.github.io/assets/index-CGB0d1Ed.js \
  https://britsyn.github.io/assets/index-D6ZIhDrB.css https://britsyn.github.io/world/manifest.json \
  https://britsyn.github.io/world/routing.json https://britsyn.github.io/world/search.json; do
  curl -sS -o /dev/null -w '%{http_code} %{size_download} %{content_type} %{url_effective}\n' "$u"; done
# → 200 / 814, 821724, 19477, 170196, 11500073, 489821; downloaded copies hash-equal to dist/
diff -rq public/world dist/world     # no output; dist/world/tiles = 1404
```

Count check (Node, current files):

```js
import fs from 'node:fs';
const m = JSON.parse(fs.readFileSync('public/world/manifest.json','utf8'));
const s = JSON.parse(fs.readFileSync('public/world/search.json','utf8'));
const r = JSON.parse(fs.readFileSync('public/world/routing.json','utf8'));
console.log(m.tiles.length, fs.readdirSync('public/world/tiles').filter(f=>f.endsWith('.json')).length); // 1404 1404
console.log(s.items.length, r.nodeCount, r.edgeCount, r.to.length/2, r.offsets.length); // 5000 249944 261673 261673 249945
// BFS over CSR offsets/to from node 0 → 249944 of 249944 reachable
// tile sums: buildings 198951, roads 479461, water 2548, green 86566, trees 276843, bytes 94823667
// extent: 36864 * 39936 / 1e6 = 1472.200704 km2
// measured: 3085 / 198951 = 1.5506 %; fallback 94683; levels 101183
```

`releaseHash` recomputation (Node equivalent of `validate_world.py:60-73`; `sha256` over `BIKE MOSCOW world release v1\0`, each tile name + `\0` + bytes in manifest order, then `\0` + name + `\0` + bytes for `terrain.json`, `search.json`, `overview.png`, `attribution.txt`):

```text
declared  sha256:31e64f5e522bb337f4e9cd812476aac971985c3a9aa991bf3876dc9be8e67589
computed  sha256:a5fb48e111aa19a9d8a1e06bee1593209ad9f349d73860a96a2593f47191504c
match false
```

Benchmark aggregate recheck: for each scenario, mean of `samples[].meanFps` = `avgMeanFps` (59.98 / 60.03 / 60.05); `minMeanFps` = 59.91 / 60.03 / 60.03; `moveSample.meanFps` = 56.22 / 55.75 / 52.98; worst frame = 200.1 / 200 / 416.6 ms.

## 6. Source files used

- Authority: `MASTER_GOAL_V2.md` (§0, §1, §2, §6, §13), sha256 `27a87fd0…ed2106`.
- World data: `public/world/manifest.json`; `public/world/tiles/` (1,404 files); `public/world/routing.json`; `public/world/search.json`; `public/world/terrain.json`; `public/world/overview.png`; `public/world/attribution.txt`.
- Pipeline reports: `data/processed/stats.json`; `data/processed/validation.json`; `tools/geo/validate_world.py`; `tools/geo/build_routing.py`; `tools/geo/patch_search_extent.py`.
- QA: `data/qa/coverage.json`; `data/qa/geography.json`; `data/qa/determinism.json`; `data/qa/streaming-soak.json`; `data/qa/robot-cyclist.json`; `data/qa/visual.json`; `data/qa/device.json`.
- Benchmarks: `data/benchmarks/gpu-run.json` → `data/benchmarks/v2-baseline-gpu.json` (identical); `data/benchmarks/first-run.json`; `BENCHMARKS.md`; `tools/qa/gpu-benchmark.mjs`.
- Code: `src/data/landmarks.ts`; `src/world/landmarks.ts`; `src/gameplay/routing.ts`; `src/world/tileGeometry.ts`; `src/render/facadeMaterials.ts`; `tests/*.test.ts`; `src/main.ts`.
- Build/live: `dist/index.html`; `dist/assets/index-CGB0d1Ed.js`; `dist/assets/index-D6ZIhDrB.css`; live `https://britsyn.github.io/`.
- Docs: `BENCHMARKS.md`; `docs/COVERAGE.md`; `docs/FINAL_EVALUATION.md`; `docs/ACCEPTANCE.md`; `KNOWN_ISSUES.md`; `PROGRESS.md`; `docs/DEPLOYMENT.md`; `docs/agent-reports/045-…`, `068-…`, `074-…`, `076-…`, `086-…`.

---

**Bottom line.** Every §1 count matches the current repository: 1,404 tiles; 1,472.200704 km² tile-bbox extent; 198,951 buildings; 249,944 routing nodes / 261,673 undirected edges; 5,000 search items; 17 landmark entries; 13 starts; 32/32 tests; build `index-CGB0d1Ed.js` sha256 `8c56617a…3aa8ee6` live at HTTP 200 with local-equal hashes; Apple-M2 idle 59.98/60.03/60.05 FPS and movement 56.22/55.75/52.98 FPS. The material exceptions are the stale `releaseHash` after the search patch (D1), stale GPU numbers in PROGRESS/KNOWN_ISSUES/086 (D2), unverifiable deploy commit c007275 (D3), bbox-not-MKAD area semantics (D4), and the movement-FPS/hitch caveats (D2).
