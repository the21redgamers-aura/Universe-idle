import { beforeAll, describe, expect, it } from 'vitest';
import { EARTH } from '../src/data/levels/earth.ts';
import { PLAYERS, type Summary } from '../sim/players.ts';
import { simulate } from '../sim/pool.ts';

describe('the three starts', () => {
  let summaries: Summary[];
  beforeAll(async () => {
    summaries = await simulate([PLAYERS.active], EARTH.starts.map((start) => start.id));
  }, 120_000);

  it('finish within 10% of each other', () => {
    const hours = summaries.map((s) => s.hours);
    expect(Math.max(...hours) / Math.min(...hours)).toBeLessThanOrEqual(1.1);
  });
});
