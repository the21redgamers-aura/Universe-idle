/** One song for every level. The band in ui/music.ts makes up the tunes, these are the rules it plays by. */
export interface Song {
  /** Beats per minute. A siege plays faster. */
  bpm: number;
  /** The lowest note of the scale, as a MIDI number: 60 is the C in the middle of a piano. */
  root: number;
  /** Steps of the scale in half tones, and the five of them that a tune may use. */
  scale: number[];
  tune: number[];
  /** Which step of the scale each bar is built on. */
  chords: number[];
  /** How late every second quarter of a beat comes, as a part of it. 0 is straight. */
  swing: number;
  lead: 'kazoo' | 'whistle' | 'chip' | 'glass';
  pluck: 'ukulele' | 'chip' | 'glass';
  /** Who plays on which of the 16 quarters of a beat in a bar. */
  plucks: string;
  bass: string;
  kick: string;
  snap: string;
  shaker: string;
  /** How much echo, from 0 to 1. */
  echo: number;
  /** Half tones up after every whole round. 0 stays in one key. */
  climb: number;
}

export const SONGS: Record<string, Song> = {
  // A ukulele on a camping trip.
  earth: {
    bpm: 100, root: 60, scale: [0, 2, 4, 5, 7, 9, 11], tune: [0, 1, 2, 4, 5], chords: [0, 4, 5, 3], swing: 0.18, lead: 'kazoo', pluck: 'ukulele',
    plucks: 'x...x.x...x.x.x.', bass: 'x.......x.....x.', kick: 'x.......x.......', snap: '....x.......x...', shaker: 'x.x.x.x.x.x.x.x.', echo: 0.08, climb: 0,
  },
  // Floating, with a whistle.
  solar: {
    bpm: 86, root: 62, scale: [0, 2, 4, 6, 7, 9, 11], tune: [0, 1, 2, 4, 5], chords: [0, 1, 5, 4], swing: 0, lead: 'whistle', pluck: 'glass',
    plucks: 'x..x..x...x..x..', bass: 'x.........x.....', kick: 'x.........x.....', snap: '........x.......', shaker: '..x...x...x...x.', echo: 0.42, climb: 0,
  },
  // An arcade that serves milkshakes.
  galaxy: {
    bpm: 112, root: 57, scale: [0, 2, 3, 5, 7, 8, 10], tune: [0, 2, 3, 4, 6], chords: [0, 5, 2, 6], swing: 0, lead: 'chip', pluck: 'chip',
    plucks: 'x.xx.xx.x.xx.xx.', bass: 'x..x..x.x..x..x.', kick: 'x...x...x...x...', snap: '....x.......x...', shaker: '..x...x...x...x.', echo: 0.2, climb: 0,
  },
  // Very big and very slow.
  universe: {
    bpm: 74, root: 65, scale: [0, 2, 4, 5, 7, 9, 11], tune: [0, 1, 2, 4, 5], chords: [0, 2, 3, 4], swing: 0, lead: 'glass', pluck: 'glass',
    plucks: 'x...x...x.x...x.', bass: 'x...............', kick: 'x...............', snap: '........x.......', shaker: '....x.......x...', echo: 0.5, climb: 0,
  },
  // The same party in every world, one key higher each time.
  multiverse: {
    bpm: 106, root: 57, scale: [0, 2, 3, 5, 7, 9, 10], tune: [0, 2, 3, 4, 6], chords: [0, 3, 0, 6], swing: 0.12, lead: 'kazoo', pluck: 'ukulele',
    plucks: 'x..x.x..x..x.x.x', bass: 'x..x..x...x.x...', kick: 'x.....x.x.......', snap: '....x.......x..x', shaker: 'x.xxx.xxx.xxx.xx', echo: 0.24, climb: 2,
  },
};

export const BAND = {
  /** A round is this many bars: a tune, the same tune, another one, the first again. Then something new. */
  barsPerPart: 4,
  parts: 'AABA',
  /** Every third round has no lead, so the tune does not nag. */
  restEvery: 3,
  siegeSpeed: 1.22,
  /** From how much energy, 0 to 1, each instrument plays along. */
  joins: { pad: 0, pluck: 0, bass: 0.08, shaker: 0.2, lead: 0.3, snap: 0.45, kick: 0.6 },
  /** How loud each one is. */
  loud: { pad: 0.05, pluck: 0.13, bass: 0.26, shaker: 0.035, lead: 0.085, snap: 0.09, kick: 0.34 },
  /** Chance of a note on a strong beat and on a weak one, for the tune. */
  chance: { strong: 0.8, weak: 0.32 },
} as const;
