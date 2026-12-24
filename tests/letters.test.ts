import { describe, expect, it } from 'vitest';
import { LETTERS, LETTER_TEXTS } from '../src/data/letters.ts';
import { LEVELS } from '../src/data/levels/index.ts';
import { answerLetter, canAnswer, letterLoot, letterPlace, tickLetters } from '../src/engine/letters.ts';
import { conquestOrder, currentTarget } from '../src/engine/formulas.ts';
import { rngFor } from '../src/engine/rng.ts';
import { fromCode, toCode } from '../src/engine/save.ts';
import { withPlace } from '../src/ui/words.ts';
import { game, recorder } from './helpers.ts';

const taken = (count = 6) => game((s) => {
  s.run.conquered = count;
  s.run.owned[0] = 50;
  s.progress.prestiges = 1;
});
const always = { next: () => 0 };
const never = { next: () => 0.999 };

describe('letters', () => {
  it('come one at a time, from a place that is yours, and wait', () => {
    const s = taken();
    const { events, emit } = recorder();
    const rng = rngFor({ seed: 3 });
    for (let t = 0; t < 4000; t++) tickLetters(s, 1, rng, emit);
    expect(events.filter(({ type }) => type === 'letterCame')).toHaveLength(1);
    expect(conquestOrder(s).slice(0, 6).map(({ name }) => name)).toContain(letterPlace(s));
    expect(canAnswer(s)).toBe(true);
    s.run.siege = { damage: 0, left: 10, total: 30, bonks: 0 };
    expect(answerLetter(s, 0, always)).toBeNull();
  });

  it('do not come in a first run that is still full of new things', () => {
    const s = taken(LETTERS.fromTakenFirst - 1);
    s.progress.prestiges = 0;
    tickLetters(s, 1e4, always);
    expect(s.run.letter).toBe('');
    s.run.conquered += 1;
    tickLetters(s, 1e4, always);
    expect(s.run.letter).not.toBe('');
  });

  it('are all different until every one was read', () => {
    const s = taken();
    const rng = rngFor({ seed: 5 });
    const all = LETTER_TEXTS.filter(({ level }) => level === 'earth').length;
    const seen = new Set<string>();
    let last = '';
    for (let i = 0; i < all * 3; i++) {
      tickLetters(s, 1e4, rng);
      expect(s.run.letter).not.toBe(last);
      last = s.run.letter;
      if (i < all) seen.add(last);
      s.run.letter = '';
    }
    expect(seen.size).toBe(all);
  });

  it('pay what they say', () => {
    for (const def of LETTER_TEXTS.filter(({ level }) => level === 'earth')) {
      for (const which of [0, 1]) {
        const s = taken();
        s.run.letter = def.id;
        s.run.moves.fill(9);
        const answer = def.answers[which];
        const { loot, earned, conquered, territoryDamage } = s.run;
        const gift = letterLoot(s, answer);
        const { health } = currentTarget(s)!;
        const { scrap } = s.garage;
        expect(answerLetter(s, which, always)?.good).toBe(true);
        expect(s.run.letter).toBe('');
        if (gift > 0) expect(s.run.loot).toBeCloseTo(loot + gift);
        if (gift > 0) expect(s.run.earned).toBeGreaterThan(earned);
        expect(s.garage.scrap).toBe(scrap + (answer.scrap ?? 0));
        expect(s.run.frenzy).toBeGreaterThanOrEqual(answer.frenzy ?? 0);
        if (answer.moves) expect(s.run.moves.every((left) => left === 0)).toBe(true);
        if (answer.hit) expect(s.run.conquered > conquered || Math.abs(s.run.territoryDamage - territoryDamage - health * answer.hit) < health * 1e-6).toBe(true);
      }
    }
  });

  it('can go wrong only when they say so, and then cost nothing', () => {
    for (const { id, answers } of LETTER_TEXTS) {
      for (const answer of answers) {
        expect((answer.chance ?? 1) < 1, `${id}: ${answer.label}`).toBe(answer.bad !== undefined);
        const gifts = [answer.loot, answer.scrap, answer.frenzy, answer.hit, answer.moves].filter(Boolean);
        expect(gifts, `${id}: ${answer.label}`).toHaveLength(1);
      }
    }
    const s = taken();
    s.run.letter = 'geeseRunway';
    const { loot } = s.run;
    expect(answerLetter(s, 1, never)?.good).toBe(false);
    expect(s.run.loot).toBe(loot);
  });

  it('exist for every level, with a place in every text', () => {
    for (const id of Object.keys(LEVELS)) expect(LETTER_TEXTS.filter(({ level }) => level === id).length, id).toBeGreaterThanOrEqual(6);
    expect(new Set(LETTER_TEXTS.map(({ id }) => id)).size).toBe(LETTER_TEXTS.length);
    for (const { text } of LETTER_TEXTS) expect(text).toContain('{place}');
    expect(withPlace('It is dark on {place}. {place} is far.', 'The Moon')).toBe('It is dark on the Moon. The Moon is far.');
    expect(withPlace('{place} hums.', 'The Moon')).toBe('The Moon hums.');
  });

  it('survive a save, and a broken one is thrown away', () => {
    const s = taken();
    tickLetters(s, 1e4, always);
    const back = fromCode(toCode(s));
    expect([back.run.letter, back.run.letterFrom, back.progress.letters]).toEqual([s.run.letter, s.run.letterFrom, s.progress.letters]);
    s.run.letter = 'junk mail';
    expect(fromCode(toCode(s)).run.letter).toBe('');
  });
});
