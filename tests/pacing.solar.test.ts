import { PLAYERS } from '../sim/players.ts';
import { checkPacing } from './pacing.ts';

/**
 * The plan's model says 1.0, 1.2 and 1.6 hours and 13 minutes to the first retirement, without Morale, start bonuses
 * and stances. The upper ends for Active and Casual are below the lower ends on Earth, so the level is always shorter.
 */
checkPacing(PLAYERS.active, {
  runs: [6, 12], hours: [0.6, 1.3], firstPrestigeMinutes: [8, 18], longestCapitalMinutes: 10, longestGapMinutes: 2.5,
}, 'solar');
checkPacing(PLAYERS.casual, {
  runs: [6, 12], hours: [0.7, 1.6], firstPrestigeMinutes: [8, 22], longestCapitalMinutes: 10, longestGapMinutes: 2.5,
}, 'solar');
checkPacing(PLAYERS.checkIn, {
  runs: [5, 12], hours: [1.2, 2.6], firstPrestigeMinutes: [0, 35], longestCapitalMinutes: 20, longestGapMinutes: 31,
}, 'solar');
