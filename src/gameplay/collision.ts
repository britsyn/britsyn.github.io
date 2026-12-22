import type { RawPolygon, RawRoad, RawTile, Vec2 } from '../types';
import { TILE_SIZE } from '../config';
import { KREMLIN_HULL_WORLD, isLandmarkExcludedNoCollision, MUSEUM_FOOTPRINT_WORLD, LANDMARK_COLLIDERS, LANDMARK_COLLIDER_SKIP_NAMES } from '../data/landmarks';
import { RED_SQUARE_SOUTH_COLLIDERS, isRedSquareSouthReplacedBuilding } from '../world/redSquareSouth';
import { HOTEL_MOSKVA_FOOTPRINT_WORLD, OKHOTNY_RYAD_FOOTPRINT_WORLD } from '../world/redSquareManezhnaya';
import { MOSCOW_CITY_COLLIDERS } from '../world/moscowCity';

const CELL = 64;
const GRID = 16;

export interface BuildingCollider { p: Vec2[]; minX: number; minZ: number; maxX: number; maxZ: number; }
export interface BridgeSeg { ax: number; az: number; bx: number; bz: number; w: number; }

export interface CollisionTile {
  key: string; tx: number; tz: number; ox: number; oz: number;
  buildings: BuildingCollider[]; grid: number[][]; water: RawPolygon[]; waterBoxes: number[][]; bridges: BridgeSeg[];
}

export function pointInPolygon(x: number, z: number, poly: Vec2[]): boolean {
  let inside = false;
  for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) {
    const xi = poly[i][0], zi = poly[i][1], xj = poly[j][0], zj = poly[j][1];
    if ((zi > z) !== (zj > z) && x < ((xj - xi) * (z - zi)) / (zj - zi) + xi) inside = !inside;
  }
  return inside;
}

function distPointSeg(px: number, pz: number, ax: number, az: number, bx: number, bz: number): number {
  const dx = bx - ax, dz = bz - az; const l2 = dx * dx + dz * dz; if (l2 < 1e-9) return Math.hypot(px - ax, pz - az);
  let t = ((px - ax) * dx + (pz - az) * dz) / l2; t = Math.max(0, Math.min(1, t));
  return Math.hypot(px - (ax + dx * t), pz - (az + dz * t));
}

export function circleIntersectsPolygon(cx: number, cz: number, r: number, poly: Vec2[]): boolean {
  if (pointInPolygon(cx, cz, poly)) return true;
  for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) {
    if (distPointSeg(cx, cz, poly[j][0], poly[j][1], poly[i][0], poly[i][1]) < r) return true;
  }
  return false;
}

export class CollisionWorld {
  readonly tiles = new Map<string, CollisionTile>();
  /** All loaded tiles plus optional hard world borders and landmark colliders. */
  private extraPolys: Vec2[][] = [KREMLIN_HULL_WORLD, MUSEUM_FOOTPRINT_WORLD, HOTEL_MOSKVA_FOOTPRINT_WORLD, OKHOTNY_RYAD_FOOTPRINT_WORLD, ...RED_SQUARE_SOUTH_COLLIDERS, ...LANDMARK_COLLIDERS, ...MOSCOW_CITY_COLLIDERS];
  private extraBoxes = this.extraPolys.flat().reduce((a, p) => [Math.min(a[0], p[0]), Math.min(a[1], p[1]), Math.max(a[2], p[0]), Math.max(a[3], p[1])], [Infinity, Infinity, -Infinity, -Infinity]);

  addTile(tile: RawTile, tx: number, tz: number): CollisionTile {
    const key = tx + '_' + tz; const existing = this.tiles.get(key); if (existing) return existing;
    const ox = tx * TILE_SIZE, oz = tz * TILE_SIZE;
    const grid: number[][] = Array.from({ length: GRID * GRID }, () => []);
    const buildings: BuildingCollider[] = [];
    for (const b of tile.buildings) {
      if (!b.p || b.p.length < 3) continue;
      // Buildings with passable arches are replaced by explicit landmark colliders.
      if (b.n && LANDMARK_COLLIDER_SKIP_NAMES.has(b.n)) continue;
      let minX = Infinity, minZ = Infinity, maxX = -Infinity, maxZ = -Infinity, sx = 0, sz = 0;
      for (const p of b.p) { const x = p[0] + ox, z = p[1] + oz; if (x < minX) minX = x; if (x > maxX) maxX = x; if (z < minZ) minZ = z; if (z > maxZ) maxZ = z; sx += x; sz += z; }
      // Excluded OSM placeholders leave no invisible collider.
      if (isLandmarkExcludedNoCollision(sx / b.p.length, sz / b.p.length)) continue;
      // The detailed Red Square models replace these OSM extrusions; skip their coarse colliders.
      if (isRedSquareSouthReplacedBuilding((minX + maxX) / 2, (minZ + maxZ) / 2)) continue;
      const idx = buildings.length;
      buildings.push({ p: b.p.map(p => [p[0] + ox, p[1] + oz] as Vec2), minX, minZ, maxX, maxZ });
      const c0 = Math.max(0, Math.floor((minX - ox) / CELL)), c1 = Math.min(GRID - 1, Math.floor((maxX - ox) / CELL));
      const r0 = Math.max(0, Math.floor((minZ - oz) / CELL)), r1 = Math.min(GRID - 1, Math.floor((maxZ - oz) / CELL));
      for (let r = r0; r <= r1; r++) for (let c = c0; c <= c1; c++) grid[r * GRID + c].push(idx);
    }
    const water: RawPolygon[] = tile.water.map(w => ({ o: w.o.map(p => [p[0] + ox, p[1] + oz] as Vec2), h: w.h }));
    const waterBoxes = water.map(w => { let a = [Infinity, Infinity, -Infinity, -Infinity]; for (const p of w.o) { if (p[0] < a[0]) a[0] = p[0]; if (p[1] < a[1]) a[1] = p[1]; if (p[0] > a[2]) a[2] = p[0]; if (p[1] > a[3]) a[3] = p[1]; } return a; });
    const bridges: BridgeSeg[] = [];
    for (const road of tile.roads as RawRoad[]) {
      if (!road.b) continue; const w = Math.max(2, road.w || 4);
      for (let i = 0; i < road.p.length - 1; i++) bridges.push({ ax: road.p[i][0] + ox, az: road.p[i][1] + oz, bx: road.p[i + 1][0] + ox, bz: road.p[i + 1][1] + oz, w });
    }
    const ct: CollisionTile = { key, tx, tz, ox, oz, buildings, grid, water, waterBoxes, bridges };
    this.tiles.set(key, ct); return ct;
  }

  removeTile(tx: number, tz: number): void { this.tiles.delete(tx + '_' + tz); }

  private tileAt(x: number, z: number): CollisionTile | undefined {
    return this.tiles.get(Math.floor(x / TILE_SIZE) + '_' + Math.floor(z / TILE_SIZE));
  }

  isInsideBuilding(x: number, z: number, r = 0.45): boolean {
    if (x >= this.extraBoxes[0] - r && x <= this.extraBoxes[2] + r && z >= this.extraBoxes[1] - r && z <= this.extraBoxes[3] + r) {
      for (const p of this.extraPolys) if (circleIntersectsPolygon(x, z, r, p)) return true;
    }
    // A circle can straddle a tile seam: scan every loaded tile whose rect it touches (bug 094-01).
    const tx0 = Math.floor((x - r) / TILE_SIZE), tx1 = Math.floor((x + r) / TILE_SIZE);
    const tz0 = Math.floor((z - r) / TILE_SIZE), tz1 = Math.floor((z + r) / TILE_SIZE);
    for (let tx = tx0; tx <= tx1; tx++) for (let tz = tz0; tz <= tz1; tz++) {
      const t = this.tiles.get(tx + '_' + tz); if (!t) continue;
      const seen = new Set<number>();
      const c0 = Math.max(0, Math.floor((x - r - t.ox) / CELL)), c1 = Math.min(GRID - 1, Math.floor((x + r - t.ox) / CELL));
      const r0 = Math.max(0, Math.floor((z - r - t.oz) / CELL)), r1 = Math.min(GRID - 1, Math.floor((z + r - t.oz) / CELL));
      for (let rz = r0; rz <= r1; rz++) for (let cx = c0; cx <= c1; cx++) {
        const cell = t.grid[rz * GRID + cx]; if (!cell) continue;
        for (const idx of cell) { if (seen.has(idx)) continue; seen.add(idx); const b = t.buildings[idx]; if (x + r < b.minX || x - r > b.maxX || z + r < b.minZ || z - r > b.maxZ) continue; if (circleIntersectsPolygon(x, z, r, b.p)) return true; }
      }
    }
    return false;
  }

  isWaterAt(x: number, z: number, r = 0): boolean {
    const tx = Math.floor(x / TILE_SIZE), tz = Math.floor(z / TILE_SIZE);
    const near: CollisionTile[] = [];
    for (let dx = -1; dx <= 1; dx++) for (let dz = -1; dz <= 1; dz++) { const t = this.tiles.get((tx + dx) + '_' + (tz + dz)); if (t) near.push(t); }
    for (const t of near) for (let i = 0; i < t.water.length; i++) {
      const w = t.water[i], bb = t.waterBoxes[i];
      if (x + r < bb[0] || x - r > bb[2] || z + r < bb[1] || z - r > bb[3]) continue;
      // Water polygons are non-convex; wet if the footprint enters the outer ring and is not fully on an island hole.
      const wet = r > 0 ? circleIntersectsPolygon(x, z, r, w.o) : pointInPolygon(x, z, w.o);
      if (wet) {
        let inHole = false; for (const h of w.h || []) if (r > 0 ? circleIntersectsPolygon(x, z, r, h) : pointInPolygon(x, z, h)) { inHole = true; break; }
        if (!inHole) return true;
      }
    }
    return false;
  }

  isOnBridge(x: number, z: number): boolean {
    for (const t of this.tiles.values()) {
      if (Math.abs(t.ox - x) > TILE_SIZE * 2 || Math.abs(t.oz - z) > TILE_SIZE * 2) continue;
      for (const b of t.bridges) {
        if (x < Math.min(b.ax, b.bx) - b.w * 2 || x > Math.max(b.ax, b.bx) + b.w * 2 || z < Math.min(b.az, b.bz) - b.w * 2 || z > Math.max(b.az, b.bz) + b.w * 2) continue;
        if (distPointSeg(x, z, b.ax, b.az, b.bx, b.bz) <= b.w / 2 + 1.4) return true;
      }
    }
    return false;
  }

  isBlocked(x: number, z: number, r = 0.45): boolean {
    if (this.isInsideBuilding(x, z, r)) return true;
    if (this.isWaterAt(x, z, r) && !this.isOnBridge(x, z)) return true;
    return false;
  }

  /** Move with simple per-axis sliding. Player code substeps the call. */
  slide(x: number, z: number, dx: number, dz: number, r = 0.45): { x: number; z: number; hit: boolean } {
    const nx = x + dx, nz = z + dz;
    if (!this.isBlocked(nx, nz, r)) return { x: nx, z: nz, hit: false };
    if (!this.isBlocked(nx, z, r)) return { x: nx, z, hit: true };
    if (!this.isBlocked(x, nz, r)) return { x, z: nz, hit: true };
    return { x, z, hit: true };
  }

  /** Search outward for a free location. Used by teleport and the R recovery key. */
  findNearestFree(x: number, z: number, maxRadius = 120, r = 0.55): [number, number] | null {
    if (!this.isBlocked(x, z, r)) return [x, z];
    const step = 2.5, angles = 20;
    for (let rad = step; rad <= maxRadius; rad += step) {
      const offset = (rad * 1.7) % (Math.PI * 2 / angles);
      for (let k = 0; k < angles; k++) {
        const a = offset + k * Math.PI * 2 / angles; const nx = x + Math.cos(a) * rad, nz = z + Math.sin(a) * rad;
        if (!this.isBlocked(nx, nz, r)) {
          // Prefer a spot that is not on a bridge edge or deep in water; already excluded by isBlocked.
          return [nx, nz];
        }
      }
    }
    return null;
  }
}
