import { describe, expect, it } from 'vitest';
import { CHALLENGES } from '../src/data/challenges.ts';
import { PLAYERS } from '../sim/players.ts';
import { simulateChallenge } from '../sim/pool.ts';

/** Section 18: 8 to 15 minutes for the active player at the point where they unlock. Average of 5 seeds. */
describe('each challenge is a short trip', () => {
  it.each(CHALLENGES.map((c) => c.id))('%s', async (id) => {
    const minutes = await simulateChallenge(PLAYERS.active, id);
    expect(minutes).toBeGreaterThanOrEqual(8);
    expect(minutes).toBeLessThanOrEqual(15);
  }, 120_000);
});
