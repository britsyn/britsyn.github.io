import test from 'node:test';
import assert from 'node:assert/strict';

import { BicyclePhysics, type DriveControls } from '../src/gameplay/player.ts';
import { CollisionWorld } from '../src/gameplay/collision.ts';
import { TerrainSampler } from '../src/world/terrain.ts';
import { RIDER, TILE_SIZE } from '../src/config.ts';
import type { RawTile, TerrainFile, Vec2 } from '../src/types.ts';

// Everything below uses a synthetic tile far from the Kremlin hull (another hard
// collider baked into CollisionWorld) so the only obstacle is the one we add.
const TX = 5;
const TZ = 5;
const OX = TX * TILE_SIZE;
const OZ = TZ * TILE_SIZE;
const START_X = OX + 300;
const START_Z = OZ + 300;
const DT = 1 / 60;

const IDLE: DriveControls = { throttle: 0, brake: false, back: false, steer: 0, sprint: false };
const THROTTLE: DriveControls = { ...IDLE, throttle: 1 };
const SPRINT: DriveControls = { ...THROTTLE, sprint: true };

// A 60 m x 50 m box in tile-local metres. The world wall sits at OX + 100.
const BUILDING: Vec2[] = [
  [100, 100],
  [160, 100],
  [160, 150],
  [100, 150],
];
const WALL_X = OX + 100;

function makeTile(buildings: Vec2[][] = []): RawTile {
  return {
    v: 1,
    tx: TX,
    tz: TZ,
    size: 1024,
    buildings: buildings.map((p) => ({ p, h: 12, s: 1 })),
    roads: [],
    water: [],
    green: [],
  };
}

function makeCollision(buildings: Vec2[][] = []): CollisionWorld {
  const world = new CollisionWorld();
  world.addTile(makeTile(buildings), TX, TZ);
  return world;
}

/** 2 x 2 synthetic height field. The north edge (minZ) has height `top`, the south edge `bottom`. */
function makeTerrain(top = 0, bottom = 0): TerrainSampler {
  const file: TerrainFile = {
    v: 1,
    width: 2,
    height: 2,
    minX: -20000,
    maxX: 20000,
    minZ: -20000,
    maxZ: 20000,
    heights: [top, top, bottom, bottom],
    base: 0,
    source: 'synthetic-player-test',
  };
  return new TerrainSampler(file);
}

function run(
  physics: BicyclePhysics,
  controls: DriveControls,
  collision: CollisionWorld,
  terrain: TerrainSampler,
  seconds: number,
): void {
  const frames = Math.round(seconds / DT);
  for (let i = 0; i < frames; i++) physics.update(DT, controls, collision, terrain);
}

test('at rest: no input leaves the bicycle stationary', () => {
  const physics = new BicyclePhysics(START_X, START_Z, 0.4);
  const collision = makeCollision();
  const terrain = makeTerrain();
  const start = { ...physics.state };

  for (let i = 0; i < 240; i++) {
    const result = physics.update(DT, IDLE, collision, terrain);
    assert.equal(result.moved, 0);
    assert.equal(result.collided, false);
  }

  assert.equal(physics.state.speed, 0);
  assert.equal(physics.state.x, start.x);
  assert.equal(physics.state.z, start.z);
  assert.equal(physics.state.yaw, start.yaw);
  assert.equal(physics.state.distance, 0);
});

test('throttle accelerates and is capped at cruise; sprint stays below 11.5 m/s', () => {
  const collision = makeCollision();
  const terrain = makeTerrain();

  const cruise = new BicyclePhysics(START_X, START_Z, 0);
  const first = cruise.update(DT, THROTTLE, collision, terrain);
  assert.ok(cruise.state.speed > 0, 'throttle should start accelerating the bicycle');
  assert.ok(first.moved > 0, 'throttling should move the bicycle');
  run(cruise, THROTTLE, collision, terrain, 30);

  assert.ok(cruise.state.speed <= RIDER.maxSpeed + 1e-9, `cruise speed ${cruise.state.speed} exceeds maxSpeed`);
  assert.ok(cruise.state.speed >= RIDER.maxSpeed * 0.9, `cruise speed did not approach maxSpeed: ${cruise.state.speed}`);

  const sprint = new BicyclePhysics(START_X, START_Z, 0);
  run(sprint, SPRINT, collision, terrain, 30);

  assert.ok(sprint.state.speed <= RIDER.sprintSpeed + 1e-9, `sprint speed ${sprint.state.speed} exceeds sprintSpeed`);
  assert.ok(sprint.state.speed < 11.5, `sprint speed ${sprint.state.speed} must stay below 11.5 m/s`);
  assert.ok(sprint.state.speed > cruise.state.speed, 'sprint should be faster than cruise');
});

test('Space brake decelerates the bicycle to 0 and it stays stopped', () => {
  const collision = makeCollision();
  const terrain = makeTerrain();
  const physics = new BicyclePhysics(START_X, START_Z, 0);
  run(physics, THROTTLE, collision, terrain, 2);
  const speedBefore = physics.state.speed;
  assert.ok(speedBefore > 3, 'test setup should reach riding speed');

  const brake: DriveControls = { ...IDLE, brake: true };
  let stoppedAt = -1;
  for (let i = 0; i < 240; i++) {
    const before = physics.state.speed;
    physics.update(DT, brake, collision, terrain);
    assert.ok(physics.state.speed <= before + 1e-9, 'braking must not increase speed');
    assert.ok(physics.state.speed >= 0, 'braking from forward motion must not overshoot into reverse');
    if (physics.state.speed === 0 && stoppedAt < 0) stoppedAt = i;
  }
  assert.ok(stoppedAt >= 0, 'braking should bring speed to 0');
  assert.equal(physics.state.speed, 0);

  const stoppedAtX = physics.state.x;
  const stoppedAtZ = physics.state.z;
  for (let i = 0; i < 60; i++) {
    const result = physics.update(DT, brake, collision, terrain);
    assert.equal(result.moved, 0, 'holding brake at 0 must not creep forward');
  }
  assert.equal(physics.state.x, stoppedAtX);
  assert.equal(physics.state.z, stoppedAtZ);
});

test('steering: positive steer turns yaw left after speed builds', () => {
  const collision = makeCollision();
  const terrain = makeTerrain();
  const physics = new BicyclePhysics(START_X, START_Z, 0);
  run(physics, THROTTLE, collision, terrain, 2);
  assert.ok(physics.state.speed > 1, 'bicycle needs speed before steering');

  const yawBefore = physics.state.yaw;
  const xBefore = physics.state.x;
  for (let i = 0; i < 45; i++) {
    physics.update(DT, { ...THROTTLE, steer: 1 }, collision, terrain);
  }

  assert.ok(physics.state.yaw > yawBefore + 0.05, 'positive steer should increase yaw');
  // x east, z south; yaw 0 faces north. Increasing yaw swings the forward vector west (-x),
  // which is a left turn in this coordinate system.
  assert.ok(-Math.sin(physics.state.yaw) < 0, 'increased yaw should point the bicycle west/left');
  assert.ok(physics.state.x < xBefore, 'a left turn from north should move the bicycle toward -x');
});

test('uphill slope reduces acceleration compared with flat ground', () => {
  const collision = makeCollision();
  const flat = makeTerrain(0, 0);
  const uphill = makeTerrain(2000, 0); // rises toward the north; yaw 0 faces north

  const flatBike = new BicyclePhysics(START_X, START_Z, 0);
  const uphillBike = new BicyclePhysics(START_X, START_Z, 0);
  const flatResult = flatBike.update(DT, THROTTLE, collision, flat);
  const uphillResult = uphillBike.update(DT, THROTTLE, collision, uphill);

  assert.equal(flatResult.slope, 0);
  assert.ok(uphillResult.slope > 0.01, `slope should be positive uphill, got ${uphillResult.slope}`);

  run(flatBike, THROTTLE, collision, flat, 1.5);
  run(uphillBike, THROTTLE, collision, uphill, 1.5);
  assert.ok(
    uphillBike.state.speed < flatBike.state.speed - 0.25,
    `uphill ${uphillBike.state.speed} should be slower than flat ${flatBike.state.speed}`,
  );
});

test('slide response reduces speed but never enters the building', () => {
  const collision = makeCollision([BUILDING]);
  const terrain = makeTerrain();
  // Start west of the wall at mid-height, heading north-east into it (yaw = -PI/4).
  const physics = new BicyclePhysics(WALL_X - 12, OZ + 125, -Math.PI / 4);

  let hitFrame = -1;
  let speedBeforeHit = 0;
  let zAtHit = 0;
  for (let i = 0; i < 600 && hitFrame < 0; i++) {
    const before = physics.state.speed;
    const result = physics.update(DT, THROTTLE, collision, terrain);
    assert.equal(
      collision.isBlocked(physics.state.x, physics.state.z, RIDER.radius),
      false,
      `bicycle entered a blocked cell at frame ${i}`,
    );
    if (result.collided) {
      hitFrame = i;
      speedBeforeHit = before;
      zAtHit = physics.state.z;
    }
  }

  assert.ok(hitFrame >= 0, 'the angled approach should hit the building wall');
  assert.ok(physics.state.speed < speedBeforeHit, 'a wall hit should reduce speed');
  assert.ok(physics.state.x <= WALL_X - RIDER.radius + 1e-6, 'bicycle must not cross the wall');

  // Keep pedalling while against the wall: it should slide along the free z axis, not stall outright.
  for (let i = 0; i < 60; i++) {
    physics.update(DT, THROTTLE, collision, terrain);
    assert.equal(
      collision.isBlocked(physics.state.x, physics.state.z, RIDER.radius),
      false,
      'sliding must keep the bicycle out of the building',
    );
    assert.ok(physics.state.x <= WALL_X - RIDER.radius + 1e-6);
  }
  assert.ok(physics.state.z < zAtHit, 'slide response should move the bicycle along the wall');
  assert.equal(collision.isInsideBuilding(physics.state.x, physics.state.z, RIDER.radius), false);
});

test('recover finds a free point from a blocked pose', () => {
  const collision = makeCollision([BUILDING]);
  const physics = new BicyclePhysics();
  physics.teleport(OX + 130, OZ + 125, 1.25); // deep inside the building footprint
  assert.equal(collision.isBlocked(physics.state.x, physics.state.z, 0.65), true);

  const recovered = physics.recover(collision);
  assert.equal(recovered, true);
  assert.equal(collision.isBlocked(physics.state.x, physics.state.z, 0.65), false);
  assert.equal(physics.state.speed, 0);
  assert.ok(Math.hypot(physics.state.x - (OX + 130), physics.state.z - (OZ + 125)) <= 120);
});

test('coasting: releasing throttle slows the bicycle without an instant stop, then it stops', () => {
  const collision = makeCollision();
  const terrain = makeTerrain();
  const physics = new BicyclePhysics(START_X, START_Z, 0);
  run(physics, THROTTLE, collision, terrain, 2);
  const coastStart = physics.state.speed;
  const distanceStart = physics.state.distance;
  assert.ok(coastStart > 3);

  run(physics, IDLE, collision, terrain, 1);
  assert.ok(physics.state.speed < coastStart, 'coasting must reduce speed');
  assert.ok(physics.state.speed > 0, 'coasting must not stop the bicycle instantly');
  assert.ok(physics.state.distance > distanceStart, 'coasting still covers ground');

  run(physics, IDLE, collision, terrain, 60);
  assert.equal(physics.state.speed, 0, 'rolling resistance and drag should eventually stop the bike');
});

test('dt is clamped: huge frames match 0.05 s and tiny frames match 0.001 s', () => {
  const collision = makeCollision();
  const terrain = makeTerrain();
  const huge = new BicyclePhysics(START_X, START_Z, 0);
  const capped = new BicyclePhysics(START_X, START_Z, 0);
  huge.update(120, THROTTLE, collision, terrain);
  capped.update(0.05, THROTTLE, collision, terrain);
  assert.deepEqual(huge.state, capped.state, 'dt above 0.05 should be clamped to 0.05');

  const zero = new BicyclePhysics(START_X, START_Z, 0);
  const tiny = new BicyclePhysics(START_X, START_Z, 0);
  zero.update(0, THROTTLE, collision, terrain);
  tiny.update(0.0001, THROTTLE, collision, terrain);
  assert.equal(zero.state.speed, tiny.state.speed, 'dt below 0.001 should be clamped to 0.001');
  assert.ok(zero.state.speed > 0, 'even a zero-dt frame must still advance by the 0.001 s floor');
});

