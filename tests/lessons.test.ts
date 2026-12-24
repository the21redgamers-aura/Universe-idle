import { describe, expect, it } from 'vitest';
import { LESSONS, knownLessons, nextLesson, type LessonContext } from '../src/ui/lessons.ts';
import { levelOf, newGame, UNLOCKS, type GameState } from '../src/engine/state.ts';

const laptop: LessonContext = { keyboard: true, tab: 'army' };
const phone: LessonContext = { keyboard: false, tab: 'army' };

/** A game in which everything has happened. */
function everything(): GameState {
  const state = newGame(1);
  for (const id of UNLOCKS) state.progress.unlocked[id] = true;
  state.run.owned = levelOf(state).weapons.map(() => 30);
  state.run.earned = 1e30;
  state.run.conquered = 3;
  state.stats.bonks = 5;
  state.stats.siegesLost = 1;
  state.stats.siegesWon = 1;
  state.stats.chancesHit = 1;
  state.progress.firstCapitalDone = true;
  state.run.frenzy = 10;
  state.achievements = ['geologist'];
  state.progress.prestiges = 1;
  state.progress.perks = ['quartermaster'];
  state.run.siege = { damage: 0, left: 10, total: 30, bonks: 0 };
  state.run.drop = { prize: 'crate', goose: false, clicks: 0, left: 5, age: 1 };
  state.run.captains[0] = true;
  return state;
}

describe('the tutorial', () => {
  it('has a lesson for every system that unlocks', () => {
    const ids = LESSONS.map((lesson) => lesson.id);
    for (const id of UNLOCKS.filter((u) => u !== 'world')) expect(ids).toContain(id);
    expect(new Set(ids).size).toBe(ids.length);
  });

  it('has a lesson for every weapon special', () => {
    const state = newGame(1);
    for (const { special } of levelOf(state).weapons) {
      if (special) expect(LESSONS.map((lesson) => lesson.id)).toContain(special.kind);
    }
  });

  it('keeps every note short, and every text complete', () => {
    const state = everything();
    for (const lesson of LESSONS) {
      expect(lesson.ready(state), lesson.id).toBe(true);
      for (const context of [laptop, phone]) {
        const note = lesson.note(state, context);
        const more = lesson.more(state, context);
        for (const text of [note, more]) expect(text, lesson.id).not.toMatch(/undefined|NaN|\[object/);
        expect(note.length, `${lesson.id}: ${note}`).toBeLessThanOrEqual(150);
        expect(more.length, lesson.id).toBeGreaterThan(40);
        expect(lesson.quiet ? note === '' : note.length > 20, lesson.id).toBe(true);
      }
      expect(lesson.more(state, phone), lesson.id).not.toMatch(/Space|press C|click/i);
    }
  });

  it('teaches nothing before the first bonk', () => {
    const state = newGame(1);
    expect(nextLesson(state, null, laptop)).toBeNull();
    expect(knownLessons(state)).toEqual([]);
  });

  it('finishes the lesson on the page before the next one, unless something can not wait', () => {
    const state = newGame(1);
    state.progress.unlocked = { loot: true, shop: true, upgrades: true };
    state.run.owned[0] = 1;
    expect(nextLesson(state, null, laptop)!.id).toBe('shop');
    state.progress.unlocked.rates = true;
    expect(nextLesson(state, 'shop', laptop)!.id).toBe('shop');
    state.run.drop = { prize: 'crate', goose: false, clicks: 0, left: 5, age: 1 };
    expect(nextLesson(state, 'shop', laptop)!.id).toBe('drops');
    state.run.drop = null;
    state.run.owned[0] = 2;
    expect(nextLesson(state, 'shop', laptop)!.id).toBe('upgrades');
  });

  it('gets through all of them, one at a time, and then stays quiet', () => {
    const state = everything();
    const seen: string[] = [];
    for (let i = 0; i < 100; i++) {
      const lesson = nextLesson(state, seen[seen.length - 1] ?? null, laptop);
      if (!lesson) break;
      seen.push(lesson.id);
      state.progress.notesDone[lesson.id] = true;
    }
    expect(new Set(seen).size).toBe(seen.length);
    expect(nextLesson(state, null, laptop)).toBeNull();
    expect(knownLessons(state).length).toBe(LESSONS.length);
  });
});
