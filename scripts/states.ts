/** Makes saved games at interesting moments by playing them with the real engine, for the browser checks. */
import { PLAYERS } from '../sim/players.ts';
import { applyStartPerks, arriveAtTarget, land, sendScout, startChallenge, spawnDrop, warnOfLanding } from '../src/engine/actions.ts';
import { rngFor } from '../src/engine/rng.ts';
import { toCode } from '../src/engine/save.ts';
import { levelOf, newGame, UNLOCKS, type GameState } from '../src/engine/state.ts';
import { travel } from '../src/engine/travel.ts';
import { LEVELS } from '../src/data/levels/index.ts';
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
  /** 'solar' starts from a finished Earth and goes through the Telescope. */
  level?: string;
  /** Seconds until the visitors land, or the place they already took. */
  landingLeft?: number;
  scout?: boolean;
  unrest?: number;
  trophies?: string[];
  challenge?: string;
  challengeAt?: number;
  lost?: boolean;
}

/** A game that skipped ahead. Everything else about it is normal. */
export function moment(m: Moment): GameState {
  const state = newGame(4242, Date.now());
  if (m.level) {
    const order = Object.keys(LEVELS);
    for (const id of order.slice(1, order.indexOf(m.level) + 1)) {
      for (const unlock of UNLOCKS) state.progress.unlocked[unlock] = state.progress.notesDone[unlock] = true;
      state.run.conquered = levelOf(state).numbers.territoryHealth.length;
      travel(state, id, Date.now());
    }
    // The last level is guarded by whoever retired before, so there has to be somebody.
    if (m.level === 'multiverse') {
      state.parked.earth.progress.family = Array.from({ length: 16 }, (_, i) => ({ generation: i + 1, seed: (i * 7919 + 31) * 97 % 100003, medals: 3 + i * i, territories: 6 + i, seconds: 4000 - i * 190, bonks: 5200 - ((i * 1733) % 4100) }));
      state.parked.earth.progress.prestiges = 16;
    }
  }
  const { run, progress, stats } = state;
  (m.weapons ?? []).forEach((count, i) => (run.owned[i] = count));
  progress.ownedEver = run.owned.map((count) => count > 0);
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
  if (m.trophies) state.trophies = m.trophies;
  if (m.challenge) {
    startChallenge(state, m.challenge, rngFor(state));
    state.run.owned[0] = m.weapons?.[0] ?? 40;
    state.run.conquered = m.challengeAt ?? 0;
    state.run.loot = 5000;
  }
  if (m.unrest) state.progress.unlocked.rebellions = true;
  if (m.unrest) state.run.unrest = m.unrest;
  if (m.scout) sendScout(state);
  if (m.landingLeft) {
    warnOfLanding(state);
    run.landingLeft = m.landingLeft;
  }
  if (m.lost) {
    run.stance = 'attack';
    warnOfLanding(state);
    land(state);
  }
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
