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

const SKY_PRESETS: Record<SkyPresetName, SkyPreset> = {
  afternoon: {
    zenith: 0x2462ac,
    horizon: 0xc3d4e1,
    haze: 0xd6dfe5,
    sun: 0xffe2b8,
    cloud: 0xfffcf4,
    cloudShadow: 0x637a97,
    sunDirection: new THREE.Vector3(-0.88, 0.34, 0.26).normalize(),
    sunIntensity: 1.0,
    cloudCoverage: 0.43,
    cloudSpeed: 0.007,
    hazeStrength: 0.26,
    starVisibility: 0.0,
  },
  golden: {
    zenith: 0x2f5a91,
    horizon: 0xffb46b,
    haze: 0xf2c79a,
    sun: 0xffd08a,
    cloud: 0xffdcb8,
    cloudShadow: 0x997d8a,
    sunDirection: new THREE.Vector3(-0.94, 0.18, 0.30).normalize(),
    sunIntensity: 1.25,
    cloudCoverage: 0.46,
    cloudSpeed: 0.006,
    hazeStrength: 0.40,
    starVisibility: 0.0,
  },
  night: {
    zenith: 0x07162b,
    horizon: 0x2a3c55,
    haze: 0x27384e,
    sun: 0xbcd2f4,
    cloud: 0x8fa3bd,
    cloudShadow: 0x15263c,
    sunDirection: new THREE.Vector3(0.42, 0.52, -0.42).normalize(),
    sunIntensity: 0.45,
    cloudCoverage: 0.30,
    cloudSpeed: 0.004,
    hazeStrength: 0.35,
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

// 3-octave base mass: smooth enough to leave rounded silhouettes to the billows.
float fbm3(vec2 p) {
  float sum = 0.0;
  float amp = 0.5;
  mat2 rot = mat2(0.80, 0.60, -0.60, 0.80);
  for (int i = 0; i < 3; i++) {
    sum += amp * valueNoise(p);
    p = rot * p * 2.03 + vec2(17.1, 9.3);
    amp *= 0.52;
  }
  return sum;
}

// Billowy 2-octave lobes: rounded cauliflower puffs for the cloud edge.
float billow2(vec2 p) {
  mat2 rot = mat2(0.80, 0.60, -0.60, 0.80);
  float a = 1.0 - abs(2.0 * valueNoise(p) - 1.0);
  float b = 1.0 - abs(2.0 * valueNoise(rot * p * 2.13 + vec2(9.7, 3.1)) - 1.0);
  return a * 0.62 + b * 0.38;
}

// Complete cumulus density field: smooth broad mass + rounded billow lobes
// at two scales so the silhouette reads as stacked cauliflower puffs.
float cloudField(vec2 q) {
  float body = fbm3(q * 1.05);
  float lumps = billow2(q * 2.4 + vec2(4.1, 8.3));
  float puffs = billow2(q * 6.0 + vec2(2.3, 7.4));
  float fine = valueNoise(q * 19.0 + vec2(5.5, 2.2));
  return body + (lumps - 0.5) * 0.30 + (puffs - 0.5) * 0.085 + (fine - 0.5) * 0.02;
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
  float up = max(h, 0.0);

  // Rayleigh-like gradient: pale horizon blue into saturated zenith blue. The
  // 0.52 exponent keeps the mid-sky (where the street-level camera looks) blue
  // instead of washing out a third of the frame.
  float zenithMix = pow(clamp(up, 0.0, 1.0), 0.52);
  vec3 sky = mix(horizonColor, zenithColor, zenithMix);

  // Subtle brightening of the sky dome toward the sun's azimuth near the horizon.
  float sunDot = max(dot(dir, sunDirection), 0.0);
  float sunUp = smoothstep(-0.02, 0.06, h);
  vec2 dirAz = dir.xz / max(length(dir.xz), 1e-4);
  vec2 sunAz = sunDirection.xz / max(length(sunDirection.xz), 1e-4);
  float az = pow(max(dot(dirAz, sunAz), 0.0), 3.0) * (1.0 - smoothstep(0.0, 0.55, h));
  sky = mix(sky, sunColor, az * 0.20 * sunIntensity * sunUp);

  // Horizon haze band (aerial perspective base).
  float haze = exp(-up * 8.5) * hazeStrength;
  sky = mix(sky, hazeColor, clamp(haze, 0.0, 1.0));

  // Low sun: compact Mie glow (a wide soft halo, a brighter core, the disc)
  // instead of one blown-out white region.
  float glowWide = pow(sunDot, 12.0) * 0.05;
  float glowMid = pow(sunDot, 60.0) * 0.12;
  float glowTight = pow(sunDot, 420.0) * 0.40;
  sky += sunColor * (glowWide + glowMid + glowTight) * sunIntensity * sunUp;
  float sunDisc = smoothstep(0.99972, 0.99992, sunDot) * sunUp;
  sky += sunColor * sunDisc * (1.8 * sunIntensity + 0.4);

  // Cumulus cloud deck: domain-warped mass with billowed edge detail. A second
  // field sample shifted toward the sun gives a directional derivative that is
  // used for lit/shaded flank shading (not just a flat white silhouette).
  float cloudAlpha = 0.0;
  if (h > 0.002) {
    vec2 wind = vec2(time * cloudSpeed, time * cloudSpeed * 0.35);
    vec2 plane = dir.xz / (h + 0.15) * cloudScale + wind;

    vec2 warp = vec2(
      valueNoise(plane * 0.62 + vec2(4.2, 1.7)),
      valueNoise(plane * 0.62 + vec2(19.3, 7.9))
    ) - 0.5;
    vec2 q = plane + warp * 0.60;

    float field = cloudField(q);
    float fieldSun = cloudField(q + sunAz * 0.14);
    float threshold = 1.0 - cloudCoverage;
    float density = smoothstep(threshold, threshold + 0.035, field);

    // Directional derivative toward the sun: >0 = sun-facing flank, <0 = lee.
    float lit = clamp(0.50 + (field - fieldSun) * 5.5, 0.0, 1.0);
    // Dense cores sit lower in the cloud mass and read a touch darker.
    lit = clamp(lit + (0.5 - smoothstep(threshold, threshold + 0.30, field)) * 0.35, 0.0, 1.0);

    vec3 cloudTint = mix(cloudShadow, cloudColor, smoothstep(0.18, 0.82, lit));
    cloudTint *= 0.82 + 0.22 * lit;
    // Warm sun-facing crown where the cloud looks toward the sun.
    cloudTint = mix(cloudTint, sunColor * 1.10, 0.16 * pow(sunDot, 4.0) * lit);
    // Silver lining where thin cloud edges catch the sun.
    float rim = density * (1.0 - density) * 4.0;
    cloudTint += sunColor * rim * (0.06 + 0.30 * pow(sunDot, 5.0)) * sunIntensity;

    // Low clouds fade into the same haze band as the horizon instead of
    // disappearing behind a hard clear strip.
    float horizonFade = smoothstep(0.0, 0.06, h);
    float distanceHaze = 1.0 - smoothstep(0.05, 0.42, h);
    cloudTint = mix(cloudTint, hazeColor, distanceHaze * 0.55);
    cloudAlpha = density * horizonFade * 0.97;
    sky = mix(sky, cloudTint, cloudAlpha);
  }

  // Stars are only evaluated for the night preset (uniform branch = free by day).
  if (starVisibility > 0.001 && h > 0.0) {
    sky += vec3(0.82, 0.88, 1.0) * starField(dir) * starVisibility * (1.0 - cloudAlpha * 0.8);
  }

  // Below the horizon ease toward a darker haze instead of a hard seam.
  float below = 1.0 - smoothstep(-0.25, 0.0, h);
  sky = mix(sky, horizonColor * 0.82, below);

  // Sub-LSB dither: hides 8-bit banding in the long, smooth sky gradient.
  sky += (hash21(gl_FragCoord.xy) - 0.5) / 255.0;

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
    cloudScale: { value: 1.25 },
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
