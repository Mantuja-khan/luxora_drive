/**
 * Procedural Web Audio API sound synthesizer for realistic New Year fireworks.
 * Uses pre-generated noise buffers, filtered mortar thumps, rising thruster hiss,
 * deep aerial detonations, crackling embers, stereo panning, and master compression
 * so synchronized multi-rocket volleys sound cinematic on both mobile speakers and desktop.
 */

export type FireworkSoundStyle =
  | "chrysanthemum"
  | "red_gold_sparkle"
  | "blue_silver_starburst"
  | "multicolor_peony"
  | "golden_willow";

class FireworksAudioEngine {
  private ctx: AudioContext | null = null;
  private masterGain: GainNode | null = null;
  private compressor: DynamicsCompressorNode | null = null;
  private whiteNoiseBuffer: AudioBuffer | null = null;
  private pinkNoiseBuffer: AudioBuffer | null = null;
  private silentBuffer: AudioBuffer | null = null;
  private muted = false;
  private unlocked = false;
  private listeners = new Set<(unlocked: boolean) => void>();

  public subscribeUnlock(listener: (unlocked: boolean) => void): () => void {
    this.listeners.add(listener);
    if (this.isUnlocked()) {
      listener(true);
    }
    return () => {
      this.listeners.delete(listener);
    };
  }

  private notifyUnlocked(): void {
    const running = this.isUnlocked();
    this.listeners.forEach((fn) => fn(running));
  }

  public isMuted(): boolean {
    return this.muted;
  }

  public isUnlocked(): boolean {
    return this.unlocked && this.ctx?.state === "running";
  }

  public setMuted(nextMuted: boolean): void {
    this.muted = nextMuted;
    if (this.masterGain && this.ctx) {
      const target = nextMuted ? 0 : 0.95;
      this.masterGain.gain.setTargetAtTime(target, this.ctx.currentTime, 0.04);
    }
    if (!nextMuted) {
      this.unlock();
    }
  }

  /**
   * Unlocks Web Audio synchronously inside a valid mobile/desktop user gesture
   * (click / touchend / keydown) and enables iOS playback audioSession if available.
   */
  public unlock(): Promise<boolean> {
    if (typeof window === "undefined") return Promise.resolve(false);

    // Ensure iPhone/iPad Safari plays Web Audio even if hardware silent switch is toggled
    try {
      const nav = navigator as Navigator & { audioSession?: { type: string } };
      if (nav.audioSession && nav.audioSession.type !== "playback") {
        nav.audioSession.type = "playback";
      }
    } catch {
      // Ignore unsupported audioSession restrictions
    }

    const AudioCtx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtx) return Promise.resolve(false);

    if (!this.ctx) {
      this.ctx = new AudioCtx();
      this.compressor = this.ctx.createDynamicsCompressor();
      this.compressor.threshold.setValueAtTime(-14, this.ctx.currentTime);
      this.compressor.knee.setValueAtTime(16, this.ctx.currentTime);
      this.compressor.ratio.setValueAtTime(6, this.ctx.currentTime);
      this.compressor.attack.setValueAtTime(0.002, this.ctx.currentTime);
      this.compressor.release.setValueAtTime(0.2, this.ctx.currentTime);

      this.masterGain = this.ctx.createGain();
      this.masterGain.gain.setValueAtTime(this.muted ? 0 : 0.95, this.ctx.currentTime);

      this.compressor.connect(this.masterGain);
      this.masterGain.connect(this.ctx.destination);

      this.buildNoiseBuffers(this.ctx);
      this.silentBuffer = this.ctx.createBuffer(1, 1, this.ctx.sampleRate);
    }

    // Play 1 silent sample synchronously in the gesture stack to unlock iOS/WebKit hardware audio
    if (this.silentBuffer && this.ctx.state !== "closed") {
      try {
        const silentSrc = this.ctx.createBufferSource();
        silentSrc.buffer = this.silentBuffer;
        silentSrc.connect(this.ctx.destination);
        silentSrc.start(0);
      } catch {
        // Ignore if not yet ready
      }
    }

    if (this.ctx.state === "running") {
      this.unlocked = true;
      this.notifyUnlocked();
      return Promise.resolve(true);
    }

    if (this.ctx.state === "suspended") {
      return this.ctx
        .resume()
        .then(() => {
          this.unlocked = this.ctx?.state === "running";
          if (this.unlocked) {
            this.notifyUnlocked();
          }
          return this.unlocked;
        })
        .catch(() => false);
    }

    return Promise.resolve(false);
  }

  public dispose(): void {
    if (this.ctx) {
      void this.ctx.close().catch(() => {});
      this.ctx = null;
      this.masterGain = null;
      this.compressor = null;
      this.whiteNoiseBuffer = null;
      this.pinkNoiseBuffer = null;
      this.silentBuffer = null;
      this.unlocked = false;
    }
  }

  private buildNoiseBuffers(ctx: AudioContext): void {
    const sampleRate = ctx.sampleRate;
    const length = Math.floor(sampleRate * 2.5);

    const white = ctx.createBuffer(1, length, sampleRate);
    const whiteData = white.getChannelData(0);
    for (let i = 0; i < length; i++) {
      whiteData[i] = Math.random() * 2 - 1;
    }
    this.whiteNoiseBuffer = white;

    // Paul Kellet refined pink-noise filter for warm, deep aerial boom textures
    const pink = ctx.createBuffer(1, length, sampleRate);
    const pinkData = pink.getChannelData(0);
    let b0 = 0;
    let b1 = 0;
    let b2 = 0;
    let b3 = 0;
    let b4 = 0;
    let b5 = 0;
    let b6 = 0;
    for (let i = 0; i < length; i++) {
      const w = Math.random() * 2 - 1;
      b0 = 0.99886 * b0 + w * 0.0555179;
      b1 = 0.99332 * b1 + w * 0.0750759;
      b2 = 0.969 * b2 + w * 0.153852;
      b3 = 0.8665 * b3 + w * 0.3104856;
      b4 = 0.55 * b4 + w * 0.5329522;
      b5 = -0.7616 * b5 - w * 0.016898;
      pinkData[i] = (b0 + b1 + b2 + b3 + b4 + b5 + b6 + w * 0.5362) * 0.14;
      b6 = w * 0.115926;
    }
    this.pinkNoiseBuffer = pink;
  }

  private connectOutput(ctx: AudioContext, source: AudioNode, pan: number): void {
    if (!this.compressor) return;
    const clampedPan = Math.max(-0.85, Math.min(0.85, pan));
    if (typeof ctx.createStereoPanner === "function") {
      const panner = ctx.createStereoPanner();
      panner.pan.setValueAtTime(clampedPan, ctx.currentTime);
      source.connect(panner);
      panner.connect(this.compressor);
    } else {
      source.connect(this.compressor);
    }
  }

  /**
   * Plays realistic mortar launch thump + ascending rocket thruster whoosh/hiss,
   * tuned with clear upper-mid energy so mobile phone speakers reproduce it cleanly.
   */
  public playRocketLaunch(pan = 0, durationSec = 0.95): void {
    if (this.muted || !this.ctx || this.ctx.state !== "running" || !this.whiteNoiseBuffer || !this.pinkNoiseBuffer) {
      return;
    }
    const ctx = this.ctx;
    const now = ctx.currentTime;
    const dur = Math.max(0.55, Math.min(1.4, durationSec));

    // 1. Mortar tube launch thump (includes 180->75Hz mid punch for mobile speakers)
    const thumpOsc = ctx.createOscillator();
    const thumpGain = ctx.createGain();
    thumpOsc.type = "triangle";
    thumpOsc.frequency.setValueAtTime(175 + Math.random() * 35, now);
    thumpOsc.frequency.exponentialRampToValueAtTime(52, now + 0.12);
    thumpGain.gain.setValueAtTime(0.001, now);
    thumpGain.gain.linearRampToValueAtTime(0.24, now + 0.01);
    thumpGain.gain.exponentialRampToValueAtTime(0.001, now + 0.15);
    thumpOsc.connect(thumpGain);
    this.connectOutput(ctx, thumpGain, pan);
    thumpOsc.start(now);
    thumpOsc.stop(now + 0.16);

    // 2. Ascending rocket fiery hiss & wind shear
    const hiss = ctx.createBufferSource();
    hiss.buffer = this.whiteNoiseBuffer;
    const hissFilter = ctx.createBiquadFilter();
    hissFilter.type = "bandpass";
    hissFilter.Q.setValueAtTime(1.6, now);
    hissFilter.frequency.setValueAtTime(1150 + Math.random() * 350, now);
    hissFilter.frequency.exponentialRampToValueAtTime(3200 + Math.random() * 650, now + dur * 0.72);
    hissFilter.frequency.exponentialRampToValueAtTime(1600, now + dur);

    const hissGain = ctx.createGain();
    hissGain.gain.setValueAtTime(0.001, now);
    hissGain.gain.linearRampToValueAtTime(0.18, now + 0.06);
    hissGain.gain.setValueAtTime(0.15, now + dur * 0.55);
    hissGain.gain.exponentialRampToValueAtTime(0.001, now + dur);

    hiss.connect(hissFilter);
    hissFilter.connect(hissGain);
    this.connectOutput(ctx, hissGain, pan);
    hiss.start(now, Math.random() * 1.1, dur + 0.05);
    hiss.stop(now + dur + 0.05);

    // 3. Subtle whistling ascent harmonic (~45% of rockets)
    if (Math.random() < 0.45) {
      const whistle = ctx.createBufferSource();
      whistle.buffer = this.whiteNoiseBuffer;
      const wFilter = ctx.createBiquadFilter();
      wFilter.type = "bandpass";
      wFilter.Q.setValueAtTime(14, now);
      const startFreq = 1800 + Math.random() * 480;
      wFilter.frequency.setValueAtTime(startFreq, now);
      wFilter.frequency.exponentialRampToValueAtTime(startFreq * 1.45, now + dur * 0.7);
      wFilter.frequency.exponentialRampToValueAtTime(startFreq * 0.92, now + dur);

      const wGain = ctx.createGain();
      wGain.gain.setValueAtTime(0.001, now);
      wGain.gain.linearRampToValueAtTime(0.065, now + 0.1);
      wGain.gain.exponentialRampToValueAtTime(0.001, now + dur * 0.9);

      whistle.connect(wFilter);
      wFilter.connect(wGain);
      this.connectOutput(ctx, wGain, pan);
      whistle.start(now, Math.random() * 1.2, dur);
      whistle.stop(now + dur);
    }
  }

  /**
   * Plays realistic aerial firework explosion: transient shell break, punchy mid + sub boom,
   * reverberant night-sky echo tail, and style-matched sizzling / crackling stars.
   */
  public playFireworkBurst(
    pan = 0,
    style: FireworkSoundStyle = "chrysanthemum",
    scale = 1
  ): void {
    if (this.muted || !this.ctx || this.ctx.state !== "running" || !this.whiteNoiseBuffer || !this.pinkNoiseBuffer) {
      return;
    }
    const ctx = this.ctx;
    const now = ctx.currentTime;
    const intensity = Math.max(0.7, Math.min(1.25, scale));

    // 1a. Deep sub-bass aerial chest thump (great on desktop / headphones)
    const subOsc = ctx.createOscillator();
    const subGain = ctx.createGain();
    subOsc.type = "triangle";
    subOsc.frequency.setValueAtTime(108 + Math.random() * 20, now);
    subOsc.frequency.exponentialRampToValueAtTime(30, now + 0.34);
    subGain.gain.setValueAtTime(0.001, now);
    subGain.gain.linearRampToValueAtTime(0.42 * intensity, now + 0.008);
    subGain.gain.exponentialRampToValueAtTime(0.001, now + 0.38);
    subOsc.connect(subGain);
    this.connectOutput(ctx, subGain, pan);
    subOsc.start(now);
    subOsc.stop(now + 0.4);

    // 1b. Upper-bass / mid-range punch (230Hz -> 78Hz so tiny mobile speakers hit hard!)
    const midOsc = ctx.createOscillator();
    const midGain = ctx.createGain();
    midOsc.type = "sine";
    midOsc.frequency.setValueAtTime(235 + Math.random() * 40, now);
    midOsc.frequency.exponentialRampToValueAtTime(75, now + 0.22);
    midGain.gain.setValueAtTime(0.001, now);
    midGain.gain.linearRampToValueAtTime(0.36 * intensity, now + 0.006);
    midGain.gain.exponentialRampToValueAtTime(0.001, now + 0.24);
    midOsc.connect(midGain);
    this.connectOutput(ctx, midGain, pan);
    midOsc.start(now);
    midOsc.stop(now + 0.26);

    // 2. Sharp shell-break initial crack (mid-high presence)
    const crack = ctx.createBufferSource();
    crack.buffer = this.whiteNoiseBuffer;
    const crackFilter = ctx.createBiquadFilter();
    crackFilter.type = "bandpass";
    crackFilter.Q.setValueAtTime(0.85, now);
    crackFilter.frequency.setValueAtTime(style === "blue_silver_starburst" ? 2100 : 1550, now);
    const crackGain = ctx.createGain();
    crackGain.gain.setValueAtTime(0.001, now);
    crackGain.gain.linearRampToValueAtTime(0.48 * intensity, now + 0.004);
    crackGain.gain.exponentialRampToValueAtTime(0.001, now + 0.11);
    crack.connect(crackFilter);
    crackFilter.connect(crackGain);
    this.connectOutput(ctx, crackGain, pan);
    crack.start(now, Math.random() * 1.3, 0.12);
    crack.stop(now + 0.12);

    // 3. Reverberant night-sky rolling boom / echo tail
    const boomDur = style === "golden_willow" ? 1.75 : 1.35;
    const boom = ctx.createBufferSource();
    boom.buffer = this.pinkNoiseBuffer;
    const boomFilter = ctx.createBiquadFilter();
    boomFilter.type = "lowpass";
    boomFilter.frequency.setValueAtTime(1050 + Math.random() * 220, now);
    boomFilter.frequency.exponentialRampToValueAtTime(135, now + boomDur);

    const boomGain = ctx.createGain();
    boomGain.gain.setValueAtTime(0.001, now);
    boomGain.gain.linearRampToValueAtTime(0.62 * intensity, now + 0.016);
    boomGain.gain.exponentialRampToValueAtTime(0.18 * intensity, now + 0.34);
    boomGain.gain.exponentialRampToValueAtTime(0.001, now + boomDur);

    boom.connect(boomFilter);
    boomFilter.connect(boomGain);
    this.connectOutput(ctx, boomGain, pan);
    boom.start(now, Math.random() * 0.6, boomDur + 0.05);
    boom.stop(now + boomDur + 0.05);

    // 4. Sparkling / crackling stars after burst
    if (style === "red_gold_sparkle" || style === "golden_willow" || style === "blue_silver_starburst") {
      const crackleCount = style === "red_gold_sparkle" ? 10 : style === "golden_willow" ? 8 : 5;
      for (let i = 0; i < crackleCount; i++) {
        const delay = 0.14 + Math.random() * 0.85;
        const t = now + delay;
        const pop = ctx.createBufferSource();
        pop.buffer = this.whiteNoiseBuffer;

        const popFilter = ctx.createBiquadFilter();
        popFilter.type = "highpass";
        popFilter.frequency.setValueAtTime(2200 + Math.random() * 2400, t);

        const popGain = ctx.createGain();
        const amp = (0.095 + Math.random() * 0.085) * intensity;
        popGain.gain.setValueAtTime(0.0001, t);
        popGain.gain.linearRampToValueAtTime(amp, t + 0.003);
        popGain.gain.exponentialRampToValueAtTime(0.0001, t + 0.036 + Math.random() * 0.028);

        pop.connect(popFilter);
        popFilter.connect(popGain);
        this.connectOutput(ctx, popGain, pan + (Math.random() - 0.5) * 0.45);
        pop.start(t, Math.random() * 1.8, 0.08);
        pop.stop(t + 0.08);
      }
    } else {
      // Audible trailing shower fizzle for peony / chrysanthemum
      const sizzle = ctx.createBufferSource();
      sizzle.buffer = this.whiteNoiseBuffer;
      const sizzleFilter = ctx.createBiquadFilter();
      sizzleFilter.type = "highpass";
      sizzleFilter.frequency.setValueAtTime(2100, now + 0.08);
      const sizzleGain = ctx.createGain();
      sizzleGain.gain.setValueAtTime(0.0001, now + 0.06);
      sizzleGain.gain.linearRampToValueAtTime(0.085 * intensity, now + 0.15);
      sizzleGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.78);
      sizzle.connect(sizzleFilter);
      sizzleFilter.connect(sizzleGain);
      this.connectOutput(ctx, sizzleGain, pan);
      sizzle.start(now + 0.06, Math.random() * 1.3, 0.76);
      sizzle.stop(now + 0.82);
    }
  }
}

export const fireworksAudio = new FireworksAudioEngine();
