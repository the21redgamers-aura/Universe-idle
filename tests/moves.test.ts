import { specialtyMult } from '../src/engine/specialties.ts';
import { travel } from '../src/engine/travel.ts';
import { levelOf } from '../src/engine/state.ts';
import { describe, expect, it } from 'vitest';
import { LEVELS } from '../src/data/levels/index.ts';
import { RULES } from '../src/data/rules.ts';
import { useMove } from '../src/engine/actions.ts';
import { lootPerSec, moveReady, moveUnlocked } from '../src/engine/formulas.ts';
import { rngFor } from '../src/engine/rng.ts';
import { fromCode, toCode } from '../src/engine/save.ts';
import { tick } from '../src/engine/tick.ts';
import { needleAt, needlePower } from '../src/engine/needle.ts';
import { game } from './helpers.ts';

const { moves } = LEVELS.earth;
const index = (id: string): number => moves.findIndex((m) => m.id === id);
const strong = () => game((s) => {
  s.run.owned = s.run.owned.map(() => 30);
  s.run.conquered = 24;
  s.progress.unlocked.map = true;
});
const rng = rngFor({ seed: 1 });

describe('Moves', () => {
  it('show up once you own enough of the weapon', () => {
    const state = game();
    expect(moveUnlocked(state, 0)).toBe(false);
    state.run.owned[0] = moves[0].owned;
    expect(moveUnlocked(state, 0)).toBe(true);
  });
  it('hit as hard as they say, and then rest', () => {
    const state = strong();
    state.run.conquered = 21;
    const i = index('everybodyThrow');
    const expected = moves[i].effect.hitSeconds! * 2 * lootPerSec(state) * specialtyMult(state, 'fight');
    expect(useMove(state, i, 2, rng)).toBe(true);
    expect(state.run.territoryDamage).toBeCloseTo(expected);
    expect(useMove(state, i, 2, rng)).toBe(false);
    tick(state, moves[i].cooldown, rng);
    expect(moveReady(state, i)).toBe(true);
  });
  it('do not waste a hit on a wall nobody is sieging', () => {
    const state = strong();
    expect(moveReady(state, index('everybodyThrow'))).toBe(false);
    state.run.siege = { damage: 0, left: 10, total: 30, bonks: 0 };
    expect(moveReady(state, index('everybodyThrow'))).toBe(true);
  });
  it('find loot and start buffs', () => {
    const state = strong();
    const loot = moves[index('treasureDive')].effect.lootSeconds! * lootPerSec(state);
    useMove(state, index('treasureDive'), 1, rng);
    expect(state.run.loot).toBeCloseTo(loot);
    useMove(state, index('peanutRush'), 1.5, rng);
    expect(state.run.frenzy).toBe(moves[index('peanutRush')].effect.frenzySeconds! * 1.5);
    useMove(state, index('freeSandwiches'), 1, rng);
    expect(state.run.fever).toBe(moves[index('freeSandwiches')].effect.feverSeconds);
  });
  it('call a supply drop, and a good press makes the wait shorter', () => {
    const state = strong();
    state.progress.unlocked.world = true;
    travel(state, 'solar', 0);
    const { moves: theirs } = levelOf(state);
    const i = theirs.findIndex((move) => move.effect.drop);
    state.run.owned = state.run.owned.map(() => 50);
    useMove(state, i, 2, rng);
    expect(state.run.drop).not.toBeNull();
    expect(state.run.moves[i]).toBe(theirs[i].cooldown / 2);
  });
  it('are saved, and old saves without them still load', () => {
    const state = strong();
    useMove(state, 1, 1, rng);
    expect(fromCode(toCode(state)).run.moves).toEqual(state.run.moves);
    delete (state.run as Partial<typeof state.run>).moves;
    expect(fromCode(toCode(state)).run.moves).toEqual(moves.map(() => 0));
  });
  it('the needle swings there and back, and pays for a good stop', () => {
    const { swingSeconds, perfectPower, goodPower, goodWidth } = RULES.moves;
    expect(needleAt(0)).toBe(0);
    expect(needleAt(swingSeconds)).toBeCloseTo(1);
    expect(needleAt(swingSeconds * 1.5)).toBeCloseTo(0.5);
    expect(needlePower(0.5, 0.5)).toBe(perfectPower);
    expect(needlePower(0.5 + goodWidth / 2 - 0.01, 0.5)).toBe(goodPower);
    expect(needlePower(0.9, 0.3)).toBe(1);
  });
});
