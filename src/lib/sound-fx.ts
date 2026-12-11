"use client";

/**
 * Procedural Web Audio API sound designer (100% offline, zero external audio files).
 * Creates an eerie, spine-chilling ghost apparition soundscape + crisp UI shutter SFX.
 */
class SoundEngine {
  private ctx: AudioContext | null = null;
  private enabled = true;
  private lastIntroPlayedAt = 0;

  private ensureContext(): AudioContext | null {
    if (typeof window === "undefined" || !this.enabled) return null;
    if (!this.ctx) {
      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext?: typeof AudioContext })
          .webkitAudioContext;
      if (!AudioCtx) return null;
      this.ctx = new AudioCtx();
    }
    if (this.ctx.state === "suspended") {
      void this.ctx.resume().catch(() => {});
    }
    return this.ctx;
  }

  public setEnabled(val: boolean) {
    this.enabled = val;
  }

  public isEnabled(): boolean {
    return this.enabled;
  }

  /**
   * Attempts immediate playback; returns true if AudioContext is running,
   * or false if browser autoplay policy requires a user gesture first.
   */
  public tryAutoPlayScaryIntro(): boolean {
    const ctx = this.ensureContext();
    if (!ctx) return false;
    if (ctx.state === "running") {
      this.playScaryGhostIntro();
      return true;
    }
    void ctx.resume().then(() => {
      if (ctx.state === "running" && Date.now() - this.lastIntroPlayedAt > 1200) {
        this.playScaryGhostIntro();
      }
    }).catch(() => {});
    return false;
  }

  /**
   * Spine-chilling ghost emergence soundscape:
   * - Beating sub-bass dread drone (34Hz / 35.8Hz)
   * - Dissonant minor-second / tritone ghostly wail with pitch drop
   * - Swirling bandpass-modulated spectral wind through stereo feedback delay
   * - Cold metallic horror stinger echo
   */
  public playScaryGhostIntro() {
    const ctx = this.ensureContext();
    if (!ctx) return;
    if (Date.now() - this.lastIntroPlayedAt < 900) return;
    this.lastIntroPlayedAt = Date.now();

    const now = ctx.currentTime;

    // Master feedback delay for haunted cavern reverb tail
    const delay = ctx.createDelay(1.0);
    delay.delayTime.setValueAtTime(0.32, now);
    const fb = ctx.createGain();
    fb.gain.setValueAtTime(0.46, now);
    const delayFilter = ctx.createBiquadFilter();
    delayFilter.type = "lowpass";
    delayFilter.frequency.setValueAtTime(1600, now);
    delay.connect(delayFilter);
    delayFilter.connect(fb);
    fb.connect(delay);

    const master = ctx.createGain();
    master.gain.setValueAtTime(0.95, now);
    delay.connect(master);
    master.connect(ctx.destination);

    // 1. Sub-bass dread rumble (beating sawtooth + sine pair)
    [34, 35.8].forEach((freq, idx) => {
      const osc = ctx.createOscillator();
      const lp = ctx.createBiquadFilter();
      const g = ctx.createGain();

      osc.type = idx === 0 ? "sawtooth" : "sine";
      osc.frequency.setValueAtTime(freq, now);
      osc.frequency.linearRampToValueAtTime(freq * 0.82, now + 2.6);

      lp.type = "lowpass";
      lp.frequency.setValueAtTime(140, now);

      g.gain.setValueAtTime(0.001, now);
      g.gain.linearRampToValueAtTime(idx === 0 ? 0.2 : 0.28, now + 0.45);
      g.gain.exponentialRampToValueAtTime(0.001, now + 2.8);

      osc.connect(lp).connect(g).connect(master);
      osc.start(now);
      osc.stop(now + 2.85);
    });

    // 2. Dissonant Tritone / Minor-Second Ghostly Choir Wail
    [110, 155.56, 164.81, 220].forEach((freq, idx) => {
      const osc = ctx.createOscillator();
      const bp = ctx.createBiquadFilter();
      const g = ctx.createGain();

      osc.type = idx % 2 === 0 ? "sawtooth" : "triangle";
      osc.frequency.setValueAtTime(freq * 1.04, now);
      osc.frequency.exponentialRampToValueAtTime(freq * 0.91, now + 2.5);

      bp.type = "bandpass";
      bp.frequency.setValueAtTime(freq * 2.2, now);
      bp.Q.setValueAtTime(3.2, now);

      g.gain.setValueAtTime(0.001, now);
      g.gain.linearRampToValueAtTime(0.055, now + 0.5 + idx * 0.08);
      g.gain.exponentialRampToValueAtTime(0.001, now + 2.7);

      osc.connect(bp).connect(g);
      g.connect(master);
      g.connect(delay);
      osc.start(now);
      osc.stop(now + 2.75);
    });

    // 3. Swirling Haunted Wind / Volumetric Smoke Whoosh
    const dur = 2.6;
    const bufSize = Math.floor(ctx.sampleRate * dur);
    const noiseBuf = ctx.createBuffer(1, bufSize, ctx.sampleRate);
    const ch = noiseBuf.getChannelData(0);
    for (let i = 0; i < bufSize; i++) {
      ch[i] = Math.random() * 2 - 1;
    }
    const noise = ctx.createBufferSource();
    noise.buffer = noiseBuf;

    const windFilter = ctx.createBiquadFilter();
    windFilter.type = "bandpass";
    windFilter.Q.setValueAtTime(3.6, now);
    windFilter.frequency.setValueAtTime(160, now);
    windFilter.frequency.exponentialRampToValueAtTime(980, now + 0.75);
    windFilter.frequency.exponentialRampToValueAtTime(210, now + 2.5);

    const windGain = ctx.createGain();
    windGain.gain.setValueAtTime(0.001, now);
    windGain.gain.linearRampToValueAtTime(0.18, now + 0.45);
    windGain.gain.exponentialRampToValueAtTime(0.001, now + 2.55);

    noise.connect(windFilter).connect(windGain);
    windGain.connect(master);
    windGain.connect(delay);
    noise.start(now);
    noise.stop(now + dur);

    // 4. Cold Metallic Horror Stinger (inharmonic FM-like shimmer)
    [1396.91, 1480.0, 2093.0].forEach((freq, idx) => {
      const osc = ctx.createOscillator();
      const g = ctx.createGain();
      const start = now + 0.35 + idx * 0.06;
      osc.type = "sine";
      osc.frequency.setValueAtTime(freq, start);
      osc.frequency.exponentialRampToValueAtTime(freq * 0.68, start + 1.1);
      g.gain.setValueAtTime(0.001, start);
      g.gain.linearRampToValueAtTime(0.045, start + 0.02);
      g.gain.exponentialRampToValueAtTime(0.001, start + 1.2);
      osc.connect(g);
      g.connect(delay);
      g.connect(master);
      osc.start(start);
      osc.stop(start + 1.25);
    });
  }

  /** Dark tactile mechanical shutter tick on slide transitions */
  public playSlideTick() {
    const ctx = this.ensureContext();
    if (!ctx) return;
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = "triangle";
    osc.frequency.setValueAtTime(320, now);
    osc.frequency.exponentialRampToValueAtTime(95, now + 0.065);
    gain.gain.setValueAtTime(0.08, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.07);
    osc.connect(gain).connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.075);
  }

  /** Subtle eerie ping when selecting 3D elements */
  public playNodeSelect() {
    const ctx = this.ensureContext();
    if (!ctx) return;
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = "sine";
    osc.frequency.setValueAtTime(580, now);
    osc.frequency.exponentialRampToValueAtTime(420, now + 0.06);
    gain.gain.setValueAtTime(0.05, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.07);
    osc.connect(gain).connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.08);
  }
}

export const soundFx = new SoundEngine();
