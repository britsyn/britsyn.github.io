import type { TerrainFile } from '../types';

/** Bilinear SRTM height field, indexed in world metres (x east, z south). */
export class TerrainSampler {
  readonly width: number; readonly height: number;
  readonly minX: number; readonly maxX: number; readonly minZ: number; readonly maxZ: number;
  readonly heights: Float32Array; readonly source: string;
  constructor(f: TerrainFile) {
    this.width = f.width; this.height = f.height;
    this.minX = f.minX; this.maxX = f.maxX; this.minZ = f.minZ; this.maxZ = f.maxZ;
    this.heights = new Float32Array(f.heights);
    this.source = f.source || 'SRTM';
  }
  heightAt(x: number, z: number): number {
    const fx = Math.min(this.width - 1.001, Math.max(0, (x - this.minX) / (this.maxX - this.minX) * (this.width - 1)));
    const fz = Math.min(this.height - 1.001, Math.max(0, (z - this.minZ) / (this.maxZ - this.minZ) * (this.height - 1)));
    const ix = Math.floor(fx), iz = Math.floor(fz);
    const tx = fx - ix, tz = fz - iz;
    const a = this.heights[iz * this.width + ix];
    const b = this.heights[iz * this.width + ix + 1];
    const c = this.heights[(iz + 1) * this.width + ix];
    const d = this.heights[(iz + 1) * this.width + ix + 1];
    return (a + (b - a) * tx) * (1 - tz) + (c + (d - c) * tx) * tz;
  }
  /** Signed rise along a direction (metres per metre); central difference. */
  slopeAt(x: number, z: number, dx: number, dz: number): number {
    const step = 6;
    const h2 = this.heightAt(x + dx * step, z + dz * step);
    const h1 = this.heightAt(x - dx * step, z - dz * step);
    return (h2 - h1) / (step * 2);
  }
}

let activeTerrain: TerrainSampler | null = null;
export function setActiveTerrain(t: TerrainSampler): void { activeTerrain = t; }
export function getActiveTerrain(): TerrainSampler | null { return activeTerrain; }
export function groundAt(x: number, z: number): number {
  return activeTerrain ? activeTerrain.heightAt(x, z) : 0;
}

export async function loadTerrain(url = '/world/terrain.json'): Promise<TerrainSampler> {
  const res = await fetch(url);
  if (!res.ok) throw new Error('Terrain load failed: ' + res.status);
  const json = await res.json() as TerrainFile;
  if (json.v !== 1 || !Array.isArray(json.heights)) throw new Error('Unsupported terrain format');
  const t = new TerrainSampler(json);
  setActiveTerrain(t);
  return t;
}
