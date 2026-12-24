/** Raids: while a place takes long, Guy kicks its pantry open and you catch what flies out. */
export const RAID = {
  /** From this many places in a run on, so the first minutes stay simple. */
  fromTaken: 2,
  /** Not worth it when the place falls sooner than this anyway. */
  minSecondsLeft: 20,
  seconds: 15,
  restSeconds: 90,
  /** Every point is worth this many seconds of the whole army: as loot, and as a hit on the place. */
  pointSeconds: 1,
  /** At a wall there is nothing to hit without a siege, so every point wears it down by this share. */
  wallShare: 0.001,
  goldPoints: 4,
  /** Catches in a row without a mistake for 2x and for 3x. */
  streaks: [6, 14],
  /** Seconds between two snacks, at the start and at the end. */
  every: [0.62, 0.34],
  /** Seconds one stays in the air, and how high it goes as a part of the room above the ground. */
  flight: [1.7, 2.3],
  peak: [0.5, 0.82],
  /** How far from its middle a click still counts, as a part of the height of the fight. */
  reach: 0.12,
  size: 0.15,
  bad: 0.16,
  gold: 0.09,
  /** Every third raid they run off with their snacks, and a big rock follows your mouse and lands by itself. */
  rock: {
    /** Seconds between two groups, at the start and at the end, and how many run in one. */
    every: [1.1, 0.66],
    group: [2, 4],
    gap: 0.05,
    /** Seconds one needs to get across, and nobody starts when less than this is left. */
    run: [3.7, 2.7],
    last: 1.8,
    /** Seconds from one landing to the next. The last part of it is the fall. */
    slam: 0.62,
    fall: 0.17,
    /** How much ground it covers to each side, as a part of the width. Everybody it lands on makes it bigger, the goose makes it small again. */
    reach: 0.055,
    grows: 0.0016,
    most: 0.115,
    /** How fast it catches up with the mouse, per second. */
    follow: 11,
  },
  /** Every third raid the pantry is locked, and they hide behind boxes with their snacks instead. */
  hide: {
    boxes: [0.1, 0.29, 0.48, 0.67, 0.86],
    /** Seconds one stays up, at the start and at the end, and the part of it that goes into getting up or down. */
    up: [1.5, 0.95],
    rise: 0.16,
    /** Seconds between two of them. */
    every: [0.66, 0.36],
    /** For the keyboard: too early is a miss. */
    seen: 0.12,
  },
} as const;

/** What a pantry holds, by picture name from ui/art/bits.ts. A place with its own food in the Scrapbook throws that too. */
export const SNACKS: Record<string, string[]> = {
  earth: ['waffle', 'pie', 'mango', 'melon', 'corn'],
  solar: ['iceCream', 'melon', 'cheeseSlice', 'pie', 'potato'],
  galaxy: ['donut', 'meatball', 'iceCream', 'waffle', 'shrimp'],
  universe: ['cakeSlice', 'donut', 'meatball', 'pie', 'iceCream'],
  multiverse: ['cakeSlice', 'pie', 'corn', 'donut', 'tomato'],
};
export const NOT_SNACKS = ['boot', 'alarmClock'];
export const GOLD_SNACK = 'coin';
