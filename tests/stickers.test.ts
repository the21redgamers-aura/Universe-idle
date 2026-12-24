import { describe, expect, it } from 'vitest';
import { STICKER, STICKERS } from '../src/data/stickers.ts';
import { useMove } from '../src/engine/actions.ts';
import { bonkValue, might, mightGain, unitGains, weaponMight } from '../src/engine/formulas.ts';
import { rngFor } from '../src/engine/rng.ts';
import { fromCode, toCode } from '../src/engine/save.ts';
import { findStickers, stick, stickerOf, stickerWorth, stuckOn } from '../src/engine/stickers.ts';
import { stickerArt } from '../src/ui/art/stickers.ts';
import { game, N } from './helpers.ts';

const army = () => game((s) => {
  s.run.owned = s.run.owned.map((_, i) => Math.max(0, 60 - i * 2));
  s.run.teamUps[0] = true;
  s.stickers = STICKERS.map(({ id }) => id);
});

describe('stickers', () => {
  it('are found with many of one weapon, or on their level, once', () => {
    const s = game();
    findStickers(s);
    expect(s.stickers).toEqual([]);
    s.run.owned[2] = STICKERS[0].owned!;
    const found: string[] = [];
    for (let i = 0; i < 3; i++) findStickers(s, (event) => found.push(event.type === 'stickerFound' ? event.id : ''));
    expect(found).toEqual(['star']);
    const space = { ...s, levelId: 'solar' };
    findStickers(space);
    expect(space.stickers).toContain('smile');
  });

  it('do what they say, and the preview says the same', () => {
    const plain = army();
    const [older, newer] = N.teamUps[0];
    const star = army();
    stick(star, 'star', 1);
    expect(weaponMight(star, 1)).toBeCloseTo(weaponMight(plain, 1) * STICKER.star);
    expect(might(star) / might(plain)).toBeCloseTo(stickerWorth(plain, 'star', 1));
    const clip = army();
    stick(clip, 'clip', older);
    expect(weaponMight(clip, newer)).toBeGreaterThan(weaponMight(plain, newer));
    expect(unitGains(clip)[older] / mightGain(clip, older, 1)).toBeCloseTo(1);
    const smile = army();
    stick(smile, 'smile', 0);
    expect(bonkValue(smile) / bonkValue(plain)).toBeCloseTo(stickerWorth(plain, 'smile', 0));
    expect(bonkValue(smile)).toBeGreaterThan(bonkValue(plain));
    expect(stickerWorth(plain, 'goose', 0)).toBeGreaterThan(1);
    expect(stickerWorth(plain, 'bolt', 1)).toBe(1);
  });

  it('make a Move ready sooner', () => {
    const [plain, quick] = [army(), army()];
    stick(quick, 'bolt', 0);
    for (const s of [plain, quick]) expect(useMove(s, 0, 1, rngFor({ seed: 1 }))).toBe(true);
    expect(quick.run.moves[0]).toBeCloseTo(plain.run.moves[0] / STICKER.bolt);
  });

  it('swap places when the spot is taken, and come off again', () => {
    const s = army();
    stick(s, 'star', 1);
    stick(s, 'smile', 2);
    stick(s, 'star', 2);
    expect([stuckOn(s, 'star'), stuckOn(s, 'smile')]).toEqual([2, 1]);
    stick(s, 'star', -1);
    expect(stickerOf(s, 2)).toBeUndefined();
    expect(stick(game(), 'star', 0)).toBe(false);
  });

  it('survive a save, but only real ones on real weapons', () => {
    const s = army();
    stick(s, 'star', 3);
    expect(fromCode(toCode(s)).progress.stuck).toEqual(s.progress.stuck);
    s.progress.stuck = [3, 3, 99, 0.5, 2];
    s.stickers = ['star', 'goose', 'fake' as 'star'];
    const back = fromCode(toCode(s));
    expect(back.stickers).toEqual(['star', 'goose']);
    expect(back.progress.stuck).toEqual([3, -1, -1, -1, -1]);
    const old = JSON.parse(JSON.stringify(army()));
    delete old.stickers;
    delete old.progress.stuck;
    expect(fromCode(toCode(old)).progress.stuck).toEqual(STICKERS.map(() => -1));
  });

  it('all have a picture', () => {
    for (const { id } of STICKERS) expect(stickerArt(id).shapes.length).toBeGreaterThan(1);
  });
});
