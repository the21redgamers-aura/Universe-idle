/** The band. It plays the song of the level, with more instruments the more of it is yours. All made in code. */
import { BAND, SONGS, type Song } from '../data/music.ts';
import { notesAt, STEPS, type Note } from './composer.ts';

/** How far ahead notes are handed to the browser, and how often. Enough for a slow frame, short enough for a new song. */
const AHEAD = 0.35;
const LOOK_MS = 90;
const hertz = (pitch: number): number => 440 * 2 ** ((pitch - 69) / 12);

export class Band {
  private readonly context: BaseAudioContext;
  private readonly out: GainNode;
  private readonly echo: GainNode;
  private readonly noise: AudioBuffer;
  private readonly waves = new Map<string, PeriodicWave>();
  private song: Song = SONGS.earth;
  private levelId = 'earth';
  private energy = 0;
  private siege = false;
  private step = 0;
  private next = 0;
  private timer = 0;

  constructor(context: BaseAudioContext, noise: AudioBuffer, into: AudioNode) {
    this.context = context;
    this.noise = noise;
    this.out = context.createGain();
    this.out.gain.value = 0;
    // Everything a bit softer on top, so the tune stays behind the bonks.
    const soft = context.createBiquadFilter();
    soft.type = 'lowpass';
    soft.frequency.value = 5200;
    this.out.connect(soft).connect(into);
    this.echo = context.createGain();
    const delay = context.createDelay(1);
    delay.delayTime.value = 0.36;
    const again = context.createGain();
    again.gain.value = 0.38;
    this.echo.connect(delay).connect(this.out);
    delay.connect(again).connect(delay);
  }

  /** Slowly, so nothing starts or stops with a bang. */
  setVolume(volume: number): void {
    const { gain } = this.out;
    gain.cancelScheduledValues(this.context.currentTime);
    gain.setTargetAtTime(volume, this.context.currentTime, 0.25);
    if (volume > 0) this.start();
    else this.stop();
  }

  /** What is going on in the game: which level, how much of it is yours (0 to 1), and whether a wall is being fought. */
  follow(levelId: string, energy: number, siege: boolean): void {
    this.energy = energy;
    this.siege = siege;
    if (levelId === this.levelId) return;
    this.levelId = levelId;
    this.song = SONGS[levelId] ?? SONGS.earth;
    this.step = 0;
  }

  private start(): void {
    if (this.timer) return;
    this.next = this.context.currentTime + 0.15;
    this.timer = window.setInterval(() => this.playAhead(), LOOK_MS);
  }
  private stop(): void {
    window.clearInterval(this.timer);
    this.timer = 0;
  }

  /** Also used to write a stretch of music into a file for the checks. */
  playAhead(until = this.context.currentTime + AHEAD): void {
    // After a sleep there is no point in catching up.
    if (this.next < this.context.currentTime) this.next = this.context.currentTime + 0.05;
    while (this.next < until) {
      const quarter = 60 / this.song.bpm / 4 / (this.siege ? BAND.siegeSpeed : 1);
      const late = this.step % 2 === 1 ? this.song.swing * quarter : 0;
      for (const note of notesAt(this.song, this.step, this.energy, this.siege)) this.play(note, this.next + late, note.length * quarter);
      this.step += 1;
      this.next += quarter;
    }
    // Keep the number small after a night of music.
    if (this.step > STEPS * 100000) this.step = 0;
  }

  /** A sound with its own mix of overtones. */
  private wave(name: string, parts: number[]): PeriodicWave {
    const known = this.waves.get(name);
    if (known) return known;
    const made = this.context.createPeriodicWave(new Float32Array(parts.length + 1), Float32Array.from([0, ...parts]));
    this.waves.set(name, made);
    return made;
  }

  private tone(shape: OscillatorType | PeriodicWave, pitch: number, at: number, length: number, loud: number, rise: number, how: { wobble?: number; hold?: boolean; echo?: number } = {}): void {
    const { context } = this;
    const wave = context.createOscillator();
    const level = context.createGain();
    if (shape instanceof PeriodicWave) wave.setPeriodicWave(shape);
    else wave.type = shape;
    wave.frequency.value = hertz(pitch);
    if (how.wobble) {
      const wobble = context.createOscillator();
      const amount = context.createGain();
      wobble.frequency.value = 5.4;
      amount.gain.setValueAtTime(0, at);
      amount.gain.linearRampToValueAtTime(hertz(pitch) * how.wobble, at + 0.3);
      wobble.connect(amount).connect(wave.frequency);
      wobble.start(at);
      wobble.stop(at + length + 0.1);
    }
    const { gain } = level;
    gain.setValueAtTime(0.0001, at);
    gain.exponentialRampToValueAtTime(loud, at + rise);
    if (how.hold) gain.setValueAtTime(loud, at + Math.max(rise, length * 0.7));
    gain.exponentialRampToValueAtTime(0.0001, at + Math.max(length, rise + 0.02));
    wave.connect(level).connect(this.out);
    if (how.echo) {
      const send = context.createGain();
      send.gain.value = how.echo;
      level.connect(send).connect(this.echo);
    }
    wave.start(at);
    wave.stop(at + Math.max(length, rise + 0.02) + 0.05);
  }

  private hiss(pitch: number, at: number, length: number, loud: number): void {
    const { context } = this;
    const source = context.createBufferSource();
    const filter = context.createBiquadFilter();
    const level = context.createGain();
    source.buffer = this.noise;
    filter.type = 'bandpass';
    filter.frequency.value = pitch;
    filter.Q.value = 0.9;
    level.gain.setValueAtTime(loud, at);
    level.gain.exponentialRampToValueAtTime(0.0001, at + length);
    source.connect(filter).connect(level).connect(this.out);
    source.start(at, (this.step * 0.137) % 0.7, length + 0.02);
  }

  private play({ voice, pitch, loud }: Note, at: number, length: number): void {
    const { echo, lead, pluck } = this.song;
    switch (voice) {
      case 'pad':
        this.tone('triangle', pitch, at, length * 1.08, loud, length * 0.3, { hold: true });
        this.tone('sine', pitch + 0.06, at, length * 1.08, loud, length * 0.35, { hold: true });
        break;
      case 'pluck':
        if (pluck === 'ukulele') this.tone(this.wave('ukulele', [1, 0.55, 0.32, 0.12, 0.06]), pitch, at, 0.42, loud, 0.006, { echo });
        else if (pluck === 'chip') this.tone('square', pitch, at, 0.13, loud * 0.34, 0.004, { echo });
        else this.tone(this.wave('glass', [1, 0, 0.3, 0, 0, 0.1]), pitch + 12, at, 0.9, loud * 0.6, 0.004, { echo });
        break;
      case 'bass':
        this.tone(this.wave('bass', [1, 0.35, 0.1]), pitch, at, Math.max(0.28, length), loud, 0.012);
        break;
      case 'lead':
        if (lead === 'kazoo') this.tone(this.wave('kazoo', [0.7, 0.5, 0.45, 0.3, 0.2, 0.12]), pitch, at, length * 0.95, loud, 0.03, { hold: true, wobble: 0.007, echo });
        else if (lead === 'whistle') this.tone('sine', pitch + 12, at, length * 1.02, loud * 0.9, 0.06, { hold: true, wobble: 0.009, echo });
        else if (lead === 'chip') this.tone('square', pitch + 12, at, length * 0.8, loud * 0.4, 0.008, { hold: true, wobble: 0.004, echo });
        else this.tone(this.wave('bell', [1, 0.2, 0, 0.25, 0, 0, 0.08]), pitch + 12, at, 1.5, loud, 0.008, { echo });
        break;
      case 'kick': {
        const wave = this.context.createOscillator();
        const level = this.context.createGain();
        wave.frequency.setValueAtTime(130, at);
        wave.frequency.exponentialRampToValueAtTime(44, at + 0.1);
        level.gain.setValueAtTime(loud, at);
        level.gain.exponentialRampToValueAtTime(0.0001, at + 0.17);
        wave.connect(level).connect(this.out);
        wave.start(at);
        wave.stop(at + 0.2);
        break;
      }
      case 'snap':
        this.hiss(1700, at, 0.11, loud);
        break;
      case 'shaker':
        this.hiss(4600, at, 0.05, loud);
        break;
    }
  }
}
