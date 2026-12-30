import { describe, expect, it } from 'vitest';
import { FALL, gone, stoneAt } from '../src/ui/collapse.ts';

const stones = Array.from({ length: FALL.stones + FALL.gags }, (_, i) => i + 1);

describe('a capital wall comes down', () => {
  it('stands, sinks without ever going back up, and is gone before the ruler runs', () => {
    expect(gone(0)).toBe(0);
    for (let ms = 0; ms < FALL.endMs; ms += 20) expect(gone(ms + 20)).toBeGreaterThanOrEqual(gone(ms));
    expect(gone(FALL.runMs)).toBe(1);
  });

  it('throws stones that never sink into the ground, come to rest, and are cleared away', () => {
    for (const i of stones) {
      for (let ms = 0; ms < FALL.endMs; ms += 16) {
        const stone = stoneAt(i, ms, 110, 170);
        if (stone) expect(stone.y).toBeGreaterThanOrEqual(0);
      }
      const last = stoneAt(i, FALL.endMs - 20, 110, 170)!;
      expect(last.y).toBeLessThan(1);
      expect(last.size).toBeLessThan(0.1);
      expect(stoneAt(i, FALL.endMs, 110, 170)).toBeNull();
    }
  });

  it('does not make a stone jump from one moment to the next', () => {
    for (const i of stones) {
      let before = null;
      for (let ms = 0; ms < FALL.endMs; ms += 5) {
        const stone = stoneAt(i, ms, 110, 170);
        if (stone && before) expect(Math.hypot(stone.x - before.x, stone.y - before.y)).toBeLessThan(6);
        before = stone;
      }
    }
  });
});
