import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { EARTH } from '../src/data/levels/earth.ts';

const plan = readFileSync(new URL('../GAME_PLAN.md', import.meta.url), 'utf8');

describe('Earth data', () => {
  it('matches the numbers in the plan exactly', () => {
    const section = plan.slice(plan.indexOf("## 5. Earth's numbers"));
    const json = /```json\n([\s\S]*?)```/.exec(section)![1];
    expect(EARTH.numbers).toEqual(JSON.parse(json));
  });

  it('has every weapon, captain, joke and upgrade from the plan', () => {
    expect(EARTH.weapons).toHaveLength(20);
    for (const weapon of EARTH.weapons) {
      const captain = weapon.captain + (weapon.captainNote ? ` (${weapon.captainNote})` : '');
      expect(plan).toContain(`**${weapon.name}.** Captain: ${captain}. "${weapon.shopLine}"`);
      expect(plan).toContain(weapon.upgrades.join(' / '));
      expect(weapon.upgrades).toHaveLength(6);
      expect(weapon.hint.toLowerCase()).not.toContain(weapon.name.toLowerCase());
    }
  });

  it('has 25 territories with a wall on each capital, in every start order', () => {
    const territories = EARTH.continents.flatMap((c) => c.territories);
    expect(territories).toHaveLength(25);
    for (const t of territories) expect(plan).toContain(t.captureLine);
    for (const start of EARTH.starts) {
      const order = start.continentOrder.flatMap((id) => EARTH.continents.find((c) => c.id === id)!.territories);
      expect(new Set(order.map((t) => t.id)).size).toBe(25);
      order.forEach((t, i) => expect(Boolean(t.wall)).toBe(EARTH.numbers.capitals.includes(i)));
    }
  });

  it('has the perks from the plan, in table order', () => {
    const rows = [...plan.matchAll(/^\| ([A-Z][\w' ]+) \| (\d+) \| .+ \|$/gm)].map((m) => [m[1], Number(m[2])]);
    expect(EARTH.perks.map((p) => [p.name, p.cost])).toEqual(rows.slice(-14));
  });

  it('lines up its lists', () => {
    const n = EARTH.numbers;
    expect(EARTH.teamUpNames).toHaveLength(n.teamUps.length);
    expect(EARTH.bonkUpgradeNames).toHaveLength(n.bonkUpgradeCosts.length);
    expect(EARTH.armyUpgradeNames).toHaveLength(n.armyUpgradeCosts.length);
    expect(n.weaponBaseCost).toHaveLength(20);
    expect(n.weaponOutput).toHaveLength(20);
  });
});
