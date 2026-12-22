# Agent 067 — First-Person Camera review

**Scope:** audited `src/gameplay/camera.ts` against `src/geo/coords.ts`, `src/config.ts`, `src/gameplay/player.ts`, `src/gameplay/collision.ts`. Edited only `src/gameplay/camera.ts`.

**Verdict:** conventions confirmed; four defects fixed; camera typechecks clean.

## Confirmed unchanged
- X east, Z south, Y up; forward = (-sin yaw, -cos yaw). With `rotation.order='YXZ'` and rotation.y = yaw: yaw 0 looks -Z (north), +π/2 (+90°) looks -X (west = left). Measured: 0 → (0,0,-1), +π/2 → (-1,0,0), -π/2 → (1,0,0).
- `addLook`: dx>0 decreases lookYaw (turn right), dy<0 increases lookPitch (look up); pitch clamped to [-1.05, 0.95], yaw wrapped. Look offsets are additive and never mutate `state.yaw`.
- Eye height: `gy + RIDER.eyeHeight (1.68) + bob (±0.014)`. Replaced the literal 1.68 with the config constant; acceptance says 1.65 m, config is the shared source of truth (3 cm difference).

## Fixes in camera.ts
1. **Lean roll sign was inverted (FP).** `rotation.z` was `-state.lean * 0.28`. Positive lean = left turn (`player.ts:71`), and a positive Three.js Z Euler tilts the camera up-vector left, so the old sign banked opposite the bike. Now `+state.lean * 0.28`; third person adds the same roll with `camera.rotateZ` after `lookAt` (previously it had no roll).
2. **`getHorizontalLook()` returned only `lookYaw`** (an offset) despite promising a world-space view direction. It now caches `state.yaw` (`heading`) and returns normalized `heading + lookYaw` (0 = north, positive = left).
3. **Third-person clipping scan skipped the near 1.42 m** (loop started at i=5) and pull-in was floored at 1.4 m, so a close wall could leave the lens inside it. Now a 24-step scan covers 0.2125–5.1 m (probe radius 0.22 m); the first blocked sample sets `wanted` to the last clear sample (floor 0.05 m).
4. **Eased shrinking let the camera interpolate through a facade.** Now `currentDistance` snaps to `wanted` immediately when obstructed and eases out (`dt*12`) only when space clears.

## Evidence
- `npx tsc --noEmit`: exit 0, zero errors (the earlier unrelated `src/world/streaming.ts` missing `createLandmark` error has since been resolved).
- Temporary tsx harness, 24 assertions all pass: sign checks above; addLook right/up; absolute heading; lean +0.3 yields up.x = -0.084 in FP and TP; third-person lookYaw +π/2 orbits to +X and faces west.
- Wall at z=1.5 behind rider (yaw 0): after one update camera z=1.263 (outside the 0.22 m probe; the old path would settle at 1.4 m inside it). 100 rotating frames clear; 3,456 randomised frames (state ≥0.48 m from 3 rect buildings) → 0 frames with camera within 0.12 m of a facade. Snapping when a wall appears and easing back out after it clears also pass.
- Not covered: terrain/vertical clipping and near-plane clipping at non-16:9 aspects (2D collider is the agreed input per the task).
