import { EARTH } from '../src/data/levels/earth.ts';
import type { GameEvent } from '../src/engine/events.ts';
import type { Rng } from '../src/engine/rng.ts';
import type { KeyValueStore } from '../src/engine/save.ts';
import { newGame, type GameState } from '../src/engine/state.ts';

export const N = EARTH.numbers;

/** A fresh game in Rome, changed however the test needs it. */
export function game(change: (state: GameState) => void = () => {}): GameState {
  const state = newGame(12345);
  change(state);
  return state;
}

export function fixedRng(...values: number[]): Rng {
  let i = 0;
  return { next: () => values[i++ % values.length] };
}

export function recorder(): { events: GameEvent[]; emit: (event: GameEvent) => void; types: () => string[] } {
  const events: GameEvent[] = [];
  return { events, emit: (event) => events.push(event), types: () => events.map((event) => event.type) };
}

export class FakeStore implements KeyValueStore {
  data = new Map<string, string>();
  full = false;
  get length(): number {
    return this.data.size;
  }
  key(index: number): string | null {
    return [...this.data.keys()][index] ?? null;
  }
  getItem(key: string): string | null {
    return this.data.get(key) ?? null;
  }
  setItem(key: string, value: string): void {
    if (this.full) throw new Error('QuotaExceededError');
    this.data.set(key, value);
  }
  removeItem(key: string): void {
    this.data.delete(key);
  }
}
