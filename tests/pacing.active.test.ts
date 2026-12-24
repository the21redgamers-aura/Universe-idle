import { PLAYERS } from '../sim/players.ts';
import { checkPacing } from './pacing.ts';

checkPacing(PLAYERS.active, {
  runs: [8, 12], hours: [1.5, 2.5], firstPrestigeMinutes: [14, 25], longestCapitalMinutes: 10, longestGapMinutes: 2.5,
});
