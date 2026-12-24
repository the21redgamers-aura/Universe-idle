/** The Garage: scrap, parts and the machine that rides along. Numbers are in data/garage.ts. */
import { GARAGE, PARTS, SLOTS } from '../data/garage.ts';
import type { PartDef, PartSlot, SouvenirEffect } from '../data/types.ts';
import type { GameState } from './state.ts';

export const partOf = (id: string): PartDef => PARTS.find((part) => part.id === id)!;
export const partLevel = (state: GameState, id: string): number => state.garage.levels[PARTS.findIndex((part) => part.id === id)] ?? 0;
export const fitted = (state: GameState, slot: Exclude<PartSlot, 'gadget'>): PartDef => partOf(state.garage[slot]);
export const gadgetOf = (state: GameState): PartDef | undefined => (state.garage.gadget ? partOf(state.garage.gadget) : undefined);

/** The shop has a part: a gadget only once somebody was on its level. What you own always stays. */
export const partKnown = (state: GameState, { id, from }: PartDef): boolean =>
  !from || from === state.levelId || from in state.parked || partLevel(state, id) > 0;

/** How much the gadget on the machine does, if it is the one that knows this trick. */
export function trick(state: GameState, name: PartDef['trick']): number {
  const gadget = state.garage.built ? gadgetOf(state) : undefined;
  return gadget?.trick === name ? gadget!.per! * partLevel(state, gadget!.id) : 0;
}

/** The door opens late in the first run, and then stays open. */
export const garageOpen = (state: GameState): boolean => state.garage.built || state.levelId !== 'earth' || state.pages > 0 || state.progress.prestiges > 0 || state.run.conquered >= GARAGE.fromTaken;

export function addScrap(state: GameState, pieces: number): void {
  state.garage.scrap += pieces;
}

/** The first machine is free. It only needs somebody to put it together. */
export function buildMachine(state: GameState): boolean {
  const { garage } = state;
  if (garage.built || !garageOpen(state)) return false;
  garage.built = true;
  for (const slot of SLOTS) garage.levels[PARTS.findIndex((part) => part.id === garage[slot])] = 1;
  return true;
}

/** What the next level costs, or the part itself. Null when there is nothing left to buy. */
export function partCost(state: GameState, id: string): number | null {
  const level = partLevel(state, id);
  if (level === 0) return partOf(id).cost;
  return level >= GARAGE.topLevel ? null : GARAGE.levelCost + GARAGE.levelCostMore * (level - 1);
}

/** Buys a part, or makes one better. A new part is put on right away. */
export function buyPart(state: GameState, id: string): boolean {
  const { garage } = state;
  const cost = partCost(state, id);
  if (!garage.built || cost === null || !partKnown(state, partOf(id)) || garage.scrap < cost) return false;
  garage.scrap -= cost;
  if (partLevel(state, id) === 0) garage[partOf(id).slot] = id;
  garage.levels[PARTS.findIndex((part) => part.id === id)] += 1;
  return true;
}

export function usePart(state: GameState, id: string): boolean {
  if (partLevel(state, id) === 0) return false;
  state.garage[partOf(id).slot] = id;
  return true;
}

/** What the body gives all the time. */
export function bodyMult(state: GameState, effect: SouvenirEffect | 'engine'): number {
  if (!state.garage.built) return 1;
  const { id, helps, per = 0 } = fitted(state, 'body');
  return helps === effect ? 1 + per * partLevel(state, id) : 1;
}

/** Seconds between two strikes, shortest and longest. */
export function strikeEvery(state: GameState): [number, number] {
  const { id, every = [12, 12] } = fitted(state, 'engine');
  const speed = (1 + GARAGE.engineGrowth * (partLevel(state, id) - 1)) * bodyMult(state, 'engine');
  return [every[0] / speed, every[1] / speed];
}

/** How much the tool does in one strike: seconds of the army, bonks, or seconds of rest. */
export function strikeWorth(state: GameState, big = false): number {
  const { power = 1, bigPower = 1 } = fitted(state, 'engine');
  const { id, worth = 0, siege = 1 } = fitted(state, 'tool');
  return worth * power * (big ? bigPower : 1) * (state.run.siege ? siege : 1) * (1 + GARAGE.toolGrowth * (partLevel(state, id) - 1));
}
