import { describe, expect, it } from 'vitest';
import { GALAXY } from '../src/data/levels/galaxy.ts';
import type { Bonus } from '../src/data/types.ts';
import { chooseStar, forgetAll, prestige, startSiege, study, useMove } from '../src/engine/actions.ts';
import { bonkValue, globalMult, ideasFound, ideasLeft, nextTopic, perkTotals, siegeSeconds, topics, weaponCost } from '../src/engine/formulas.ts';
import { rngFor } from '../src/engine/rng.ts';
import { fromCode, toCode } from '../src/engine/save.ts';
import { newGame, type GameState } from '../src/engine/state.ts';
import { tick } from '../src/engine/tick.ts';
import { bonusTwice } from '../src/ui/words.ts';
import { recorder } from './helpers.ts';

const places = GALAXY.continents.flatMap((c) => c.territories);

function visitor(conquered: number, change?: (s: GameState) => void): GameState {
  const s = newGame(5, 0, 'galaxy');
  s.run.owned = s.run.owned.map((_, i) => (i < 4 ? 20 : 0));
  s.run.conquered = conquered;
  change?.(s);
  tick(s, 0.01, rngFor(s));
  return s;
}

describe('the Galaxy', () => {
  it('lines up its lists', () => {
    const { numbers } = GALAXY;
    for (const list of [numbers.weaponBaseCost, numbers.weaponOutput, GALAXY.weapons, GALAXY.captainLines]) expect(list).toHaveLength(10);
    for (const weapon of GALAXY.weapons) expect(weapon.upgrades).toHaveLength(6);
    expect(GALAXY.teamUpNames).toHaveLength(numbers.teamUps.length);
    expect(GALAXY.bonkUpgradeNames).toHaveLength(numbers.bonkUpgradeCosts.length);
    expect(GALAXY.armyUpgradeNames).toHaveLength(numbers.armyUpgradeCosts.length);
    expect(places).toHaveLength(numbers.territoryHealth.length);
    expect(GALAXY.friends!.map((f) => f.place)).toEqual(places.map((p) => p.id));
    places.forEach((place, i) => expect(Boolean(place.wall)).toBe(numbers.capitals.includes(i)));
  });

  // The number a player reads has to be the number that is used.
  const shows = (text: string, bonus: Bonus): boolean => {
    const [[name, value]] = Object.entries(bonus) as [keyof Bonus, number][];
    const percent = `${Math.round(Math.abs(value - 1) * 100)}%`;
    return text.includes(percent) || text.includes(`${value}x`) || (name === 'extraSiegeSeconds' && text.includes(`${value} seconds`));
  };
  it('says what friends and topics really do', () => {
    for (const { text, effect } of [...GALAXY.friends!, ...topics(visitor(1))]) expect(shows(text, effect), text).toBe(true);
  });
});

describe('friends', () => {
  it('join with every place, once, and stay when Guy retires', () => {
    const s = visitor(0);
    const { events, emit } = recorder();
    s.run.conquered = 2;
    for (let i = 0; i < 5; i++) tick(s, 0.1, rngFor(s), { emit });
    expect(events.filter((e) => e.type === 'friendJoined')).toHaveLength(2);
    expect(s.progress.friends).toEqual(['nextDoor', 'dustLane']);
    expect(s.progress.starFriend).toBe('nextDoor');
    s.run.earned = 1e15;
    prestige(s, 'signpost', rngFor(s));
    expect(s.progress.friends).toEqual(['nextDoor', 'dustLane']);
  });

  it('count twice next to Guy, and swapping is free', () => {
    const s = visitor(3);
    const before = globalMult(s);
    expect(chooseStar(s, 'soupNebula')).toBe(true);
    expect(globalMult(s) / before).toBeCloseTo(1.08, 6);
    expect(chooseStar(s, 'theMiddle')).toBe(false);
    expect(s.progress.starFriend).toBe('soupNebula');
    const price = weaponCost(s, 0, 1);
    chooseStar(s, 'dustLane');
    expect(weaponCost(s, 0, 1)).toBeLessThan(price);
  });

  it('say what twice is', () => {
    const say = (place: string): string => bonusTwice(GALAXY.friends!.find((f) => f.place === place)!.effect);
    expect(say('planetDisco')).toBe('Bonks are 69% stronger.');
    expect(say('pillowNebula')).toBe('Moves rest 19% shorter.');
    expect(say('holeParking')).toBe('Sieges last 6 seconds longer.');
  });
});

describe('the Lab', () => {
  it('opens after the first capital and gives one Idea for a place, two for a capital', () => {
    expect(visitor(3).progress.unlocked.research).toBeUndefined();
    expect(ideasFound(visitor(3))).toBe(3);
    const s = visitor(4);
    expect(s.progress.unlocked.research).toBe(true);
    expect(ideasFound(s)).toBe(5);
  });

  it('studies one topic after another, and never more than there are Ideas for', () => {
    const s = visitor(4);
    const bonkBefore = bonkValue(s);
    expect(study(s, 0)).toBe(true);
    expect(bonkValue(s) / bonkBefore).toBeCloseTo(2, 6);
    expect(nextTopic(s, 0)!.id).toBe('soreSpots');
    expect(study(s, 0)).toBe(true);
    expect(ideasLeft(s)).toBe(2);
    expect(study(s, 0)).toBe(false);
    expect(ideasLeft(s)).toBe(2);
  });

  it('never has enough Ideas for everything', () => {
    const all = topics(visitor(4)).reduce((sum, t) => sum + t.cost, 0);
    expect(ideasFound(visitor(12, (s) => s.progress.perks.push('grant')))).toBeLessThan(all);
  });

  it('gives everything back when the board is wiped, but not in a siege', () => {
    const s = visitor(7);
    const before = perkTotals(s).conquestMult;
    study(s, 2);
    study(s, 2);
    const left = ideasLeft(s);
    expect(startSiege(s)).toBe(true);
    expect(forgetAll(s)).toBe(false);
    s.run.siege = null;
    expect(forgetAll(s)).toBe(true);
    expect(ideasLeft(s)).toBe(left + 3);
    expect(perkTotals(s).conquestMult).toBe(before);
  });

  it('starts empty for every new Guy', () => {
    const s = visitor(6, (x) => (x.run.earned = 1e15));
    study(s, 1);
    prestige(s, 'signpost', rngFor(s));
    expect(s.run.research).toEqual([]);
  });

  it('makes sieges longer and Moves rest shorter', () => {
    const s = visitor(12);
    const seconds = siegeSeconds(s);
    for (let i = 0; i < 3; i++) study(s, 2);
    expect(siegeSeconds(s)).toBe(seconds + 8);
    s.run.owned[0] = 60;
    useMove(s, 0, 1, rngFor(s));
    const rest = s.run.moves[0];
    for (let i = 0; i < 3; i++) study(s, 0);
    s.run.moves[0] = 0;
    useMove(s, 0, 1, rngFor(s));
    expect(s.run.moves[0]).toBeCloseTo(rest * 0.7, 5);
  });
});

describe('saves', () => {
  it('keep friends, the star and the blackboard', () => {
    const s = visitor(6);
    chooseStar(s, 'trafficJam');
    study(s, 1);
    const back = fromCode(toCode(s))!;
    expect(back.progress.friends).toEqual(s.progress.friends);
    expect(back.progress.starFriend).toBe('trafficJam');
    expect(back.run.research).toEqual(['biggerPockets']);
  });

  it('throw out friends and topics that do not exist', () => {
    const s = visitor(4);
    s.progress.friends = ['nextDoor', 'gregory', 'nextDoor'];
    s.progress.starFriend = 'gregory';
    s.run.research = ['betterGloves', 'freeMoney'];
    const back = fromCode(toCode(s))!;
    expect(back.progress.friends).toEqual(['nextDoor']);
    expect(back.progress.starFriend).not.toBe('gregory');
    expect(back.run.research).toEqual(['betterGloves']);
  });
});
