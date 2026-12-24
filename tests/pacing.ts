import { beforeAll, describe, expect, it } from 'vitest';
import type { Player, Summary } from '../sim/players.ts';
import { simulate } from '../sim/pool.ts';

export interface Targets {
  hours: [number, number];
  firstPrestigeMinutes: [number, number];
  longestCapitalMinutes: number;
  longestGapMinutes: number;
}

/** The checks from section 21. Average of 5 seeds, starting from Rome. */
export function checkPacing(player: Player, targets: Targets): void {
  describe(`${player.name} player on Earth`, () => {
    let summary: Summary;
    beforeAll(async () => {
      [summary] = await simulate([player], ['rome']);
    }, 120_000);

    it('conquers all 25 territories', () => {
      expect(summary.finished).toBe(true);
    });
    it(`takes ${targets.hours.join(' to ')} hours`, () => {
      expect(summary.hours).toBeGreaterThanOrEqual(targets.hours[0]);
      expect(summary.hours).toBeLessThanOrEqual(targets.hours[1]);
    });
    it('takes 8 to 12 runs, each going further than the last', () => {
      expect(summary.runs).toBeGreaterThanOrEqual(8);
      expect(summary.runs).toBeLessThanOrEqual(12);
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
