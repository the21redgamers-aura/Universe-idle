import { describe, expect, it } from 'vitest';
import { figureCounts, formation, MAX_FIGURES } from '../src/ui/formation.ts';
import { Limiter } from '../src/ui/limiter.ts';

describe('army formation', () => {
  it('shows one figure per unit up to 20, then fewer', () => {
    expect(figureCounts([1, 7, 20])).toEqual([1, 7, 20]);
    const [many] = figureCounts([500]);
    expect(many).toBeGreaterThan(20);
    expect(many).toBeLessThan(60);
  });

  it('never goes over 150 and never hides a weapon you own', () => {
    for (const owned of [Array(20).fill(300), Array(20).fill(1), [1e6, ...Array(19).fill(3)]]) {
      const counts = figureCounts(owned);
      expect(counts.reduce((a: number, b: number) => a + b)).toBeLessThanOrEqual(MAX_FIGURES);
      expect(Math.min(...counts)).toBeGreaterThan(0);
    }
  });

  it('puts the newest weapon in front and flyers in the air', () => {
    const f = formation([12, 5, 3, 2], [0.5, 0.5, 0.5, 1], [false, false, false, true]);
    expect(f.air).toHaveLength(2);
    expect(f.ground).toHaveLength(20);
    const nearest = [...f.ground].sort((a, b) => a.x - b.x)[0];
    expect(nearest.weapon).toBe(2);
    expect(formation([], [], []).depth).toBe(0);
  });
});

describe('bonk limiter', () => {
  it('counts at most 15 in any second', () => {
    const limiter = new Limiter(15);
    let counted = 0;
    for (let ms = 0; ms < 3000; ms += 10) if (limiter.allow(ms)) counted += 1;
    expect(counted).toBe(45);
  });

  it('does not lock up when the clock jumps back', () => {
    const limiter = new Limiter(2);
    limiter.allow(10_000);
    limiter.allow(10_000);
    expect(limiter.allow(500)).toBe(true);
  });
});
