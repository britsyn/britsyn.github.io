import * as THREE from 'three';
import type { TerrainSampler } from '../world/terrain';
import { latLonToWorld } from '../geo/coords';

/** Slow orbital aerial establishing shot above Red Square, Kremlin and Zaryadye. */
export class CoverFlyover {
  centerX: number; centerZ: number; elapsed = 0; baseAngle = 1.14;
  constructor(lat = 55.75215, lon = 37.6210) {
    const [x, z] = latLonToWorld(lat, lon); this.centerX = x; this.centerZ = z;
  }
  update(dt: number, camera: THREE.PerspectiveCamera, terrain: TerrainSampler): void {
    this.elapsed += dt; const t = this.elapsed;
    const angle = this.baseAngle + Math.sin(t * 0.025) * 0.16 + t * 0.004;
    const radius = 410 + Math.sin(t * 0.033) * 46;
    const height = 245 + Math.sin(t * 0.045) * 18;
    const cy = terrain.heightAt(this.centerX, this.centerZ);
    camera.position.set(this.centerX + Math.cos(angle) * radius, cy + height, this.centerZ + Math.sin(angle) * radius);
    camera.up.set(0, 1, 0);
    camera.lookAt(this.centerX + 8, cy + 26, this.centerZ - 24);
    if (Math.abs(camera.fov - 49) > 0.01) { camera.fov = 49; camera.updateProjectionMatrix(); }
    camera.updateMatrixWorld();
  }
}
