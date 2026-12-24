import type { DareDef, DarePrizeDef } from './types.ts';

/** While a place takes long, somebody dares Guy to do something. Saying no and failing are both free. */
export const DARE_RULES = {
  /** Dares start once this many places of a run are taken, so the first minutes stay simple. */
  fromTaken: 5,
  /** Rest between two dares, and how long somebody waits for an answer. */
  everySeconds: 80,
  offerSeconds: 45,
  /** Not worth it when the place falls sooner than this anyway. */
  minSecondsLeft: 40,
} as const;

/** Taken in turn, skipping the ones that make no sense right now. */
export const DARES: DareDef[] = [
  { id: 'quick', kind: 'bonks', goal: 45, seconds: 8, text: 'Bonk 45 times in 8 seconds.', won: 'Your hand would like to lie down now.', lost: 'So close. Your hand forgives you.' },
  { id: 'needle', kind: 'perfect', goal: 1, seconds: 40, text: 'Stop a Move right in the green.', won: 'Right in the green. Somebody saw that!', lost: 'The needle says hello.' },
  { id: 'recruit', kind: 'recruits', goal: 30, seconds: 30, text: 'Get 30 new recruits. Captains may help.', won: 'Thirty new friends. Nobody learned their names.', lost: 'Not today. The uniforms stay in the box.' },
  { id: 'still', kind: 'still', goal: 0, seconds: 15, text: 'Do not bonk for 15 seconds. Not even once.', won: 'You did nothing, and you did it perfectly.', lost: 'You bonked. Everybody saw it.' },
  { id: 'game', kind: 'stars', goal: 1, seconds: 90, text: 'Win a star in any Scrapbook game.', won: 'A star! It is a small one, but it is yours.', lost: 'The postcards will wait for you.' },
  { id: 'spot', kind: 'spots', goal: 1, seconds: 45, text: 'Hit the next glowing spot.', won: 'Got it! It was glowing. That helped.', lost: 'It stopped glowing. It does that.' },
  { id: 'news', kind: 'news', goal: 6, seconds: 20, text: 'Skip through 6 headlines at the bottom.', won: 'You are now very well informed. Sort of.', lost: 'The news goes on without you.' },
  { id: 'buffet', kind: 'snacks', goal: 12, seconds: 45, text: 'Get 12 snacks in a raid.', won: 'Twelve snacks! The army calls it a light lunch.', lost: 'Some snacks got away. They have families.' },
  { id: 'marathon', kind: 'bonks', goal: 110, seconds: 25, text: 'Bonk 110 times in 25 seconds.', won: 'Guy asks for a glass of water and a new rock.', lost: 'So many bonks, and still not enough.' },
  { id: 'spree', kind: 'upgrades', goal: 3, seconds: 30, text: 'Buy 3 upgrades from the row.', won: 'Three bags in each hand. Good day at the shops.', lost: 'The shop is closed for lunch.' },
  { id: 'needles', kind: 'perfect', goal: 2, seconds: 60, text: 'Stop two Moves right in the green.', won: 'Twice! Once could have been luck. Twice is showing off.', lost: 'The needle is a bit smug about this.' },
];

/** The winner picks one of these. */
export const DARE_PRIZES: DarePrizeDef[] = [
  { id: 'loot', name: 'Bag of loot', lootSeconds: 45 },
  { id: 'hit', name: 'One big bonk', healthShare: 0.05 },
  { id: 'rest', name: 'Fresh Moves', moves: true },
];
