import { describe, expect, it } from 'vitest';
import { SOUVENIRS } from '../src/data/souvenirs.ts';
import { arriveAtTarget } from '../src/engine/actions.ts';
import { bonkValue, conquestMult, lootPerSec } from '../src/engine/formulas.ts';
import { raidGift } from '../src/engine/raids.ts';
import { fromCode, toCode } from '../src/engine/save.ts';
import { souvenirShelf, souvenirsDue, takeSouvenir } from '../src/engine/souvenirs.ts';
import { game, N } from './helpers.ts';

const after = (capitals: number, change: Parameters<typeof game>[0] = () => {}) => game((s) => {
  s.run.conquered = capitals === 0 ? 0 : N.capitals[capitals - 1] + 1;
  s.run.owned[0] = 40;
  s.progress.firstCapitalDone = true;
  arriveAtTarget(s);
  change(s);
});

describe('souvenirs', () => {
  it('gives one choice of three for every capital', () => {
    expect(souvenirsDue(after(0))).toBe(0);
    expect(souvenirShelf(after(0))).toEqual([]);
    const s = after(2);
    expect(souvenirsDue(s)).toBe(2);
    const shelf = souvenirShelf(s);
    expect(new Set(shelf).size).toBe(3);
    expect(shelf.some(({ loot, fight }) => loot || fight)).toBe(true);
    expect(souvenirShelf(s)).toEqual(shelf);
    expect(takeSouvenir(s, SOUVENIRS.find((one) => !shelf.includes(one))!.id)).toBe(false);
    expect(takeSouvenir(s, shelf[1].id)).toBe(true);
    expect(souvenirShelf(s)).not.toContain(shelf[1]);
    expect(takeSouvenir(s, souvenirShelf(s)[0].id)).toBe(true);
    expect(souvenirsDue(s)).toBe(0);
  });

  it('does what each one says', () => {
    const plain = after(1);
    const holding = (id: string) => after(1, (s) => s.run.souvenirs.push(id));
    expect(lootPerSec(holding('magnet')) / lootPerSec(plain)).toBeCloseTo(1.15);
    expect(conquestMult(holding('boots')) / conquestMult(plain)).toBeCloseTo(1.25);
    expect(bonkValue(holding('snowGlobe')) / bonkValue(plain)).toBeCloseTo(2);
    expect(raidGift(holding('lunchbox')) / raidGift(plain)).toBeCloseTo(1.6);
    for (const { id, name, text, joke, ...effects } of SOUVENIRS) {
      expect(joke.length, name).toBeGreaterThan(10);
      expect(Object.keys(effects).length, id).toBeGreaterThan(0);
      for (const mult of Object.values(effects)) expect(text, id).toContain(`${mult}x`);
    }
  });

  it('survives a save, without extra or made-up ones', () => {
    const s = after(1, (one) => one.run.souvenirs.push('boots'));
    expect(fromCode(toCode(s)).run.souvenirs).toEqual(['boots']);
    s.run.souvenirs = ['nonsense', 'boots', 'boots', 'magnet'];
    expect(fromCode(toCode(s)).run.souvenirs).toEqual(['boots']);
  });
});
