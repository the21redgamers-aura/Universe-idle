import { describe, expect, it } from 'vitest';
import { GARAGE, PARTS, SLOTS } from '../src/data/garage.ts';
import { arriveAtTarget, capture, startSiege, strike, turnedPage } from '../src/engine/actions.ts';
import { conquestMult, lootPerSec } from '../src/engine/formulas.ts';
import { buildMachine, buyPart, garageOpen, partCost, strikeEvery, strikeWorth, usePart } from '../src/engine/garage.ts';
import { rngFor } from '../src/engine/rng.ts';
import { fromCode, toCode } from '../src/engine/save.ts';
import { newGame } from '../src/engine/state.ts';
import { tick } from '../src/engine/tick.ts';
import { machineBase, machineTool, partArt, wholeMachine } from '../src/ui/art/machine.ts';
import { partLine } from '../src/ui/machine-words.ts';
import { game, N, recorder } from './helpers.ts';

const owner = (scrap = 0) => game((s) => {
  s.run.conquered = 5;
  s.run.owned[0] = 5;
  s.progress.firstCapitalDone = true;
  arriveAtTarget(s);
  s.garage.scrap = scrap;
  buildMachine(s);
});

describe('the Garage', () => {
  it('opens after the first capital, and the first machine is free', () => {
    const s = newGame(1);
    expect(garageOpen(s)).toBe(false);
    expect(buildMachine(s)).toBe(false);
    s.progress.firstCapitalDone = true;
    expect(buildMachine(s)).toBe(true);
    expect(buildMachine(s)).toBe(false);
    expect(s.garage.levels.filter((level) => level === 1).length).toBe(3);
  });

  it('gets scrap from every place, more from a capital', () => {
    const s = owner();
    capture(s, 'army');
    expect(s.garage.scrap).toBe(GARAGE.scrap.place);
    while (s.run.conquered < N.capitals[1]) capture(s, 'army');
    const before = s.garage.scrap;
    capture(s, 'siege');
    expect(s.garage.scrap - before).toBe(GARAGE.scrap.capital);
  });

  it('sells parts and levels, and never more than there are', () => {
    const s = owner(9);
    expect(buyPart(s, 'kettle')).toBe(false);
    s.garage.scrap = 1000;
    expect(buyPart(s, 'kettle')).toBe(true);
    expect(s.garage.engine).toBe('kettle');
    expect(s.garage.scrap).toBe(990);
    expect(usePart(s, 'toaster')).toBe(false);
    expect(usePart(s, 'hamster')).toBe(true);
    for (let i = 1; i < GARAGE.topLevel; i++) expect(buyPart(s, 'boot')).toBe(true);
    expect(partCost(s, 'boot')).toBeNull();
    expect(buyPart(s, 'boot')).toBe(false);
  });

  it('strikes by itself, as often and as hard as it says', () => {
    const s = owner();
    s.garage.strikeIn = strikeEvery(s)[0];
    const { events, emit } = recorder();
    const rng = rngFor({ seed: 1 });
    for (let t = 0; t < 605; t++) tick(s, 0.1, rng, { emit });
    expect(events.filter(({ type }) => type === 'strike').length).toBe(5);
    const { territoryDamage } = s.run;
    const damage = strikeWorth(s) * lootPerSec(s) * conquestMult(s);
    strike(s);
    expect(s.run.territoryDamage - territoryDamage).toBeCloseTo(damage);
  });

  it('is much better than the first one once everything is bought, but not absurd', () => {
    const share = (s: ReturnType<typeof owner>): number => strikeWorth(s) / ((strikeEvery(s)[0] + strikeEvery(s)[1]) / 2);
    const s = owner(1e6);
    expect(share(s)).toBeGreaterThan(0.05);
    for (const id of ['sled', 'toaster', 'spoon']) while (buyPart(s, id));
    expect(share(s)).toBeGreaterThan(0.3);
    expect(share(s)).toBeLessThan(0.8);
  });

  it('knows that pies are made for walls, and wakes up Moves', () => {
    const s = game((one) => {
      one.run.conquered = N.capitals[1];
      one.run.owned[0] = 5;
      one.progress.firstCapitalDone = true;
      arriveAtTarget(one);
      one.garage.scrap = 1000;
      buildMachine(one);
      buyPart(one, 'spoon');
    });
    const outside = strikeWorth(s);
    startSiege(s);
    expect(strikeWorth(s)).toBeCloseTo(outside * 2);
    buyPart(s, 'megaphone');
    s.run.moves[0] = 10;
    strike(s);
    expect(s.run.moves[0]).toBeCloseTo(10 - 3);
  });

  it('survives a save and a turned page, but not cheating by accident', () => {
    const s = owner(500);
    buyPart(s, 'tub');
    expect(fromCode(toCode(s)).garage).toEqual(s.garage);
    expect(turnedPage(s, 2, 0, '').garage.body).toBe('tub');
    s.garage.engine = 'toaster';
    s.garage.levels[0] = 99;
    const back = fromCode(toCode(s)).garage;
    expect(back.engine).toBe('hamster');
    expect(back.levels[0]).toBe(GARAGE.topLevel);
    // A save from before there was a Garage starts with some scrap.
    const old = owner();
    old.stats.territoriesEver = 25;
    delete (old as Partial<typeof old>).garage;
    expect(fromCode(toCode(old)).garage.scrap).toBe(25);
  });

  it('has a picture and a clear line for every part and every machine', () => {
    expect(PARTS.filter(({ cost }) => cost === 0).map(({ slot }) => slot)).toEqual([...SLOTS]);
    for (const part of PARTS) {
      expect(partArt(part.id).shapes.length, part.id).toBeGreaterThan(0);
      for (const level of [1, 10]) expect(partLine(part, level)).not.toMatch(/undefined|NaN|\d\.\d{3}/);
      expect(partLine(part, 2)).not.toBe(partLine(part, 1));
    }
    const of = (slot: string) => PARTS.filter((part) => part.slot === slot).map(({ id }) => id);
    for (const body of of('body')) for (const engine of of('engine')) for (const tool of of('tool')) {
      const parts = { body, engine, tool };
      for (const art of [machineBase(parts), machineTool(parts), wholeMachine(parts)]) expect(art.shapes.length).toBeGreaterThan(2);
    }
  });
});
