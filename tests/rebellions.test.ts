import { describe, expect, it } from 'vitest';
import { EARTH } from '../src/data/levels/earth.ts';
import { arriveAtTarget, bonk, bribe, capture, crush, startChallenge, startRebellion } from '../src/engine/actions.ts';
import { bribeCost, crushGift, territoryMult } from '../src/engine/formulas.ts';
import { catchUp } from '../src/engine/offline.ts';
import { rngFor } from '../src/engine/rng.ts';
import { fromCode, toCode } from '../src/engine/save.ts';
import type { GameState } from '../src/engine/state.ts';
import { tick } from '../src/engine/tick.ts';
import { game, N, recorder } from './helpers.ts';

const R = EARTH.rebellions!;
const ready = (change: (s: GameState) => void = () => {}) => game((s) => {
  s.progress.unlocked.rebellions = true;
  s.progress.firstCapitalDone = true;
  s.run.conquered = 12;
  s.run.owned[0] = 50;
  arriveAtTarget(s);
  change(s);
});
const protesting = () => {
  const s = ready();
  startRebellion(s, rngFor(s));
  return s;
};

describe('unrest', () => {
  it('waits for the fifth capital of a run', () => {
    const s = game((x) => { x.run.conquered = N.capitals[R.afterCapitals - 1]; arriveAtTarget(x); });
    tick(s, 0.1, rngFor(s));
    expect(s.progress.unlocked.rebellions).toBeFalsy();
    capture(s, 'siege');
    expect(s.run.unrest).toBe(0);
    tick(s, 0.1, rngFor(s));
    expect(s.progress.unlocked.rebellions).toBe(true);
  });

  it('rises with every capture and calms down', () => {
    const s = ready();
    capture(s, 'army');
    expect(s.run.unrest).toBe(R.perCapture);
    capture(s, 'nuke');
    expect(s.run.unrest).toBe(2 * R.perCapture);
    tick(s, 60, rngFor(s));
    expect(s.run.unrest).toBeCloseTo(2 * R.perCapture - R.calmPerMinute, 6);
  });

  it('leaves challenges alone', () => {
    const s = ready((x) => { x.progress.unlocked.challenges = true; x.progress.prestiges = 3; });
    startChallenge(s, 'pacifist', rngFor(s));
    capture(s, 'army');
    expect(s.run.unrest).toBe(0);
  });
});

describe('a protest', () => {
  it('starts at the top, in a normal place, and pauses its bonus', () => {
    for (let seed = 0; seed < 30; seed++) {
      const s = ready((x) => { x.run.unrest = R.full; });
      const before = territoryMult(s);
      tick(s, 0.1, rngFor({ seed }));
      expect(s.run.rebels).toBeGreaterThanOrEqual(0);
      expect(s.run.rebels).toBeLessThan(12);
      expect(N.capitals).not.toContain(s.run.rebels);
      expect(before - territoryMult(s)).toBeCloseTo(N.normalTerritoryBonus, 9);
      expect(startRebellion(s, rngFor({ seed }))).toBe(false);
    }
  });

  it('is over after enough bonks, with a gift', () => {
    const s = protesting();
    expect(crush(s)).toBe(true);
    expect(crush(s)).toBe(false);
    const gift = crushGift(s);
    const { events, emit } = recorder();
    for (let i = 0; i < R.crushBonks; i++) bonk(s, false, emit);
    expect(events.find((e) => e.type === 'rebellionOver')).toMatchObject({ how: 'crushed' });
    expect(s.run.loot).toBeGreaterThan(gift);
    expect([s.run.rebels, s.run.unrest]).toEqual([-1, 0]);
  });

  it('survives a lost fight, and nothing is lost', () => {
    const s = protesting();
    crush(s);
    bonk(s);
    const { events, emit } = recorder();
    for (let i = 0; i < R.crushSeconds * 10 + 1; i++) tick(s, 0.1, rngFor(s), { emit });
    expect(events.some((e) => e.type === 'crushFailed')).toBe(true);
    expect(s.run.rebels).toBeGreaterThanOrEqual(0);
    expect(crush(s)).toBe(true);
    expect(s.run.crushHits).toBe(0);
  });

  it('goes home for pizza', () => {
    const s = protesting();
    expect(bribe(s)).toBe(false);
    const cost = bribeCost(s);
    s.run.loot = cost + 5;
    expect(bribe(s)).toBe(true);
    expect(s.run.loot).toBeCloseTo(5, 6);
    expect(s.run.rebels).toBe(-1);
  });

  it('ends by itself, and at once when you leave', () => {
    const s = protesting();
    for (let i = 0; i < R.lastsSeconds + 1; i++) tick(s, 1, rngFor(s));
    expect(s.run.rebels).toBe(-1);
    const away = protesting();
    catchUp(away, 60);
    expect(away.run.rebels).toBe(-1);
    away.run.unrest = R.full;
    catchUp(away, 600);
    expect(away.run.rebels).toBe(-1);
  });

  it('never fights during a siege, and no siege starts during a fight', () => {
    const s = ready((x) => { x.run.conquered = N.capitals[2]; arriveAtTarget(x); });
    startRebellion(s, rngFor(s));
    s.run.siege = { damage: 0, left: 10, total: 30, bonks: 0 };
    expect(crush(s)).toBe(false);
    s.run.siege = null;
    expect(crush(s)).toBe(true);
    s.run.wall = 1;
    tick(s, 0.1, rngFor(s));
    expect(s.run.siege).toBe(null);
  });

  it('is saved, and nonsense is thrown away', () => {
    const s = protesting();
    crush(s);
    const back = fromCode(toCode(s)).run;
    expect([back.rebels, back.rebelsLeft, back.crushLeft]).toEqual([s.run.rebels, s.run.rebelsLeft, s.run.crushLeft]);
    s.run.rebels = 24;
    const fixed = fromCode(toCode(s)).run;
    expect([fixed.rebels, fixed.rebelsLeft, fixed.crushLeft]).toEqual([-1, 0, 0]);
  });
});
