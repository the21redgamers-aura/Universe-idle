/** Decides which notes to play when. No sound in here, so the rules can be tested. */
import { BAND, type Song } from '../data/music.ts';
import { rngFor } from '../engine/rng.ts';

export type Voice = keyof typeof BAND.joins;
export interface Note {
  voice: Voice;
  /** A MIDI number, 0 for drums. */
  pitch: number;
  /** In quarters of a beat. */
  length: number;
  loud: number;
}

export const STEPS = 16;
const BARS = BAND.barsPerPart * BAND.parts.length;

const degree = (song: Song, step: number): number => {
  const { scale } = song;
  return scale[((step % scale.length) + scale.length) % scale.length] + 12 * Math.floor(step / scale.length);
};

/** Four bars of a tune: a note or nothing for each step. Strong beats like notes of the chord. */
export function tuneOf(song: Song, seed: number): (number | null)[] {
  const rng = rngFor({ seed });
  // Two bars of rhythm that come back, so there is something to hum.
  const rhythm = Array.from({ length: STEPS * 2 }, (_, step) => (step % 2 === 1 ? false : rng.next() < (step % 4 === 0 ? BAND.chance.strong : BAND.chance.weak)));
  rhythm[0] = true;
  let at = Math.floor(rng.next() * song.tune.length);
  const ladder = [...song.tune, ...song.tune.map((step) => step + song.scale.length)];
  return Array.from({ length: STEPS * BAND.barsPerPart }, (_, step) => {
    if (!rhythm[step % rhythm.length]) return null;
    const bar = Math.floor(step / STEPS);
    // Mostly small steps, sometimes a hop, and it always finds the way back.
    at += Math.round((rng.next() - 0.5) * (rng.next() < 0.2 ? 6 : 3));
    if (at < 0) at = 1;
    if (at >= ladder.length) at = ladder.length - 2;
    if (step % STEPS === 0) {
      const chord = [0, 2, 4].map((third) => (song.chords[bar % song.chords.length] + third) % song.scale.length);
      const near = ladder.map((note, i) => ({ i, far: Math.abs(i - at), fits: chord.includes(note % song.scale.length) })).filter(({ fits }) => fits).sort((a, b) => a.far - b.far);
      if (near.length > 0) at = near[0].i;
    }
    return ladder[at];
  });
}

/** Everything that starts on one step. Steps count up for as long as the music plays. */
export function notesAt(song: Song, step: number, energy: number, siege = false): Note[] {
  const inBar = step % STEPS;
  const bar = Math.floor(step / STEPS);
  const round = Math.floor(bar / BARS);
  const chord = song.chords[bar % song.chords.length];
  const key = song.root + ((round * song.climb) % 12);
  const hit = (pattern: string): boolean => pattern[inBar] === 'x';
  const plays = (voice: Voice): boolean => energy >= BAND.joins[voice] || (siege && voice !== 'lead');
  const notes: Note[] = [];
  const add = (voice: Voice, pitch: number, length: number, share = 1): void => {
    if (plays(voice)) notes.push({ voice, pitch, length, loud: BAND.loud[voice] * share });
  };
  if (inBar === 0) for (const third of [0, 2, 4]) add('pad', key - 12 + degree(song, chord + third), STEPS);
  if (hit(song.plucks)) {
    const count = [...song.plucks.slice(0, inBar)].filter((mark) => mark === 'x').length;
    add('pluck', key + degree(song, chord + [0, 2, 4, 7, 4, 2][count % 6]), 3, inBar % 4 === 0 ? 1 : 0.7);
  }
  if (hit(song.bass)) add('bass', key - 24 + degree(song, chord + (inBar > 11 ? 4 : 0)), 3);
  if (hit(song.shaker)) add('shaker', 0, 1, inBar % 4 === 0 ? 1 : 0.6);
  if (hit(song.snap)) add('snap', 0, 1);
  if (hit(song.kick) || (siege && inBar % 4 === 0)) add('kick', 0, 1);
  if (siege || round % BAND.restEvery !== BAND.restEvery - 1) {
    const part = BAND.parts[Math.floor((bar % BARS) / BAND.barsPerPart)];
    const tune = tuneOf(song, round * 31 + part.charCodeAt(0) + song.bpm);
    const here = step % tune.length;
    const note = tune[here];
    if (note !== null) {
      let length = 1;
      while (length < 6 && here + length < tune.length && tune[here + length] === null) length += 1;
      add('lead', key + degree(song, note), length, inBar % 4 === 0 ? 1 : 0.8);
    }
  }
  return notes;
}
