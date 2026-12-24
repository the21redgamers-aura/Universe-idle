import { PLAYERS } from '../sim/players.ts';
import { checkPacing } from './pacing.ts';

checkPacing(PLAYERS.checkIn, {
  runs: [8, 12], hours: [3.3, 5.5], firstPrestigeMinutes: [0, 35], longestCapitalMinutes: 20,
  // "One check-in": the 30 minutes between two looks.
  longestGapMinutes: PLAYERS.checkIn.looksEvery / 60,
});
