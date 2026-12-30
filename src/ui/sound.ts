/** Every sound is made in code with Web Audio. Nothing plays before the first click, because browsers forbid it. */

import { Band } from './music.ts';

export type SoundName =
  | 'bonk' | 'weak' | 'buy' | 'upgrade' | 'paper' | 'fanfare' | 'goose' | 'drop' | 'claim' | 'lose' | 'poof' | 'siege' | 'return' | 'unveil' | 'mega' | 'thud' | 'tap' | 'nudge' | 'crumble';

/** Shortest time between two of the same sound, so nothing turns into a buzz. */
const GAP_MS: Partial<Record<SoundName, number>> = { bonk: 45, weak: 45, buy: 60, paper: 200, fanfare: 600 };

const LOUDEST = 1.4;
/** Bonks without a break climb up these notes, one step every few bonks, until the big one lands. */
const CLIMB = [262, 294, 330, 392, 440, 523, 587, 659, 784, 880];

export class Sound {
  private context: AudioContext | null = null;
  private out: GainNode | null = null;
  private noise: AudioBuffer | null = null;
  private readonly lastPlayed = new Map<SoundName, number>();
  private on = true;
  private volume = 0.4;
  private music = 0;
  private band: Band | null = null;
  private hidden = false;

  constructor() {
    const wake = (): void => {
      if (!this.context) this.start();
      if (this.context?.state === 'suspended') void this.context.resume();
    };
    window.addEventListener('pointerdown', wake, { capture: true });
    window.addEventListener('keydown', wake, { capture: true });
    // Nobody wants to search all tabs for the one that plays a ukulele.
    document.addEventListener('visibilitychange', () => {
      this.hidden = document.hidden;
      this.setBand();
    });
  }

  set(on: boolean, volume: number, music = this.music): void {
    this.on = on;
    this.music = music;
    this.setBand();
    this.volume = volume;
    if (this.out) this.out.gain.value = on ? volume * LOUDEST : 0;
  }

  private setBand(): void {
    this.band?.setVolume(this.on && !this.hidden ? this.music * LOUDEST : 0);
  }

  /** What the band should play: see `Band.follow`. */
  follow(levelId: string, energy: number, siege: boolean): void {
    this.band?.follow(levelId, energy, siege);
  }

  private start(): void {
    if (typeof AudioContext === 'undefined') return;
    this.context = new AudioContext();
    this.out = this.context.createGain();
    const limiter = this.context.createDynamicsCompressor();
    this.out.connect(limiter).connect(this.context.destination);
    this.noise = this.context.createBuffer(1, this.context.sampleRate, this.context.sampleRate);
    const samples = this.noise.getChannelData(0);
    for (let i = 0; i < samples.length; i++) samples[i] = Math.random() * 2 - 1;
    this.band = new Band(this.context, this.noise, limiter);
    this.set(this.on, this.volume);
  }

  private tone(type: OscillatorType, from: number, to: number, at: number, length: number, loud: number): void {
    const context = this.context!;
    const start = context.currentTime + at;
    const wave = context.createOscillator();
    const level = context.createGain();
    wave.type = type;
    wave.frequency.setValueAtTime(from, start);
    wave.frequency.exponentialRampToValueAtTime(Math.max(20, to), start + length);
    level.gain.setValueAtTime(0.0001, start);
    level.gain.exponentialRampToValueAtTime(loud, start + 0.006);
    level.gain.exponentialRampToValueAtTime(0.0001, start + length);
    wave.connect(level).connect(this.out!);
    wave.start(start);
    wave.stop(start + length + 0.02);
  }

  private hiss(pitch: number, sharp: number, at: number, length: number, loud: number): void {
    const context = this.context!;
    const start = context.currentTime + at;
    const source = context.createBufferSource();
    const filter = context.createBiquadFilter();
    const level = context.createGain();
    source.buffer = this.noise;
    filter.type = 'bandpass';
    filter.frequency.value = pitch;
    filter.Q.value = sharp;
    level.gain.setValueAtTime(0.0001, start);
    level.gain.exponentialRampToValueAtTime(loud, start + 0.01);
    level.gain.exponentialRampToValueAtTime(0.0001, start + length);
    source.connect(filter).connect(level).connect(this.out!);
    source.start(start, Math.random() * 0.5, length + 0.05);
  }

  /** A kazoo: a buzzy wave with a bit of wobble. */
  private kazoo(pitch: number, at: number, length: number): void {
    this.tone('sawtooth', pitch, pitch * 1.01, at, length, 0.13);
    this.tone('square', pitch * 1.006, pitch * 0.995, at, length, 0.08);
  }

  /** `climb` is how far a combo or a stunt is, from 0 to 1. */
  play(name: SoundName, climb = 0): void {
    if (!this.on || this.volume === 0 || !this.context || this.context.state !== 'running') return;
    const now = performance.now();
    if (now - (this.lastPlayed.get(name) ?? -1e9) < (GAP_MS[name] ?? 90)) return;
    this.lastPlayed.set(name, now);
    const shift = 0.88 + Math.random() * 0.26;
    switch (name) {
      case 'bonk':
        // Hollow wood: two short tones that drop fast, plus a tiny knock.
        this.tone('sine', 430 * shift, 170 * shift, 0, 0.12, 0.5);
        this.tone('triangle', 820 * shift, 340 * shift, 0, 0.05, 0.22);
        this.hiss(1900 * shift, 1.2, 0, 0.03, 0.25);
        if (climb > 0) {
          const pitch = CLIMB[Math.min(CLIMB.length - 1, Math.floor(climb * CLIMB.length))];
          this.tone('triangle', pitch, pitch, 0.01, 0.16, 0.12 + climb * 0.1);
        }
        break;
      case 'weak':
        this.tone('sine', 640 * shift, 210 * shift, 0, 0.16, 0.5);
        this.tone('triangle', 1280 * shift, 520 * shift, 0, 0.09, 0.3);
        this.hiss(900, 0.8, 0, 0.1, 0.3);
        break;
      case 'buy':
        // Two quick pencil scratches.
        this.hiss(3300 * shift, 2.4, 0, 0.06, 0.95);
        this.hiss(4100 * shift, 2.4, 0.07, 0.05, 0.75);
        break;
      case 'upgrade':
        this.hiss(3600, 2.4, 0, 0.08, 0.25);
        [523, 659, 784].forEach((pitch, i) => this.tone('triangle', pitch, pitch, 0.05 + i * 0.07, 0.14, 0.2));
        break;
      case 'paper':
        for (let i = 0; i < 5; i++) this.hiss(1500 + Math.random() * 3200, 0.7, i * 0.045, 0.09, 0.32);
        break;
      case 'fanfare':
        [[392, 0, 0.13], [392, 0.15, 0.1], [523, 0.27, 0.16], [659, 0.45, 0.16], [784, 0.63, 0.42]]
          .forEach(([pitch, at, length]) => this.kazoo(pitch, at, length));
        break;
      case 'goose':
        this.tone('sawtooth', 330 * shift, 220 * shift, 0, 0.16, 0.45);
        this.tone('square', 350 * shift, 240 * shift, 0.02, 0.13, 0.25);
        break;
      case 'drop':
        this.tone('sine', 880, 440, 0, 0.5, 0.32);
        break;
      case 'claim':
        [659, 784, 988, 1319].forEach((pitch, i) => this.tone('triangle', pitch, pitch, i * 0.06, 0.16, 0.22));
        break;
      case 'mega':
        // It whistles on the way down, and then the ground says something.
        this.tone('sine', 1300, 300, 0, 0.32, 0.16);
        this.tone('sine', 130, 38, 0.32, 0.45, 0.4);
        this.tone('triangle', 360, 90, 0.32, 0.16, 0.4);
        this.hiss(420, 0.6, 0.32, 0.26, 0.45);
        break;
      case 'unveil':
        // It lands, and then everybody goes "ooh".
        this.tone('sine', 150, 48, 0, 0.3, 0.6);
        this.hiss(500, 0.7, 0, 0.12, 0.3);
        [523, 659, 784, 1047].forEach((pitch, i) => this.kazoo(pitch, 0.16 + i * 0.08, i === 3 ? 0.34 : 0.09));
        break;
      case 'thud':
        // A big rock that found somebody.
        this.tone('sine', 150 * shift, 46, 0, 0.26, 0.42);
        this.tone('triangle', 420 * shift, 120, 0, 0.08, 0.3);
        this.hiss(520, 0.7, 0, 0.12, 0.35);
        break;
      case 'nudge': {
        // Every one is a little higher: something is about to happen.
        const pitch = 240 + 420 * climb;
        this.tone('triangle', pitch, pitch * 1.25, 0, 0.13, 0.26);
        this.tone('square', pitch * 1.5, pitch * 1.9, 0.03, 0.07, 0.05);
        break;
      }
      case 'tap':
        // The same rock, and only grass.
        this.tone('sine', 110 * shift, 50, 0, 0.14, 0.2);
        this.hiss(380, 0.7, 0, 0.07, 0.14);
        break;
      case 'crumble':
        // A lot of wall, then the ground, then the last few stones. The trumpets wait for it.
        this.hiss(260, 0.5, 0.1, 0.9, 0.4);
        this.tone('sine', 95, 34, 0.6, 0.6, 0.5);
        [0.32, 0.48, 0.8, 1.02, 1.17].forEach((at, i) => this.tone('triangle', 300 - i * 28, 90, at, 0.09, 0.2));
        break;
      case 'siege':
        [196, 262, 330].forEach((pitch, i) => this.kazoo(pitch, i * 0.12, 0.14));
        break;
      case 'return':
        // A home run.
        this.tone('sine', 520, 180, 0, 0.14, 0.5);
        this.tone('triangle', 500, 1500, 0.04, 0.28, 0.16);
        this.hiss(700, 0.8, 0.3, 0.18, 0.4);
        break;
      case 'lose':
        [330, 311, 294, 247].forEach((pitch, i) => this.kazoo(pitch, i * 0.2, i === 3 ? 0.5 : 0.18));
        break;
      case 'poof':
        this.hiss(260, 0.6, 0, 0.6, 0.6);
        this.tone('sine', 130, 40, 0, 0.5, 0.45);
        break;
    }
  }
}
