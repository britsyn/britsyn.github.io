import * as THREE from 'three';
import { RIDER } from '../config';
import type { ViewMode } from '../types';
import type { BicycleState } from './player';
import type { TerrainSampler } from '../world/terrain';
import type { CollisionWorld } from './collision';

// World: X east, Z south, Y up. Yaw 0 = north (-Z); positive yaw turns left.
const THIRD_MAX_DISTANCE = 5.1;
const THIRD_SCAN_STEPS = 24;
const THIRD_PROBE_RADIUS = 0.22;
const LEAN_ROLL = 0.28;

export class RideCamera {
  readonly camera: THREE.PerspectiveCamera;
  view: ViewMode = 'first';
  /** Look offsets relative to the bicycle heading (radians): positive yaw = left, positive pitch = up. */
  lookYaw = 0; lookPitch = 0;
  private bobTime = 0;
  private lastLookAt = 0;
  private targetDistance = THIRD_MAX_DISTANCE;
  private currentDistance = THIRD_MAX_DISTANCE;
  private heading = 0;
  constructor() {
    this.camera = new THREE.PerspectiveCamera(72, 16 / 9, 0.12, 9000);
    this.camera.rotation.order = 'YXZ';
  }
  setView(view: ViewMode): void { this.view = view; this.resetLook(); }
  resetLook(): void { this.lookYaw = 0; this.lookPitch = 0; this.lastLookAt = performance.now(); }
  /** dx/dy in pixels from mouse or touch look surface. */
  addLook(dx: number, dy: number, touch = false): void {
    if (!dx && !dy) return;
    const sens = touch ? 0.0042 : 0.00215;
    this.lookYaw -= dx * sens; this.lookPitch -= dy * sens;
    this.lookPitch = Math.max(-1.05, Math.min(0.95, this.lookPitch));
    this.lookYaw = Math.atan2(Math.sin(this.lookYaw), Math.cos(this.lookYaw));
    this.lastLookAt = performance.now();
  }
  update(dt: number, state: BicycleState, terrain: TerrainSampler, collision: CollisionWorld, allowRecenter = true): void {
    this.heading = state.yaw;
    const c = this.camera; const gy = terrain.heightAt(state.x, state.z);
    const speed = Math.abs(state.speed);
    // The view gently returns to forward after a few seconds of riding, unless the player is actively looking around.
    if (allowRecenter && speed > 1.0 && performance.now() - this.lastLookAt > 3800) {
      this.lookYaw *= Math.exp(-dt * 0.9); this.lookPitch *= Math.exp(-dt * 0.6);
    }
    this.bobTime += dt * (3 + speed * 1.45);
    const bob = speed > 0.4 ? Math.sin(this.bobTime * 2.2) * 0.014 * Math.min(1, speed / 3) : 0;
    if (this.view === 'first') {
      const fwdX = -Math.sin(state.yaw), fwdZ = -Math.cos(state.yaw);
      c.position.set(state.x + fwdX * 0.28, gy + RIDER.eyeHeight + bob, state.z + fwdZ * 0.28);
      c.rotation.order = 'YXZ';
      // Positive Z Euler rolls the camera up-vector to its left: a left turn (lean > 0) banks with the bike.
      c.rotation.set(this.lookPitch, state.yaw + this.lookYaw, state.lean * LEAN_ROLL);
      c.fov += (72 - c.fov) * Math.min(1, dt * 4); c.updateProjectionMatrix();
    } else {
      const yaw = state.yaw + this.lookYaw;
      const pitch = Math.max(-1.05, Math.min(0.62, this.lookPitch - 0.14));
      const cp = Math.cos(pitch);
      const fx = -Math.sin(yaw) * cp, fy = Math.sin(pitch), fz = -Math.cos(yaw) * cp;
      const tx = state.x, ty = gy + 1.5, tz = state.z;
      // Scan the whole boom from the rider outwards: a wall just behind the rider must be
      // found too, and the probe radius covers the near plane so no facade enters the view.
      let wanted = THIRD_MAX_DISTANCE;
      const step = THIRD_MAX_DISTANCE / THIRD_SCAN_STEPS;
      for (let i = 1; i <= THIRD_SCAN_STEPS; i++) {
        const d = step * i;
        if (collision.isInsideBuilding(tx - fx * d, tz - fz * d, THIRD_PROBE_RADIUS)) { wanted = Math.max(0.05, d - step); break; }
      }
      this.targetDistance = wanted;
      // Snap in at once: easing inward would interpolate the lens through the facade.
      // Only ease back out, when the space behind the rider has become clear again.
      if (wanted < this.currentDistance) this.currentDistance = wanted;
      else this.currentDistance += (wanted - this.currentDistance) * Math.min(1, dt * 12);
      c.position.set(tx - fx * this.currentDistance, ty - fy * this.currentDistance, tz - fz * this.currentDistance);
      c.lookAt(tx, ty + 0.05, tz);
      c.rotateZ(state.lean * LEAN_ROLL);
      c.fov += (63 - c.fov) * Math.min(1, dt * 4); c.updateProjectionMatrix();
    }
    c.updateMatrixWorld();
  }
  /** Return the current view direction in world space (for HUD compass / robot). */
  getHorizontalLook(): number {
    const yaw = this.heading + this.lookYaw;
    return Math.atan2(Math.sin(yaw), Math.cos(yaw));
  }
}

export function easeInOutCubic(t: number): number { return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2; }
export function easeOutCubic(t: number): number { return 1 - Math.pow(1 - t, 3); }
