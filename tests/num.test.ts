import { describe, expect, it } from 'vitest';
import { format, formatPercent, formatTime, geometricAffordable, geometricCost, guyName } from '../src/engine/num.ts';

describe('format', () => {
  it('shows up to one decimal below 1,000', () => {
    expect(format(0)).toBe('0');
    expect(format(0.3)).toBe('0.3');
    expect(format(7.25)).toBe('7.3');
    expect(format(12)).toBe('12');
    expect(format(999.9)).toBe('999.9');
  });

  it('uses three significant digits and the right suffix', () => {
    expect(format(1000)).toBe('1.00K');
    expect(format(4100)).toBe('4.10K');
    expect(format(12_345)).toBe('12.3K');
    expect(format(260_000)).toBe('260K');
    const suffixes = ['K', 'M', 'B', 'T', 'Qa', 'Qi', 'Sx', 'Sp', 'Oc', 'No', 'Dc'];
    suffixes.forEach((suffix, i) => expect(format(2.5 * 1000 ** (i + 1))).toBe(`2.50${suffix}`));
    expect(format(1.234e36)).toBe('1.23e36');
  });

  it('never shows 1000K or a 10.0e5', () => {
    expect(format(999_999)).toBe('1.00M');
    expect(format(999.96)).toBe('1.00K');
    expect(format(9.999e36)).toBe('1.00e37');
    expect(format(999_999, 'scientific')).toBe('1.00e6');
  });

  it('can round against the player so nothing looks affordable when it is not', () => {
    expect(format(999.99, 'short', 'down')).toBe('999.9');
    expect(format(1_239_999, 'short', 'down')).toBe('1.23M');
    expect(format(1_231_000, 'short', 'up')).toBe('1.24M');
    expect(format(4100, 'short', 'up')).toBe('4.10K');
    expect(format(4100, 'short', 'down')).toBe('4.10K');
  });

  it('has a scientific mode that leaves small numbers alone', () => {
    expect(format(512, 'scientific')).toBe('512');
    expect(format(123_456, 'scientific')).toBe('1.23e5');
  });
});

describe('other helpers', () => {
  it('formats time and percent', () => {
    expect(formatTime(4.2)).toBe('5s');
    expect(formatTime(60)).toBe('1m 00s');
    expect(formatTime(3 * 3600 + 20 * 60)).toBe('3h 20m');
    expect(formatTime(90_000)).toBe('1d 1h');
    expect(formatPercent(0.742)).toBe('74%');
    expect(formatPercent(0.0123)).toBe('1.2%');
    expect(formatPercent(0)).toBe('0%');
    expect(formatPercent(0.0004)).toBe('under 0.1%');
    expect(formatPercent(0.001)).toBe('0.1%');
  });

  it('knows what a stack of things costs', () => {
    let slow = 0;
    for (let k = 0; k < 10; k++) slow += 72 * 1.15 ** k;
    expect(geometricCost(72, 1.15, 10)).toBeCloseTo(slow, 6);
  });

  it('buys exactly as many as the money allows', () => {
    for (const money of [0, 9.99, 10, 21.5, 21.49, 1000, 1e9, 3.7e22]) {
      const count = geometricAffordable(10, 1.15, money);
      expect(geometricCost(10, 1.15, count)).toBeLessThanOrEqual(money);
      expect(geometricCost(10, 1.15, count + 1)).toBeGreaterThan(money);
    }
  });

  it('numbers the Guys', () => {
    expect([1, 2, 3, 4, 9, 14, 40].map(guyName)).toEqual([
      'Guy', 'Guy II', 'Guy III', 'Guy IV', 'Guy IX', 'Guy XIV', 'Guy XL',
    ]);
  });
});
