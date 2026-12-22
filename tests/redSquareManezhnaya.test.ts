import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import * as THREE from 'three';
import { createLandmark } from '../src/world/landmarks.ts';
import { LANDMARKS, isLandmarkExcluded, isLandmarkExcludedNoCollision, pointInExclusionBox } from '../src/data/landmarks.ts';
import {
  HOTEL_MOSKVA_SITE, HOTEL_MOSKVA_FOOTPRINT_WORLD, HOTEL_MOSKVA_EXCLUSION_BOX, HOTEL_HALF_W, HOTEL_HALF_D,
  OKHOTNY_RYAD_SITE, OKHOTNY_RYAD_EXCLUSION_BOX, OKHOTNY_DOME_RADIUS, OKHOTNY_RYAD_APPROX_HEIGHT,
  createHotelMoskva, createOkhotnyRyad,
} from '../src/world/redSquareManezhnaya.ts';
import { latLonToWorld } from '../src/geo/coords.ts';
import { CollisionWorld } from '../src/gameplay/collision.ts';

function bbox(g: THREE.Group): THREE.Box3 { g.updateMatrixWorld(true); return new THREE.Box3().setFromObject(g); }

test('Manezhnaya: Hotel Moskva and Okhotny Ryad dome are registered at their OSM sites', () => {
  const hotel = LANDMARKS.find((l) => l.kind === 'hotelMoskva');
  const dome = LANDMARKS.find((l) => l.kind === 'okhotnyRyad');
  assert.ok(hotel && dome);
  const [hx, hz] = latLonToWorld(hotel!.lat, hotel!.lon);
  assert.ok(Math.hypot(hx - 43.0, hz - (-183.8)) < 1.5, `hotel origin (${hx.toFixed(1)}, ${hz.toFixed(1)})`);
  const [ox, oz] = latLonToWorld(dome!.lat, dome!.lon);
  assert.ok(Math.hypot(ox - (-135.0), oz - (-46.0)) < 1.5, `dome origin (${ox.toFixed(1)}, ${oz.toFixed(1)})`);
  assert.equal(hotel!.heading, 0); assert.equal(dome!.heading, 0);
});

test('Manezhnaya: Hotel Moskva is a detailed 14-storey landmark on the 86 x 184 m footprint', () => {
  const g = createLandmark('hotelMoskva', { seed: 41 });
  const b = bbox(g);
  assert.ok(b.min.x <= -HOTEL_HALF_W - 0.5 && b.max.x >= HOTEL_HALF_W - 0.5, 'covers 86 m width');
  assert.ok(b.min.z <= -HOTEL_HALF_D - 0.5 && b.max.z >= HOTEL_HALF_D - 0.5, 'covers 184 m length');
  assert.ok(b.max.y >= 52 && b.max.y <= 66, `roof/corner-tower peak ${b.max.y.toFixed(1)} m`);
  assert.ok((g.userData.triangles as number) > 15000, 'detailed window/portico geometry');
  assert.ok(g.children.length >= 4 && g.children.length <= 8, 'merged per material');
  const g2 = createHotelMoskva({ seed: 41 });
  assert.equal(g2.userData.triangles, g.userData.triangles, 'deterministic');
  assert.ok(Math.abs(bbox(g2).max.y - b.max.y) < 1e-6);
});

test('Manezhnaya: Okhotny Ryad is a low glazed dome, not a 46 m tower', () => {
  const g = createLandmark('okhotnyRyad', { seed: 42 });
  const b = bbox(g);
  assert.ok(b.max.y > 10 && b.max.y <= OKHOTNY_RYAD_APPROX_HEIGHT + 1.0, `dome height ${b.max.y.toFixed(1)} m (was a 46 m extrusion)`);
  assert.ok(b.max.x - b.min.x > OKHOTNY_DOME_RADIUS * 1.8 && b.max.x - b.min.x < OKHOTNY_DOME_RADIUS * 2.6, 'dome footprint ~60 m');
  assert.ok((g.userData.triangles as number) > 1500, 'glass dome + ribs geometry');
  const g2 = createOkhotnyRyad();
  assert.equal(g2.userData.triangles, g.userData.triangles, 'deterministic');
});

test('Manezhnaya: exclusion boxes replace only the intended OSM buildings and colliders match the models', () => {
  // Exclusion boxes are registered with noCollision and match the module constants.
  const hBox = HOTEL_MOSKVA_EXCLUSION_BOX;
  const oBox = OKHOTNY_RYAD_EXCLUSION_BOX;
  assert.ok(pointInExclusionBox(41, -194, hBox) && pointInExclusionBox(57, -121, hBox), 'hotel #235 + annex #211 excluded');
  assert.ok(pointInExclusionBox(-134, -80, oBox), 'mall #527 centroid excluded');
  assert.equal(isLandmarkExcluded(41, -194), true);
  assert.equal(isLandmarkExcludedNoCollision(41, -194), true);
  assert.equal(isLandmarkExcluded(-134, -80), true);
  assert.equal(isLandmarkExcludedNoCollision(-134, -80), true);
  assert.equal(isLandmarkExcluded(172, 182), false, 'Red Square start is untouched');
  assert.equal(isLandmarkExcluded(100, -50), false, 'neighbouring block is untouched');

  // Inside the boxes in the raw tile data: only the two hotel buildings and the four mall ones.
  const scan = (tx: number, tz: number, box: typeof hBox): number[] => {
    const d = JSON.parse(fs.readFileSync(`public/world/tiles/${tx}_${tz}.json`, 'utf8')) as { buildings: Array<{ p: number[][] }> };
    const ox = tx * 1024, oz = tz * 1024; const hits: number[] = [];
    d.buildings.forEach((b, i) => {
      if (!b.p || !b.p.length) return;
      const mx = b.p.reduce((s, q) => s + q[0], 0) / b.p.length + ox;
      const mz = b.p.reduce((s, q) => s + q[1], 0) / b.p.length + oz;
      if (pointInExclusionBox(mx, mz, box)) hits.push(i);
    });
    return hits;
  };
  assert.deepEqual(scan(0, -1, hBox), [211, 235]);
  assert.deepEqual(scan(-1, -1, oBox), [265, 266, 267, 527]);

  // Colliders: hotel rectangle and dome circle are solid; surrounding pavement is free.
  const col = new CollisionWorld();
  assert.equal(col.isInsideBuilding(43, -184), true, 'inside hotel');
  assert.equal(col.isInsideBuilding(-135, -46), true, 'inside dome plinth');
  assert.equal(col.isInsideBuilding(43, -80), false, 'between hotel and museum is free');
  assert.equal(col.isInsideBuilding(-70, -46), false, 'plaza east of the dome is free');
  assert.equal(col.isInsideBuilding(95, -184), false, 'street east of the hotel is free');
});
