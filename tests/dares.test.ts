import { describe, expect, it } from 'vitest';
import { DARE_PRIZES, DARE_RULES, DARES } from '../src/data/dares.ts';
import { arriveAtTarget, bonk, startSiege } from '../src/engine/actions.ts';
import { acceptDare, dareCount, dropDare, prizeGift, takePrize } from '../src/engine/dares.ts';
import { currentTarget } from '../src/engine/formulas.ts';
import { catchUp } from '../src/engine/offline.ts';
import { rngFor } from '../src/engine/rng.ts';
import { fromCode, toCode } from '../src/engine/save.ts';
import type { GameState } from '../src/engine/state.ts';
import { tick } from '../src/engine/tick.ts';
import { game, N, recorder } from './helpers.ts';

const waiting = (change: (s: GameState) => void = () => {}) => game((s) => {
  s.progress.firstCapitalDone = true;
  s.progress.unlocked.map = true;
  s.run.conquered = 5;
  s.run.owned[0] = 5;
  arriveAtTarget(s);
  change(s);
});
const run = (s: GameState, seconds: number, emit = recorder().emit): void => {
  const rng = rngFor(s);
  for (let t = 0; t < seconds - 1e-9; t += 0.1) tick(s, 0.1, rng, { emit });
};
const dared = (id: string) => waiting((s) => Object.assign(s.run, { dare: id, dareStage: 'offer', dareLeft: 30 }));

describe('dares', () => {
  it('come while a place takes long, and leave without an answer', () => {
    const s = waiting();
    run(s, DARE_RULES.everySeconds - 1);
    expect(s.run.dare).toBe('');
    run(s, 2);
    expect(s.run.dare).toBe('quick');
    run(s, DARE_RULES.offerSeconds + 1);
    expect(s.run.dare).toBe('');
    run(s, DARE_RULES.everySeconds + 1);
    expect(s.run.dare).not.toBe('quick');
  });

  it('stay away in the first minutes, in a siege, and while nobody plays', () => {
    const early = waiting((x) => { x.run.conquered = DARE_RULES.fromTaken - 1; arriveAtTarget(x); });
    run(early, DARE_RULES.everySeconds + 5);
    expect(early.run.dare).toBe('');
    const siege = waiting((x) => { x.run.conquered = N.capitals[1]; arriveAtTarget(x); x.run.dareIn = 0; });
    startSiege(siege);
    run(siege, 5);
    expect(siege.run.dare).toBe('');
    const away = dared('quick');
    catchUp(away, 600);
    expect(away.run.dare).toBe('');
    const prize = dared('quick');
    prize.run.dareStage = 'won';
    catchUp(prize, 600);
    expect(prize.run.dareStage).toBe('won');
  });

  it('count from the moment you say yes', () => {
    const s = dared('quick');
    s.stats.bonks = 500;
    expect(acceptDare(s)).toBe(true);
    expect(dareCount(s)).toBe(0);
    const { events, emit } = recorder();
    for (let i = 0; i < DARES[0].goal; i++) bonk(s);
    run(s, 0.1, emit);
    expect(events).toContainEqual({ type: 'dareOver', id: 'quick', won: true });
    expect(s.run.dareStage).toBe('won');
    run(s, 200);
    expect(s.run.dareStage).toBe('won');
  });

  it('ask only for what can be done right now', () => {
    const offered = (change: (s: GameState) => void): Set<string> => {
      const s = waiting(change);
      const seen = new Set<string>();
      for (let i = 0; i < DARES.length; i++) {
        s.run.dareIn = 0;
        s.run.territoryDamage = 0;
        run(s, 0.1);
        seen.add(s.run.dare);
        dropDare(s);
      }
      return seen;
    };
    const poor = offered((s) => { s.run.raidIn = 90; s.run.loot = 0; });
    expect(poor).toContain('news');
    for (const id of ['buffet', 'spree', 'needles']) expect(poor, id).not.toContain(id);
    const ready = offered((s) => { s.run.loot = 1e6; s.run.earned = 1e6; s.run.owned = s.run.owned.map((_, i) => (i < 4 ? 30 : 0)); s.progress.unlocked.upgrades = true; s.run.conquered = 12; arriveAtTarget(s); });
    for (const id of ['buffet', 'spree', 'needles']) expect(ready, id).toContain(id);
  });

  it('cost nothing when they fail', () => {
    const s = dared('quick');
    acceptDare(s);
    const { events, emit } = recorder();
    const { loot } = s.run;
    run(s, DARES[0].seconds + 0.2, emit);
    expect(events).toContainEqual({ type: 'dareOver', id: 'quick', won: false });
    expect(s.run.dare).toBe('');
    expect(s.run.loot).toBeGreaterThanOrEqual(loot);
  });

  it('doing nothing wins the still one, and a single bonk loses it', () => {
    const good = dared('still');
    acceptDare(good);
    run(good, 15.2);
    expect(good.run.dareStage).toBe('won');
    const bad = dared('still');
    acceptDare(bad);
    bonk(bad);
    run(bad, 0.1);
    expect(bad.run.dare).toBe('');
  });

  it('pay the prize you pick, once', () => {
    const won = () => { const s = dared('still'); s.run.dareStage = 'won'; return s; };
    const [bag, hit, rest] = DARE_PRIZES;
    const a = won();
    const gift = prizeGift(a, bag);
    const { loot } = a.run;
    expect(gift).toBeGreaterThan(0);
    expect(takePrize(a, 'loot')).toBe(true);
    expect(a.run.loot - loot).toBeCloseTo(gift, 6);
    expect(takePrize(a, 'loot')).toBe(false);
    const b = won();
    takePrize(b, 'hit');
    expect(b.run.territoryDamage).toBeCloseTo(currentTarget(b)!.health * hit.healthShare!, 6);
    const c = won();
    expect(takePrize(c, rest.id)).toBe(false);
    c.run.moves[0] = 30;
    expect(takePrize(c, rest.id)).toBe(true);
    expect(c.run.moves[0]).toBe(0);
  });

  it('survive a save, and a strange one is dropped', () => {
    const s = dared('needle');
    acceptDare(s);
    expect(fromCode(toCode(s))!.run.dareStage).toBe('on');
    s.run.dare = 'juggle';
    expect(fromCode(toCode(s))!.run.dare).toBe('');
  });
});
