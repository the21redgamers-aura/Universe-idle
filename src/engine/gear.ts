/** What helps all the time: the body of the machine, and the places that are good at something. */
import type { Effect } from '../data/types.ts';
import { bodyMult } from './garage.ts';
import { specialtyMult } from './specialties.ts';
import type { GameState } from './state.ts';

export const gearMult = (state: GameState, effect: Effect): number => bodyMult(state, effect) * specialtyMult(state, effect);
