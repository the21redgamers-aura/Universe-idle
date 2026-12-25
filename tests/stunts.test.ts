import { describe, expect, it } from 'vitest';
import { LEVELS } from '../src/data/levels/index.ts';
import { STUNT, STUNTS } from '../src/data/stunts.ts';
import { arriveAtTarget } from '../src/engine/actions.ts';
import type { GameEvent } from '../src/engine/events.ts';
import { currentTarget } from '../src/engine/formulas.ts';
import { rngFor } from '../src/engine/rng.ts';
import { fromCode, toCode } from '../src/engine/save.ts';
import { nudgeStunt, setOffStunt, stuntDamage, stuntHere } from '../src/engine/stunts.ts';
import { tick } from '../src/engine/tick.ts';
import { bitArt, hasBit } from '../src/ui/art/bits.ts';
import { game, N } from './helpers.ts';

const at = (conquered = 5) => game((s) => {
  s.run.conquered = conquered;
  s.stats.territoriesEver = 9;
  s.run.owned[0] = 5;
  arriveAtTarget(s);
});

describe('the thing in front of a place', () => {
  it('is somewhere in front of every place without a wall, and nowhere else', () => {
    const places = Object.values(LEVELS).flatMap(({ continents, numbers }) => continents.flatMap(({ territories }) => territories).filter((_, i) => !numbers.capitals.includes(i)));
    expect(Object.keys(STUNTS).sort()).toEqual(places.map(({ id }) => id).sort());
    for (const { art, flies } of Object.values(STUNTS)) for (const name of [art, flies ?? art]) {
      expect(hasBit(name), name).toBe(true);
      expect(bitArt(name).box).toHaveLength(4);
    }
  });

  it('has its own name and its own joke everywhere', () => {
    const all = Object.values(STUNTS);
    expect(new Set(all.map(({ name }) => name)).size).toBe(all.length);
    expect(new Set(all.map(({ line }) => line)).size).toBe(all.length);
  });

  it('goes off after enough bonks, hits the place, and needs a rest', () => {
    const s = at();
    const seen: GameEvent[] = [];
    const id = currentTarget(s)!.id;
    const damage = stuntDamage(s);
    for (let i = 1; i < STUNT.bonks; i++) expect(nudgeStunt(s, (event) => seen.push(event))).toBe(false);
    expect(s.run.territoryDamage).toBe(0);
    expect(nudgeStunt(s, (event) => seen.push(event))).toBe(true);
    expect(s.run.territoryDamage).toBeCloseTo(damage);
    expect(seen).toEqual([{ type: 'stunt', id, first: true, damage, perfect: false }]);
    expect(s.stunts).toEqual([id]);
    expect(stuntHere(s)).toBe(null);
    expect(nudgeStunt(s)).toBe(false);
    for (let t = 0; t < STUNT.restSeconds + 1; t++) tick(s, 1, rngFor({ seed: 1 }));
    expect(stuntHere(s)).not.toBe(null);
  });

  it('hits harder the better it is done, and never less than a plain one', () => {
    const [plain, perfect] = [0, 1].map((skill) => {
      const s = at();
      expect(setOffStunt(s, currentTarget(s)!.id, skill)).toBe(true);
      expect(s.stats.stuntsPerfect).toBe(skill);
      return s.run.territoryDamage;
    });
    expect(perfect / plain).toBeCloseTo(STUNT.best);
  });

  it('does nothing when the place fell while it was still in the air', () => {
    const s = at();
    const { id } = currentTarget(s)!;
    s.run.conquered += 1;
    arriveAtTarget(s);
    expect(setOffStunt(s, id, 1)).toBe(false);
    expect(s.stats.stunts).toBe(0);
  });

  it('is new in front of the next place', () => {
    const s = at();
    for (let i = 0; i < STUNT.bonks; i++) nudgeStunt(s);
    nudgeStunt(s);
    s.run.conquered += 1;
    arriveAtTarget(s);
    expect(s.run.stuntIn).toBe(0);
    expect(stuntHere(s)).not.toBe(null);
  });

  it('stays away from walls, raids, beginners and everybody who may not bonk', () => {
    expect(stuntHere(at(N.capitals[1]))).toBe(null);
    const raid = at();
    raid.run.raidLeft = 5;
    expect(stuntHere(raid)).toBe(null);
    const fresh = at(1);
    fresh.stats.territoriesEver = 1;
    expect(stuntHere(fresh)).toBe(null);
  });

  it('survives a save, and forgets things that do not exist', () => {
    const s = at();
    s.stunts = ['norway', 'atlantis', 'italy'];
    s.run.stuntHits = 99;
    s.run.stuntIn = 1e9;
    const back = fromCode(toCode(s));
    expect([...back.stunts].sort()).toEqual(['italy', 'norway']);
    expect(back.stats.stuntsSeen).toBe(2);
    expect(back.run.stuntHits).toBeLessThan(STUNT.bonks);
    expect(back.run.stuntIn).toBe(STUNT.restSeconds);
  });
});
