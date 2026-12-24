import { describe, expect, it } from 'vitest';
import { LEVELS } from '../src/data/levels/index.ts';
import { LETTER_TEXTS } from '../src/data/letters.ts';
import { RULES } from '../src/data/rules.ts';
import { conquestOrder } from '../src/engine/formulas.ts';
import { travel } from '../src/engine/travel.ts';
import { LESSONS, knownLessons, nextLesson, type Lesson, type LessonContext } from '../src/ui/lessons.ts';
import { levelOf, newGame, UNLOCKS, type GameState } from '../src/engine/state.ts';

const laptop: LessonContext = { keyboard: true, tab: 'army' };
const phone: LessonContext = { keyboard: false, tab: 'army' };

/** A game in which everything has happened, on any level. */
function everything(level = 'earth'): GameState {
  const state = newGame(1);
  while (state.levelId !== level) {
    state.progress.unlocked.world = true;
    travel(state, levelOf(state).next!, 0);
  }
  if (levelOf(state).invaders) {
    state.run.stance = 'loot';
    state.run.landingLeft = 20;
    state.run.landingOn = 1;
    state.run.scoutLeft = 5;
    state.run.saucers = [3];
    state.run.lost = 0;
  }
  if (levelOf(state).rebellions) state.run.rebels = 0;
  state.run.roads = levelOf(state).roads?.choices.slice(0, 2).map((r) => r.id) ?? [];
  state.progress.notesDone = {};
  for (const id of UNLOCKS) state.progress.unlocked[id] = true;
  state.run.owned = levelOf(state).weapons.map(() => 30);
  state.run.earned = 1e30;
  state.run.conquered = 3;
  state.progress.postcards[0] = 0;
  state.stats.bonks = 5;
  state.stats.territoriesEver = 9;
  state.stats.siegesLost = 1;
  state.stats.siegesWon = 1;
  state.stats.chancesHit = 1;
  state.progress.firstCapitalDone = true;
  state.run.frenzy = 10;
  state.run.dare = 'quick';
  state.stats.raids = 1;
  state.stats.stunts = 1;
  state.run.souvenirs = ['boots'];
  state.garage.built = true;
  state.garage.levels = state.garage.levels.map(() => 1);
  state.garage.gadget = 'dish';
  state.hats = ['pot'];
  state.stickers = ['star'];
  state.settings.hat = 'pot';
  state.run.order = conquestOrder(state).map(({ id }) => id);
  state.run.letter = LETTER_TEXTS.find(({ level }) => level === state.levelId)!.id;
  state.achievements = ['geologist'];
  state.progress.prestiges = RULES.prestige.trainingFrom;
  state.progress.perks = levelOf(state).perks.filter((perk) => perk.effect.quartermaster).map((perk) => perk.id);
  state.progress.build = 0;
  state.progress.trail = [5];
  state.run.siege = { damage: 0, left: 10, total: 30, bonks: 0 };
  state.run.drop = { prize: 'crate', goose: false, clicks: 0, left: 5, age: 1 };
  state.run.captains[0] = true;
  return state;
}

/** Everything a player can meet on one level. Between them they have to cover every lesson. */
const LEVELS_DONE = Object.keys(LEVELS).map((id) => everything(id));
const lessonsOn = (state: GameState): Lesson[] => LESSONS.filter((lesson) => lesson.exists?.(state) ?? true);

describe('the tutorial', () => {
  it('has every lesson on at least one level', () => {
    for (const lesson of LESSONS) expect(LEVELS_DONE.some((state) => lesson.exists?.(state) ?? true), lesson.id).toBe(true);
  });

  it('has a lesson for every system that unlocks', () => {
    const ids = LESSONS.map((lesson) => lesson.id);
    for (const id of UNLOCKS.filter((u) => u !== 'world')) expect(ids).toContain(id);
    expect(new Set(ids).size).toBe(ids.length);
  });

  it('has a lesson for every weapon special', () => {
    for (const { special } of Object.values(LEVELS).flatMap((level) => level.weapons)) {
      if (special) expect(LESSONS.map((lesson) => lesson.id)).toContain(special.kind);
    }
  });

  it.each(LEVELS_DONE)('keeps every note short, and every text complete, on $levelId', (state) => {
    for (const lesson of lessonsOn(state)) {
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

  it.each(Object.keys(LEVELS))('gets through all of them, one at a time, and then stays quiet, on %s', (level) => {
    const state = everything(level);
    const seen: string[] = [];
    for (let i = 0; i < 100; i++) {
      const lesson = nextLesson(state, seen[seen.length - 1] ?? null, laptop);
      if (!lesson) break;
      seen.push(lesson.id);
      state.progress.notesDone[lesson.id] = true;
    }
    expect(new Set(seen).size).toBe(seen.length);
    expect(nextLesson(state, null, laptop)).toBeNull();
    expect(knownLessons(state).length).toBe(lessonsOn(state).length);
  });
});
