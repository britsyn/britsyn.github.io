import { ORIGIN, TILE_SIZE } from '../config';
import type { Vec2 } from '../types';

const R = 6371008.8;
const RAD = Math.PI / 180;
export const M_PER_DEG_LAT = R * RAD;
export const M_PER_DEG_LON = R * RAD * Math.cos(ORIGIN.lat * RAD);

/** Local tangent plane: x east, z south, metres. */
export function latLonToWorld(lat: number, lon: number): Vec2 {
  return [(lon - ORIGIN.lon) * M_PER_DEG_LON, -(lat - ORIGIN.lat) * M_PER_DEG_LAT];
}
export function worldToLatLon(x: number, z: number): { lat: number; lon: number } {
  return { lat: ORIGIN.lat - z / M_PER_DEG_LAT, lon: ORIGIN.lon + x / M_PER_DEG_LON };
}
export function tileOf(x: number, z: number): [number, number] {
  return [Math.floor(x / TILE_SIZE), Math.floor(z / TILE_SIZE)];
}
export function tileName(tx: number, tz: number): string { return tx + '_' + tz; }
export function tileOrigin(tx: number, tz: number): [number, number] { return [tx * TILE_SIZE, tz * TILE_SIZE]; }

/** Known-distance sanity check used by tests. */
export function haversine(aLat: number, aLon: number, bLat: number, bLon: number): number {
  const dLat = (bLat - aLat) * RAD, dLon = (bLon - aLon) * RAD;
  const s = Math.sin(dLat / 2) ** 2 + Math.cos(aLat * RAD) * Math.cos(bLat * RAD) * Math.sin(dLon / 2) ** 2;
  return 2 * R * Math.asin(Math.sqrt(s));
}

