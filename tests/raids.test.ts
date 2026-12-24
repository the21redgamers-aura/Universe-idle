import { specialtyMult } from '../src/engine/specialties.ts';
import { describe, expect, it } from 'vitest';
import { LEVELS } from '../src/data/levels/index.ts';
import { NOT_SNACKS, GOLD_SNACK, RAID, SNACKS } from '../src/data/raids.ts';
import { arriveAtTarget, returnLunch, startSiege } from '../src/engine/actions.ts';
import { currentTarget } from '../src/engine/formulas.ts';
import { nextRaid, Raid, raidCatch, raidGift, raidPossible, snacksOf, startRaid } from '../src/engine/raids.ts';
import { rngFor } from '../src/engine/rng.ts';
import { fromCode, toCode } from '../src/engine/save.ts';
import { tick } from '../src/engine/tick.ts';
import { bitArt } from '../src/ui/art/bits.ts';
import { game, N } from './helpers.ts';

const slow = (at = 5) => game((s) => {
  s.run.conquered = at;
  s.run.owned[0] = 5;
  s.progress.firstCapitalDone = true;
  arriveAtTarget(s);
});

describe('raids', () => {
  it('starts only where there is something to wait for, and then the pantry has to fill up', () => {
    expect(raidPossible(slow(1))).toBe(false);
    const s = slow();
    expect(startRaid(s)).toBe(true);
    expect(startRaid(s)).toBe(false);
    const rest = RAID.restSeconds / specialtyMult(s, 'refill');
    for (let t = 0; t < rest - 1; t++) tick(s, 1, rngFor({ seed: 1 }));
    expect(startRaid(s)).toBe(false);
    tick(s, 1.5, rngFor({ seed: 1 }));
    expect(startRaid(s)).toBe(true);
    const fast = slow();
    fast.run.owned[8] = 500;
    expect(raidPossible(fast)).toBe(false);
  });

  it('pays loot and hits the place, only while it goes on', () => {
    const s = slow();
    expect(raidCatch(s, 1)).toBe(0);
    startRaid(s);
    const { loot } = s.run;
    const paid = raidCatch(s, 2);
    expect(paid).toBeCloseTo(raidGift(s, 2));
    expect(s.run.loot - loot).toBeGreaterThan(0);
    expect(s.run.territoryDamage).toBeCloseTo(paid);
    expect(raidCatch(s, 1e9)).toBeLessThanOrEqual(raidGift(s, RAID.goldPoints * 3) * 1.0001);
  });

  it('wears a wall down, and stays away from sieges', () => {
    const s = slow(N.capitals[1]);
    expect(currentTarget(s)!.capital).toBe(true);
    const { wall } = s.run;
    startRaid(s);
    raidCatch(s, 3);
    expect(s.run.wall).toBeCloseTo(wall * (1 - 3 * RAID.wallShare * specialtyMult(s, 'raid')));
    startSiege(s);
    expect(raidPossible(s)).toBe(false);
  });

  it('throws about thirty snacks, and all of them come down before the end', () => {
    const raid = new Raid(['pie'], rngFor({ seed: 7 }));
    const seen = new Set();
    while (!raid.done) {
      raid.step(0.05);
      raid.snacks.forEach((snack) => seen.add(snack));
      for (const snack of raid.snacks) {
        const { x, y } = raid.place(snack);
        expect(x > 0 && x < 1 && y >= -1e-9 && y <= RAID.peak[1] + 1e-9).toBe(true);
      }
    }
    expect(seen.size).toBeGreaterThan(22);
    expect(seen.size).toBeLessThan(36);
    expect(raid.snacks.length).toBeLessThan(2);
  });

  it('takes turns: snacks in the air, then boxes, then a big rock', () => {
    const s = slow();
    const kinds = [0, 1, 2, 3].map((raids) => {
      s.stats.raids = raids;
      return nextRaid(s);
    });
    expect(kinds).toEqual(['throw', 'hide', 'rock', 'throw']);
  });

  const rockRaid = (steer: (raid: Raid) => void, seed = 7): Raid => {
    const raid = new Raid(['pie'], rngFor({ seed }), 'rock');
    while (!raid.done) {
      steer(raid);
      raid.step(1 / 60);
    }
    return raid;
  };
  it('pays about as much under the rock as with snacks in the air, and steering is what counts', () => {
    const seeds = [1, 2, 3, 4, 5, 6, 7, 8];
    const points = (steer: (raid: Raid) => void): number => seeds.reduce((sum, seed) => sum + rockRaid(steer, seed).points, 0) / seeds.length;
    const good = points((raid) => raid.aimAtCrowd());
    const lazy = points(() => {});
    expect(good).toBeGreaterThan(30);
    expect(good).toBeLessThan(70);
    expect(lazy).toBeLessThan(good * 0.6);
  });

  it('grows with every snack, and the goose makes the rock small again', () => {
    const raid = new Raid(['pie'], rngFor({ seed: 7 }), 'rock');
    const land = (kind: 'good' | 'bad') => {
      raid.snacks.length = 0;
      raid.snacks.push({ ref: 'pie', kind, age: 1, flight: 1e9, from: raid.rockX, to: raid.rockX, peak: 0, turn: 1 });
      raid.slamIn = 0.001;
      raid.step(0.01);
      return raid.landed()[0].caught[0].points;
    };
    expect(land('good')).toBe(1);
    expect(land('good')).toBe(1);
    expect(raid.reach).toBeCloseTo(RAID.rock.reach + 2 * RAID.rock.grows);
    expect(land('bad')).toBe(0);
    expect(raid.reach).toBe(RAID.rock.reach);
  });

  it('shows about as many people behind boxes as snacks in the air, one per box', () => {
    const raid = new Raid(['pie'], rngFor({ seed: 7 }), 'hide');
    const seen = new Set();
    while (!raid.done) {
      raid.step(0.05);
      raid.snacks.forEach((snack) => seen.add(snack));
      expect(new Set(raid.snacks.map(({ from }) => from)).size).toBe(raid.snacks.length);
      for (const snack of raid.snacks) {
        const { x, y } = raid.place(snack);
        expect(RAID.hide.boxes.includes(x as 0.1) && y >= 0 && y <= 1).toBe(true);
      }
    }
    expect(seen.size).toBeGreaterThan(22);
    expect(seen.size).toBeLessThan(36);
    expect(raid.snacks.length).toBe(0);
  });

  it('gives the keyboard whoever has been up the longest', () => {
    const raid = new Raid(['pie'], rngFor({ seed: 7 }), 'hide');
    raid.step(0.01);
    expect(raid.grabLowest()).toBe(null);
    for (let i = 0; i < 10; i++) raid.step(0.1);
    const [first] = raid.snacks;
    expect(raid.grabLowest()!.snack).toBe(first);
  });

  it('counts rows: more after some catches, back to one after a boot or a miss', () => {
    const raid = new Raid(['pie'], rngFor({ seed: 3 }));
    const throwOne = (kind: 'good' | 'bad' | 'gold') => {
      raid.snacks.length = 0;
      raid.snacks.push({ ref: 'pie', kind, age: 1.5, flight: 2, from: 0.8, to: 0.2, peak: 0.6, turn: 0 });
      return raid.grabLowest()!.points;
    };
    for (let i = 1; i < RAID.streaks[0]; i++) expect(throwOne('good')).toBe(1);
    expect(throwOne('good')).toBe(2);
    expect(throwOne('gold')).toBe(2 * RAID.goldPoints);
    expect(throwOne('bad')).toBe(0);
    expect(throwOne('good')).toBe(1);
    expect(raid.grab(() => 1)).toBeNull();
    expect(raid.streak).toBe(0);
  });

  it('has a picture of everything in every pantry', () => {
    for (const level of Object.values(LEVELS)) {
      expect(SNACKS[level.id].length).toBeGreaterThan(3);
      const s = slow();
      for (const ref of [...SNACKS[level.id], ...NOT_SNACKS, GOLD_SNACK, ...snacksOf(s)]) expect(bitArt(ref).shapes.length, ref).toBeGreaterThan(0);
    }
  });

  it('survives a save, but never with more time than there is', () => {
    const s = slow();
    startRaid(s);
    s.run.raidLeft = 1e9;
    s.run.raidIn = -5;
    const back = fromCode(toCode(s)).run;
    expect(back.raidLeft).toBe(RAID.seconds);
    expect(back.raidIn).toBe(0);
  });
});

describe('the lunch of a ruler', () => {
  it('breaks some of the wall, only in a siege and only with bonking allowed', () => {
    const s = slow(N.capitals[1]);
    expect(returnLunch(s)).toBe(0);
    startSiege(s);
    const damage = returnLunch(s);
    expect(damage).toBeGreaterThan(0);
    expect(s.run.siege!.damage).toBeCloseTo(damage);
    expect(s.stats.lunches).toBe(1);
  });
});
