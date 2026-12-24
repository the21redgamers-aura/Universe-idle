import { describe, expect, it } from 'vitest';
import { BAND, SONGS } from '../src/data/music.ts';
import { LEVELS } from '../src/data/levels/index.ts';
import { notesAt, STEPS, tuneOf } from '../src/ui/composer.ts';
import { fromCode, toCode } from '../src/engine/save.ts';
import { game } from './helpers.ts';

const songs = Object.entries(SONGS);
const bars = (id: string, count: number, energy = 1, siege = false) => Array.from({ length: STEPS * count }, (_, step) => notesAt(SONGS[id], step, energy, siege));

describe('the band', () => {
  it('has a song for every level, and patterns of one bar', () => {
    expect(Object.keys(SONGS).sort()).toEqual(Object.keys(LEVELS).sort());
    for (const [id, song] of songs) for (const pattern of [song.plucks, song.bass, song.kick, song.snap, song.shaker]) expect(pattern, id).toMatch(/^[x.]{16}$/);
  });

  it.each(songs)('stays in key and in a comfortable range on %s', (id, song) => {
    bars(id, 48).forEach((notes, step) => {
      const key = song.root + ((Math.floor(step / STEPS / 16) * song.climb) % 12);
      for (const { voice, pitch } of notes) {
        if (['kick', 'snap', 'shaker'].includes(voice)) continue;
        expect(song.scale).toContain((((pitch - key) % 12) + 12) % 12);
        expect(pitch).toBeGreaterThanOrEqual(30);
        expect(pitch).toBeLessThanOrEqual(96);
      }
    });
  });

  it.each(songs)('plays a tune with air in it, and a note of the chord whenever a bar begins with one, on %s', (_, song) => {
    for (let seed = 1; seed < 40; seed++) {
      const tune = tuneOf(song, seed);
      const count = tune.filter((note) => note !== null).length;
      expect(count).toBeGreaterThan(8);
      expect(count).toBeLessThan(40);
      expect(tuneOf(song, seed)).toEqual(tune);
      for (let bar = 0; bar < 4; bar++) {
        const first = tune[bar * STEPS];
        if (first === null) continue;
        const third = (((first - song.chords[bar]) % 7) + 7) % 7;
        expect([0, 2, 4]).toContain(third);
      }
    }
  });

  it('grows with the empire, and everybody plays in a siege', () => {
    const voices = (energy: number, siege = false) => new Set(bars('earth', 4, energy, siege).flat().map(({ voice }) => voice));
    expect([...voices(0)].sort()).toEqual(['pad', 'pluck']);
    expect(voices(0.3).size).toBe(5);
    expect(voices(1).size).toBe(Object.keys(BAND.joins).length);
    expect(voices(0, true)).toContain('kick');
    // Every third round the lead takes a break.
    expect(bars('earth', 48).slice(32 * STEPS).flat().some(({ voice }) => voice === 'lead')).toBe(false);
  });

  it('is a setting of its own that old saves get too', () => {
    const s = game((one) => (one.settings.music = 0));
    expect(fromCode(toCode(s)).settings.music).toBe(0);
  });
});
