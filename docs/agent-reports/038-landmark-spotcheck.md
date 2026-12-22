# 038 — Moscow City / landmark placement spotcheck

**Status: PAUSED at lead instruction (2026-12-22 ~15:12 MSK). Partial — 1 of 9 preferred landmarks captured.**

## What was done
- Launched headless Chrome via playwright-core at `http://127.0.0.1:4173/?quality=low` with a 1024×640 viewport (deviceScaleFactor 1), SwiftShader args per brief.
- Reached `phase: cover`, awaited `__bikeMoscow.ready`, called `go('red-square')` → `phase: ride`.
- Captured exactly one landmark shot: **Saint Basil** → `research/qa/landmarks/st-basil.png` (1024×640, 354,591 bytes).
  - `teleport(55.75355, 37.62240, heading 202)` landed exactly there (landedState lat 55.75355, lon 37.6224, heading 202, phase ride).
  - After teleport resolved, awaited 2 × `requestAnimationFrame`, read `getState()` and took the screenshot.
- Load took ~71 s for the teleport+2-frame cycle at SwiftShader (~0.1 fps). loadedTiles = 9 (quality=low).
- No console errors or page errors were recorded.

## Observation — st-basil.png (first-person)
- Frame shows the **Kremlin red wall and Spasskaya clock tower** running across the centre, and a small ivory building on the left. **Saint Basil's is NOT recognisable: only two onion-dome slivers are clipped at the far-left edge.**
- Cause is my heading arithmetic, not (yet) a model defect: the viewpoint is NW of the cathedral and the correct bearing to it is ~158°, I passed 202° (points too far west at the Kremlin).
- No floating roofs seen in this frame. Sky clear, ground flat empty paving in foreground.
- Not yet judged: GUM rotation, other landmarks, third-person (F) shot.

## Hypothesis to check when resumed (not a finding)
- GUM `heading: Math.PI / 2` maps local +Z (documented front) to world +X (east). If GUM's arcade front should face Red Square (west), the model may be rotated 90°. Needs the actual screenshot to confirm.
- `teleport(lat, lon)` with no heading auto-aims at the target (beginAt computes yaw toward the point when displaced >18 m) — use this for reliable framing, or compute bearing as atan2(east, north).

## Remaining
- Capture and judge the other 8 preferred: Kremlin, GUM, Christ the Saviour, Bolshoi, MSU, Moscow City, VDNKh, Luzhniki; one shot must use third-person via F / `setView('third')`.
- Write per-landmark coordinates, recognisability, misplacement and suggestions.
- Suggested fixed St Basil heading ~158° from 55.75355, 37.62240.

## Evidence
- `ls research/qa/landmarks/` → `st-basil.png` only.
- Temp automation script: `/tmp/landmark-spotcheck.mjs` (not in repo; `LM_TARGETS` JSON of `{id,lat,lon,heading,view}`; awaits teleport, 2 rAF, screenshots).
- Screenshot viewed with read_image: 1024×640.
