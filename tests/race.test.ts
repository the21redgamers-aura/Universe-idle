import { describe, expect, it } from 'vitest';
import { RACE } from '../src/data/race.ts';
import { capture, prestige } from '../src/engine/actions.ts';
import { cleanMarks } from '../src/engine/marks.ts';
import { fiveReady, highFive, lead, raceOn, rivalAt } from '../src/engine/race.ts';
import { rngFor } from '../src/engine/rng.ts';
import { fromCode, migrate, toCode } from '../src/engine/save.ts';
import { newGame, type GameState } from '../src/engine/state.ts';

/** A second run. The first Guy took a place every 100 seconds. */
function second(): GameState {
  const state = newGame(1);
  for (let i = 0; i < 9; i++) {
    state.run.time += 100;
    capture(state, 'army');
  }
  state.run.loot = state.run.earned = 1e12;
  expect(raceOn(state)).toBe(false);
  expect(prestige(state, 'rome', rngFor(state))).toBeGreaterThan(0);
  state.run.owned[0] = 10;
  return state;
}

describe('the race with the last Guy', () => {
  it('puts him where he was at the same time', () => {
    const state = second();
    expect(raceOn(state)).toBe(true);
    expect(state.progress.trail).toEqual([100, 200, 300, 400, 500, 600, 700, 800, 900]);
    state.run.time = 350;
    expect(rivalAt(state)).toBe(3);
    expect(lead(state)).toBe(-3);
    state.run.time = 1e6;
    expect(rivalAt(state)).toBe(9);
  });
  it('gives one high five for every few places in front of him', () => {
    const state = second();
    expect(highFive(state)).toBe(0);
    for (let i = 0; i < RACE.every; i++) capture(state, 'army');
    expect(fiveReady(state)).toBe(true);
    const before = state.run.loot;
    const loot = highFive(state);
    expect(loot).toBeGreaterThan(0);
    expect(state.run.loot).toBeCloseTo(before + loot);
    expect(highFive(state)).toBe(0);
    for (let i = 0; i < RACE.every; i++) capture(state, 'army');
    expect(highFive(state)).toBeGreaterThan(0);
  });
  it('stays home during a challenge', () => {
    const state = second();
    state.run.challenge = 'rockBottom';
    expect(raceOn(state)).toBe(false);
  });
  it('is saved, and an older save gets a fair guess', () => {
    const state = second();
    capture(state, 'army');
    expect(fromCode(toCode(state)).progress.trail).toEqual(state.progress.trail);
    const old = JSON.parse(JSON.stringify(state));
    delete old.progress.trail;
    delete old.run.marks;
    delete old.run.fives;
    const loaded = migrate(old);
    expect(loaded.progress.trail).toHaveLength(9);
    expect(loaded.progress.trail.at(-1)).toBe(900);
    expect(loaded.run.marks).toEqual([]);
    // The time that is missing from the run is guessed when he retires.
    loaded.run.time = 400;
    for (let i = 0; i < 8; i++) capture(loaded, 'army');
    prestige(loaded, 'rome', rngFor(loaded));
    expect(loaded.progress.trail).toHaveLength(9);
  });
  it('makes sense of broken times', () => {
    expect(cleanMarks(['x', 50, -3, 20], 3, 90)).toHaveLength(3);
    expect(cleanMarks('no', 2, 100)).toEqual([25, 100]);
    expect(cleanMarks([5], 0, 100)).toEqual([]);
  });
});
