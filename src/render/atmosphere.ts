/**
 * BIKE MOSCOW — time of day, lighting and atmospheric weather (agent 092).
 *
 * AtmosphereController owns the complete lighting rig for one scene:
 *   - `sun`     THREE.DirectionalLight — the sun (afternoon/golden) or moon (night),
 *               its only shadow caster;
 *   - `hemi`    THREE.HemisphereLight — sky/ground fill;
 *   - `ambient` THREE.AmbientLight — small approximate bounced ambient;
 *   - `fog`     THREE.FogExp2 assigned to scene.fog;
 *   - `sky`     the createSky() shader rig (src/render/sky.ts).
 *
 * Presets, applied with applyPreset(name), cycled with cycle():
 *   afternoon — warm summer mid-afternoon: sun 1.0 sky strength, pale blue-grey
 *               haze (density 0.00042), exposure 1.0, 2048 shadow map (default)
 *   golden    — low golden-hour sun: warm sun/haze colour, denser haze (0.00052),
 *               exposure 1.05, 1024 shadow map
 *   night     — pale blue moon light, stars, dark blue haze (density 0.00062),
 *               dim fill, exposure 0.82, 512 shadow map
 *
 * Every preset drives the sky rig's own preset first, then mirrors its sun
 * colour, direction and relative strength onto the DirectionalLight; switches
 * the shared river material through
 * applyWaterPreset(getSharedWaterMaterial(), name), and updates fog colour,
 * fog density, exposure, shadow bias and shadow map size.
 *
 * Usage:
 *   const atmosphere = new AtmosphereController(scene, renderer); // afternoon
 *   atmosphere.setShadowFocus(playerX, playerZ);  // only when the focus moves
 *   atmosphere.update(dt, camera);                // once per frame
 *   atmosphere.cycle();                            // afternoon -> golden -> night
 *   atmosphere.dispose();
 *
 * update() is deliberately tiny: it just advances the sky shader. The caller
 * pushes the shadow focus along XZ via setShadowFocus(), keeping the 120 m
 * half-extent orthographic shadow camera around the action.
 */
import * as THREE from 'three';
import { createSky, type SkyRig } from './sky';
import { applyWaterPreset } from './waterMaterial';
import { getSharedWaterMaterial } from '../world/tileGeometry';

export type AtmospherePresetName = 'afternoon' | 'golden' | 'night';

export interface AtmosphereOptions {
  /** Build a sky-derived PMREM IBL environment (default true; off for low quality). */
  environment?: boolean;
  /** Double shadow-map resolution and widen shadow frustum to 150 m for the high preset. */
  highShadow?: boolean;
}

/** Order used by cycle(): afternoon -> golden -> night -> afternoon. */
const PRESET_ORDER: readonly AtmospherePresetName[] = ['afternoon', 'golden', 'night'];

/** Orthographic shadow-camera half-extent in metres, centred on the focus. */
const SHADOW_EXTENT = 105;
/** Distance from the focus to the DirectionalLight, in metres (depth range). */
const SUN_DISTANCE = 320;
const SHADOW_NEAR = 24;
const SHADOW_FAR = 600;

interface AtmospherePreset {
  /** Multiplier applied to sky.uniforms.sunIntensity for the DirectionalLight. */
  sunLightScale: number;
  hemiSky: number;
  hemiGround: number;
  hemiIntensity: number;
  ambientColor: number;
  ambientIntensity: number;
  exposure: number;
  fogDensity: number;
  shadowMapSize: 512 | 1024 | 2048;
  shadowBias: number;
  shadowNormalBias: number;
  /** PCF tap radius in shadow-map texels: 1 = crisp, 2-3 = soft summer penumbra. */
  shadowRadius: number;
  /** Scale of the sky-derived IBL environment (scene.environmentIntensity). */
  envIntensity: number;
}

const PRESETS: Record<AtmospherePresetName, AtmospherePreset> = {
  afternoon: {
    sunLightScale: 3.9, // sky sunIntensity 1.0  -> 3.9 (warmer, lower afternoon sun)
    hemiSky: 0xa6c2e5,
    hemiGround: 0x9d8868,
    hemiIntensity: 0.90,
    ambientColor: 0xa6bcd6,
    ambientIntensity: 0.072,
    exposure: 1.015,
    fogDensity: 0.00034,
    shadowMapSize: 2048,
    shadowBias: -0.0003,
    shadowNormalBias: 0.25,
    shadowRadius: 2.2,
    envIntensity: 0.44,
  },
  golden: {
    sunLightScale: 2.9, // sky sunIntensity 1.25 -> 3.6
    hemiSky: 0xffc999,
    hemiGround: 0x6a4d3a,
    hemiIntensity: 0.6,
    ambientColor: 0xffc896,
    ambientIntensity: 0.08,
    exposure: 1.05,
    fogDensity: 0.00042,
    shadowMapSize: 1024,
    shadowBias: -0.0007,
    shadowNormalBias: 0.4,
    shadowRadius: 3.0,
    envIntensity: 0.30,
  },
  night: {
    sunLightScale: 1.6, // sky sunIntensity 0.45 -> 0.72
    hemiSky: 0x516b96,
    hemiGround: 0x18202e,
    hemiIntensity: 0.46,
    ambientColor: 0x8fa9d0,
    ambientIntensity: 0.1,
    exposure: 0.82,
    fogDensity: 0.00062,
    shadowMapSize: 512,
    shadowBias: -0.0011,
    shadowNormalBias: 0.6,
    shadowRadius: 1.8,
    envIntensity: 0.16,
  },
};

export class AtmosphereController {
  /** Sun / moon DirectionalLight; the only shadow caster in this rig. */
  readonly sun: THREE.DirectionalLight;
  /** Sky/ground fill light. */
  readonly hemi: THREE.HemisphereLight;
  /** Small approximate bounced ambient. */
  readonly ambient: THREE.AmbientLight;
  /** The createSky() shader rig (mesh is already added to the scene). */
  readonly sky: SkyRig;
  /** Current scene.fog (FogExp2); colours/density change with the preset. */
  readonly fog: THREE.FogExp2;
  /** Unit vector pointing from the shadow focus towards the sun. */
  readonly sunDirection = new THREE.Vector3(0, 1, 0);
  /** Current time-of-day preset; start it with the afternoon default. */
  preset: AtmospherePresetName = 'afternoon';

  private readonly scene: THREE.Scene;
  private readonly renderer: THREE.WebGLRenderer;
  private readonly previousFog: THREE.Fog | THREE.FogExp2 | null;
  private readonly previousExposure: number;
  private readonly previousShadowEnabled: boolean;
  private readonly previousShadowType: THREE.ShadowMapType;
  private focusX = 0;
  private focusZ = 0;
  private focusY = 0;
  private disposed = false;

  /** Sky-derived PMREM environment (PBR ambient/specular IBL); null when disabled. */
  private environmentRT: THREE.WebGLRenderTarget | null = null;
  private environmentEnabled: boolean;
  private readonly highShadow: boolean;
  private readonly shadowExtent: number;

  constructor(scene: THREE.Scene, renderer: THREE.WebGLRenderer, options: AtmosphereOptions = {}) {
    this.environmentEnabled = options.environment !== false;
    this.highShadow = !!options.highShadow;
    this.shadowExtent = this.highShadow ? 140 : SHADOW_EXTENT;
    this.scene = scene;
    this.renderer = renderer;
    this.previousFog = scene.fog ?? null;
    this.previousExposure = renderer.toneMappingExposure;
    this.previousShadowEnabled = renderer.shadowMap.enabled;
    this.previousShadowType = renderer.shadowMap.type;

    // The sky rig adds its own camera-following sphere to the scene.
    this.sky = createSky(scene, renderer);

    this.sun = new THREE.DirectionalLight(0xffffff, 1);
    this.sun.name = 'BikeMoscowSun';
    this.sun.castShadow = true;
    const shadowCamera = this.sun.shadow.camera;
    shadowCamera.left = -this.shadowExtent;
    shadowCamera.right = this.shadowExtent;
    shadowCamera.top = this.shadowExtent;
    shadowCamera.bottom = -this.shadowExtent;
    shadowCamera.near = SHADOW_NEAR;
    shadowCamera.far = SHADOW_FAR;
    shadowCamera.updateProjectionMatrix();
    this.sun.shadow.mapSize.set(2048, 2048);
    this.sun.target.position.set(0, 0, 0);
    scene.add(this.sun);
    scene.add(this.sun.target);

    this.hemi = new THREE.HemisphereLight(0xffffff, 0x444444, 1);
    this.hemi.name = 'BikeMoscowHemisphere';
    scene.add(this.hemi);

    this.ambient = new THREE.AmbientLight(0xffffff, 0.14);
    this.ambient.name = 'BikeMoscowAmbient';
    scene.add(this.ambient);

    this.fog = new THREE.FogExp2(0xcfdad9, 0.00042);
    this.fog.name = 'BikeMoscowFog';
    scene.fog = this.fog;

    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFShadowMap;

    this.applyPreset('afternoon');
  }

  /**
   * Switch time of day. The sky rig is the source of truth for sun colour,
   * direction and relative strength; the DirectionalLight mirrors it. Fog,
   * exposure, the shared river palette and the shadow-map resolution follow.
   */
  applyPreset(name: AtmospherePresetName): void {
    const p = PRESETS[name];
    if (this.disposed || !p) return;
    this.preset = name;

    this.sky.setPreset?.(name);
    // Shared river material lives with tileGeometry; match its palette to the sky.
    applyWaterPreset(getSharedWaterMaterial(), name);
    const uniforms = this.sky.uniforms;
    const skySunColor = uniforms.sunColor?.value as THREE.Color | undefined;
    if (skySunColor) this.sun.color.copy(skySunColor);
    const skySunDirection = uniforms.sunDirection?.value as THREE.Vector3 | undefined;
    if (skySunDirection) this.sunDirection.copy(skySunDirection).normalize();
    const skySunIntensity = uniforms.sunIntensity?.value;
    this.sun.intensity = (typeof skySunIntensity === 'number' ? skySunIntensity : 1) * p.sunLightScale;

    this.hemi.color.setHex(p.hemiSky);
    this.hemi.groundColor.setHex(p.hemiGround);
    this.hemi.intensity = p.hemiIntensity;
    this.ambient.color.setHex(p.ambientColor);
    this.ambient.intensity = p.ambientIntensity;

    const skyFogColor = uniforms.hazeColor?.value as THREE.Color | undefined;
    if (skyFogColor) this.fog.color.copy(skyFogColor);
    this.fog.density = p.fogDensity;

    this.renderer.toneMappingExposure = p.exposure;

    const shadow = this.sun.shadow;
    const shadowRes = Math.min(4096, p.shadowMapSize * (this.highShadow ? 2 : 1));
    shadow.mapSize.set(shadowRes, shadowRes);
    // A changed mapSize only takes effect when the old target is released.
    if (shadow.map) {
      shadow.map.dispose();
      shadow.map = null;
    }
    shadow.bias = p.shadowBias;
    shadow.normalBias = p.shadowNormalBias;
    shadow.radius = p.shadowRadius;
    shadow.needsUpdate = true;
    this.renderer.shadowMap.needsUpdate = true;

    this.placeSun();
    if (this.environmentEnabled) this.refreshEnvironment(name);
  }

  /**
   * Build a PMREM environment map from the current sky rig so PBR materials
   * (landmarks, facades, glass, gold) pick up coherent sky-coloured diffuse fill
   * and specular reflections instead of relying on ambient/hemisphere only.
   * One-off cost per preset change; skipped on low quality.
   */
  private refreshEnvironment(name: AtmospherePresetName): void {
    if (this.disposed) return;
    let envScene: THREE.Scene | null = null;
    let rig: SkyRig | null = null;
    let pmrem: THREE.PMREMGenerator | null = null;
    try {
      envScene = new THREE.Scene();
      rig = createSky(envScene, this.renderer);
      rig.setPreset?.(name);
      if (rig.uniforms.time) rig.uniforms.time.value = 0;
      pmrem = new THREE.PMREMGenerator(this.renderer);
      const rt = pmrem.fromScene(envScene, 0.04, 0.1, 5000);
      const old = this.environmentRT;
      this.environmentRT = rt;
      this.scene.environment = rt.texture;
      this.scene.environmentIntensity = PRESETS[name].envIntensity;
      if (old) old.dispose();
    } catch (err) {
      console.warn('environment map failed', err);
      this.environmentEnabled = false;
    } finally {
      if (pmrem) pmrem.dispose();
      if (rig) rig.dispose();
    }
  }

  /** Advance to the next time of day and return the selected preset name. */
  cycle(): AtmospherePresetName {
    if (this.disposed) return this.preset;
    const index = PRESET_ORDER.indexOf(this.preset);
    const next = PRESET_ORDER[(index + 1) % PRESET_ORDER.length];
    this.applyPreset(next);
    return this.preset;
  }

  /**
   * Per-frame update. Only the sky shader clock is advanced here; the shadow
   * focus is changed by the caller through setShadowFocus() when it moves.
   */
  update(dt: number, camera: THREE.Camera): void {
    if (this.disposed) return;
    this.sky.update(dt, camera);
  }

  /** Move the 120 m half-extent shadow frustum (and sun target) to x/z. */
  setShadowFocus(x: number, z: number, y = this.focusY): void {
    if (this.disposed) return;
    if (!Number.isFinite(x) || !Number.isFinite(z) || !Number.isFinite(y)) return;
    if (x === this.focusX && z === this.focusZ && y === this.focusY) return;
    this.focusX = x;
    this.focusZ = z;
    this.focusY = y;
    this.placeSun();
  }

  /** Remove every owned object and restore the renderer/scene settings. */
  dispose(): void {
    if (this.disposed) return;
    this.disposed = true;
    this.scene.remove(this.sun);
    this.scene.remove(this.sun.target);
    this.scene.remove(this.hemi);
    this.scene.remove(this.ambient);
    this.sun.shadow.dispose();
    this.sky.dispose();
    if (this.environmentRT) { if (this.scene.environment === this.environmentRT.texture) this.scene.environment = null; this.environmentRT.dispose(); this.environmentRT = null; }
    if (this.scene.fog === this.fog) this.scene.fog = this.previousFog;
    this.renderer.toneMappingExposure = this.previousExposure;
    this.renderer.shadowMap.enabled = this.previousShadowEnabled;
    this.renderer.shadowMap.type = this.previousShadowType;
    this.renderer.shadowMap.needsUpdate = true;
  }

  /** Keep the DirectionalLight 600 m along sunDirection from the focus. */
  private placeSun(): void {
    const d = this.sunDirection;
    this.sun.target.position.set(this.focusX, this.focusY, this.focusZ);
    this.sun.position.set(
      this.focusX + d.x * SUN_DISTANCE,
      this.focusY + d.y * SUN_DISTANCE,
      this.focusZ + d.z * SUN_DISTANCE,
    );
    this.sun.target.updateMatrixWorld();
  }
}
