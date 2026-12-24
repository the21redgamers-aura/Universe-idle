import { describe, expect, it } from 'vitest';
import { CHOICES, DAY_OFF } from '../src/data/ending.ts';
import { LEVELS } from '../src/data/levels/index.ts';
import { MULTIVERSE } from '../src/data/levels/multiverse.ts';
import { PENS } from '../src/data/pens.ts';
import { RULES } from '../src/data/rules.ts';
import { HANDS } from '../src/data/types.ts';
import { arriveAtTarget, bonk, dealDamage, prestige, ruleNotebook, startSiege, throwHand, turnedPage } from '../src/engine/actions.ts';
import { bonkValue, capitalsTaken, conquestMult, conquestOrder, currentTarget, enemyHand, fullWall, globalMult, handOf, levelIsDone, might } from '../src/engine/formulas.ts';
import { beaterOf, guards, handsAreOn, throwMult, throwsAt, winMult } from '../src/engine/guards.ts';
import { rngFor } from '../src/engine/rng.ts';
import { fromCode, toCode } from '../src/engine/save.ts';
import { newGame, newProgress, type Ancestor, type GameState } from '../src/engine/state.ts';
import { tick } from '../src/engine/tick.ts';
import { travel } from '../src/engine/travel.ts';
import { bestHint } from '../src/ui/hint.ts';
import { recorder } from './helpers.ts';

const places = MULTIVERSE.continents.flatMap((c) => c.territories);
const COUNT = places.length;
const N = MULTIVERSE.numbers;
const ancestor = (generation: number, more: Partial<Ancestor> = {}): Ancestor => ({ generation, seed: generation * 101, medals: 10, territories: 5, seconds: 1000, bonks: 500, ...more });

function visitor(conquered: number, family: Ancestor[] = []): GameState {
  const s = newGame(5, 0, 'multiverse');
  s.progress.family = family;
  s.run.owned = s.run.owned.map((_, i) => (i < 5 ? 40 : 0));
  s.run.conquered = conquered;
  tick(s, 0.01, rngFor(s));
  return s;
}

describe('the Multiverse', () => {
  it('lines up its lists', () => {
    const { numbers } = MULTIVERSE;
    for (const list of [numbers.weaponBaseCost, numbers.weaponOutput, MULTIVERSE.weapons, MULTIVERSE.captainLines]) expect(list).toHaveLength(10);
    for (const weapon of MULTIVERSE.weapons) expect(weapon.upgrades).toHaveLength(6);
    expect(MULTIVERSE.teamUpNames).toHaveLength(numbers.teamUps.length);
    expect(MULTIVERSE.bonkUpgradeNames).toHaveLength(numbers.bonkUpgradeCosts.length);
    expect(MULTIVERSE.armyUpgradeNames).toHaveLength(numbers.armyUpgradeCosts.length);
    expect(places).toHaveLength(numbers.territoryHealth.length);
    places.forEach((place, i) => expect(Boolean(place.wall)).toBe(numbers.capitals.includes(i)));
  });

  it('comes after the Universe and is the last one', () => {
    expect(LEVELS.universe.next).toBe('multiverse');
    expect(MULTIVERSE.next).toBeUndefined();
  });
});

describe('the Guys who guard the pages', () => {
  it('are your own family, newest first, and the first Guy on page one', () => {
    const family = Array.from({ length: 30 }, (_, i) => ancestor(i + 1));
    const list = guards(visitor(1, family));
    expect(list).toHaveLength(COUNT);
    expect(list[0].generation).toBe(30);
    expect(list[COUNT - 1].generation).toBe(1);
    expect(list.some((g) => g.stranger)).toBe(false);
    const order = list.map((g) => g.generation);
    expect(order).toEqual([...order].sort((a, b) => b - a));
    expect(new Set(order).size).toBe(COUNT);
  });

  it('come from every level the family has been to', () => {
    const s = newGame(5, 0);
    s.progress.family = [ancestor(1), ancestor(2)];
    s.progress.prestiges = 2;
    for (const id of ['solar', 'galaxy', 'universe', 'multiverse']) {
      s.progress.unlocked.world = true;
      travel(s, id, 0);
    }
    expect(s.levelId).toBe('multiverse');
    expect(guards(s).slice(-2).map((g) => g.generation)).toEqual([2, 1]);
  });

  it('get help from strangers when the family is small, always the same ones', () => {
    const list = guards(visitor(1, [ancestor(1), ancestor(2)]));
    expect(list.filter((g) => g.stranger)).toHaveLength(COUNT - 2);
    expect(guards(visitor(1, [ancestor(1), ancestor(2)]))).toEqual(list);
    expect(guards(visitor(1))[COUNT - 1].generation).toBe(1);
  });

  it('like the hand that fits how they played, and the first one only has a rock', () => {
    const family = [ancestor(1), ...Array.from({ length: 8 }, (_, i) => ancestor(i + 2)),
      ancestor(10, { bonks: 90000 }), ancestor(11, { medals: 5000 }), ancestor(12, { seconds: 100, bonks: 1 })];
    const list = guards(visitor(1, family));
    expect(list.slice(0, 3).map((g) => g.favorite)).toEqual(['scissors', 'paper', 'rock']);
    expect(throwsAt(visitor(1, family), COUNT - 1)).toEqual(['rock', 'rock', 'rock']);
  });
});

describe('rock, paper, scissors', () => {
  it('starts after the first page', () => {
    expect(handsAreOn(visitor(0))).toBe(false);
    expect(enemyHand(visitor(0))).toBe(null);
    expect(handsAreOn(visitor(1))).toBe(true);
    expect(enemyHand(newGame(5, 0))).toBe(null);
  });

  it('wins, ties and loses the way everybody knows', () => {
    expect([beaterOf('rock'), beaterOf('paper'), beaterOf('scissors')]).toEqual(['paper', 'scissors', 'rock']);
    const s = visitor(1);
    const theirs = enemyHand(s)!;
    const damage = HANDS.map((hand) => { throwHand(s, hand); return conquestMult(s); });
    const at = (hand: string): number => damage[HANDS.indexOf(hand as 'rock')];
    expect(at(beaterOf(theirs)) / at(theirs)).toBeCloseTo(1.5, 6);
    expect(at(beaterOf(beaterOf(theirs))) / at(theirs)).toBeCloseTo(0.7, 6);
  });

  it('they change their hand twice in every fight', () => {
    const s = visitor(1);
    const { health } = currentTarget(s)!;
    const seen = [0, 0.4, 0.8].map((done) => { s.run.territoryDamage = health * done; return enemyHand(s); });
    expect(seen).toEqual(throwsAt(s, 1));
    expect(seen[0]).toBe(seen[2]);
    expect(seen[0]).not.toBe(seen[1]);
  });

  it('counts the whole siege before it starts, and the hand of the moment during it', () => {
    const s = visitor(3);
    s.run.wall = fullWall(s);
    const throws = throwsAt(s, 3);
    throwHand(s, beaterOf(throws[0]));
    const before = conquestMult(s);
    expect(startSiege(s)).toBe(true);
    let sum = 0;
    for (const part of [1, 0.6, 0.3]) {
      s.run.siege!.left = s.run.siege!.total * part;
      sum += conquestMult(s);
    }
    expect(sum / 3).toBeCloseTo(before, 6);
  });

  it('every beaten Guy teaches his favorite hand, for good', () => {
    const s = visitor(1);
    const { favorite } = guards(s)[1];
    const i = HANDS.indexOf(favorite);
    const before = winMult(s, favorite);
    const had = s.progress.lessons[i];
    dealDamage(s, currentTarget(s)!.health);
    expect(s.run.conquered).toBe(2);
    expect(s.progress.lessons[i]).toBe(had + 1);
    expect(winMult(s, favorite) - before).toBeCloseTo(MULTIVERSE.hands!.perLesson, 9);
    s.run.earned = 1e15;
    prestige(s, 'paperClip', rngFor(s));
    expect(s.progress.lessons[i]).toBe(had + 1);
    s.progress.lessons = [9999, 0, 0];
    expect(winMult(s, 'rock')).toBeCloseTo(2, 9);
  });

  it('plays by itself with Muscle Memory, until that is switched off', () => {
    const s = visitor(1);
    s.progress.perks.push('muscleMemory');
    expect(handOf(s)).toBe(beaterOf(enemyHand(s)!));
    s.settings.autoHand = false;
    throwHand(s, enemyHand(s)!);
    expect(throwMult(s, handOf(s), enemyHand(s)!)).toBe(1);
  });

  it('is in the hint', () => {
    const s = visitor(1);
    throwHand(s, enemyHand(s)!);
    expect(bestHint(s).point).toEqual(['.hands']);
    throwHand(s, beaterOf(enemyHand(s)!));
    expect(bestHint(s).point).not.toEqual(['.hands']);
  });
});

describe('the end', () => {
  const winner = (): GameState => visitor(COUNT, [ancestor(1)]);

  it('opens when the last page falls', () => {
    const s = winner();
    expect(levelIsDone(s)).toBe(true);
    expect(s.progress.unlocked.world).toBe(true);
    expect(currentTarget(s)).toBe(null);
  });

  it('ruling goes on without an end, each page tougher, with a wall where it always was', () => {
    const early = visitor(5);
    expect(ruleNotebook(early)).toBe(false);
    const s = winner();
    expect(ruleNotebook(s)).toBe(true);
    expect(ruleNotebook(s)).toBe(false);
    expect(levelIsDone(s)).toBe(false);
    const last = MULTIVERSE.numbers.territoryHealth[COUNT - 1];
    expect(currentTarget(s)).toMatchObject({ name: 'Page 13', position: COUNT, capital: false, health: last * RULES.endings.pageStep });
    s.run.conquered = COUNT * 2 + 3;
    expect(currentTarget(s)).toMatchObject({ name: 'Page 28', capital: true, wall: places[3].wall });
    expect(capitalsTaken(s)).toBe(6);
    expect(conquestOrder(s)).toHaveLength(COUNT * 3);
    expect(fullWall(s)).toBeGreaterThan(0);
    expect(enemyHand(s)).not.toBe(null);
  });

  it('remembers the best time of the last page, not of page 24', () => {
    const s = visitor(COUNT - 1);
    ruleNotebook(s);
    s.run.time = 777;
    s.run.wall = 1;
    startSiege(s);
    for (let i = 0; i < 400 && s.run.conquered < COUNT; i++) tick(s, 0.1, rngFor(s));
    expect(s.progress.fastest).toBeGreaterThanOrEqual(777);
    const { fastest } = s.progress;
    s.progress.endless = true;
    s.run.conquered = COUNT * 2 - 2;
    dealDamage(s, currentTarget(s)!.health);
    expect(s.progress.fastest).toBe(fastest);
  });

  it('a save keeps page 40, the lessons and the endings, and refuses nonsense', () => {
    const s = winner();
    ruleNotebook(s);
    s.run.conquered = 40;
    s.endings = ['rule', 'free'];
    s.pages = 2;
    s.pen = 'green';
    s.progress.lessons = [3, 4, 5];
    const back = fromCode(toCode(s));
    expect(back.run.conquered).toBe(40);
    expect(back).toMatchObject({ endings: ['rule', 'free'], pages: 2, pen: 'green' });
    expect(back.progress.lessons).toEqual([3, 4, 5]);
    s.progress.endless = false;
    expect(() => fromCode(toCode(s))).toThrow();
    s.progress.endless = true;
    s.pages = -1;
    expect(() => fromCode(toCode(s))).toThrow();
  });

  it('pages without an end make the numbers huge, and never break them', () => {
    const { lastPage, newPageLoot, biggest } = RULES.endings;
    const s = winner();
    ruleNotebook(s);
    const before = globalMult(s);
    s.progress.recordTerritories = COUNT + 3;
    expect(globalMult(s) / before).toBeCloseTo(newPageLoot ** 3, 6);
    // The strongest family there can be, on the last pages.
    s.progress.recordTerritories = lastPage;
    s.progress.medalsEarned = 1e90;
    s.progress.training = s.progress.training.map(() => 500);
    s.run.owned = s.run.owned.map(() => 5000);
    s.run.bonkUpgrades = N.bonkUpgradeCosts.length;
    s.run.conquered = lastPage - 6;
    arriveAtTarget(s);
    expect(currentTarget(s)!.health).toBeGreaterThan(1e280);
    expect(currentTarget(s)!.health).toBeLessThan(1e300);
    for (let i = 0; i < 1200; i++) {
      startSiege(s);
      bonk(s);
      tick(s, 1, rngFor(s));
    }
    expect(s.run.conquered).toBe(lastPage);
    expect(currentTarget(s)).toBe(null);
    for (const value of [s.run.loot, s.run.earned, s.stats.lootEver, might(s), bonkValue(s)]) {
      expect(value).toBeGreaterThan(1e200);
      expect(value).toBeLessThanOrEqual(biggest);
    }
    expect(fromCode(toCode(s)).run.conquered).toBe(lastPage);
  });

  it('a save from before the Multiverse still opens', () => {
    const s = newGame(5, 0, 'universe');
    const old = JSON.parse(JSON.stringify(s)) as Record<string, Record<string, unknown>>;
    for (const key of ['endings', 'pages', 'pen']) delete old[key];
    delete old.run.hand;
    delete old.progress.lessons;
    delete old.progress.endless;
    delete old.settings.autoHand;
    const back = fromCode(toCode(old as unknown as GameState));
    expect(back).toMatchObject({ endings: [], pages: 0, pen: '' });
    expect(back.progress.lessons).toEqual([0, 0, 0]);
    expect(back.run.hand).toBe('rock');
  });

  it('turning the page starts on Earth, keeps the achievements, and makes loot 2x each time', () => {
    const s = winner();
    s.achievements = ['firstBonk', 'pageOneTaken'];
    s.endings = ['turn'];
    s.settings.volume = 0.3;
    const next = turnedPage(s, 77, 1000, 'purple');
    expect(next).toMatchObject({ levelId: 'earth', pages: 1, pen: 'purple', endings: ['turn'], achievements: ['firstBonk', 'pageOneTaken'], parked: {} });
    expect(next.settings.volume).toBe(0.3);
    expect(next.progress.family).toEqual(newProgress(LEVELS.earth, 1).family);
    expect(next.run.conquered).toBe(0);
    next.run.owned[0] = 10;
    const one = might(next);
    next.pages = 2;
    expect(might(next) / one).toBeCloseTo(RULES.endings.pageLoot, 6);
    expect(fromCode(toCode(next)).pages).toBe(2);
  });

  it('gives an achievement for every ending, once it was chosen', () => {
    const s = winner();
    s.endings = ['free'];
    const { events, emit } = recorder();
    for (let i = 0; i < 30; i++) tick(s, 0.1, rngFor(s), { emit });
    const got = events.flatMap((e) => (e.type === 'achieved' ? [e.id] : [])).concat(s.achievements);
    expect(got).toContain('dayOff');
    expect(got).not.toContain('theRuler');
    expect(got).not.toContain('freshPage');
  });
});

describe('the credits and the pens', () => {
  it('give every captain a day off', () => {
    for (const { id, weapons } of Object.values(LEVELS)) expect(DAY_OFF[id], id).toHaveLength(weapons.length);
    expect(Object.keys(CHOICES)).toHaveLength(3);
  });

  it('can be read on every paper', () => {
    const light = (hex: string): number => {
      const [r, g, b] = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255).map((c) => (c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4));
      return 0.2126 * r + 0.7152 * g + 0.0722 * b;
    };
    const contrast = (a: string, b: string): number => (Math.max(light(a), light(b)) + 0.05) / (Math.min(light(a), light(b)) + 0.05);
    for (const pen of PENS.filter((p) => p.onLight)) {
      for (const paper of ['#fdfdfb', '#ecdcbc']) expect(contrast(pen.onLight, paper), `${pen.id} on ${paper}`).toBeGreaterThan(4.5);
      for (const paper of ['#25322c', '#16171c', '#231a38', '#12346b']) expect(contrast(pen.onDark, paper), `${pen.id} on ${paper}`).toBeGreaterThan(4.5);
    }
  });
});
