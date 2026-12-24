import { KEEN } from '../sim/players.ts';
import { checkPacing } from './pacing.ts';

/** Raids and souvenirs should be worth it, but nobody should run out of game because of them. */
checkPacing(KEEN, {
  runs: [7, 12], hours: [0.8, 1.6], firstPrestigeMinutes: [10, 20], longestCapitalMinutes: 10, longestGapMinutes: 2.5,
});
