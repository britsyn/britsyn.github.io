// BIKE MOSCOW — procedural bicycle + rider model (agent 066).
// Forward is local -Z. Root origin is the ground-contact centre between the wheels.
// Everything is generated in code: no textures, no model files, no external assets.
import * as THREE from 'three';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import { COLORS, RIDER } from '../config';

export interface BikeRig {
  root: THREE.Group;
  /** Positive angles turn the front assembly toward local -X (left when looking down -Z). */
  setSteer(angleRad: number): void;
  /** distanceM is the total distance rolled forward; wheel angles are derived from it. */
  setWheelSpin(distanceM: number): void;
  /** power01 drives cadence; speed (m/s) sets cadence. Safe to call every frame. */
  setPedaling(power01: number, speed: number): void;
  setVisibleRider?(visible: boolean): void;
  dispose(): void;
}

/** Read-only proportions, also copied into root.userData. */
export const BIKE_MODEL_SPEC = {
  wheelRadius: 0.34,
  wheelbase: 1.05,
  handlebarWidth: 0.7,
  eyeHeight: RIDER.eyeHeight,
  forward: '-Z',
} as const;

const TWO_PI = Math.PI * 2;
const WHEEL_RADIUS = BIKE_MODEL_SPEC.wheelRadius;
const WHEELBASE = BIKE_MODEL_SPEC.wheelbase;
const HALF_BASE = WHEELBASE / 2;
const AXLE_Y = WHEEL_RADIUS;
const FRONT_AXLE = new THREE.Vector3(0, AXLE_Y, -HALF_BASE);
const REAR_AXLE = new THREE.Vector3(0, AXLE_Y, HALF_BASE);
const BB = new THREE.Vector3(0, 0.285, 0.085);
const SEAT_TOP = new THREE.Vector3(0, 0.8, 0.285);
const SEAT_DIR = new THREE.Vector3().subVectors(SEAT_TOP, BB).normalize();
const SEAT_POST_TOP = SEAT_TOP.clone().addScaledVector(SEAT_DIR, 0.16);
const HEAD_TOP = new THREE.Vector3(0, 0.955, -0.285);
const HEAD_BOTTOM = new THREE.Vector3(0, 0.8, -0.34);
const STEER_AXIS = new THREE.Vector3().subVectors(HEAD_TOP, HEAD_BOTTOM).normalize();
const FRONT_AXLE_LOCAL = new THREE.Vector3().subVectors(FRONT_AXLE, HEAD_TOP);
const CRANK_LENGTH = 0.17;
const CRANK_ARM_X = 0.068;
const PEDAL_X = 0.12;
const CHAIN_X = 0.052;
const GEAR_RATIO = 2.2;
const INITIAL_CRANK_ANGLE = 0.55;
const THIGH_LENGTH = 0.445;
const SHIN_LENGTH = 0.445;
const UPPER_ARM_LENGTH = 0.3;
const FOREARM_LENGTH = 0.3;

function createMaterials() {
  const std = (
    color: THREE.ColorRepresentation,
    roughness: number,
    metalness = 0,
    extra: THREE.MeshStandardMaterialParameters = {},
  ): THREE.MeshStandardMaterial =>
    new THREE.MeshStandardMaterial({ color, roughness, metalness, flatShading: true, ...extra });

  return {
    frame: std('#1f4a3a', 0.48, 0.35),
    cream: std(COLORS.cream, 0.62, 0.05),
    steel: std('#bfc5c2', 0.32, 0.8),
    darkSteel: std('#3e4444', 0.45, 0.65),
    rubber: std('#151a19', 0.96),
    leather: std('#7b4b2d', 0.8),
    gold: std(COLORS.gold, 0.3, 0.75),
    lamp: std('#fff6d8', 0.2, 0, {
      emissive: new THREE.Color('#ffd77a'),
      emissiveIntensity: 1.25,
    }),
    tailLight: std('#b43a31', 0.4, 0.1, {
      emissive: new THREE.Color('#9b1f18'),
      emissiveIntensity: 0.75,
    }),
    reflector: std('#ffb238', 0.35, 0, {
      emissive: new THREE.Color('#b06c12'),
      emissiveIntensity: 0.7,
    }),
    coat: std(COLORS.ink, 0.82),
    cloth: std('#e7dac0', 0.85),
    skin: std('#c68e6d', 0.82),
    hair: std('#2d231d', 0.85),
    trousers: std('#2d3a43', 0.88),
    shoes: std('#6b482c', 0.82),
    glove: std('#1d2826', 0.8),
    helmet: std(COLORS.cream, 0.55, 0.02),
  };
}

export function createBikeRig(): BikeRig {
  const root = new THREE.Group();
  root.name = 'bike-rig';
  const mats = createMaterials();

  // ----------------------------------------------------------------- primitives
  const unitTube = new THREE.CylinderGeometry(1, 1, 1, 6, 1);
  const unitBox = new THREE.BoxGeometry(1, 1, 1);
  const unitBall = new THREE.IcosahedronGeometry(1, 1);
  const UP = new THREE.Vector3(0, 1, 0);
  const _seg = new THREE.Vector3();

  function orientTube(mesh: THREE.Mesh, a: THREE.Vector3, b: THREE.Vector3, radius: number): void {
    _seg.subVectors(b, a);
    const length = _seg.length();
    if (length < 1e-6) {
      mesh.visible = false;
      return;
    }
    mesh.visible = true;
    mesh.position.copy(a).addScaledVector(_seg, 0.5);
    mesh.quaternion.setFromUnitVectors(UP, _seg.multiplyScalar(1 / length));
    mesh.scale.set(radius, length, radius);
  }

  function addTube(
    parent: THREE.Object3D,
    a: THREE.Vector3,
    b: THREE.Vector3,
    radius: number,
    material: THREE.Material,
  ): THREE.Mesh {
    const mesh = new THREE.Mesh(unitTube, material);
    parent.add(mesh);
    orientTube(mesh, a, b, radius);
    return mesh;
  }

  function addBox(
    parent: THREE.Object3D,
    x: number, y: number, z: number,
    sx: number, sy: number, sz: number,
    material: THREE.Material,
  ): THREE.Mesh {
    const mesh = new THREE.Mesh(unitBox, material);
    mesh.position.set(x, y, z);
    mesh.scale.set(sx, sy, sz);
    parent.add(mesh);
    return mesh;
  }

  function addBall(
    parent: THREE.Object3D,
    x: number, y: number, z: number,
    sx: number, sy: number, sz: number,
    material: THREE.Material,
  ): THREE.Mesh {
    const mesh = new THREE.Mesh(unitBall, material);
    mesh.position.set(x, y, z);
    mesh.scale.set(sx, sy, sz);
    parent.add(mesh);
    return mesh;
  }

  // ----------------------------------------------------------------- wheel geometry
  const tireGeo = new THREE.TorusGeometry(WHEEL_RADIUS - 0.033, 0.033, 6, 26);
  tireGeo.rotateY(Math.PI / 2);
  const rimGeo = new THREE.TorusGeometry(0.262, 0.01, 4, 26);
  rimGeo.rotateY(Math.PI / 2);
  const hubGeo = new THREE.CylinderGeometry(1, 1, 1, 8, 1);
  hubGeo.rotateZ(Math.PI / 2);
  const spokeGeo = buildSpokes(0.262);

  function buildSpokes(rimRadius: number): THREE.BufferGeometry {
    const parts: THREE.BufferGeometry[] = [];
    for (let i = 0; i < 8; i++) {
      const g = new THREE.CylinderGeometry(0.0034, 0.0034, rimRadius * 2 - 0.02, 4, 1);
      g.rotateX((i * Math.PI) / 8);
      parts.push(g);
    }
    const merged = mergeGeometries(parts);
    for (const p of parts) p.dispose();
    if (!merged) throw new Error('BIKE MOSCOW: spoke merge failed');
    return merged;
  }

  function buildWheel(parent: THREE.Object3D, center: THREE.Vector3, name: string): THREE.Group {
    const spin = new THREE.Group();
    spin.name = name;
    spin.position.copy(center);
    parent.add(spin);

    spin.add(new THREE.Mesh(tireGeo, mats.rubber));
    spin.add(new THREE.Mesh(rimGeo, mats.steel));
    const hub = new THREE.Mesh(hubGeo, mats.darkSteel);
    hub.scale.set(0.1, 0.032, 0.032);
    spin.add(hub);
    spin.add(new THREE.Mesh(spokeGeo, mats.steel));

    for (const s of [1, -1]) {
      const refl = new THREE.Mesh(unitBox, mats.reflector);
      refl.position.set(0, s * 0.185, 0);
      refl.scale.set(0.012, 0.055, 0.028);
      spin.add(refl);
    }
    return spin;
  }

  function buildFender(
    parent: THREE.Object3D,
    center: THREE.Vector3,
    startAngle: number,
    arc: number,
    name: string,
  ): THREE.Mesh {
    const g = new THREE.TorusGeometry(0.36, 0.014, 4, 22, arc);
    g.rotateZ(startAngle);
    g.rotateY(Math.PI / 2);
    const mesh = new THREE.Mesh(g, mats.cream);
    mesh.name = name;
    mesh.position.copy(center);
    parent.add(mesh);
    return mesh;
  }

  function addFenderStays(parent: THREE.Object3D, center: THREE.Vector3, angles: number[]): void {
    for (const u of angles) {
      for (const side of [-1, 1]) {
        addTube(
          parent,
          new THREE.Vector3(side * 0.058, center.y, center.z),
          new THREE.Vector3(side * 0.024, center.y + 0.358 * Math.sin(u), center.z - 0.358 * Math.cos(u)),
          0.0045,
          mats.steel,
        );
      }
    }
  }

  // ----------------------------------------------------------------- frame
  const frame = new THREE.Group();
  frame.name = 'bike-frame';
  root.add(frame);

  addTube(frame, BB, SEAT_TOP, 0.022, mats.frame).name = 'seat-tube';
  addTube(frame, new THREE.Vector3(0, 0.892, -0.307), new THREE.Vector3(0, 0.79, 0.281), 0.021, mats.frame).name = 'top-tube';
  addTube(frame, new THREE.Vector3(0, 0.82, -0.333), BB, 0.024, mats.frame).name = 'down-tube';
  addTube(frame, HEAD_BOTTOM, HEAD_TOP, 0.027, mats.cream).name = 'head-tube';
  addTube(frame, new THREE.Vector3(-0.045, BB.y, BB.z), new THREE.Vector3(0.045, BB.y, BB.z), 0.031, mats.frame).name = 'bottom-bracket';

  for (const s of [-1, 1]) {
    addTube(frame, new THREE.Vector3(s * 0.036, 0.29, 0.1), new THREE.Vector3(s * 0.058, 0.34, 0.522), 0.012, mats.frame);
    addTube(frame, new THREE.Vector3(s * 0.024, 0.77, 0.292), new THREE.Vector3(s * 0.058, 0.34, 0.522), 0.01, mats.frame);
  }
  addTube(frame, new THREE.Vector3(-0.041, 0.555, 0.407), new THREE.Vector3(0.041, 0.555, 0.407), 0.007, mats.frame);

  addTube(frame, SEAT_TOP, SEAT_POST_TOP, 0.0135, mats.steel).name = 'seat-post';
  addBox(frame, 0, 0.81, 0.29, 0.042, 0.024, 0.045, mats.darkSteel);

  for (const s of [-1, 1]) {
    addTube(frame, new THREE.Vector3(s * 0.028, 0.953, 0.272), new THREE.Vector3(s * 0.028, 0.953, 0.445), 0.006, mats.steel);
  }
  addBall(frame, 0, 0.979, 0.397, 0.097, 0.034, 0.112, mats.leather).name = 'saddle-rear';
  addBall(frame, 0, 0.974, 0.268, 0.04, 0.026, 0.118, mats.leather).name = 'saddle-nose';

  buildFender(frame, REAR_AXLE, Math.PI * 0.22, Math.PI * 0.78, 'rear-fender');
  addFenderStays(frame, REAR_AXLE, [Math.PI * 0.32, Math.PI * 0.9]);

  // Rear luggage rack: a classic tube platform with axle + seatstay stays.
  const rack = new THREE.Group();
  rack.name = 'rear-rack';
  frame.add(rack);
  const rackY = 0.775;
  const rackFront = 0.3;
  const rackBack = 0.665;
  const rackHalf = 0.086;
  addTube(rack, new THREE.Vector3(-rackHalf, rackY, rackFront), new THREE.Vector3(rackHalf, rackY, rackFront), 0.0075, mats.darkSteel);
  addTube(rack, new THREE.Vector3(-rackHalf, rackY, rackBack), new THREE.Vector3(rackHalf, rackY, rackBack), 0.0075, mats.darkSteel);
  addTube(rack, new THREE.Vector3(-rackHalf, rackY, rackFront), new THREE.Vector3(-rackHalf, rackY, rackBack), 0.0075, mats.darkSteel);
  addTube(rack, new THREE.Vector3(rackHalf, rackY, rackFront), new THREE.Vector3(rackHalf, rackY, rackBack), 0.0075, mats.darkSteel);
  for (const z of [0.385, 0.475, 0.565]) {
    addTube(rack, new THREE.Vector3(-rackHalf * 0.9, rackY, z), new THREE.Vector3(rackHalf * 0.9, rackY, z), 0.006, mats.darkSteel);
  }
  addTube(rack, new THREE.Vector3(0, rackY, rackFront), new THREE.Vector3(0, rackY, rackBack), 0.006, mats.darkSteel);
  for (const s of [-1, 1]) {
    addTube(rack, new THREE.Vector3(s * 0.058, 0.34, 0.522), new THREE.Vector3(s * 0.082, rackY, rackBack - 0.02), 0.007, mats.darkSteel);
    addTube(rack, new THREE.Vector3(s * 0.04, 0.555, 0.407), new THREE.Vector3(s * 0.084, rackY, rackFront + 0.02), 0.006, mats.darkSteel);
  }
  addBox(rack, 0, 0.748, rackBack + 0.004, 0.066, 0.036, 0.014, mats.tailLight).name = 'rear-light';
  addBox(rack, 0, 0.766, rackBack + 0.002, 0.084, 0.008, 0.025, mats.darkSteel);

  // Two visible chain runs from the chainring to the rear cog.
  addTube(frame, new THREE.Vector3(CHAIN_X, 0.377, 0.085), new THREE.Vector3(CHAIN_X, 0.383, 0.525), 0.0045, mats.darkSteel);
  addTube(frame, new THREE.Vector3(CHAIN_X, 0.193, 0.085), new THREE.Vector3(CHAIN_X, 0.297, 0.525), 0.0045, mats.darkSteel);

  // Rear wheel and its cog spin together.
  const rearWheel = buildWheel(frame, REAR_AXLE, 'rear-wheel');
  const cogGeo = new THREE.CylinderGeometry(0.043, 0.043, 0.008, 16);
  cogGeo.rotateZ(Math.PI / 2);
  const cog = new THREE.Mesh(cogGeo, mats.darkSteel);
  cog.position.x = CHAIN_X;
  rearWheel.add(cog);
  const cogTeethGeo = new THREE.TorusGeometry(0.043, 0.0035, 4, 18);
  cogTeethGeo.rotateY(Math.PI / 2);
  const cogTeeth = new THREE.Mesh(cogTeethGeo, mats.steel);
  cogTeeth.position.x = CHAIN_X;
  rearWheel.add(cogTeeth);

  // ----------------------------------------------------------------- steering assembly
  const steer = new THREE.Group();
  steer.name = 'bike-steer';
  steer.position.copy(HEAD_TOP);
  root.add(steer);

  addTube(steer, new THREE.Vector3(0, 0.02, 0.007), new THREE.Vector3(0, -0.155, -0.055), 0.015, mats.steel);
  addTube(
    steer,
    new THREE.Vector3(-0.058, -0.173, -0.063),
    new THREE.Vector3(0.058, -0.173, -0.063),
    0.022,
    mats.frame,
  ).name = 'fork-crown';

  for (const s of [-1, 1]) {
    addTube(steer, new THREE.Vector3(s * 0.05, -0.175, -0.064), new THREE.Vector3(s * 0.055, -0.39, -0.168), 0.014, mats.frame);
    addTube(steer, new THREE.Vector3(s * 0.055, -0.39, -0.168), new THREE.Vector3(s * 0.058, FRONT_AXLE_LOCAL.y, FRONT_AXLE_LOCAL.z), 0.012, mats.frame);
    addTube(
      steer,
      new THREE.Vector3(s * 0.059, FRONT_AXLE_LOCAL.y, FRONT_AXLE_LOCAL.z),
      new THREE.Vector3(s * 0.073, FRONT_AXLE_LOCAL.y, FRONT_AXLE_LOCAL.z),
      0.014,
      mats.steel,
    );
  }

  buildFender(steer, FRONT_AXLE_LOCAL, Math.PI * 0.06, Math.PI * 0.66, 'front-fender');
  addFenderStays(steer, FRONT_AXLE_LOCAL, [Math.PI * 0.18, Math.PI * 0.64]);
  const frontWheel = buildWheel(steer, FRONT_AXLE_LOCAL, 'front-wheel');

  // Swept-back city handlebar (width 0.70 m at the ends).
  const barPoints = [
    new THREE.Vector3(-0.35, 0.145, 0.02),
    new THREE.Vector3(-0.28, 0.135, -0.065),
    new THREE.Vector3(-0.14, 0.13, -0.105),
    new THREE.Vector3(0, 0.13, -0.1),
    new THREE.Vector3(0.14, 0.13, -0.105),
    new THREE.Vector3(0.28, 0.135, -0.065),
    new THREE.Vector3(0.35, 0.145, 0.02),
  ];
  const barCurve = new THREE.CatmullRomCurve3(barPoints, false, 'catmullrom', 0.5);
  const barMesh = new THREE.Mesh(new THREE.TubeGeometry(barCurve, 36, 0.0115, 5, false), mats.steel);
  barMesh.name = 'handlebar';
  steer.add(barMesh);

  const gripEndLeft = barCurve.getPointAt(0);
  const gripInnerLeft = barCurve.getPointAt(0.13);
  const gripInnerRight = barCurve.getPointAt(0.87);
  const gripEndRight = barCurve.getPointAt(1);
  addTube(steer, gripEndLeft, gripInnerLeft, 0.021, mats.leather);
  addTube(steer, gripInnerRight, gripEndRight, 0.021, mats.leather);
  addBall(steer, gripEndLeft.x, gripEndLeft.y, gripEndLeft.z, 0.022, 0.022, 0.022, mats.leather);
  addBall(steer, gripEndRight.x, gripEndRight.y, gripEndRight.z, 0.022, 0.022, 0.022, mats.leather);

  const gripRestLeft = HEAD_TOP.clone().add(gripEndLeft.clone().add(gripInnerLeft).multiplyScalar(0.5));
  const gripRestRight = HEAD_TOP.clone().add(gripEndRight.clone().add(gripInnerRight).multiplyScalar(0.5));

  for (const s of [-1, 1]) {
    addTube(steer, new THREE.Vector3(s * 0.268, 0.126, -0.058), new THREE.Vector3(s * 0.292, 0.081, -0.118), 0.006, mats.steel);
    addTube(steer, new THREE.Vector3(s * 0.292, 0.081, -0.118), new THREE.Vector3(s * 0.293, 0.074, -0.135), 0.008, mats.darkSteel);
  }

  addTube(steer, new THREE.Vector3(0.16, 0.132, -0.099), new THREE.Vector3(0.16, 0.151, -0.099), 0.004, mats.steel);
  addBall(steer, 0.16, 0.162, -0.099, 0.026, 0.022, 0.026, mats.gold).name = 'bell';

  addTube(steer, new THREE.Vector3(0, 0.02, 0.006), new THREE.Vector3(0, 0.072, -0.032), 0.018, mats.steel);
  addTube(steer, new THREE.Vector3(0, 0.072, -0.032), new THREE.Vector3(0, 0.13, -0.1), 0.018, mats.steel);
  addTube(steer, new THREE.Vector3(-0.036, 0.13, -0.1), new THREE.Vector3(0.036, 0.13, -0.1), 0.026, mats.darkSteel);

  // Brass headlight under the stem.
  const lampGroup = new THREE.Group();
  lampGroup.name = 'headlight';
  lampGroup.position.set(0, 0.048, -0.17);
  steer.add(lampGroup);
  const lampBodyGeo = new THREE.CylinderGeometry(0.03, 0.033, 0.06, 10);
  lampBodyGeo.rotateX(Math.PI / 2);
  lampGroup.add(new THREE.Mesh(lampBodyGeo, mats.gold));
  const lampLensGeo = new THREE.CylinderGeometry(0.027, 0.027, 0.006, 10);
  lampLensGeo.rotateX(Math.PI / 2);
  const lampLens = new THREE.Mesh(lampLensGeo, mats.lamp);
  lampLens.position.z = -0.032;
  lampGroup.add(lampLens);
  addTube(steer, new THREE.Vector3(0, 0.11, -0.1), new THREE.Vector3(0, 0.065, -0.152), 0.007, mats.steel);

  // ----------------------------------------------------------------- drivetrain
  const crank = new THREE.Group();
  crank.name = 'crank';
  crank.position.copy(BB);
  root.add(crank);

  const chainring = new THREE.Group();
  chainring.name = 'chainring';
  chainring.position.set(CHAIN_X, 0, 0);
  crank.add(chainring);
  const ringGeo = new THREE.TorusGeometry(0.092, 0.006, 4, 24);
  ringGeo.rotateY(Math.PI / 2);
  chainring.add(new THREE.Mesh(ringGeo, mats.gold));
  const ringTeethGeo = new THREE.TorusGeometry(0.099, 0.0028, 4, 24);
  ringTeethGeo.rotateY(Math.PI / 2);
  chainring.add(new THREE.Mesh(ringTeethGeo, mats.darkSteel));
  for (let i = 0; i < 5; i++) {
    const spoke = new THREE.Mesh(unitBox, mats.steel);
    spoke.scale.set(0.006, 0.09, 0.014);
    spoke.position.set(0, 0.046, 0);
    spoke.rotation.x = (i * TWO_PI) / 5 + 0.3;
    chainring.add(spoke);
  }
  const crankHubGeo = new THREE.CylinderGeometry(0.025, 0.025, 0.012, 10);
  crankHubGeo.rotateZ(Math.PI / 2);
  chainring.add(new THREE.Mesh(crankHubGeo, mats.darkSteel));

  addTube(crank, new THREE.Vector3(-0.085, 0, 0), new THREE.Vector3(0.085, 0, 0), 0.01, mats.darkSteel);
  addTube(crank, new THREE.Vector3(CRANK_ARM_X, 0, 0), new THREE.Vector3(CRANK_ARM_X, CRANK_LENGTH, 0), 0.012, mats.steel).name = 'crank-arm-right';
  addTube(crank, new THREE.Vector3(-CRANK_ARM_X, 0, 0), new THREE.Vector3(-CRANK_ARM_X, -CRANK_LENGTH, 0), 0.012, mats.steel).name = 'crank-arm-left';
  addBall(crank, CRANK_ARM_X, CRANK_LENGTH, 0, 0.018, 0.018, 0.018, mats.darkSteel);
  addBall(crank, -CRANK_ARM_X, -CRANK_LENGTH, 0, 0.018, 0.018, 0.018, mats.darkSteel);

  const pedalRight = new THREE.Group();
  pedalRight.name = 'pedal-right';
  pedalRight.position.set(PEDAL_X, CRANK_LENGTH, 0);
  crank.add(pedalRight);
  const pedalLeft = new THREE.Group();
  pedalLeft.name = 'pedal-left';
  pedalLeft.position.set(-PEDAL_X, -CRANK_LENGTH, 0);
  crank.add(pedalLeft);
  for (const [pg, side] of [[pedalRight, 1], [pedalLeft, -1]] as const) {
    addBox(pg, 0, 0, 0, 0.105, 0.017, 0.07, mats.darkSteel);
    addBox(pg, 0, 0.0105, 0, 0.088, 0.004, 0.052, mats.rubber);
    addBox(pg, side * 0.05, 0.006, 0, 0.01, 0.006, 0.05, mats.reflector);
  }

  // ----------------------------------------------------------------- rider
  const rider = new THREE.Group();
  rider.name = 'rider';
  root.add(rider);

  const HIP = new THREE.Vector3(0, 1.015, 0.325);
  const SHOULDER = new THREE.Vector3(0, 1.475, 0.07);
  const HEAD = new THREE.Vector3(0, 1.635, -0.015);
  const torsoDir = SHOULDER.clone().sub(HIP);
  const torsoLen = torsoDir.length();
  torsoDir.normalize();
  const torsoQuat = new THREE.Quaternion().setFromUnitVectors(UP, torsoDir);

  const torsoGeo = new THREE.CylinderGeometry(1, 0.86, 1, 8, 2);
  const torso = new THREE.Mesh(torsoGeo, mats.coat);
  torso.position.copy(HIP).add(SHOULDER).multiplyScalar(0.5);
  torso.quaternion.copy(torsoQuat);
  torso.scale.set(0.185, torsoLen, 0.115);
  rider.add(torso);

  // A cream zip strip runs down the front of the ink coat (drawn in torso-local units).
  const zip = new THREE.Mesh(unitBox, mats.cloth);
  zip.scale.set(0.12, 0.72, 0.04);
  zip.position.set(0, -0.08, -0.955);
  torso.add(zip);
  const zipPull = new THREE.Mesh(unitBall, mats.gold);
  zipPull.scale.set(0.06, 0.05, 0.05);
  zipPull.position.set(0.02, 0.29, -0.985);
  torso.add(zipPull);

  const hemGeo = new THREE.CylinderGeometry(0.86, 1.12, 1, 8, 1);
  const hem = new THREE.Mesh(hemGeo, mats.coat);
  hem.position.copy(HIP).addScaledVector(torsoDir, -0.06);
  hem.quaternion.copy(torsoQuat);
  hem.scale.set(0.187, 0.17, 0.12);
  rider.add(hem);

  addBall(rider, 0, 1.0, 0.335, 0.15, 0.1, 0.135, mats.trousers);
  addTube(rider, new THREE.Vector3(0, 1.48, 0.05), new THREE.Vector3(0, 1.6, -0.01), 0.043, mats.skin);

  const headGeo = new THREE.SphereGeometry(1, 12, 8);
  const head = new THREE.Mesh(headGeo, mats.skin);
  head.position.copy(HEAD);
  head.scale.set(0.102, 0.127, 0.112);
  rider.add(head);
  for (const s of [-1, 1]) {
    addBall(rider, s * 0.099, 1.635, -0.012, 0.022, 0.034, 0.022, mats.skin);
    addBall(rider, s * 0.041, 1.68, -0.12, 0.013, 0.016, 0.008, mats.hair);
    const brow = addBox(rider, s * 0.043, 1.704, -0.108, 0.037, 0.007, 0.01, mats.hair);
    brow.rotation.z = s * 0.12;
  }
  addBall(rider, 0, 1.62, 0.035, 0.101, 0.105, 0.086, mats.hair);

  const noseGeo = new THREE.ConeGeometry(0.022, 0.06, 5);
  noseGeo.rotateX(-Math.PI / 2);
  const nose = new THREE.Mesh(noseGeo, mats.skin);
  nose.position.set(0, 1.645, -0.123);
  rider.add(nose);
  addBox(rider, 0, 1.594, -0.115, 0.036, 0.006, 0.01, mats.leather);

  const helmetGeo = new THREE.SphereGeometry(1, 12, 6, 0, TWO_PI, 0, Math.PI * 0.57);
  const helmet = new THREE.Mesh(helmetGeo, mats.helmet);
  helmet.position.set(0, 1.652, -0.012);
  helmet.scale.set(0.114, 0.12, 0.124);
  rider.add(helmet);
  const visor = addBox(rider, 0, 1.705, -0.128, 0.21, 0.011, 0.06, mats.cloth);
  visor.rotation.x = 0.18;
  for (const [vx, vy] of [[-0.046, 1.758], [0, 1.769], [0.046, 1.758]] as const) {
    addBox(rider, vx, vy, -0.02, 0.013, 0.005, 0.145, mats.coat);
  }

  const scarfGeo = new THREE.TorusGeometry(0.082, 0.035, 5, 10);
  scarfGeo.rotateX(Math.PI / 2);
  const scarf = new THREE.Mesh(scarfGeo, mats.cloth);
  scarf.position.set(0, 1.542, 0.026);
  scarf.rotation.z = 0.05;
  rider.add(scarf);
  const scarfTail = addBox(rider, 0.1, 1.4, 0.27, 0.07, 0.25, 0.016, mats.cloth);
  scarfTail.rotation.set(-0.5, 0.15, -0.2);

  // Arms are re-posed by IK in updateArms() so the hands stay on the steered grips.
  interface ArmState {
    side: number;
    shoulder: THREE.Vector3;
    gripRest: THREE.Vector3;
    hint: THREE.Vector3;
    upper: THREE.Mesh;
    fore: THREE.Mesh;
    elbow: THREE.Mesh;
    hand: THREE.Mesh;
  }
  const arms: ArmState[] = [];
  for (const side of [1, -1] as const) {
    const shoulder = new THREE.Vector3(side * 0.175, 1.47, 0.075);
    addBall(rider, shoulder.x, shoulder.y, shoulder.z, 0.066, 0.062, 0.062, mats.coat);
    const upper = new THREE.Mesh(unitTube, mats.coat);
    const fore = new THREE.Mesh(unitTube, mats.coat);
    rider.add(upper, fore);
    const elbow = addBall(rider, 0, 0, 0, 0.052, 0.052, 0.052, mats.coat);
    const hand = addBall(rider, 0, 0, 0, 0.044, 0.05, 0.045, mats.glove);
    arms.push({
      side,
      shoulder,
      gripRest: side > 0 ? gripRestRight : gripRestLeft,
      hint: new THREE.Vector3(side * 0.5, -0.55, 0.45),
      upper,
      fore,
      elbow,
      hand,
    });
  }

  // Legs follow the pedals with two-bone IK (thigh = shin = 0.445 m).
  interface LegState {
    side: number;
    hip: THREE.Vector3;
    thigh: THREE.Mesh;
    shin: THREE.Mesh;
    knee: THREE.Mesh;
    sock: THREE.Mesh;
    shoe: THREE.Group;
  }
  const legs: LegState[] = [];
  for (const side of [1, -1] as const) {
    const hip = new THREE.Vector3(side * 0.084, 1.01, 0.325);
    const thigh = new THREE.Mesh(unitTube, mats.trousers);
    const shin = new THREE.Mesh(unitTube, mats.trousers);
    rider.add(thigh, shin);
    const knee = addBall(rider, 0, 0, 0, 0.058, 0.058, 0.058, mats.trousers);
    const sock = addBall(rider, 0, 0, 0, 0.037, 0.045, 0.037, mats.cloth);
    const shoe = new THREE.Group();
    shoe.name = 'shoe';
    rider.add(shoe);
    addBox(shoe, 0, 0, -0.03, 0.08, 0.052, 0.175, mats.shoes);
    addBox(shoe, 0, -0.032, -0.03, 0.088, 0.016, 0.188, mats.cream);
    addBall(shoe, 0, 0.002, -0.115, 0.038, 0.022, 0.05, mats.cream);
    legs.push({ side, hip, thigh, shin, knee, sock, shoe });
  }

  // ----------------------------------------------------------------- poses + animation state
  const _ikAxis = new THREE.Vector3();
  const _ikPerp = new THREE.Vector3();
  const _ankle = new THREE.Vector3();
  const _knee = new THREE.Vector3();
  const _legHint = new THREE.Vector3();
  const _target = new THREE.Vector3();
  const _elbow = new THREE.Vector3();
  const _steerQuat = new THREE.Quaternion();

  function solveLimb(
    rootPoint: THREE.Vector3,
    target: THREE.Vector3,
    out: THREE.Vector3,
    l1: number,
    l2: number,
    hint: THREE.Vector3,
  ): void {
    _ikAxis.subVectors(target, rootPoint);
    let d = _ikAxis.length();
    if (d < 1e-5) {
      out.copy(rootPoint);
      return;
    }
    const maxReach = l1 + l2 - 0.001;
    const minReach = Math.abs(l1 - l2) + 0.001;
    if (d > maxReach) d = maxReach;
    if (d < minReach) d = minReach;
    _ikAxis.normalize();
    const along = (l1 * l1 - l2 * l2 + d * d) / (2 * d);
    const height = Math.sqrt(Math.max(0, l1 * l1 - along * along));
    _ikPerp.copy(hint).addScaledVector(_ikAxis, -hint.dot(_ikAxis));
    if (_ikPerp.lengthSq() < 1e-8) {
      _ikPerp.set(0, 0, 1).addScaledVector(_ikAxis, -_ikAxis.z);
    }
    _ikPerp.normalize();
    out.copy(rootPoint).addScaledVector(_ikAxis, along).addScaledVector(_ikPerp, height);
  }

  let steerAngle = 0;
  let totalDistance = 0;
  let crankAngle = INITIAL_CRANK_ANGLE;
  let lastPedalMs: number | null = null;
  let pedalPower = 0;
  let pedalSpeed = 0;

  function updateArms(): void {
    _steerQuat.copy(steer.quaternion);
    for (const arm of arms) {
      _target.copy(arm.gripRest).sub(HEAD_TOP).applyQuaternion(_steerQuat).add(HEAD_TOP);
      _target.y += 0.022;
      solveLimb(arm.shoulder, _target, _elbow, UPPER_ARM_LENGTH, FOREARM_LENGTH, arm.hint);
      orientTube(arm.upper, arm.shoulder, _elbow, 0.047);
      orientTube(arm.fore, _elbow, _target, 0.038);
      arm.elbow.position.copy(_elbow);
      arm.hand.position.copy(_target);
    }
  }

  function updateCrankPose(): void {
    crank.rotation.x = crankAngle;
    pedalRight.rotation.x = -crankAngle;
    pedalLeft.rotation.x = -crankAngle;
    for (const leg of legs) {
      const phase = crankAngle + (leg.side === 1 ? 0 : Math.PI);
      const fy = BB.y + CRANK_LENGTH * Math.cos(phase);
      const fz = BB.z + CRANK_LENGTH * Math.sin(phase);
      _ankle.set(leg.side * PEDAL_X, fy + 0.072, fz + 0.022);
      leg.shoe.position.set(leg.side * PEDAL_X, fy + 0.033, fz - 0.022);
      leg.sock.position.copy(_ankle);
      _legHint.set(leg.side * 0.3, 0.15, -1);
      solveLimb(leg.hip, _ankle, _knee, THIGH_LENGTH, SHIN_LENGTH, _legHint);
      orientTube(leg.thigh, leg.hip, _knee, 0.052);
      orientTube(leg.shin, _knee, _ankle, 0.041);
      leg.knee.position.copy(_knee);
    }
  }

  // First combined pose before any per-frame update from the game.
  steer.quaternion.setFromAxisAngle(STEER_AXIS, steerAngle);
  updateCrankPose();
  updateArms();

  // ----------------------------------------------------------------- public API
  function setSteer(angleRad: number): void {
    steerAngle = Number.isFinite(angleRad) ? angleRad : 0;
    steer.quaternion.setFromAxisAngle(STEER_AXIS, steerAngle);
    updateArms();
  }

  function setWheelSpin(distanceM: number): void {
    totalDistance = Number.isFinite(distanceM) ? distanceM : 0;
    const angle = -totalDistance / WHEEL_RADIUS;
    frontWheel.rotation.x = angle;
    rearWheel.rotation.x = angle;
  }

  function setPedaling(power01: number, speed: number): void {
    pedalPower = THREE.MathUtils.clamp(Number.isFinite(power01) ? power01 : 0, 0, 1);
    pedalSpeed = Number.isFinite(speed) ? Math.max(0, speed) : 0;
    const now = typeof performance !== 'undefined' && typeof performance.now === 'function'
      ? performance.now()
      : Date.now();
    let dt = 1 / 60;
    if (lastPedalMs !== null) dt = Math.min(0.1, Math.max(1 / 120, (now - lastPedalMs) / 1000));
    lastPedalMs = now;
    if (pedalPower <= 0.01) return;
    const revPerSec = THREE.MathUtils.clamp(
      pedalSpeed / (TWO_PI * WHEEL_RADIUS) / GEAR_RATIO,
      0.55,
      2.4,
    );
    crankAngle += revPerSec * TWO_PI * dt * (0.4 + 0.6 * pedalPower);
    if (crankAngle > TWO_PI * 100) crankAngle %= TWO_PI;
    updateCrankPose();
  }

  function setVisibleRider(visible: boolean): void {
    rider.visible = visible;
    if (root.userData.rider) root.userData.rider.visible = visible;
  }

  function dispose(): void {
    const geometries = new Set<THREE.BufferGeometry>();
    const materials = new Set<THREE.Material>();
    root.traverse((obj) => {
      const mesh = obj as THREE.Mesh;
      if (!mesh.isMesh) return;
      geometries.add(mesh.geometry);
      const material = mesh.material;
      if (Array.isArray(material)) material.forEach((m) => materials.add(m));
      else materials.add(material);
    });
    geometries.forEach((g) => g.dispose());
    materials.forEach((m) => m.dispose());
  }

  // ----------------------------------------------------------------- metadata
  root.userData.eyeHeight = BIKE_MODEL_SPEC.eyeHeight;
  root.userData.wheelRadius = WHEEL_RADIUS;
  root.userData.wheelbase = WHEELBASE;
  root.userData.handlebarWidth = BIKE_MODEL_SPEC.handlebarWidth;
  root.userData.seatHeight = SEAT_POST_TOP.y;
  root.userData.crankLength = CRANK_LENGTH;
  root.userData.gearRatio = GEAR_RATIO;
  root.userData.forward = BIKE_MODEL_SPEC.forward;
  root.userData.rider = { eyeHeight: RIDER.eyeHeight, visible: true };

  root.traverse((obj) => {
    const mesh = obj as THREE.Mesh;
    if (mesh.isMesh) {
      mesh.castShadow = true;
      mesh.receiveShadow = true;
    }
  });

  return { root, setSteer, setWheelSpin, setPedaling, setVisibleRider, dispose };
}

