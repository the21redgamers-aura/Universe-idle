import { describe, expect, it } from 'vitest';
import { BUILD, BUILDS } from '../src/data/builds.ts';
import { LEVELS } from '../src/data/levels/index.ts';
import { startSiege } from '../src/engine/actions.ts';
import { buildDone, buildOpen, buyPiece, canFire, fireBuild, pieceCost } from '../src/engine/builds.ts';
import type { GameEvent } from '../src/engine/events.ts';
import { conquestMult, fullWall } from '../src/engine/formulas.ts';
import { fromCode, toCode } from '../src/engine/save.ts';
import { newGame, type GameState } from '../src/engine/state.ts';
import { buildArt } from '../src/ui/art/builds.ts';

const on = (level: string, change: (state: GameState) => void = () => {}): GameState => {
  const state = newGame(1, 0, level);
  state.progress.prestiges = BUILD.fromPrestiges;
  change(state);
  return state;
};
const atWall = (level: string, build: number): GameState => on(level, (s) => {
  s.progress.build = build;
  s.run.conquered = LEVELS[level].numbers.capitals[0];
  s.run.wall = fullWall(s);
  startSiege(s);
});

describe('Big Builds', () => {
  it('has one for every level after Earth, each piece with a picture of its own', () => {
    expect(Object.keys(BUILDS)).toEqual(Object.keys(LEVELS).filter((id) => id !== 'earth'));
    for (const [level, def] of Object.entries(BUILDS)) {
      expect(def.pieces).toHaveLength(BUILD.places.length);
      const sizes = def.pieces.map((_, i) => buildArt(level, i + 1).shapes.length);
      expect(sizes).toEqual([...new Set(sizes)].sort((a, b) => a - b));
      const [left, top, right, bottom] = buildArt(level, def.pieces.length).box;
      expect(right - left).toBeLessThan(260);
      expect(top).toBeLessThan(-140);
      expect(bottom).toBeLessThan(12);
    }
  });

  it('stays hidden until the third run, and on Earth', () => {
    expect(buildOpen(on('earth'))).toBe(false);
    expect(buildOpen(on('solar', (s) => { s.progress.prestiges = 1; }))).toBe(false);
    expect(buildOpen(on('solar'))).toBe(true);
    expect(buyPiece(on('earth', (s) => { s.run.loot = 1e30; }))).toBe(false);
  });

  it('takes loot for each piece, and each one costs more', () => {
    const state = on('galaxy');
    const costs: number[] = [];
    const events: GameEvent[] = [];
    while (!buildDone(state)) {
      const cost = pieceCost(state)!;
      state.run.loot = cost * 0.99;
      expect(buyPiece(state)).toBe(false);
      state.run.loot = cost;
      const before = conquestMult(state);
      expect(buyPiece(state, (e) => events.push(e))).toBe(true);
      expect(state.run.loot).toBe(0);
      expect(conquestMult(state)).toBeGreaterThan(before);
      costs.push(cost);
    }
    expect(costs).toEqual([...costs].sort((a, b) => a - b));
    expect(events).toHaveLength(BUILD.places.length);
    expect(pieceCost(state)).toBeNull();
    expect(buyPiece(state)).toBe(false);
  });

  it('fires once in every siege, and only when it is done', () => {
    expect(canFire(atWall('solar', 4))).toBe(false);
    const state = atWall('solar', 5);
    expect(fireBuild(state)).toBe(true);
    expect(state.run.siege!.damage / state.run.wall).toBeCloseTo(BUILD.wallShare);
    expect(fireBuild(state)).toBe(false);
    state.run.siege = null;
    expect(canFire(state)).toBe(false);
    startSiege(state);
    expect(canFire(state)).toBe(true);
  });

  it('can bring a wall down', () => {
    const state = atWall('universe', 5);
    state.run.siege!.damage = state.run.wall * 0.9;
    const { conquered } = state.run;
    fireBuild(state);
    expect(state.run.conquered).toBe(conquered + 1);
  });

  it('survives a save, and a broken number does not hurt', () => {
    expect(fromCode(toCode(atWall('multiverse', 3))).progress.build).toBe(3);
    expect(fromCode(toCode(atWall('multiverse', 99))).progress.build).toBe(5);
    expect(fromCode(toCode(on('earth', (s) => { s.progress.build = 2; }))).progress.build).toBe(0);
  });
});
