// BIKE MOSCOW global conventions. Units: metres. X east, Z south, Y up.
export const ORIGIN = { lat: 55.7558, lon: 37.6173 } as const;
export const TILE_SIZE = 1024;
export const STREAM_RADIUS = 2;
export const STREAM_KEEP_RADIUS = 3;
export const RIDER = {
  eyeHeight: 1.68,
  thirdEyeHeight: 2.25,
  radius: 0.48,
  maxSpeed: 7.6,
  sprintSpeed: 11.2,
  acceleration: 3.5,
  braking: 8.5,
  drag: 0.018,
  rolling: 0.16,
  turnRate: 1.9,
} as const;
export const QUALITY = { pixelRatioCap: 2, viewDistance: 1300 } as const;
export const URL_KEYS = { lat: 'lat', lon: 'lon', heading: 'h', view: 'view' } as const;
export const COLORS = {
  ink: '#10241d', cream: '#f6efdc', gold: '#f3cf6b', skyTop: '#4d86b9', skyHorizon: '#f0d5ac',
  fog: '#cfdad9', sun: '#ffe1a3', river: '#3f7387', foliage: '#5c7e47',
} as const;
export const WORLD_ATTRIBUTION = '© OpenStreetMap contributors · ODbL · SRTM/NASA';

