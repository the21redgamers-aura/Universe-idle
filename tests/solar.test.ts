import { describe, expect, it } from 'vitest';
import { LEVELS } from '../src/data/levels/index.ts';
import { SOLAR } from '../src/data/levels/solar.ts';
import { RULES } from '../src/data/rules.ts';
import { buyPerk, hitSaucer, prestige, sendScout, setStance, warnOfLanding } from '../src/engine/actions.ts';
import { conquestMult, landingTarget, might, stanceOf, territoryMult } from '../src/engine/formulas.ts';
import { rngFor } from '../src/engine/rng.ts';
import { fromCode, toCode } from '../src/engine/save.ts';
import { generationOf, newGame, wholeFamily, type GameState } from '../src/engine/state.ts';
import { tick } from '../src/engine/tick.ts';
import { newLevelWaiting, openLevels, travel } from '../src/engine/travel.ts';
import { recorder } from './helpers.ts';

const HOUR = 3600e3;
const { invaders, numbers } = SOLAR;

/** An army in space that has just taken Mars. */
function afterVenus(change?: (s: GameState) => void): GameState {
  const s = newGame(5, 0, 'solar');
  s.run.owned = s.run.owned.map((_, i) => (i < 4 ? 20 : 0));
  s.run.conquered = 5;
  s.progress.firstCapitalDone = true;
  s.progress.unlocked.stance = true;
  change?.(s);
  return s;
}
const run = (s: GameState, seconds: number, options = {}): void => {
  const rng = rngFor(s);
  for (let i = 0; i < seconds * 10; i++) tick(s, 0.1, rng, options);
};

/** A finished Earth with one retirement behind it. */
function ownerOfEarth(): GameState {
  const s = newGame(9);
  s.run.conquered = 12;
  s.run.earned = 1e13;
  prestige(s, 'rome', rngFor(s));
  s.run.conquered = 25;
  s.run.owned[3] = 40;
  s.progress.unlocked.world = true;
  s.progress.notesDone.recruit = true;
  s.achievements.push('gooseChase');
  return s;
}

describe('the Solar System', () => {
  it('lines up its lists', () => {
    expect(numbers.weaponBaseCost).toHaveLength(10);
    expect(SOLAR.weapons).toHaveLength(10);
    expect(SOLAR.captainLines).toHaveLength(10);
    for (const weapon of SOLAR.weapons) expect(weapon.upgrades).toHaveLength(6);
    expect(SOLAR.teamUpNames).toHaveLength(numbers.teamUps.length);
    expect(SOLAR.bonkUpgradeNames).toHaveLength(numbers.bonkUpgradeCosts.length);
    expect(SOLAR.armyUpgradeNames).toHaveLength(numbers.armyUpgradeCosts.length);
    const worlds = SOLAR.continents.flatMap((c) => c.territories);
    expect(worlds).toHaveLength(numbers.territoryHealth.length);
    worlds.forEach((w, i) => expect(Boolean(w.wall)).toBe(numbers.capitals.includes(i)));
  });

  it('shares no ids with Earth, so nothing gets mixed up', () => {
    const ids = Object.values(LEVELS).flatMap((l) => [...l.achievements.map((a) => a.id), ...l.perks.map((p) => p.id), ...l.continents.flatMap((c) => c.territories.map((t) => t.id))]);
    expect(new Set(ids).size).toBe(ids.length);
  });
});

describe('Blorbs', () => {
  it('give a warning, land on the last normal world, and pause its bonus until it is taken back', () => {
    const s = afterVenus((x) => (x.run.landingIn = 1));
    const { events, emit } = recorder();
    run(s, 2, { emit });
    expect(events.filter((e) => e.type === 'landingWarning')).toMatchObject([{ position: 4 }]);
    const bonus = territoryMult(s);
    run(s, invaders!.warnSeconds, { emit });
    expect(events.some((e) => e.type === 'worldLost')).toBe(true);
    expect(s.run.lost).toBe(4);
    expect(territoryMult(s)).toBeCloseTo(bonus - numbers.normalTerritoryBonus);
    // Taking it back costs a quarter of its health and comes first.
    s.run.territoryDamage = 0;
    s.run.retakeDamage = numbers.territoryHealth[4] * 0.25 - 0.01;
    run(s, 0.2, { emit });
    expect(s.run.lost).toBe(-1);
    expect(territoryMult(s)).toBeCloseTo(bonus);
    expect(s.stats.worldsRetaken).toBe(1);
  });

  it('never land on a capital, before the first capital, during time away, or twice at once', () => {
    expect(landingTarget(afterVenus((s) => (s.run.conquered = 4)))).toBe(2);
    const early = afterVenus((s) => { s.run.conquered = 2; s.run.landingIn = 0.1; s.run.owned.fill(0); });
    run(early, 5);
    expect(early.run.landingLeft).toBe(0);
    const away = afterVenus((s) => { s.run.landingIn = 0.1; });
    run(away, 5, { offline: true });
    expect(away.run.landingLeft).toBe(0);
    const busy = afterVenus((s) => { s.run.lost = 4; s.run.landingIn = 0.1; s.run.owned.fill(0); });
    run(busy, 5);
    expect(busy.run.landingLeft).toBe(0);
  });

  it('are stopped by Defend, and leave a gift', () => {
    const s = afterVenus();
    setStance(s, 'defend');
    warnOfLanding(s);
    s.run.landingLeft = 0.05;
    const expected = might(s) * invaders!.giftIncomeSeconds;
    const { events, emit } = recorder();
    run(s, 0.1, { emit });
    expect(s.run.lost).toBe(-1);
    expect(s.stats.landingsBlocked).toBe(1);
    const blocked = events.find((e) => e.type === 'landingBlocked') as { loot: number };
    expect(blocked.loot / expected).toBeCloseTo(1, 1);
  });

  it('turn around when every saucer was bonked, on Attack too', () => {
    const s = afterVenus();
    warnOfLanding(s);
    const { events, emit } = recorder();
    expect(s.run.saucers).toEqual(Array(invaders!.saucers).fill(invaders!.saucerBonks));
    expect(fromCode(toCode(s)).run.saucers).toEqual(s.run.saucers);
    for (let i = 0; i < invaders!.saucers; i++) for (let k = 0; k < invaders!.saucerBonks; k++) expect(hitSaucer(s, i, emit)).toBe(true);
    expect(hitSaucer(s, 0, emit)).toBe(false);
    expect(events.map((e) => e.type)).toEqual(['saucerDown', 'saucerDown', 'saucerDown', 'landingBlocked']);
    run(s, invaders!.warnSeconds + 1);
    expect(s.run.lost).toBe(-1);
    expect(s.stats.landingsBlocked).toBe(1);
  });

  it('go home when the last world falls while they are on their way', () => {
    const s = afterVenus();
    warnOfLanding(s);
    s.run.stanceBefore = 'attack';
    s.run.stance = 'defend';
    s.run.conquered = numbers.territoryHealth.length;
    run(s, 0.2);
    expect(s.run).toMatchObject({ landingLeft: 0, landingOn: -1, saucers: [], stance: 'attack', stanceBefore: '' });
    expect(s.stats.landingsBlocked).toBe(0);
  });

  it('send one to look around before the first capital, and it never takes anything', () => {
    const s = afterVenus((x) => { x.run.conquered = 1; x.run.scoutIn = 0.1; x.run.owned.fill(0); });
    const { events, emit } = recorder();
    run(s, 0.3, { emit });
    expect(events.map((e) => e.type)).toContain('scoutCame');
    run(s, invaders!.scouts.staySeconds, { emit });
    expect(events.map((e) => e.type)).toContain('scoutLeft');
    expect(s.run.lost).toBe(-1);
    s.run.owned[2] = 20;
    sendScout(s);
    const before = s.run.loot;
    for (let i = 0; i < invaders!.scouts.bonks; i++) hitSaucer(s, 0);
    expect(s.run.loot - before).toBeCloseTo(might(s) * invaders!.scouts.giftIncomeSeconds, 6);
    expect(s.run.saucers).toEqual([]);
    expect(s.stats.landingsBlocked).toBe(0);
  });

  it('a save from before saucers gets them while somebody is on the way', () => {
    const s = afterVenus();
    warnOfLanding(s);
    s.run.saucers = [];
    expect(fromCode(toCode(s)).run.saucers).toHaveLength(invaders!.saucers);
  });

  it('meet Auto-Defend, which switches and switches back, unless the player chose', () => {
    const s = afterVenus((x) => (x.progress.medalsEarned = 100));
    buyPerk(s, 'autoDefend');
    setStance(s, 'loot');
    warnOfLanding(s);
    expect(s.run.stance).toBe('defend');
    s.run.landingLeft = 0.05;
    run(s, 0.1);
    expect(s.stats.landingsBlocked).toBe(1);
    expect(s.run.stance).toBe('loot');
    warnOfLanding(s);
    setStance(s, 'attack');
    s.run.landingLeft = 0.05;
    run(s, 0.1);
    expect(s.run.stance).toBe('attack');
  });

  it('make stances matter exactly as much as the cards say', () => {
    const measure = (stance: 'attack' | 'defend' | 'loot'): [number, number] => {
      const s = afterVenus();
      setStance(s, stance);
      return [might(s), might(s) * conquestMult(s)];
    };
    const none = afterVenus((s) => (s.progress.unlocked.stance = false));
    expect(stanceOf(none)).toBeNull();
    const base = might(none);
    for (const [stance, loot, damage] of [['attack', 1, 1.25], ['defend', 1, 0.75], ['loot', 1.25, 0.75]] as const) {
      const [gotLoot, gotDamage] = measure(stance);
      expect(gotLoot / base).toBeCloseTo(loot);
      expect(gotDamage / (base * conquestMult(none))).toBeCloseTo(damage);
    }
  });
});

describe('travel', () => {
  it('opens once Earth is done, starts from zero, and keeps what belongs to the player', () => {
    const s = ownerOfEarth();
    expect(openLevels(newGame(1))).toEqual(['earth']);
    expect(newLevelWaiting(s)).toBe('solar');
    const { settings, stats } = s;
    expect(travel(s, 'solar', HOUR)).toBeNull();
    expect(s.levelId).toBe('solar');
    expect(s.run).toMatchObject({ loot: 0, conquered: 0 });
    expect(s.progress).toMatchObject({ medalsEarned: 0, perks: [], prestiges: 0 });
    expect(s.progress.notesDone.recruit).toBe(true);
    expect(s.achievements).toContain('gooseChase');
    expect(s.settings).toBe(settings);
    expect(s.stats).toBe(stats);
    expect(newLevelWaiting(s)).toBeNull();
    expect(openLevels(s)).toEqual(['earth', 'solar']);
  });

  it('gives Earth the time it missed, once, up to the normal limit', () => {
    const s = ownerOfEarth();
    travel(s, 'solar', 0);
    const loot = s.parked.earth.run.loot;
    const { playTime } = s.stats;
    const report = travel(s, 'earth', 10 * HOUR)!;
    expect(report.secondsWorked).toBe(RULES.offline.baseHours * 3600);
    expect(s.run.loot).toBeGreaterThan(loot);
    expect(s.run.conquered).toBe(25);
    expect(s.stats.playTime).toBe(playTime);
    expect(s.parked.solar).toBeDefined();
    expect(s.parked.earth).toBeUndefined();
  });

  it('refuses places nobody has opened', () => {
    const s = newGame(1);
    expect(travel(s, 'solar', 0)).toBeNull();
    expect(s.levelId).toBe('earth');
  });

  it('counts one family across all levels', () => {
    const s = ownerOfEarth();
    expect(generationOf(s)).toBe(2);
    travel(s, 'solar', 0);
    expect(generationOf(s)).toBe(2);
    s.run.earned = 1e7;
    expect(prestige(s, 'trampoline', rngFor(s))).toBeGreaterThan(0);
    expect(wholeFamily(s).map((a) => a.generation)).toEqual([1, 2]);
  });

  it('survives a save, with both levels in it, and checks both', () => {
    const s = ownerOfEarth();
    travel(s, 'solar', 1000);
    s.run.conquered = 5;
    s.run.lost = 4;
    s.run.stance = 'loot';
    const back = fromCode(toCode(s));
    expect(back).toEqual(s);
    const damaged = structuredClone(s);
    damaged.parked.earth.run.conquered = 99;
    expect(() => fromCode(toCode(damaged))).toThrow();
  });
});
