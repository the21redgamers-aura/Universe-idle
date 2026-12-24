import { describe, expect, it } from 'vitest';
import { TRAINING } from '../src/data/training.ts';
import { train } from '../src/engine/actions.ts';
import { bonkValue, medalMult, medalsToSpend, might, trainingCost, weaponCost } from '../src/engine/formulas.ts';
import { fromCode, toCode } from '../src/engine/save.ts';
import { trainingLine } from '../src/ui/words.ts';
import { game } from './helpers.ts';

const rich = () => game((s) => {
  s.run.owned[0] = 20;
  s.progress.prestiges = 2;
  s.progress.medalsEarned = 1000;
});
const skill = (id: string): number => TRAINING.findIndex((t) => t.id === id);

describe('family training', () => {
  it('costs medals, more each time, and never lowers the medal bonus', () => {
    const state = rich();
    const bonus = medalMult(state);
    const first = trainingCost(state, 0);
    expect(train(state, 0)).toBe(true);
    expect(medalsToSpend(state)).toBe(1000 - first);
    expect(trainingCost(state, 0)).toBeGreaterThan(first);
    expect(medalMult(state)).toBe(bonus);
  });
  it('does what it says', () => {
    const state = rich();
    const before = { might: might(state), bonk: bonkValue(state), cost: weaponCost(state, 0) };
    train(state, skill('drill'));
    train(state, skill('drill'));
    expect(might(state) / before.might).toBeCloseTo(1.05 ** 2);
    train(state, skill('arms'));
    expect(bonkValue(state) / before.bonk).toBeCloseTo(1.05 ** 2 * 1.25);
    train(state, skill('haggle'));
    expect(weaponCost(state, 0) / before.cost).toBeCloseTo(0.97);
  });
  it('needs the medals and two retirements', () => {
    const poor = rich();
    poor.progress.medalsSpent = 999;
    expect(train(poor, 0)).toBe(false);
    const young = rich();
    young.progress.prestiges = 1;
    expect(train(young, 0)).toBe(false);
  });
  it('is saved, and old saves without it still load', () => {
    const state = rich();
    train(state, 1);
    expect(fromCode(toCode(state)).progress.training).toEqual(state.progress.training);
    const old = rich();
    delete (old.progress as Partial<typeof old.progress>).training;
    expect(fromCode(toCode(old)).progress.training).toEqual(TRAINING.map(() => 0));
  });
  it('says the numbers', () => {
    expect(trainingLine(TRAINING[skill('drill')], 0)).toBe('All loot and might: +5% after the next level.');
    expect(trainingLine(TRAINING[skill('haggle')], 1)).toBe('Weapon prices: -3% now, -5.9% after the next level.');
  });
});
