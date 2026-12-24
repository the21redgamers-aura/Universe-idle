/** The showdown: once a level is yours, whoever ran it wants one last round. Every number and every word of it is here. */
export type ThrowKind = 'low' | 'high' | 'gold';

export interface ShowdownDef {
  /** The level it belongs to. */
  level: string;
  boss: string;
  title: string;
  /** Why there is a fight at all. */
  how: string;
  /** Things to jump over, to duck under, and to bonk back. Names from art/bits.ts. */
  low: string[];
  high: string[];
  gold: string;
  won: string;
  lost: string;
}

export const SHOWDOWNS: ShowdownDef[] = [
  { level: 'earth', boss: 'Emperor Gregory', title: 'Showdown on the ice', how: 'Emperor Gregory signed the papers. Now he wants one last round, for the fish.',
    low: ['slidingPenguin', 'snowball'], high: ['fish', 'hat'], gold: 'iceCream',
    won: 'Gregory bows. The crown falls off. He says it does that.', lost: 'Gregory does a little victory slide.' },
  { level: 'solar', boss: 'Pluto', title: 'Showdown at the edge', how: 'Pluto is small, cold, and not finished with this conversation.',
    low: ['spaceRock', 'boulder'], high: ['form', 'bill'], gold: 'moonBall',
    won: 'Pluto is a planet again until Friday.', lost: 'Pluto writes this down as evidence.' },
  { level: 'galaxy', boss: 'Maurice', title: 'Showdown before breakfast', how: 'You woke the whale. Everybody told you not to wake the whale.',
    low: ['bowlingBall', 'boulder'], high: ['pillow', 'sock'], gold: 'alarmClock',
    won: 'Maurice rolls over. That means yes.', lost: 'Maurice won it with one eye open.' },
  { level: 'universe', boss: 'The Landlord', title: 'Showdown over the deposit', how: 'The Landlord found a scratch on the universe. It was there before you moved in.',
    low: ['bin', 'bowlingBall'], high: ['bill', 'ticket'], gold: 'coin',
    won: 'You get the deposit back. Most of it.', lost: 'The Landlord adds a fee for losing.' },
  { level: 'multiverse', boss: 'The other Guy', title: 'Showdown with yourself', how: 'He knows all your tricks. You know all of his. It is one trick.',
    low: ['boulder', 'bin'], high: ['pebble', 'shortPencil'], gold: 'bigStar',
    won: 'You won. Somebody else also lost, but it was you.', lost: 'You lost to the best. It was you.' },
];

/** On a sheet of 640 by 360, like the postcard games. Times are in seconds. */
export const SHOWDOWN = {
  /** Every star makes loot and might this much bigger, on every level, for good. */
  starBonus: 0.03,
  /** Hits you can take and still get 3, 2 and 1 star. One more and the boss wins. */
  hits: [0, 2, 5],
  rounds: [
    { throws: 4, gap: 1.25, flight: 1.3, dizzy: 3.6, bonks: 7 },
    { throws: 6, gap: 1, flight: 1.1, dizzy: 3.4, bonks: 9 },
    { throws: 8, gap: 0.8, flight: 0.92, dizzy: 3.2, bonks: 11 },
  ],
  /** Before the first throw of a round, and how long the boss swings before letting go. */
  calm: 0.9,
  swing: 0.4,
  /** How often a throw is a gold one, after the first of each kind. */
  gold: 0.25,
  jump: { seconds: 0.72, height: 105, clears: 34 },
  /** A tap ducks this long. Holding the key ducks longer. */
  duck: 0.55,
  /** A gold one can be bonked this long before it lands, and does as much as this many bonks. */
  reach: 0.34,
  goldBonks: 3,
  /** Guy blinks this long after a hit, and nothing can hit him. */
  blink: 0.9,
  guyX: 130,
  bossX: 520,
  /** Where Guy stands while the boss is dizzy, and how fast he runs there and back. */
  closeX: 420,
  run: 1100,
};
