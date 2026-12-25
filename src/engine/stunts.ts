/** Bonk the thing that stands in front of a place often enough, and it goes off. What stands where is in data/stunts.ts. */
import { STUNT, STUNTS, type StuntDef } from '../data/stunts.ts';
import { dealDamage } from './actions.ts';
import { ignoreEvents, type EventSink } from './events.ts';
import { currentTarget, might, ruleOf } from './formulas.ts';
import type { GameState } from './state.ts';

/** What stands here right now. Null while there is something else to do, or while they look for a new one. */
export function stuntHere(state: GameState): StuntDef | null {
  const { run, stats } = state;
  const target = currentTarget(state);
  if (!target || target.capital || stats.territoriesEver < STUNT.from || ruleOf(state).noBonking) return null;
  if (run.stuntIn > 0 || run.siege || run.lost >= 0 || run.raidLeft > 0) return null;
  return STUNTS[target.id] ?? null;
}

/** How well it was done goes from 0 to 1. War Frenzy does not count, so nobody has to wait for it. */
export const stuntDamage = (state: GameState, skill = 0): number => STUNT.armySeconds * (1 + (STUNT.best - 1) * skill) * might(state);

/** One more bonk on it. True when that was the last one it could take. */
export function nudgeStunt(state: GameState, emit: EventSink = ignoreEvents, skill = 0): boolean {
  const { run } = state;
  if (!stuntHere(state)) return false;
  run.stuntHits += 1;
  return run.stuntHits >= STUNT.bonks && setOffStunt(state, currentTarget(state)!.id, skill, emit);
}

/** It goes off. False when it is not there any more: the place can fall while it is still in the air. */
export function setOffStunt(state: GameState, id: string, skill: number, emit: EventSink = ignoreEvents): boolean {
  const { run, stats } = state;
  if (!stuntHere(state) || currentTarget(state)!.id !== id) return false;
  const well = Math.min(1, Math.max(0, skill));
  const damage = stuntDamage(state, well);
  run.stuntHits = 0;
  run.stuntIn = STUNT.restSeconds;
  stats.stunts += 1;
  if (well >= STUNT.perfect) stats.stuntsPerfect += 1;
  const first = !state.stunts.includes(id);
  if (first) state.stunts.push(id);
  stats.stuntsSeen = state.stunts.length;
  emit({ type: 'stunt', id, first, damage, perfect: well >= STUNT.perfect });
  dealDamage(state, damage, emit);
  return true;
}
