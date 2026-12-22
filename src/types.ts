export type Vec2 = [number, number];
export interface RawBuilding { p: Vec2[]; h: number; s: number; n?: string }
export interface RawRoad { p: Vec2[]; c: number; w: number; n?: string; b?: 1 }
export interface RawPolygon { o: Vec2[]; h?: Vec2[][]; k?: number }
export interface RawTile {
  v: 1; tx: number; tz: number; size: 1024;
  buildings: RawBuilding[]; roads: RawRoad[]; water: RawPolygon[]; green: RawPolygon[];
  trees?: [number, number, number][];
}
export interface TerrainFile {
  v: 1; width: number; height: number; minX: number; minZ: number; maxX: number; maxZ: number;
  heights: number[]; base: number; source: string;
}
export interface SearchItem { n: string; k: string; lat: number; lon: number; t?: string }
export interface SearchFile { v: 1; items: SearchItem[] }
export interface WorldManifest {
  v: 1; name: string; generated: string; tileSize: number;
  coverage: { minLat: number; maxLat: number; minLon: number; maxLon: number; note: string };
  tiles: { tx: number; tz: number; buildings: number; roads: number; bytes: number }[];
  extent?: { minX: number; minZ: number; maxX: number; maxZ: number };
  counts: Record<string, number>; attribution: string; license: string;
  landmarkExclusions?: { id: string; lat: number; lon: number; radius: number }[];
}
export interface LandmarkDef {
  id: string; kind: LandmarkKind; ru: string; en: string; lat: number; lon: number;
  heading?: number; scale?: number; spawn?: [number, number]; seed?: number;
  blurb: string; era: string; exclusion?: number;
}
export type LandmarkKind =
  | 'saintBasil' | 'kremlin' | 'gum' | 'historicalMuseum' | 'christSaviour' | 'bolshoi'
  | 'msu' | 'moscowCity' | 'vdnkh' | 'ostankino' | 'sevenSisters' | 'luzhniki' | 'zaryadye' | 'genericChurch'
  | 'kazanCathedral' | 'resurrectionGates' | 'iberianChapel'
  | 'leninMausoleum' | 'lobnoyeMesto' | 'mininPozharsky' | 'middleRows'
  | 'hotelMoskva' | 'okhotnyRyad' | 'manege';
export type ViewMode = 'first' | 'third';
export type AppMode = 'loading' | 'cover' | 'landing' | 'ride';
export interface PlaceDef { id: string; ru: string; en: string; lat: number; lon: number; heading: number; blurb: string }

