/** Makes saved games at interesting moments by playing them with the real engine, for the browser checks. */
import { PLAYERS } from '../sim/players.ts';
import { applyStartPerks, arriveAtTarget, spawnDrop } from '../src/engine/actions.ts';
import { rngFor } from '../src/engine/rng.ts';
import { toCode } from '../src/engine/save.ts';
import { newGame, type GameState } from '../src/engine/state.ts';
import { tick } from '../src/engine/tick.ts';

export { PLAYERS };

export interface Moment {
  weapons?: number[];
  conquered?: number;
  loot?: number;
  prestiges?: number;
  medals?: number;
  perks?: string[];
  upgrades?: number;
  captains?: number;
  drop?: 'crate' | 'goose';
  nearlyFallen?: boolean;
}

/** A game that skipped ahead. Everything else about it is normal. */
export function moment(m: Moment): GameState {
  const state = newGame(4242, Date.now());
  const { run, progress, stats } = state;
  (m.weapons ?? []).forEach((count, i) => (run.owned[i] = count));
  run.loot = m.loot ?? 0;
  run.earned = Math.max(run.loot, 1) * 3;
  run.time = 900;
  stats.bonks = 321;
  stats.playTime = 1500;
  stats.lootEver = run.earned;
  progress.prestiges = m.prestiges ?? 0;
  progress.medalsEarned = m.medals ?? 0;
  progress.perks = m.perks ?? [];
  progress.firstCapitalDone = (m.conquered ?? 0) > 3 || (m.prestiges ?? 0) > 0;
  for (let i = 0; i < (m.captains ?? 0); i++) run.captains[i] = progress.hiredEver[i] = true;
  run.upgrades = run.owned.map((count) => Math.min(m.upgrades ?? 0, [10, 25, 50, 100, 150, 200].filter((at) => count >= at).length));
  run.upgrades.forEach((tiers, i) => {
    for (let t = 0; t < tiers; t++) progress.collection.push(`weapon-${i}-${t}`);
  });
  run.conquered = m.conquered ?? 0;
  arriveAtTarget(state);
  applyStartPerks(state);
  tick(state, 0.01, rngFor(state));
  if (m.drop) {
    progress.firstDropDone = true;
    spawnDrop(state, rngFor(state));
    run.drop!.goose = m.drop === 'goose';
  }
  for (const id of Object.keys(progress.unlocked) as (keyof typeof progress.unlocked)[]) progress.notesDone[id] = true;
  state.savedAt = Date.now();
  return state;
}

export const codeFor = (m: Moment): string => toCode(moment(m));
