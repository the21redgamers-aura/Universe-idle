/** Every normal place is good at something, and you may choose which one is next. The list is in data/specialties.ts. */
import { SPECIALTIES, SPECIALTY_BONUS } from '../data/specialties.ts';
import type { SouvenirEffect } from '../data/types.ts';
import { conquestOrder, type Territory } from './formulas.ts';
import { levelOf, type GameState } from './state.ts';

export const specialtyOf = (id: string): SouvenirEffect | undefined => SPECIALTIES[id]?.[0];

/** For each effect, how many of the first n places have it. */
const counted = new WeakMap<Territory[], Partial<Record<SouvenirEffect, number[]>>>();

/** All places you hold that are good at this. One in protest, or lost, does not help. */
export function specialtyMult(state: GameState, effect: SouvenirEffect): number {
  const { run } = state;
  if (run.conquered === 0) return 1;
  const order = conquestOrder(state);
  let known = counted.get(order);
  if (!known) counted.set(order, (known = {}));
  const upTo = (known[effect] ??= order.reduce<number[]>((sums, { id, position }) => {
    // Only the first round of pages: the endless ones are blank.
    const first = position < levelOf(state).numbers.territoryHealth.length;
    sums.push(sums[position] + (first && specialtyOf(id) === effect ? 1 : 0));
    return sums;
  }, [0]));
  const away = [run.lost, run.rebels].filter((at) => at >= 0 && at < run.conquered && specialtyOf(order[at].id) === effect).length;
  return 1 + SPECIALTY_BONUS[effect] * Math.max(0, upTo[run.conquered] - away);
}

/** The places you can attack now: everything up to the next capital. */
export function choices(state: GameState): Territory[] {
  const { run } = state;
  const { territoryHealth, capitals } = levelOf(state).numbers;
  if (!state.progress.firstCapitalDone || run.conquered >= territoryHealth.length || run.lost >= 0) return [];
  const end = capitals.find((position) => position >= run.conquered) ?? run.conquered;
  return conquestOrder(state).slice(run.conquered, end);
}

/** Attack this one next. What you have already done to the old one counts for the new one, so changing your mind is free. */
export function attackNext(state: GameState, id: string): boolean {
  const { run } = state;
  const all = choices(state);
  const chosen = all.find((place) => place.id === id);
  if (!chosen || chosen.position === run.conquered) return false;
  const order = conquestOrder(state).slice(0, levelOf(state).numbers.territoryHealth.length).map((place) => place.id);
  order.splice(run.conquered, 0, ...order.splice(chosen.position, 1));
  run.order = order;
  return true;
}

/** From a save: the order must have the same places between the same capitals, or it is thrown away. */
export function checkOrder(state: GameState): void {
  const { run } = state;
  const mine = Array.isArray(run.order) ? run.order : [];
  run.order = [];
  const plain = conquestOrder(state).slice(0, levelOf(state).numbers.territoryHealth.length);
  if (mine.length !== plain.length) return;
  let from = 0;
  for (const place of plain) {
    if (!place.capital) continue;
    const group = plain.slice(from, place.position).map(({ id }) => id).sort();
    if (mine[place.position] !== place.id || mine.slice(from, place.position).sort().join() !== group.join()) return;
    from = place.position + 1;
  }
  run.order = mine;
}
