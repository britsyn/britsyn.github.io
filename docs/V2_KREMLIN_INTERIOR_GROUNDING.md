# Kremlin legacy interior trees / lawns / plaza — terrain conform

**Agent:** @bike-05 · Coordinator assignment #527 (legacy `buildKremlin` interior props inside `src/world/landmarks.ts`; buildings/walls left to @bike-07/@bike-03/@bike-04/@bike-10).

## Problem
The old `buildKremlin` interior base plaza, four lawns and 32 legacy trees were authored at a flat local `y = 0` while the Kremlin landmark is seated at the Red-Square-side anchor ground (~150 m) and spans a ~23 m SRTM drop to the Moskva River. From the Kremlin embankment the perimeter walls already follow terrain (bike-10/bike-07), but the legacy interior plaza/lawns/trees hovered up to ~22 m in the air (reference: bike-01 `final-embankment-wall-grounded-trees-float.png`).

## Fix (only the interior props/floor blocks of `buildKremlin`)
- Added a local terrain datum identical to `redSquareKremlin.ts` / `kremlinPerimeter.ts`: raw V-frame → world via `SHIFT_X 50.750`, `SHIFT_Z 465.691`; local ground `kGround(vx,vz) = terrain.heightAt(vx + SHIFT_X, vz + SHIFT_Z) − tBase` (falls back to 0 when no active terrain, preserving Node determinism).
- **Interior paved plaza** (`baseShape` polygon): replaced the flat `ShapeGeometry` with `conformTerrainMesh()` — each triangle subdivided (max edge 26 m) and every vertex sampled to `kGround + 0.055`, normals up.
- **Four interior lawns** (`grass`, `grassDark` ellipses): same subdivision helper (max edge 22 m), conformed to `kGround + 0.17`.
- **32 legacy interior trees**: `addTree()` gained an optional `y0` argument (default 0, so all other landmarks unchanged); the Kremlin tree loops pass `kGround(x,z) + 0.02`, so trunks/crowns sit on the local terrain at every point.
- Did **not** touch the perimeter/east walls, towers, or old cathedral/palace building blocks (owned by @bike-10/@bike-07/@bike-03/@bike-04); only `src/world/landmarks.ts` lines for plaza/lawns/trees changed.

## Verification
- New `tests/kremlin-interior-grounding.test.ts` (2 tests): with real `public/world/terrain.json` active, every plaza vertex matches `terrain(anchor+local) − tBase + 0.055` within 1e-3 and spans >8 m of hill relief; both lawn materials match `+0.17`; deterministic across two builds; flat fallback at `y=0.055` when no terrain is active.
- Tree residual audit (node): leaf vertices now sit 0.84–4.96 m above the local terrain (trunk base at local ground), versus previously hovering up to ~22 m.
- `npm test`: **112/112 pass** (current main 0cf8ea0 + this change); `npm run build` clean.
- Embankment view `55.74910,37.61907,h255` (quality=low, SwiftShader, headless Chrome, 0 console/page errors): `research/bike05/v10-kremlin-embankment-grounded.png` — no legacy lollipop trees in the sky; wall sits on the slope. Compare with bike-01 reference.
