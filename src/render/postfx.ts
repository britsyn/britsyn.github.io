/**
 * BIKE MOSCOW — lightweight photographic post-processing (postfx).
 *
 * Render chain (HDR linear -> display):
 *   RenderPass (MSAA 4x HalfFloat target)
 *     -> UnrealBloomPass  (subtle sun/sky/white-stone highlight bloom)
 *     -> OutputPass       (renderer ACES tone mapping + sRGB output)
 *     -> GradePass        (filmic contrast, gentle saturation, warm/cool split tone, vignette)
 *
 * Deliberately subtle: the grade must read as "summer afternoon photograph", not as a filter.
 * The pass is optional and owned by main.ts: it is enabled for the default quality preset,
 * can be forced with ?postfx=1 (also under quality=low for QA captures) and disabled with
 * ?postfx=0. Every pass is disposed in dispose(); the module allocates nothing per frame.
 */
import * as THREE from 'three';
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js';
import { OutputPass } from 'three/addons/postprocessing/OutputPass.js';
import { ShaderPass } from 'three/addons/postprocessing/ShaderPass.js';

/** Final display-space grade. Runs after OutputPass (input is tone-mapped sRGB 0..1). */
const GradeShader = {
  name: 'BikeMoscowGradeShader',
  uniforms: {
    tDiffuse: { value: null as THREE.Texture | null },
    texel: { value: new THREE.Vector2(1 / 1440, 1 / 900) },
    contrast: { value: 0.20 },
    saturation: { value: 1.09 },
    vignette: { value: 0.16 },
    sharpness: { value: 0.24 },
  },
  vertexShader: /* glsl */ `
    varying vec2 vUv;
    void main() {
      vUv = uv;
      gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
    }
  `,
  fragmentShader: /* glsl */ `
    uniform sampler2D tDiffuse;
    uniform vec2 texel;
    uniform float contrast;
    uniform float saturation;
    uniform float vignette;
    uniform float sharpness;
    varying vec2 vUv;

    float gradeHash(vec2 p) {
      return fract(sin(dot(p, vec2(12.9898, 78.233))) * 43758.5453);
    }

    void main() {
      vec3 col = texture2D(tDiffuse, vUv).rgb;

      // Restrained unsharp mask: restores the crispness a 0.8 DPR capture
      // loses, clamped so facade edges never halo.
      if (sharpness > 0.001) {
        vec3 blur = (
          texture2D(tDiffuse, vUv + vec2(texel.x, 0.0)).rgb +
          texture2D(tDiffuse, vUv - vec2(texel.x, 0.0)).rgb +
          texture2D(tDiffuse, vUv + vec2(0.0, texel.y)).rgb +
          texture2D(tDiffuse, vUv - vec2(0.0, texel.y)).rgb
        ) * 0.25;
        col += clamp(col - blur, -0.08, 0.08) * sharpness;
      }

      // Filmic S-curve around mid-grey: deepens the toe, lifts the shoulder.
      vec3 sCurve = col * col * (3.0 - 2.0 * col);
      col = mix(col, sCurve, contrast);

      // Luminance-preserving saturation.
      float l = dot(col, vec3(0.2126, 0.7152, 0.0722));
      col = mix(vec3(l), col, saturation);

      // Split tone: warm sunlit highlights, slightly cool shadows.
      col += vec3(0.018, 0.007, -0.012) * smoothstep(0.52, 1.0, l);
      col += vec3(-0.007, 0.001, 0.010) * (1.0 - smoothstep(0.0, 0.42, l));

      // Faint warm white balance for a summer-afternoon sun.
      col *= vec3(1.012, 1.0, 0.988);

      // Soft optical vignette (corners only).
      vec2 q = vUv - 0.5;
      col *= 1.0 - dot(q, q) * vignette;

      // Sub-LSB dither so the sky gradient cannot band on 8-bit displays.
      col += (gradeHash(gl_FragCoord.xy) - 0.5) / 255.0;

      gl_FragColor = vec4(clamp(col, 0.0, 1.0), 1.0);
    }
  `,
};

export interface PostFXOptions {
  /** Bloom intensity (default 0.16 = very subtle). */
  bloomStrength?: number;
}

export class PostFX {
  private readonly renderer: THREE.WebGLRenderer;
  private readonly composer: EffectComposer;
  private readonly bloom: UnrealBloomPass;
  private readonly output: OutputPass;
  private readonly grade: ShaderPass;
  private readonly renderTarget: THREE.WebGLRenderTarget;
  private disposed = false;
  private readonly previousAutoReset: boolean;
  private width = 1;
  private height = 1;
  private pixelRatio = 1;

  constructor(renderer: THREE.WebGLRenderer, scene: THREE.Scene, camera: THREE.Camera, options: PostFXOptions = {}) {
    this.renderer = renderer;
    this.previousAutoReset = renderer.info.autoReset;
    renderer.info.autoReset = false;
    const size = renderer.getDrawingBufferSize(new THREE.Vector2());
    this.pixelRatio = renderer.getPixelRatio();
    this.width = Math.max(1, Math.round(size.x / this.pixelRatio));
    this.height = Math.max(1, Math.round(size.y / this.pixelRatio));

    const rt = new THREE.WebGLRenderTarget(Math.max(1, size.x), Math.max(1, size.y), {
      type: THREE.HalfFloatType,
      depthBuffer: true,
      samples: 4,
    });
    rt.texture.name = 'BikeMoscowPostFX';
    this.renderTarget = rt;

    this.composer = new EffectComposer(renderer, rt);
    this.composer.setPixelRatio(this.pixelRatio);
    this.composer.setSize(this.width, this.height);

    this.composer.addPass(new RenderPass(scene, camera));

    this.bloom = new UnrealBloomPass(new THREE.Vector2(this.width, this.height), options.bloomStrength ?? 0.16, 0.45, 0.92);
    this.composer.addPass(this.bloom);

    this.output = new OutputPass();
    this.composer.addPass(this.output);

    this.grade = new ShaderPass(GradeShader);
    this.grade.renderToScreen = true;
    this.composer.addPass(this.grade);
    this.updateTexel();
  }

  /** Point the sharpening kernel at the current HDR target resolution. */
  private updateTexel(): void {
    const texel = this.grade.uniforms.texel.value as THREE.Vector2;
    texel.set(1 / Math.max(1, this.width * this.pixelRatio), 1 / Math.max(1, this.height * this.pixelRatio));
  }

  /** Resize in CSS pixels + device pixel ratio (call from the app resize handler). */
  setSize(width: number, height: number, pixelRatio: number): void {
    if (this.disposed) return;
    this.width = Math.max(1, width);
    this.height = Math.max(1, height);
    this.pixelRatio = Math.max(0.5, pixelRatio);
    this.composer.setPixelRatio(this.pixelRatio);
    this.composer.setSize(this.width, this.height);
    this.updateTexel();
  }

  /** Render one frame through the whole chain. */
  render(): void {
    if (this.disposed) return;
    // composer issues several renderer.render() calls (scene + bloom mips + grade),
    // so accumulate renderer.info across the frame instead of reporting only the last quad.
    this.renderer.info.reset();
    this.composer.render();
  }

  /** True while the bloom pass contributes visible light (handy for tuning/QA). */
  get bloomStrength(): number { return this.bloom.strength; }
  set bloomStrength(v: number) { this.bloom.strength = v; }

  dispose(): void {
    if (this.disposed) return;
    this.disposed = true;
    this.bloom.dispose();
    this.output.dispose();
    this.grade.dispose();
    this.composer.dispose();
    this.renderTarget.dispose();
    this.renderer.info.autoReset = this.previousAutoReset;
  }
}
