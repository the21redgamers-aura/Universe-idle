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

/** War Frenzy does not count, so nobody has to wait for it. */
export const stuntDamage = (state: GameState): number => STUNT.armySeconds * might(state);

/** One more bonk on it. True when that was the last one it could take. */
export function nudgeStunt(state: GameState, emit: EventSink = ignoreEvents): boolean {
  const { run, stats } = state;
  if (!stuntHere(state)) return false;
  run.stuntHits += 1;
  if (run.stuntHits < STUNT.bonks) return false;
  const { id } = currentTarget(state)!;
  const damage = stuntDamage(state);
  run.stuntHits = 0;
  run.stuntIn = STUNT.restSeconds;
  stats.stunts += 1;
  const first = !state.stunts.includes(id);
  if (first) state.stunts.push(id);
  stats.stuntsSeen = state.stunts.length;
  emit({ type: 'stunt', id, first, damage });
  dealDamage(state, damage, emit);
  return true;
}
