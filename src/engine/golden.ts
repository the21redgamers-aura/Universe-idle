/** Golden weapons: own enough of one, and it turns to gold for good. Every one helps on every level. */
import { RULES } from '../data/rules.ts';
import type { EventSink } from './events.ts';
import type { GameState } from './state.ts';

export const goldenId = (levelId: string, weapon: number): string => `${levelId}-${weapon}`;
export const isGolden = (state: GameState, weapon: number): boolean => state.golden.includes(goldenId(state.levelId, weapon));
export const goldenHere = (state: GameState): number => state.golden.filter((id) => id.startsWith(`${state.levelId}-`)).length;
export const goldenMult = (state: GameState): number => 1 + RULES.golden.bonus * state.golden.length;

/** Turns everything golden that is ready for it. */
export function turnGolden(state: GameState, emit: EventSink): void {
  state.run.owned.forEach((count, weapon) => {
    if (count < RULES.golden.at || isGolden(state, weapon)) return;
    state.golden.push(goldenId(state.levelId, weapon));
    emit({ type: 'golden', weapon });
  });
}
