import { PLAYERS } from '../sim/players.ts';
import { checkPacing } from './pacing.ts';

checkPacing(PLAYERS.casual, {
  runs: [8, 12], hours: [2, 3.3], firstPrestigeMinutes: [15, 30], longestCapitalMinutes: 10, longestGapMinutes: 2.5,
});
