import { describe, expect, it } from 'vitest';
import { offers } from '../src/engine/formulas.ts';
import { catchUp } from '../src/engine/offline.ts';
import { arriveAtTarget } from '../src/engine/actions.ts';
import { levelOf } from '../src/engine/state.ts';
import { offerEffect, offerLines, offerName, parseOffer, reportLines, siegeEstimate, siegeLostLine, weaponLines } from '../src/ui/words.ts';
import { game } from './helpers.ts';

describe('cards', () => {
  it('tells the real before and after of an upgrade', () => {
    const s = game((s) => (s.run.owned[0] = 10));
    const offer = offers(s).find((o) => o.id === 'weapon-0-0')!;
    // 10 rocks at 0.3 each.
    expect(offerLines(s, offer)).toEqual(['Rocks hit 2x harder.', 'Rocks: 3 to <b>6</b> might.']);
  });

  it('has a name and an effect for everything that can be collected', () => {
    const s = game();
    const { weapons, numbers } = levelOf(s);
    const ids = [
      ...weapons.flatMap((w, i) => [`captain-${i}`, ...w.upgrades.map((_, t) => `weapon-${i}-${t}`)]),
      ...numbers.teamUps.map((_, t) => `teamUp-${t}`),
      ...numbers.bonkUpgradeCosts.map((_, t) => `bonk-${t}`),
      ...numbers.armyUpgradeCosts.map((_, t) => `army-${t}`),
    ];
    expect(ids).toHaveLength(20 + 120 + 10 + 8 + 8);
    for (const id of ids) {
      expect(offerName(s, parseOffer(id)), id).toBeTruthy();
      expect(offerEffect(s, parseOffer(id)), id).toMatch(/\.$/);
    }
  });

  it('never shows broken numbers, for any weapon at any count', () => {
    for (const owned of [0, 1, 9, 10, 24, 25, 199, 200, 350]) {
      const s = game((s) => s.run.owned.fill(owned));
      for (let i = 0; i < 20; i++) expect(weaponLines(s, i, 1).join(' ')).not.toMatch(/NaN|undefined|null|Infinity/);
    }
  });
});

describe('siege words', () => {
  const atItaly = (owned: number) => game((s) => {
    s.run.owned[0] = owned;
    s.run.conquered = 3;
    arriveAtTarget(s);
  });
  it('says when the army can win alone', () => {
    expect(siegeEstimate(atItaly(1000))).toMatch(/can do this alone/);
  });
  it('gives the share the army can do, rounded down, and what is missing', () => {
    expect(siegeEstimate(atItaly(150))).toMatch(/^Your army can do \d+% alone\. /);
    expect(siegeEstimate(atItaly(1))).toMatch(/^Your army can do 0\.\d% alone\. Get [\d.]+K?x stronger\. The guys with spoons are digging, so it gets easier\.$/);
    const timed = atItaly(1);
    timed.settings.showTimes = true;
    expect(siegeEstimate(timed)).toMatch(/^Your army can do 0\.\d% alone\. Get [\d.]+K?x stronger, or wait about .+: the guys with spoons are digging\.$/);
    const hopeless = siegeEstimate({ ...atItaly(1), run: { ...atItaly(1).run, wall: 1e12 } });
    expect(hopeless).toMatch(/^Your army alone barely scratches it\. Get /);
  });
  it('never rounds a lost siege up to 100%', () => {
    expect(siegeLostLine(0.99999)).toMatch(/^So close! 9\d/);
    expect(siegeLostLine(0.99999)).not.toMatch(/100%/);
  });
});

describe('War Report lines', () => {
  it('writes 2 or 3 different lines about what really happened', () => {
    const s = game((s) => {
      s.run.owned[0] = 60;
      s.run.captains[0] = true;
      s.run.loot = 1e6;
    });
    const report = catchUp(s, 3600);
    expect(report.bought[0]).toBeGreaterThan(0);
    for (const roll of [0, 0.5, 0.999]) {
      const lines = reportLines(s, report, () => roll);
      expect(lines.length).toBeGreaterThanOrEqual(2);
      expect(lines.length).toBeLessThanOrEqual(3);
      expect(new Set(lines).size).toBe(lines.length);
      expect(lines[0]).toContain(`Gary`);
      expect(lines[0]).toContain(String(report.bought[0]));
    }
  });
  it('still has something to say when nothing happened', () => {
    const s = game();
    expect(reportLines(s, catchUp(s, 90), () => 0.3)).toHaveLength(2);
  });
});

