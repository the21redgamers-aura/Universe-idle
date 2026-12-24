/** Big Builds: one giant machine for each level from the Solar System on. Numbers and words are in data/builds.ts. */
import { BUILD, BUILDS, type BuildDef } from '../data/builds.ts';
import { atCapital } from './formulas.ts';
import { dealDamage } from './actions.ts';
import { ignoreEvents, type EventSink } from './events.ts';
import { levelOf, type GameState } from './state.ts';

export const buildOf = (state: GameState): BuildDef | undefined => BUILDS[state.levelId];
export const buildOpen = (state: GameState): boolean => buildOf(state) !== undefined && (state.progress.prestiges >= BUILD.fromPrestiges || state.progress.build > 0);
export const buildDone = (state: GameState): boolean => state.progress.build >= (buildOf(state)?.pieces.length ?? Infinity);

/** What the next piece costs, or null when there is none. */
export function pieceCost(state: GameState): number | null {
  if (!buildOpen(state) || buildDone(state)) return null;
  return levelOf(state).numbers.territoryHealth[BUILD.places[state.progress.build]] * BUILD.costShare;
}

export function buyPiece(state: GameState, emit: EventSink = ignoreEvents): boolean {
  const cost = pieceCost(state);
  if (cost === null || state.run.loot < cost) return false;
  state.run.loot -= cost;
  state.progress.build += 1;
  emit({ type: 'built', piece: state.progress.build - 1 });
  return true;
}

/** One shot for every siege. */
export const canFire = (state: GameState): boolean => buildDone(state) && atCapital(state) && state.run.siege !== null && !state.run.fired;

export function fireBuild(state: GameState, emit: EventSink = ignoreEvents): boolean {
  if (!canFire(state)) return false;
  state.run.fired = true;
  emit({ type: 'fired' });
  dealDamage(state, state.run.wall * BUILD.wallShare, emit);
  return true;
}
