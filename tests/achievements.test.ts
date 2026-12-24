import { describe, expect, it } from 'vitest';
import { EARTH } from '../src/data/levels/earth.ts';
import { RULES } from '../src/data/rules.ts';
import type { Feat } from '../src/data/types.ts';
import { checkAchievements, doFeat, hasAchievement, isEarned, isSpoiler } from '../src/engine/achievements.ts';
import { bonk, prestige, startSiege } from '../src/engine/actions.ts';
import { conquestOrder, fullWall, moraleMult, might, secondsToCapture } from '../src/engine/formulas.ts';
import { catchUp } from '../src/engine/offline.ts';
import { rngFor } from '../src/engine/rng.ts';
import { fromCode, toCode } from '../src/engine/save.ts';
import { scoreShowdown } from '../src/engine/showdown.ts';
import { levelOf, newGame, type GameState } from '../src/engine/state.ts';
import { tick } from '../src/engine/tick.ts';

const def = (id: string) => EARTH.achievements.find((a) => a.id === id)!;
/** A game standing in front of the first capital. */
function atWall(): GameState {
  const state = newGame(1);
  state.run.conquered = EARTH.numbers.capitals[0];
  state.run.wall = fullWall(state);
  state.run.owned[0] = 10;
  state.settings.autoSiege = false;
  return state;
}

describe('the list', () => {
  it('has 77, of which 10 are secret, all different', () => {
    expect(EARTH.achievements).toHaveLength(77);
    expect(EARTH.achievements.filter((a) => a.hint)).toHaveLength(10);
    expect(new Set(EARTH.achievements.map((a) => a.id)).size).toBe(77);
    expect(new Set(EARTH.achievements.map((a) => a.name)).size).toBe(77);
  });
  it('asks for things that exist, and gives nothing away for free', () => {
    const places = conquestOrder(newGame(1)).map((t) => t.id);
    for (const a of EARTH.achievements) {
      expect(Object.keys(a.need).length).toBeGreaterThan(0);
      if (a.need.taken) expect(places).toContain(a.need.taken);
      if (a.need.weapon) expect(EARTH.weapons[a.need.weapon[0]]).toBeDefined();
      expect(isEarned(newGame(1), a), a.id).toBe(false);
    }
  });
});

describe('earning them', () => {
  it('notices a finished machine and a won showdown, and keeps both secret before', () => {
    const state = newGame(1, 0, 'solar');
    const of = (id: string) => levelOf(state).achievements.find((a) => a.id === id)!;
    expect(isSpoiler(state, of('slingshotReady'))).toBe(true);
    expect(isSpoiler(state, of('plutoTalk'))).toBe(true);
    state.progress.build = 5;
    state.progress.unlocked.world = true;
    expect(isSpoiler(state, of('plutoTalk'))).toBe(false);
    scoreShowdown(state, 1);
    checkAchievements(state);
    expect(state.achievements).toEqual(['slingshotReady', 'plutoTalk']);
    scoreShowdown(state, 3);
    checkAchievements(state);
    expect(hasAchievement(state, 'plutoStars')).toBe(true);
  });
  it('counts each one once, and each makes all loot bigger', () => {
    const state = newGame(1);
    state.run.owned[0] = 100;
    const before = might(state);
    checkAchievements(state);
    checkAchievements(state);
    expect(state.achievements).toEqual(['geologist']);
    expect(moraleMult(state)).toBeCloseTo(1 + RULES.achievements.morale);
    expect(might(state)).toBeCloseTo(before * (1 + RULES.achievements.morale));
  });
  it('remembers the special moments', () => {
    const feats: Feat[] = ['noHands', 'downToTheWire', 'overkill', 'soClose', 'redHanded', 'goOutside', 'slowNewsDay'];
    const state = newGame(1);
    for (const feat of feats) doFeat(state, feat);
    expect(state.achievements).toHaveLength(feats.length);
  });
  it('No Hands needs a wall broken without a bonk', () => {
    for (const bonks of [0, 1]) {
      const state = atWall();
      startSiege(state);
      if (bonks) bonk(state);
      state.run.siege!.damage = state.run.wall * 0.9999999;
      state.run.siege!.left = 10;
      tick(state, 0.1, rngFor(state));
      expect(state.stats.siegesWon).toBe(1);
      expect(hasAchievement(state, 'noHands')).toBe(bonks === 0);
      expect(hasAchievement(state, 'overkill')).toBe(false);
    }
  });
  it('So Close needs almost the whole wall', () => {
    for (const share of [0.9, 0.96]) {
      const state = atWall();
      state.run.owned = state.run.owned.map(() => 0);
      startSiege(state);
      state.run.siege!.damage = state.run.wall * share;
      state.run.siege!.left = 0.05;
      tick(state, 0.1, rngFor(state));
      expect(state.stats.siegesLost).toBe(1);
      expect(hasAchievement(state, 'soClose')).toBe(share > 0.95);
    }
  });
  it('Go Outside needs 8 hours, and shows up in the report', () => {
    expect(catchUp(newGame(1), 7.9 * 3600).achievements).not.toContain('goOutside');
    expect(catchUp(newGame(1), 8.1 * 3600).achievements).toContain('goOutside');
  });
  it('Matching Set needs five in a row', () => {
    const state = newGame(1);
    state.run.owned.splice(0, 6, 12, 12, 12, 12, 11, 12);
    expect(isEarned(state, def('matchingSet'))).toBe(false);
    state.run.owned[4] = 12;
    expect(isEarned(state, def('matchingSet'))).toBe(true);
    state.run.owned.fill(9);
    expect(isEarned(state, def('matchingSet'))).toBe(false);
  });
  it('Speedrun only counts the first 6 minutes', () => {
    const state = newGame(1);
    state.run.conquered = 24;
    state.run.time = 361;
    expect(isEarned(state, def('speedrun'))).toBe(false);
    state.run.time = 359;
    expect(isEarned(state, def('speedrun'))).toBe(true);
  });
  it('hides weapons nobody has met', () => {
    const state = newGame(1);
    expect(isSpoiler(state, def('veryRed'))).toBe(true);
    expect(isSpoiler(state, def('geologist'))).toBe(false);
  });
});

describe('keeping them', () => {
  it('stay through retiring and backup codes, and made-up ones are thrown away', () => {
    const state = newGame(1);
    state.achievements = ['geologist', 'geologist', 'freeLoot'];
    state.progress.cardsRead[3] = true;
    const loaded = fromCode(toCode(state));
    expect(loaded.achievements).toEqual(['geologist']);
    expect(loaded.progress.cardsRead[3]).toBe(true);
    loaded.run.earned = 1e15;
    loaded.run.conquered = 12;
    prestige(loaded, 'rome', rngFor(loaded));
    expect(loaded.progress.prestiges).toBe(1);
    expect(loaded.achievements).toEqual(['geologist']);
  });
  it('are simply empty in a save from before they existed', () => {
    const state = newGame(1);
    const old = JSON.parse(JSON.stringify(state));
    delete old.achievements;
    delete old.progress.cardsRead;
    delete old.stats.headlinesSkipped;
    const loaded = fromCode(toCode(old));
    expect(loaded.achievements).toEqual([]);
    expect(loaded.progress.cardsRead).toHaveLength(20);
    expect(loaded.stats.headlinesSkipped).toBe(0);
  });
});

describe('the time until a territory falls', () => {
  it('counts the elephant stampedes', () => {
    const state = newGame(1);
    state.run.conquered = 20;
    state.run.owned.fill(1);
    state.settings.captainsOn = false;
    state.achievements = EARTH.achievements.map((a) => a.id);
    const promised = secondsToCapture(state);
    const rng = rngFor(state);
    let passed = 0;
    while (state.run.conquered === 20 && passed < 7200) {
      tick(state, 1, rng, { offline: true });
      passed += 1;
    }
    expect(state.run.conquered).toBe(21);
    expect(Math.abs(passed - promised)).toBeLessThanOrEqual(2);
  });
});
