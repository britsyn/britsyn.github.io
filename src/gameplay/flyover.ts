import * as THREE from 'three';
import type { TerrainSampler } from '../world/terrain';
import { latLonToWorld } from '../geo/coords';

/** Slow orbital aerial establishing shot above Red Square, Kremlin and Zaryadye. */
export class CoverFlyover {
  centerX: number; centerZ: number; elapsed = 0; baseAngle = 1.12;
  constructor(lat = 55.75278, lon = 37.62088) {
    const [x, z] = latLonToWorld(lat, lon); this.centerX = x; this.centerZ = z;
  }
  update(dt: number, camera: THREE.PerspectiveCamera, terrain: TerrainSampler): void {
    this.elapsed += dt; const t = this.elapsed;
    const angle = this.baseAngle + Math.sin(t * 0.025) * 0.14 + t * 0.0035;
    const radius = 332 + Math.sin(t * 0.033) * 24;
    const height = 176 + Math.sin(t * 0.045) * 10;
    const cy = terrain.heightAt(this.centerX, this.centerZ);
    camera.position.set(this.centerX + Math.cos(angle) * radius, cy + height, this.centerZ + Math.sin(angle) * radius);
    camera.up.set(0, 1, 0);
    camera.lookAt(this.centerX + 10, cy + 84, this.centerZ - 34);
    if (Math.abs(camera.fov - 48) > 0.01) { camera.fov = 48; camera.updateProjectionMatrix(); }
    camera.updateMatrixWorld();
  }
}
