/**
 * BIKE MOSCOW — animated Moscow River water material (Team 06 / atmosphere).
 *
 * createWaterMaterial() returns one opaque THREE.ShaderMaterial with:
 *   - six domain-warped analytic sine wave trains for shape (Y displacement)
 *     and normal perturbation, animated by `time`, with a screen-space
 *     derivative LOD that calms tiny ripples at a distance;
 *   - Schlick-Fresnel mixing of deep/shallow teal water with a reflected
 *     horizon->sky gradient;
 *   - sun glints from the reflected view vector, plus a broad sun sheen;
 *   - Three fog support (material.fog = true) and tone mapping / colour-space
 *     chunks, so it matches the surrounding scene output pipeline.
 * No textures, render targets, vertex colours or external assets are needed.
 *
 * Usage with any planar water geometry:
 *   const water = createWaterMaterial();
 *   const mesh = new THREE.Mesh(riverGeometry, water);   // XZ polygon, any Y
 *   // each frame (or use the manual uniform):
 *   water.userData.tick(dt);          // adds dt seconds to water.uniforms.time
 *   // optional time-of-day match:
 *   water.userData.applyPreset('afternoon');
 *
 * The vertex shader computes world XZ through modelMatrix, so a merged tile
 * mesh (local 0..1024 coordinates placed by the tile group) has no seams at
 * tile borders. Positions only move in Y; XZ footprint is unchanged. For a
 * floating-origin group translated by (dx, dz) every frame, set waveOrigin
 * (Vector2) to (dx, dz) to pin the ripples to absolute world XZ.
 *
 * Tuning knobs (water.uniforms[name].value):
 *   shallowColor, deepColor, skyColor, horizonColor, sunColor (THREE.Color)
 *   sunDirection (Vector3, default matches createSky() afternoon)
 *   waveHeight (m, default 0.10)  · normalStrength (default 1.75)
 *   waveScale (ripple frequency multiplier, 1) · flowSpeed (time multiplier, 1)
 *   glintStrength (1.35) · specularPower (190) · waveOrigin (Vector2)
 *   time (seconds; use userData.tick(dt) or update it yourself)
 *
 * The material is fully opaque (transparent=false, depthWrite=true, alpha=1),
 * DoubleSide (water rings can wind either way) and polygon-offset toward the
 * camera slightly to win cleanly against a coincident terrain surface.
 */
import * as THREE from 'three';

export type WaterPresetName = 'afternoon' | 'golden' | 'night';

interface WaterPreset {
  deep: number;
  shallow: number;
  sky: number;
  horizon: number;
  sun: number;
  sunDirection: readonly [number, number, number];
  glintStrength: number;
}

const WATER_PRESETS: Record<WaterPresetName, WaterPreset> = {
  afternoon: {
    deep: 0x1a4052,
    shallow: 0x4c8291,
    sky: 0x72a6d4,
    horizon: 0xcfe0ee,
    sun: 0xffedc8,
    sunDirection: [-0.86, 0.42, 0.29],
    glintStrength: 0.95,
  },
  golden: {
    deep: 0x1e3d52,
    shallow: 0x6f8488,
    sky: 0x6a8cbb,
    horizon: 0xffb46b,
    sun: 0xffd08a,
    sunDirection: [-0.94, 0.18, 0.30],
    glintStrength: 1.25,
  },
  night: {
    deep: 0x061624,
    shallow: 0x18394c,
    sky: 0x2c4463,
    horizon: 0x2a3c55,
    sun: 0xbcd2f4,
    sunDirection: [0.42, 0.52, -0.42],
    glintStrength: 0.5,
  },
};

const waterVertexShader = `

uniform float time;
uniform float waveHeight;
uniform float waveScale;
uniform float flowSpeed;
uniform vec2 waveOrigin;

varying vec3 vWorldPos;

#include <fog_pars_vertex>


float riverHash21(vec2 p) {
  p = fract(p * vec2(123.34, 456.21));
  p += dot(p, p + 45.32);
  return fract(p.x * p.y);
}

float riverNoise(vec2 p) {
  vec2 i = floor(p);
  vec2 f = fract(p);
  f = f * f * (3.0 - 2.0 * f);
  float a = riverHash21(i);
  float b = riverHash21(i + vec2(1.0, 0.0));
  float c = riverHash21(i + vec2(0.0, 1.0));
  float d = riverHash21(i + vec2(1.0, 1.0));
  return mix(mix(a, b, f.x), mix(c, d, f.x), f.y);
}

// Slow domain warp: bends otherwise too-regular sine crests into patchy ripples.
// Evaluated in both vertex (displacement) and fragment (normal).
vec2 riverWarp(vec2 p, float t) {
  vec2 a = vec2(
    riverNoise(p * 0.061 + vec2(17.3 + t * 0.018, 4.1)),
    riverNoise(p * 0.061 + vec2(3.7, 9.2 - t * 0.014))
  );
  return (a - 0.5) * 4.6;
}

// Six directional sine trains: x = height (-1..1), yz = gradient d(height)/d(x,z).
// Two long swells, medium chop and fine ripples; analytic, no texture taps.
// footprint = world metres per pixel; each train is filtered when its wavelength
// approaches the pixel size (cheap analytic anti-aliasing for the normal).
vec3 riverWaves(vec2 p, float t, float scale, float footprint) {
  vec3 acc = vec3(0.0);
  vec2 w;
  float a;
  float f;
  float phase;
  float wgt;
  float lod = scale * footprint * 0.35;

  w = vec2(0.94, 0.34); a = 0.45; f = 0.31;
  phase = dot(p, w) * f * scale + t * 0.90;
  wgt = 1.0 / (1.0 + 1.0 * f * f * lod * lod);
  acc.x += a * wgt * sin(phase);
  acc.yz += w * (a * f * scale * wgt * cos(phase));

  w = vec2(-0.42, 0.91); a = 0.25; f = 0.57;
  phase = dot(p, w) * f * scale + t * 1.35;
  wgt = 1.0 / (1.0 + 1.0 * f * f * lod * lod);
  acc.x += a * wgt * sin(phase);
  acc.yz += w * (a * f * scale * wgt * cos(phase));

  w = vec2(0.70, -0.71); a = 0.16; f = 1.13;
  phase = dot(p, w) * f * scale + t * 1.90;
  wgt = 1.0 / (1.0 + 1.0 * f * f * lod * lod);
  acc.x += a * wgt * sin(phase);
  acc.yz += w * (a * f * scale * wgt * cos(phase));

  w = vec2(-0.83, -0.56); a = 0.09; f = 2.32;
  phase = dot(p, w) * f * scale + t * 2.80;
  wgt = 1.0 / (1.0 + 1.0 * f * f * lod * lod);
  acc.x += a * wgt * sin(phase);
  acc.yz += w * (a * f * scale * wgt * cos(phase));

  w = vec2(0.93, 0.37); a = 0.045; f = 3.70;
  phase = dot(p, w) * f * scale + t * 3.30;
  wgt = 1.0 / (1.0 + 1.0 * f * f * lod * lod);
  acc.x += a * wgt * sin(phase);
  acc.yz += w * (a * f * scale * wgt * cos(phase));

  w = vec2(-0.68, 0.73); a = 0.022; f = 5.90;
  phase = dot(p, w) * f * scale + t * 4.10;
  wgt = 1.0 / (1.0 + 1.0 * f * f * lod * lod);
  acc.x += a * wgt * sin(phase);
  acc.yz += w * (a * f * scale * wgt * cos(phase));

  return acc;
}


void main() {
  vec4 worldPosition = modelMatrix * vec4(position, 1.0);
  float t = time * flowSpeed;

  // Ripple field is evaluated on XZ; moving only Y keeps the polygon foot-
  // print (and therefore tile boundaries) exactly where the mesh put it.
  vec2 wavePos = worldPosition.xz - waveOrigin;
  vec2 warped = wavePos + riverWarp(wavePos, t);
  worldPosition.y += waveHeight * riverWaves(warped, t, waveScale, 0.0).x;

  vWorldPos = worldPosition.xyz;
  vec4 mvPosition = viewMatrix * worldPosition;
  gl_Position = projectionMatrix * mvPosition;
  #include <fog_vertex>
}

`;

const waterFragmentShader = `

uniform float time;
uniform float waveHeight;
uniform float normalStrength;
uniform float waveScale;
uniform float flowSpeed;
uniform float glintStrength;
uniform float specularPower;
uniform vec2 waveOrigin;

uniform vec3 shallowColor;
uniform vec3 deepColor;
uniform vec3 skyColor;
uniform vec3 horizonColor;
uniform vec3 sunColor;
uniform vec3 sunDirection;

varying vec3 vWorldPos;

#include <fog_pars_fragment>


float riverHash21(vec2 p) {
  p = fract(p * vec2(123.34, 456.21));
  p += dot(p, p + 45.32);
  return fract(p.x * p.y);
}

float riverNoise(vec2 p) {
  vec2 i = floor(p);
  vec2 f = fract(p);
  f = f * f * (3.0 - 2.0 * f);
  float a = riverHash21(i);
  float b = riverHash21(i + vec2(1.0, 0.0));
  float c = riverHash21(i + vec2(0.0, 1.0));
  float d = riverHash21(i + vec2(1.0, 1.0));
  return mix(mix(a, b, f.x), mix(c, d, f.x), f.y);
}

// Slow domain warp: bends otherwise too-regular sine crests into patchy ripples.
// Evaluated in both vertex (displacement) and fragment (normal).
vec2 riverWarp(vec2 p, float t) {
  vec2 a = vec2(
    riverNoise(p * 0.061 + vec2(17.3 + t * 0.018, 4.1)),
    riverNoise(p * 0.061 + vec2(3.7, 9.2 - t * 0.014))
  );
  return (a - 0.5) * 4.6;
}

// Six directional sine trains: x = height (-1..1), yz = gradient d(height)/d(x,z).
// Two long swells, medium chop and fine ripples; analytic, no texture taps.
// footprint = world metres per pixel; each train is filtered when its wavelength
// approaches the pixel size (cheap analytic anti-aliasing for the normal).
vec3 riverWaves(vec2 p, float t, float scale, float footprint) {
  vec3 acc = vec3(0.0);
  vec2 w;
  float a;
  float f;
  float phase;
  float wgt;
  float lod = scale * footprint * 0.35;

  w = vec2(0.94, 0.34); a = 0.45; f = 0.31;
  phase = dot(p, w) * f * scale + t * 0.90;
  wgt = 1.0 / (1.0 + 1.0 * f * f * lod * lod);
  acc.x += a * wgt * sin(phase);
  acc.yz += w * (a * f * scale * wgt * cos(phase));

  w = vec2(-0.42, 0.91); a = 0.25; f = 0.57;
  phase = dot(p, w) * f * scale + t * 1.35;
  wgt = 1.0 / (1.0 + 1.0 * f * f * lod * lod);
  acc.x += a * wgt * sin(phase);
  acc.yz += w * (a * f * scale * wgt * cos(phase));

  w = vec2(0.70, -0.71); a = 0.16; f = 1.13;
  phase = dot(p, w) * f * scale + t * 1.90;
  wgt = 1.0 / (1.0 + 1.0 * f * f * lod * lod);
  acc.x += a * wgt * sin(phase);
  acc.yz += w * (a * f * scale * wgt * cos(phase));

  w = vec2(-0.83, -0.56); a = 0.09; f = 2.32;
  phase = dot(p, w) * f * scale + t * 2.80;
  wgt = 1.0 / (1.0 + 1.0 * f * f * lod * lod);
  acc.x += a * wgt * sin(phase);
  acc.yz += w * (a * f * scale * wgt * cos(phase));

  w = vec2(0.93, 0.37); a = 0.045; f = 3.70;
  phase = dot(p, w) * f * scale + t * 3.30;
  wgt = 1.0 / (1.0 + 1.0 * f * f * lod * lod);
  acc.x += a * wgt * sin(phase);
  acc.yz += w * (a * f * scale * wgt * cos(phase));

  w = vec2(-0.68, 0.73); a = 0.022; f = 5.90;
  phase = dot(p, w) * f * scale + t * 4.10;
  wgt = 1.0 / (1.0 + 1.0 * f * f * lod * lod);
  acc.x += a * wgt * sin(phase);
  acc.yz += w * (a * f * scale * wgt * cos(phase));

  return acc;
}


void main() {
  float t = time * flowSpeed;
  vec2 wavePos = vWorldPos.xz - waveOrigin;
  vec2 warped = wavePos + riverWarp(wavePos, t);

  // World metres per pixel (max of both screen directions) drives the LOD.
  float footprint = min(max(length(dFdx(vWorldPos.xz)), length(dFdy(vWorldPos.xz))), 8.0);

  // Broad directional swells only: evaluate the analytic wave trains with a
  // deliberately large LOD footprint so fine coherent trains are filtered out.
  vec3 wave = riverWaves(warped, t, waveScale, 2.5);
  vec2 swellGrad = wave.yz;

  // Choppy irregular ripples from two advected value-noise octaves. This breaks
  // the long parallel sine crests that produced corrugated stripe bands at
  // grazing angles on the embankment, while keeping broad swell shape.
  vec2 n1 = wavePos * 0.085 + vec2(t * 0.055, -t * 0.032);
  vec2 n2 = wavePos * 0.21 + vec2(-t * 0.09, t * 0.062);
  float e = 0.25;
  float h0 = riverNoise(n1) + 0.55 * riverNoise(n2);
  float hx = riverNoise(n1 + vec2(e, 0.0)) + 0.55 * riverNoise(n2 + vec2(e, 0.0));
  float hz = riverNoise(n1 + vec2(0.0, e)) + 0.55 * riverNoise(n2 + vec2(0.0, e));
  vec2 ngrad = vec2(hx - h0, hz - h0) / e;
  vec2 chopGrad = ngrad * 0.15;

  // Footprint LOD: fetch of fine chop calms at distance / grazing angles.
  float fineFade = 1.0 / (1.0 + footprint * 0.9);
  vec2 grad = (chopGrad * 2.8 * mix(0.4, 1.0, fineFade) + swellGrad * 0.85) * (waveHeight * normalStrength);
  // Clamp slope so grazing highlights stay natural instead of banding.
  float glen = length(grad);
  if (glen > 0.20) grad *= 0.20 / glen;

  vec3 toCamera = cameraPosition - vWorldPos;
  float dist = length(toCamera);
  vec3 V = toCamera / max(dist, 0.0001);

  // Extra distance damping of the normal at very grazing angles.
  float grazingCalm = 1.0 / (1.0 + dist * 0.0025);
  grad *= grazingCalm;
  vec3 N = normalize(vec3(-grad.x, 1.0, -grad.y));

  float NdotV = clamp(dot(N, V), 0.0, 1.0);
  float fresnel = 0.02 + 0.98 * pow(1.0 - NdotV, 5.0);

  vec3 R = reflect(-V, N);
  vec3 reflection = mix(horizonColor, skyColor, pow(clamp(R.y, 0.0, 1.0), 0.45));

  float sunDot = max(dot(R, sunDirection), 0.0);
  float sunSpec = pow(sunDot, specularPower) * glintStrength + pow(sunDot, 14.0) * 0.05;

  // Wave crests lean toward the shallow river colour; troughs stay deep teal.
  float crest = clamp(0.5 + wave.x * 0.5, 0.0, 1.0);
  float shallowMix = clamp(0.12 + 0.35 * crest + 0.28 * pow(1.0 - NdotV, 2.0), 0.0, 1.0);
  vec3 body = mix(deepColor, shallowColor, shallowMix);

  vec3 color = mix(body, reflection, fresnel);
  color += sunColor * sunSpec * (0.35 + 0.65 * fresnel);

  gl_FragColor = vec4(color, 1.0);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
  #include <fog_fragment>
}

`;

export function createWaterMaterial(): THREE.ShaderMaterial {
  const sunDir = WATER_PRESETS.afternoon.sunDirection;
  const uniforms: Record<string, THREE.IUniform> = {
    time: { value: 0 },
    shallowColor: { value: new THREE.Color(WATER_PRESETS.afternoon.shallow) },
    deepColor: { value: new THREE.Color(WATER_PRESETS.afternoon.deep) },
    skyColor: { value: new THREE.Color(WATER_PRESETS.afternoon.sky) },
    horizonColor: { value: new THREE.Color(WATER_PRESETS.afternoon.horizon) },
    sunColor: { value: new THREE.Color(WATER_PRESETS.afternoon.sun) },
    sunDirection: { value: new THREE.Vector3(sunDir[0], sunDir[1], sunDir[2]).normalize() },
    waveHeight: { value: 0.10 },
    normalStrength: { value: 1.75 },
    waveScale: { value: 1.0 },
    flowSpeed: { value: 1.0 },
    glintStrength: { value: WATER_PRESETS.afternoon.glintStrength },
    specularPower: { value: 190.0 },
    waveOrigin: { value: new THREE.Vector2(0, 0) },
    // ShaderMaterial does not get UniformsLib automatically; these four let the
    // renderer drive standard scene fog (fog: true above) for this material.
    fogColor: { value: new THREE.Color(0xcfdad9) },
    fogDensity: { value: 0.00025 },
    fogNear: { value: 1 },
    fogFar: { value: 2000 },
  };

  const material = new THREE.ShaderMaterial({
    uniforms,
    vertexShader: waterVertexShader,
    fragmentShader: waterFragmentShader,
    side: THREE.DoubleSide,
    transparent: false,
    depthWrite: true,
    fog: true,
    toneMapped: true,
    polygonOffset: true,
    polygonOffsetFactor: -1,
    polygonOffsetUnits: -1,
  });
  material.name = 'BikeMoscowWater';

  const tick = (dt: number): void => {
    if (Number.isFinite(dt) && dt > 0) uniforms.time.value += dt;
  };

  const applyPreset = (name: WaterPresetName): void => {
    const p = WATER_PRESETS[name];
    if (!p) return;
    material.userData.preset = name;
    (uniforms.shallowColor.value as THREE.Color).setHex(p.shallow);
    (uniforms.deepColor.value as THREE.Color).setHex(p.deep);
    (uniforms.skyColor.value as THREE.Color).setHex(p.sky);
    (uniforms.horizonColor.value as THREE.Color).setHex(p.horizon);
    (uniforms.sunColor.value as THREE.Color).setHex(p.sun);
    (uniforms.sunDirection.value as THREE.Vector3).set(
      p.sunDirection[0], p.sunDirection[1], p.sunDirection[2],
    ).normalize();
    uniforms.glintStrength.value = p.glintStrength;
  };

  // Both entry points are available: material.userData.tick(dt) and direct
  // writes to material.uniforms.time.value.
  material.userData.uniforms = uniforms;
  material.userData.tick = tick;
  material.userData.applyPreset = applyPreset;
  material.userData.preset = 'afternoon';

  return material;
}

/** Convenience for the atmosphere controller: switch water colours to match a sky preset. */
export function applyWaterPreset(material: THREE.ShaderMaterial, name: WaterPresetName): void {
  const fn = material.userData.applyPreset;
  if (typeof fn === 'function') fn(name);
}
