# KNOWN ISSUES — BIKE MOSCOW

Updated: 2026-12-22 after the round-5 re-check (final build `index-CGB0d1Ed.js`, live at https://britsyn.github.io/).
Verdict: **ACCEPTANCE PASS — DoD 6/6 gates, with residual caveats**; independent final evaluation **PASS WITH CAVEATS, 7.5/10**. See docs/ACCEPTANCE.md, docs/agent-reports/005-acceptance.md, and docs/FINAL_EVALUATION.md.

Residual caveats: movement frame drop + 200–417 ms hitch, bbox boundary not cadastral MKAD polygon, no turn-by-turn, fidelity/QA breadth limits.

## Closed in this session

| Was | Fix / evidence |
|---|---|
| Escape reopened menu after UI closed it; modal focus escaped; Enter in search reloaded the app; M did not close the map while modal open | Fixed in src/ui/ui.ts + src/main.ts. Headless regression tools/qa/fix-check.mjs passed (Esc closes, M toggles, focus trapped, Enter 0 navigations → Арбат). QA 005 re-tested live. |
| No mobile recover; touch hint overlapped the place chip; text zoom disabled | `.touch-recover` added; hint spacing fixed; viewport user-scalable=no removed; device QA 108/108 (desktop 47, mobile 61) on final asset. |
| Collision missed buildings/water across tile seams (094-01) | isInsideBuilding scans all touched tiles; isWaterAt accepts the collision radius and neighbour tiles. tests/collision-seam.test.ts added; 28/28 pass. |
| Streaming dispose races, stale in-flight tile builds, leaked InstancedMesh buffers, viewRadius prune grown to 49 | AbortController + disposed guard + pending settle; InstancedMesh.dispose() in disposeTileGroup; keepRadius = min(3, viewRadius+1). Reviewed by agent 068/084 (still no automated streaming test — see below). |
| Sun/shadow anchor at y=0 while terrain is 108–260 m (golden-hour sun underground) | `setShadowFocus(x,z,y)` and main passes terrain heights; placeSun offsets by focusY. Static fix; full shader visual regression not separately automated. |
| Window rows cut in wall textures; anisotropy setter no-op; rooftop boxes overhung/outside footprints; bottom face normal wrong | Per-building top-aligned V; facadeAnisotropy persists; boxes only on compact footprints and only when all four corners are inside; bottom face normal down. |
| 2/5000 search items outside tile extent reached teleport; search blurb matches outranked names and 'метро' found no stations | UI filters search rows by manifest tile existence; name-first scoring; metro kind label included. Geography QA source-data check still reports the 2 raw rows (see below). |
| Overview.png 4.4 MB eagerly fetched at boot; big map loaded slowly | Lazy overview preload after landing + fallback redraw; latest benchmark to-cover transfer ≈1.10 MB (was ≈5.46 MB). |
| README, verify script missing; task dependencies empty | README.md + scripts/verify.mjs added; TASKS.json reconciled with dependencies + report paths. |

## Open — not release blockers on tested paths unless noted

| ID | Sev | Area | Issue | Status / evidence |
|---|---|---|---|---|
| K-001 | S2 | Coverage | Released boundary is the tile-aligned BBBike bbox (36×39 = 1,404 tiles; 1,472.2 km²), not a cadastral MKAD polygon. Audit: 14/14 geography checks; all 922 MKAD-named road records (3,353 vertices) inside extent with ≥1,046 m margin; no point-in-polygon area audit. | Boundary declared; audited extent in docs/COVERAGE.md. |
| K-002 | S2 | Landmarks | Procedural landmark models are stylised, not survey reconstructions; 17 curated LANDMARKS, 13 START_PLACES. Some authored landmark models sit at offsets from their real footprints; OSM colliders remain for excluded buildings (164 invisible collider issue reported by 068; 1/17 centres free). | Accepted by design; report 068. |
| K-003 | S2 | Data | 1.55% of building heights measured; 101,183 levels-derived; 94,683 fallback. Building holes dropped; tunnels omitted; green areas overlap; tree placement 4.56% in road corridors; 250/tile cap flattens forest density. | Documented in DATA_SOURCES.md; reports 057/062. |
| K-004 | S2 | Performance | Hardware Apple M2 via ANGLE Metal (final B7Td6Qks build): 60.02 / 60.07 / 60.03 FPS idle (3×10 s; desktop default / low / mobile-emulated); after 20 s movement 56.17 / 54.28 / 55.95 with one 200–300 ms streaming hitch. SwiftShader lab: 1.91 FPS; FCP 2072 ms; playable 3592 ms; 188 calls / 867,501 tris; heap 36.2 MiB. Real mid-range/real phone unmeasured; stable 60 across movement not fully established. | Measured with caveats; BENCHMARKS.md |
| K-005 | S2 | Streaming | Abort/dispose and keepRadius unit tests exist (streaming 2, routing 2; 32/32 total). Browser-level streaming soak and dedicated determinism test still absent. | Open; ACCEPTANCE gate 5 PARTIAL. |
| K-006 | S2 | Geography QA | geography.json 12/14: raw search.json still has 2/5000 out-of-extent rows (UI filters them at load); a '500+ landmark corpus' check was a mis-specified original QA request — only 30 curated entries exist. | Open; 095 report; clarify in next check. |
| K-007 | S2 | Navigation | Bike A* route planner delivered: 249,944-node graph, route chip + line on minimap and big map. No turn-by-turn, off-route rerouting, or step list. | Partially closed; see ACCEPTANCE addendum. |
| K-008 | S2 | Architecture | No real LOD, no Web Workers, no traffic lights, bus stops, metro markers, street signs, shopfronts, balconies; only 2 tree species; no courtyard selection logic. | Missing/partial; reports 029–032, 048–052, 056–058, 077, 081. |
| K-009 | S2 | Geometry | 451/47,766 cross-seam road endpoint pairs mismatched (359 <1 m stubs); sidewalks are flat widened ribbons without curbs; some apron vertices may poke through. | Open; 045/046/076 reports. |
| K-010 | S2 | Search/landing | 9/13 curated starts lie inside buildings at nominal coordinates; beginAt shifts up to 122.5 m via findNearestFree. Works but not surfaced in UI. | Accepted behaviour; report 074. |
| K-011 | S3 | Styles | Style 2 is the only 'soviet' class (no Khrushchyovka/Brezhnevka subtypes); style 1 count 918 (0.46%); commercial mapping mostly to style 3; 8 facade textures, no atlas. | Open; reports 019–026, 028, 029. |
| K-012 | S3 | UI | Dialog tab order/focus fixed; remaining: 36 px mobile icon buttons below 44 pt, night time label copy, label collision may suppress some map labels, big-map fallback before overview loads. | Partial; 089 report. |
| K-013 | S3 | Robustness | No automated startup-error path test; no streaming error UI; no route to retry failed overview after onerror (now nulled for next open); no service worker/offline. | Open. |
| K-014 | S3 | Provenance | `DATA_SOURCES.md` still says Overture/Moscow Open Data evaluated only; verified docs in docs/data. Manifest releaseHash is from the geodata pipeline before manual search UI filter. | Open/documentation. |

## Evidence links

- [docs/ACCEPTANCE.md](docs/ACCEPTANCE.md) · [005-acceptance.md](docs/agent-reports/005-acceptance.md)
- [BENCHMARKS.md](BENCHMARKS.md) · [data/benchmarks/first-run.json](data/benchmarks/first-run.json)
- [data/qa/robot-cyclist.json](data/qa/robot-cyclist.json) · [093-robot-cyclist.md](docs/agent-reports/093-robot-cyclist.md)
- [data/qa/device.json](data/qa/device.json) · [data/qa/visual.json](data/qa/visual.json) · [data/qa/geography.json](data/qa/geography.json)
- [AGENT_STATUS.md](AGENT_STATUS.md) · [TASKS.json](TASKS.json) · [CHECKPOINT.md](CHECKPOINT.md)