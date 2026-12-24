import { describe, expect, it } from 'vitest';
import { LEVELS } from '../src/data/levels/index.ts';
import { corners, lit, triangles } from '../src/ui/art/solid.ts';
import { weaponArt } from '../src/ui/art/looks.ts';
import { newGame } from '../src/engine/state.ts';
import { fromCode, toCode } from '../src/engine/save.ts';

const size = (line: [number, number][]): number =>
  line.reduce((sum, [x, y], i) => sum + x * line[(i + 1) % line.length][1] - line[(i + 1) % line.length][0] * y, 0) / 2;

describe('the 3D look', () => {
  it('cuts shapes into triangles that cover exactly the same area', () => {
    const square: [number, number][] = [[0, 0], [10, 0], [10, 10], [0, 10]];
    const arrow: [number, number][] = [[0, 0], [10, 0], [5, 3], [10, 10], [0, 10]];
    for (const line of [square, arrow]) {
      const pieces = triangles(line);
      expect(pieces.length).toBe(line.length - 2);
      expect(pieces.reduce((sum, piece) => sum + size(piece), 0)).toBeCloseTo(size(line), 6);
    }
  });

  it('gives every weapon on every level clean corners', () => {
    for (const level of Object.values(LEVELS)) {
      level.weapons.forEach((_, i) => {
        for (const kind of ['item', 'troop'] as const) {
          for (const shape of weaponArt(level.id, i, kind).shapes) {
            const line = corners(shape);
            expect(line.length).toBeGreaterThan(1);
            expect(line.flat().every(Number.isFinite)).toBe(true);
          }
        }
      });
    }
  });

  it('light makes a color lighter, shade makes it darker, and neither leaves the scale', () => {
    const sum = (color: string): number => color.match(/\d+/g)!.reduce((all, n) => all + Number(n), 0);
    expect(sum(lit([100, 120, 140], 1.2))).toBeGreaterThan(360);
    expect(sum(lit([100, 120, 140], 0.7))).toBeLessThan(360);
    expect(lit([100, 120, 140], 9)).toBe('rgb(255,255,255)');
  });

  it('a new game and an old save start with doodles, and a save remembers another look', () => {
    const s = newGame(5, 0);
    expect(s.settings.look).toBe('notebook');
    s.settings.look = 'blocks';
    expect(fromCode(toCode(s)).settings.look).toBe('blocks');
    const old = JSON.parse(JSON.stringify(s));
    delete old.settings.look;
    expect(fromCode(toCode(old)).settings.look).toBe('notebook');
  });
});
