import { PLAYERS } from '../sim/players.ts';
import { checkPacing } from './pacing.ts';

/** The plan's model says 1.0, 1.2 and 2.1 hours, without friends, the Lab, Moves and Morale. */
checkPacing(PLAYERS.active, {
  runs: [5, 12], hours: [0.5, 1.2], firstPrestigeMinutes: [8, 20], longestCapitalMinutes: 10, longestGapMinutes: 2.5,
}, 'galaxy');
checkPacing(PLAYERS.casual, {
  runs: [5, 12], hours: [0.6, 1.5], firstPrestigeMinutes: [8, 24], longestCapitalMinutes: 10, longestGapMinutes: 2.5,
}, 'galaxy');
checkPacing(PLAYERS.checkIn, {
  runs: [5, 12], hours: [1.2, 2.9], firstPrestigeMinutes: [0, 35], longestCapitalMinutes: 20, longestGapMinutes: 31,
}, 'galaxy');
