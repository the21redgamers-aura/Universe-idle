import { describe, expect, it } from 'vitest';
import { LEVELS } from '../src/data/levels/index.ts';
import { DARES, DARE_PRIZES } from '../src/data/dares.ts';
import { HATS } from '../src/data/hats.ts';
import { BUILDS } from '../src/data/builds.ts';
import { SHOWDOWNS } from '../src/data/showdown.ts';
import { STICKERS } from '../src/data/stickers.ts';
import { SECRETS } from '../src/data/secrets.ts';
import { TRAINING } from '../src/data/training.ts';
import { WHATS_NEW } from '../src/data/whats-new.ts';

function texts(value: unknown, path: string): [string, string][] {
  if (typeof value === 'string') return [[path, value]];
  if (value && typeof value === 'object') return Object.entries(value).flatMap(([key, v]) => texts(v, `${path}.${key}`));
  return [];
}

describe('every text in the data', () => {
  it.each(texts({ ...LEVELS, TRAINING, DARES, DARE_PRIZES, SHOWDOWNS, BUILDS, HATS, STICKERS, WHATS_NEW, SECRETS }, '').filter(([, text]) => text.includes(' ')))('%s: %s', (path, text) => {
    expect(text, 'spacing').not.toMatch(/ {2}|^ | $| [,.!?]/);
    expect(text, "can't").not.toMatch(/\bcan not\b/i);
    expect(text, 'a comma or period goes inside the quotes').not.toMatch(/["'][.,](\s|$)/);
    expect(text, 'the same word twice').not.toMatch(/\b(the|a|an|is|to|of|and|in) \1\b/i);
    expect(text, 'a or an').not.toMatch(/\ba [aeio][a-z]*\b(?<!one)|\ban [bcdfgjklmnpqrstvwxyz]/);
    expect(text, 'a long dash').not.toMatch(/[\u2013\u2014]/);
    // Whole sentences end like sentences.
    if (/(captureLine|shopLine|won|lost|unlockLine|text)$/.test(path) || /captainLines|quietLines|news/.test(path)) expect(text, 'the end').toMatch(/[.!?*)'"%]$/);
  });
});
