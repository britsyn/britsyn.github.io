/**
 * BIKE MOSCOW - procedural summer-city soundscape.
 *
 * Everything here is synthesized at runtime with the Web Audio API. There are
 * no samples, no fetch calls and no external assets.
 *
 * Base graph (roughly 20 persistent nodes):
 *
 *   pink noise  -> lowpass  -> hum gain    -\
 *   white noise -> lowpass  -> rumble gain -\
 *   white noise -> bandpass -> wind gain   --+--> master gain --> destination
 *   white noise -> bandpass -> tyre gain   -/
 *   tick loop   -> tick gain               -/
 *   pink noise  -> bandpass -> whirr gain  -/
 *   slow LFO -> depth -> hum gain (subtle breathing)
 *
 * Bird phrases and the bell are short-lived oscillator voices that disconnect
 * themselves in their onended handlers, so the node count returns to its base.
 *
 * The class is deliberately defensive:
 *  - no audio object is created before start(), which is meant to be called
 *    from a user gesture;
 *  - missing Web Audio APIs, a blocked resume() or partial implementations
 *    never throw and simply leave the instance silent;
 *  - setRiding() may be called at frame rate: it only stores numbers and a
 *    small control timer applies smooth AudioParam targets;
 *  - dispose() stops every source and disconnects every node it ever created.
 */

type AudioContextConstructor = new (options?: AudioContextOptions) => AudioContext;

interface CityGraph {
  master: GainNode;
  windGain: GainNode;
  windFilter: BiquadFilterNode;
  tireGain: GainNode;
  tireFilter: BiquadFilterNode;
  tickGain: GainNode;
  tickSource: AudioBufferSourceNode;
  tickBaseRate: number;
  whirrGain: GainNode;
  whirrFilter: BiquadFilterNode;
}

interface RideTargets {
  windGain: number;
  windFrequency: number;
  tireGain: number;
  tireFrequency: number;
  tickGain: number;
  tickRate: number;
  whirrGain: number;
  whirrFrequency: number;
}

/** Sprint speed from ARCHITECTURE.md (m/s); used only to normalise dynamics. */
const MAX_RIDER_SPEED = 11;
const MASTER_LEVEL = 0.84;
const MIN_GAIN = 0.0001;
const TAU = Math.PI * 2;

function clamp(value: number, min: number, max: number): number {
  return value < min ? min : value > max ? max : value;
}

function isFiniteNumber(value: number): boolean {
  return typeof value === "number" && Number.isFinite(value);
}

/** Small deterministic PRNG so the noise beds are identical on every boot. */
function makeRng(seed: number): () => number {
  let state = seed >>> 0;
  return () => {
    state = (state + 0x6d2b79f5) >>> 0;
    let t = state;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function safeDisconnect(node: AudioNode): void {
  try {
    node.disconnect();
  } catch {
    /* already disconnected */
  }
}

function audioContextConstructor(): AudioContextConstructor | null {
  if (typeof window === "undefined") return null;
  try {
    const g = globalThis as typeof globalThis & {
      AudioContext?: AudioContextConstructor;
      webkitAudioContext?: AudioContextConstructor;
    };
    if (typeof g.AudioContext === "function") return g.AudioContext;
    if (typeof g.webkitAudioContext === "function") return g.webkitAudioContext;
  } catch {
    /* a locked-down getter */
  }
  return null;
}

export class CityAudio {
  private ctx: AudioContext | null = null;
  private graph: CityGraph | null = null;

  /** Every node and source ever created, so dispose() can silence the world. */
  private readonly nodes = new Set<AudioNode>();
  private readonly sources = new Set<AudioScheduledSourceNode>();

  private muted = false;
  private disposed = false;
  private starting: Promise<void> | null = null;

  private controlTimer: ReturnType<typeof setInterval> | null = null;
  private nextBirdAt = 0;
  private nextBellWallAt = -Infinity;

  private speed = 0;
  private sprinting = false;
  private appliedSpeed = Number.NaN;
  private appliedSprinting = false;

  private gestureHooked = false;
  private readonly onUserGesture = (): void => {
    const ctx = this.ctx;
    if (!ctx || this.disposed) return;
    if (ctx.state !== "running" && ctx.state !== "closed") this.nudgeResume(ctx);
  };

  constructor() {
    /* Silent on purpose: start() is the only entry point that creates audio. */
  }

  /**
   * Call from a user gesture. Safe to call repeatedly; a failure leaves the
   * instance silent and this Promise never rejects.
   */
  public async start(): Promise<void> {
    if (this.disposed) return;
    try {
      if (this.ctx) {
        if (this.ctx.state === "closed") {
          this.shutdownAudio();
        } else {
          await this.tryResume(this.ctx);
          return;
        }
      }
      if (this.starting) {
        await this.starting;
        return;
      }
      const boot = this.initialize();
      this.starting = boot;
      try {
        await boot;
      } finally {
        if (this.starting === boot) this.starting = null;
      }
    } catch {
      /* Audio is an enhancement only. Never break the ride for it. */
    }
  }

  private async initialize(): Promise<void> {
    if (this.disposed || this.ctx) return;
    const ctx = this.openContext();
    if (!ctx) return;
    this.ctx = ctx;

    try {
      this.buildGraph(ctx);
    } catch {
      this.shutdownAudio();
      return;
    }

    this.startControl();
    this.hookGestures();
    await this.tryResume(ctx);
    if (this.disposed || this.ctx !== ctx) return;

    // Apply whatever speed the rider already reported before start().
    this.applyRideTargets(ctx.currentTime, true);
    this.pump();
  }

  private openContext(): AudioContext | null {
    const Ctor = audioContextConstructor();
    if (!Ctor) return null;
    try {
      return new Ctor({ latencyHint: "interactive" });
    } catch {
      /* fall through to an older constructor signature */
    }
    try {
      return new Ctor();
    } catch {
      return null;
    }
  }

  private async tryResume(ctx: AudioContext): Promise<void> {
    if (ctx.state === "running" || ctx.state === "closed") return;
    try {
      const resumed = ctx.resume();
      if (resumed && typeof resumed.then === "function") {
        // A browser may keep this promise pending until an allowed gesture.
        // Never let start() hang on it for longer than a moment.
        await Promise.race([
          Promise.resolve(resumed).catch(() => undefined),
          new Promise<void>((resolve) => {
            setTimeout(resolve, 300);
          }),
        ]);
      }
    } catch {
      /* still locked; a later start() or gesture will try again */
    }
  }

  private nudgeResume(ctx: AudioContext): void {
    try {
      const resumed = ctx.resume();
      if (resumed && typeof resumed.catch === "function") {
        void resumed.catch(() => undefined);
      }
    } catch {
      /* ignore */
    }
  }

  private startControl(): void {
    if (this.controlTimer !== null) return;
    this.controlTimer = setInterval(() => this.pump(), 100);
  }

  private hookGestures(): void {
    if (this.gestureHooked || typeof window === "undefined") return;
    this.gestureHooked = true;
    try {
      window.addEventListener("pointerdown", this.onUserGesture, { passive: true });
      window.addEventListener("keydown", this.onUserGesture);
      window.addEventListener("touchstart", this.onUserGesture, { passive: true });
    } catch {
      /* non-fatal */
    }
  }

  private unhookGestures(): void {
    if (!this.gestureHooked) return;
    this.gestureHooked = false;
    try {
      window.removeEventListener("pointerdown", this.onUserGesture);
      window.removeEventListener("keydown", this.onUserGesture);
      window.removeEventListener("touchstart", this.onUserGesture);
    } catch {
      /* ignore */
    }
  }

  private trackNode<T extends AudioNode>(node: T): T {
    this.nodes.add(node);
    return node;
  }

  private trackSource<T extends AudioScheduledSourceNode>(source: T): T {
    this.nodes.add(source);
    this.sources.add(source);
    return source;
  }

  /** Remove a finished one-shot voice from the tracking sets. */
  private releaseVoice(voiceNodes: AudioNode[], source: AudioScheduledSourceNode): void {
    this.sources.delete(source);
    for (const node of voiceNodes) {
      this.nodes.delete(node);
      safeDisconnect(node);
    }
  }

  // ---------------------------------------------------------------------------
  // Graph construction
  // ---------------------------------------------------------------------------

  private buildGraph(ctx: AudioContext): void {
    const now = ctx.currentTime;

    const master = this.trackNode(ctx.createGain());
    master.gain.value = this.muted ? 0 : MASTER_LEVEL;
    master.connect(ctx.destination);

    const white = this.makeWhiteNoise(ctx, 4.3, 0x51f15e);
    const pink = this.makePinkNoise(ctx, 5.2, 0xa11ce5);

    // Warm bed: gently filtered pink noise with a very slow swell.
    const humSource = this.trackSource(ctx.createBufferSource());
    humSource.buffer = pink;
    humSource.loop = true;
    const humFilter = this.trackNode(ctx.createBiquadFilter());
    humFilter.type = "lowpass";
    humFilter.frequency.value = 430;
    humFilter.Q.value = 0.35;
    const humGain = this.trackNode(ctx.createGain());
    humGain.gain.value = 0.115;
    humSource.connect(humFilter);
    humFilter.connect(humGain);
    humGain.connect(master);

    // Distant low rumble: low-passed white noise, intentionally diffuse.
    const rumbleSource = this.trackSource(ctx.createBufferSource());
    rumbleSource.buffer = white;
    rumbleSource.loop = true;
    const rumbleFilter = this.trackNode(ctx.createBiquadFilter());
    rumbleFilter.type = "lowpass";
    rumbleFilter.frequency.value = 88;
    rumbleFilter.Q.value = 0.6;
    const rumbleGain = this.trackNode(ctx.createGain());
    rumbleGain.gain.value = 0.19;
    rumbleSource.connect(rumbleFilter);
    rumbleFilter.connect(rumbleGain);
    rumbleGain.connect(master);

    // Very slow amplitude drift for the two city beds.
    const lfo = this.trackSource(ctx.createOscillator());
    lfo.type = "sine";
    lfo.frequency.value = 0.047;
    const humDepth = this.trackNode(ctx.createGain());
    humDepth.gain.value = 0.014;
    lfo.connect(humDepth);
    humDepth.connect(humGain.gain);
    const rumbleDepth = this.trackNode(ctx.createGain());
    rumbleDepth.gain.value = 0.02;
    lfo.connect(rumbleDepth);
    rumbleDepth.connect(rumbleGain.gain);

    // Speed layer: broad band-passed noise = air moving past the rider.
    const windSource = this.trackSource(ctx.createBufferSource());
    windSource.buffer = white;
    windSource.loop = true;
    const windFilter = this.trackNode(ctx.createBiquadFilter());
    windFilter.type = "bandpass";
    windFilter.frequency.value = 320;
    windFilter.Q.value = 0.55;
    const windGain = this.trackNode(ctx.createGain());
    windGain.gain.value = 0.006;
    windSource.connect(windFilter);
    windFilter.connect(windGain);
    windGain.connect(master);

    // Brighter, tighter band = the tire whisper on asphalt.
    const tireSource = this.trackSource(ctx.createBufferSource());
    tireSource.buffer = white;
    tireSource.loop = true;
    const tireFilter = this.trackNode(ctx.createBiquadFilter());
    tireFilter.type = "bandpass";
    tireFilter.frequency.value = 1500;
    tireFilter.Q.value = 0.75;
    const tireGain = this.trackNode(ctx.createGain());
    tireGain.gain.value = 0;
    tireSource.connect(tireFilter);
    tireFilter.connect(tireGain);
    tireGain.connect(master);

    // Freewheel click pattern: a loop whose playbackRate follows road speed.
    const tick = this.makeTickBuffer(ctx);
    const tickSource = this.trackSource(ctx.createBufferSource());
    tickSource.buffer = tick.buffer;
    tickSource.loop = true;
    const tickGain = this.trackNode(ctx.createGain());
    tickGain.gain.value = 0;
    tickSource.connect(tickGain);
    tickGain.connect(master);

    // Faint high whirr that blends the ticks into the wind.
    const whirrSource = this.trackSource(ctx.createBufferSource());
    whirrSource.buffer = pink;
    whirrSource.loop = true;
    const whirrFilter = this.trackNode(ctx.createBiquadFilter());
    whirrFilter.type = "bandpass";
    whirrFilter.frequency.value = 1150;
    whirrFilter.Q.value = 1.6;
    const whirrGain = this.trackNode(ctx.createGain());
    whirrGain.gain.value = 0;
    whirrSource.connect(whirrFilter);
    whirrFilter.connect(whirrGain);
    whirrGain.connect(master);

    this.graph = {
      master,
      windGain,
      windFilter,
      tireGain,
      tireFilter,
      tickGain,
      tickSource,
      tickBaseRate: tick.baseRate,
      whirrGain,
      whirrFilter,
    };

    const initial = this.rideTargets();
    windGain.gain.value = initial.windGain;
    windFilter.frequency.value = initial.windFrequency;
    tireGain.gain.value = initial.tireGain;
    tireFilter.frequency.value = initial.tireFrequency;
    tickGain.gain.value = initial.tickGain;
    tickSource.playbackRate.value = initial.tickRate / tick.baseRate;
    whirrGain.gain.value = initial.whirrGain;
    whirrFilter.frequency.value = initial.whirrFrequency;

    // Different read offsets decorrelate the loops that share the noise bed.
    humSource.start(now, 0);
    rumbleSource.start(now, 0.6);
    lfo.start(now);
    windSource.start(now, 1.35);
    tireSource.start(now, 0.7);
    tickSource.start(now, 0);
    whirrSource.start(now, 1.1);
  }

  /** 1-channel white noise, peak-normalised to 0.9. */
  private makeWhiteNoise(ctx: AudioContext, seconds: number, seed: number): AudioBuffer {
    const rate = ctx.sampleRate;
    const frames = Math.max(1, Math.floor(rate * seconds));
    const buffer = ctx.createBuffer(1, frames, rate);
    const data = buffer.getChannelData(0);
    const rng = makeRng(seed);
    let peak = 0.0001;
    for (let i = 0; i < frames; i += 1) {
      const sample = rng() * 2 - 1;
      data[i] = sample;
      const magnitude = sample < 0 ? -sample : sample;
      if (magnitude > peak) peak = magnitude;
    }
    const scale = 0.9 / peak;
    for (let i = 0; i < frames; i += 1) data[i] *= scale;
    return buffer;
  }

  /**
   * Pink-ish noise via Paul Kellet's well-known seven-band filter. A warm-up
   * pass makes the loop boundary continuous, avoiding a visible seam in the
   * hum bed every 5.2 seconds.
   */
  private makePinkNoise(ctx: AudioContext, seconds: number, seed: number): AudioBuffer {
    const rate = ctx.sampleRate;
    const frames = Math.max(1, Math.floor(rate * seconds));
    const buffer = ctx.createBuffer(1, frames, rate);
    const data = buffer.getChannelData(0);
    const rng = makeRng(seed);

    let b0 = 0;
    let b1 = 0;
    let b2 = 0;
    let b3 = 0;
    let b4 = 0;
    let b5 = 0;
    let b6 = 0;
    const step = (white: number): number => {
      b0 = 0.99886 * b0 + white * 0.0555179;
      b1 = 0.99332 * b1 + white * 0.0750759;
      b2 = 0.969 * b2 + white * 0.153852;
      b3 = 0.8665 * b3 + white * 0.3104856;
      b4 = 0.55 * b4 + white * 0.5329522;
      b5 = -0.7616 * b5 - white * 0.016898;
      const pink = b0 + b1 + b2 + b3 + b4 + b5 + b6 + white * 0.5362;
      b6 = white * 0.115926;
      return pink;
    };

    // First pass only warms up the filter state (and is discarded).
    for (let i = 0; i < frames; i += 1) step(rng() * 2 - 1);

    let peak = 0.0001;
    for (let i = 0; i < frames; i += 1) {
      const sample = step(rng() * 2 - 1);
      data[i] = sample;
      const magnitude = sample < 0 ? -sample : sample;
      if (magnitude > peak) peak = magnitude;
    }
    const scale = 0.9 / peak;
    for (let i = 0; i < frames; i += 1) data[i] *= scale;
    return buffer;
  }

  /**
   * One second of 60 synthetic freewheel clicks. The caller loops it and scales
   * playbackRate: slower at low speed, faster (and slightly brighter) at sprint.
   */
  private makeTickBuffer(ctx: AudioContext): { buffer: AudioBuffer; baseRate: number } {
    const rate = ctx.sampleRate;
    const baseRate = 60;
    const spacing = Math.max(1, Math.round(rate / baseRate));
    const frames = spacing * baseRate;
    const buffer = ctx.createBuffer(1, frames, rate);
    const data = buffer.getChannelData(0);
    const rng = makeRng(0x7c1c7);
    const clickLength = Math.min(spacing, Math.ceil(rate * 0.02));

    for (let c = 0; c < baseRate; c += 1) {
      const offset = c * spacing;
      const f1 = 2500 + rng() * 1100;
      const f2 = f1 * (1.55 + rng() * 0.2);
      const decay = 0.0011 + rng() * 0.0009;
      const amp = 0.55 + rng() * 0.3;
      for (let i = 0; i < clickLength; i += 1) {
        const t = i / rate;
        const attack = Math.min(1, t / 0.00015);
        const envelope = attack * Math.exp(-t / decay);
        const noise = (rng() * 2 - 1) * 0.08;
        const sample =
          (Math.sin(TAU * f1 * t) * 0.65 +
            Math.sin(TAU * f2 * t + 0.4) * 0.25 +
            noise) *
          envelope *
          amp;
        const index = offset + i;
        if (index < frames) data[index] += sample;
      }
    }

    let peak = 0.0001;
    for (let i = 0; i < frames; i += 1) {
      const magnitude = data[i] < 0 ? -data[i] : data[i];
      if (magnitude > peak) peak = magnitude;
    }
    const scale = 0.8 / peak;
    for (let i = 0; i < frames; i += 1) data[i] *= scale;

    return { buffer, baseRate: rate / spacing };
  }

  // ---------------------------------------------------------------------------
  // Continuous layers
  // ---------------------------------------------------------------------------

  /** Update the speed-driven layers. Cheap and safe to call every frame. */
  public setRiding(speed: number, sprinting = false): void {
    if (this.disposed) return;
    this.speed = isFiniteNumber(speed) ? clamp(speed, 0, 30) : 0;
    this.sprinting = Boolean(sprinting);
  }

  private rideTargets(): RideTargets {
    const speed = clamp(isFiniteNumber(this.speed) ? this.speed : 0, 0, 30);
    const n = clamp(speed / MAX_RIDER_SPEED, 0, 1);
    const sprint = this.sprinting && speed > 0.05 ? 1 : 0;
    return {
      windGain: Math.min(0.3, 0.006 + 0.26 * Math.pow(n, 1.35) * (sprint ? 1.12 : 1)),
      windFrequency: 320 + 900 * n + (sprint ? 90 : 0),
      tireGain: 0.065 * Math.pow(n, 1.15),
      tireFrequency: 1500 + 600 * n,
      tickGain: 0.095 * Math.pow(n, 0.85) * (sprint ? 1.06 : 1),
      tickRate: clamp(4 + speed * 7, 1, 90),
      whirrGain: 0.032 * Math.pow(n, 1.05),
      whirrFrequency: 1150 + 550 * n,
    };
  }

  private applyRideTargets(now: number, force: boolean): void {
    const graph = this.graph;
    if (!graph) return;
    if (
      !force &&
      Math.abs(this.speed - this.appliedSpeed) < 0.01 &&
      this.sprinting === this.appliedSprinting
    ) {
      return;
    }
    this.appliedSpeed = this.speed;
    this.appliedSprinting = this.sprinting;

    const target = this.rideTargets();
    this.glide(graph.windGain.gain, target.windGain, now, 0.22);
    this.glide(graph.windFilter.frequency, target.windFrequency, now, 0.28);
    this.glide(graph.tireGain.gain, target.tireGain, now, 0.22);
    this.glide(graph.tireFilter.frequency, target.tireFrequency, now, 0.28);
    this.glide(graph.tickGain.gain, target.tickGain, now, 0.16);
    this.glide(graph.tickSource.playbackRate, target.tickRate / graph.tickBaseRate, now, 0.16);
    this.glide(graph.whirrGain.gain, target.whirrGain, now, 0.22);
    this.glide(graph.whirrFilter.frequency, target.whirrFrequency, now, 0.28);
  }

  private glide(param: AudioParam, value: number, now: number, timeConstant: number): void {
    if (!isFiniteNumber(value)) return;
    try {
      param.setTargetAtTime(value, now, timeConstant);
    } catch {
      try {
        param.value = value;
      } catch {
        /* ignore */
      }
    }
  }

  private pump(): void {
    if (this.disposed) return;
    const ctx = this.ctx;
    if (!ctx || ctx.state !== "running") return;
    const now = ctx.currentTime;
    this.applyRideTargets(now, false);
    this.scheduleBirds(now);
  }

  // ---------------------------------------------------------------------------
  // Birds
  // ---------------------------------------------------------------------------

  private scheduleBirds(now: number): void {
    if (this.muted) return;
    if (this.nextBirdAt === 0 || this.nextBirdAt < now - 1) {
      this.nextBirdAt = now + 1.2 + Math.random() * 2.8;
    }
    let guard = 0;
    while (this.nextBirdAt < now + 0.7 && guard < 3) {
      const at = Math.max(this.nextBirdAt, now + 0.03);
      this.emitBirdPhrase(at);
      this.nextBirdAt += 3.4 + Math.random() * 6.8;
      guard += 1;
    }
  }

  /** One sparse, entirely synthetic phrase: peeps, whistles, chatter or trill. */
  private emitBirdPhrase(when: number): void {
    const pan = (Math.random() * 2 - 1) * 0.7;
    const level = 0.045 + Math.random() * 0.055;
    const kind = Math.floor(Math.random() * 5);

    if (kind === 0) {
      const f = 2400 + Math.random() * 900;
      this.birdTone(when, 0.095, [f, f * 1.18, f * 1.48], level, pan);
      this.birdTone(when + 0.145, 0.1, [f * 1.05, f * 1.3, f * 1.6], level * 0.85, pan);
    } else if (kind === 1) {
      const f = 3000 + Math.random() * 1000;
      this.birdTone(when, 0.3, [f, f * 1.12, f * 1.02, f * 0.72], level * 0.9, pan);
    } else if (kind === 2) {
      const f = 2800 + Math.random() * 1100;
      const count = 4 + Math.floor(Math.random() * 3);
      let at = when;
      for (let i = 0; i < count; i += 1) {
        this.birdTone(
          at,
          0.045 + Math.random() * 0.025,
          [f, f * (1.05 + Math.random() * 0.15)],
          level * 0.55,
          pan,
        );
        at += 0.062 + Math.random() * 0.03;
      }
    } else if (kind === 3) {
      const f = 3200 + Math.random() * 700;
      for (let i = 0; i < 6; i += 1) {
        const high = i % 2 === 0;
        this.birdTone(
          when + i * 0.055,
          0.035,
          [f * (high ? 0.97 : 1.04), f * (high ? 1.06 : 0.99)],
          level * 0.45,
          pan,
        );
      }
    } else {
      const f = 1900 + Math.random() * 500;
      this.birdTone(when, 0.12, [f, f * 1.22, f * 1.05], level, pan);
      this.birdTone(when + 0.11, 0.09, [f * 1.1, f * 1.3, f], level * 0.7, pan);
    }
  }

  private birdTone(
    when: number,
    duration: number,
    frequencies: number[],
    peak: number,
    pan: number,
  ): void {
    const ctx = this.ctx;
    const graph = this.graph;
    if (!ctx || !graph || this.disposed || duration <= 0 || frequencies.length === 0) return;

    let osc: OscillatorNode;
    let env: GainNode;
    let panner: StereoPannerNode | null = null;
    try {
      osc = ctx.createOscillator();
      env = ctx.createGain();
      if (typeof ctx.createStereoPanner === "function") {
        panner = ctx.createStereoPanner();
        panner.pan.value = clamp(pan, -1, 1);
      }
    } catch {
      return;
    }

    osc.type = "sine";
    const t0 = Math.max(when, ctx.currentTime + 0.012);
    const attack = clamp(duration * 0.22, 0.004, 0.018);
    const voiceNodes: AudioNode[] = panner !== null ? [osc, env, panner] : [osc, env];

    try {
      osc.frequency.setValueAtTime(Math.max(40, frequencies[0]), t0);
      for (let i = 1; i < frequencies.length; i += 1) {
        osc.frequency.exponentialRampToValueAtTime(
          Math.max(40, frequencies[i]),
          t0 + (duration * i) / (frequencies.length - 1),
        );
      }
      env.gain.setValueAtTime(MIN_GAIN, t0);
      env.gain.exponentialRampToValueAtTime(Math.max(0.0002, peak), t0 + attack);
      env.gain.exponentialRampToValueAtTime(MIN_GAIN, t0 + duration);

      osc.connect(env);
      if (panner !== null) {
        env.connect(panner);
        panner.connect(graph.master);
      } else {
        env.connect(graph.master);
      }

      this.trackSource(osc);
      this.trackNode(env);
      if (panner !== null) this.trackNode(panner);

      osc.onended = () => this.releaseVoice(voiceNodes, osc);
      osc.start(t0);
      osc.stop(t0 + duration + 0.04);
    } catch {
      this.releaseVoice(voiceNodes, osc);
    }
  }

  // ---------------------------------------------------------------------------
  // Bell
  // ---------------------------------------------------------------------------

  /** A short two-strike bicycle bell, synthesized from decaying sine partials. */
  public bell(): void {
    if (this.disposed || this.muted) return;
    const ctx = this.ctx;
    const graph = this.graph;
    if (!ctx || !graph || ctx.state === "closed") return;

    const wall =
      typeof performance !== "undefined" && typeof performance.now === "function"
        ? performance.now()
        : Date.now();
    if (wall < this.nextBellWallAt) return;
    this.nextBellWallAt = wall + 220;

    if (ctx.state !== "running") this.nudgeResume(ctx);

    const when = ctx.currentTime + 0.03;
    const partials: Array<[number, number, number]> = [
      [1, 0.12, 0.62],
      [2.02, 0.058, 0.5],
      [2.77, 0.045, 0.36],
      [4.1, 0.022, 0.22],
    ];
    for (let strike = 0; strike < 2; strike += 1) {
      const at = when + strike * 0.17;
      const strength = strike === 0 ? 1 : 0.82;
      for (const partial of partials) {
        this.bellPartial(at, 1480 * partial[0], partial[1] * strength, partial[2]);
      }
    }
  }

  private bellPartial(when: number, frequency: number, amplitude: number, decay: number): void {
    const ctx = this.ctx;
    const graph = this.graph;
    if (!ctx || !graph || this.disposed) return;

    let osc: OscillatorNode;
    let env: GainNode;
    try {
      osc = ctx.createOscillator();
      env = ctx.createGain();
    } catch {
      return;
    }

    osc.type = "sine";
    osc.frequency.value = frequency;
    const t0 = Math.max(when, ctx.currentTime + 0.005);
    const voiceNodes: AudioNode[] = [osc, env];

    try {
      env.gain.setValueAtTime(MIN_GAIN, t0);
      env.gain.linearRampToValueAtTime(amplitude, t0 + 0.004);
      env.gain.exponentialRampToValueAtTime(MIN_GAIN, t0 + decay);

      osc.connect(env);
      env.connect(graph.master);
      this.trackSource(osc);
      this.trackNode(env);

      osc.onended = () => this.releaseVoice(voiceNodes, osc);
      osc.start(t0);
      osc.stop(t0 + decay + 0.05);
    } catch {
      this.releaseVoice(voiceNodes, osc);
    }
  }

  // ---------------------------------------------------------------------------
  // Mute / lifecycle
  // ---------------------------------------------------------------------------

  /** Mute or unmute the whole output. Works before, during and after start(). */
  public setMuted(muted: boolean): void {
    const next = Boolean(muted);
    if (next === this.muted) return;
    this.muted = next;

    const ctx = this.ctx;
    const graph = this.graph;
    if (!ctx || !graph) return;
    try {
      graph.master.gain.setTargetAtTime(next ? 0 : MASTER_LEVEL, ctx.currentTime, 0.035);
    } catch {
      try {
        graph.master.gain.value = next ? 0 : MASTER_LEVEL;
      } catch {
        /* ignore */
      }
    }
  }

  public isMuted(): boolean {
    return this.muted;
  }

  /** Stop and disconnect everything. Idempotent; the instance stays silent. */
  public dispose(): void {
    if (this.disposed) return;
    this.disposed = true;
    this.shutdownAudio();
  }

  private shutdownAudio(): void {
    if (this.controlTimer !== null) {
      clearInterval(this.controlTimer);
      this.controlTimer = null;
    }
    this.unhookGestures();

    for (const source of this.sources) {
      try {
        source.stop();
      } catch {
        /* never started, already ended, or a synthetic test object */
      }
    }
    for (const node of this.nodes) safeDisconnect(node);
    this.sources.clear();
    this.nodes.clear();

    const ctx = this.ctx;
    this.ctx = null;
    this.graph = null;
    if (ctx) {
      try {
        const closed = ctx.close();
        if (closed && typeof closed.catch === "function") {
          void closed.catch(() => undefined);
        }
      } catch {
        /* ignore */
      }
    }

    this.appliedSpeed = Number.NaN;
    this.appliedSprinting = false;
    this.nextBirdAt = 0;
  }
}

export default CityAudio;
