import { EXPERIENCES } from '@/lib/experiences';
import type { SoundEffectId } from '@/types/experience';

const PENTATONIC_SCALE = [
  261.63, // C4
  293.66, // D4
  329.63, // E4
  392.0,  // G4
  440.0,  // A4
  523.25, // C5
  587.33, // D5
  659.25, // E5
  783.99, // G5
  880.0,  // A5
  1046.5, // C6
];

const RAINBOW_SCALE = [
  523.25,
  587.33,
  659.25,
  698.46,
  783.99,
  880.0,
  1046.5,
];

// Gentle musical transposition ratios for pitched instruments (Bb, C, D, F)
const PITCHED_INSTRUMENTS = new Set<SoundEffectId>([
  'piano',
  'xylophone',
  'bell',
  'guitar',
  'trumpet',
  'flute',
  'musical-notes',
  'saxophone',
  'violin',
  'harp',
]);
const MUSICAL_TRANSPOSITIONS = [1.0, 1.1225, 0.8909, 1.3348];

// Centralized 1-to-1 sound asset lookup built directly from EXPERIENCES
const SOUND_ASSETS: Record<SoundEffectId, string> = Object.fromEntries(
  EXPERIENCES.map((item) => [item.soundId, item.soundAsset])
) as Record<SoundEffectId, string>;

interface ActiveVoice {
  gain: GainNode;
  stopNodes: Array<{ stop: (when?: number) => void }>;
  startedAt: number;
}

/**
 * Toddler-safe audio playback engine that strictly pairs every experience with
 * its local WAV asset (preloaded into AudioBuffers, with HTML5 Audio & Web Audio
 * synthesis fallbacks), enforces single-experience clarity (fading out previous
 * audio cleanly on switch), and caps volume with gentle compression & lowpass.
 */
class ToddlerAudioEngine {
  private ctx: AudioContext | null = null;
  private masterGain: GainNode | null = null;
  private warmthFilter: BiquadFilterNode | null = null;
  private compressor: DynamicsCompressorNode | null = null;
  private noiseBuffer: AudioBuffer | null = null;

  private decodedAssets = new Map<SoundEffectId, AudioBuffer>();
  private inFlightLoads = new Map<SoundEffectId, Promise<AudioBuffer | null>>();
  private htmlAudioFallback: HTMLAudioElement | null = null;
  private activeVoices: ActiveVoice[] = [];
  private activeGeneration = 0;

  private volume = 0.7;
  private muted = false;
  private preloadStarted = false;

  public isReady(): boolean {
    return this.ctx !== null && this.ctx.state === 'running';
  }

  public getAssetUrl(soundId: SoundEffectId): string | undefined {
    return SOUND_ASSETS[soundId];
  }

  public getDecodedCount(): number {
    return this.decodedAssets.size;
  }

  public init(): boolean {
    if (typeof window === 'undefined') return false;

    if (!this.ctx) {
      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext?: typeof AudioContext })
          .webkitAudioContext;
      if (!AudioCtx) return false;

      this.ctx = new AudioCtx();

      this.warmthFilter = this.ctx.createBiquadFilter();
      this.warmthFilter.type = 'lowpass';
      this.warmthFilter.frequency.value = 7200;
      this.warmthFilter.Q.value = 0.5;

      this.compressor = this.ctx.createDynamicsCompressor();
      this.compressor.threshold.value = -16;
      this.compressor.knee.value = 18;
      this.compressor.ratio.value = 6;
      this.compressor.attack.value = 0.005;
      this.compressor.release.value = 0.15;

      this.masterGain = this.ctx.createGain();
      this.masterGain.gain.value = this.muted ? 0 : this.volume * 0.85;

      this.warmthFilter.connect(this.compressor);
      this.compressor.connect(this.masterGain);
      this.masterGain.connect(this.ctx.destination);

      this.noiseBuffer = this.createPinkNoiseBuffer(this.ctx, 1.5);
    }

    if (this.ctx.state === 'suspended') {
      void this.ctx.resume().catch(() => {
        // Ignore resume rejection prior to user interaction
      });
    }

    if (!this.preloadStarted) {
      this.preloadStarted = true;
      void this.preloadAllAssets();
    }

    return true;
  }

  public setVolume(nextVolume: number): void {
    this.volume = Math.min(1, Math.max(0, nextVolume));
    this.applyMasterGain();
    if (this.htmlAudioFallback) {
      this.htmlAudioFallback.volume = this.muted ? 0 : this.volume * 0.85;
    }
  }

  public setMuted(nextMuted: boolean): void {
    this.muted = nextMuted;
    this.applyMasterGain();
    if (nextMuted) {
      this.stopAll();
    }
  }

  /**
   * Immediately fades out any currently playing sound so unrelated sounds
   * never overlap or mismatch a newly displayed experience.
   */
  public stopAll(): void {
    this.activeGeneration += 1;

    if (this.htmlAudioFallback) {
      try {
        this.htmlAudioFallback.pause();
        this.htmlAudioFallback.currentTime = 0;
      } catch {
        // Ignore media stop failure
      }
      this.htmlAudioFallback = null;
    }

    if (!this.ctx) return;
    const now = this.ctx.currentTime;
    for (const voice of this.activeVoices) {
      try {
        voice.gain.gain.cancelScheduledValues(now);
        voice.gain.gain.setValueAtTime(
          Math.max(0.0001, voice.gain.gain.value),
          now
        );
        voice.gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.035);
        for (const node of voice.stopNodes) {
          try {
            node.stop(now + 0.04);
          } catch {
            // Node already stopped
          }
        }
      } catch {
        // Voice already finished
      }
    }
    this.activeVoices = [];
  }

  private applyMasterGain(): void {
    if (!this.ctx || !this.masterGain) return;
    const now = this.ctx.currentTime;
    const target = this.muted ? 0 : this.volume * 0.85;
    this.masterGain.gain.cancelScheduledValues(now);
    this.masterGain.gain.setTargetAtTime(target, now, 0.02);
  }

  private async loadSoundAsset(
    soundId: SoundEffectId
  ): Promise<AudioBuffer | null> {
    const existing = this.decodedAssets.get(soundId);
    if (existing) return existing;

    const inflight = this.inFlightLoads.get(soundId);
    if (inflight) return inflight;

    const url = SOUND_ASSETS[soundId];
    if (!url || !this.ctx) return null;

    const promise = (async () => {
      try {
        const res = await fetch(url);
        if (!res.ok) return null;
        const arrayBuffer = await res.arrayBuffer();
        if (!this.ctx) return null;
        const decoded = await this.ctx.decodeAudioData(arrayBuffer);
        this.decodedAssets.set(soundId, decoded);
        return decoded;
      } catch {
        return null;
      } finally {
        this.inFlightLoads.delete(soundId);
      }
    })();

    this.inFlightLoads.set(soundId, promise);
    return promise;
  }

  public async preloadAllAssets(): Promise<void> {
    if (!this.ctx) return;
    const ids = Object.keys(SOUND_ASSETS) as SoundEffectId[];
    // Load in gentle chunks of 10 to avoid network burst on startup
    for (let i = 0; i < ids.length; i += 10) {
      const batch = ids.slice(i, i + 10);
      await Promise.allSettled(batch.map((id) => this.loadSoundAsset(id)));
    }
  }

  private createPinkNoiseBuffer(ctx: AudioContext, seconds: number): AudioBuffer {
    const length = Math.floor(ctx.sampleRate * seconds);
    const buffer = ctx.createBuffer(1, length, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    let b0 = 0,
      b1 = 0,
      b2 = 0,
      b3 = 0,
      b4 = 0,
      b5 = 0,
      b6 = 0;

    for (let i = 0; i < length; i++) {
      const white = Math.random() * 2 - 1;
      b0 = 0.99886 * b0 + white * 0.0555179;
      b1 = 0.99332 * b1 + white * 0.0750759;
      b2 = 0.96900 * b2 + white * 0.1538520;
      b3 = 0.86650 * b3 + white * 0.3104856;
      b4 = 0.55000 * b4 + white * 0.5329522;
      b5 = -0.7616 * b5 - white * 0.0168980;
      data[i] = (b0 + b1 + b2 + b3 + b4 + b5 + b6 + white * 0.5362) * 0.11;
      b6 = white * 0.115926;
    }
    return buffer;
  }

  private allocateVoice(maxDurationSec: number): ActiveVoice | null {
    if (!this.ctx || !this.warmthFilter) return null;
    const now = this.ctx.currentTime;

    const voiceGain = this.ctx.createGain();
    voiceGain.gain.setValueAtTime(1, now);
    voiceGain.connect(this.warmthFilter);

    const record: ActiveVoice = {
      gain: voiceGain,
      stopNodes: [],
      startedAt: now,
    };
    this.activeVoices.push(record);

    window.setTimeout(() => {
      try {
        voiceGain.disconnect();
      } catch {
        // Ignore already disconnected node
      }
      this.activeVoices = this.activeVoices.filter((v) => v !== record);
    }, Math.ceil((maxDurationSec + 0.35) * 1000));

    return record;
  }

  /**
   * Plays the exact sound matching `soundId`. Stops any prior sound cleanly so
   * visuals and audio always remain strictly 1-to-1 synchronized.
   */
  public playExperience(
    soundId: SoundEffectId,
    options?: { noteIndex?: number; isMagic?: boolean }
  ): boolean {
    // Fade out any previous sound BEFORE starting the new one (Rule 9 & 10)
    this.stopAll();
    const generation = this.activeGeneration;

    const initialized = this.init();
    if (this.muted || this.volume <= 0.001) return true;

    const noteIndex = options?.noteIndex ?? 0;
    const isMagic = options?.isMagic ?? false;

    // Fallback to HTML5 Audio if Web Audio API is unavailable
    if (!initialized || !this.ctx) {
      this.playHtml5Fallback(soundId, generation);
      return true;
    }

    const preloadedBuffer = this.decodedAssets.get(soundId);
    if (preloadedBuffer) {
      this.playDecodedBuffer(preloadedBuffer, soundId, noteIndex, isMagic);
      return true;
    }

    // Play immediate synchronized synthesis fallback while caching the WAV asset
    // in the background for subsequent triggers (zero latency, zero mismatch).
    void this.loadSoundAsset(soundId);
    const voice = this.allocateVoice(1.1);
    if (!voice) {
      this.playHtml5Fallback(soundId, generation);
      return true;
    }

    try {
      this.synthesizeFallback(soundId, voice, noteIndex);
      if (isMagic) {
        this.playMagicSparkle(voice, 0.08);
      }
    } catch {
      this.playHtml5Fallback(soundId, generation);
    }

    return true;
  }

  private playDecodedBuffer(
    buffer: AudioBuffer,
    soundId: SoundEffectId,
    noteIndex: number,
    isMagic: boolean
  ): void {
    if (!this.ctx) return;
    const voice = this.allocateVoice(buffer.duration);
    if (!voice) return;

    const src = this.ctx.createBufferSource();
    src.buffer = buffer;

    if (PITCHED_INSTRUMENTS.has(soundId)) {
      src.playbackRate.value =
        MUSICAL_TRANSPOSITIONS[noteIndex % MUSICAL_TRANSPOSITIONS.length];
    }

    src.connect(voice.gain);
    src.start();
    voice.stopNodes.push(src);

    if (isMagic) {
      this.playMagicSparkle(voice, 0.09);
    }
  }

  private playHtml5Fallback(soundId: SoundEffectId, generation: number): void {
    if (typeof Audio === 'undefined') return;
    const url = SOUND_ASSETS[soundId];
    if (!url) return;
    if (generation !== this.activeGeneration) return;

    try {
      const audio = new Audio(url);
      audio.volume = this.muted ? 0 : Math.min(1, this.volume * 0.85);
      this.htmlAudioFallback = audio;
      void audio.play().catch(() => {
        // Ignore autoplay rejection prior to gesture
      });
    } catch {
      // Graceful fallback
    }
  }

  // ============================================
  // Low-level Web Audio Synthesis Fallbacks
  // ============================================

  private scheduleTone(
    voice: ActiveVoice,
    params: {
      type: OscillatorType;
      freqStart: number;
      freqEnd?: number;
      delay?: number;
      duration: number;
      peakGain: number;
      attack?: number;
      filterFreq?: number;
      filterType?: BiquadFilterType;
      filterQ?: number;
      vibratoHz?: number;
      vibratoDepth?: number;
    }
  ): void {
    if (!this.ctx) return;
    const t0 = this.ctx.currentTime + (params.delay ?? 0);
    const attack = params.attack ?? 0.015;
    const dur = Math.max(0.05, params.duration);

    const osc = this.ctx.createOscillator();
    osc.type = params.type;
    osc.frequency.setValueAtTime(params.freqStart, t0);
    if (params.freqEnd !== undefined && params.freqEnd !== params.freqStart) {
      osc.frequency.exponentialRampToValueAtTime(
        Math.max(20, params.freqEnd),
        t0 + dur * 0.85
      );
    }

    if (params.vibratoHz && params.vibratoDepth) {
      const lfo = this.ctx.createOscillator();
      const lfoGain = this.ctx.createGain();
      lfo.frequency.setValueAtTime(params.vibratoHz, t0);
      lfoGain.gain.setValueAtTime(params.vibratoDepth, t0);
      lfo.connect(lfoGain);
      lfoGain.connect(osc.frequency);
      lfo.start(t0);
      lfo.stop(t0 + dur + 0.02);
      voice.stopNodes.push(lfo);
    }

    const env = this.ctx.createGain();
    env.gain.setValueAtTime(0.0001, t0);
    env.gain.linearRampToValueAtTime(params.peakGain, t0 + attack);
    env.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);

    if (params.filterFreq) {
      const filter = this.ctx.createBiquadFilter();
      filter.type = params.filterType ?? 'lowpass';
      filter.frequency.setValueAtTime(params.filterFreq, t0);
      filter.Q.setValueAtTime(params.filterQ ?? 1, t0);
      osc.connect(filter);
      filter.connect(env);
    } else {
      osc.connect(env);
    }

    env.connect(voice.gain);
    osc.start(t0);
    osc.stop(t0 + dur + 0.03);
    voice.stopNodes.push(osc);
  }

  private scheduleFormantCall(
    voice: ActiveVoice,
    params: {
      pitchPoints: Array<[number, number]>;
      f1Points: Array<[number, number]>;
      f2Points: Array<[number, number]>;
      duration: number;
      delay?: number;
      peakGain: number;
      oscType?: OscillatorType;
      vibratoHz?: number;
      vibratoDepth?: number;
    }
  ): void {
    if (!this.ctx) return;
    const t0 = this.ctx.currentTime + (params.delay ?? 0);
    const dur = params.duration;

    const osc = this.ctx.createOscillator();
    osc.type = params.oscType ?? 'sawtooth';
    for (const [normT, hz] of params.pitchPoints) {
      const t = t0 + normT * dur;
      if (normT === 0) osc.frequency.setValueAtTime(hz, t);
      else osc.frequency.linearRampToValueAtTime(hz, t);
    }

    if (params.vibratoHz && params.vibratoDepth) {
      const lfo = this.ctx.createOscillator();
      const lfoGain = this.ctx.createGain();
      lfo.frequency.setValueAtTime(params.vibratoHz, t0);
      lfoGain.gain.setValueAtTime(params.vibratoDepth, t0);
      lfo.connect(lfoGain);
      lfoGain.connect(osc.frequency);
      lfo.start(t0);
      lfo.stop(t0 + dur + 0.02);
      voice.stopNodes.push(lfo);
    }

    const f1 = this.ctx.createBiquadFilter();
    f1.type = 'bandpass';
    f1.Q.value = 3.5;
    for (const [normT, hz] of params.f1Points) {
      const t = t0 + normT * dur;
      if (normT === 0) f1.frequency.setValueAtTime(hz, t);
      else f1.frequency.linearRampToValueAtTime(hz, t);
    }

    const f2 = this.ctx.createBiquadFilter();
    f2.type = 'bandpass';
    f2.Q.value = 4.5;
    for (const [normT, hz] of params.f2Points) {
      const t = t0 + normT * dur;
      if (normT === 0) f2.frequency.setValueAtTime(hz, t);
      else f2.frequency.linearRampToValueAtTime(hz, t);
    }

    const env = this.ctx.createGain();
    env.gain.setValueAtTime(0.0001, t0);
    env.gain.linearRampToValueAtTime(
      params.peakGain,
      t0 + Math.min(0.06, dur * 0.2)
    );
    env.gain.setValueAtTime(params.peakGain * 0.85, t0 + dur * 0.65);
    env.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);

    osc.connect(f1);
    osc.connect(f2);
    f1.connect(env);
    f2.connect(env);
    env.connect(voice.gain);

    osc.start(t0);
    osc.stop(t0 + dur + 0.03);
    voice.stopNodes.push(osc);
  }

  private scheduleNoise(
    voice: ActiveVoice,
    params: {
      delay?: number;
      duration: number;
      peakGain: number;
      filterType: BiquadFilterType;
      freqStart: number;
      freqEnd?: number;
      filterQ?: number;
      attack?: number;
      lfoHz?: number;
    }
  ): void {
    if (!this.ctx || !this.noiseBuffer) return;
    const t0 = this.ctx.currentTime + (params.delay ?? 0);
    const dur = params.duration;

    const src = this.ctx.createBufferSource();
    src.buffer = this.noiseBuffer;
    src.loop = true;

    const filter = this.ctx.createBiquadFilter();
    filter.type = params.filterType;
    filter.Q.setValueAtTime(params.filterQ ?? 1.2, t0);
    filter.frequency.setValueAtTime(params.freqStart, t0);
    if (params.freqEnd !== undefined) {
      filter.frequency.exponentialRampToValueAtTime(
        Math.max(40, params.freqEnd),
        t0 + dur
      );
    }

    const env = this.ctx.createGain();
    const attack = params.attack ?? 0.04;
    env.gain.setValueAtTime(0.0001, t0);
    env.gain.linearRampToValueAtTime(params.peakGain, t0 + attack);
    env.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);

    if (params.lfoHz) {
      const lfo = this.ctx.createOscillator();
      const lfoGain = this.ctx.createGain();
      lfo.frequency.setValueAtTime(params.lfoHz, t0);
      lfoGain.gain.setValueAtTime(params.peakGain * 0.45, t0);
      lfo.connect(lfoGain);
      lfoGain.connect(env.gain);
      lfo.start(t0);
      lfo.stop(t0 + dur + 0.02);
      voice.stopNodes.push(lfo);
    }

    src.connect(filter);
    filter.connect(env);
    env.connect(voice.gain);
    src.start(t0);
    src.stop(t0 + dur + 0.03);
    voice.stopNodes.push(src);
  }

  private playMagicSparkle(voice: ActiveVoice, baseDelay: number): void {
    const sparkleNotes = [783.99, 1046.5, 1318.5];
    sparkleNotes.forEach((freq, idx) => {
      this.scheduleTone(voice, {
        type: 'sine',
        freqStart: freq,
        delay: baseDelay + idx * 0.055,
        duration: 0.24,
        peakGain: 0.11,
        attack: 0.008,
      });
    });
  }

  private playInstrumentNote(
    voice: ActiveVoice,
    instrument: 'piano' | 'xylophone' | 'bell' | 'guitar',
    freq: number,
    delay = 0
  ): void {
    if (instrument === 'piano') {
      this.scheduleTone(voice, {
        type: 'triangle',
        freqStart: freq,
        delay,
        duration: 0.48,
        peakGain: 0.34,
        attack: 0.008,
      });
      this.scheduleTone(voice, {
        type: 'sine',
        freqStart: freq * 2,
        delay,
        duration: 0.24,
        peakGain: 0.12,
        attack: 0.006,
      });
    } else if (instrument === 'xylophone') {
      this.scheduleTone(voice, {
        type: 'sine',
        freqStart: freq,
        delay,
        duration: 0.32,
        peakGain: 0.36,
        attack: 0.003,
      });
      this.scheduleTone(voice, {
        type: 'sine',
        freqStart: freq * 4,
        delay,
        duration: 0.07,
        peakGain: 0.14,
        attack: 0.002,
      });
    } else if (instrument === 'bell') {
      this.scheduleTone(voice, {
        type: 'sine',
        freqStart: freq,
        delay,
        duration: 0.62,
        peakGain: 0.28,
        attack: 0.005,
      });
      this.scheduleTone(voice, {
        type: 'sine',
        freqStart: freq * 2.0,
        delay,
        duration: 0.42,
        peakGain: 0.14,
        attack: 0.005,
      });
    } else {
      this.scheduleTone(voice, {
        type: 'sawtooth',
        freqStart: freq,
        delay,
        duration: 0.44,
        peakGain: 0.22,
        attack: 0.006,
        filterFreq: 1650,
      });
    }
  }

  private synthesizeFallback(
    soundId: SoundEffectId,
    voice: ActiveVoice,
    noteIndex: number
  ): void {
    const scaleFreq = PENTATONIC_SCALE[noteIndex % PENTATONIC_SCALE.length];

    switch (soundId) {
      case 'lion': {
        this.scheduleTone(voice, {
          type: 'sawtooth',
          freqStart: 122,
          freqEnd: 74,
          duration: 0.65,
          peakGain: 0.26,
          attack: 0.07,
          filterFreq: 380,
          vibratoHz: 14,
          vibratoDepth: 6,
        });
        this.scheduleNoise(voice, {
          duration: 0.62,
          peakGain: 0.22,
          filterType: 'bandpass',
          freqStart: 420,
          freqEnd: 210,
        });
        break;
      }
      case 'elephant': {
        this.scheduleFormantCall(voice, {
          pitchPoints: [
            [0, 240],
            [0.22, 590],
            [0.65, 530],
            [1, 380],
          ],
          f1Points: [
            [0, 620],
            [0.3, 980],
            [1, 740],
          ],
          f2Points: [
            [0, 1250],
            [0.35, 1750],
            [1, 1300],
          ],
          duration: 0.6,
          peakGain: 0.44,
          vibratoHz: 15,
          vibratoDepth: 14,
        });
        break;
      }
      case 'cat': {
        this.scheduleFormantCall(voice, {
          pitchPoints: [
            [0, 520],
            [0.35, 760],
            [1, 430],
          ],
          f1Points: [
            [0, 680],
            [0.35, 1120],
            [1, 560],
          ],
          f2Points: [
            [0, 1700],
            [0.35, 2350],
            [1, 1350],
          ],
          duration: 0.52,
          peakGain: 0.42,
        });
        break;
      }
      case 'dog': {
        [0, 0.21].forEach((delay, idx) => {
          const base = idx === 0 ? 310 : 345;
          this.scheduleFormantCall(voice, {
            delay,
            pitchPoints: [
              [0, base],
              [0.3, base * 0.82],
              [1, 145],
            ],
            f1Points: [
              [0, 520],
              [0.4, 820],
              [1, 400],
            ],
            f2Points: [
              [0, 1150],
              [0.4, 1550],
              [1, 900],
            ],
            duration: 0.15,
            peakGain: 0.48,
          });
        });
        break;
      }
      case 'cow': {
        this.scheduleFormantCall(voice, {
          pitchPoints: [
            [0, 136],
            [0.35, 154],
            [1, 124],
          ],
          f1Points: [
            [0, 280],
            [0.3, 520],
            [1, 350],
          ],
          f2Points: [
            [0, 720],
            [0.35, 980],
            [1, 780],
          ],
          duration: 0.72,
          peakGain: 0.48,
        });
        break;
      }
      case 'duck': {
        [0, 0.17, 0.34].forEach((delay, idx) => {
          const pitch = idx === 2 ? 315 : 285;
          this.scheduleFormantCall(voice, {
            delay,
            pitchPoints: [
              [0, pitch],
              [0.45, pitch * 0.92],
              [1, pitch * 0.76],
            ],
            f1Points: [
              [0, 950],
              [0.4, 1220],
              [1, 880],
            ],
            f2Points: [
              [0, 1850],
              [0.4, 2250],
              [1, 1650],
            ],
            duration: 0.12,
            peakGain: 0.45,
          });
        });
        break;
      }
      case 'monkey': {
        [0, 0.14, 0.29, 0.44].forEach((delay, i) => {
          this.scheduleFormantCall(voice, {
            delay,
            pitchPoints: [
              [0, 460 + i * 35],
              [0.5, 740 + i * 55],
              [1, 450 + i * 30],
            ],
            f1Points: [
              [0, 720],
              [0.5, 1150],
              [1, 820],
            ],
            f2Points: [
              [0, 1600],
              [0.5, 2200],
              [1, 1750],
            ],
            duration: 0.12,
            peakGain: 0.4,
            oscType: 'triangle',
          });
        });
        break;
      }
      case 'horse': {
        this.scheduleFormantCall(voice, {
          pitchPoints: [
            [0, 620],
            [0.25, 680],
            [1, 320],
          ],
          f1Points: [
            [0, 750],
            [0.4, 980],
            [1, 560],
          ],
          f2Points: [
            [0, 1600],
            [0.4, 2100],
            [1, 1200],
          ],
          duration: 0.6,
          peakGain: 0.42,
          vibratoHz: 19,
          vibratoDepth: 48,
        });
        break;
      }
      case 'sheep': {
        this.scheduleFormantCall(voice, {
          pitchPoints: [
            [0, 215],
            [0.3, 205],
            [1, 182],
          ],
          f1Points: [
            [0, 680],
            [0.5, 780],
            [1, 640],
          ],
          f2Points: [
            [0, 1450],
            [0.5, 1620],
            [1, 1380],
          ],
          duration: 0.54,
          peakGain: 0.44,
          vibratoHz: 24,
          vibratoDepth: 14,
        });
        break;
      }
      case 'frog': {
        [0, 0.18].forEach((delay, idx) => {
          this.scheduleFormantCall(voice, {
            delay,
            pitchPoints: [
              [0, idx === 0 ? 115 : 140],
              [1, idx === 0 ? 185 : 225],
            ],
            f1Points: [
              [0, 440],
              [1, 860],
            ],
            f2Points: [
              [0, 1050],
              [1, 1550],
            ],
            duration: 0.1,
            peakGain: 0.46,
          });
        });
        break;
      }
      case 'rooster': {
        [
          { d: 0.02, f0: 460, f1: 560, dur: 0.11 },
          { d: 0.16, f0: 540, f1: 620, dur: 0.11 },
          { d: 0.3, f0: 640, f1: 760, dur: 0.12 },
          { d: 0.46, f0: 760, f1: 520, dur: 0.42 },
        ].forEach((s) => {
          this.scheduleFormantCall(voice, {
            delay: s.d,
            pitchPoints: [
              [0, s.f0],
              [1, s.f1],
            ],
            f1Points: [
              [0, 1100],
              [1, 950],
            ],
            f2Points: [
              [0, 2100],
              [1, 1850],
            ],
            duration: s.dur,
            peakGain: 0.42,
          });
        });
        break;
      }
      case 'pig': {
        [0.02, 0.25].forEach((delay) => {
          this.scheduleFormantCall(voice, {
            delay,
            pitchPoints: [
              [0, 98],
              [0.5, 145],
              [1, 115],
            ],
            f1Points: [
              [0, 460],
              [1, 540],
            ],
            f2Points: [
              [0, 1050],
              [1, 1220],
            ],
            duration: 0.16,
            peakGain: 0.46,
            vibratoHz: 28,
            vibratoDepth: 14,
          });
        });
        break;
      }
      case 'owl': {
        [
          { d: 0.03, dur: 0.18, f0: 410, f1: 390 },
          { d: 0.34, dur: 0.38, f0: 425, f1: 360 },
        ].forEach((h) => {
          this.scheduleTone(voice, {
            type: 'sine',
            delay: h.d,
            freqStart: h.f0,
            freqEnd: h.f1,
            duration: h.dur,
            peakGain: 0.3,
            attack: 0.035,
          });
        });
        break;
      }
      case 'dolphin': {
        for (let i = 0; i < 6; i++) {
          this.scheduleTone(voice, {
            type: 'sine',
            delay: 0.02 + i * 0.038,
            freqStart: 2400,
            freqEnd: 1200,
            duration: 0.025,
            peakGain: 0.16,
            attack: 0.002,
          });
        }
        this.scheduleTone(voice, {
          type: 'sine',
          delay: 0.32,
          freqStart: 1150,
          freqEnd: 2350,
          duration: 0.38,
          peakGain: 0.24,
          attack: 0.03,
        });
        break;
      }
      case 'bird':
      case 'birds': {
        [
          { d: 0.02, f0: 1650, f1: 2350, dur: 0.12 },
          { d: 0.19, f0: 1850, f1: 2550, dur: 0.12 },
          { d: 0.37, f0: 2150, f1: 1700, dur: 0.16 },
        ].forEach((c) => {
          this.scheduleTone(voice, {
            type: 'sine',
            delay: c.d,
            freqStart: c.f0,
            freqEnd: c.f1,
            duration: c.dur,
            peakGain: 0.2,
            attack: 0.01,
          });
        });
        break;
      }
      case 'car':
      case 'bus': {
        const f1 = soundId === 'bus' ? 277.18 : 440;
        const f2 = soundId === 'bus' ? 349.23 : 554.37;
        [0.04, 0.26].forEach((delay) => {
          this.scheduleTone(voice, {
            type: 'triangle',
            freqStart: f1,
            delay,
            duration: 0.14,
            peakGain: 0.24,
            filterFreq: 1400,
          });
          this.scheduleTone(voice, {
            type: 'sawtooth',
            freqStart: f2,
            delay,
            duration: 0.14,
            peakGain: 0.13,
            filterFreq: 1300,
          });
        });
        break;
      }
      case 'airplane': {
        this.scheduleNoise(voice, {
          duration: 0.72,
          peakGain: 0.26,
          filterType: 'bandpass',
          freqStart: 320,
          freqEnd: 1150,
          attack: 0.14,
        });
        this.scheduleTone(voice, {
          type: 'triangle',
          freqStart: 150,
          freqEnd: 220,
          duration: 0.68,
          peakGain: 0.18,
          filterFreq: 600,
        });
        break;
      }
      case 'train':
      case 'toy-train': {
        [0.02, 0.22].forEach((delay, idx) => {
          const dur = idx === 0 ? 0.14 : 0.34;
          const chord =
            soundId === 'toy-train'
              ? [587.33, 739.99]
              : [392.0, 493.88, 587.33];
          chord.forEach((freq) => {
            this.scheduleTone(voice, {
              type: 'triangle',
              freqStart: freq,
              delay,
              duration: dur,
              peakGain: 0.14,
              filterFreq: 1600,
            });
          });
        });
        break;
      }
      case 'helicopter': {
        this.scheduleNoise(voice, {
          duration: 0.72,
          peakGain: 0.28,
          filterType: 'lowpass',
          freqStart: 600,
          lfoHz: 13,
        });
        break;
      }
      case 'fire-truck': {
        [523.25, 659.25, 523.25, 659.25].forEach((freq, idx) => {
          this.scheduleTone(voice, {
            type: 'triangle',
            freqStart: freq,
            freqEnd: idx % 2 === 0 ? 640 : 520,
            delay: idx * 0.18,
            duration: 0.17,
            peakGain: 0.2,
            filterFreq: 1400,
          });
        });
        break;
      }
      case 'ship': {
        [130.81, 196.0, 261.63].forEach((freq, i) => {
          this.scheduleTone(voice, {
            type: i === 0 ? 'sawtooth' : 'triangle',
            freqStart: freq,
            duration: 0.68,
            peakGain: i === 0 ? 0.22 : 0.14,
            attack: 0.07,
            filterFreq: 720,
          });
        });
        break;
      }
      case 'motorcycle': {
        [0.02, 0.34].forEach((delay, idx) => {
          this.scheduleTone(voice, {
            type: 'sawtooth',
            delay,
            freqStart: idx === 0 ? 78 : 92,
            freqEnd: idx === 0 ? 158 : 185,
            duration: idx === 0 ? 0.28 : 0.38,
            peakGain: 0.26,
            filterFreq: 480,
          });
        });
        break;
      }
      case 'piano': {
        const root = PENTATONIC_SCALE[noteIndex % 6];
        [0, 0.12, 0.24].forEach((d, idx) => {
          this.playInstrumentNote(
            voice,
            'piano',
            root * (idx === 0 ? 1 : idx === 1 ? 1.25 : 1.5),
            d
          );
        });
        break;
      }
      case 'xylophone': {
        const idx = noteIndex % (PENTATONIC_SCALE.length - 2);
        [0, 0.11, 0.22].forEach((d, i) => {
          this.playInstrumentNote(voice, 'xylophone', PENTATONIC_SCALE[idx + i], d);
        });
        break;
      }
      case 'drum': {
        this.scheduleTone(voice, {
          type: 'sine',
          freqStart: 175,
          freqEnd: 72,
          duration: 0.22,
          peakGain: 0.45,
          attack: 0.004,
        });
        this.scheduleTone(voice, {
          type: 'sine',
          freqStart: 270,
          freqEnd: 170,
          delay: 0.15,
          duration: 0.16,
          peakGain: 0.36,
          attack: 0.004,
        });
        break;
      }
      case 'bell':
      case 'hand-bell': {
        this.playInstrumentNote(voice, 'bell', scaleFreq * 1.5, 0);
        this.playInstrumentNote(voice, 'bell', scaleFreq * 2.0, 0.16);
        break;
      }
      case 'guitar': {
        const root = PENTATONIC_SCALE[noteIndex % 5];
        [1, 1.25, 1.5, 2].forEach((m, i) => {
          this.playInstrumentNote(voice, 'guitar', root * m, i * 0.06);
        });
        break;
      }
      case 'trumpet': {
        [523.25, 659.25, 783.99].forEach((freq, idx) => {
          this.scheduleTone(voice, {
            type: 'sawtooth',
            freqStart: freq,
            delay: idx * 0.14,
            duration: idx === 2 ? 0.38 : 0.12,
            peakGain: 0.22,
            filterFreq: 2100,
          });
        });
        break;
      }
      case 'flute': {
        [523.25, 659.25, 783.99].forEach((freq, idx) => {
          this.scheduleTone(voice, {
            type: 'sine',
            freqStart: freq,
            delay: idx * 0.16,
            duration: idx === 2 ? 0.38 : 0.15,
            peakGain: 0.26,
            attack: 0.03,
            vibratoHz: 5.5,
            vibratoDepth: 4,
          });
        });
        break;
      }
      case 'tambourine': {
        [0, 0.12, 0.24, 0.36].forEach((delay) => {
          this.scheduleNoise(voice, {
            delay,
            duration: 0.1,
            peakGain: 0.24,
            filterType: 'highpass',
            freqStart: 2800,
            attack: 0.004,
          });
        });
        break;
      }
      case 'rainbow': {
        RAINBOW_SCALE.forEach((f, i) => {
          this.playInstrumentNote(voice, 'xylophone', f, i * 0.065);
        });
        break;
      }
      case 'rain':
      case 'ocean-waves': {
        this.scheduleNoise(voice, {
          duration: 0.78,
          peakGain: 0.22,
          filterType: 'lowpass',
          freqStart: soundId === 'ocean-waves' ? 920 : 1400,
          attack: 0.1,
        });
        break;
      }
      case 'lightning': {
        this.scheduleTone(voice, {
          type: 'triangle',
          freqStart: 980,
          freqEnd: 380,
          duration: 0.16,
          peakGain: 0.24,
        });
        this.scheduleNoise(voice, {
          delay: 0.14,
          duration: 0.62,
          peakGain: 0.26,
          filterType: 'lowpass',
          freqStart: 240,
          freqEnd: 95,
          attack: 0.08,
        });
        break;
      }
      case 'clock': {
        [0, 0.22, 0.44, 0.66].forEach((delay, idx) => {
          this.scheduleTone(voice, {
            type: 'triangle',
            delay,
            freqStart: idx % 2 === 0 ? 1150 : 860,
            freqEnd: idx % 2 === 0 ? 800 : 600,
            duration: 0.06,
            peakGain: 0.3,
            attack: 0.002,
          });
        });
        break;
      }
      case 'banana': {
        this.scheduleTone(voice, {
          type: 'sine',
          freqStart: 340,
          freqEnd: 880,
          duration: 0.24,
          peakGain: 0.28,
        });
        this.scheduleTone(voice, {
          type: 'sine',
          delay: 0.26,
          freqStart: 880,
          freqEnd: 523.25,
          duration: 0.22,
          peakGain: 0.28,
        });
        break;
      }
      case 'milk-bottle':
      case 'cup':
      case 'submarine':
      case 'bubble-wand': {
        [0.04, 0.2, 0.36, 0.52].forEach((delay, idx) => {
          const f = 320 + idx * 140;
          this.scheduleTone(voice, {
            type: 'sine',
            delay,
            freqStart: f,
            freqEnd: f * 1.9,
            duration: 0.11,
            peakGain: 0.28,
            attack: 0.005,
          });
        });
        break;
      }
      case 'bear': {
        this.scheduleTone(voice, {
          type: 'sawtooth',
          freqStart: 100,
          freqEnd: 68,
          duration: 0.68,
          peakGain: 0.24,
          attack: 0.07,
          filterFreq: 340,
        });
        break;
      }
      case 'bee': {
        [0.02, 0.34].forEach((delay) => {
          this.scheduleTone(voice, {
            type: 'sawtooth',
            delay,
            freqStart: 200,
            freqEnd: 220,
            duration: 0.28,
            peakGain: 0.2,
            filterFreq: 680,
            vibratoHz: 24,
            vibratoDepth: 12,
          });
        });
        break;
      }
      case 'penguin':
      case 'rubber-duck': {
        [0.02, 0.28].forEach((delay) => {
          this.scheduleTone(voice, {
            type: 'triangle',
            delay,
            freqStart: 920,
            freqEnd: 1380,
            duration: 0.16,
            peakGain: 0.28,
          });
        });
        break;
      }
      case 'goat': {
        this.scheduleFormantCall(voice, {
          pitchPoints: [
            [0, 285],
            [0.35, 315],
            [1, 240],
          ],
          f1Points: [
            [0, 880],
            [1, 740],
          ],
          f2Points: [
            [0, 1850],
            [1, 1550],
          ],
          duration: 0.62,
          peakGain: 0.42,
          vibratoHz: 25,
          vibratoDepth: 22,
        });
        break;
      }
      case 'tractor': {
        this.scheduleNoise(voice, {
          duration: 0.72,
          peakGain: 0.24,
          filterType: 'lowpass',
          freqStart: 360,
          lfoHz: 9,
        });
        break;
      }
      case 'rocket': {
        this.scheduleNoise(voice, {
          duration: 0.78,
          peakGain: 0.26,
          filterType: 'bandpass',
          freqStart: 320,
          freqEnd: 920,
        });
        this.scheduleTone(voice, {
          type: 'sine',
          freqStart: 200,
          freqEnd: 720,
          duration: 0.68,
          peakGain: 0.22,
        });
        break;
      }
      case 'bicycle':
      case 'spoon': {
        [0.02, 0.24].forEach((delay) => {
          this.playInstrumentNote(voice, 'bell', 1318.5, delay);
        });
        break;
      }
      case 'saxophone':
      case 'violin': {
        const root = PENTATONIC_SCALE[noteIndex % 5];
        [0.02, 0.24, 0.46].forEach((delay, idx) => {
          this.scheduleTone(voice, {
            type: soundId === 'saxophone' ? 'sawtooth' : 'triangle',
            delay,
            freqStart: root * (idx === 0 ? 1 : idx === 1 ? 1.25 : 1.5),
            duration: 0.24,
            peakGain: 0.24,
            filterFreq: 1800,
            vibratoHz: 5.5,
            vibratoDepth: 6,
          });
        });
        break;
      }
      case 'harp': {
        [261.63, 329.63, 392.0, 523.25, 659.25].forEach((f, i) => {
          this.playInstrumentNote(voice, 'guitar', f, i * 0.075);
        });
        break;
      }
      case 'maracas':
      case 'toothbrush':
      case 'book': {
        [0.02, 0.18, 0.34].forEach((delay) => {
          this.scheduleNoise(voice, {
            delay,
            duration: 0.12,
            peakGain: 0.24,
            filterType: 'bandpass',
            freqStart: 2600,
          });
        });
        break;
      }
      default: {
        // Pleasant melodic bell/xylophone chime fallback for Colors, Shapes, Sun, Moon, Stars, Toys, etc.
        this.playInstrumentNote(voice, 'xylophone', scaleFreq, 0);
        this.playInstrumentNote(voice, 'bell', scaleFreq * 1.5, 0.09);
        break;
      }
    }
  }
}

export const audioEngine = new ToddlerAudioEngine();
