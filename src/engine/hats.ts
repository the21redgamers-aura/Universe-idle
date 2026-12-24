/** The hats: which ones were earned. Numbers are in data/hats.ts. */
import { HATS } from '../data/hats.ts';
import { ignoreEvents, type EventSink } from './events.ts';
import type { GameState } from './state.ts';

export function findHats(state: GameState, emit: EventSink = ignoreEvents): void {
  for (const { id, stat, need } of HATS) {
    if (state.stats[stat] < need || state.hats.includes(id)) continue;
    state.hats.push(id);
    emit({ type: 'hatFound', id });
  }
}

/** An id of nothing goes back to what runs in the family. One that was not earned yet does nothing. */
export function wear(state: GameState, id: string): void {
  if (id === '' || state.hats.includes(id)) state.settings.hat = id;
}
