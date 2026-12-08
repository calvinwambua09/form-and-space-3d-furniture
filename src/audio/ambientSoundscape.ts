/**
 * Procedural Web Audio API ambient architectural music & gentle room tone.
 * Zero external audio assets; combines:
 * 1) Soft felt-hammer architectural piano notes through a warm damped gallery reverb/delay
 * 2) Warm breathing Amaj9 room resonance pad layered over subtle pink-filtered air
 */

export type SoundscapeMode = 'piano' | 'room';

const PIANO_SCALE_HZ = [
  220.0, // A3
  246.94, // B3
  277.18, // C#4
  329.63, // E4
  369.99, // F#4
  415.3, // G#4
  440.0, // A4
  493.88, // B4
  554.37, // C#5
  659.25, // E5
];

// Curated gentle consonant voicings [rootIdx, optionalSecondIdx]
const ARCHITECTURAL_PHRASES: Array<[number, number | null]> = [
  [0, 3], // A3 + E4
  [2, null], // C#4
  [4, 7], // F#4 + B4
  [5, null], // G#4
  [3, 6], // E4 + A4
  [1, 5], // B3 + G#4
  [2, 8], // C#4 + C#5
  [6, 9], // A4 + E5
];

export class AmbientSoundscape {
  private ctx: AudioContext | null = null;
  private masterGain: GainNode | null = null;
  private padBusGain: GainNode | null = null;
  private pianoBusGain: GainNode | null = null;
  private pianoReverbInput: GainNode | null = null;
  private noiseSource: AudioBufferSourceNode | null = null;
  private oscillators: OscillatorNode[] = [];
  private schedulerTimer: number | null = null;
  private phraseCursor = 0;
  private mode: SoundscapeMode = 'piano';
  private pianoVolume = 0.72;
  private muted = true;
  private isInitialized = false;
  private isDisposed = false;

  private init(externalCtx?: AudioContext) {
    if (this.isInitialized || this.isDisposed || typeof window === 'undefined') return;

    let ctx = externalCtx ?? null;
    if (!ctx) {
      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
      if (!AudioCtx) return;
      ctx = new AudioCtx();
    }
    this.ctx = ctx;

    const masterGain = ctx.createGain();
    masterGain.gain.setValueAtTime(0.0001, ctx.currentTime);
    masterGain.connect(ctx.destination);
    this.masterGain = masterGain;

    // 1. Soft pink-filtered architectural air / light room tone (seamless 6s stereo loop)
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
        data[i] = (b0 + b1 + b2 + white * 0.1848) * 0.14;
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
    windFilter.frequency.setValueAtTime(580, ctx.currentTime);
    windFilter.Q.setValueAtTime(0.55, ctx.currentTime);

    const windGain = ctx.createGain();
    windGain.gain.setValueAtTime(0.13, ctx.currentTime);

    const windLfo = ctx.createOscillator();
    windLfo.type = 'sine';
    windLfo.frequency.setValueAtTime(0.08, ctx.currentTime);
    const windLfoDepth = ctx.createGain();
    windLfoDepth.gain.setValueAtTime(190, ctx.currentTime);
    windLfo.connect(windLfoDepth);
    windLfoDepth.connect(windFilter.frequency);

    noiseSource.connect(windFilter);
    windFilter.connect(windGain);
    windGain.connect(masterGain);

    // 2. Warm breathing ambient architectural chord (Amaj9 room resonance pad)
    const padFilter = ctx.createBiquadFilter();
    padFilter.type = 'lowpass';
    padFilter.frequency.setValueAtTime(760, ctx.currentTime);
    padFilter.Q.setValueAtTime(0.45, ctx.currentTime);

    const padLfo = ctx.createOscillator();
    padLfo.type = 'sine';
    padLfo.frequency.setValueAtTime(0.055, ctx.currentTime);
    const padLfoDepth = ctx.createGain();
    padLfoDepth.gain.setValueAtTime(240, ctx.currentTime);
    padLfo.connect(padLfoDepth);
    padLfoDepth.connect(padFilter.frequency);

    const padBusGain = ctx.createGain();
    padBusGain.gain.setValueAtTime(this.mode === 'piano' ? 0.14 : 0.28, ctx.currentTime);

    const swellLfo = ctx.createOscillator();
    swellLfo.type = 'sine';
    swellLfo.frequency.setValueAtTime(0.09, ctx.currentTime);
    const swellDepth = ctx.createGain();
    swellDepth.gain.setValueAtTime(0.035, ctx.currentTime);
    swellLfo.connect(swellDepth);
    swellDepth.connect(padBusGain.gain);

    padFilter.connect(padBusGain);
    padBusGain.connect(masterGain);
    this.padBusGain = padBusGain;

    const voices: Array<{ freq: number; type: OscillatorType; detune: number; gain: number }> = [
      { freq: 110.0, type: 'sine', detune: -3, gain: 0.28 },
      { freq: 220.0, type: 'triangle', detune: 4, gain: 0.2 },
      { freq: 277.18, type: 'sine', detune: -5, gain: 0.17 },
      { freq: 329.63, type: 'sine', detune: 5, gain: 0.2 },
      { freq: 415.3, type: 'sine', detune: -4, gain: 0.13 },
      { freq: 493.88, type: 'sine', detune: 6, gain: 0.1 },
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

    // 3. Soft Felt Piano Bus with Warm Damped Stereo Room Echo
    const pianoBusGain = ctx.createGain();
    pianoBusGain.gain.setValueAtTime(
      this.mode === 'piano' ? this.pianoVolume * 1.15 : 0.0001,
      ctx.currentTime
    );
    pianoBusGain.connect(masterGain);
    this.pianoBusGain = pianoBusGain;

    const pianoReverbInput = ctx.createGain();
    pianoReverbInput.gain.setValueAtTime(1.0, ctx.currentTime);
    pianoReverbInput.connect(pianoBusGain);

    const delayL = ctx.createDelay(1.2);
    delayL.delayTime.setValueAtTime(0.36, ctx.currentTime);
    const delayR = ctx.createDelay(1.2);
    delayR.delayTime.setValueAtTime(0.52, ctx.currentTime);

    const dampFilterL = ctx.createBiquadFilter();
    dampFilterL.type = 'lowpass';
    dampFilterL.frequency.setValueAtTime(880, ctx.currentTime);

    const dampFilterR = ctx.createBiquadFilter();
    dampFilterR.type = 'lowpass';
    dampFilterR.frequency.setValueAtTime(760, ctx.currentTime);

    const fbL = ctx.createGain();
    fbL.gain.setValueAtTime(0.42, ctx.currentTime);
    const fbR = ctx.createGain();
    fbR.gain.setValueAtTime(0.38, ctx.currentTime);

    const wetGain = ctx.createGain();
    wetGain.gain.setValueAtTime(0.46, ctx.currentTime);
    wetGain.connect(pianoBusGain);

    pianoReverbInput.connect(delayL);
    pianoReverbInput.connect(delayR);

    delayL.connect(dampFilterL);
    dampFilterL.connect(wetGain);
    dampFilterL.connect(fbL);
    fbL.connect(delayR);

    delayR.connect(dampFilterR);
    dampFilterR.connect(wetGain);
    dampFilterR.connect(fbR);
    fbR.connect(delayL);

    this.pianoReverbInput = pianoReverbInput;
    this.noiseSource = noiseSource;
    this.oscillators = startedOscs;
    this.isInitialized = true;
  }

  private playFeltPianoNote(freq: number, velocity = 0.24, delayOffsetSec = 0) {
    const ctx = this.ctx;
    const output = this.pianoReverbInput;
    if (!ctx || !output || this.isDisposed || this.muted || this.mode !== 'piano') return;

    const startTime = ctx.currentTime + delayOffsetSec;
    const duration = 4.2;

    const oscFundamental = ctx.createOscillator();
    oscFundamental.type = 'sine';
    oscFundamental.frequency.setValueAtTime(freq, startTime);

    const oscOvertone = ctx.createOscillator();
    oscOvertone.type = 'triangle';
    oscOvertone.frequency.setValueAtTime(freq * 2, startTime);
    oscOvertone.detune.setValueAtTime(2.5, startTime);

    const overtoneGain = ctx.createGain();
    overtoneGain.gain.setValueAtTime(0.22, startTime);
    overtoneGain.gain.exponentialRampToValueAtTime(0.02, startTime + 1.8);

    // Warm felt hammer tone filter
    const feltFilter = ctx.createBiquadFilter();
    feltFilter.type = 'lowpass';
    feltFilter.frequency.setValueAtTime(1150, startTime);
    feltFilter.frequency.exponentialRampToValueAtTime(300, startTime + 2.4);
    feltFilter.Q.setValueAtTime(0.7, startTime);

    const env = ctx.createGain();
    env.gain.setValueAtTime(0.0001, startTime);
    env.gain.linearRampToValueAtTime(velocity, startTime + 0.028);
    env.gain.exponentialRampToValueAtTime(velocity * 0.34, startTime + 0.9);
    env.gain.exponentialRampToValueAtTime(0.0001, startTime + duration);

    oscFundamental.connect(feltFilter);
    oscOvertone.connect(overtoneGain);
    overtoneGain.connect(feltFilter);

    feltFilter.connect(env);
    env.connect(output);

    oscFundamental.start(startTime);
    oscOvertone.start(startTime);
    oscFundamental.stop(startTime + duration + 0.05);
    oscOvertone.stop(startTime + duration + 0.05);
  }

  private scheduleNextPhrase(immediate = false) {
    if (this.schedulerTimer !== null) {
      window.clearTimeout(this.schedulerTimer);
      this.schedulerTimer = null;
    }
    if (this.isDisposed || this.muted || this.mode !== 'piano') return;

    const triggerPhrase = () => {
      if (this.isDisposed || this.muted || this.mode !== 'piano') return;
      const phrase =
        ARCHITECTURAL_PHRASES[this.phraseCursor % ARCHITECTURAL_PHRASES.length];
      this.phraseCursor += 1;

      const primaryHz = PIANO_SCALE_HZ[phrase[0]];
      const vel = 0.18 + Math.random() * 0.06;
      this.playFeltPianoNote(primaryHz, vel, 0);

      if (phrase[1] !== null) {
        const secondaryHz = PIANO_SCALE_HZ[phrase[1]];
        const staggerSec = 0.42 + Math.random() * 0.38;
        this.playFeltPianoNote(secondaryHz, vel * 0.78, staggerSec);
      }

      const nextIntervalMs = 3100 + Math.random() * 2100;
      this.schedulerTimer = window.setTimeout(triggerPhrase, nextIntervalMs);
    };

    if (immediate) {
      triggerPhrase();
    } else {
      const initialDelayMs = 900 + Math.random() * 1200;
      this.schedulerTimer = window.setTimeout(triggerPhrase, initialDelayMs);
    }
  }

  private stopScheduler() {
    if (this.schedulerTimer !== null) {
      window.clearTimeout(this.schedulerTimer);
      this.schedulerTimer = null;
    }
  }

  public setMode(mode: SoundscapeMode) {
    this.mode = mode;
    const ctx = this.ctx;
    if (ctx && this.padBusGain && this.pianoBusGain) {
      const now = ctx.currentTime;
      this.padBusGain.gain.cancelScheduledValues(now);
      this.padBusGain.gain.setTargetAtTime(mode === 'piano' ? 0.14 : 0.28, now, 0.35);

      this.pianoBusGain.gain.cancelScheduledValues(now);
      this.pianoBusGain.gain.setTargetAtTime(
        mode === 'piano' ? Math.max(0.0001, this.pianoVolume * 1.15) : 0.0001,
        now,
        0.3
      );
    }

    if (!this.muted && mode === 'piano') {
      this.scheduleNextPhrase(true);
    } else {
      this.stopScheduler();
    }
  }

  public setPianoVolume(volume: number) {
    const clamped = Math.max(0, Math.min(1, volume));
    this.pianoVolume = clamped;
    const ctx = this.ctx;
    if (ctx && this.pianoBusGain) {
      const now = ctx.currentTime;
      this.pianoBusGain.gain.cancelScheduledValues(now);
      const target =
        this.mode === 'piano' ? Math.max(0.0001, clamped * 1.15) : 0.0001;
      this.pianoBusGain.gain.setTargetAtTime(target, now, 0.06);
    }
  }

  public async setMuted(muted: boolean, externalCtx?: AudioContext): Promise<boolean> {
    if (this.isDisposed) return false;

    if (!muted && !this.isInitialized) {
      this.init(externalCtx);
    } else if (externalCtx && this.ctx !== externalCtx && externalCtx.state !== 'closed') {
      void externalCtx.close();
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

    if (this.isDisposed) return false;

    if (!muted && ctx.state !== 'running') {
      return false;
    }

    this.muted = muted;
    const now = ctx.currentTime;
    const targetGain = muted ? 0.0001 : 0.72;
    masterGain.gain.cancelScheduledValues(now);
    masterGain.gain.setTargetAtTime(targetGain, now, 0.24);

    if (!muted && this.mode === 'piano') {
      this.scheduleNextPhrase(true);
    } else {
      this.stopScheduler();
    }

    return !muted;
  }

  public dispose() {
    this.isDisposed = true;
    this.muted = true;
    this.stopScheduler();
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
    this.padBusGain = null;
    this.pianoBusGain = null;
    this.pianoReverbInput = null;
    this.isInitialized = false;
  }
}
