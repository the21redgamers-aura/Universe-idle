import { describe, expect, it } from 'vitest';
import { NEWS_AT_ONCE, WHATS_NEW } from '../src/data/whats-new.ts';
import { fromCode, toCode } from '../src/engine/save.ts';
import { newGame } from '../src/engine/state.ts';
import { game } from './helpers.ts';
import { freshNews } from '../src/engine/whats-new.ts';

describe('what is new', () => {
  const old = () => {
    const s = game((state) => { state.stats.territoriesEver = 30; state.progress.firstCapitalDone = true; state.run.captains[0] = true; });
    delete (s.settings as Partial<typeof s.settings>).newsSeen;
    return fromCode(toCode(s));
  };

  it('is nothing for somebody who starts today', () => {
    expect(freshNews(newGame(1))).toEqual([]);
    expect(freshNews(fromCode(toCode(newGame(1))))).toEqual([]);
  });

  it('is told to an older save, not all at once, and without giving away space', () => {
    const news = freshNews(old());
    expect(news.length).toBe(NEWS_AT_ONCE);
    expect(news.map(({ id }) => id)).toContain('flag');
    expect(news.map(({ id }) => id)).not.toContain('gadgets');
    const beginner = fromCode(toCode((() => { const s = newGame(1); delete (s.settings as Partial<typeof s.settings>).newsSeen; return s; })()));
    expect(freshNews(beginner)).toEqual([]);
  });

  it('has every entry once', () => {
    expect(new Set(WHATS_NEW.map(({ id }) => id)).size).toBe(WHATS_NEW.length);
  });
});
