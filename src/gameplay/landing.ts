import * as THREE from 'three';
import { easeInOutCubic } from './camera';

/** Smooth shared-element style descent from any aerial pose to the bicycle camera. */
export class LandingTransition {
  active = false; private t = 0; private duration = 2.6;
  private fromPos = new THREE.Vector3(); private fromQuat = new THREE.Quaternion();
  private toPos = new THREE.Vector3(); private toQuat = new THREE.Quaternion();
  private fromFov = 50; private toFov = 72;
  begin(camera: THREE.PerspectiveCamera, toPos: THREE.Vector3, toQuat: THREE.Quaternion, toFov: number, duration = 2.6): void {
    this.fromPos.copy(camera.position); this.fromQuat.copy(camera.quaternion); this.fromFov = camera.fov;
    this.toPos.copy(toPos); this.toQuat.copy(toQuat); this.toFov = toFov; this.duration = duration; this.t = 0; this.active = true;
  }
  /** Returns true on the frame that completes the descent. */
  update(dt: number, camera: THREE.PerspectiveCamera): boolean {
    if (!this.active) return false; this.t = Math.min(1, this.t + Math.max(0, dt) / this.duration);
    const e = easeInOutCubic(this.t); camera.position.lerpVectors(this.fromPos, this.toPos, e);
    camera.quaternion.copy(this.fromQuat).slerp(this.toQuat, e); camera.fov = this.fromFov + (this.toFov - this.fromFov) * e; camera.updateProjectionMatrix();
    if (this.t >= 1) { this.active = false; return true; } return false;
  }
  cancel(): void { this.active = false; }
}
