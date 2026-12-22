# DECISIONS

| ID | Decision | Rationale |
|---|---|---|
| D-001 | Static client-only Vite app | Zero install/sign-up, cheap to host; world data are immutable static tiles. |
| D-002 | Local tangent-plane metres, X east / Z south | Simple, fast, deterministic; fits 40 km coverage without projection libs in browser. |
| D-003 | 1024 m streaming tiles | Good balance between request count and per-tile geometry; seams align exactly. |
| D-004 | OSM BBBike Moscow extract, dated 2026-12-19 | One verified 86 MB open-data file covering the whole MKAD bounding region; ODbL. |
| D-005 | Runtime watermark attribution to OpenStreetMap | Required by ODbL; full attribution in About/Data. |
| D-006 | Procedural original landmark models | Avoid copying proprietary assets; approximate silhouettes from public knowledge; labelled inferred. |
| D-007 | SRTM elevation | Public-domain, single tile covers all delivered city; gives gentle real terrain. |
| D-008 | No full-city load | Memory and startup budget; stream 5×5 neighbourhood only. |
| D-009 | 100 accountability roles, 8 runtime workers | Meets specialist decomposition; harness concurrency is 8. |
| D-010 | Overture/Moscow open data not ingested in v1 | Time/licence verification; documented as evaluation, not claimed. |
| D-011 | MeshLambert/Standard merged geometry + instancing | Lower per-draw overhead than individual meshes; browser-friendly. |
| D-012 | Deterministic seeds from tile + feature index | Reproducible inferred detail. |
