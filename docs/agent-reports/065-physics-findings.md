# Agent 065 — Bicycle Physics test findings

**Verdict:** PASS for the requested player-physics behaviours (9/9 tests). Three non-blocking issues/limitations are recorded below; `src/gameplay/player.ts` was not edited.

- Role: 065, Team 07 — Gameplay and Simulation
- Date: 2026-12-22 (Europe/Moscow)
- Added: `tests/player.test.ts`; this report.
- Command: `NPM_CONFIG_CACHE=$PWD/.npm-cache npx tsx --test tests/player.test.ts`
- Result: 9 tests, 9 pass, 0 fail (~0.2 s).
- Modules exercised (real, not copied): `BicyclePhysics` from `src/gameplay/player.ts`, `CollisionWorld` from `src/gameplay/collision.ts`, `TerrainSampler` from `src/world/terrain.ts`, `RIDER`/`TILE_SIZE` from `src/config.ts`.

## Synthetic setup

- One synthetic `RawTile` at tile (5, 5), world origin (5120, 5120), far from the Kremlin hull built into `CollisionWorld`.
- `makeTerrain(top, bottom)` builds a 2×2 `TerrainFile` / real `TerrainSampler`: flat (0,0) or a 0.050 rise per metre toward north (top=2000, bottom=0).
- Collision building for slide/recover: tile-local box x 100–160, z 100–150 (world wall at x = 5220).
- Timestep 1/60 s unless noted; all five fields of `DriveControls` supplied for each update.

## Required coverage — all PASS

| Requirement | Test | Evidence |
|---|---|---|
| at rest remains still without input | at rest: no input leaves the bicycle stationary | 240 idle frames: moved 0, collided false, speed 0, x/z/yaw unchanged, distance 0 |
| throttle accelerates and caps at cruise; sprint below 11.5 m/s | throttle accelerates and is capped at cruise; sprint stays below 11.5 m/s | 30 s throttle: 6.967 m/s ≤ maxSpeed 7.6 (25.08 km/h); 30 s sprint: 8.863 m/s < 11.5 (31.91 km/h) and > cruise |
| Space brake decelerates to 0 | Space brake decelerates the bicycle to 0 and it stays stopped | 4.659 m/s → 0 in 33 frames (0.55 s); 60 further brake frames stay at exactly 0 with zero displacement |
| +steer turns yaw left after speed builds | steering: positive steer turns yaw left after speed builds | after 2 s throttle, 45 frames at steer=1: yaw +0.9896 rad, world x −1.637 m (west/left), speed 5.49 |
| slope reduces acceleration | uphill slope reduces acceleration compared with flat ground | sampled slope 0.050; after 1.5 s: flat 3.910 m/s vs uphill 2.559 m/s |
| slide reduces speed but does not enter building | slide response reduces speed but never enters the building | angled wall hit at frame 236: 6.2505 → 3.4418 m/s; centre x ≤ 99.52 (wall at 100, radius 0.48); after 60 more frames z slid −0.198 m, speed 0.071, `isBlocked` false every frame |
| recover finds free point from blocked pose | recover finds a free point from a blocked pose | from inside the building at local (130,125): `recover` true, result not blocked at r=0.65, speed 0, displacement ≤120 m |

Extra checks added: coasting slows without instant stop and eventually stops; dt is clamped (120 s frame == 0.05 s frame; 0 s == 0.001 s frame).

## Findings (non-blocking; code not changed)

1. **Substep displacement ignores the speed reduction after a collision (minor).** `player.ts:75-85` takes `moveDist = s.speed * dt` once, then reduces `s.speed *= 0.55` per hit without recomputing the remaining displacement. At the 0.05 s dt clamp with two substeps (repro: same angled wall, dt=0.05), frame 78 went 6.237 → 1.893 m/s (ratio 0.304 ≈ 0.55²) yet still reported `moved` 0.221 m, with both substeps using the pre-hit distance. The two 0.3 m substeps still cannot tunnel (`0.3 < RIDER.radius` 0.48), and at 1/60 s (`steps` = 1) the normal tests are unaffected. Suggested fix: recompute the substep distance from `s.speed` after each hit.
2. **Brake cannot hold on a slope (minor limitation).** Gravity (`player.ts:60`) is applied after the brake branch (`player.ts:41`), so holding Space at 0 on a 0.05 uphill settles at about −0.0035 m/s and crept 0.007 m in 2 s. The flat-ground brake requirement passes exactly. A hold-at-zero brake would need to suppress the residual slope speed.
3. **Sprint never reaches its configured cap on flat (tuning observation).** With aero drag, 30 s of sprint stabilises at 8.863 m/s rather than `RIDER.sprintSpeed` 11.2 m/s (cruise stabilises at 6.967 rather than 7.6). It is still faster than cruise and well below the 11.5 m/s requirement. Also, the unconditional hard clamp at `player.ts:61` is `sprintSpeed * 1.12` = 12.544 m/s, so 11.5 is an observed flat-ground result, not a global speed invariant; no downhill violation was measured.
