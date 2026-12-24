import { specialtyMult } from '../src/engine/specialties.ts';
import { goals } from '../src/engine/formulas.ts';
import { describe, expect, it } from 'vitest';
import {
  autoBuy, bonk, buyAllOffers, buyOffer, buyPerk, buyWeapon, capture, claimDrop, crateLoot, gainLoot, hitChance, nuke, prestige, spawnDrop, startSiege,
} from '../src/engine/actions.ts';
import { armySiegeShare, chanceHelps, conquestMult, lootPerSec, medalsToSpend, might, mightGain, offers, weaponCost } from '../src/engine/formulas.ts';
import { RULES } from '../src/data/rules.ts';
import { levelOf } from '../src/engine/state.ts';
import { catchUp } from '../src/engine/offline.ts';
import { fromCode, toCode } from '../src/engine/save.ts';
import { rngFor } from '../src/engine/rng.ts';
import { newGame, type GameState } from '../src/engine/state.ts';
import { tick } from '../src/engine/tick.ts';
import { fixedRng, game, N, recorder } from './helpers.ts';

const run = (state: GameState, seconds: number, options = {}, dt = 0.1): void => {
  const rng = rngFor(state);
  for (let i = 0; i < Math.round(seconds / dt); i++) tick(state, dt, rng, options);
};
/** Puts an army of `count` knives at territory `position`. */
const armyAt = (position: number, count: number) =>
  game((s) => {
    s.run.conquered = position;
    s.run.owned = s.run.owned.map((_, i) => (i === 3 ? count : i < 3 ? 1 : 0));
    if (N.capitals.includes(position)) s.run.wall = N.territoryHealth[position] * N.wallTimesHealth;
  });

describe('tick', () => {
  it('ends within 2% whether steps are 0.1s or 1s', () => {
    const build = (): GameState =>
      game((s) => {
        s.run.owned = s.run.owned.map((_, i) => (i < 6 ? 40 : 0));
        s.run.captains = s.run.captains.map((_, i) => i < 6);
        s.run.conquered = 4;
        s.run.frenzy = 20.5;
        s.run.dropIn = 1e9;
      });
    const small = build();
    const big = build();
    run(small, 60, {}, 0.1);
    run(big, 60, {}, 1);
    expect(big.run.earned / small.run.earned).toBeGreaterThan(0.98);
    expect(big.run.earned / small.run.earned).toBeLessThan(1.02);
    expect(might(big) / might(small)).toBeGreaterThan(0.98);
    expect(might(big) / might(small)).toBeLessThan(1.02);
    expect(big.run.conquered).toBe(small.run.conquered);
  });

  it('turns might into loot and the same loot into damage', () => {
    const s = armyAt(8, 10);
    const income = might(s);
    run(s, 1);
    expect(s.run.earned).toBeCloseTo(income);
    expect(s.run.territoryDamage).toBeCloseTo(income * specialtyMult(s, 'fight'));
  });

  it('never takes damage back when loot is spent', () => {
    const s = armyAt(8, 10);
    run(s, 5);
    const damage = s.run.territoryDamage;
    buyWeapon(s, 0, 1);
    expect(s.run.territoryDamage).toBe(damage);
  });

  it('carries extra damage into the next territory and stops at a capital', () => {
    const s = game();
    const { events, emit } = recorder();
    s.run.start = 'mongolia';
    s.run.owned[8] = 1;
    tick(s, 1, rngFor(s), { emit });
    expect(events.filter((e) => e.type === 'captured')).toHaveLength(3);
    expect(s.run.conquered).toBe(3);
    expect(s.run.territoryDamage).toBe(0);
    expect(s.run.wall).toBeCloseTo(15000 * 0.15);
  });

  it('ignores zero, negative and broken time', () => {
    const s = game();
    const before = JSON.stringify(s);
    for (const dt of [0, -5, NaN]) tick(s, dt, rngFor(s));
    expect(JSON.stringify(s)).toBe(before);
  });
});

describe('bonking', () => {
  it('earns loot, does damage and doubles that damage from Mongolia', () => {
    const s = game((s) => (s.run.start = 'mongolia'));
    expect(bonk(s)).toBe(1);
    expect(s.run).toMatchObject({ loot: 1, earned: 1, territoryDamage: 2 });
    expect(s.stats.bonks).toBe(1);
  });

  it('is 20x in Bonk Fever, and the weak spot does 5x bonk damage plus a bit of the army, but not 5x loot', () => {
    const s = armyAt(3, 1);
    s.run.fever = 5;
    startSiege(s);
    const loot = bonk(s, true);
    expect(s.run.loot).toBeCloseTo(loot);
    // Fever makes the bonk 20x, not the army's share of the hit.
    const army = lootPerSec(s) * RULES.bonk.weakSpotArmySeconds;
    expect(army).toBeGreaterThan(0);
    expect(s.run.siege!.damage).toBeCloseTo((loot * 5 + army) * specialtyMult(s, 'fight'));
    s.run.fever = 0;
    expect(bonk(s)).toBeCloseTo(loot / 20);
  });
});

describe('open spots', () => {
  const waiting = () => {
    const s = armyAt(6, 1);
    s.progress.unlocked.map = true;
    return s;
  };

  it('show up during a long wait, take a share of the health, and go away again', () => {
    const s = waiting();
    run(s, RULES.chance.everySeconds + 0.5);
    expect(s.run.chanceLeft).toBeGreaterThan(0);
    const before = s.run.territoryDamage;
    expect(hitChance(s)).toBe(true);
    const full = levelOf(s).numbers.territoryHealth[6];
    expect((s.run.territoryDamage - before) / full).toBeCloseTo(RULES.chance.healthShare);
    expect(hitChance(s)).toBe(false);

    const ignored = waiting();
    run(ignored, RULES.chance.everySeconds + RULES.chance.staySeconds + 0.5);
    expect(ignored.run.chanceLeft).toBe(0);
    expect(ignored.stats.chancesHit).toBe(0);
  });

  it('never show up when the territory falls soon, in a siege, or while the player is away', () => {
    const quick = waiting();
    quick.run.territoryDamage = levelOf(quick).numbers.territoryHealth[6] * 0.999999;
    expect(chanceHelps(quick)).toBe(false);

    const siege = armyAt(3, 1);
    startSiege(siege);
    expect(chanceHelps(siege)).toBe(false);

    const away = waiting();
    run(away, 60, { offline: true });
    expect(away.run.chanceLeft).toBe(0);
  });
});

describe('capitals', () => {
  it('take no damage outside a siege', () => {
    const s = armyAt(3, 1);
    s.settings.autoSiege = false;
    run(s, 10);
    expect(s.run.conquered).toBe(3);
    expect(s.run.siege).toBeNull();
  });

  it('fall by themselves when the army is strong enough, except the very first', () => {
    const strong = armyAt(7, 500);
    strong.progress.firstCapitalDone = true;
    expect(armySiegeShare(strong)).toBeLessThan(1);
    strong.run.wall = might(strong) * 29;
    run(strong, 40);
    expect(strong.run.conquered).toBe(8);
    expect(strong.stats.siegesWon).toBe(1);

    const first = armyAt(3, 1000);
    run(first, 20);
    expect(first.run.conquered).toBe(3);
    // It does not wait forever for someone who left the page open.
    run(first, 40);
    expect(first.run.conquered).toBeGreaterThan(3);
  });

  it('an auto-siege always wins, even at the very edge of the estimate', () => {
    for (const share of [1.0000001, 1.01, 1.5]) {
      const s = armyAt(3, 5);
      s.progress.firstCapitalDone = true;
      s.run.wall = (might(s) * 30) / share;
      run(s, 31);
      expect(s.stats).toMatchObject({ siegesWon: 1, siegesLost: 0 });
    }
  });

  it('cost nothing to lose and remember the best try', () => {
    const s = armyAt(3, 1);
    s.run.loot = 500;
    const { emit, events } = recorder();
    expect(startSiege(s, emit)).toBe(true);
    expect(startSiege(s, emit)).toBe(false);
    s.run.siege!.damage = s.run.wall * 0.5;
    s.settings.autoSiege = false;
    s.run.owned = s.run.owned.map((_, i) => (i === 0 ? 1 : 0));
    run(s, 30.2, { emit });
    expect(s.run.siege).toBeNull();
    expect(s.run.loot).toBeGreaterThan(500);
    expect(s.run.bestTry).toBeGreaterThan(0.5);
    expect(s.stats.siegesLost).toBe(1);
    expect(events.some((e) => e.type === 'siegeLost')).toBe(true);
  });

  it('are worn down 15% a minute by Siege Camp, also while away', () => {
    const online = armyAt(11, 1);
    const wall = online.run.wall;
    run(online, 60);
    expect(online.run.wall).toBeCloseTo(wall * 0.85, -3);
    const away = armyAt(11, 1);
    catchUp(away, 600);
    expect(away.run.wall / (wall * 0.85 ** 10)).toBeCloseTo(1, 5);
  });
});

describe('buying', () => {
  it('takes the exact cost and refuses what you can not afford or see', () => {
    const s = game((s) => {
      s.run.owned[0] = 2;
      s.run.loot = 100;
    });
    const cost = weaponCost(s, 1);
    expect(buyWeapon(s, 1, 1)).toBe(true);
    expect(s.run.loot).toBeCloseTo(100 - cost);
    expect(buyWeapon(s, 1, 1)).toBe(false);
    s.run.loot = 1e30;
    expect(buyWeapon(s, 5, 1)).toBe(false);
    expect(buyWeapon(s, 1, 0)).toBe(false);
  });

  it('buys each offer once and remembers the joke', () => {
    const s = game((s) => {
      s.run.owned[0] = 10;
      s.run.loot = 1000;
    });
    const offer = offers(s)[0];
    expect(offer.id).toBe('weapon-0-0');
    const before = might(s);
    expect(buyOffer(s, offer)).toBe(true);
    expect(might(s)).toBeCloseTo(before * 2);
    expect(buyOffer(s, offer)).toBe(false);
    expect(s.progress.collection).toEqual(['weapon-0-0']);
  });

  it('buys all it can pay for, the cheapest first, and stops there', () => {
    const s = game((s) => {
      s.run.owned.fill(30, 0, 4);
      s.run.loot = 5e4;
    });
    const payable = offers(s).filter((offer) => offer.cost <= s.run.loot).length;
    expect(payable).toBeGreaterThan(2);
    const { events, emit } = recorder();
    const count = buyAllOffers(s, emit);
    expect(count).toBeGreaterThan(1);
    expect(events.length).toBe(count);
    expect(s.run.loot).toBeGreaterThanOrEqual(0);
    expect(offers(s)[0].cost).toBeGreaterThan(s.run.loot);
    expect(buyAllOffers(s)).toBe(0);
  });
});

describe('captains and the Quartermaster', () => {
  const withCaptain = (): GameState =>
    game((s) => {
      s.run.owned[0] = 25;
      s.run.captains[0] = true;
      s.run.loot = 1e4;
    });

  it('buy only when one costs 25% of your loot or less', () => {
    const s = withCaptain();
    autoBuy(s);
    expect(s.run.owned[0]).toBeGreaterThan(25);
    expect(weaponCost(s, 0)).toBeGreaterThan(s.run.loot * 0.25);
  });

  it('agree on the best deal instead of each wasting loot on their own weapon', () => {
    const s = game((s) => {
      s.run.owned = s.run.owned.map((_, i) => (i === 0 ? 40 : i === 2 ? 25 : 1));
      s.run.captains[0] = s.run.captains[2] = true;
    });
    const perLoot = (i: number): number => mightGain(s, i) / weaponCost(s, i);
    expect(perLoot(2)).toBeGreaterThan(perLoot(0));
    // A rock is within the 25% limit, but knuckles are the better deal, so the captains save up for those.
    s.run.loot = weaponCost(s, 0) * 5;
    autoBuy(s);
    expect([s.run.owned[0], s.run.owned[2]]).toEqual([40, 25]);
    s.run.loot = weaponCost(s, 2) * 4.1;
    autoBuy(s);
    expect([s.run.owned[0], s.run.owned[2]]).toEqual([40, 26]);
  });

  it('leave the loot alone when a far better weapon is worth saving for', () => {
    const s = game((s) => {
      s.run.owned = s.run.owned.map((_, i) => [60, 60, 40, 25, 10, 3][i] ?? 0);
      s.run.captains[0] = true;
    });
    s.run.loot = weaponCost(s, 5) * 2;
    // As many rocks as it takes for the next one to cost nearly the captain's limit. It adds almost nothing by then.
    while (weaponCost(s, 0) * 1.2 < s.run.loot * RULES.autoBuy.maxShareOfLoot) s.run.owned[0] += 1;
    const rocks = s.run.owned[0];
    autoBuy(s);
    expect(s.run.owned[0]).toBe(rocks);
    // With nothing better around they buy it.
    s.run.owned.fill(0, 1);
    autoBuy(s);
    expect(s.run.owned[0]).toBeGreaterThan(rocks);
  });

  it('listen to their own switch and the master switch', () => {
    const own = withCaptain();
    own.run.captainOn[0] = false;
    autoBuy(own);
    expect(own.run.owned[0]).toBe(25);
    const master = withCaptain();
    master.settings.captainsOn = false;
    autoBuy(master);
    expect(master.run.owned[0]).toBe(25);
  });

  it('the Quartermaster buys upgrades and captains, and has an off switch', () => {
    const s = game((s) => {
      s.run.owned[0] = 25;
      s.run.loot = 1e6;
      s.run.earned = 1;
    });
    autoBuy(s);
    expect(s.run.upgrades[0]).toBe(0);
    s.progress.perks.push('quartermaster');
    s.settings.quartermasterOn = false;
    autoBuy(s);
    expect(s.run.upgrades[0]).toBe(0);
    s.settings.quartermasterOn = true;
    autoBuy(s);
    expect(s.run.upgrades[0]).toBe(2);
    expect(s.run.captains[0]).toBe(true);
  });
});

describe('supply drops', () => {
  it('the first comes exactly 90 seconds after captains unlock and is always War Frenzy', () => {
    const s = game((s) => (s.run.owned[0] = 25));
    const { events, emit } = recorder();
    run(s, 90, { emit });
    expect(events.filter((e) => e.type === 'dropAppeared')).toHaveLength(0);
    run(s, 0.2, { emit });
    expect(s.run.drop).toMatchObject({ prize: 'frenzy', goose: false });
  });

  it('stay 15 seconds, then the next one comes in 3 to 6 minutes', () => {
    const s = game((s) => (s.progress.firstDropDone = true));
    spawnDrop(s, fixedRng(0.5));
    run(s, 14.8);
    expect(s.run.drop).not.toBeNull();
    run(s, 0.4);
    expect(s.run.drop).toBeNull();
    expect(s.run.dropIn).toBeGreaterThan(179);
    expect(s.run.dropIn).toBeLessThan(361);
  });

  it('pay out frenzy, crates and fever', () => {
    const claim = (roll: number, goose = 0.9): GameState => {
      const s = armyAt(8, 100);
      s.progress.firstDropDone = true;
      s.run.loot = 1000;
      spawnDrop(s, fixedRng(roll, goose));
      return s;
    };
    const frenzy = claim(0.1);
    claimDrop(frenzy, fixedRng(0.5));
    expect(frenzy.run.frenzy).toBe(45);

    const crate = claim(0.6);
    const expected = Math.min(150, might(crate) * 600) + might(crate) * 30;
    expect(crateLoot(crate)).toBeCloseTo(expected);
    claimDrop(crate, fixedRng(0.5));
    expect(crate.run.loot).toBeCloseTo(1000 + expected);
    expect(crate.run.earned).toBeCloseTo(expected);
    expect(crate.run.territoryDamage).toBe(0);

    const fever = claim(0.95);
    claimDrop(fever, fixedRng(0.5));
    expect(fever.run.fever).toBe(10);
  });

  it('a goose takes 3 clicks and pays double', () => {
    const s = game((s) => (s.progress.firstDropDone = true));
    spawnDrop(s, fixedRng(0.1, 0.01));
    expect(s.run.drop!.goose).toBe(true);
    expect([1, 2, 3].map(() => claimDrop(s, fixedRng(0.5)))).toEqual(['almost', 'almost', 'claimed']);
    expect(s.run.frenzy).toBe(90);
    expect(s.stats).toMatchObject({ geeseCaught: 1, dropsCaught: 1 });
    expect(claimDrop(s, fixedRng(0.5))).toBe('nothing');
  });
});

describe('prestige', () => {
  const ready = (): GameState =>
    game((s) => {
      s.run.earned = 7e9;
      s.run.conquered = 9;
      s.run.owned = s.run.owned.map(() => 30);
      s.run.loot = 5;
      s.progress.hiredEver[0] = true;
      s.progress.hiredEver[3] = true;
      s.progress.collection.push('weapon-0-0');
      s.settings.volume = 0.7;
      s.stats.runBonks = 12;
      s.run.captainOn[3] = false;
    });

  it('needs 10 medals', () => {
    const s = game((s) => (s.run.earned = 6e7));
    expect(prestige(s, 'rome', rngFor(s))).toBe(0);
    expect(s.progress.prestiges).toBe(0);
  });

  it('resets the run and keeps medals, perks, stats, settings and the family', () => {
    const s = ready();
    const medals = prestige(s, 'egypt', rngFor(s));
    expect(medals).toBe(Math.floor(10 * 100 ** 0.17));
    expect(s.run).toMatchObject({ start: 'egypt', loot: 0, earned: 0, conquered: 0, time: 0 });
    expect(s.run.owned.reduce((a, b) => a + b)).toBe(1);
    expect(s.run.captains).not.toContain(true);
    expect(s.run.captainOn[3]).toBe(false);
    expect(s.progress).toMatchObject({ medalsEarned: medals, prestiges: 1, recordTerritories: 9 });
    expect(s.progress.family).toMatchObject([{ generation: 1, medals, territories: 9, bonks: 12 }]);
    expect(s.settings.volume).toBe(0.7);
  });

  it('medals keep counting for the bonus after they are spent', () => {
    const s = ready();
    prestige(s, 'mongolia', rngFor(s));
    const before = might(s);
    expect(buyPerk(s, 'rockCollection')).toBe(true);
    s.run.owned = newGame(1).run.owned;
    expect(might(s)).toBeCloseTo(before);
    expect(medalsToSpend(s)).toBe(s.progress.medalsEarned - 3);
  });

  it('perks help the current run at once and every later run', () => {
    const s = ready();
    prestige(s, 'rome', rngFor(s));
    s.progress.medalsEarned = 5000;
    for (const perk of ['rockCollection', 'loyalCaptains', 'oldMaps']) expect(buyPerk(s, perk)).toBe(true);
    const check = (): void => {
      expect(s.run.owned.slice(0, 4)).toEqual([25, 10, 10, 0]);
      expect(s.run.captains[0] && s.run.captains[3]).toBe(true);
      expect(s.run.conquered).toBe(3);
      expect(s.run.wall).toBeCloseTo(2250);
    };
    check();
    s.run.earned = 7e9;
    prestige(s, 'rome', rngFor(s));
    check();
    expect(buyPerk(s, 'olderMaps')).toBe(true);
    expect(s.run.conquered).toBe(7);
    expect(buyPerk(s, 'olderMaps')).toBe(false);
  });

  it('refuses perks that a better one has replaced', () => {
    const s = game((s) => (s.progress.medalsEarned = 5000));
    expect(buyPerk(s, 'hibernate')).toBe(true);
    expect(buyPerk(s, 'powerNap')).toBe(false);
    expect(medalsToSpend(s)).toBe(4940);
  });
});

describe('time away', () => {
  const worker = (): GameState =>
    game((s) => {
      s.run.owned = s.run.owned.map((_, i) => (i < 5 ? 30 : 0));
      s.run.captains = s.run.captains.map((_, i) => i < 5);
      s.run.conquered = 4;
      s.progress.firstCapitalDone = true;
      s.run.dropIn = 5;
    });

  it('stops at 4 hours, then 8 and 24 with perks', () => {
    const limit = (...perks: string[]): number => {
      const s = worker();
      s.progress.perks.push(...perks);
      return catchUp(s, 100 * 3600).secondsWorked / 3600;
    };
    expect(limit()).toBe(4);
    expect(limit('powerNap')).toBe(8);
    expect(limit('powerNap', 'hibernate')).toBe(24);
  });

  it('keeps captains buying and territories falling, with no drops', () => {
    const s = worker();
    const report = catchUp(s, 2 * 3600);
    expect(report.loot).toBeGreaterThan(0);
    expect(report.territories.length).toBeGreaterThan(0);
    expect(report.bought.reduce((a, b) => a + b)).toBeGreaterThan(0);
    expect(s.run.conquered).toBe(4 + report.territories.length);
    expect(s.run.drop).toBeNull();
    expect(s.run.dropIn).toBe(5);
  });

  it('freezes a waiting drop', () => {
    const s = worker();
    spawnDrop(s, fixedRng(0.5));
    const left = s.run.drop!.left;
    catchUp(s, 3600);
    expect(s.run.drop!.left).toBe(left);
  });

  it('matches playing with the page open, within 2%', () => {
    const away = worker();
    const open = worker();
    open.run.dropIn = 1e9;
    catchUp(away, 3 * 3600);
    run(open, 3 * 3600);
    expect(away.run.earned / open.run.earned).toBeGreaterThan(0.98);
    expect(away.run.earned / open.run.earned).toBeLessThan(1.02);
  });

  it('is zero when the clock went backwards', () => {
    const s = worker();
    const before = JSON.stringify(s);
    expect(catchUp(s, -5000).secondsWorked).toBe(0);
    expect(JSON.stringify(s)).toBe(before);
  });
});

describe('weapon specials', () => {
  /** Owns one of everything up to and including weapon `i`, at a territory too tough to fall by itself. */
  const withWeapon = (i: number, position = 21): GameState => {
    const s = armyAt(position, 1);
    s.run.owned = s.run.owned.map((_, w) => (w <= i ? 1 : 0));
    return s;
  };

  it('Trample takes 20% of a normal territory every 2 minutes, and waits at capitals', () => {
    const s = withWeapon(8);
    run(s, 119);
    expect(s.run.territoryDamage).toBeLessThan(N.territoryHealth[21] * 0.01);
    run(s, 1.1);
    expect(s.run.territoryDamage / N.territoryHealth[21]).toBeCloseTo(0.2, 2);
    const capital = withWeapon(8, 19);
    run(capital, 300);
    expect(capital.run.conquered).toBe(19);
    expect(capital.run.siege).toBeNull();
    capital.run.conquered = 20;
    run(capital, 0.1);
    expect(capital.run.territoryDamage / N.territoryHealth[20]).toBeCloseTo(0.2, 2);
  });

  it('Wall Breaker adds 1% wall damage per catapult, up to 50%, and nothing elsewhere', () => {
    const s = withWeapon(9, 19);
    s.run.owned[9] = 20;
    expect(conquestMult(s)).toBeCloseTo(1.2 * specialtyMult(s, 'fight'));
    s.run.owned[9] = 80;
    expect(conquestMult(s)).toBeCloseTo(1.5 * specialtyMult(s, 'fight'));
    s.run.conquered = 20;
    expect(conquestMult(s)).toBeCloseTo(specialtyMult(s, 'fight'));
  });

  it('Cargo Hold makes crates bigger, up to 50%', () => {
    const s = withWeapon(14);
    const income = might(s);
    expect(crateLoot(s)).toBeCloseTo(income * 30 * 1.01, -4);
    s.run.owned[14] = 90;
    expect(crateLoot(s) / might(s)).toBeCloseTo(45);
  });

  it('Pickup Crew collects drops after 8 seconds, geese too', () => {
    for (const goose of [0.9, 0.01]) {
      const s = withWeapon(17);
      s.progress.firstDropDone = true;
      spawnDrop(s, fixedRng(0.1, goose));
      run(s, 7.8);
      expect(s.run.frenzy).toBe(0);
      run(s, 0.4);
      expect(s.run.drop).toBeNull();
      expect(s.run.frenzy).toBeGreaterThan(40);
    }
  });

  it('the Big Red Button takes a normal territory, then rests 10 minutes', () => {
    const s = withWeapon(18);
    expect(nuke(s)).toBe(true);
    expect(s.run.conquered).toBe(22);
    expect(nuke(s)).toBe(false);
    s.run.nukeCooldown = 0;
    s.run.conquered = 23;
    expect(nuke(s)).toBe(false);
    s.run.owned[18] = 0;
    s.run.conquered = 22;
    expect(nuke(s)).toBe(false);
  });
});

describe('unlocks', () => {
  it('come one at a time from the first bonk', () => {
    const s = game();
    const { events, emit } = recorder();
    const order = (): string[] => events.flatMap((e) => (e.type === 'unlocked' ? [e.id] : []));
    run(s, 1, { emit });
    expect(order()).toEqual([]);
    bonk(s);
    run(s, 0.1, { emit });
    expect(order()).toEqual(['loot']);
    gainLoot(s, 10);
    run(s, 0.1, { emit });
    expect(order()).toEqual(['loot', 'shop']);
    s.run.loot = 100;
    buyWeapon(s, 0, 1);
    buyWeapon(s, 1, 1);
    run(s, 0.1, { emit });
    expect(order()).toEqual(['loot', 'shop', 'rates']);
    capture(s, 'army');
    run(s, 0.1, { emit });
    expect(order()).toContain('map');
    expect(order()).not.toContain('captains');
  });

  it('notice when the whole level is taken and record the time', () => {
    const s = armyAt(24, 1);
    s.run.time = 500;
    capture(s, 'siege');
    expect(s.run.conquered).toBe(25);
    expect(s.progress.fastest).toBe(500);
    run(s, 5);
    expect(s.progress.unlocked.world).toBe(true);
    expect(s.run.conquered).toBe(25);
  });
});

describe('what is close to an upgrade', () => {
  it('names the missing ones and their price, cheapest first', () => {
    const state = newGame(1);
    state.run.owned[0] = 7;
    state.run.owned[1] = 24;
    const list = goals(state);
    expect(list.find((goal) => goal.index === 0)).toMatchObject({ missing: 3 });
    expect(list.find((goal) => goal.index === 1)).toMatchObject({ missing: 1 });
    expect(list.map((goal) => goal.cost)).toEqual(list.map((goal) => goal.cost).sort((a, b) => a - b));
    expect(list.length).toBeLessThanOrEqual(RULES.goalsShown);
  });
  it('is empty when every weapon has everything', () => {
    const state = newGame(1);
    state.run.owned = state.run.owned.map(() => 1000);
    expect(goals(state)).toEqual([]);
  });
});

describe('the first of a new weapon', () => {
  it('is only the first one, and only once in the family', () => {
    const state = newGame(1);
    state.run.owned[0] = 50;
    const firsts: boolean[] = [];
    const buy = (count: number) => {
      state.run.loot = 1e12;
      buyWeapon(state, 1, count, (event) => { if (event.type === 'bought') firsts.push(event.first); });
    };
    buy(3);
    buy(1);
    state.run.owned[1] = 0;
    buy(1);
    expect(firsts).toEqual([true, false, false]);
  });
  it('is guessed for a save from before anybody counted', () => {
    const state = newGame(1);
    state.run.owned[1] = 4;
    state.progress.collection = ['weapon-2-0'];
    delete (state.progress as Partial<GameState['progress']>).ownedEver;
    expect(fromCode(toCode(state)).progress.ownedEver.slice(0, 4)).toEqual([true, true, true, false]);
  });
});
