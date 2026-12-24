import { describe, expect, it } from 'vitest';
import { CHALLENGES } from '../src/data/challenges.ts';
import { EARTH } from '../src/data/levels/earth.ts';
import { RULES } from '../src/data/rules.ts';
import {
  autoBuy, bonk, dealDamage, endChallenge, hitChance, prestige, spawnDrop, startChallenge, startSiege, turnedPage, wantsToRetire,
} from '../src/engine/actions.ts';
import {
  armySiegeDamage, bonkValue, canPrestige, currentTarget, fullWall, might, offers, ownBonks, weaponCost, weaponCostMult, weaponUnlocked,
} from '../src/engine/formulas.ts';
import { catchUp } from '../src/engine/offline.ts';
import { rngFor } from '../src/engine/rng.ts';
import { fromCode, toCode } from '../src/engine/save.ts';
import type { GameState } from '../src/engine/state.ts';
import { tick } from '../src/engine/tick.ts';
import { game, N, recorder } from './helpers.ts';

function ready(change: (s: GameState) => void = () => {}): GameState {
  return game((s) => {
    s.progress.prestiges = 3;
    s.progress.medalsEarned = 40;
    s.progress.perks = ['rockCollection', 'loyalCaptains'];
    s.progress.hiredEver.fill(true, 0, 8);
    s.run.owned = s.run.owned.map((_, i) => (i < 8 ? 60 : 0));
    s.run.conquered = 9;
    tick(s, 0.01, rngFor(s));
    change(s);
  });
}
const into = (id: string): GameState => {
  const s = ready();
  expect(startChallenge(s, id, rngFor(s))).toBe(true);
  return s;
};

describe('challenges', () => {
  it('show up after the third retirement, only on Earth', () => {
    expect(ready().progress.unlocked.challenges).toBe(true);
    const early = ready((s) => { s.progress.prestiges = 2; s.progress.unlocked.challenges = undefined; });
    tick(early, 0.1, rngFor(early));
    expect(early.progress.unlocked.challenges).toBeFalsy();
    expect(startChallenge(early, 'rockBottom', rngFor(early))).toBe(false);
  });

  it('start with one rock, keep the medals, and put the normal run aside', () => {
    const s = ready();
    const before = s.run;
    startChallenge(s, 'budgetCuts', rngFor(s));
    expect(s.progress.paused).toBe(before);
    expect(s.run.owned).toEqual(N.weaponBaseCost.map((_, i) => N.startingOwned[i] ?? 0));
    expect(s.run.captains.some(Boolean)).toBe(false);
    expect(s.progress.medalsEarned).toBe(40);
    expect(startChallenge(s, 'pacifist', rngFor(s))).toBe(false);
    s.run.earned = 1e20;
    expect(canPrestige(s)).toBe(false);
    expect(prestige(s, 'rome', rngFor(s))).toBe(0);
  });

  it('can be left any time: the normal run kept earning and lost nothing', () => {
    const s = ready();
    const before = s.run;
    const { loot, owned } = before;
    startChallenge(s, 'pacifist', rngFor(s));
    s.run.time = 600;
    endChallenge(s);
    expect(s.run).toBe(before);
    expect(s.run.owned).toEqual(owned);
    expect(s.run.loot - loot).toBeCloseTo(might(s) * 600, 0);
    expect(s.trophies).toEqual([]);
    expect(s.progress.paused).toBe(null);
  });

  it('end by themselves at the goal, with a trophy, once', () => {
    const s = into('noCaptains');
    s.run.conquered = CHALLENGES.find((c) => c.id === 'noCaptains')!.goal;
    const { events, emit } = recorder();
    tick(s, 0.1, rngFor(s), { emit });
    expect(events.find((e) => e.type === 'challengeWon')).toMatchObject({ id: 'noCaptains' });
    expect(s.trophies).toEqual(['noCaptains']);
    expect(s.run.challenge).toBe('');
    expect(startChallenge(s, 'noCaptains', rngFor(s))).toBe(false);
  });

  it('wait for you when the goal falls while the game is closed', () => {
    const s = into('noCaptains');
    s.run.owned = s.run.owned.map(() => 100);
    const report = catchUp(s, 3600);
    expect(s.run.challenge).toBe('noCaptains');
    expect(report.loot).toBeGreaterThan(0);
    tick(s, 0.1, rngFor(s));
    expect(s.trophies).toEqual(['noCaptains']);
  });

  it('have rules that really count', () => {
    const rocks = into('rockBottom');
    rocks.run.owned[0] = 60;
    rocks.run.earned = rocks.run.loot = 1e9;
    expect(weaponUnlocked(rocks, 0)).toBe(true);
    expect(weaponUnlocked(rocks, 1)).toBe(false);
    expect(offers(rocks).every((o) => o.kind !== 'army' && o.kind !== 'teamUp')).toBe(true);

    const cuts = into('budgetCuts');
    cuts.run.owned[0] = 11;
    expect(weaponCost(cuts, 0)).toBeCloseTo(N.weaponBaseCost[0] * weaponCostMult(cuts) * 1.2 ** 11, 6);

    const calm = into('pacifist');
    calm.run.chanceLeft = 5;
    expect(bonk(calm)).toBe(0);
    expect(hitChance(calm)).toBe(false);
    expect(calm.stats.bonks).toBe(0);

    const strike = into('noCaptains');
    strike.run.owned[0] = 40;
    strike.run.loot = 1e6;
    strike.run.captains[0] = true;
    expect(offers(strike).some((o) => o.kind === 'captain')).toBe(false);
    autoBuy(strike);
    expect(strike.run.owned[0]).toBe(40);

    const bump = into('speedBump');
    bump.run.conquered = N.capitals[0];
    expect(fullWall(bump)).toBeCloseTo(N.territoryHealth[N.capitals[0]] * N.wallTimesHealth * 3, 6);
    bump.run.wall = fullWall(bump);
    tick(bump, 1, rngFor(bump));
    expect(bump.run.wall).toBe(fullWall(bump));

    const geese = into('gooseGovernment');
    geese.progress.firstDropDone = true;
    for (let i = 0; i < 20; i++) {
      spawnDrop(geese, rngFor({ seed: i }));
      expect(geese.run.drop!.goose).toBe(true);
    }
  });
});

describe('trophies', () => {
  it('make the first weapon stronger and everything cheaper', () => {
    const s = ready((x) => { x.run.owned.fill(0, 1); });
    const [before, price] = [might(s), weaponCost(s, 3)];
    s.trophies = ['rockBottom', 'budgetCuts'];
    expect(might(s) / before).toBeCloseTo(10, 6);
    expect(weaponCost(s, 3) / price).toBeCloseTo(0.9, 6);
  });

  it('let Guy bonk by himself, and the siege estimate knows', () => {
    const s = ready((x) => { x.run.owned.fill(0); x.run.conquered = N.capitals[0]; x.run.wall = 1e30; });
    s.trophies = ['pacifist', 'speedBump'];
    expect([ownBonks(s), ownBonks(s, true)]).toEqual([2, 7]);
    const [loot, each] = [s.run.loot, bonkValue(s)];
    tick(s, 1, rngFor(s));
    expect(s.run.loot - loot).toBeCloseTo(each * 2, 6);
    const promised = armySiegeDamage(s);
    startSiege(s);
    const { siege } = s.run;
    for (let i = 0; i < 299; i++) tick(s, 0.1, rngFor(s));
    expect(siege!.damage / promised).toBeCloseTo(299 / 300, 2);
    // It is not the player's bonk, so "without bonking" still counts.
    expect(siege!.bonks).toBe(0);
  });

  it('hire the first five captains for free', () => {
    const s = game((x) => { x.trophies = ['noCaptains']; x.run.earned = 1e13; });
    prestige(s, 'rome', rngFor(s));
    expect(s.run.captains.filter(Boolean)).toHaveLength(5);
  });

  it('let Guy retire by himself, only when asked to', () => {
    const s = ready((x) => { x.run.earned = 1e13; });
    expect(wantsToRetire(s)).toBe(false);
    s.settings.autoRetire = 1.5;
    expect(wantsToRetire(s)).toBe(false);
    s.trophies = ['gooseGovernment'];
    expect(wantsToRetire(s)).toBe(true);
    s.settings.autoRetire = 5;
    s.progress.medalsEarned = 1e6;
    expect(wantsToRetire(s)).toBe(false);
    expect(RULES.challenges.autoRetireChoices).toContain(5);
  });

  it('stay behind when the page is turned', () => {
    const s = ready((x) => { x.trophies = ['pacifist']; });
    expect(turnedPage(s, 1, 0, '').trophies).toEqual([]);
  });
});

describe('challenges in a save', () => {
  it('keep both runs', () => {
    const s = into('speedBump');
    s.run.conquered = 5;
    dealDamage(s, currentTarget(s)!.health / 2);
    const back = fromCode(toCode(s));
    expect(back.run).toEqual(s.run);
    expect(back.progress.paused).toEqual(s.progress.paused);
  });

  it('never lose the normal run, even with a challenge nobody knows', () => {
    const s = into('speedBump');
    s.run.challenge = 'juggling';
    const back = fromCode(toCode(s));
    expect(back.run.challenge).toBe('');
    expect(back.run.owned).toEqual(s.progress.paused!.owned);
    expect(back.progress.paused).toBe(null);
  });

  it('refuse a broken normal run, and drop unknown trophies', () => {
    const s = into('speedBump');
    s.trophies = ['pacifist', 'cheating', 'pacifist'];
    expect(fromCode(toCode(s)).trophies).toEqual(['pacifist']);
    s.progress.paused!.conquered = 999;
    expect(() => fromCode(toCode(s))).toThrow();
  });

  it('have goals the level can reach', () => {
    for (const { goal } of CHALLENGES) expect(goal).toBeLessThan(EARTH.numbers.territoryHealth.length);
  });
});
