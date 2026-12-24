import { describe, expect, it } from 'vitest';
import { CLOTHS, HATS, SIGNS } from '../src/data/hats.ts';
import { turnedPage } from '../src/engine/actions.ts';
import { findHats, wear } from '../src/engine/hats.ts';
import { fromCode, toCode } from '../src/engine/save.ts';
import { might } from '../src/engine/formulas.ts';
import { WEAR } from '../src/ui/art/hats.ts';
import { guyArt, ourFlagArt, portraitArt, signArt } from '../src/ui/art/scene.ts';
import { game } from './helpers.ts';

describe('hats', () => {
  it('come once, for exactly what they say', () => {
    for (const { id, stat, need } of HATS) {
      const s = game();
      s.stats[stat] = need - 1;
      findHats(s);
      expect(s.hats, id).not.toContain(id);
      s.stats[stat] = need;
      findHats(s);
      findHats(s);
      expect(s.hats.filter((hat) => hat === id)).toEqual([id]);
    }
  });

  it('can only be worn when they were earned, and change no number', () => {
    const s = game((state) => { state.run.owned[0] = 30; });
    const before = might(s);
    wear(s, 'cone');
    expect(s.settings.hat).toBe('');
    s.hats.push('cone');
    wear(s, 'cone');
    expect(s.settings.hat).toBe('cone');
    expect(might(s)).toBe(before);
    wear(s, 'crown');
    expect(s.settings.hat).toBe('cone');
    wear(s, '');
    expect(s.settings.hat).toBe('');
  });

  it('survive saving and a new notebook, and nonsense in a save goes away', () => {
    const s = game((state) => { state.hats = ['duck', 'nope', 'duck']; state.settings.hat = 'duck'; });
    const back = fromCode(toCode(s));
    expect(back.hats).toEqual(['duck']);
    expect(back.settings.hat).toBe('duck');
    expect(turnedPage(back, 1, 0, 'blue').hats).toEqual(['duck']);
    s.settings.hat = 'crown';
    s.settings.cloth = 'plaid';
    s.settings.sign = 'fish';
    expect(fromCode(toCode(s)).settings).toMatchObject({ cloth: 'yellow', sign: 'fish' });
    expect(fromCode(toCode(s)).settings.hat).toBe('');
    const old = game() as Partial<ReturnType<typeof game>>;
    delete old.hats;
    delete (old.settings as Partial<NonNullable<typeof old.settings>>).hat;
    expect(fromCode(toCode(old as ReturnType<typeof game>)).hats).toEqual([]);
  });

  it('go with a flag in every cloth and sign', () => {
    for (const cloth of CLOTHS) for (const sign of SIGNS) expect(ourFlagArt(cloth.id, sign.id).shapes.some(({ fill }) => fill === cloth.id)).toBe(true);
    for (const { id } of SIGNS) expect(signArt(id).shapes.length).toBeGreaterThan(0);
  });

  it('are all drawn', () => {
    expect(Object.keys(WEAR).sort()).toEqual(HATS.map(({ id }) => id).sort());
    const looks = { hair: 1, hat: 3 };
    for (const { id } of HATS) {
      expect(guyArt({ ...looks, wear: id }, 'idle')).not.toBe(guyArt(looks, 'idle'));
      expect(portraitArt({ ...looks, wear: id }, 1).shapes.length).toBeGreaterThan(4);
    }
  });
});
