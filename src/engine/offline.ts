import { doFeat } from './achievements.ts';
import { RULES } from '../data/rules.ts';
import type { EventSink } from './events.ts';
import { perkTotals } from './formulas.ts';
import { rngFor } from './rng.ts';
import type { GameState } from './state.ts';
import { tick } from './tick.ts';

export interface AwayReport {
  /** How long the player was gone. */
  secondsAway: number;
  /** How much of that the army worked. */
  secondsWorked: number;
  loot: number;
  /** Positions taken while away. */
  territories: number[];
  /** Captain purchases per weapon. */
  bought: number[];
  upgrades: string[];
  achievements: string[];
}

export function offlineLimitSeconds(state: GameState): number {
  return perkTotals(state).offlineHours * 3600;
}

/** Run the missed time through the real tick, in a limited number of steps. */
export function catchUp(state: GameState, secondsAway: number): AwayReport {
  // A clock that went backwards counts as no time at all.
  const away = Number.isFinite(secondsAway) ? Math.max(0, secondsAway) : 0;
  const worked = Math.min(away, offlineLimitSeconds(state));
  const report: AwayReport = {
    secondsAway: away,
    secondsWorked: worked,
    loot: 0,
    territories: [],
    bought: state.run.owned.map(() => 0),
    upgrades: [],
    achievements: [],
  };
  const emit: EventSink = (event) => {
    if (event.type === 'captured') report.territories.push(event.position);
    else if (event.type === 'bought') report.bought[event.weapon] += event.count;
    else if (event.type === 'upgraded') report.upgrades.push(event.id);
    else if (event.type === 'achieved') report.achievements.push(event.id);
  };
  if (away >= RULES.achievements.feats.awayHours * 3600) doFeat(state, 'goOutside', emit);
  if (worked <= 0) return report;
  const steps = Math.min(RULES.offline.maxSteps, Math.ceil(worked * RULES.ticksPerSecond));
  const dt = worked / steps;
  const earnedBefore = state.run.earned;
  const rng = rngFor(state);
  for (let step = 0; step < steps; step++) tick(state, dt, rng, { offline: true, emit });
  report.loot = state.run.earned - earnedBefore;
  return report;
}
