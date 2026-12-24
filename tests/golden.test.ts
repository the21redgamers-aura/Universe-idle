import { describe, expect, it } from 'vitest';
import { RULES } from '../src/data/rules.ts';
import { buyWeapon } from '../src/engine/actions.ts';
import { globalMult, nextMilestone } from '../src/engine/formulas.ts';
import { isGolden } from '../src/engine/golden.ts';
import { fromCode, toCode } from '../src/engine/save.ts';
import { newGame } from '../src/engine/state.ts';

const { at, bonus } = RULES.golden;

describe('golden weapons', () => {
  it('turn golden once, and help for good', () => {
    const state = newGame(1);
    state.run.owned[0] = at - 1;
    state.run.loot = 1e300;
    expect(nextMilestone(state, 0)).toBe(at);
    const before = globalMult(state);
    const events: string[] = [];
    buyWeapon(state, 0, 1, (event) => events.push(event.type));
    expect(events).toEqual(['bought', 'golden']);
    expect(isGolden(state, 0)).toBe(true);
    expect(globalMult(state) / before).toBeCloseTo(1 + bonus);
    expect(nextMilestone(state, 0)).toBeNull();
    buyWeapon(state, 0, 1, (event) => events.push(event.type));
    expect(events).toEqual(['bought', 'golden', 'bought']);
    // In the next run it is still golden, and 200 is the last thing to reach.
    state.run.owned[0] = 220;
    expect(nextMilestone(state, 0)).toBeNull();
  });
  it('stay in a save, but only real ones and each of them once', () => {
    const state = newGame(1);
    state.golden = ['solar-3', 'earth-1', 'earth-1', 'earth-99', 'soup'];
    expect(fromCode(toCode(state)).golden).toEqual(['earth-1', 'solar-3']);
  });
});
