/**
 * BIKE MOSCOW — warm summer sky dome (Team 06 / atmosphere).
 *
 * createSky(scene, renderer) adds one camera-following unit sphere with a
 * light procedural ShaderMaterial: zenith->horizon gradient, a low afternoon
 * sun disc + glow, slow FBM cloud wisps, a horizon haze band and (night
 * preset only) stars. No textures, no render targets, no per-frame JS allocs.
 *
 * Usage:
 *   const sky = createSky(scene, renderer);
 *   sky.setPreset?.('afternoon');            // 'afternoon' | 'golden' | 'night'
 *   // every frame, after the camera has moved:
 *   sky.update(dt, camera);
 *   // on teardown:
 *   sky.dispose();
 *
 * Live tuning knobs (sky.uniforms[name].value):
 *   Color:   zenithColor, horizonColor, hazeColor, sunColor, cloudColor, cloudShadow
 *   Vector3: sunDirection (ground -> sun, unit length)
 *   number:  sunIntensity, cloudCoverage (0..0.75), cloudScale, cloudSpeed,
 *            hazeStrength (0..1), starVisibility (0..1), time (seconds; update advances it)
 *   cloudCoverage is the main 'how much sky is cloudy' dial; cloudSpeed is in
 *   cloud-layer uv per second (0.007 = slow drift). sunDirection / sunIntensity
 *   are also the uniforms to change if the game switches time of day.
 *
 * The mesh has renderOrder -1000, depthTest/depthWrite false and is scaled to
 * 0.94 * camera.far on every update(), so it never clips and always sits behind
 * scene geometry. Colors are THREE.Color (linear working space) and the shader
 * includes Three's tone mapping + output color space chunks, so renderer tone
 * mapping (ACES, AgX, none, ...) is respected without any extra setup.
 */
import * as THREE from 'three';
import { COLORS } from '../config';

export interface SkyRig {
  mesh: THREE.Mesh;
  uniforms: Record<string, THREE.IUniform>;
  update(dt: number, camera: THREE.Camera): void;
  setPreset?(name: 'afternoon' | 'golden' | 'night'): void;
  dispose(): void;
}

export type SkyPresetName = 'afternoon' | 'golden' | 'night';

interface SkyPreset {
  zenith: number;
  horizon: number;
  haze: number;
  sun: number;
  cloud: number;
  cloudShadow: number;
  sunDirection: THREE.Vector3;
  sunIntensity: number;
  cloudCoverage: number;
  cloudSpeed: number;
  hazeStrength: number;
  starVisibility: number;
}

const hex = (cssColor: string): number => Number.parseInt(cssColor.replace('#', ''), 16);

const SKY_PRESETS: Record<SkyPresetName, SkyPreset> = {
  afternoon: {
    zenith: hex(COLORS.skyTop),
    horizon: hex(COLORS.skyHorizon),
    haze: hex(COLORS.fog),
    sun: hex(COLORS.sun),
    cloud: 0xfff4e2,
    cloudShadow: 0xb3c5d6,
    sunDirection: new THREE.Vector3(-0.86, 0.42, 0.29).normalize(),
    sunIntensity: 1.0,
    cloudCoverage: 0.47,
    cloudSpeed: 0.007,
    hazeStrength: 0.55,
    starVisibility: 0.0,
  },
  golden: {
    zenith: 0x3f6b9c,
    horizon: 0xffc079,
    haze: 0xe8c6a8,
    sun: 0xffd08a,
    cloud: 0xffddba,
    cloudShadow: 0xb08a86,
    sunDirection: new THREE.Vector3(-0.94, 0.18, 0.30).normalize(),
    sunIntensity: 1.25,
    cloudCoverage: 0.50,
    cloudSpeed: 0.006,
    hazeStrength: 0.50,
    starVisibility: 0.0,
  },
  night: {
    zenith: 0x081a30,
    horizon: 0x31435d,
    haze: 0x3b4c63,
    sun: 0xbcd2f4,
    cloud: 0x9bb0ca,
    cloudShadow: 0x15263c,
    sunDirection: new THREE.Vector3(0.42, 0.52, -0.42).normalize(),
    sunIntensity: 0.45,
    cloudCoverage: 0.36,
    cloudSpeed: 0.004,
    hazeStrength: 0.42,
    starVisibility: 1.0,
  },
};

const skyVertexShader = `

varying vec3 vSkyDirection;

void main() {
  // The unit sphere is centred on the camera and only uniformly scaled, so
  // the local position doubles as the world-space view direction.
  vSkyDirection = normalize(position);
  gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
}

`;

const skyFragmentShader = `

uniform float time;
uniform vec3 sunDirection;
uniform vec3 zenithColor;
uniform vec3 horizonColor;
uniform vec3 hazeColor;
uniform vec3 sunColor;
uniform vec3 cloudColor;
uniform vec3 cloudShadow;
uniform float cloudCoverage;
uniform float cloudScale;
uniform float cloudSpeed;
uniform float sunIntensity;
uniform float hazeStrength;
uniform float starVisibility;

varying vec3 vSkyDirection;

float hash21(vec2 p) {
  p = fract(p * vec2(123.34, 456.21));
  p += dot(p, p + 45.32);
  return fract(p.x * p.y);
}

float valueNoise(vec2 p) {
  vec2 i = floor(p);
  vec2 f = fract(p);
  f = f * f * (3.0 - 2.0 * f);
  float a = hash21(i);
  float b = hash21(i + vec2(1.0, 0.0));
  float c = hash21(i + vec2(0.0, 1.0));
  float d = hash21(i + vec2(1.0, 1.0));
  return mix(mix(a, b, f.x), mix(c, d, f.x), f.y);
}

float fbm(vec2 p) {
  float sum = 0.0;
  float amp = 0.5;
  mat2 rot = mat2(0.80, 0.60, -0.60, 0.80);
  for (int i = 0; i < 4; i++) {
    sum += amp * valueNoise(p);
    p = rot * p * 2.03 + vec2(17.1, 9.3);
    amp *= 0.5;
  }
  return sum;
}

float starField(vec3 dir) {
  vec2 sph = vec2(atan(dir.z, dir.x), asin(clamp(dir.y, -1.0, 1.0)));
  vec2 uv = sph * vec2(30.0, 42.0);
  vec2 cell = floor(uv);
  vec2 f = fract(uv) - 0.5;
  float rnd = hash21(cell + 0.37);
  vec2 offset = vec2(hash21(cell + 13.7), hash21(cell + 27.1)) - 0.5;
  float d = length(f - offset * 0.7);
  float star = pow(clamp(1.0 - d * 12.0, 0.0, 1.0), 3.0) * step(0.90, rnd);
  float twinkle = 0.72 + 0.28 * sin(time * (1.1 + rnd * 2.6) + rnd * 51.0);
  return star * twinkle * (0.45 + 0.55 * rnd);
}

void main() {
  vec3 dir = normalize(vSkyDirection);
  float h = dir.y;

  // Horizon peach -> zenith blue, with a little extra blue overhead.
  float up = max(h, 0.0);
  float zenithMix = pow(smoothstep(0.0, 1.0, up), 0.55);
  vec3 sky = mix(horizonColor, zenithColor, zenithMix);

  // Soft atmospheric haze band hugging the horizon.
  float haze = exp(-up * 6.5) * hazeStrength;
  sky = mix(sky, hazeColor, clamp(haze, 0.0, 1.0));

  // Low afternoon sun: wide warm scattering + tight glow + disc.
  float sunDot = max(dot(dir, sunDirection), 0.0);
  float sunUp = smoothstep(-0.015, 0.05, h);
  float glowWide = pow(sunDot, 5.0) * 0.16;
  float glowMid = pow(sunDot, 28.0) * 0.22;
  float glowTight = pow(sunDot, 180.0) * 0.50;
  sky += sunColor * (glowWide + glowMid + glowTight) * sunIntensity * sunUp;
  float sunDisc = smoothstep(0.99975, 0.99992, sunDot) * sunUp;
  sky += sunColor * sunDisc * (2.4 * sunIntensity + 0.5);

  // FBM cloud wisps on a flat layer projected onto the dome.
  float cloudAlpha = 0.0;
  if (h > 0.002) {
    vec2 wind = vec2(time * cloudSpeed, time * cloudSpeed * 0.35);
    vec2 plane = dir.xz / (h + 0.16);
    plane = plane * cloudScale + wind;
    float shape = fbm(plane) * 0.82 + valueNoise(plane * 5.3 + vec2(7.3, 1.9) + wind * 2.0) * 0.18;
    float threshold = 1.0 - cloudCoverage;
    float density = smoothstep(threshold, threshold + 0.24, shape);
    float horizonFade = smoothstep(0.0, 0.18, h);
    cloudAlpha = density * horizonFade * 0.82;

    vec3 cloudTint = mix(cloudShadow, cloudColor, smoothstep(0.15, 0.95, density));
    cloudTint += sunColor * pow(sunDot, 12.0) * 0.35 * sunIntensity;
    sky = mix(sky, cloudTint, cloudAlpha);
  }

  // Stars are only evaluated for the night preset (uniform branch = free by day).
  if (starVisibility > 0.001 && h > 0.0) {
    sky += vec3(0.82, 0.88, 1.0) * starField(dir) * starVisibility * (1.0 - cloudAlpha * 0.8);
  }

  // Below the horizon ease toward a darker haze instead of a hard seam.
  float below = 1.0 - smoothstep(-0.25, 0.0, h);
  sky = mix(sky, horizonColor * 0.82, below);

  gl_FragColor = vec4(sky, 1.0);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
}

`;

export function createSky(scene: THREE.Scene, renderer: THREE.WebGLRenderer): SkyRig {
  // Kept in the signature for the shared render contract. Tone mapping is
  // driven by renderer.toneMapping through Three's TONE_MAPPING define.
  void renderer;

  const geometry = new THREE.SphereGeometry(1, 48, 24);

  const uniforms: Record<string, THREE.IUniform> = {
    time: { value: 0 },
    sunDirection: { value: SKY_PRESETS.afternoon.sunDirection.clone() },
    zenithColor: { value: new THREE.Color(SKY_PRESETS.afternoon.zenith) },
    horizonColor: { value: new THREE.Color(SKY_PRESETS.afternoon.horizon) },
    hazeColor: { value: new THREE.Color(SKY_PRESETS.afternoon.haze) },
    sunColor: { value: new THREE.Color(SKY_PRESETS.afternoon.sun) },
    cloudColor: { value: new THREE.Color(SKY_PRESETS.afternoon.cloud) },
    cloudShadow: { value: new THREE.Color(SKY_PRESETS.afternoon.cloudShadow) },
    cloudCoverage: { value: SKY_PRESETS.afternoon.cloudCoverage },
    cloudScale: { value: 1.45 },
    cloudSpeed: { value: SKY_PRESETS.afternoon.cloudSpeed },
    sunIntensity: { value: SKY_PRESETS.afternoon.sunIntensity },
    hazeStrength: { value: SKY_PRESETS.afternoon.hazeStrength },
    starVisibility: { value: SKY_PRESETS.afternoon.starVisibility },
  };

  const material = new THREE.ShaderMaterial({
    uniforms,
    vertexShader: skyVertexShader,
    fragmentShader: skyFragmentShader,
    side: THREE.BackSide,
    depthTest: false,
    depthWrite: false,
    fog: false,
    toneMapped: true,
  });
  material.name = 'BikeMoscowSky';

  const mesh = new THREE.Mesh(geometry, material);
  mesh.name = 'BikeMoscowSky';
  mesh.renderOrder = -1000;
  mesh.frustumCulled = false;
  mesh.matrixAutoUpdate = true;
  mesh.scale.setScalar(2000);
  scene.add(mesh);

  let disposed = false;
  let preset: SkyPresetName = 'afternoon';

  const setPreset = (name: SkyPresetName): void => {
    const p = SKY_PRESETS[name];
    if (!p) return;
    preset = name;
    material.userData.preset = name;
    (uniforms.zenithColor.value as THREE.Color).setHex(p.zenith);
    (uniforms.horizonColor.value as THREE.Color).setHex(p.horizon);
    (uniforms.hazeColor.value as THREE.Color).setHex(p.haze);
    (uniforms.sunColor.value as THREE.Color).setHex(p.sun);
    (uniforms.cloudColor.value as THREE.Color).setHex(p.cloud);
    (uniforms.cloudShadow.value as THREE.Color).setHex(p.cloudShadow);
    (uniforms.sunDirection.value as THREE.Vector3).copy(p.sunDirection);
    uniforms.sunIntensity.value = p.sunIntensity;
    uniforms.cloudCoverage.value = p.cloudCoverage;
    uniforms.cloudSpeed.value = p.cloudSpeed;
    uniforms.hazeStrength.value = p.hazeStrength;
    uniforms.starVisibility.value = p.starVisibility;
  };

  const update = (dt: number, camera: THREE.Camera): void => {
    if (disposed) return;
    mesh.position.copy(camera.position);
    const far = (camera as THREE.PerspectiveCamera).far;
    mesh.scale.setScalar(Number.isFinite(far) && far > 0 ? far * 0.94 : 2000);
    if (Number.isFinite(dt) && dt > 0) uniforms.time.value += dt;
  };

  const dispose = (): void => {
    if (disposed) return;
    disposed = true;
    scene.remove(mesh);
    geometry.dispose();
    material.dispose();
  };

  setPreset(preset);

  return { mesh, uniforms, update, setPreset, dispose };
}
