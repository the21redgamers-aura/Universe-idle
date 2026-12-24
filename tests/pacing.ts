import { beforeAll, describe, expect, it } from 'vitest';
import { LEVELS } from '../src/data/levels/index.ts';
import type { Player, Summary } from '../sim/players.ts';
import { simulate } from '../sim/pool.ts';

export interface Targets {
  hours: [number, number];
  firstPrestigeMinutes: [number, number];
  longestCapitalMinutes: number;
  longestGapMinutes: number;
  /** Fewest and most runs. */
  runs: [number, number];
}

/** The checks from section 21. Average of 5 seeds, from the first start of the level. */
export function checkPacing(player: Player, targets: Targets, levelId = 'earth'): void {
  const level = LEVELS[levelId];
  describe(`${player.name} player on ${level.name}`, () => {
    let summary: Summary;
    beforeAll(async () => {
      [summary] = await simulate([player], [level.starts[0].id], levelId);
    }, 120_000);

    it('conquers everything', () => {
      expect(summary.finished).toBe(true);
    });
    it(`takes ${targets.hours.join(' to ')} hours`, () => {
      expect(summary.hours).toBeGreaterThanOrEqual(targets.hours[0]);
      expect(summary.hours).toBeLessThanOrEqual(targets.hours[1]);
    });
    it(`takes ${targets.runs.join(' to ')} runs, each going further than the last`, () => {
      expect(summary.runs).toBeGreaterThanOrEqual(targets.runs[0]);
      expect(summary.runs).toBeLessThanOrEqual(targets.runs[1]);
      expect(summary.everyRunGoesFurther).toBe(true);
    });
    it(`first retires after ${targets.firstPrestigeMinutes.join(' to ')} minutes`, () => {
      expect(summary.firstPrestigeMinutes).toBeGreaterThanOrEqual(targets.firstPrestigeMinutes[0]);
      expect(summary.firstPrestigeMinutes).toBeLessThanOrEqual(targets.firstPrestigeMinutes[1]);
    });
    it(`is never stuck at a capital for over ${targets.longestCapitalMinutes} minutes`, () => {
      expect(summary.longestCapitalMinutes).toBeLessThanOrEqual(targets.longestCapitalMinutes);
    });
    it(`never goes over ${targets.longestGapMinutes} minutes without a purchase`, () => {
      expect(summary.longestGapMinutes).toBeLessThanOrEqual(targets.longestGapMinutes);
    });
  });
}
