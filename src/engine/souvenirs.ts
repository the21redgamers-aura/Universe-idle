/** Souvenirs: one of three after every capital, kept until Guy retires. The list is in data/souvenirs.ts. */
import { SOUVENIR_CHOICES, SOUVENIRS } from '../data/souvenirs.ts';
import type { SouvenirDef, SouvenirEffect } from '../data/types.ts';
import { bodyMult } from './garage.ts';
import { specialtyMult } from './specialties.ts';
import { rngFor } from './rng.ts';
import { levelOf, type GameState } from './state.ts';

/** Everything Guy carries, multiplied together, the body of his machine, and the places that are good at it. */
export function gearMult(state: GameState, effect: SouvenirEffect): number {
  let mult = bodyMult(state, effect) * specialtyMult(state, effect);
  for (const id of state.run.souvenirs) mult *= SOUVENIRS.find((one) => one.id === id)?.[effect] ?? 1;
  return mult;
}

/** How many he may still pick. */
export function souvenirsDue(state: GameState): number {
  const { souvenirs, conquered } = state.run;
  const earned = levelOf(state).numbers.capitals.filter((position) => position < conquered).length;
  return Math.max(0, Math.min(earned, SOUVENIRS.length) - souvenirs.length);
}

/** The three on the shelf: always one for loot or the army, while there is one left. The same ones every time you look, so there is no point in reloading. */
export function souvenirShelf(state: GameState): SouvenirDef[] {
  const { run, progress } = state;
  if (souvenirsDue(state) === 0) return [];
  const left = SOUVENIRS.filter(({ id }) => !run.souvenirs.includes(id));
  const rng = rngFor({ seed: progress.guySeed + (run.souvenirs.length + 1) * 104729 });
  const shelf: SouvenirDef[] = [];
  while (shelf.length < SOUVENIR_CHOICES && left.length > 0) {
    const steady = shelf.length === 0 ? left.filter(({ loot, fight }) => loot || fight) : [];
    const from = steady.length > 0 ? steady : left;
    shelf.push(...left.splice(left.indexOf(from[Math.floor(rng.next() * from.length)]), 1));
  }
  return shelf;
}

export function takeSouvenir(state: GameState, id: string): boolean {
  if (!souvenirShelf(state).some((one) => one.id === id)) return false;
  state.run.souvenirs.push(id);
  return true;
}
