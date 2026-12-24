import { specialtyMult } from '../src/engine/specialties.ts';
import { describe, expect, it } from 'vitest';
import { UNIVERSE } from '../src/data/levels/universe.ts';
import { carryRelic, prestige, startSiege } from '../src/engine/actions.ts';
import {
  bestRelics, bonkValue, captainMult, conquestMult, currentTarget, fullWall, globalMult, might, mightGain, perkTotals, pockets, strengthWith, strongestWeapon, teamUpPercent, unitGains, unitMight, weaponMight,
} from '../src/engine/formulas.ts';
import { rngFor } from '../src/engine/rng.ts';
import { fromCode, toCode } from '../src/engine/save.ts';
import { newGame, type GameState } from '../src/engine/state.ts';
import { tick } from '../src/engine/tick.ts';
import { recorder } from './helpers.ts';

const places = UNIVERSE.continents.flatMap((c) => c.territories);
const relics = UNIVERSE.relics!;

function visitor(conquered: number, carried?: string[]): GameState {
  const s = newGame(5, 0, 'universe');
  s.run.owned = s.run.owned.map((_, i) => (i < 6 ? 40 : 0));
  s.run.conquered = conquered;
  tick(s, 0.01, rngFor(s));
  if (carried) s.progress.carried = carried;
  return s;
}
/** Might with this relic, divided by might with empty pockets. */
const effect = (place: string, change: (s: GameState) => void = () => {}): number => {
  const s = visitor(12, []);
  s.run.conquered = 11;
  change(s);
  const before = might(s);
  s.progress.carried = [place];
  return might(s) / before;
};

describe('the Universe', () => {
  it('lines up its lists', () => {
    const { numbers } = UNIVERSE;
    for (const list of [numbers.weaponBaseCost, numbers.weaponOutput, UNIVERSE.weapons, UNIVERSE.captainLines]) expect(list).toHaveLength(10);
    for (const weapon of UNIVERSE.weapons) expect(weapon.upgrades).toHaveLength(6);
    expect(UNIVERSE.teamUpNames).toHaveLength(numbers.teamUps.length);
    expect(UNIVERSE.bonkUpgradeNames).toHaveLength(numbers.bonkUpgradeCosts.length);
    expect(UNIVERSE.armyUpgradeNames).toHaveLength(numbers.armyUpgradeCosts.length);
    expect(places).toHaveLength(numbers.territoryHealth.length);
    expect(relics.map((r) => r.place)).toEqual(places.map((p) => p.id));
    places.forEach((place, i) => expect(Boolean(place.wall)).toBe(numbers.capitals.includes(i)));
  });
});

describe('relics', () => {
  it('are found once in every place, fill the pockets, and stay when Guy retires', () => {
    const s = visitor(0);
    const { events, emit } = recorder();
    s.run.conquered = 5;
    for (let i = 0; i < 5; i++) tick(s, 0.1, rngFor(s), { emit });
    expect(events.filter((e) => e.type === 'relicFound')).toHaveLength(5);
    expect(s.progress.carried).toEqual(['bigEmpty', 'sockCluster', 'waitingRoom']);
    s.run.earned = 1e15;
    prestige(s, 'wrongDoor', rngFor(s));
    expect(s.progress.relics).toHaveLength(5);
    expect(s.progress.carried).toHaveLength(3);
  });

  it('swap with the one carried the longest, and never during a siege', () => {
    const s = visitor(7);
    expect(carryRelic(s, 'landlordOffice')).toBe(false);
    expect(carryRelic(s, 'frontDesk')).toBe(true);
    expect(s.progress.carried).toEqual(['sockCluster', 'waitingRoom', 'frontDesk']);
    expect(carryRelic(s, 'waitingRoom')).toBe(true);
    expect(s.progress.carried).toEqual(['sockCluster', 'frontDesk']);
    s.run.wall = fullWall(s);
    expect(startSiege(s)).toBe(true);
    expect(carryRelic(s, 'waitingRoom')).toBe(false);
  });

  it('do exactly what they say', () => {
    const only = (count: number) => (s: GameState): void => { s.run.owned = s.run.owned.map((_, i) => (i < count ? 40 : 0)); };
    expect(effect('bigEmpty', only(3))).toBeCloseTo(4, 6);
    expect(effect('waitingRoom', (s) => { s.run.captains = s.run.captains.map(() => true); })).toBeCloseTo(1.75 / 1.25, 6);
    expect(effect('upsideDown')).toBeCloseTo(1.4, 6);
    expect(effect('cloudStorage')).toBeCloseTo(1.24, 6);
    expect(effect('spareUniverse')).toBeCloseTo(1, 6);
    expect(effect('spareUniverse', (s) => { s.run.owned = s.run.owned.map(() => 100); })).toBeCloseTo(1.5, 6);
    expect(effect('theEdge', only(1))).toBeCloseTo(1.7, 6);
    expect(effect('landlordOffice')).toBeCloseTo(1.6, 6);
    // Team-up 1 joins weapon 0 and 4: 40 pebbles are worth +40%, then +80%.
    const s = visitor(12, []);
    s.run.teamUps[0] = true;
    const before = unitMight(s, 4);
    s.progress.carried = ['sockCluster'];
    expect(unitMight(s, 4) / before).toBeCloseTo(1.8 / 1.4, 6);
    expect(teamUpPercent(s)).toBe(2);
  });

  it('change walls, bonks, drops and Moves', () => {
    const wall = visitor(12, []);
    wall.run.conquered = 11;
    const before = conquestMult(wall);
    wall.progress.carried = ['frontDesk'];
    expect(conquestMult(wall) / before).toBeCloseTo(2, 6);
    wall.run.conquered = 10;
    const bonk = bonkValue(wall);
    wall.progress.carried = ['echoCanyon'];
    expect(bonkValue(wall) - bonk).toBeCloseTo(0.08 * might(wall) * specialtyMult(wall, 'bonk'), 4);
    wall.progress.carried = ['bigCouch', 'lastTuesday'];
    expect(perkTotals(wall)).toMatchObject({ dropRateMult: 1.5, crateMult: 1.5, moveRestMult: 0.6 });
    expect(captainMult(wall)).toBe(1.25);
  });

  it('keep the parts and the sum of the army the same', () => {
    const s = visitor(12, ['theEdge', 'cloudStorage', 'spareUniverse']);
    s.run.owned[2] = 120;
    const sum = s.run.owned.reduce((total, _, i) => total + weaponMight(s, i), 0) * globalMult(s);
    expect(might(s)).toBeCloseTo(sum, 6);
    const i = strongestWeapon(s);
    expect(unitGains(s)[i]).toBeCloseTo(mightGain(s, i), 4);
  });

  it('are packed well by the hint: walls want the stamp', () => {
    const s = visitor(12, []);
    s.run.conquered = 11;
    expect(currentTarget(s)!.capital).toBe(true);
    expect(bestRelics(s)).toHaveLength(3);
    expect(bestRelics(s)).toContain('frontDesk');
    expect(strengthWith(s, bestRelics(s))).toBeGreaterThan(strengthWith(s, ['waitingRoom', 'echoCanyon', 'upsideDown']));
    expect(s.progress.carried).toEqual([]);
    s.run.conquered = 10;
    expect(bestRelics(s)).not.toContain('frontDesk');
  });

  it('fit in a fourth pocket, and only there', () => {
    const s = visitor(12);
    expect(pockets(s)).toBe(3);
    s.progress.perks.push('fourthPocket');
    expect(pockets(s)).toBe(4);
    carryRelic(s, 'theEdge');
    expect(s.progress.carried).toHaveLength(4);
    expect(fromCode(toCode(s)).progress.carried).toEqual(s.progress.carried);
    s.progress.perks = [];
    expect(fromCode(toCode(s)).progress.carried).toHaveLength(3);
  });

  it('ignore relics that do not exist in a save', () => {
    const s = visitor(2);
    s.progress.relics.push('moon', 'bigEmpty');
    s.progress.carried = ['moon', 'bigEmpty', 'bigEmpty'];
    const back = fromCode(toCode(s));
    expect(back.progress.relics).toEqual(['bigEmpty', 'sockCluster']);
    expect(back.progress.carried).toEqual(['bigEmpty']);
  });
});
