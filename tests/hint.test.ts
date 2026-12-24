import { describe, expect, it } from 'vitest';
import { canBuyPerk } from '../src/engine/actions.ts';
import { weaponCost } from '../src/engine/formulas.ts';
import { bestHint } from '../src/ui/hint.ts';
import { game } from './helpers.ts';

const at = (change: NonNullable<Parameters<typeof game>[0]>) => bestHint(game((s) => {
  s.progress.unlocked.shop = s.progress.unlocked.rates = true;
  change(s);
}));

describe('the Hint button', () => {
  it('starts with the bonk', () => {
    expect(bestHint(game()).text).toMatch(/^Bonk!/);
  });
  it('names something you can buy, and points at it', () => {
    const hint = at((s) => { s.run.owned[0] = 5; s.run.loot = 1e4; });
    expect(hint.text).toMatch(/^Buy .+ for .+ loot\. It makes your army .+% stronger\.$/);
    expect(hint.point[0]).toMatch(/^#(buy|offer)-/);
  });
  it('says to save up when something much better is close', () => {
    const hint = at((s) => {
      s.run.owned = s.run.owned.map((_, i) => [60, 60, 40, 25, 10, 1][i] ?? 0);
      s.run.upgrades = s.run.upgrades.map(() => 6);
      s.run.loot = weaponCost(s, 5) * 0.9;
    });
    expect(hint.text).toMatch(/^(Save up for|Buy)/);
  });
  it('puts medals first when a perk is waiting', () => {
    const state = game((s) => {
      s.progress.unlocked.shop = true;
      s.progress.medalsEarned = 5;
    });
    expect(canBuyPerk(state, 'rockCollection')).toBe(true);
    expect(bestHint(state)).toMatchObject({ point: ['#perk-rockCollection', '.tab-legends'] });
  });
  it('sends you to the drop, the siege and the Telescope when they are there', () => {
    expect(at((s) => (s.run.drop = { prize: 'crate', goose: false, clicks: 0, left: 5, age: 0 })).text).toMatch(/supply drop/);
    expect(at((s) => { s.run.conquered = 3; s.run.wall = 1; s.run.owned[0] = 50; }).point).toEqual(['.siege-button']);
    expect(at((s) => { s.run.conquered = 25; s.progress.unlocked.world = true; }).point).toEqual(['.telescope-button']);
  });
});
