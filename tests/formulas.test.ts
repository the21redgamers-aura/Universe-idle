import { specialtyMult } from '../src/engine/specialties.ts';
import { RULES } from '../src/data/rules.ts';
import { describe, expect, it } from 'vitest';
import {
  armySiegeShare, bonkValue, buyCount, conquestOrder, globalMult, isGoodTimeToRetire, lootPerSec, medalsFor, might,
  mightGain, offers, weaponAffordable, weaponCost, weaponMight, weaponUnlocked,
} from '../src/engine/formulas.ts';
import { game } from './helpers.ts';

const plain = (change: Parameters<typeof game>[0] = () => {}) =>
  // Mongolia has no loot or price bonus, so the bare formulas show.
  game((s) => {
    s.run.start = 'mongolia';
    change?.(s);
  });

describe('costs', () => {
  it('grow by 1.15 for each one owned', () => {
    const s = plain((s) => (s.run.owned[1] = 7));
    expect(weaponCost(s, 1)).toBeCloseTo(72 * 1.15 ** 7);
    expect(weaponCost(s, 1, 10)).toBeCloseTo((72 * 1.15 ** 7 * (1.15 ** 10 - 1)) / 0.15);
  });

  it('stack Rome and the Bulk Rocks Card', () => {
    const s = game((s) => s.progress.perks.push('bulkRocksCard'));
    expect(weaponCost(s, 1)).toBeCloseTo(72 * 0.85 * 0.8);
  });

  it('offer the right amount for each buy button', () => {
    const s = plain((s) => {
      s.run.owned[0] = 7;
      s.run.loot = 1000;
    });
    expect(buyCount(s, 0, 10)).toBe(10);
    expect(buyCount(s, 0, 'next')).toBe(3);
    const max = buyCount(s, 0, 'max');
    expect(max).toBe(weaponAffordable(s, 0));
    expect(weaponCost(s, 0, max)).toBeLessThanOrEqual(1000);
    expect(weaponCost(s, 0, max + 1)).toBeGreaterThan(1000);
    s.run.loot = 0;
    expect(buyCount(s, 0, 'max')).toBe(1);
    s.run.owned[0] = RULES.golden.at;
    expect(buyCount(s, 0, 'next')).toBe(1);
  });
});

describe('might', () => {
  it('starts as one Guy with one rock', () => {
    expect(might(game())).toBeCloseTo(0.3);
  });

  it('multiplies upgrades, captain and team-ups', () => {
    const s = plain((s) => {
      s.run.owned[1] = 30;
      s.run.owned[4] = 12;
      s.run.upgrades[4] = 2;
      s.run.captains[4] = true;
      s.run.teamUps[1] = true;
    });
    expect(weaponMight(s, 4)).toBeCloseTo(12 * 190 * 4 * 1.25 * 1.3);
  });

  it('multiplies medals, land, army upgrades, perks and the start bonus', () => {
    const s = game((s) => {
      s.run.start = 'egypt';
      s.progress.medalsEarned = 30;
      s.progress.medalsSpent = 30;
      s.run.conquered = 5;
      s.run.armyUpgrades = 2;
      s.progress.perks.push('familyBusiness', 'famousLastName');
    });
    expect(globalMult(s)).toBeCloseTo(4 * (1 + 0.08 * 4 + 0.2) * 1.2 ** 2 * 3 * 1.1 * specialtyMult(s, 'loot'));
  });

  it('is multiplied by 7 in War Frenzy', () => {
    const s = game((s) => (s.run.frenzy = 5));
    expect(lootPerSec(s)).toBeCloseTo(0.3 * 7);
  });

  it('gain says exactly what a purchase adds', () => {
    const s = plain((s) => {
      s.run.owned = s.run.owned.map(() => 10);
      s.run.teamUps[1] = true;
    });
    const before = might(s);
    const gain = mightGain(s, 1, 10);
    s.run.owned[1] += 10;
    expect(might(s) - before).toBeCloseTo(gain);
  });
});

describe('bonks', () => {
  it('double three times, then add 1% of loot per second each', () => {
    const s = plain((s) => (s.run.owned[1] = 100));
    const lps = lootPerSec(s);
    const values = [0, 1, 2, 3, 4, 8].map((bought) => {
      s.run.bonkUpgrades = bought;
      return bonkValue(s);
    });
    expect(values).toEqual([1, 2, 4, 8, 8 + 0.01 * lps, 8 + 0.05 * lps].map((v) => expect.closeTo(v, 6)));
  });
});

describe('map order', () => {
  it('puts health on the position, not the country', () => {
    const rome = conquestOrder(game());
    const mongolia = conquestOrder(plain());
    expect(rome[0].name).toBe('Italy');
    expect(rome[3]).toMatchObject({ name: 'France', capital: true, health: 15000 });
    expect(mongolia[0]).toMatchObject({ name: 'Mongolia', health: 100 });
    expect(mongolia[24].name).toBe('The Penguin Empire');
  });
});

describe('siege estimate', () => {
  it('counts Mongolia, siege length and a running War Frenzy', () => {
    const s = game((s) => {
      s.run.conquered = 3;
      s.run.wall = 2250;
      s.run.owned = s.run.owned.map((_, i) => (i === 1 ? 10 : 0));
    });
    const base = (might(s) * specialtyMult(s, 'fight') * 30) / 2250;
    expect(armySiegeShare(s)).toBeCloseTo(base);
    s.run.frenzy = 10;
    expect(armySiegeShare(s)).toBeCloseTo((base * (30 + 60)) / 30);
    s.run.frenzy = 0;
    s.progress.perks.push('biggerLadder');
    expect(armySiegeShare(s)).toBeCloseTo((base * 40) / 30);
  });
});

describe('upgrade row', () => {
  it('unlocks upgrades and the captain by count, one tier at a time', () => {
    const s = plain((s) => (s.run.owned[2] = 9));
    expect(offers(s)).toEqual([]);
    s.run.owned[2] = 25;
    expect(offers(s).map((o) => [o.id, o.cost])).toEqual([
      ['weapon-2-0', 530 * 20],
      ['captain-2', 530 * 400],
    ]);
    s.run.upgrades[2] = 1;
    expect(offers(s)[0]).toMatchObject({ id: 'weapon-2-1', cost: 530 * 250 });
  });

  it('unlocks team-ups at 10 of both', () => {
    const s = plain((s) => {
      s.run.owned[1] = 10;
      s.run.owned[4] = 9;
      s.run.upgrades = s.run.upgrades.map(() => 6);
    });
    expect(offers(s)).toEqual([]);
    s.run.owned[4] = 10;
    expect(offers(s)).toMatchObject([{ id: 'teamUp-1', cost: 32000 * 50 }]);
  });
});

describe('prestige math', () => {
  it('follows the medal formula', () => {
    const s = game((s) => (s.run.earned = 7e7));
    expect(medalsFor(s)).toBe(10);
    expect(medalsFor(s, 6.9e7)).toBe(9);
    expect(medalsFor(s, 7e12)).toBe(Math.floor(10 * 1e5 ** 0.17));
  });

  it('shows the star only when medals double and the record falls', () => {
    const s = game((s) => {
      s.run.earned = 7e7;
      s.run.conquered = 8;
    });
    expect(isGoodTimeToRetire(s)).toBe(true);
    s.progress.recordTerritories = 8;
    expect(isGoodTimeToRetire(s)).toBe(false);
    s.run.conquered = 9;
    s.progress.medalsEarned = 11;
    expect(isGoodTimeToRetire(s)).toBe(false);
    s.progress.medalsEarned = 10;
    expect(isGoodTimeToRetire(s)).toBe(true);
  });
});

describe('weapon order', () => {
  it('needs one recruit of the weapon before, and the rock Guy starts with is not a recruit', () => {
    const s = game();
    expect(weaponUnlocked(s, 0)).toBe(true);
    expect(weaponUnlocked(s, 1)).toBe(false);
    s.run.owned[0] = 2;
    expect(weaponUnlocked(s, 1)).toBe(true);
    expect(weaponUnlocked(s, 2)).toBe(false);
    s.run.owned[1] = 1;
    expect(weaponUnlocked(s, 2)).toBe(true);
  });
});
