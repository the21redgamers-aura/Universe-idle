import { describe, expect, it } from 'vitest';
import { LEVELS } from '../src/data/levels/index.ts';
import { SPECIALTIES, SPECIALTY_BONUS } from '../src/data/specialties.ts';
import { capture, findRelics } from '../src/engine/actions.ts';
import { conquestOrder, currentTarget } from '../src/engine/formulas.ts';
import { fromCode, toCode } from '../src/engine/save.ts';
import { attackNext, choices, specialtyMult, specialtyOf } from '../src/engine/specialties.ts';
import { travel } from '../src/engine/travel.ts';
import { levelOf, newGame, type GameState } from '../src/engine/state.ts';
import { game } from './helpers.ts';

const at = (conquered: number): GameState => game((s) => {
  s.run.conquered = conquered;
  s.progress.firstCapitalDone = true;
});
const names = (s: GameState): string[] => choices(s).map(({ id }) => id);

describe('which place is next', () => {
  it('is your choice between two capitals, once the first capital fell', () => {
    const s = at(4);
    expect(names(s)).toEqual(['egypt', 'kenya', 'madagascar']);
    s.progress.firstCapitalDone = false;
    expect(choices(s)).toEqual([]);
    expect(attackNext(s, 'kenya')).toBe(false);
    s.progress.firstCapitalDone = true;
    s.run.conquered = 7;
    expect(choices(s)).toEqual([]);
  });

  it('changes the place and nothing else', () => {
    const s = at(4);
    s.run.territoryDamage = 123;
    const health = conquestOrder(s).map((place) => place.health);
    const walls = conquestOrder(s).filter(({ capital }) => capital).map(({ id }) => id);
    expect(attackNext(s, 'madagascar')).toBe(true);
    expect(currentTarget(s)!.id).toBe('madagascar');
    expect(names(s)).toEqual(['madagascar', 'egypt', 'kenya']);
    expect(s.run.territoryDamage).toBe(123);
    expect(conquestOrder(s).map((place) => place.health)).toEqual(health);
    expect(conquestOrder(s).filter(({ capital }) => capital).map(({ id }) => id)).toEqual(walls);
    expect(attackNext(s, 'madagascar')).toBe(false);
    expect(attackNext(s, 'southAfrica')).toBe(false);
    expect(attackNext(s, 'italy')).toBe(false);
    capture(s, 'army');
    expect(names(s)).toEqual(['egypt', 'kenya']);
    expect(attackNext(s, 'madagascar')).toBe(false);
  });

  it('gives the bonus of what you hold, not of what is lost', () => {
    const s = at(4);
    const before = specialtyMult(s, 'moves');
    attackNext(s, 'madagascar');
    capture(s, 'army');
    expect(specialtyMult(s, 'moves')).toBeCloseTo(before + SPECIALTY_BONUS.moves);
    s.run.rebels = 4;
    expect(specialtyMult(s, 'moves')).toBeCloseTo(before);
  });

  it('survives a save, and a wrong order is thrown away', () => {
    const s = at(4);
    attackNext(s, 'kenya');
    expect(fromCode(toCode(s)).run.order).toEqual(s.run.order);
    [s.run.order[4], s.run.order[7]] = [s.run.order[7], s.run.order[4]];
    expect(fromCode(toCode(s)).run.order).toEqual([]);
    const old = at(4);
    delete (old.run as Partial<typeof old.run>).order;
    expect(fromCode(toCode(old)).run.order).toEqual([]);
  });

  it('gives the relic of the place that was taken', () => {
    const s = newGame(1);
    while (s.levelId !== 'universe') {
      s.progress.unlocked.world = true;
      travel(s, levelOf(s).next!, 0);
    }
    s.progress.firstCapitalDone = true;
    attackNext(s, 'waitingRoom');
    capture(s, 'army');
    findRelics(s);
    expect(s.progress.relics).toEqual(['waitingRoom']);
  });
});

describe('what places are good at', () => {
  it('is known for every normal place, and different inside every group', () => {
    for (const level of Object.values(LEVELS)) {
      const all = level.starts[0].continentOrder.flatMap((id) => level.continents.find((c) => c.id === id)!.territories);
      let group: unknown[] = [];
      for (const place of all) {
        if (place.wall) {
          expect(SPECIALTIES[place.id], place.id).toBeUndefined();
          expect(new Set(group).size).toBe(group.length);
          group = [];
        } else {
          expect(specialtyOf(place.id), place.id).toBeDefined();
          group.push(specialtyOf(place.id));
        }
      }
    }
  });
});
