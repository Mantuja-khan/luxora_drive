/**
 * Procedural Web Audio API sound synthesizer for realistic New Year fireworks.
 * Uses pre-generated noise buffers, filtered mortar thumps, rising thruster hiss,
 * deep aerial detonations, crackling embers, stereo panning, and master compression
 * so synchronized multi-rocket volleys sound cinematic without distortion or external MP3s.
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
  private muted = false;
  private unlocked = false;

  public isMuted(): boolean {
    return this.muted;
  }

  public isUnlocked(): boolean {
    return this.unlocked && this.ctx?.state === "running";
  }

  public setMuted(nextMuted: boolean): void {
    this.muted = nextMuted;
    if (this.masterGain && this.ctx) {
      const target = nextMuted ? 0 : 0.72;
      this.masterGain.gain.setTargetAtTime(target, this.ctx.currentTime, 0.04);
    }
    if (!nextMuted) {
      this.unlock();
    }
  }

  public unlock(): boolean {
    if (typeof window === "undefined") return false;
    const AudioCtx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtx) return false;

    if (!this.ctx) {
      this.ctx = new AudioCtx();
      this.compressor = this.ctx.createDynamicsCompressor();
      this.compressor.threshold.setValueAtTime(-16, this.ctx.currentTime);
      this.compressor.knee.setValueAtTime(18, this.ctx.currentTime);
      this.compressor.ratio.setValueAtTime(6, this.ctx.currentTime);
      this.compressor.attack.setValueAtTime(0.003, this.ctx.currentTime);
      this.compressor.release.setValueAtTime(0.22, this.ctx.currentTime);

      this.masterGain = this.ctx.createGain();
      this.masterGain.gain.setValueAtTime(this.muted ? 0 : 0.72, this.ctx.currentTime);

      this.compressor.connect(this.masterGain);
      this.masterGain.connect(this.ctx.destination);

      this.buildNoiseBuffers(this.ctx);
    }

    if (this.ctx.state === "suspended") {
      void this.ctx
        .resume()
        .then(() => {
          this.unlocked = true;
        })
        .catch(() => {
          // Will retry on next user gesture
        });
    } else if (this.ctx.state === "running") {
      this.unlocked = true;
    }

    return this.ctx.state === "running";
  }

  public dispose(): void {
    if (this.ctx) {
      void this.ctx.close().catch(() => {});
      this.ctx = null;
      this.masterGain = null;
      this.compressor = null;
      this.whiteNoiseBuffer = null;
      this.pinkNoiseBuffer = null;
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
      pinkData[i] = (b0 + b1 + b2 + b3 + b4 + b5 + b6 + w * 0.5362) * 0.11;
      b6 = w * 0.115926;
    }
    this.pinkNoiseBuffer = pink;
  }

  private createPanNode(ctx: AudioContext, pan: number): AudioNode {
    const clampedPan = Math.max(-0.85, Math.min(0.85, pan));
    if (typeof ctx.createStereoPanner === "function") {
      const panner = ctx.createStereoPanner();
      panner.pan.setValueAtTime(clampedPan, ctx.currentTime);
      return panner;
    }
    return this.compressor!;
  }

  private connectOutput(ctx: AudioContext, source: AudioNode, pan: number): void {
    if (!this.compressor) return;
    if (typeof ctx.createStereoPanner === "function") {
      const panner = this.createPanNode(ctx, pan);
      source.connect(panner);
      panner.connect(this.compressor);
    } else {
      source.connect(this.compressor);
    }
  }

  /**
   * Plays realistic mortar launch thump + ascending rocket thruster whoosh/hiss.
   */
  public playRocketLaunch(pan = 0, durationSec = 0.95): void {
    if (this.muted || !this.ctx || this.ctx.state !== "running" || !this.whiteNoiseBuffer || !this.pinkNoiseBuffer) {
      return;
    }
    const ctx = this.ctx;
    const now = ctx.currentTime;
    const dur = Math.max(0.55, Math.min(1.4, durationSec));

    // 1. Soft distant mortar tube "foomp"
    const thumpOsc = ctx.createOscillator();
    const thumpGain = ctx.createGain();
    thumpOsc.type = "sine";
    thumpOsc.frequency.setValueAtTime(125 + Math.random() * 25, now);
    thumpOsc.frequency.exponentialRampToValueAtTime(38, now + 0.11);
    thumpGain.gain.setValueAtTime(0.001, now);
    thumpGain.gain.linearRampToValueAtTime(0.14, now + 0.012);
    thumpGain.gain.exponentialRampToValueAtTime(0.001, now + 0.13);
    thumpOsc.connect(thumpGain);
    this.connectOutput(ctx, thumpGain, pan);
    thumpOsc.start(now);
    thumpOsc.stop(now + 0.15);

    // 2. Ascending rocket fiery hiss & wind shear
    const hiss = ctx.createBufferSource();
    hiss.buffer = this.whiteNoiseBuffer;
    const hissFilter = ctx.createBiquadFilter();
    hissFilter.type = "bandpass";
    hissFilter.Q.setValueAtTime(2.2, now);
    hissFilter.frequency.setValueAtTime(1100 + Math.random() * 350, now);
    hissFilter.frequency.exponentialRampToValueAtTime(2900 + Math.random() * 600, now + dur * 0.75);
    hissFilter.frequency.exponentialRampToValueAtTime(1500, now + dur);

    const hissGain = ctx.createGain();
    hissGain.gain.setValueAtTime(0.001, now);
    hissGain.gain.linearRampToValueAtTime(0.075, now + 0.07);
    hissGain.gain.setValueAtTime(0.068, now + dur * 0.55);
    hissGain.gain.exponentialRampToValueAtTime(0.001, now + dur);

    hiss.connect(hissFilter);
    hissFilter.connect(hissGain);
    this.connectOutput(ctx, hissGain, pan);
    hiss.start(now, Math.random() * 1.1, dur + 0.05);
    hiss.stop(now + dur + 0.05);

    // 3. Occasional subtle whistling screech (~35% of rockets)
    if (Math.random() < 0.35) {
      const whistle = ctx.createBufferSource();
      whistle.buffer = this.whiteNoiseBuffer;
      const wFilter = ctx.createBiquadFilter();
      wFilter.type = "bandpass";
      wFilter.Q.setValueAtTime(16, now);
      const startFreq = 1850 + Math.random() * 450;
      wFilter.frequency.setValueAtTime(startFreq, now);
      wFilter.frequency.exponentialRampToValueAtTime(startFreq * 1.42, now + dur * 0.7);
      wFilter.frequency.exponentialRampToValueAtTime(startFreq * 0.92, now + dur);

      const wGain = ctx.createGain();
      wGain.gain.setValueAtTime(0.001, now);
      wGain.gain.linearRampToValueAtTime(0.032, now + 0.12);
      wGain.gain.exponentialRampToValueAtTime(0.001, now + dur * 0.9);

      whistle.connect(wFilter);
      wFilter.connect(wGain);
      this.connectOutput(ctx, wGain, pan);
      whistle.start(now, Math.random() * 1.2, dur);
      whistle.stop(now + dur);
    }
  }

  /**
   * Plays realistic aerial firework explosion: transient shell break, deep echoed boom,
   * and style-matched sizzling / crackling stars.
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
    const intensity = Math.max(0.65, Math.min(1.25, scale));

    // 1. Sub-bass concussive chest thump
    const subOsc = ctx.createOscillator();
    const subGain = ctx.createGain();
    subOsc.type = "triangle";
    subOsc.frequency.setValueAtTime(98 + Math.random() * 22, now);
    subOsc.frequency.exponentialRampToValueAtTime(26, now + 0.34);
    subGain.gain.setValueAtTime(0.001, now);
    subGain.gain.linearRampToValueAtTime(0.32 * intensity, now + 0.008);
    subGain.gain.exponentialRampToValueAtTime(0.001, now + 0.38);
    subOsc.connect(subGain);
    this.connectOutput(ctx, subGain, pan);
    subOsc.start(now);
    subOsc.stop(now + 0.4);

    // 2. Sharp shell-break initial crack
    const crack = ctx.createBufferSource();
    crack.buffer = this.whiteNoiseBuffer;
    const crackFilter = ctx.createBiquadFilter();
    crackFilter.type = "bandpass";
    crackFilter.Q.setValueAtTime(0.9, now);
    crackFilter.frequency.setValueAtTime(style === "blue_silver_starburst" ? 1900 : 1350, now);
    const crackGain = ctx.createGain();
    crackGain.gain.setValueAtTime(0.001, now);
    crackGain.gain.linearRampToValueAtTime(0.28 * intensity, now + 0.004);
    crackGain.gain.exponentialRampToValueAtTime(0.001, now + 0.09);
    crack.connect(crackFilter);
    crackFilter.connect(crackGain);
    this.connectOutput(ctx, crackGain, pan);
    crack.start(now, Math.random() * 1.3, 0.11);
    crack.stop(now + 0.11);

    // 3. Reverberant night-sky rolling boom / echo tail
    const boomDur = style === "golden_willow" ? 1.75 : 1.35;
    const boom = ctx.createBufferSource();
    boom.buffer = this.pinkNoiseBuffer;
    const boomFilter = ctx.createBiquadFilter();
    boomFilter.type = "lowpass";
    boomFilter.frequency.setValueAtTime(720 + Math.random() * 180, now);
    boomFilter.frequency.exponentialRampToValueAtTime(95, now + boomDur);

    const boomGain = ctx.createGain();
    boomGain.gain.setValueAtTime(0.001, now);
    boomGain.gain.linearRampToValueAtTime(0.42 * intensity, now + 0.018);
    boomGain.gain.exponentialRampToValueAtTime(0.11 * intensity, now + 0.32);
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
        const delay = 0.16 + Math.random() * 0.85;
        const t = now + delay;
        const pop = ctx.createBufferSource();
        pop.buffer = this.whiteNoiseBuffer;

        const popFilter = ctx.createBiquadFilter();
        popFilter.type = "highpass";
        popFilter.frequency.setValueAtTime(2400 + Math.random() * 2600, t);

        const popGain = ctx.createGain();
        const amp = (0.045 + Math.random() * 0.055) * intensity;
        popGain.gain.setValueAtTime(0.0001, t);
        popGain.gain.linearRampToValueAtTime(amp, t + 0.003);
        popGain.gain.exponentialRampToValueAtTime(0.0001, t + 0.032 + Math.random() * 0.025);

        pop.connect(popFilter);
        popFilter.connect(popGain);
        this.connectOutput(ctx, popGain, pan + (Math.random() - 0.5) * 0.45);
        pop.start(t, Math.random() * 1.8, 0.07);
        pop.stop(t + 0.07);
      }
    } else {
      // Soft trailing shower fizzle for peony / chrysanthemum
      const sizzle = ctx.createBufferSource();
      sizzle.buffer = this.whiteNoiseBuffer;
      const sizzleFilter = ctx.createBiquadFilter();
      sizzleFilter.type = "highpass";
      sizzleFilter.frequency.setValueAtTime(2200, now + 0.08);
      const sizzleGain = ctx.createGain();
      sizzleGain.gain.setValueAtTime(0.0001, now + 0.06);
      sizzleGain.gain.linearRampToValueAtTime(0.042 * intensity, now + 0.16);
      sizzleGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.72);
      sizzle.connect(sizzleFilter);
      sizzleFilter.connect(sizzleGain);
      this.connectOutput(ctx, sizzleGain, pan);
      sizzle.start(now + 0.06, Math.random() * 1.3, 0.7);
      sizzle.stop(now + 0.76);
    }
  }
}

export const fireworksAudio = new FireworksAudioEngine();
