/** The race with the last Guy on this level. Numbers and words are in data/race.ts. */
import { RACE } from '../data/race.ts';
import { gainLoot } from './actions.ts';
import { ignoreEvents, type EventSink } from './events.ts';
import { lootPerSec } from './formulas.ts';
import type { GameState } from './state.ts';

/** He only runs next to a normal run, and only once somebody has retired here. */
export const raceOn = (state: GameState): boolean => state.progress.trail.length > 0 && !state.run.challenge;

/** How many places he had by now. */
export function rivalAt(state: GameState): number {
  const { trail } = state.progress;
  const later = trail.findIndex((time) => time > state.run.time);
  return later < 0 ? trail.length : later;
}

/** Places you are in front of him. Below 0, he is in front. */
export const lead = (state: GameState): number => state.run.conquered - rivalAt(state);

/** The lead that the next high five takes. */
export const nextFive = (state: GameState): number => RACE.every * (state.run.fives + 1);
export const fiveReady = (state: GameState): boolean => raceOn(state) && lead(state) >= nextFive(state);
export const fiveLoot = (state: GameState): number => RACE.loot * lootPerSec(state);

/** Returns the loot, or 0 if there is no high five to give. */
export function highFive(state: GameState, emit: EventSink = ignoreEvents): number {
  if (!fiveReady(state)) return 0;
  const loot = fiveLoot(state);
  state.run.fives += 1;
  gainLoot(state, loot);
  emit({ type: 'highFive', loot });
  return loot;
}
