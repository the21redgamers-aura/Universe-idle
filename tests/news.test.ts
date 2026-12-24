import { describe, expect, it } from 'vitest';
import { EARTH } from '../src/data/levels/earth.ts';
import { RULES } from '../src/data/rules.ts';
import { newsFits, nextHeadline } from '../src/engine/news.ts';
import { rngFor } from '../src/engine/rng.ts';
import { newGame } from '../src/engine/state.ts';
import { readFileSync } from 'node:fs';

const plan = readFileSync(new URL('../GAME_PLAN.md', import.meta.url), 'utf8');

describe('the news', () => {
  it('has at least 80 different headlines, with every one from the plan', () => {
    const texts = EARTH.news.map((n) => n.text);
    expect(new Set(texts).size).toBe(texts.length);
    expect(texts.length).toBeGreaterThanOrEqual(80);
    const section = plan.slice(plan.indexOf('## 16. News ticker'), plan.indexOf('## 17.'));
    const wanted = section.split('\n').filter((l) => l.startsWith('- ')).flatMap((l) => l.replace(/^- [^:]+: /, '').split(' / ')).map((t) => t.replace(/^"|"$/g, ''));
    expect(wanted.length).toBeGreaterThanOrEqual(23);
    for (const text of wanted) expect(texts).toContain(text);
  });

  it('only names places and weapons that exist', () => {
    const places = EARTH.continents.flatMap((c) => c.territories.map((t) => t.id));
    for (const news of EARTH.news) {
      if (news.taken) expect(places).toContain(news.taken);
      if (news.weapon) expect(news.weapon[0]).toBeLessThan(EARTH.weapons.length);
    }
    for (const id of places) expect(EARTH.news.some((n) => n.taken === id), id).toBe(true);
  });

  it('gives every captain three short lines', () => {
    expect(EARTH.captainLines).toHaveLength(EARTH.weapons.length);
    for (const line of EARTH.captainLines.flat()) expect(line.length, line).toBeLessThanOrEqual(75);
    // Name and line together have to fit on two lines of a small phone.
    EARTH.captainLines.forEach((lines, i) => {
      for (const line of lines) expect(`${EARTH.weapons[i].captain}: "${line}"`.length, line).toBeLessThanOrEqual(90);
    });
    for (const { text } of EARTH.news) expect(text.length, text).toBeLessThanOrEqual(90);
  });

  it('never repeats one of the last ten, and only says what is true', () => {
    for (const conquered of [0, 5, 25]) {
      const state = newGame(1);
      state.run.conquered = conquered;
      if (conquered) state.run.captains[0] = true;
      const rng = rngFor({ seed: 7 });
      const said: string[] = [];
      for (let i = 0; i < 400; i++) {
        const { text, captain } = nextHeadline(state, said, rng);
        expect(said.slice(-RULES.news.noRepeat)).not.toContain(text);
        if (captain === undefined) expect(newsFits(state, EARTH.news.find((n) => n.text === text)!)).toBe(true);
        else expect(state.run.captains[captain]).toBe(true);
        said.push(text);
      }
    }
  });

  it('does not touch the game', () => {
    const state = newGame(1);
    const before = JSON.stringify(state);
    nextHeadline(state, [], rngFor({ seed: 1 }));
    expect(JSON.stringify(state)).toBe(before);
  });
});
