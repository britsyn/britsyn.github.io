import { test } from 'node:test';
import assert from 'node:assert/strict';

import {
  M_PER_DEG_LAT,
  M_PER_DEG_LON,
  haversine,
  latLonToWorld,
  tileName,
  tileOf,
  tileOrigin,
  worldToLatLon,
} from '../src/geo/coords.ts';
import { ORIGIN, TILE_SIZE } from '../src/config.ts';

const EARTH_RADIUS = 6371008.8;
const RAD = Math.PI / 180;
const METRE_TOLERANCE = 1e-6;

function assertClose(actual: number, expected: number, tolerance: number, message?: string): void {
  assert.ok(
    Math.abs(actual - expected) <= tolerance,
    message ?? `expected ${actual} to be within ${tolerance} of ${expected}`,
  );
}

test('ORIGIN is the local tangent-plane origin', () => {
  const atOrigin = latLonToWorld(ORIGIN.lat, ORIGIN.lon);
  assert.equal(atOrigin[0], 0);
  assert.ok(atOrigin[1] === 0, 'z at ORIGIN must be zero (may be -0)');
  assert.deepEqual(worldToLatLon(0, 0), { lat: ORIGIN.lat, lon: ORIGIN.lon });
  assert.equal(ORIGIN.lat, 55.7558);
  assert.equal(ORIGIN.lon, 37.6173);
});

test('tangent-plane scale uses the documented Earth radius and origin latitude', () => {
  assertClose(M_PER_DEG_LAT, EARTH_RADIUS * RAD, 1e-9);
  assertClose(M_PER_DEG_LON, EARTH_RADIUS * RAD * Math.cos(ORIGIN.lat * RAD), 1e-9);
  assert.ok(M_PER_DEG_LON < M_PER_DEG_LAT, 'longitude degrees contract at Moscow latitude');
});

test('cardinal signs: east is +x and north is negative z', () => {
  const north = latLonToWorld(ORIGIN.lat + 1, ORIGIN.lon);
  const south = latLonToWorld(ORIGIN.lat - 1, ORIGIN.lon);
  const east = latLonToWorld(ORIGIN.lat, ORIGIN.lon + 1);
  const west = latLonToWorld(ORIGIN.lat, ORIGIN.lon - 1);

  assert.ok(north[1] < 0, 'north must map to negative z');
  assert.ok(south[1] > 0, 'south must map to positive z');
  assert.ok(east[0] > 0, 'east must map to positive x');
  assert.ok(west[0] < 0, 'west must map to negative x');

  assertClose(north[1], -M_PER_DEG_LAT, 1e-9);
  assertClose(east[0], M_PER_DEG_LON, 1e-9);
  assert.equal(north[0], 0);
  assert.equal(south[0], 0);
  assert.ok(east[1] === 0);
  assert.ok(west[1] === 0);
});

test('haversine matches known great-circle distances on the sphere', () => {
  assert.equal(haversine(ORIGIN.lat, ORIGIN.lon, ORIGIN.lat, ORIGIN.lon), 0);
  assertClose(haversine(0, 0, 0, 1), EARTH_RADIUS * RAD, 1e-6);
  assertClose(haversine(0, 0, 1, 0), EARTH_RADIUS * RAD, 1e-6);
  assertClose(haversine(0, 0, 90, 0), EARTH_RADIUS * Math.PI / 2, 1e-6);
  assertClose(haversine(0, 0, 0, 180), EARTH_RADIUS * Math.PI, 1e-6);
  assertClose(haversine(55.7558, 37.6173, 59.9311, 30.3609), 631740.82, 0.01);
});

test('haversine is symmetric for Moscow-area points', () => {
  const a = { lat: 55.7558, lon: 37.6173 };
  const b = { lat: 55.7525, lon: 37.6231 };
  const forward = haversine(a.lat, a.lon, b.lat, b.lon);
  const backward = haversine(b.lat, b.lon, a.lat, a.lon);
  assertClose(forward, backward, 1e-9);
  assertClose(forward, 516.1078935894951, 1e-9);
});

test('lat/lon round trip at ±20 km is under 1e-6 m', () => {
  const offsets: [number, number][] = [
    [20000, 0], [-20000, 0], [0, 20000], [0, -20000],
    [20000, 20000], [20000, -20000], [-20000, 20000], [-20000, -20000],
  ];
  for (const [x, z] of offsets) {
    const { lat, lon } = worldToLatLon(x, z);
    const back = latLonToWorld(lat, lon);
    const error = Math.hypot(back[0] - x, back[1] - z);
    assert.ok(error < METRE_TOLERANCE, `world round trip error at (${x}, ${z}) is ${error} m`);
  }
  for (const [dLat, dLon] of [[0.18, 0], [-0.18, 0], [0, 0.3], [0, -0.3], [0.18, 0.3], [-0.18, -0.3]]) {
    const lat = ORIGIN.lat + dLat;
    const lon = ORIGIN.lon + dLon;
    const world = latLonToWorld(lat, lon);
    const back = worldToLatLon(world[0], world[1]);
    const error = Math.hypot((back.lat - lat) * M_PER_DEG_LAT, (back.lon - lon) * M_PER_DEG_LON);
    assert.ok(error < METRE_TOLERANCE, `lat/lon round trip error at (${lat}, ${lon}) is ${error} m`);
  }
});

test('tileOf uses floor semantics on tile boundaries', () => {
  assert.deepEqual(tileOf(0, 0), [0, 0]);
  assert.deepEqual(tileOf(TILE_SIZE - 0.001, TILE_SIZE - 0.001), [0, 0]);
  assert.deepEqual(tileOf(TILE_SIZE, 0), [1, 0]);
  assert.deepEqual(tileOf(0, TILE_SIZE), [0, 1]);
  assert.deepEqual(tileOf(-Number.EPSILON, 0), [-1, 0]);
  assert.deepEqual(tileOf(-TILE_SIZE, -TILE_SIZE), [-1, -1]);
  assert.deepEqual(tileOf(-TILE_SIZE - 0.001, TILE_SIZE * 2), [-2, 2]);
  assert.notDeepEqual(tileOf(-1, -1), [0, 0], 'negative coordinates must floor, not truncate');
});

test('tileOrigin is deterministic and inverted by tileOf', () => {
  assert.deepEqual(tileOrigin(0, 0), [0, 0]);
  assert.deepEqual(tileOrigin(2, -3), [2 * TILE_SIZE, -3 * TILE_SIZE]);
  assert.deepEqual(tileOrigin(2, -3), tileOrigin(2, -3));
  for (const [tx, tz] of [[0, 0], [1, 1], [-1, -1], [7, -12], [-300, 41]]) {
    const origin = tileOrigin(tx, tz);
    assert.deepEqual(tileOf(origin[0], origin[1]), [tx, tz]);
  }
});

test('tileName is the deterministic tx_tz key', () => {
  assert.equal(tileName(0, 0), '0_0');
  assert.equal(tileName(12, 3), '12_3');
  assert.equal(tileName(-1, -1), '-1_-1');
  assert.equal(tileName(1024, -2048), '1024_-2048');
  assert.equal(tileName(1, 2), tileName(1, 2));
  assert.notEqual(tileName(1, 2), tileName(2, 1));
});
