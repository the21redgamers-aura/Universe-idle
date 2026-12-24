import { specialtyMult } from '../src/engine/specialties.ts';
import { describe, expect, it } from 'vitest';
import { EARTH } from '../src/data/levels/earth.ts';
import { ROADS } from '../src/data/roads.ts';
import { arriveAtTarget, capture, takeRoad } from '../src/engine/actions.ts';
import { bonkValue, conquestMult, might } from '../src/engine/formulas.ts';
import { rngFor } from '../src/engine/rng.ts';
import { fromCode, toCode } from '../src/engine/save.ts';
import { tick } from '../src/engine/tick.ts';
import { game, N } from './helpers.ts';

const { from } = EARTH.roads!;
const at = (conquered: number) => game((s) => {
  s.run.conquered = conquered;
  s.run.owned[0] = 50;
  arriveAtTarget(s);
});
const on = (id: string) => {
  const s = at(from);
  s.run.roads = [id];
  takeRoad(s, id);
  return s;
};

describe('two roads', () => {
  it('lead to late normal places only', () => {
    for (let place = 0; place < N.territoryHealth.length; place++) {
      const { roads } = at(place).run;
      const wanted = place >= from && !N.capitals.includes(place);
      expect(new Set(roads).size, `place ${place}`).toBe(wanted ? 2 : 0);
    }
  });

  it('are the same two after a reload, and one of them can be taken once', () => {
    const s = at(from);
    const [first, second] = s.run.roads;
    expect(takeRoad(s, 'nowhere')).toBe(false);
    expect(takeRoad(s, first)).toBe(true);
    expect(takeRoad(s, second)).toBe(false);
    const back = fromCode(toCode(s));
    expect([back.run.roads, back.run.road]).toEqual([[first, second], first]);
    s.run.road = 'nowhere';
    expect(fromCode(toCode(s)).run.road).toBe('');
  });

  it('end when the place is taken', () => {
    const s = at(from);
    takeRoad(s, s.run.roads[0]);
    capture(s, 'army');
    expect(s.run.road).toBe('');
  });

  it('do exactly what the sign says', () => {
    const plain = at(from);
    const strength = (s: typeof plain) => might(s) * conquestMult(s);
    expect(strength(on('shortcut')) / strength(plain)).toBeCloseTo(3, 9);
    expect(might(on('shortcut')) / might(plain)).toBeCloseTo(0.9, 9);
    expect(might(on('market')) / might(plain)).toBeCloseTo(1.2, 9);
    expect(strength(on('market')) / strength(plain)).toBeCloseTo(0.7, 9);
    expect(bonkValue(on('gravel')) / bonkValue(plain)).toBeCloseTo(3, 9);
    for (const [id, speed] of [['goose', 2], ['scenic', 1], ['gym', 1]] as const) {
      const s = on(id);
      s.run.dropIn = 100;
      tick(s, 1, rngFor(s));
      expect(100 - s.run.dropIn!).toBeCloseTo(speed * specialtyMult(s, 'drops'), 9);
    }
    const gym = on('gym');
    gym.run.moves[0] = 100;
    tick(gym, 1, rngFor(gym));
    expect(gym.run.moves[0]).toBeCloseTo(100 - 2 * specialtyMult(gym, 'moves'), 9);
    const scenic = on('scenic');
    scenic.run.chanceIn = 50;
    tick(scenic, 1, rngFor(scenic));
    expect(scenic.run.chanceIn).toBeCloseTo(50 - 3 * specialtyMult(scenic, 'chance'), 9);
  });

  it('say their real numbers', () => {
    for (const { text, name, fight, loot, bonk, drops, chance, moves } of ROADS) {
      for (const value of [loot, bonk, drops, chance, moves, fight]) {
        if (value === undefined) continue;
        expect(text, name).toContain(value > 1 ? `${value}x` : `${Math.round((1 - value) * 100)}%`);
      }
    }
  });
});
