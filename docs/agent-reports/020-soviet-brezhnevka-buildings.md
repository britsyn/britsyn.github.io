# 020 — Soviet Brezhnevka Buildings (9–16 storeys) — audit

**Verdict: PARTIAL — GAP.** 9–16-storey massing exists only as continuous height on the generic `soviet` style; there is no tall-panel style distinct from Khrushchyovka. Read-only audit; no source edits, no browser/Playwright run.

## What is actually implemented

1. **No `src/world/styles.ts` exists** (role-owned file missing; glob of `src/**/*.ts` has no styles.ts). The style taxonomy is 8 codes: `historic, stalin, soviet, modern, industrial, civic, church, glass` (`src/render/facadeMaterials.ts:4-15`). There is no `brezhnevka`, `panel_tall`, `khrushchyovka`, or `panel_low` code.
2. **Levels drive height, not style.** `tools/geo/heights.py:95-99`: `levels * 3.2 + 1` m (9 levels → 29.8 m, 16 → 52.2 m). Source counts (`data/processed/stats.json`): height_tag 3,085 (1.6%), levels 101,183 (50.9%), fallback 94,683 (47.6%). The `soviet` fallback range is 22–60 m (`tools/geo/heights.py:16`), which spans the whole 9–16-storey band and leaves no low-rise (Khrushchyovka) range.
3. **Style assignment ignores storey count for residential buildings.** `tools/geo/buildings.py:100-108` returns by era: ≤1917→0 historic, ≤1955→1 stalin, 1956–1994→2 soviet, >1994→3 modern. Apartments / panel tags → 2 (lines 120–123); glass + levels≥10 → 7 (112–113); central core → 0 (115–118); everything else → 3 (128). The `levels >= 10 → 3` branch at lines 126–127 is dead code (both paths return 3), so levels never select a tall-panel style.
4. **Rendering does not distinguish tall vs low panel.** `src/world/tileGeometry.ts:253-275` batches walls into 8 style batches; `style = b.s` only. The single `soviet` texture (`src/render/facadeMaterials.ts:70-76`) is shared at every height; UV `v = h/12` (`tileGeometry.ts:269`) over a 4-row texture (`facadeMaterials.ts:40`) only adds more repeated window rows. Roofs are flat triangulated rings with optional generic rooftop boxes (`tileGeometry.ts:278-294`); no parapet, no tower/end-section massing, no district context.
5. **Observed distribution (node scan of all 1,404 tile JSONs, 198,951 buildings):**

| height band | all | style 2 soviet | style 3 modern | other |
|---|---:|---:|---:|---:|
| <15 m | 75587 | 23162 | 8983 | 43442 |
| 15-20 m | 16463 | 8753 | 829 | 6881 |
| 20-29.8 m | 22001 | 17477 | 1471 | 3053 |
| 29.8-52.3 m | 61635 | 57018 | 3703 | 914 |
| 52.3-60 m | 18324 | 16131 | 2170 | 23 |
| >60 m | 4941 | 898 | 3983 | 60 |

- 9–16-storey height proxy band (29.8–52.3 m): **61635** buildings (31.0%); by style: 0=381, 1=44, 2=57018, 3=3703, 4=35, 5=367, 6=54, 7=33.
- Heights exactly matching the levels formula for 9–16 levels (29.8, 33.0, 36.2, 39.4, 42.6, 45.8, 49.0, 52.2 m): **17705** (8.9%) — these are levels-derived candidates; by style: 0=358, 1=36, 2=14725, 3=2385, 4=31, 5=133, 6=5, 7=32.
- Soviet style quartiles: n=123439, p10 7.4 m, median 33.2 m, p75 46.4 m, p90 54.7 m, max 540 m (outlier); 74047 of 123439 (60.0%) are ≥29.8 m. Modern: n=21139, median 23.4 m.
- 5-level Khrushchyovka-height proxy (exactly 17.0 m): 0=820, 1=290, 2=8699, 3=690, 4=259, 5=781, 6=16.

## Gap
- Acceptance in AGENTS.md is "Tall panel style distinct from Khrushchyovka". Both types collapse to style 2 (`soviet`) and differ only by an unmodelled continuous height; no per-floor/parapet/tall-panel facade or era/height split exists. 9–16-storey proxies are 57,018/61,635 (92.5%) style 2, 3,703 style 3, and 914 other styles; none has a tall-panel code. The dead `levels>=10 → 3` branch means storey count cannot promote a tall residential building to a tall-panel class; untagged non-apartment tall buildings default to `modern` (3) or `historic` (0) by location.
- The 22–60 m `soviet` fallback means every untagged Soviet block gets a Brezhnevka-scale height, so Khrushchyovka low-rise has no height representation either.

## Top 3 recommendations (priority order)
1. **Add an explicit tall-panel style** (new style code 8, e.g. `panel_tall`) in `facadeMaterials.ts` STYLE_NAMES/palettes and `tools/geo/buildings.py:classify_style`: 1956–1994 residential with levels ≥9 (or height ≥29 m) → tall panel, 5-storey residential → existing `soviet`; fix the dead `levels>=10 → 3` branch and check era vs levels precedence. Must widen `wallBatches` from 8 to 9 (`tileGeometry.ts:253,297`) and summary loops hard-coded to 8 styles (e.g. `build_world.py:918`). Requires owner/lead coordination since `styles.ts` is absent.
2. **Make tall panel read differently**: a distinct texture with vertical panel seams and tall window grid, UV mapping by floor height (h/3.2) rather than 4-row h/12, parapet/roof lip and stepped end-section. At present the style-2 texture + flat roof makes 9–16 storeys a scaled generic block.
3. **Fix the style-2 fallback range** (`heights.py:16`, 22–60 m → split low/high or use footprint/levels priors) so untagged 5-storey blocks do not default to 29.8–52 m; re-run only the 94,683 fallback records (the 101,183 levels-derived heights need no change) and report the new band counts.

### Evidence
- Read: `docs/AGENT_BRIEF.md`, `CHECKPOINT.md`, `docs/agent-reports/018-building-audit.md`, `src/render/facadeMaterials.ts`, `src/world/tileGeometry.ts`, `tools/geo/heights.py`, `tools/geo/buildings.py`, `tools/geo/build_world.py`; greps for style/panel/parapet across `src`, `tools/geo`, `docs`.
- Node scan: 1,404 tile JSONs under `public/world/tiles`, 198,951 buildings; counts above. No Playwright/browser tests, no typecheck/build run, no source edits; only this report written.
