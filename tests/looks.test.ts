import { readFileSync } from 'node:fs';
import { afterEach, describe, expect, it } from 'vitest';
import { AIR, airOf, LAND_OF_LEVEL, LAND_OF_PLACE, landOf, LANDS, RAINY } from '../src/data/lands.ts';
import { LEVELS } from '../src/data/levels/index.ts';
import { bitArt } from '../src/ui/art/bits.ts';
import { defenderArt } from '../src/ui/art/defenders.ts';
import { weaponArt } from '../src/ui/art/looks.ts';
import { COLORS, paperNow, usePaper, useTheme, type Doodle } from '../src/ui/art/pen.ts';
import { guyArt, looksOf } from '../src/ui/art/scene.ts';
import { modelOf } from '../src/ui/three/models.ts';

const LOOKS_3D = ['blocks', 'poly', 'real'] as const;
const css = readFileSync(new URL('../src/ui/looks.css', import.meta.url), 'utf8');
/** The colors a look has on the page. */
function colorsOf(selector: string): Record<string, string> {
  const from = css.indexOf(`:root.${selector} {`);
  expect(from, selector).toBeGreaterThanOrEqual(0);
  return Object.fromEntries([...css.slice(from, css.indexOf('}', from)).matchAll(/--([\w-]+): (#[0-9a-f]+);/g)].map(([, name, value]) => [name, value]));
}
const places = Object.values(LEVELS).flatMap((level) => level.continents.flatMap((c) => c.territories.map((t) => ({ level: level.id, id: t.id }))));

describe('the four looks', () => {
  afterEach(() => { useTheme('notebook'); usePaper('light'); });

  it('uses the same colors on the page and in the pictures', () => {
    const pairs = [['blocks', 'light', 'look-blocks'], ['blocks', 'dark', 'look-blocks.dark'], ['poly', 'light', 'look-poly'], ['poly', 'dark', 'look-poly.dark'], ['real', 'light', 'look-real']] as const;
    for (const [look, paper, selector] of pairs) {
      useTheme(look);
      usePaper(paper);
      const page = colorsOf(selector);
      for (const [name, color] of Object.entries(COLORS)) if (page[name]) expect(color.toLowerCase(), `${selector} ${name}`).toBe(page[name]);
    }
  });

  it('never brings notebook paper into a 3D look, on any level', () => {
    for (const paper of ['light', 'dark', 'space', 'galaxy', 'universe', 'multiverse'] as const) {
      useTheme('notebook');
      expect(paperNow(paper)).toBe(paper);
      for (const look of LOOKS_3D) {
        useTheme(look);
        expect(paperNow(paper).startsWith(look)).toBe(true);
      }
    }
  });

  it('has a land for every level, and names only places that exist', () => {
    for (const { level, id } of places) expect(Object.values(LANDS)).toContain(landOf(level, id));
    expect(Object.keys(LAND_OF_LEVEL).sort()).toEqual(Object.keys(LEVELS).sort());
    const ids = places.map((place) => place.id);
    expect([...Object.keys(LAND_OF_PLACE), ...RAINY].filter((id) => !ids.includes(id))).toEqual([]);
    for (const { level, id } of places) expect(airOf(level, id)).toBe(AIR[RAINY.includes(id) ? 'rain' : LAND_OF_PLACE[id] ?? LAND_OF_LEVEL[level]]);
  });

  it('builds a clean model of every weapon, defender, postcard thing and Guy', () => {
    const arts: [string, Doodle][] = places.map(({ id }) => [id, defenderArt(id)]);
    for (const level of Object.values(LEVELS)) {
      level.weapons.forEach((weapon, i) => arts.push([weapon.name, weaponArt(level.id, i, 'item')], [weapon.name, weaponArt(level.id, i, 'troop')]));
      for (const card of level.postcards) for (const name of [card.hero, ...(card.good ?? []), ...(card.bad ?? [])]) if (name) arts.push([name, bitArt(name)]);
    }
    for (const pose of ['idle', 'walk', 'lift'] as const) arts.push([pose, guyArt(looksOf(1, 5), pose, false)]);
    // Cubes are sampled from a canvas, which Node does not have: scripts/check.mjs looks at those in a browser.
    for (const look of ['poly', 'real'] as const) {
      for (const [name, art] of new Map(arts)) {
        const { parts } = modelOf(art, look, false);
        expect(parts.length, `${look} ${name}`).toBeGreaterThan(0);
        for (const { geo } of parts) {
          const points = geo.getAttribute('position').array;
          expect(points.length, `${look} ${name}`).toBeGreaterThan(0);
          expect(points.every(Number.isFinite), `${look} ${name}`).toBe(true);
        }
      }
    }
  });
});
