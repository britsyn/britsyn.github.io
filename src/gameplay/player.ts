import { RIDER } from '../config';
import type { CollisionWorld } from './collision';
import type { TerrainSampler } from '../world/terrain';

export interface BicycleState { x: number; z: number; yaw: number; speed: number; steer: number; lean: number; distance: number; }
export interface DriveControls { throttle: number; brake: boolean; back: boolean; steer: number; sprint: boolean; }
export interface PlayerUpdate { collided: boolean; speedKmh: number; slope: number; moved: number; }
export interface WorldBounds { minX: number; maxX: number; minZ: number; maxZ: number; }

function moveTowards(v: number, target: number, maxDelta: number): number {
  if (Math.abs(target - v) <= maxDelta) return target; return v + Math.sign(target - v) * maxDelta;
}

export class BicyclePhysics {
  state: BicycleState;
  lastSafe: { x: number; z: number; yaw: number } | null = null;
  wallContact = 0;
  constructor(x = 0, z = 0, yaw = 0) { this.state = { x, z, yaw, speed: 0, steer: 0, lean: 0, distance: 0 }; this.lastSafe = { x, z, yaw }; }

  teleport(x: number, z: number, yaw = 0): void {
    this.state.x = x; this.state.z = z; this.state.yaw = yaw; this.state.speed = 0; this.state.steer = 0; this.state.lean = 0;
    this.lastSafe = { x, z, yaw }; this.wallContact = 0;
  }

  recover(collision: CollisionWorld): boolean {
    const s = this.state; const here = collision.findNearestFree(s.x, s.z, 120, 0.65);
    if (here) { this.teleport(here[0], here[1], s.yaw); return true; }
    if (this.lastSafe && !collision.isBlocked(this.lastSafe.x, this.lastSafe.z, 0.55)) { this.teleport(this.lastSafe.x, this.lastSafe.z, this.lastSafe.yaw); return true; }
    return false;
  }

  update(dtRaw: number, controls: DriveControls, collision: CollisionWorld, terrain: TerrainSampler, bounds?: WorldBounds): PlayerUpdate {
    const dt = Math.min(0.05, Math.max(0.001, dtRaw)); const s = this.state;
    const throttle = Math.max(0, Math.min(1, controls.throttle));
    const fwdX = -Math.sin(s.yaw), fwdZ = -Math.cos(s.yaw);
    const slope = terrain.slopeAt(s.x, s.z, fwdX, fwdZ);
    s.steer += (Math.max(-1, Math.min(1, controls.steer)) - s.steer) * Math.min(1, dt * 8);

    // Speed model: pedalling, sprint cap, brake, coast, rolling resistance, aero drag and terrain slope.
    const absSpeed = Math.abs(s.speed);
    if (controls.brake) s.speed = moveTowards(s.speed, 0, RIDER.braking * dt);
    else if (controls.back) {
      if (s.speed > 0.15) s.speed = moveTowards(s.speed, 0, RIDER.braking * 0.58 * dt);
      else s.speed = Math.max(-1.7, s.speed - 1.7 * dt);
    } else if (throttle > 0) {
      if (s.speed < -0.1) s.speed = moveTowards(s.speed, 0, RIDER.braking * 0.55 * dt);
      else {
        const vmax = controls.sprint ? RIDER.sprintSpeed : RIDER.maxSpeed;
        const slow = 1 - Math.max(0, s.speed) / (vmax * 1.04);
        let accel = RIDER.acceleration * (controls.sprint ? 1.15 : 1) * throttle * (0.15 + 0.85 * Math.max(0, slow));
        accel *= Math.max(0.35, 1 - slope * 7);
        if (s.speed < vmax) s.speed = Math.min(vmax, s.speed + accel * dt);
      }
    } else {
      const decel = RIDER.rolling + Math.abs(s.speed) * 0.03;
      s.speed = moveTowards(s.speed, 0, decel * dt);
    }
    // Always-on aerodynamic drag and gravity along the slope.
    s.speed -= s.speed * Math.abs(s.speed) * RIDER.drag * dt;
    s.speed -= slope * 4.2 * dt;
    const maxAllowed = RIDER.sprintSpeed * 1.12;
    if (s.speed > maxAllowed) s.speed = Math.max(maxAllowed, s.speed - 4 * dt);
    if (s.speed < -2.2) s.speed = -2.2;
    // Hold the brakes: cancel the small residual slope force once the bike has stopped.
    if (controls.brake && Math.abs(s.speed) < RIDER.braking * dt) s.speed = 0;

    // Steering scales with speed so a stopped bicycle cannot pivot in place.
    if (absSpeed > 0.02 || throttle > 0) {
      const speedFactor = Math.min(1, Math.abs(s.speed) / 2.1) / (1 + Math.abs(s.speed) * 0.045);
      s.yaw += s.steer * RIDER.turnRate * speedFactor * dt * Math.sign(s.speed || 1);
    }
    s.yaw = Math.atan2(Math.sin(s.yaw), Math.cos(s.yaw));
    const leanTarget = s.steer * Math.min(1, Math.abs(s.speed) / 3.2) * 0.34;
    s.lean += (leanTarget - s.lean) * Math.min(1, dt * 5.5);

    // Move in short substeps so a 50 ms frame can never tunnel through a wall.
    const moveDist = s.speed * dt; const steps = Math.max(1, Math.ceil(Math.abs(moveDist) / 0.3));
    let hitAny = false; let moved = 0; const oldX = s.x, oldZ = s.z;
    for (let i = 0; i < steps; i++) {
      const fx = -Math.sin(s.yaw), fz = -Math.cos(s.yaw);
      // Recompute from the current speed: if a hit slowed us, the remaining substeps shrink too.
      const dx = fx * s.speed * dt / steps, dz = fz * s.speed * dt / steps;
      const nx = s.x + dx, nz = s.z + dz;
      const outside = !!bounds && (nx < bounds.minX || nx > bounds.maxX || nz < bounds.minZ || nz > bounds.maxZ);
      if (outside) { hitAny = true; s.speed = 0; break; }
      const res = collision.slide(s.x, s.z, dx, dz, RIDER.radius);
      if (res.hit) { hitAny = true; s.speed *= 0.55; }
      s.x = res.x; s.z = res.z;
    }
    moved = Math.hypot(s.x - oldX, s.z - oldZ);
    s.distance += moved;
    if (moved > 0.003 && !hitAny) this.lastSafe = { x: s.x, z: s.z, yaw: s.yaw };
    if (hitAny) this.wallContact = Math.min(1, this.wallContact + dt * 3); else this.wallContact = Math.max(0, this.wallContact - dt * 2);
    return { collided: hitAny, speedKmh: Math.abs(s.speed) * 3.6, slope, moved };
  }
}

export function safeTeleportTarget(collision: CollisionWorld, x: number, z: number, maxRadius = 400): [number, number] {
  const free = collision.findNearestFree(x, z, maxRadius, 0.65);
  if (free) return free;
  return [x, z];
}
