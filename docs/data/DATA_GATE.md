# DATA GATE — BIKE MOSCOW 2.0 Phase 0A

**Verdict: PASS** — independent D20 gate final run 2026-12-22 18:14 MSK: **31/31 checks PASS**, 0 blocking failures, 0 blocking NOT_RUN; recorded in `data/enrichment/d20_gate.json`.

Reviewer: **d20-independent-gate (D20)** — independent of every producer; read-only recomputation from raw inputs, baseline tiles, export bytes, summary, source register and the 147-profile audit. The gate record is based on `tools/qa/data_gate_check.py` (rubric `D20-RUBRIC-1.0`, contract `D20-GATE-CONTRACT-1.0`, sidecar variant). No blocking failures or unresolved NOT_RUN checks remain.

## Inputs and output identity

| Item | Value |
|---|---|
| OSM PBF | `data/raw/Moscow.osm.pbf`, 85,994,364 B, sha256 `518ee6f002a93324cbbc4e457eae3a77f2bd9b0904de2c647cfa0a81d1d293c9`, OSM snapshot 2026-12-19 |
| SRTM DEM | `data/raw/N55E037.hgt.gz`, 4,975,519 B, sha256 `63c6093906e5a4a40f113b1c31fb3d3acb7734abae0034f03f7e7d70d8688aba` |
| Baseline manifest sha256 | `471470e6fa195a16913016a87b6380c1fae8d94ddf57e6f90051335c0950cad3` (1,404 tiles, 198,951 buildings; baseline tiles untouched) |
| Baseline hash drift | declared anchor `sha256:31e64f5e…6e67589` (manifest commit 11fc79a) vs current tree `sha256:a5fb48e1…1504c` after search.json/routing.json patches — documented and acknowledged, not hidden |
| **Data version** | **2026-12-22.1** |
| Export manifest | `data/enrichment/export/v2/manifest.json` (`bm-enrichment.manifest/2.0`), generated 2026-12-22T15:15:03Z |
| **Content hash** | **sha256:e8ddcde358357dad083470be7dc4d71494b2db2b3dd7bba426860b1a3b424250** (D20 canonical export hash) |
| Export size | 302,803,819 B (1,404 tile docs) = +207,980,152 B over baseline tile bytes 94,823,667 (3.19×) — 198,951 items; manifest 244,713 B |

## Commands (re-run and recorded by D20)

```bash
# deterministic rebuild (executed twice by D20; byte-identical tiles; content hash reproduced)
.venv/bin/python tools/geo/enrich/build_export_v2.py --out data/enrichment/export/v2
# independent gate with audit, 2 rebuilds, unit suites and production build
python3 tools/qa/data_gate_check.py --mode gate --out data/enrichment/d20_gate.json \
  --rebuild-cmd '.venv/bin/python tools/geo/enrich/build_export_v2.py --out data/enrichment/export/v2' \
  --rebuild-runs 2 --run-tests --run-build
```

Tests run: `npm test` (35 JS tests incl. `tests/enrichment.test.ts`, 3 new loader/alignment/provenance tests) and `.venv/bin/python -m unittest discover -s tools/geo/enrich -p 'test_*.py'` (70 tests: 37 address-normalization, 33 series-alias). `npm run build` (tsc + Vite) passed. Baseline `public/world` remained byte-identical throughout.

## Gate result — all rubric groups PASS

| Group | Verdict | Independent evidence |
|---|---|---|
| A Inputs / provenance | **PASS** | raw PBF + DEM hashes equal D20 frozen values; manifest base records actual manifest sha; baseline drift record with both anchors; 0 mismatches |
| B Baseline untouched & staging | **PASS** | baseline current tree hash equals a5fb48e1…; export staged at `data/enrichment/export/v2`, outside `public/world` |
| C Hashes & rebuild | **PASS** | manifest per-tile sha256/bytes match all 1,404 files; canonical content hash equals manifest; rebuild ×2 reproduced byte-identical tiles and the same content hash; inputs unchanged |
| D Coverage, stable ids, loader | **PASS** | 1,404/1,404 tiles, 198,951/198,951 items (no loss); every `gh` recomputed exactly; 198,951 unique `bld:` ids (0 missing/duplicate); v1 tiles untouched; `src/world/enrichment.ts` versioned sidecar loader; production build passes |
| E Measured gains & provenance | **PASS** | series 19,293 (9.70%), family 19,753, facade colour 27,895 (14.02%), roofShape 37,966 (19.08%), roofColour 23,551, roofMaterial 23,355, year 31,364 (15.76%), material 22,720, floors 103,474 (52.01%), height 104,268 (52.41%), addr 125,167 (62.91%), archetype 198,951 (derived), use 198,951; 948,439 prov fields: 0 missing/extra/invalid, 645,220 source-reported / 300,134 derived / 3,085 measured; all 17 byField counts equal independent scan; summary + size + per-source blocks consistent |
| F Source / licence register | **PASS** | 10-source D19 register; integrated OSM (ODbL 1.0) + SRTM (public domain); evaluated/reference sources not claimed integrated; DATA_SOURCES/ASSET_LICENSES updated |
| G Documentation | **PASS** | this gate record + `docs/data/DATA_ENRICHMENT.md`, schema, source register, DATASOURCE/ASSET_LICENSES updates exist with commands, hashes, reviewer, limitations |
| H Independent profile audit | **PASS** | `data/enrichment/d20_profile_audit.json`: **147 samples** = 112 stratified (7 per ring×quadrant) + 35 targeted; 139 match, 6 match_with_uncertainty, 2 unresolved_ambiguous, **0 mismatch**; 16/16 cells; centre 28 / residential 61 / periphery 58; all quadrants ≥15; 147 tricky-address-marked; 13 series tokens; 147/147 ids resolve; raw tags fetched for 134 ways + 13 relations; 0 prov.id/raw/addr.raw mismatches; 147/147 gh match |
| I Tests / rebuild / build | **PASS** | rebuild ×2 deterministic byte-identical; tests (35 JS + 70 Python) pass; `npm run build` exit 0; baseline structural scan clean |

## Findings from the independent audit, fixed before this verdict

1. `yearText` was lost for 102 unparseable `start_date` values → fixed, now 31,469 yearText (105 without numeric year).
2. Address quality marked 8 suffix-loss rows complete → fixed: 123,196 complete / 1,027 partial / 944 unparsed; 91 suffix-digit losses are all partial/unparsed; `vladenie` filled for ownership; extensions (`соор.`, `фл.`) appended to norm; `note`/flags describe partial status.
3. `seriesRaw` regression after an early patch dropped 1,768 same-family multi-component design:ref records → fixed: seriesRaw 22,232 (all design:ref retained); 2,460 multi_series flags, 19 series_unresolved, 285 series_confusable_prefix.
4. `archetype` 100% derived low-confidence — explicitly a generator hint, not survey evidence; `height` includes 101,183 levels-derived values beside 3,085 measured; 94,683 fallback heights are **not** written as facts.

## Known limits / unresolved (non-blocking)

- `series_confusable_prefix` flags cover 281/672 merged I-prefix items: D11 also normalises I-515 (250), I-510 (116), I-447С (21), I-447 (7), I-335 (2) to digit-1 canonical without this flag. The mapping is documented in `series_alias_map.json` (`confusables`); the raw text is always kept in `seriesRaw`. Treat family duplicates for these I-prefixes as uncertain, not auto-confirmed.
- Address normalisation is lossy for flagged partial/unparsed rows (e.g. `4 вл9` → `д. 4`, quality partial); consumers must respect `addr.quality` and must not use these as full match keys (key is null).
- `archetype` is derived (low confidence) and series suggestions are proposals only; the 13-family catalogue is evidence-based but not a survey.
- 60 duplicate geometry-hash groups are distinct OSM records with identical footprints (all retained, unique ids); 692 multi-family design:ref records remain unresolved; basement/parts/only-address-less building rows lack series/colour facts and stay null.
- No external registry attributes were integrated: ГИС ЖКХ/Дом.МинЖКХ NO-GO (bulk access), Overture NO-GO (no incremental fields), Moscow Open Data staged separately (CC BY 4.0; 69,017 rows; not in profiles).
- The 302,803,819 B sidecar is intentionally verbose for per-field provenance; the versioned loader is lazy per tile. A compact runtime projection can follow in Phase 1 without changing this audited export.

## Evidence index

- `data/enrichment/d20_gate.json` — full independent gate output (this verdict).
- `data/enrichment/d20_profile_audit.json` — 147-profile audit with raw tags, ids, verdicts, uncertainty.
- `data/enrichment/d20_baseline_audit.json` — frozen baseline measurements and drift.
- `docs/data/DATA_GATE_REVIEW_PLAN.md` — rubric, sampling design, commands.
- `docs/data/DATA_ENRICHMENT.md`, `data/enrichment/enrichment_summary.json`, `data/enrichment/source_register.json`.
- `docs/data/DATA_GATE_REVIEW_PLAN.md` describes thresholds (centre/residential/periphery ≥25; all quadrants ≥15; ≥12 cells; ≥10 tricky addresses; ≥6 series tokens), all met by the audit.
