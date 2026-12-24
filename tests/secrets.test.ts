import { describe, expect, it } from 'vitest';
import { LEVELS } from '../src/data/levels/index.ts';
import { SECRETS, SECRET_LOOT } from '../src/data/secrets.ts';
import { turnedPage } from '../src/engine/actions.ts';
import { might } from '../src/engine/formulas.ts';
import { fromCode, toCode } from '../src/engine/save.ts';
import { findSecret, secretsFound, secretsHere } from '../src/engine/secrets.ts';
import { lookOf } from '../src/ui/art/looks.ts';
import { doodle } from '../src/ui/art/pen.ts';
import { SECRET_ART } from '../src/ui/art/secrets.ts';
import { game } from './helpers.ts';

describe('little things on the maps', () => {
  it('are on every map, each with a picture', () => {
    for (const id of Object.keys(LEVELS)) expect(secretsHere(id).length, id).toBeGreaterThanOrEqual(4);
    expect(Object.keys(SECRET_ART).sort()).toEqual(SECRETS.map(({ id }) => id).sort());
    expect(new Set(SECRETS.map(({ id }) => id)).size).toBe(SECRETS.length);
  });

  it('are on the page, away from each other and from every flag', () => {
    for (const { id, level } of SECRETS) {
      const { at: [x, y], draw } = SECRET_ART[id];
      const [left, top, right, bottom] = doodle(draw, 'gray', 1).box;
      expect(Math.min(x + left, y + top), id).toBeGreaterThan(-6);
      expect(x + right, id).toBeLessThan(1006);
      expect(y + bottom, id).toBeLessThan(626);
      for (const [place, [fx, fy]] of Object.entries(lookOf(level).map.flags)) expect(Math.hypot(fx - x, fy - y), `${id} and ${place}`).toBeGreaterThan(36);
      for (const other of secretsHere(level)) if (other.id !== id) expect(Math.hypot(SECRET_ART[other.id].at[0] - x, SECRET_ART[other.id].at[1] - y), `${id} and ${other.id}`).toBeGreaterThan(48);
    }
  });

  it('pay once, and only on their own map', () => {
    const s = game();
    const loot = s.run.loot;
    expect(findSecret(s, 'comet')).toBe(0);
    const worth = SECRET_LOOT * might(s);
    expect(findSecret(s, 'whale')).toBe(worth);
    expect(findSecret(s, 'whale')).toBe(0);
    expect(s.run.loot).toBeCloseTo(loot + worth);
    expect([secretsFound(s, 'earth'), s.stats.secretsFound]).toEqual([1, 1]);
  });

  it('stay found: in a save, and after turning the page', () => {
    const s = game();
    findSecret(s, 'bottle');
    expect(fromCode(toCode(s)).secrets).toEqual(['bottle']);
    expect(turnedPage(s, 1, 0, 'blue').secrets).toEqual(['bottle']);
    s.secrets.push('nothing', 'bottle');
    expect(fromCode(toCode(s)).secrets).toEqual(['bottle']);
  });
});
