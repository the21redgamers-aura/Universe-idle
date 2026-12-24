import { describe, expect, it } from 'vitest';
import { RULES } from '../src/data/rules.ts';
import { bonk } from '../src/engine/actions.ts';
import { megaLoot } from '../src/engine/combo.ts';
import type { GameEvent } from '../src/engine/events.ts';
import { rngFor } from '../src/engine/rng.ts';
import { fromCode, toCode } from '../src/engine/save.ts';
import { newGame } from '../src/engine/state.ts';
import { tick } from '../src/engine/tick.ts';

const { every, keepSeconds } = RULES.combo;
const started = () => {
  const state = newGame(1);
  state.progress.unlocked.shop = true;
  return state;
};

describe('the combo', () => {
  it('ends in a MEGA BONK, and starts over', () => {
    const state = started();
    const events: GameEvent[] = [];
    for (let i = 1; i < every; i++) bonk(state, false, (event) => events.push(event));
    expect(state.run.combo).toBe(every - 1);
    expect(events.some(({ type }) => type === 'megaBonk')).toBe(false);
    const before = state.run.loot;
    const loot = bonk(state, false, (event) => events.push(event));
    expect(events.filter(({ type }) => type === 'megaBonk')).toHaveLength(1);
    expect(state.run.loot - before).toBeCloseTo(loot + megaLoot(state));
    expect(state.run.combo).toBe(0);
    expect(state.stats.megaBonks).toBe(1);
  });
  it('breaks after a pause, but not while somebody holds the button', () => {
    const state = started();
    const rng = rngFor(state);
    for (let i = 0; i < 12; i++) {
      bonk(state);
      tick(state, 1 / RULES.bonk.holdPerSecond, rng);
    }
    expect(state.run.combo).toBe(12);
    tick(state, keepSeconds, rng);
    expect(state.run.combo).toBe(0);
  });
  it('waits for the shop', () => {
    const state = newGame(1);
    for (let i = 0; i < 5; i++) bonk(state);
    expect(state.run.combo).toBe(0);
  });
  it('survives a save, and nobody can load a finished one', () => {
    const state = started();
    for (let i = 0; i < 7; i++) bonk(state);
    expect(fromCode(toCode(state)).run.combo).toBe(7);
    state.run.combo = 9999;
    expect(fromCode(toCode(state)).run.combo).toBe(every - 1);
  });
});
