import type { SoundProfile } from "../types/klavye";

/**
 * Lightweight zero-asset Web Audio API keystroke synthesizer.
 * Uses short filtered impulses and damped oscillators scheduled directly
 * on AudioContext.currentTime for sub-millisecond tactile response.
 */
class KeyAudioEngine {
  private ctx: AudioContext | null = null;
  private noiseBuffer: AudioBuffer | null = null;

  private ensureContext(): AudioContext | null {
    if (typeof window === "undefined") return null;
    if (!this.ctx) {
      const Ctor =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
      if (!Ctor) return null;
      try {
        this.ctx = new Ctor();
      } catch {
        return null;
      }
    }
    if (this.ctx.state === "suspended") {
      this.ctx.resume().catch(() => {});
    }
    if (!this.noiseBuffer && this.ctx) {
      const length = Math.floor(this.ctx.sampleRate * 0.03);
      const buffer = this.ctx.createBuffer(1, length, this.ctx.sampleRate);
      const data = buffer.getChannelData(0);
      for (let i = 0; i < length; i += 1) {
        data[i] = (Math.random() * 2 - 1) * Math.exp(-i / (length * 0.28));
      }
      this.noiseBuffer = buffer;
    }
    return this.ctx;
  }

  playKey(profile: SoundProfile, kind: "ok" | "error" | "space" | "finish"): void {
    const ctx = this.ensureContext();
    if (!ctx) return;

    const now = ctx.currentTime;

    if (kind === "finish") {
      this.playTone(ctx, now, 523.25, 0.07, 0.055, "sine");
      this.playTone(ctx, now + 0.075, 659.25, 0.09, 0.055, "sine");
      return;
    }

    if (kind === "error") {
      this.playTone(ctx, now, 175, 0.055, 0.08, "triangle");
      return;
    }

    const jitter = 0.96 + Math.random() * 0.08;
    const isSpace = kind === "space";

    if (profile === "soft") {
      const freq = (isSpace ? 210 : 340) * jitter;
      this.playTone(ctx, now, freq, 0.028, 0.038, "sine");
      return;
    }

    if (profile === "typewriter") {
      this.playNoiseClick(ctx, now, isSpace ? 1500 : 2800, 0.025, 0.09);
      this.playTone(ctx, now, (isSpace ? 180 : 480) * jitter, 0.022, 0.05, "square");
      return;
    }

    // Default: crisp mechanical tactile click
    this.playNoiseClick(ctx, now, isSpace ? 1200 : 2100, 0.022, 0.065);
    this.playTone(ctx, now, (isSpace ? 145 : 260) * jitter, 0.024, 0.05, "triangle");
  }

  private playTone(
    ctx: AudioContext,
    startTime: number,
    frequency: number,
    duration: number,
    peakGain: number,
    type: OscillatorType
  ): void {
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(frequency, startTime);
    osc.frequency.exponentialRampToValueAtTime(Math.max(40, frequency * 0.55), startTime + duration);

    gain.gain.setValueAtTime(0.0001, startTime);
    gain.gain.linearRampToValueAtTime(peakGain, startTime + 0.003);
    gain.gain.exponentialRampToValueAtTime(0.0001, startTime + duration);

    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(startTime);
    osc.stop(startTime + duration + 0.005);
  }

  private playNoiseClick(
    ctx: AudioContext,
    startTime: number,
    centerFreq: number,
    duration: number,
    peakGain: number
  ): void {
    if (!this.noiseBuffer) return;
    const src = ctx.createBufferSource();
    src.buffer = this.noiseBuffer;

    const filter = ctx.createBiquadFilter();
    filter.type = "bandpass";
    filter.frequency.setValueAtTime(centerFreq, startTime);
    filter.Q.setValueAtTime(1.6, startTime);

    const gain = ctx.createGain();
    gain.gain.setValueAtTime(peakGain, startTime);
    gain.gain.exponentialRampToValueAtTime(0.0001, startTime + duration);

    src.connect(filter);
    filter.connect(gain);
    gain.connect(ctx.destination);
    src.start(startTime);
    src.stop(startTime + duration + 0.005);
  }
}

export const keyAudio = new KeyAudioEngine();
