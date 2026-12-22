# BIKE MOSCOW 2.0 — TASK QUEUE (v2)

**Snapshot:** 2026-12-22T14:11:06Z (17:11 MSK) · **Owner:** ops-v2 (task-21 / P0-01) · **Machine-readable ledger:** [TASKS_V2.json](TASKS_V2.json) · **Roster:** [agents/registry_v2.json](agents/registry_v2.json) · **Authority:** [MASTER_GOAL_V2.md](MASTER_GOAL_V2.md)

> ## PHASE 0A GATE — PASSED (2026-12-22 18:14 MSK, D20 31/31 checks)
>
> D20 independent gate PASS: 31/31 checks, 0 blocking failures, recorded in docs/data/DATA_GATE.md and data/enrichment/d20_gate.json. The snapshot wording below is historical.
>
> **Allowed now:** baseline capture, data work, pipeline engineering and verification.
> **Frozen:** new graphics, art, models, materials, lighting, visual redesign and downstream feature work.
> **Exit:** D20 independent PASS for the current inputs and exported data, recorded in `docs/data/DATA_GATE.md`.
>
> All 48 Phase 1–8 backlog tasks are unblocked by the recorded PASS.

## 1. Orchestration snapshot

| Fact | Value |
|---|---|
| v2 accountability roster | **100 roles**, teams A–I, IDs 001–100 — [agents/registry_v2.json](agents/registry_v2.json); v2 section in [AGENTS.md](AGENTS.md#v2-organization) |
| Harness subagent limit | **100** — live `list_agents` at 14:11:06Z: `Subagent capacity: running=30, limit=100` |
| Capacity in use at snapshot | 30 running, 70 slots free (list_agents). Board: 29 in_progress, 8 completed. |
| Live team board | **37 tasks**: 29 in_progress, 8 completed (`task-4`, `task-7`, `task-8`, `task-11`, `task-15`, `task-23`, `task-24`, `task-27`); 0 pending. |
| v2 ledger | **85 tasks**: 30 Phase 0A (D01–D20 + task-28…task-37), 7 Phase 0 baseline (P0-01…P0-07), 48 Phase 1–8 backlog. |
| Gate | **ACTIVE — NOT PASSED**; no `docs/data/DATA_GATE.md`. |
| v1 baseline | Preserved. `TASKS.json`, `TASKS.md`, `agents/registry.json` unmodified. v1 accepted at `6d8a1c4`; MASTER_GOAL_V2 adopted at `08cf4c2`. |

Capacity note: 100 is the observed harness cap and the accountability-roster size — not a claim that 100 model sessions run at once. The v1 header's "max 8 concurrent subagents" is superseded. Roster does not equal runtime: `list_agents` reported 30 running at snapshot while the board showed 29 in_progress and 8 completed. The lead may add data-only tasks while the gate is closed; refresh the board before dispatch.

## 2. How to read this queue

- **`in_progress`** — claimed on the live team task board (`owner` = actual subagent). `verification_evidence` stays `null` in the ledger until the worker reports actual evidence; ops-v2 did not audit it.
- **`completed`** — board status completed. At snapshot 8 tasks were completed (D04, D07, D08, D11, D15, P0-03, P0-04, P0-07); acceptance/integration are separate and ops-v2 did not independently re-review them (`integration_status: pending_review`). P0-07 output files were observed.
- **`backlog_blocked_by_phase_0a_gate`** — planned, not on the board, `owner: null`. `owner_role_ids` are primary accountable v2 roles from the registry, **not** a claim of an active worker. Dispatch after D20 PASS by claiming the task on the team task board.
- **Dependencies** are task ids. Validated: all resolve, no cycles, all 48 backlog tasks transitively depend on D20, and every shared `owned_files` path has a dependency order (15 paths).
- **Write scope** is the task's `owned_files`: never write outside it. Board ids stay authoritative; a task is only live if it appears in `team_task_list`.

## 3. Phase 0A — active assignments (30 tasks)

### 3.1 Initial D01–D20 duties — team board `task-1` … `task-20`

D01–D19 are producer duties; D20 is the independent gate (does not trust producers). Mapping is from live `team_task_list` at 14:11:06Z, reconciled one-to-one in `TASKS_V2.json → tasks[].board_task_id` and `actual_agent`.

| Duty | Actual subagent | Board task | Assignment | State |
|---|---|---|---|---|
| D01 | `d01-osm-audit` | `task-1` | OSM building-tag audit | in_progress |
| D02 | `d02-series-obs` | `task-2` | Raw design:ref/series observations | in_progress |
| D03 | `d03-extract-probe` | `task-3` | Building extraction + stable-ID join probe | in_progress |
| D04 | `d04-housing` | `task-4` | Housing registries evaluation | completed |
| D05 | `d05-address-norm` | `task-5` | Address normalization + tests | in_progress |
| D06 | `d06-address-match` | `task-6` | Address matching feasibility | in_progress |
| D07 | `d07-mos-open-audit` | `task-7` | Moscow Open Data datasets audit | completed |
| D08 | `d08-mos-open-fetch` | `task-8` | Moscow Open Data public sample download | completed |
| D09 | `d09-mos-open-integrate` | `task-9` | Moscow Open Data → tile point layer probe | in_progress |
| D10 | `d10-series-catalogue` | `task-10` | Residential series catalogue | in_progress |
| D11 | `d11-series-aliases` | `task-11` | Series alias normalizer + tests | completed |
| D12 | `d12-series-audit` | `task-12` | Series application audit | in_progress |
| D13 | `d13-wikimedia` | `task-13` | Wikidata/Wikimedia architectural references | in_progress |
| D14 | `d14-imagery-refs` | `task-14` | Street/historical imagery sources evaluation | in_progress |
| D15 | `d15-arch-features` | `task-15` | Architectural feature synthesis | completed |
| D16 | `d16-elevation` | `task-16` | Elevation/satellite coverage assessment | in_progress |
| D17 | `d17-vegetation` | `task-17` | Vegetation/tree data coverage assessment | in_progress |
| D18 | `d18-schema-overture` | `task-18` | V2 enrichment schema + Overture comparison | in_progress |
| D19 | `d19-licences` | `task-19` | Source terms, attribution, redistribution register | in_progress |
| D20 | `d20-independent-gate` | `task-20` | Independent Phase 0A data gate (prepare) | in_progress |

<details>
<summary>D01–D20 — owned files, deliverables and acceptance criteria</summary>

#### D01 — OSM building-tag audit

- Actual subagent: `d01-osm-audit` · Board: `task-1` · Board revision: 2 · Status: `in_progress` · Priority: P0
- Owned files: `tools/geo/enrich/audit_osm_tags.py`, `data/enrichment/osm_tag_counts.json`, `docs/data/OSM_TAG_AUDIT_V2.md`
- Deliverable: Recomputed OSM building/address/architecture tag audit on the current PBF, with scripts, counts JSON and report.
- Acceptance:
  - Recompute raw way and relation counts, unique features and per-tag counts for the current data/raw/Moscow.osm.pbf; compare against MASTER_GOAL_V2 §6A prior hints (hints are not facts).
  - Cover target fields listed in the task: addr:housenumber, roof:shape, start_date, building:colour, roof:colour, building:material, design:ref, building:architecture, height, min_height, building:levels, building:part, building:use, roof:levels, roof:height, roof:material, facade tags and entrances.
  - Deliver tools/geo/enrich/audit_osm_tags.py, data/enrichment/osm_tag_counts.json and docs/data/OSM_TAG_AUDIT_V2.md only; counts must be reproducible from a recorded command.

#### D02 — Raw design:ref/series observations

- Actual subagent: `d02-series-obs` · Board: `task-2` · Board revision: 2 · Status: `in_progress` · Priority: P0
- Owned files: `tools/geo/enrich/series_observations.py`, `data/enrichment/series_observations.json`, `docs/data/SERIES_OBSERVATIONS.md`
- Deliverable: Raw design:ref / building:architecture / levels / start_date observations with normalized top-60 series and ambiguous tokens.
- Acceptance:
  - Scan the current PBF for design:ref, building:architecture, building:levels and start_date cross-tabs; report raw vs normalized values and top 60 series plus ambiguous raw tokens.
  - Normalize conservatively (case, Cyrillic/Latin lookalikes, punctuation) and do not collapse subseries such as P-44T ≠ P-44.
  - Deliver tools/geo/enrich/series_observations.py, data/enrichment/series_observations.json and docs/data/SERIES_OBSERVATIONS.md; every normalized token is traceable to raw inputs.

#### D03 — Building extraction + stable-ID join probe

- Actual subagent: `d03-extract-probe` · Board: `task-3` · Board revision: 2 · Status: `in_progress` · Priority: P0
- Owned files: `tools/geo/enrich/extract_buildings_probe.py`, `data/enrichment/extract_probe.json`, `docs/data/BUILDING_EXTRACTION_PROBE.md`
- Deliverable: Independent building extraction probe with stable OSM id + geometry fingerprint and measured join to current tiles.
- Acceptance:
  - Prototype an independent osmium scan that extracts building records with OSM type/id, geometry fingerprint (centroid, area, rounded bbox/ring hash), relevant tags and address fields.
  - Join a sample to current public/world/tiles/*.json by geometry/centroid; report match rate, lost/duplicate cases and what stable id should be added to the tile schema.
  - Deliver tools/geo/enrich/extract_buildings_probe.py, data/enrichment/extract_probe.json and docs/data/BUILDING_EXTRACTION_PROBE.md; do not modify build_world.py or tiles.

#### D04 — Housing registries evaluation

- Actual subagent: `d04-housing` · Board: `task-4` · Board revision: 3 · Status: `completed` · Priority: P0
- Owned files: `docs/data/HOUSING_REGISTRIES_V2.md`, `data/enrichment/housing_sources.json`
- Deliverable: Housing registry feasibility assessment for dom.gosuslugi.ru and dom.mingkh.ru with access/licence/coverage evidence.
- Acceptance:
  - Evaluate dom.gosuslugi.ru and dom.mingkh.ru for permitted public Moscow building records (construction year, series, floors, wall material): exact URLs, access method, licence/terms, sample availability, field coverage, download feasibility.
  - Never bypass authentication or scrape restricted services; record no private/personal data.
  - Deliver docs/data/HOUSING_REGISTRIES_V2.md and data/enrichment/housing_sources.json only.

#### D05 — Address normalization + tests

- Actual subagent: `d05-address-norm` · Board: `task-5` · Board revision: 2 · Status: `in_progress` · Priority: P0
- Owned files: `tools/geo/enrich/address_norm.py`, `tools/geo/enrich/test_address_norm.py`, `docs/data/ADDRESS_NORMALIZATION.md`
- Deliverable: Conservative Moscow address normalizer with unit tests and real-address examples.
- Acceptance:
  - Implement conservative normalization of OSM addr:housenumber/street/place plus suffixes (корпус, строение, литера, владение) to an auditable normalized form without conflating distinct suffixes.
  - Unit tests cover real PBF addresses and edge cases; report pass/fail counts.
  - Deliver tools/geo/enrich/address_norm.py, tools/geo/enrich/test_address_norm.py and docs/data/ADDRESS_NORMALIZATION.md.

#### D06 — Address matching feasibility

- Actual subagent: `d06-address-match` · Board: `task-6` · Board revision: 2 · Status: `in_progress` · Priority: P0
- Owned files: `docs/data/ADDRESS_MATCHING.md`, `data/enrichment/address_matching_sample.json`, `tools/geo/enrich/address_match_probe.py`
- Deliverable: Address-matching design and sampled quantification of exact normalized matches, duplicates, conflicts and ambiguity.
- Acceptance:
  - Build matching design and sample on the current PBF: exact normalized addresses to OSM buildings, duplicates, conflicts, missing street, ambiguous matches; quantify coverage and propose confidence rules.
  - No proximity-only joins; read D04/D05 artifacts if they exist.
  - Deliver docs/data/ADDRESS_MATCHING.md, data/enrichment/address_matching_sample.json and optional tools/geo/enrich/address_match_probe.py.
- Reads / inputs: `D04`, `D05` (advisory, not blocking)

#### D07 — Moscow Open Data datasets audit

- Actual subagent: `d07-mos-open-audit` · Board: `task-7` · Board revision: 3 · Status: `completed` · Priority: P0
- Owned files: `docs/data/MOSCOW_OPEN_DATA_V2.md`, `data/enrichment/mos_open_audit.json`
- Deliverable: Audit of prioritized data.mos.ru datasets with current identity, access, licence and coordinate evidence.
- Acceptance:
  - Evaluate prioritized data.mos.ru datasets (60562 addresses, 62059 traffic lights, 752 stops, 897 cycle paths, 916/64061 bike parking, 62662 lanes, 62603 one-way streets, 745 tunnels, 1344 exits): current identity, URL/API, coordinate schema, update date, licence/terms, access status, duplicates, coordinate order.
  - Try the public API and record actual HTTP evidence; do not claim access that was not achieved.
  - Deliver docs/data/MOSCOW_OPEN_DATA_V2.md and data/enrichment/mos_open_audit.json.

#### D08 — Moscow Open Data public sample download

- Actual subagent: `d08-mos-open-fetch` · Board: `task-8` · Board revision: 3 · Status: `completed` · Priority: P0
- Owned files: `data/raw/mos_open`, `data/enrichment/mos_open_fetch.json`, `tools/geo/enrich/fetch_mos_open.py`
- Deliverable: Preserved permitted public sample downloads with manifest, row counts and CRS evidence.
- Acceptance:
  - Fetch and preserve permitted public samples from data.mos.ru for the highest-value datasets (traffic lights, stops, cycle paths, bike parking, addresses where accessible).
  - Record source URLs, licences, dates, byte sizes, row counts and coordinate CRS; save under data/raw/mos_open/ with a README/JSON manifest and tools/geo/enrich/fetch_mos_open.py.
  - Never bypass authentication; if a source is unavailable, record the attempt and do not fabricate data.

#### D09 — Moscow Open Data → tile point layer probe

- Actual subagent: `d09-mos-open-integrate` · Board: `task-9` · Board revision: 2 · Status: `in_progress` · Priority: P0
- Owned files: `data/enrichment/mos_open_layer_preview.json`, `docs/data/MOSCOW_OPEN_DATA_LAYER.md`, `tools/geo/enrich/mos_open_layer.py`
- Deliverable: Probe conversion of permitted Moscow Open Data layers to world-metre point/line previews with validation evidence.
- Acceptance:
  - Independently investigate and, where permitted and available, convert public Moscow Open Data traffic lights / bus stops / cycle paths into geo-referenced records aligned to existing world tiles (world metres).
  - Validate coordinates, duplicates, road side and report match/false-positive rates.
  - Deliver data/enrichment/mos_open_layer_preview.json, docs/data/MOSCOW_OPEN_DATA_LAYER.md and tools/geo/enrich/mos_open_layer.py; if unavailable, record attempts and fabricate nothing.

#### D10 — Residential series catalogue

- Actual subagent: `d10-series-catalogue` · Board: `task-10` · Board revision: 2 · Status: `in_progress` · Priority: P0
- Owned files: `data/enrichment/series_catalogue.json`, `docs/data/SERIES_CATALOGUE.md`
- Deliverable: Evidence-based catalogue of frequent Moscow residential series with traits, sources and evidence-vs-inference labels.
- Acceptance:
  - Build an evidence-based catalogue of frequent Moscow series (II-18, 1-511, I-209A/И-209А, P-3, II-68, P-44, II-14, 1-515, II-49, SM-6, plus P-44T, K-7, KOPE etc.).
  - For each: canonical name, aliases, storeys, years, materials, window/balcony/entrance/roof traits and sources; mark evidence vs inference.
  - Deliver data/enrichment/series_catalogue.json and docs/data/SERIES_CATALOGUE.md; read D02 outputs if present.

#### D11 — Series alias normalizer + tests

- Actual subagent: `d11-series-aliases` · Board: `task-11` · Board revision: 3 · Status: `completed` · Priority: P0
- Owned files: `tools/geo/enrich/series.py`, `tools/geo/enrich/test_series.py`, `docs/data/SERIES_ALIASES.md`, `data/enrichment/series_alias_map.json`
- Deliverable: Conservative series/design:ref alias parser with tests, family mapping, unresolved output and alias map.
- Acceptance:
  - Implement a conservative series/design:ref parser: preserve subtypes (P-44T ≠ P-44), section/storey suffixes and Cyrillic/Latin normalization; map to family and emit unresolved records.
  - Tests cover aliases, variants and ambiguity.
  - Deliver tools/geo/enrich/series.py, tools/geo/enrich/test_series.py, docs/data/SERIES_ALIASES.md and data/enrichment/series_alias_map.json.
- Reads / inputs: `D02`, `D10` (advisory, not blocking)

#### D12 — Series application audit

- Actual subagent: `d12-series-audit` · Board: `task-12` · Board revision: 2 · Status: `in_progress` · Priority: P0
- Owned files: `docs/data/SERIES_AUDIT.md`, `data/enrichment/series_audit.json`
- Deliverable: Series clue coverage and conflict audit by district with defensible mapping-coverage estimate.
- Acceptance:
  - Audit how often series clues (design:ref, architecture, start_date, levels) exist per district; estimate defensible coverage of series mapping and list ambiguous records.
  - Identify systematic conflicts and list them with counts.
  - Deliver docs/data/SERIES_AUDIT.md and data/enrichment/series_audit.json; read D02/D10/D11 if available.
- Reads / inputs: `D02`, `D10`, `D11` (advisory, not blocking)

#### D13 — Wikidata/Wikimedia architectural references

- Actual subagent: `d13-wikimedia` · Board: `task-13` · Board revision: 2 · Status: `in_progress` · Priority: P0
- Owned files: `data/reference/wikimedia_refs.json`, `docs/data/WIKIMEDIA_REFERENCES.md`
- Deliverable: Permitted Wikidata/Commons reference records for key series and landmarks, referenced not copied.
- Acceptance:
  - Collect permitted Wikidata ids/statements and Wikimedia Commons category links for key Moscow residential series and landmarks; record source URL, creator/licence where available and whether image content was only referenced (never copied).
  - Deliver data/reference/wikimedia_refs.json and docs/data/WIKIMEDIA_REFERENCES.md; read MASTER_GOAL_V2 §6B.4.

#### D14 — Street/historical imagery sources evaluation

- Actual subagent: `d14-imagery-refs` · Board: `task-14` · Board revision: 2 · Status: `in_progress` · Priority: P0
- Owned files: `docs/data/STREET_IMAGERY_SOURCES.md`, `data/reference/imagery_refs.json`
- Deliverable: Evaluation of Mapillary, Kartaview and PastVu for permitted architectural references, with source metadata and no copied imagery.
- Acceptance:
  - Evaluate Mapillary, Kartaview and PastVu for permitted Moscow architectural references: public access, API/licence, coverage; no scraping or harvesting of prohibited services.
  - Collect record-level metadata/link examples without copying images; mark what was not inspected.
  - Deliver docs/data/STREET_IMAGERY_SOURCES.md and data/reference/imagery_refs.json.

#### D15 — Architectural feature synthesis

- Actual subagent: `d15-arch-features` · Board: `task-15` · Board revision: 3 · Status: `completed` · Priority: P0
- Owned files: `docs/data/ARCHITECTURE_FEATURES_V2.md`, `data/enrichment/architecture_features.json`
- Deliverable: Reviewable feature synthesis by building family (windows, balconies, entrances, seams, roof, materials, colour) with evidence labels.
- Acceptance:
  - Synthesize reviewable features of major Moscow residential, commercial and historic building families (windows, balconies, entrances, panel seams, roof, materials, colour), separating period-typical traits from address-specific facts.
  - Cite D13/D14 references if present; mark uninspected items.
  - Deliver docs/data/ARCHITECTURE_FEATURES_V2.md and data/enrichment/architecture_features.json.
- Reads / inputs: `D13`, `D14` (advisory, not blocking)

#### D16 — Elevation/satellite coverage assessment

- Actual subagent: `d16-elevation` · Board: `task-16` · Board revision: 2 · Status: `in_progress` · Priority: P0
- Owned files: `docs/data/ELEVATION_IMAGERY_V2.md`, `data/enrichment/landscape_sources.json`
- Deliverable: Assessment of Copernicus DEM, NASA Earthdata, USGS and satellite imagery against existing SRTM for Moscow.
- Acceptance:
  - Assess Copernicus DEM, NASA Earthdata, USGS and satellite imagery for Moscow against current SRTM: resolution, access, licence, coverage and usefulness for terrain, vegetation, district palettes and distant terrain.
  - Do not ingest unless licence and access are verified; record actual HTTP/API evidence and gaps.
  - Deliver docs/data/ELEVATION_IMAGERY_V2.md and data/enrichment/landscape_sources.json.

#### D17 — Vegetation/tree data coverage assessment

- Actual subagent: `d17-vegetation` · Board: `task-17` · Board revision: 2 · Status: `in_progress` · Priority: P0
- Owned files: `docs/data/VEGETATION_SOURCES.md`, `data/enrichment/vegetation_sources.json`
- Deliverable: Vegetation/tree data coverage assessment for existing OSM green data and permitted open inventories.
- Acceptance:
  - Assess existing OSM green/tree data and permitted open tree inventories/vegetation sources for Moscow: coverage, fields, licence, incremental value.
  - Report actual gaps (e.g. 250/tile cap) with counts and evidence.
  - Deliver docs/data/VEGETATION_SOURCES.md and data/enrichment/vegetation_sources.json.

#### D18 — V2 enrichment schema + Overture comparison

- Actual subagent: `d18-schema-overture` · Board: `task-18` · Board revision: 2 · Status: `in_progress` · Priority: P0
- Owned files: `docs/data/ENRICHMENT_SCHEMA_V2.md`, `data/enrichment/schema_v2.json`, `docs/data/OVERTURE_V2_COMPARISON.md`
- Deliverable: Versioned per-building profile schema, per-tile export layout and measured Overture comparison.
- Acceptance:
  - Design the versioned per-building profile schema and per-tile export layout: stable id, source tags, normalized address, year, series, family, floors, height, material/colour/roof, balconies/entrances proposals and provenance for each field.
  - Compare current OSM vs Overture buildings mathematically / field availability on at least a small area; no false claims.
  - Deliver docs/data/ENRICHMENT_SCHEMA_V2.md, data/enrichment/schema_v2.json and docs/data/OVERTURE_V2_COMPARISON.md.
- Reads / inputs: `D01`, `D02`, `D15` (advisory, not blocking)

#### D19 — Source terms, attribution, redistribution register

- Actual subagent: `d19-licences` · Board: `task-19` · Board revision: 2 · Status: `in_progress` · Priority: P0
- Owned files: `docs/data/SOURCE_REGISTER_V2.md`, `data/enrichment/source_register.json`
- Deliverable: Source terms and attribution register covering all candidate sources, with permitted-use verdicts and redistribution guidance.
- Acceptance:
  - Audit licence/attribution for OSM, SRTM, Overture, Moscow Open Data, Wikidata, Wikimedia, Mapillary, Kartaview, PastVu and Copernicus.
  - Record URL, version/date, licence verdict, permitted use, attribution and redistribution; recommend required DATA_SOURCES.md / ASSET_LICENSES.md changes (do not fabricate terms).
  - Deliver docs/data/SOURCE_REGISTER_V2.md and data/enrichment/source_register.json.

#### D20 — Independent Phase 0A data gate (prepare)

- Actual subagent: `d20-independent-gate` · Board: `task-20` · Board revision: 2 · Status: `in_progress` · Priority: P0
- Owned files: `tools/qa/data_gate_check.py`, `docs/data/DATA_GATE_REVIEW_PLAN.md`, `data/enrichment/d20_baseline_audit.json`
- Deliverable: Executable independent gate: baseline audit, rubric, rebuild/hash/coverage checks, ≥100 distributed profile audit, loader compatibility and PASS/PARTIAL verdict.
- Acceptance:
  - Do not trust producers. Build an executable independent audit plan/validator for the v2 enrichment gate: reproducible rebuild/hash check, baseline-vs-new counts, ≥100 distributed building profile audit with tricky addresses/series variants, loader compatibility, source/licence register check.
  - Start with baseline measurements and a gate rubric; when outputs exist, issue PASS or PARTIAL in docs/data/DATA_GATE.md with input version, output hashes, commands, reviewer, evidence and unresolved issues; a research report alone cannot pass.
  - Deliver tools/qa/data_gate_check.py (or .mjs), docs/data/DATA_GATE_REVIEW_PLAN.md and data/enrichment/d20_baseline_audit.json; independent, read-only on producer outputs.
- Reads / inputs: `D01`, `D02`, `D03`, `D04`, `D05`, `D06`, `D07`, `D08`, `D09`, `D10`, `D11`, `D12`, `D13`, `D14`, `D15`, `D16`, `D17`, `D18`, `D19` (advisory, not blocking)

</details>

### 3.2 Additional Phase 0A data mining — team board `task-28` … `task-37`

Added by the lead after the initial 27-task snapshot (observed at 14:03:37Z): 5 landmark candidate lists and 5 OSM infrastructure audits. They are Phase 0A data work, allowed while the gate is closed; ledger `task_id` = live board id.

| Ledger / board id | Actual subagent | Assignment | State |
|---|---|---|---|
| `task-28` | `lm01-center` | Landmark candidates — historic centre | in_progress |
| `task-29` | `lm02-soviet` | Landmark candidates — Soviet & Stalinist | in_progress |
| `task-30` | `lm03-transport` | Landmark candidates — railway stations & transport architecture | in_progress |
| `task-31` | `lm04-religious` | Landmark candidates — churches, monasteries, religious architecture | in_progress |
| `task-32` | `lm05-bridges-modern` | Landmark candidates — bridges, embankments, modern signature buildings | in_progress |
| `task-33` | `osm-signals` | OSM traffic signals & crossings data mining | in_progress |
| `task-34` | `osm-transit` | OSM public transport & metro entrances mining | in_progress |
| `task-35` | `osm-commercial` | OSM shops, entrances & street-level commerce mining | in_progress |
| `task-36` | `osm-trees` | OSM tree species and vegetation tags audit | in_progress |
| `task-37` | `osm-cycle` | OSM bicycle infrastructure and parking audit | in_progress |

<details>
<summary>task-28…task-37 — owned files, deliverables and acceptance criteria</summary>

#### task-28 — Landmark candidates — historic centre

- Actual subagent: `lm01-center` · Board: `task-28` · Board revision: 2 · Status: `in_progress` · Priority: P0
- Owned files: `data/enrichment/landmarks_center.json`, `docs/data/LANDMARK_REFERENCES_CENTER.md`
- Deliverable: data/enrichment/landmarks_center.json, docs/data/LANDMARK_REFERENCES_CENTER.md
- Acceptance:
  - Public-source candidate list of 12–15 individually recognisable historic-centre landmarks (Kremlin towers, Red Square, GUM, Historical Museum, Bolshoi, Christ Saviour, Zaryadye, Kitay-Gorod etc.) with ru/en name, type/family, lat, lon, approximate height, architect/date, recognisability rationale, Wikidata/OSM id or URL and whether present in current src/data/landmarks.ts.
  - Sources cited; deliver data/enrichment/landmarks_center.json + docs/data/LANDMARK_REFERENCES_CENTER.md only.

#### task-29 — Landmark candidates — Soviet & Stalinist

- Actual subagent: `lm02-soviet` · Board: `task-29` · Board revision: 2 · Status: `in_progress` · Priority: P0
- Owned files: `data/enrichment/landmarks_soviet.json`, `docs/data/LANDMARK_REFERENCES_SOVIET.md`
- Deliverable: data/enrichment/landmarks_soviet.json, docs/data/LANDMARK_REFERENCES_SOVIET.md
- Acceptance:
  - Public-source candidate list of 12–15 recognisable Soviet/Stalinist/VDNKh/Ostankino/Seven Sisters/MSU/Luzhniki landmarks with ru/en name, type, lat, lon, approx height, date, significance, Wikidata/OSM id and present/missing.
  - Sources cited; deliver data/enrichment/landmarks_soviet.json + docs/data/LANDMARK_REFERENCES_SOVIET.md only.

#### task-30 — Landmark candidates — railway stations & transport architecture

- Actual subagent: `lm03-transport` · Board: `task-30` · Board revision: 2 · Status: `in_progress` · Priority: P0
- Owned files: `data/enrichment/landmarks_transport.json`, `docs/data/LANDMARK_REFERENCES_TRANSPORT.md`
- Deliverable: data/enrichment/landmarks_transport.json, docs/data/LANDMARK_REFERENCES_TRANSPORT.md
- Acceptance:
  - Public-source candidate list of 12–15 recognisable railway stations, river stations, metro entrances and transport buildings in Moscow with ru/en name, type, lat, lon, approx height, date, significance, Wikidata/OSM id and present/missing.
  - Sources cited; deliver data/enrichment/landmarks_transport.json + docs/data/LANDMARK_REFERENCES_TRANSPORT.md only.

#### task-31 — Landmark candidates — churches, monasteries, religious architecture

- Actual subagent: `lm04-religious` · Board: `task-31` · Board revision: 2 · Status: `in_progress` · Priority: P0
- Owned files: `data/enrichment/landmarks_religious.json`, `docs/data/LANDMARK_REFERENCES_RELIGIOUS.md`
- Deliverable: data/enrichment/landmarks_religious.json, docs/data/LANDMARK_REFERENCES_RELIGIOUS.md
- Acceptance:
  - Public-source candidate list of 12–15 recognisable Moscow churches/monasteries (incl. Saint Basil marked existing) with ru/en name, type, lat, lon, approx height, date, significance, Wikidata/OSM id and present/missing.
  - Sources cited; deliver data/enrichment/landmarks_religious.json + docs/data/LANDMARK_REFERENCES_RELIGIOUS.md only.

#### task-32 — Landmark candidates — bridges, embankments, modern signature buildings

- Actual subagent: `lm05-bridges-modern` · Board: `task-32` · Board revision: 2 · Status: `in_progress` · Priority: P0
- Owned files: `data/enrichment/landmarks_bridges_modern.json`, `docs/data/LANDMARK_REFERENCES_BRIDGES_MODERN.md`
- Deliverable: data/enrichment/landmarks_bridges_modern.json, docs/data/LANDMARK_REFERENCES_BRIDGES_MODERN.md
- Acceptance:
  - Public-source candidate list of 12–15 recognisable Moscow bridges, embankments, Moscow City towers and modern signature buildings/monuments with ru/en name, type, lat, lon, approx height, date, significance, Wikidata/OSM id and present/missing.
  - Sources cited; deliver data/enrichment/landmarks_bridges_modern.json + docs/data/LANDMARK_REFERENCES_BRIDGES_MODERN.md only.

#### task-33 — OSM traffic signals & crossings data mining

- Actual subagent: `osm-signals` · Board: `task-33` · Board revision: 2 · Status: `in_progress` · Priority: P0
- Owned files: `data/enrichment/osm_signals_crossings.json`, `docs/data/OSM_SIGNALS_CROSSINGS.md`, `tools/geo/enrich/audit_signals.py`
- Deliverable: data/enrichment/osm_signals_crossings.
- Acceptance:
  - Scan the current PBF for traffic signals (highway=traffic_signals, crossing, pedestrian crossings, traffic_sign, stop lines) and produce counts, attribute availability, spatial/tile distribution, top streets and a usable GeoJSON sample (world coords optional).
  - Deliver data/enrichment/osm_signals_crossings.json + docs/data/OSM_SIGNALS_CROSSINGS.md + tools/geo/enrich/audit_signals.py; no rendering changes.

#### task-34 — OSM public transport & metro entrances mining

- Actual subagent: `osm-transit` · Board: `task-34` · Board revision: 2 · Status: `in_progress` · Priority: P0
- Owned files: `data/enrichment/osm_transit.json`, `docs/data/OSM_PUBLIC_TRANSPORT.md`, `tools/geo/enrich/audit_transit.py`
- Deliverable: data/enrichment/osm_transit.
- Acceptance:
  - Scan the PBF for bus/tram/trolleybus stops, platforms, metro stations/entrances (railway=subway_entrance, subway=yes etc.) and route relations; report counts, names, coverage per tile, duplicates, data quality and a candidate integration spec.
  - Deliver data/enrichment/osm_transit.json + docs/data/OSM_PUBLIC_TRANSPORT.md + tools/geo/enrich/audit_transit.py; no rendering changes.

#### task-35 — OSM shops, entrances & street-level commerce mining

- Actual subagent: `osm-commercial` · Board: `task-35` · Board revision: 2 · Status: `in_progress` · Priority: P0
- Owned files: `data/enrichment/osm_commercial.json`, `docs/data/OSM_COMMERCIAL_FRONTAGE.md`, `tools/geo/enrich/audit_commercial.py`
- Deliverable: data/enrichment/osm_commercial.
- Acceptance:
  - Scan the current PBF for shop/amenity/office/cafe/restaurant nodes and ways, building entrances (entrance=*, building=entrance), address points; estimate volumes/distribution per district/tile and availability of names/floors.
  - Deliver data/enrichment/osm_commercial.json + docs/data/OSM_COMMERCIAL_FRONTAGE.md + tools/geo/enrich/audit_commercial.py.

#### task-36 — OSM tree species and vegetation tags audit

- Actual subagent: `osm-trees` · Board: `task-36` · Board revision: 2 · Status: `in_progress` · Priority: P0
- Owned files: `data/enrichment/osm_tree_species.json`, `docs/data/OSM_TREE_SPECIES.md`, `tools/geo/enrich/audit_trees.py`
- Deliverable: data/enrichment/osm_tree_species.
- Acceptance:
  - Scan the PBF for natural=tree (species/genus/leaf_type), tree rows, green polygons/highway verge and forest tags; count actual species distribution, named-tree coverage, per-district deficits and propose a species palette for the 10 required taxa.
  - Deliver data/enrichment/osm_tree_species.json + docs/data/OSM_TREE_SPECIES.md + tools/geo/enrich/audit_trees.py.

#### task-37 — OSM bicycle infrastructure and parking audit

- Actual subagent: `osm-cycle` · Board: `task-37` · Board revision: 2 · Status: `in_progress` · Priority: P0
- Owned files: `data/enrichment/osm_cycle_infra.json`, `docs/data/OSM_CYCLE_INFRA.md`, `tools/geo/enrich/audit_cycle.py`
- Deliverable: data/enrichment/osm_cycle_infra.
- Acceptance:
  - Scan the PBF for cycleways/lanes, paths, bicycle parking, bike rental stations; report lengths by class/district and gaps.
  - Deliver data/enrichment/osm_cycle_infra.json + docs/data/OSM_CYCLE_INFRA.md + tools/geo/enrich/audit_cycle.py; no rendering changes.

</details>

## 4. Phase 0 baseline and organization tasks — 7

| ID | Board task | Owner (actual subagent) | Task | State |
|---|---|---|---|---|
| P0-01 | `task-21` | `ops-v2` | V2 operations, roster and task queue | in_progress |
| P0-02 | `task-22` | `baseline-visual` | V2 baseline visual suite (25 locations) | in_progress |
| P0-03 | `task-23` | `baseline-audit` | V2 baseline numbers verification | **completed** |
| P0-04 | `task-24` | `mkad-boundary` | Actual MKAD boundary polygon + coverage audit | **completed** |
| P0-05 | `task-25` | `district-boundaries` | Moscow district boundaries + per-district data layers | in_progress |
| P0-06 | `task-26` | `seam-audit-v2` | Road seam mismatch audit + fix spec | in_progress |
| P0-07 | `task-27` | `data-raw-integrity` | Raw input hashes and provenance manifest | **completed** |

At 14:11:06Z the board shows 8 completed tasks: D04, D07, D08, D11, D15, P0-03, P0-04, P0-07. P0-07 outputs exist: `data/enrichment/input_integrity.json` (37,241 B, 16:59 MSK) and `docs/data/INPUT_INTEGRITY.md` (23,894 B, 17:00 MSK). Acceptance was not independently re-reviewed by ops-v2; completed tasks are recorded `integration_status: pending_review`.

<details>
<summary>P0-01…P0-07 — owned files, deliverables and acceptance criteria</summary>

#### P0-01 — V2 operations, roster and task queue

- Actual subagent: `ops-v2` · Board: `task-21` · Board revision: 2 · Status: `in_progress` · Priority: P0
- Owned files: `agents/registry_v2.json`, `AGENTS.md`, `TASK_QUEUE.md`, `TASKS_V2.json`
- Deliverable: agents/registry_v2.json (100 v2 roles, teams A–I), AGENTS.md v2 section (v1 preserved), TASK_QUEUE.md and TASKS_V2.json with D01–D20, baseline tasks and phase 1–8 backlog; concurrency limit 100 and D→subagent map recorded.
- Acceptance:
  - agents/registry_v2.json contains exactly 100 unique role ids 001–100 in teams A–I; names match MASTER_GOAL_V2 §4; team counts are 20/15/15/10/8/8/10/7/7.
  - AGENTS.md appends a v2 roster section/link without deleting or rewriting v1 rows; TASKS.json v1 is not modified.
  - TASK_QUEUE.md and TASKS_V2.json record D01–D20 ↔ team board task-1…task-20 ↔ actual subagent names, the phase 0 baseline tasks, and the phase 1–8 backlog with dependencies, owned files and acceptance criteria.
  - Concurrency limit 100 is recorded with live list_agents evidence; validation command output is recorded. Only the four assigned files were written.

#### P0-02 — V2 baseline visual suite (25 locations)

- Actual subagent: `baseline-visual` · Board: `task-22` · Board revision: 2 · Status: `in_progress` · Priority: P0
- Owned files: `tools/qa/visual-suite-v2.mjs`, `research/visual_v2`, `docs/V2_BASELINE_VISUAL.md`
- Deliverable: Baseline visual evaluation suite for 25 MASTER_GOAL_V2 §5 locations on real hardware-GPU Chrome, with index, tool and honest per-shot notes.
- Acceptance:
  - 25 locations from MASTER_GOAL_V2 §5 captured at ground-level bicycle perspective plus elevated view where practical (street-level where practical); screenshots are real captures from the running app with hardware GPU (no SwiftShader), current build, consistent camera/quality settings.
  - Saved under research/visual_v2/baseline/ with research/visual_v2/baseline_index.json and tools/qa/visual-suite-v2.mjs; docs/V2_BASELINE_VISUAL.md records honest per-shot notes and missing locations.
  - No source or graphics changes.

#### P0-03 — V2 baseline numbers verification

- Actual subagent: `baseline-audit` · Board: `task-23` · Board revision: 3 · Status: `completed` · Priority: P0
- Owned files: `docs/V2_BASELINE.md`, `data/benchmarks/v2-baseline-gpu.json`
- Deliverable: Independently verified baseline numbers and discrepancies against MASTER_GOAL_V2 §1/§2 with evidence and commands.
- Acceptance:
  - Independently verify §1 baseline numbers against the current repo (1404 tiles, 1472 km², ~199k buildings, 249944 routing nodes / 261673 edges, 5000 searchable locations, 17 landmarks, 13 starts, 32 tests, current build hash, live URL 200, benchmarks).
  - Save existing GPU benchmark as data/benchmarks/v2-baseline-gpu.json; write docs/V2_BASELINE.md with exact verified numbers, commands, discrepancies and source files.
  - No source changes.

#### P0-04 — Actual MKAD boundary polygon + coverage audit

- Actual subagent: `mkad-boundary` · Board: `task-24` · Board revision: 3 · Status: `completed` · Priority: P0
- Owned files: `data/enrichment/mkad_boundary.geojson`, `data/enrichment/mkad_coverage.json`, `docs/data/MKAD_BOUNDARY_AUDIT.md`, `tools/geo/enrich/mkad_boundary.py`
- Deliverable: Trustworthy MKAD boundary polygon (or documented attempts) plus covered/uncovered area audit inside the boundary.
- Acceptance:
  - Obtain or derive an actual MKAD boundary polygon (OSM relation/way network, Moscow open geodata, official public boundary) with source and licence; save data/enrichment/mkad_boundary.geojson and validate geometry.
  - Compute current tile-extent coverage inside/outside the polygon, list uncovered MKAD interior (if any) and area %; deliver data/enrichment/mkad_coverage.json and docs/data/MKAD_BOUNDARY_AUDIT.md with tools/geo/enrich/mkad_boundary.py.
  - If no trustworthy polygon is available, document attempts and blockers without faking; Phase 0A only.

#### P0-05 — Moscow district boundaries + per-district data layers

- Actual subagent: `district-boundaries` · Board: `task-25` · Board revision: 2 · Status: `in_progress` · Priority: P0
- Owned files: `data/enrichment/districts.json`, `docs/data/DISTRICT_BOUNDARIES.md`, `tools/geo/enrich/districts.py`
- Deliverable: District/okrug boundary extraction from the current PBF with a coordinate/tile → district lookup and coverage report.
- Acceptance:
  - Extract administrative district/okrug boundaries from the current PBF (admin_level 4/5/8 or available); build a lookup from world coordinates/tiles to district names; report coverage and ambiguity.
  - Deliver data/enrichment/districts.json, docs/data/DISTRICT_BOUNDARIES.md and optional tools/geo/enrich/districts.py; usable later for per-district stats and visual identity.
  - No rendering changes.

#### P0-06 — Road seam mismatch audit + fix spec

- Actual subagent: `seam-audit-v2` · Board: `task-26` · Board revision: 2 · Status: `in_progress` · Priority: P0
- Owned files: `docs/data/SEAM_AUDIT_V2.md`, `data/enrichment/seam_audit.json`
- Deliverable: Recomputed road endpoint mismatch audit with cause classification, worst cases and a deterministic fix specification.
- Acceptance:
  - Recompute the 451 / 47,766 road endpoint mismatches from the current tiles; classify causes (clipping rounding, order, gaps) and list worst cases with coordinates and tile pairs.
  - Propose a deterministic fix that preserves current visual output; deliver docs/data/SEAM_AUDIT_V2.md and data/enrichment/seam_audit.json; read-only on source.
  - Phase 0A only.

#### P0-07 — Raw input hashes and provenance manifest

- Actual subagent: `data-raw-integrity` · Board: `task-27` · Board revision: 3 · Status: `completed` · Priority: P0
- Owned files: `data/enrichment/input_integrity.json`, `docs/data/INPUT_INTEGRITY.md`
- Deliverable: Verified raw input hash/size/date manifest and provenance report, with mismatch flags and source/licence list.
- Acceptance:
  - Verify existing raw inputs (Moscow.osm.pbf, N55E037.hgt.gz) and record hashes, sizes, dates, versions against the existing manifest; flag any mismatch.
  - Produce data/enrichment/input_integrity.json and docs/data/INPUT_INTEGRITY.md; also list all source URLs/licence references currently in the repo.
  - No source changes.

</details>

## 5. Phase 1–8 backlog — 48 tasks, all blocked by D20 PASS

These tasks are **not on the live team task board** and no worker is assigned. `owner_role_ids` names the primary accountable roles from the 100-role v2 registry; dispatch means: after D20 PASS, lead claims a task on the team task board and assigns a worker from that role pool. Full dependencies, owned files and acceptance criteria below and in `TASKS_V2.json`.

### 5.1 Phase summary

| Phase | Name | Tasks | State |
|---|---|---|---|
| 0A | Moscow Knowledge Base (Phase 0A) | 30 | active |
| 0 | Baseline and Organization | 7 | active |
| 1 | Technical Foundation | 11 | backlog_blocked_by_phase_0a_gate |
| 2 | Architectural Transformation | 8 | backlog_blocked_by_phase_0a_gate |
| 3 | Street-Level Moscow | 6 | backlog_blocked_by_phase_0a_gate |
| 4 | Living City | 4 | backlog_blocked_by_phase_0a_gate |
| 5 | Visual Atmosphere | 4 | backlog_blocked_by_phase_0a_gate |
| 6 | Citywide Quality | 7 | backlog_blocked_by_phase_0a_gate |
| 7 | Winter Moscow | 3 | backlog_blocked_by_phase_0a_gate |
| 8 | Final Verification | 5 | backlog_blocked_by_phase_0a_gate |

**First wave after D20 PASS** (dependencies only on Phase 0A/Phase 0 tasks): `P1-01`, `P1-03`, `P1-04`, `P1-07`, `P1-08`, `P1-10`, `P2-01`.

All subsequent waves follow dependency order; phases may overlap when dependencies allow (MASTER_GOAL_V2 §11).

### Phase 1 — Technical Foundation (11 tasks)

**Goal:** Correct invisible colliders and spawns; repair road connectivity; rendering LOD; background processing; streaming; automated visual and robot testing.

| ID | Task | Priority | Depends on | Owner roles |
|---|---|---|---|---|
| P1-01 | Invisible collider elimination and collision reconciliation | P0 | D20, D03 | 087, 088, 020 |
| P1-02 | Spawn and teleport validation | P0 | D20, P1-01 | 091 |
| P1-03 | Road seam correction | P0 | D20, P0-06 | 089 |
| P1-04 | True distance-based LOD system | P0 | D20 | 077 |
| P1-05 | Web Worker architecture and background tile processing | P1 | D20, P1-04 | 078 |
| P1-06 | Streaming, predictive preload and seam closure | P1 | D20, P1-04, P1-05 | 079 |
| P1-07 | Automated visual regression suite v2 | P0 | D20, P0-02 | 096 |
| P1-08 | Autonomous robot cyclist expansion | P0 | D20 | 094 |
| P1-09 | Geographic connectivity and traversability audit | P1 | D20, P1-03 | 093 |
| P1-10 | V2 performance budgets and profiling harness | P1 | D20, P0-03 | 086, 097 |
| P1-11 | Instancing, geometry batching, atlases and culling | P1 | D20, P1-04 | 080, 081, 082, 083, 085 |

<details>
<summary>Phase 1 — owned files and acceptance criteria for 11 tasks</summary>

#### P1-01 — Invisible collider elimination and collision reconciliation

- Priority: P0 · Depends on: D20, D03 · Inputs: D01
- Owner roles: 087 (Invisible collider elimination); 088 (Building collision geometry reconciliation); 020 (Building footprint and geometry validation)
- Owned files: `tools/qa/collider-audit-v2.mjs`, `data/qa/collider_audit_v2.json`, `src/gameplay/collision.ts`, `tests/collision-v2.test.ts`, `docs/V2_COLLIDER_AUDIT.md`
- Deliverable: Reproduce the 164 baseline invisible-collider suspects, reconcile building collision geometry with rendered footprints, and ship regression tests.
- Acceptance:
  - Each of the 164 baseline suspects is re-run and dispositioned (fixed / confirmed real / not reproducible) with coordinates and evidence.
  - Zero unexplained invisible colliders in the post-fix sample; collision and visible geometry agree on audited cases.
  - New tests cover inside/outside/slide/seam-straddle cases and pass under npm test.

#### P1-02 — Spawn and teleport validation

- Priority: P0 · Depends on: D20, P1-01 · Inputs: D03
- Owner roles: 091 (Spawn and teleport validation)
- Owned files: `tools/qa/spawn-check-v2.mjs`, `data/qa/spawn_audit_v2.json`, `src/data/landmarks.ts`, `src/gameplay/player.ts`, `tests/spawn-v2.test.ts`
- Deliverable: Validate and correct all curated start positions and teleport targets at their intended coordinates; remove reliance on automatic relocation.
- Acceptance:
  - All 13 curated starts are valid at their intended coordinates with no automatic relocation; a failing start is corrected at source, not hidden by safeTeleportTarget.
  - Audit records lat/lon, tile, heading, clearance, nearest building and outcome for each start.
  - Regression test fails if any curated start is inside a building or requires automatic relocation.

#### P1-03 — Road seam correction

- Priority: P0 · Depends on: D20, P0-06 · Inputs: D03
- Owner roles: 089 (Road and tile seam correction)
- Owned files: `tools/geo/seams.py`, `src/world/tileGeometry.ts`, `data/processed/seam_report_v2.json`, `tests/seam-v2.test.ts`, `docs/V2_SEAM_FIX.md`
- Deliverable: Deterministic fix for the road endpoint mismatches discovered by the seam audit, with a rebuilt-tile validation report.
- Acceptance:
  - Reproduce the 451 baseline endpoint mismatches and implement the deterministic fix specified by the seam audit without changing intended road shapes.
  - Rebuild + re-audit shows zero remaining endpoint mismatches at tile seams, or every residual is documented as intentional (e.g. bridge).
  - Existing seam/collision tests and `npm run build` pass.

#### P1-04 — True distance-based LOD system

- Priority: P0 · Depends on: D20
- Owner roles: 077 (True distance-based LOD system)
- Owned files: `src/world/lod.ts`, `src/world/lodConfig.ts`, `tests/lod-v2.test.ts`, `docs/V2_LOD.md`, `data/qa/lod_v2.json`
- Deliverable: Distance-banded LOD system (ULTRA NEAR 0–30 m, NEAR 30–120 m, MEDIUM 120–500 m, FAR 500–2,000 m, DISTANT >2,000 m) with measured band contents and deterministic transitions.
- Acceptance:
  - All five distance bands are implemented and select geometry/instance levels deterministically; full geometry near, reduced decorative detail far.
  - Measured geometry/instance counts per band and before/after draw-call evidence are recorded.
  - No visible seams or popping beyond agreed transitions; existing tests and build pass.

#### P1-05 — Web Worker architecture and background tile processing

- Priority: P1 · Depends on: D20, P1-04
- Owner roles: 078 (Web Worker architecture)
- Owned files: `src/workers/tile.worker.ts`, `src/workers/workerPool.ts`, `tests/worker-v2.test.ts`, `docs/V2_WORKERS.md`
- Deliverable: Worker-based tile/LOD preparation with transferable buffers and a safe synchronous fallback.
- Acceptance:
  - Tile/LOD preparation runs off the main thread via Web Worker with transferable buffers; a safe synchronous fallback remains.
  - Main-thread long tasks caused by tile preparation are measurably reduced; no interactivity or test regression.
  - Worker contract and fallback path are covered by automated tests.

#### P1-06 — Streaming, predictive preload and seam closure

- Priority: P1 · Depends on: D20, P1-04, P1-05
- Owner roles: 079 (World streaming and predictive preloading)
- Owned files: `src/world/streaming.ts`, `tests/streaming-v2.test.ts`, `data/qa/streaming-soak-v2.json`
- Deliverable: Predictive streaming integration: preload ahead of movement, dispose far tiles, close seams and preserve bounded memory.
- Acceptance:
  - Adjacent tiles remain visually closed across seams; tile unloading/disposal verified; predictive preload reduces blank/low-detail frames at speed.
  - Sustained-movement soak shows bounded memory and no recurring visible streaming freeze.
  - Existing streaming tests and `npm run build` pass.

#### P1-07 — Automated visual regression suite v2

- Priority: P0 · Depends on: D20, P0-02
- Owner roles: 096 (Automated visual regression)
- Owned files: `tools/qa/visual-suite-v2.mjs`, `research/visual_v2/`, `docs/VISUAL_AUDIT_V2.md`
- Deliverable: Repeatable 25-location visual suite producing comparable ground-level and elevated (and street-level where practical) captures before/after each visual change.
- Acceptance:
  - 25 locations from MASTER_GOAL_V2 §5 each captured at ground-level bicycle and elevated perspective (plus street-level where practical), from the running app.
  - Consistent camera/quality/seed metadata and index; missing shots or failures are listed honestly, never dropped.
  - Repeatable command produces a before/after comparison set.

#### P1-08 — Autonomous robot cyclist expansion

- Priority: P0 · Depends on: D20
- Owner roles: 094 (Autonomous robot cyclist)
- Owned files: `tools/qa/robot-cyclist.mjs`, `data/qa/robot_v2/`, `tests/robot-v2.test.ts`
- Deliverable: Expanded browser-level robot cyclist harness and structured failure reporting; execution of all 1,040 pre-existing scenarios.
- Acceptance:
  - All 1,040 pre-existing generated robot scenarios are executed; completed, failed, expected physical stops, unexpected blocked, invalid spawn and unexecuted counts are reported separately.
  - Every unexpected failure has a reproducible report (coords, direction, screenshot, route, seed, input sequence, tile, perf stats, suspected subsystem).
  - Harness never counts blocked or unexecuted scenarios as successes.

#### P1-09 — Geographic connectivity and traversability audit

- Priority: P1 · Depends on: D20, P1-03 · Inputs: D03
- Owner roles: 093 (Geographic connectivity and traversability)
- Owned files: `tools/qa/connectivity-v2.mjs`, `data/qa/connectivity_v2.json`, `docs/V2_CONNECTIVITY.md`
- Deliverable: Graph-level connectivity/traversability analysis across tile seams, bridges, tunnels and water, linked to coordinates and tiles.
- Acceptance:
  - Graph analysis of the routing network across tile seams identifies disconnected components and bridge/tunnel/open-water issues.
  - Known cycling corridors and all curated starts can reach the centre; findings link to coordinates/tiles.
  - Read-only audit; routing data is not modified without a recorded fix task.

#### P1-10 — V2 performance budgets and profiling harness

- Priority: P1 · Depends on: D20, P0-03
- Owner roles: 086 (Frame-time optimization and profiling); 097 (Performance and memory testing)
- Owned files: `tools/qa/profile-v2.mjs`, `docs/V2_PERF_BUDGETS.md`, `data/benchmarks/v2/`
- Deliverable: Reproducible V2 performance/memory profiling harness and written budgets derived from MASTER_GOAL_V2 §4 G, with a measured pre-change baseline.
- Acceptance:
  - Budgets cover desktop/mobile FPS, P95/P99 frame time, startup, compressed download and memory from MASTER_GOAL_V2 §4 G.
  - Hardware-GPU benchmark captures pre-change baseline and reports actual medians/P95/P99 with hardware, browser and conditions; no fabricated numbers.

#### P1-11 — Instancing, geometry batching, atlases and culling

- Priority: P1 · Depends on: D20, P1-04
- Owner roles: 080 (GPU instancing and batching); 081 (Geometry optimization); 082 (Texture atlases and compression); 083 (Visibility and occlusion culling); 085 (Adaptive quality and mobile rendering)
- Owned files: `src/world/instancing.ts`, `src/world/geometryBatch.ts`, `src/render/textureAtlas.ts`, `src/world/culling.ts`, `src/render/quality.ts`, `docs/V2_RENDERING_BUDGETS.md`, `tests/render-budget-v2.test.ts`
- Deliverable: Rendering optimisation baseline: repeated-prop instancing/batching, merged geometry, texture atlases and compression, frustum/occlusion culling, adaptive quality and mobile presets.
- Acceptance:
  - Repeated props use InstancedMesh/batching; geometry merged per material family; texture atlases/compression stay within budget; frustum/occlusion culling and adaptive quality/mobile presets exist.
  - Before/after draw-call, triangle, texture-byte and frame-time evidence recorded; budgets respected and fallback paths safe.

</details>

### Phase 2 — Architectural Transformation (8 tasks)

**Goal:** Architectural families, facade generation, balconies/windows/entrances, landmark geometry, street materials, detailed courtyards.

| ID | Task | Priority | Depends on | Owner roles |
|---|---|---|---|---|
| P2-01 | Architectural profile loader and family generator framework | P0 | D20, D10, D11, D15, D18 | 001, 017, 020 |
| P2-02 | Soviet residential series: Khrushchyovka, Brezhnevka and panel families | P0 | P2-01 | 004, 005, 006, 012 |
| P2-03 | Historic, Stalinist and pre-1917 architecture | P1 | P2-01 | 002, 003, 015 |
| P2-04 | Modern, commercial, industrial and luxury architecture | P1 | P2-01 | 007, 008, 009, 010 |
| P2-05 | Facade detail layer: windows, balconies, entrances, ornaments and roofs | P0 | P2-01, P1-04 | 011, 012, 013, 014, 015, 018 |
| P2-06 | Landmark fidelity programme (≥50 individually recognizable landmarks) | P1 | P2-01, D13, D14, D15, P1-02 | 021, 022, 023, 024, 025, 026, 027, 028, 029, 030, 031, 032, 033, 034, 035 |
| P2-07 | Ground-floor commerce and residential courtyards | P1 | P2-01 | 016, 019 |
| P2-08 | Street surfaces, curbs, markings and geometry validation | P1 | P2-01, P1-03 | 036, 037, 038, 039, 020 |

<details>
<summary>Phase 2 — owned files and acceptance criteria for 8 tasks</summary>

#### P2-01 — Architectural profile loader and family generator framework

- Priority: P0 · Depends on: D20, D10, D11, D15, D18 · Inputs: D01, D02, D12
- Owner roles: 001 (Procedural architectural generation engine); 017 (Building material and texture generation); 020 (Building footprint and geometry validation)
- Owned files: `src/world/architecture/index.ts`, `src/world/architecture/families.ts`, `src/world/architecture/profileLoader.ts`, `src/world/architecture/profileLoader.test.ts`, `docs/V2_ARCHITECTURE.md`
- Deliverable: Versioned v2 building-profile loader and architecture-family registry; deterministic fallback for missing fields; old tiles remain compatible.
- Acceptance:
  - Versioned v2 building profile layer is consumed at runtime with compatibility for old tiles and deterministic fallback when fields are null.
  - At least 12 distinct procedural architectural families are registered and selectable from verified profile attributes; style never contradicts available evidence.
  - Loader reads compact per-tile profiles, not the full database.

#### P2-02 — Soviet residential series: Khrushchyovka, Brezhnevka and panel families

- Priority: P0 · Depends on: P2-01 · Inputs: D10, D11, D15
- Owner roles: 004 (Khrushchyovka residential buildings); 005 (Brezhnevka residential buildings); 006 (Soviet panel building series); 012 (Balconies and enclosed loggias)
- Owned files: `src/world/architecture/series.ts`, `src/world/architecture/series.test.ts`, `data/qa/series_render_audit_v2.json`
- Deliverable: Recognizable procedural families for the evidence-backed residential series (P-44/P-44T, II-49, II-68, I-515, I-510, K-7, P-3, KOPE etc.) with series-specific windows, balconies, entrances and materials.
- Acceptance:
  - Recognizable procedural families for supported series; subseries are not collapsed (P-44T ≠ P-44).
  - Series-dependent windows, balconies, entrances, panel seams, materials and roof forms are visible and documented.
  - Rendered sample audited against the series catalogue references; unverified traits marked inferred.

#### P2-03 — Historic, Stalinist and pre-1917 architecture

- Priority: P1 · Depends on: P2-01 · Inputs: D13, D14, D15
- Owner roles: 002 (Historical Moscow architecture before 1917); 003 (Stalinist monumental architecture); 015 (Architectural ornaments and decorative details)
- Owned files: `src/world/architecture/historic.ts`, `src/world/architecture/stalinist.ts`, `tests/architecture-style-v2.test.ts`
- Deliverable: Period-appropriate historic-core, Stalinist and pre-1917 architectural families with ornamental detail and context-aware placement.
- Acceptance:
  - Historic core and Stalinist ensembles use period-appropriate ornamental facades, proportions, materials and rooflines; not inferred from radius alone where evidence is missing.
  - A sampled audit in the historic centre vs catalogued references shows typology-driven rather than random variation.

#### P2-04 — Modern, commercial, industrial and luxury architecture

- Priority: P1 · Depends on: P2-01
- Owner roles: 007 (Modern Moscow residential complexes); 008 (Luxury residential architecture); 009 (Commercial and office buildings); 010 (Industrial buildings and warehouses)
- Owned files: `src/world/architecture/modern.ts`, `src/world/architecture/commercial.ts`, `src/world/architecture/industrial.ts`
- Deliverable: Distinct modern residential, luxury, office/commercial and industrial families driven by profile attributes and district context.
- Acceptance:
  - Modern residential, office/commercial and industrial families are distinct and derived from profile attributes; industrial brick/concrete with sparse windows.
  - Moscow City massing and outer-district context are respected; results are not generic boxes.

#### P2-05 — Facade detail layer: windows, balconies, entrances, ornaments and roofs

- Priority: P0 · Depends on: P2-01, P1-04
- Owner roles: 011 (Apartment windows and window frames); 012 (Balconies and enclosed loggias); 013 (Building entrances and front doors); 014 (Roof geometry and rooftop equipment); 015 (Architectural ornaments and decorative details); 018 (Building age and weathering variation)
- Owned files: `src/render/facadeMaterials.ts`, `src/world/architecture/facadeDetails.ts`, `src/world/architecture/roofDetails.ts`, `tests/facade-v2.test.ts`
- Deliverable: LOD-gated facade detail layer: varied windows/frames, balconies and loggias, entrances, ornament, rooftop equipment, weathering and material seams.
- Acceptance:
  - Near-distance facades show window/frame variation, balconies/loggias, entrances, decorative details, roof equipment and age/weathering variation without identical repetition across districts.
  - Detail is LOD-gated (no detail geometry in far bands); measured draw-call and texture budget impact recorded.

#### P2-06 — Landmark fidelity programme (≥50 individually recognizable landmarks)

- Priority: P1 · Depends on: P2-01, D13, D14, D15, P1-02
- Owner roles: 021 (Moscow Kremlin exterior walls and towers); 022 (Saint Basil's Cathedral); 023 (Red Square and GUM); 024 (State Historical Museum and Manezhnaya Square); 025 (Cathedral of Christ the Saviour); 026 (Moscow State University); 027 (Moscow City skyscrapers); 028 (Bolshoi Theatre and Theatre Square); 029 (VDNKh architecture and fountains); 030 (Ostankino Tower); 031 (Seven Sisters skyscrapers); 032 (Luzhniki Stadium and surroundings); 033 (Historic bridges and embankments); 034 (Railway stations and transport architecture); 035 (Additional Moscow landmarks and monuments)
- Owned files: `src/world/landmarks.ts`, `src/world/landmarks/`, `src/data/landmarks.ts`, `research/landmark_audit_v2/`, `docs/V2_LANDMARKS.md`
- Deliverable: Expanded landmark programme from 17 to at least 50 individually recognizable landmarks with correct position/scale, richer geometry/materials and reconciled collision.
- Acceptance:
  - At least 50 individually recognizable landmarks delivered, with corrected real-world placement, scale, silhouette, materials and night lighting.
  - Each landmark passes an aerial and street-level visual check; collision geometry agrees with visible geometry; generic boxes are not counted.
  - Landmark list and evidence table are recorded (docs/V2_LANDMARKS.md / VISUAL_AUDIT_V2.md).

#### P2-07 — Ground-floor commerce and residential courtyards

- Priority: P1 · Depends on: P2-01
- Owner roles: 016 (Ground-floor commercial spaces); 019 (Residential courtyard architecture)
- Owned files: `src/world/architecture/groundFloor.ts`, `src/world/architecture/courtyards.ts`
- Deliverable: Ground-floor shop bands, doors and signage, plus residential courtyard compositions (trees, benches, playground objects) that respect placement rules.
- Acceptance:
  - Central building bases show shop bands, entrances and shopfronts; residential courtyards contain trees, benches and playground objects without floating or overlap.
  - Placement rules avoid roads, walls and building interiors; central districts show the strongest ground-floor treatment.

#### P2-08 — Street surfaces, curbs, markings and geometry validation

- Priority: P1 · Depends on: P2-01, P1-03
- Owner roles: 036 (Asphalt surfaces and material variation); 037 (Sidewalk paving and granite surfaces); 038 (Three-dimensional curbs and ramps); 039 (Russian road markings); 020 (Building footprint and geometry validation)
- Owned files: `src/world/tileGeometry.ts`, `src/world/streetSurfaces.ts`, `tests/surfaces-v2.test.ts`
- Deliverable: Asphalt/sidewalk material variation, 3D curbs and ramps, Russian road markings and crosswalk geometry, validated for placement.
- Acceptance:
  - Asphalt/sidewalk variation, 3D curbs/ramps and Russian road markings/crosswalks are visible at bicycle speed with no z-fighting.
  - No markings inside junctions/water or outside the carriageway; geometry validation checks pass.

</details>

### Phase 3 — Street-Level Moscow (6 tasks)

**Goal:** Street infrastructure, signs, address plates, traffic lights, metro entrances, public transport stops, detailed vegetation, sidewalks and embankments.

| ID | Task | Priority | Depends on | Owner roles |
|---|---|---|---|---|
| P3-01 | Russian signs, functional traffic lights and street lamps | P1 | D20, P2-08 | 040, 041, 042 |
| P3-02 | Bus stops, metro entrances and transport architecture | P1 | D20, P2-01 | 043, 044, 034 |
| P3-03 | Cyrillic plates, street furniture, shopfronts and courtyard objects | P1 | D20, P2-07, P3-01 | 045, 046, 047, 048, 050 |
| P3-04 | Bicycle infrastructure and rental stations | P2 | D20, P2-08 | 049 |
| P3-05 | Tree species and vegetation system (≥10 species) | P1 | D20, P2-01 | 061, 062, 063 |
| P3-06 | Parks, river and embankment identity | P1 | D20, P3-05 | 064, 065, 066, 067, 068 |

<details>
<summary>Phase 3 — owned files and acceptance criteria for 6 tasks</summary>

#### P3-01 — Russian signs, functional traffic lights and street lamps

- Priority: P1 · Depends on: D20, P2-08 · Inputs: D07, D09
- Owner roles: 040 (Russian traffic signs); 041 (Functional traffic lights); 042 (Moscow street lamps)
- Owned files: `src/world/streetFurniture.ts`, `src/world/trafficSignals.ts`, `public/textures/signs.svg`, `tests/street-signals-v2.test.ts`
- Deliverable: Russian traffic signs, functional traffic signal heads at selected junctions and double-arm Moscow street lamps, placed from evidence and instanced.
- Acceptance:
  - Russian traffic signs, functional traffic lights at selected junctions and double-arm street lamps are placed using real or evidence-based locations; signals expose state for traffic simulation.
  - Instanced counts and placement validation documented; no objects in road, water or buildings.

#### P3-02 — Bus stops, metro entrances and transport architecture

- Priority: P1 · Depends on: D20, P2-01 · Inputs: D07, D09
- Owner roles: 043 (Bus stops and transport shelters); 044 (Moscow Metro entrance architecture); 034 (Railway stations and transport architecture)
- Owned files: `src/world/transportStops.ts`, `src/world/metroMarkers.ts`, `src/data/transport.ts`, `tests/transport-v2.test.ts`
- Deliverable: Bus shelters/stops and Moscow Metro entrance architecture with red M markers and Cyrillic station names in the central area.
- Acceptance:
  - Bus shelters and distinctive Moscow Metro entrances are placed using verified data; red M marker and Cyrillic station names are visible in the centre.
  - Each stop is checked for roadside placement and no collision obstruction; counts and sources recorded.

#### P3-03 — Cyrillic plates, street furniture, shopfronts and courtyard objects

- Priority: P1 · Depends on: D20, P2-07, P3-01
- Owner roles: 045 (Cyrillic street name and address plates); 046 (Benches, trash bins and bollards); 047 (Fences, railings and pedestrian barriers); 048 (Shopfronts, cafes and storefront windows); 050 (Playgrounds and residential courtyard objects)
- Owned files: `src/world/streetLabels.ts`, `src/world/streetFurniture.ts`, `src/world/shopfronts.ts`, `src/world/playgrounds.ts`, `public/fonts/`
- Deliverable: Cyrillic street/address plates, benches/bins/bollards, railings/barriers, shopfronts/cafe seating and playground objects, placed and instanced plausibly.
- Acceptance:
  - Cyrillic street-name and address plates readable up close; benches, bins, bollards, railings, barriers, cafe seating and playground objects placed plausibly and instanced.
  - Readable text is Cyrillic; commercial names fictional where needed; no clutter in roads, walls, water, entrances or cycle paths.

#### P3-04 — Bicycle infrastructure and rental stations

- Priority: P2 · Depends on: D20, P2-08 · Inputs: D09
- Owner roles: 049 (Bicycle infrastructure and rental stations)
- Owned files: `src/world/bikeInfra.ts`, `src/world/rentalStations.ts`, `tests/bike-infra-v2.test.ts`
- Deliverable: Highlighted cycle lanes and cycle rental station markers from verified Moscow open data, validated for placement and collision neutrality.
- Acceptance:
  - Cycle lanes are highlighted and rental-station markers placed from verified Moscow data; station counts and coverage reported.
  - Placements validated off carriageway and consistent with the collision/road network.

#### P3-05 — Tree species and vegetation system (≥10 species)

- Priority: P1 · Depends on: D20, P2-01 · Inputs: D17
- Owner roles: 061 (Procedural tree species system); 062 (Realistic tree distribution); 063 (Grass, shrubs and ground vegetation)
- Owned files: `src/world/trees.ts`, `src/world/greenery.ts`, `src/world/vegetationSpecies.ts`, `tests/vegetation-v2.test.ts`
- Deliverable: At least 10 recognizable tree species with natural variation, wind and shadows; grass/shrubs follow real land cover; placement avoids buildings, roads and waterways.
- Acceptance:
  - At least 10 recognizable tree species (birch, linden, maple, poplar, oak, pine, spruce, willow, chestnut, rowan) with natural variation, wind and shadows; grass/shrubs follow real land cover.
  - Trees never enter waterways, buildings or roads; placement is validated; per-tile instance caps and draw counts measured; tree shadows work.

#### P3-06 — Parks, river and embankment identity

- Priority: P1 · Depends on: D20, P3-05 · Inputs: D16, D17
- Owner roles: 064 (Gorky Park and Muzeon); 065 (Zaryadye Park); 066 (Sokolniki, Izmailovo and forest parks); 067 (Moscow River and waterways); 068 (Terrain, embankments and natural landscapes)
- Owned files: `src/world/parks.ts`, `src/render/waterMaterial.ts`, `src/world/embankments.ts`, `src/world/terrain.ts`
- Deliverable: Distinct park identities (Gorky/Muzeon, Zaryadye, Sokolniki/Izmailovo/forest parks), animated Moscow River with reflections, granite embankments, shoreline transitions and terrain slopes.
- Acceptance:
  - Gorky Park/Muzeon, Zaryadye, Sokolniki, Izmailovo and forest parks have distinct identities; Moscow River reflections/animation, granite embankments, shoreline transitions and terrain slopes are handled.
  - Landscape placement follows data; no trees through buildings; visual audit at named parks.

</details>

### Phase 4 — Living City (4 tasks)

**Goal:** Pedestrians, traffic, public transport, cyclists, urban behaviour, environmental sound.

| ID | Task | Priority | Depends on | Owner roles |
|---|---|---|---|---|
| P4-01 | Pedestrian simulation and characters | P1 | D20, P3-03, P1-04 | 051, 052, 053, 054 |
| P4-02 | Vehicle traffic and public transport | P1 | D20, P3-01, P1-04 | 055, 056, 057, 058 |
| P4-03 | Other cyclists, scooter riders and urban behaviour density | P2 | P4-01, P4-02 | 059, 060 |
| P4-04 | Environmental audio and vehicle soundscape | P1 | D20, P4-01, P4-02 | 075 |

<details>
<summary>Phase 4 — owned files and acceptance criteria for 4 tasks</summary>

#### P4-01 — Pedestrian simulation and characters

- Priority: P1 · Depends on: D20, P3-03, P1-04
- Owner roles: 051 (Pedestrian simulation system); 052 (Procedural pedestrian character models); 053 (Pedestrian walking animations); 054 (Pedestrian navigation and crossings)
- Owned files: `src/world/pedestrians.ts`, `src/world/pedestrianModels.ts`, `src/world/pedestrianNav.ts`, `tests/pedestrians-v2.test.ts`
- Deliverable: Scalable pedestrian system: varied character models, walking animation, sidewalk/park/crossing navigation, sitting, metro gathering and obstacle avoidance.
- Acceptance:
  - Pedestrians walk along sidewalks, cross appropriately, walk parks, sit on benches, gather near metro entrances, avoid obstacles and vary in speed and appearance.
  - Simulation LOD and density caps are documented; deterministic seed; no blocking of the player; measured CPU cost.

#### P4-02 — Vehicle traffic and public transport

- Priority: P1 · Depends on: D20, P3-01, P1-04
- Owner roles: 055 (Vehicle traffic simulation); 056 (Moscow vehicle model variety); 057 (Public buses and electric buses); 058 (Tram simulation)
- Owned files: `src/world/traffic.ts`, `src/world/vehicleModels.ts`, `src/world/publicTransport.ts`, `tests/traffic-v2.test.ts`
- Deliverable: Traffic following real road geometry and rules, with a plausible Moscow vehicle mix and public transport (buses, electric buses, trams where appropriate).
- Acceptance:
  - Traffic follows road geometry on the right-hand side and lane direction, stops at traffic lights, slows at intersections, keeps following distance and never drives through buildings.
  - Plausible mix of cars, taxis, delivery vehicles, buses, electric buses and trams; detailed simulation only near the player.

#### P4-03 — Other cyclists, scooter riders and urban behaviour density

- Priority: P2 · Depends on: P4-01, P4-02
- Owner roles: 059 (Other cyclists and scooter riders); 060 (Urban behavior and population density)
- Owned files: `src/world/cyclists.ts`, `src/world/urbanPopulation.ts`
- Deliverable: Other cyclists and scooter riders with plausible district/time population density and behaviour, scaled by LOD.
- Acceptance:
  - Other cyclists and scooter riders appear in plausible numbers and do not block the player; density responds to district/time.
  - Simulation is detailed near the player only; measured budget impact.

#### P4-04 — Environmental audio and vehicle soundscape

- Priority: P1 · Depends on: D20, P4-01, P4-02
- Owner roles: 075 (Audio environment and spatial sound)
- Owned files: `src/audio/audio.ts`, `src/audio/ambience.ts`, `tests/audio-v2.test.ts`
- Deliverable: Environment-responsive spatial soundscape: bicycle sounds, traffic, pedestrians, birds, park ambience, water, rain, with gesture-only start and mute.
- Acceptance:
  - Audio responds to environment: tires, pedaling, freewheel, braking, wind, passing cars, distant traffic, birds, pedestrians, park ambience, water near embankments and rain.
  - Audio starts only after a gesture; mute works; no missing-asset failures; spatial/relative behaviour verified.

</details>

### Phase 5 — Visual Atmosphere (4 tasks)

**Goal:** Lighting, shadows, sunset and night, water, weather, first-person immersion.

| ID | Task | Priority | Depends on | Owner roles |
|---|---|---|---|---|
| P5-01 | Coherent daylight, sky, haze and shadows | P1 | D20, P2-05, P3-05 | 069, 070, 071 |
| P5-02 | Golden hour, sunset and Moscow night lighting | P2 | P5-01 | 072, 073 |
| P5-03 | Weather: rain, clouds and wet surfaces | P2 | P5-01, P3-06 | 074 |
| P5-04 | First-person immersion and bicycle presence | P1 | D20, P4-04 | 076, 092 |

<details>
<summary>Phase 5 — owned files and acceptance criteria for 4 tasks</summary>

#### P5-01 — Coherent daylight, sky, haze and shadows

- Priority: P1 · Depends on: D20, P2-05, P3-05
- Owner roles: 069 (Physically coherent daylight illumination); 070 (Dynamic sky and atmospheric scattering); 071 (Soft shadows and contact shadows)
- Owned files: `src/render/atmosphere.ts`, `src/render/sky.ts`, `src/render/lighting.ts`, `tests/lighting-v2.test.ts`
- Deliverable: Natural Moscow summer afternoon: sunlight, soft atmospheric haze, sky gradient, clouds, ambient/contact shadows and reflections, without banding artefacts.
- Acceptance:
  - Summer afternoon default combines natural sunlight, soft atmospheric haze, sky gradient, clouds, ambient/contact shadows and believable reflections with no banding artefacts.
  - Lighting validated in screenshots; P95 frame-time target unaffected.

#### P5-02 — Golden hour, sunset and Moscow night lighting

- Priority: P2 · Depends on: P5-01
- Owner roles: 072 (Sunset and golden-hour lighting); 073 (Moscow nighttime lighting)
- Owned files: `src/render/nightLighting.ts`, `src/render/atmosphere.ts`, `src/render/sky.ts`
- Deliverable: Switchable sunset/golden-hour and Moscow night presets with illuminated windows, street lamps, vehicle headlights and landmark lighting.
- Acceptance:
  - Sunset/golden-hour and night presets switch; illuminated windows, street lamps, vehicle headlights and landmark illumination are visible.
  - Performance measured; default summer afternoon unchanged.

#### P5-03 — Weather: rain, clouds and wet surfaces

- Priority: P2 · Depends on: P5-01, P3-06
- Owner roles: 074 (Rain, clouds and wet surfaces)
- Owned files: `src/render/weather.ts`, `src/render/waterMaterial.ts`
- Deliverable: Switchable rain, cloud variation and wet-surface response with rain audio hook and measured frame cost.
- Acceptance:
  - Rain, cloud variation and wet-surface response are switchable; rain audio hook works; no runtime errors.
  - Measured frame cost; default dry summer unaffected.

#### P5-04 — First-person immersion and bicycle presence

- Priority: P1 · Depends on: D20, P4-04
- Owner roles: 076 (Camera movement and first-person immersion); 092 (Bicycle physics and surface interaction)
- Owned files: `src/gameplay/camera.ts`, `src/world/bikeModel.ts`, `src/gameplay/immersion.ts`
- Deliverable: Physically present first-person bicycle: visible handlebars/front wheel, steering animation, subtle lean, gear/braking feedback and surface vibration without motion sickness.
- Acceptance:
  - Visible handlebars/front wheel where appropriate, steering animation, subtle lean, body movement, gear/braking feedback, surface vibration and optional hands; camera shake avoided.
  - Controls remain responsive; camera collision valid; mobile parity checked.

</details>

### Phase 6 — Citywide Quality (7 tasks)

**Goal:** Citywide quality, district coverage, large-scale automated exploration, peripheral neighbourhoods, performance/memory, regression defects.

| ID | Task | Priority | Depends on | Owner roles |
|---|---|---|---|---|
| P6-01 | Citywide rollout and district coverage validation | P0 | P2-01, P3-05, P4-02, P5-01, P0-04, P0-05 | 093, 095, 060 |
| P6-02 | Large-scale autonomous exploration (toward 10,000 scenarios) | P1 | P1-08, P6-01 | 094, 095 |
| P6-03 | Sustained performance, memory and stress validation | P0 | P1-10, P1-04, P1-05, P1-06, P1-11 | 086, 084, 097 |
| P6-04 | Defect burn-down and regression fixes | P0 | P6-01, P6-02, P6-03 | 087, 088, 089, 090, 091 |
| P6-05 | Visual comparison gallery and visual audits | P0 | P1-07, P6-01 | 096, 100 |
| P6-06 | District identity profiles | P2 | P0-05, P2-01, P3-05 | 060, 062, 064, 068 |
| P6-07 | Cross-browser and mobile device validation | P1 | P1-10, P6-01 | 098, 085 |

<details>
<summary>Phase 6 — owned files and acceptance criteria for 7 tasks</summary>

#### P6-01 — Citywide rollout and district coverage validation

- Priority: P0 · Depends on: P2-01, P3-05, P4-02, P5-01, P0-04, P0-05
- Owner roles: 093 (Geographic connectivity and traversability); 095 (Geographic and route validation); 060 (Urban behavior and population density)
- Owned files: `data/qa/citywide_coverage_v2.json`, `docs/V2_CITYWIDE_QA.md`, `research/visual_v2/after/`
- Deliverable: Citywide validation of improvements across centre, residential districts and periphery inside the actual MKAD polygon, with every major district inspected.
- Acceptance:
  - Improvements are validated across centre, residential districts and periphery inside the MKAD polygon; coverage gaps are reported from the actual polygon.
  - Every major district is inspected and no regression appears in previously good areas.

#### P6-02 — Large-scale autonomous exploration (toward 10,000 scenarios)

- Priority: P1 · Depends on: P1-08, P6-01
- Owner roles: 094 (Autonomous robot cyclist); 095 (Geographic and route validation)
- Owned files: `tools/qa/robot-cyclist.mjs`, `data/qa/robot_v2/`
- Deliverable: Scale robot scenario coverage from 1,040 toward at least 10,000 geographically distributed scenarios as resources permit, with defect dispatch and retest.
- Acceptance:
  - Scale from 1,040 toward at least 10,000 geographically distributed scenarios as resources permit, with separate completed/failed/expected-stop/unexpected-blocked/invalid-spawn/unexecuted counts.
  - Unexpected defects are dispatched to owning roles and retested.

#### P6-03 — Sustained performance, memory and stress validation

- Priority: P0 · Depends on: P1-10, P1-04, P1-05, P1-06, P1-11
- Owner roles: 086 (Frame-time optimization and profiling); 084 (Memory management and leak detection); 097 (Performance and memory testing)
- Owned files: `tools/qa/benchmark.mjs`, `tools/qa/streaming-soak.mjs`, `BENCHMARKS.md`, `data/benchmarks/v2/`
- Deliverable: Sustained movement benchmarks, memory soak and streaming stress evidence against the §4 G targets, with before/after numbers.
- Acceptance:
  - Sustained movement through dense neighbourhoods is measured on target desktop: ~60 FPS, 30 FPS supported mobile, P95 <22 ms, P99 <50 ms; startup <3 s interactive, <10 s playable; compressed download <15 MB; no continuous memory growth.
  - Before/after numbers are recorded with hardware/browser/conditions; misses reported honestly.

#### P6-04 — Defect burn-down and regression fixes

- Priority: P0 · Depends on: P6-01, P6-02, P6-03
- Owner roles: 087 (Invisible collider elimination); 088 (Building collision geometry reconciliation); 089 (Road and tile seam correction); 090 (Bridge and tunnel correctness); 091 (Spawn and teleport validation)
- Owned files: `data/qa/defect_register_v2.json`, `KNOWN_ISSUES.md`
- Deliverable: Triage and fix of P0/P1 defects from audits, robot runs and visual reviews, with the remaining issues recorded honestly.
- Acceptance:
  - All open P0/P1 defects from audits/robot runs are triaged with owner, reproduction and disposition; no known critical invisible-collision or runtime defects remain.
  - Remaining issues are listed honestly in KNOWN_ISSUES.md.

#### P6-05 — Visual comparison gallery and visual audits

- Priority: P0 · Depends on: P1-07, P6-01
- Owner roles: 096 (Automated visual regression); 100 (Independent product critic and acceptance auditor)
- Owned files: `research/visual_v2/after/`, `docs/VISUAL_AUDIT_V2.md`
- Deliverable: Before/after visual comparison gallery for 25 locations and a documented vision-capable review of actual screenshots.
- Acceptance:
  - Consistent before/after screenshots exist for 25 locations; gallery is inspected by a vision-capable reviewer; visible improvement over baseline is assessed honestly.
  - Recurring geometry artifacts are logged with locations.

#### P6-06 — District identity profiles

- Priority: P2 · Depends on: P0-05, P2-01, P3-05 · Inputs: D16, D17
- Owner roles: 060 (Urban behavior and population density); 062 (Realistic tree distribution); 064 (Gorky Park and Muzeon); 068 (Terrain, embankments and natural landscapes)
- Owned files: `src/world/districtProfiles.ts`, `data/enrichment/district_identity_v2.json`
- Deliverable: Geographically grounded district identity profiles (historic centre, Moscow City, Soviet residential, modern residential, industrial, parks) feeding architecture, vegetation and street palettes.
- Acceptance:
  - Historic centre, Moscow City, Soviet residential, modern residential, industrial and park areas have distinct identity expressed through building/vegetation/street palettes.
  - Profiles are derived from district boundaries and available geographic evidence.

#### P6-07 — Cross-browser and mobile device validation

- Priority: P1 · Depends on: P1-10, P6-01
- Owner roles: 098 (Cross-browser and mobile testing); 085 (Adaptive quality and mobile rendering)
- Owned files: `tools/qa/device-check.mjs`, `data/qa/device_v2.json`, `docs/V2_DEVICE_MATRIX.md`
- Deliverable: Cross-browser and mobile validation matrix (desktop browsers + 390×844 mobile) for smoke, controls and quality presets.
- Acceptance:
  - Desktop and 390×844 mobile smoke passes on the supported browser matrix with touch controls and quality presets.
  - Failures and unsupported combinations are recorded honestly with evidence.

</details>

### Phase 7 — Winter Moscow (3 tasks)

**Goal:** Optional winter mode, seasonal switching, winter performance.

| ID | Task | Priority | Depends on | Owner roles |
|---|---|---|---|---|
| P7-01 | Winter environment mode (switchable) | P2 | P6-01, P6-03, P5-01, P4-04, P5-02 | 074, 069, 070 |
| P7-02 | Winter surface physics, audio and adaptation | P2 | P7-01 | 092, 075, 086 |
| P7-03 | Winter performance and visual validation | P2 | P7-01, P7-02 | 096, 097 |

<details>
<summary>Phase 7 — owned files and acceptance criteria for 3 tasks</summary>

#### P7-01 — Winter environment mode (switchable)

- Priority: P2 · Depends on: P6-01, P6-03, P5-01, P4-04, P5-02
- Owner roles: 074 (Rain, clouds and wet surfaces); 069 (Physically coherent daylight illumination); 070 (Dynamic sky and atmospheric scattering)
- Owned files: `src/render/winter.ts`, `src/render/atmosphere.ts`, `tests/winter-v2.test.ts`
- Deliverable: Optional winter Moscow mode: snow-covered roofs/sidewalks/roadsides, bare trees and winter vegetation, falling snow, cold light, warm windows, street illumination, festive central decorations, reduced visibility; summer remains default.
- Acceptance:
  - Optional winter mode includes snow-covered roofs/sidewalks/roadsides, bare deciduous trees, winter vegetation, falling snow, cold lighting, warm windows, street illumination, festive central decorations and reduced visibility.
  - Summer default is preserved and the mode is switchable.

#### P7-02 — Winter surface physics, audio and adaptation

- Priority: P2 · Depends on: P7-01
- Owner roles: 092 (Bicycle physics and surface interaction); 075 (Audio environment and spatial sound); 086 (Frame-time optimization and profiling)
- Owned files: `src/gameplay/winterPhysics.ts`, `src/audio/audio.ts`, `src/render/winter.ts`
- Deliverable: Optional slippery winter bicycle physics, snow-dependent sounds and bicycle tracks in snow where practical, without affecting summer handling.
- Acceptance:
  - Optional slippery winter bicycle physics, snow-dependent sounds and bicycle tracks where practical; summer handling unaffected.
  - Quality presets tested.

#### P7-03 — Winter performance and visual validation

- Priority: P2 · Depends on: P7-01, P7-02
- Owner roles: 096 (Automated visual regression); 097 (Performance and memory testing)
- Owned files: `data/qa/winter_v2.json`, `research/visual_v2/winter/`
- Deliverable: Winter visual captures and performance measurements on target hardware, with gaps documented.
- Acceptance:
  - Winter is benchmarked on target hardware; a visual before/after set exists; no critical defects; performance gaps documented.

</details>

### Phase 8 — Final Verification (5 tasks)

**Goal:** Final tests, visual comparisons, robot runs, sustained benchmarks, browser compatibility, licensing, production build, release and deployment when permitted.

| ID | Task | Priority | Depends on | Owner roles |
|---|---|---|---|---|
| P8-01 | Full test, build and regression pass | P0 | P6-04, P7-03 | 099, 097 |
| P8-02 | Independent visual and product evaluation | P0 | P6-05, P8-01 | 100 |
| P8-03 | Licensing, source register and release readiness | P0 | D19, P8-01 | 100, 099 |
| P8-04 | Deploy and verify the existing production destination | P0 | P8-01, P8-02, P8-03 | 099 |
| P8-05 | Final honest milestone report | P0 | P8-01, P8-02, P8-03 | 100, 099 |

<details>
<summary>Phase 8 — owned files and acceptance criteria for 5 tasks</summary>

#### P8-01 — Full test, build and regression pass

- Priority: P0 · Depends on: P6-04, P7-03
- Owner roles: 099 (Integration and release verification); 097 (Performance and memory testing)
- Owned files: `tests/`, `scripts/verify.mjs`, `dist/`
- Deliverable: Full automated test suite, production build and original-acceptance regression pass with commands and hashes recorded.
- Acceptance:
  - All existing and new automated tests pass; production build succeeds; original acceptance list regression-checked.
  - Results recorded with commands and hashes.

#### P8-02 — Independent visual and product evaluation

- Priority: P0 · Depends on: P6-05, P8-01
- Owner roles: 100 (Independent product critic and acceptance auditor)
- Owned files: `docs/FINAL_EVALUATION_V2.md`
- Deliverable: Independent product critique and 25-location visual audit with an honest verdict against MASTER_GOAL_V2 §12.
- Acceptance:
  - Independent critique does not assume implementers correct; 25-location visual audit; every §12 acceptance criterion is evidenced or marked unmet without euphemism.

#### P8-03 — Licensing, source register and release readiness

- Priority: P0 · Depends on: D19, P8-01
- Owner roles: 100 (Independent product critic and acceptance auditor); 099 (Integration and release verification)
- Owned files: `ASSET_LICENSES.md`, `DATA_SOURCES.md`, `README.md`, `docs/V2_RELEASE_CHECKLIST.md`
- Deliverable: Licence/attribution reconciliation, reproducible build and release checklist, with recoverable previous version.
- Acceptance:
  - All data sources/assets recorded with licence and attribution; unlicensed material excluded; DATA_SOURCES/ASSET_LICENSES updated.
  - Reproducible build, recoverable previous version, release checklist complete.

#### P8-04 — Deploy and verify the existing production destination

- Priority: P0 · Depends on: P8-01, P8-02, P8-03
- Owner roles: 099 (Integration and release verification)
- Owned files: `docs/DEPLOYMENT.md`, `README.md`
- Deliverable: Deployment to the existing authorized destination only when deployment permission is established, followed by live verification and rollback path.
- Acceptance:
  - Deploy only when deployment permission is established; live URL returns 200; production artifact matches the verified build.
  - Evidence is recorded and a rollback path exists.

#### P8-05 — Final honest milestone report

- Priority: P0 · Depends on: P8-01, P8-02, P8-03
- Owner roles: 100 (Independent product critic and acceptance auditor); 099 (Integration and release verification)
- Owned files: `docs/FINAL_REPORT_V2.md`
- Deliverable: Final report in Russian covering implementation, visual change, actual agent counts, completed tasks, fixed defects, remaining issues, performance, comparison and next stage, with links to evidence.
- Acceptance:
  - Report is in Russian and covers: what was implemented, visual change, actual agent count, completed tasks, fixed defects, remaining issues, performance, baseline comparison and next stage.
  - PASS or PARTIAL is stated honestly with evidence links and screenshots.

</details>

## 6. Dispatch guidance

- **Now:** only Phase 0A and baseline work. Keep the renderer working. Do not begin Phase 1–8, including graphics, art, materials, lighting or visual redesign.
- **After D20 PASS:** resume §4 duties. Start from the first wave above; then take tasks whose dependencies are complete. Use remaining capacity for independent data/validation work only while the gate is closed.
- **Claim protocol:** `team_task_list` → `team_task_get` → `team_task_update(action: claim, expected_revision)` → work → record evidence → complete. Never claim two tasks with overlapping owned files concurrently.
- **File discipline:** write only the task's `owned_files`. The 15 shared-path pairs in this backlog are all dependency-ordered; if that changes, serialize or split the scope before dispatch.
- **Honesty:** `verification_evidence` stays null until evidence exists. Blocked/unexecuted robot scenarios are not successes. D20 PASS must be recorded in `docs/data/DATA_GATE.md`, not asserted in this queue.
- **Re-sync:** this is a snapshot. Re-read the live board and `TASKS_V2.json` before dispatch; task-27 completing shows status drift is expected. ops-v2/lead owns ledger refresh.

## 7. Validation evidence

- **39/39 checks passed** (2026-12-22T14:13:22.623Z) via `node /tmp/ops_v2_validate.mjs` (temporary ad-hoc Node check; not a deliverable). Full check list recorded in `TASKS_V2.json → validation`; summary in `agents/registry_v2.json → validation`.
- Verified: 100 registry names exactly match MASTER_GOAL_V2 §4; team counts 20/15/15/10/8/8/10/7/7; IDs 001–100 unique; 85 ledger task ids unique; board mapping task-1…task-37 complete (D01–D20 ↔ task-1…20, P0-01–P0-07 ↔ task-21…27, task-28…37 ↔ task-28…37); all dependencies resolve; no cycles; all 48 backlog tasks reach D20; 100/100 v2 roles covered by backlog owner roles; 15 shared owned-file paths all dependency-ordered; no PASS claimed.
- v1 evidence: `git diff --numstat HEAD -- AGENTS.md` = additions only, deletions 0 (v1 prefix byte-identical via `git show HEAD:AGENTS.md`); `git diff --quiet HEAD -- TASKS.json TASKS.md agents/registry.json` clean; `AGENTS.md` v2 roster contains 100 role rows.
- Limits: registry/ledger consistency validation only. It does not certify task acceptance, data quality, or the Phase 0A gate.

## 8. Change log

- **2026-12-22T14:11:06Z** — snapshot refreshed to the 14:11:06Z board: 29 in_progress, 8 completed (D04, D07, D08, D11, D15, P0-03, P0-04, P0-07); list_agents running=30; gate still not passed; no new tasks added.
- **2026-12-22T14:03:37Z** — snapshot refreshed: board 27 → 37 tasks (lead added task-28…task-37, 10 Phase 0A data-mining assignments); P0-07/task-27 completed; running subagents 27 → 36; ledger 75 → 85 tasks; concurrency and gate evidence refreshed. No backlog item dispatched.
- **2026-12-22T13:57:18Z** — initial v2 queue created by ops-v2: D01–D20 mapped to d01-osm-audit…d20-independent-gate, P0 baseline mapped to task-21…27, 48-task Phase 1–8 backlog; concurrency limit 100 recorded (list_agents running=27); validation 24/24 passed.

---

Related: [MASTER_GOAL_V2.md](MASTER_GOAL_V2.md) · [agents/registry_v2.json](agents/registry_v2.json) · [TASKS_V2.json](TASKS_V2.json) · [AGENTS.md](AGENTS.md#v2-organization) · v1 [TASKS.json](TASKS.json) (read-only) · v1 [agents/registry.json](agents/registry.json) (read-only).
