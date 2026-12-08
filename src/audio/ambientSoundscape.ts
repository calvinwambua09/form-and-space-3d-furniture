/**
 * Procedural Web Audio API ambient architectural music & gentle room tone.
 * Zero external audio assets; generates a warm breathing major-9th harmonic pad
 * layered over soft pink-filtered air resonance.
 */
export class AmbientSoundscape {
  private ctx: AudioContext | null = null;
  private masterGain: GainNode | null = null;
  private noiseSource: AudioBufferSourceNode | null = null;
  private oscillators: OscillatorNode[] = [];
  private isInitialized = false;
  private isDisposed = false;

  private init() {
    if (this.isInitialized || this.isDisposed || typeof window === 'undefined') return;

    const AudioCtx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtx) return;

    const ctx = new AudioCtx();
    this.ctx = ctx;

    const masterGain = ctx.createGain();
    masterGain.gain.setValueAtTime(0.0001, ctx.currentTime);
    masterGain.connect(ctx.destination);
    this.masterGain = masterGain;

    // 1. Soft pink-filtered architectural air / light breeze (seamless 6s stereo loop)
    const durationSec = 6;
    const sampleRate = ctx.sampleRate;
    const frameCount = sampleRate * durationSec;
    const buffer = ctx.createBuffer(2, frameCount, sampleRate);

    for (let ch = 0; ch < 2; ch++) {
      const data = buffer.getChannelData(ch);
      let b0 = 0;
      let b1 = 0;
      let b2 = 0;
      for (let i = 0; i < frameCount; i++) {
        const white = Math.random() * 2 - 1;
        b0 = 0.99765 * b0 + white * 0.099046;
        b1 = 0.963 * b1 + white * 0.2965164;
        b2 = 0.57 * b2 + white * 1.0526913;
        data[i] = (b0 + b1 + b2 + white * 0.1848) * 0.16;
      }
      const fadeSamples = Math.floor(sampleRate * 0.3);
      for (let i = 0; i < fadeSamples; i++) {
        const t = i / fadeSamples;
        const tailIdx = frameCount - fadeSamples + i;
        const blended = data[i] * t + data[tailIdx] * (1 - t);
        data[i] = blended;
        data[tailIdx] = blended;
      }
    }

    const noiseSource = ctx.createBufferSource();
    noiseSource.buffer = buffer;
    noiseSource.loop = true;

    const windFilter = ctx.createBiquadFilter();
    windFilter.type = 'lowpass';
    windFilter.frequency.setValueAtTime(640, ctx.currentTime);
    windFilter.Q.setValueAtTime(0.6, ctx.currentTime);

    const windGain = ctx.createGain();
    windGain.gain.setValueAtTime(0.16, ctx.currentTime);

    const windLfo = ctx.createOscillator();
    windLfo.type = 'sine';
    windLfo.frequency.setValueAtTime(0.08, ctx.currentTime);
    const windLfoDepth = ctx.createGain();
    windLfoDepth.gain.setValueAtTime(220, ctx.currentTime);
    windLfo.connect(windLfoDepth);
    windLfoDepth.connect(windFilter.frequency);

    noiseSource.connect(windFilter);
    windFilter.connect(windGain);
    windGain.connect(masterGain);

    // 2. Warm breathing ambient architectural chord (Amaj9 voicing in audible mid-warmth register)
    const padFilter = ctx.createBiquadFilter();
    padFilter.type = 'lowpass';
    padFilter.frequency.setValueAtTime(820, ctx.currentTime);
    padFilter.Q.setValueAtTime(0.5, ctx.currentTime);

    const padLfo = ctx.createOscillator();
    padLfo.type = 'sine';
    padLfo.frequency.setValueAtTime(0.055, ctx.currentTime);
    const padLfoDepth = ctx.createGain();
    padLfoDepth.gain.setValueAtTime(280, ctx.currentTime);
    padLfo.connect(padLfoDepth);
    padLfoDepth.connect(padFilter.frequency);

    const padGain = ctx.createGain();
    padGain.gain.setValueAtTime(0.24, ctx.currentTime);

    // Gentle volume swell LFO on the harmonic pad
    const swellLfo = ctx.createOscillator();
    swellLfo.type = 'sine';
    swellLfo.frequency.setValueAtTime(0.09, ctx.currentTime);
    const swellDepth = ctx.createGain();
    swellDepth.gain.setValueAtTime(0.05, ctx.currentTime);
    swellLfo.connect(swellDepth);
    swellDepth.connect(padGain.gain);

    padFilter.connect(padGain);
    padGain.connect(masterGain);

    const voices: Array<{ freq: number; type: OscillatorType; detune: number; gain: number }> = [
      { freq: 110.0, type: 'sine', detune: -3, gain: 0.3 }, // A2 warm anchor
      { freq: 220.0, type: 'triangle', detune: 4, gain: 0.22 }, // A3
      { freq: 277.18, type: 'sine', detune: -5, gain: 0.2 }, // C#4
      { freq: 329.63, type: 'sine', detune: 5, gain: 0.22 }, // E4
      { freq: 415.3, type: 'sine', detune: -4, gain: 0.15 }, // G#4
      { freq: 493.88, type: 'sine', detune: 6, gain: 0.12 }, // B4
    ];

    const startedOscs: OscillatorNode[] = [windLfo, padLfo, swellLfo];

    voices.forEach((voice) => {
      const osc = ctx.createOscillator();
      osc.type = voice.type;
      osc.frequency.setValueAtTime(voice.freq, ctx.currentTime);
      osc.detune.setValueAtTime(voice.detune, ctx.currentTime);

      const vGain = ctx.createGain();
      vGain.gain.setValueAtTime(voice.gain, ctx.currentTime);

      osc.connect(vGain);
      vGain.connect(padFilter);
      osc.start();
      startedOscs.push(osc);
    });

    noiseSource.start();
    windLfo.start();
    padLfo.start();
    swellLfo.start();

    this.noiseSource = noiseSource;
    this.oscillators = startedOscs;
    this.isInitialized = true;
  }

  public async setMuted(muted: boolean): Promise<boolean> {
    if (this.isDisposed) return false;

    if (!muted && !this.isInitialized) {
      this.init();
    }

    const ctx = this.ctx;
    const masterGain = this.masterGain;
    if (!ctx || !masterGain) return false;

    if (!muted && ctx.state === 'suspended') {
      try {
        await ctx.resume();
      } catch {
        return false;
      }
    }

    if (!muted && ctx.state !== 'running') {
      return false;
    }

    const now = ctx.currentTime;
    const targetGain = muted ? 0.0001 : 0.68;
    masterGain.gain.cancelScheduledValues(now);
    masterGain.gain.setTargetAtTime(targetGain, now, 0.22);
    return !muted;
  }

  public dispose() {
    this.isDisposed = true;
    try {
      this.noiseSource?.stop();
      this.oscillators.forEach((osc) => osc.stop());
    } catch {
      // Ignore already-stopped nodes
    }
    this.oscillators = [];
    if (this.ctx && this.ctx.state !== 'closed') {
      void this.ctx.close();
    }
    this.ctx = null;
    this.masterGain = null;
    this.isInitialized = false;
  }
}
