import { PLAYERS } from '../sim/players.ts';
import { checkPacing } from './pacing.ts';

checkPacing(PLAYERS.active, {
  hours: [1.5, 2.5], firstPrestigeMinutes: [14, 25], longestCapitalMinutes: 10, longestGapMinutes: 2.5,
});
