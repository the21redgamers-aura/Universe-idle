import { PLAYERS } from '../sim/players.ts';
import { checkPacing } from './pacing.ts';

/** The plan's model says 0.8, 0.9 and 2.0 hours, without relics, Moves and Morale. */
checkPacing(PLAYERS.active, {
  runs: [5, 12], hours: [0.5, 1.2], firstPrestigeMinutes: [8, 20], longestCapitalMinutes: 10, longestGapMinutes: 2.5,
}, 'universe');
checkPacing(PLAYERS.casual, {
  runs: [5, 12], hours: [0.6, 1.5], firstPrestigeMinutes: [8, 24], longestCapitalMinutes: 10, longestGapMinutes: 2.5,
}, 'universe');
checkPacing(PLAYERS.checkIn, {
  runs: [5, 12], hours: [1.2, 2.9], firstPrestigeMinutes: [0, 35], longestCapitalMinutes: 20, longestGapMinutes: 31,
}, 'universe');
