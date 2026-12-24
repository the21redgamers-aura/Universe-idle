import { describe, expect, it } from 'vitest';
import { LEVELS } from '../src/data/levels/index.ts';
import { sceneryArt } from '../src/ui/art/scenery.ts';

describe('the view behind the fight', () => {
  for (const level of Object.values(LEVELS)) {
    for (const { id } of level.continents.flatMap((continent) => continent.territories)) {
      it(`${level.id}: ${id} has its own view, not taller than the sky and at most a little over the edges`, () => {
        const art = sceneryArt(level.id, id)!;
        expect(art.shapes.length).toBeGreaterThan(5);
        expect(art.shapes.every((shape) => shape.points.every(Number.isFinite))).toBe(true);
        const [left, top, right, bottom] = art.box;
        expect(left).toBeGreaterThan(-235);
        expect(right).toBeLessThan(235);
        expect(top).toBeGreaterThan(-165);
        expect(bottom).toBeLessThan(16);
      });
    }
  }
});
