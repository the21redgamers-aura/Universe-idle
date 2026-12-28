import { describe, expect, it } from 'vitest';
import { LEVELS } from '../src/data/levels/index.ts';
import { PLAY } from '../src/data/postcards.ts';
import { RULES } from '../src/data/rules.ts';
import { findPostcards, scorePostcard } from '../src/engine/actions.ts';
import { globalMult, lootPerSec, postcardMult } from '../src/engine/formulas.ts';
import {
  CatchPlay, MemoryPlay, newPlay, OddPlay, StackPlay, SteerPlay, StopPlay, ThrowPlay, WhackPlay, type Play,
} from '../src/engine/play.ts';
import { rngFor, type Rng } from '../src/engine/rng.ts';
import { fromCode, toCode } from '../src/engine/save.ts';
import { tick } from '../src/engine/tick.ts';
import { hasBit } from '../src/ui/art/bits.ts';
import { game } from './helpers.ts';

const STEP = 1 / 60;
const all = Object.values(LEVELS).flatMap((level) => level.postcards.map((card) => ({ card, level })));

/** Would a throw from here hit? Tries it on a copy. */
function wouldHit(play: ThrowPlay, x: number, y: number): boolean {
  const copy = Object.assign(Object.create(ThrowPlay.prototype), play, { shot: null, notes: [], rng: rngFor({ seed: 1 }) }) as ThrowPlay;
  copy.aim(x, y);
  copy.press();
  for (let i = 0; i < 600 && copy.shot; i++) copy.step(STEP);
  return copy.hits > play.hits;
}

/** Someone who is good at this, with a human pace. */
function expert(play: Play): void {
  if (play instanceof StopPlay) {
    if (play.at >= play.spot - (play.card.slides ? PLAY.stop.slide : 0)) play.press();
  } else if (play instanceof StackPlay) {
    const under = play.tower[play.tower.length - 1] ?? PLAY.width / 2;
    if (Math.abs(play.x - under) < 8) play.press();
  } else if (play instanceof CatchPlay) {
    const next = play.things.filter((t) => !t.bad).sort((a, b) => (PLAY.catch.line - a.y) / a.speed - (PLAY.catch.line - b.y) / b.speed)[0];
    if (next) play.aim(next.x, 200);
  } else if (play instanceof MemoryPlay) {
    if (play.open.length === 2) return;
    const [open] = play.open;
    const i = play.cards.findIndex((ref, k) => !play.found.has(k) && k !== open && (open === undefined || ref === play.cards[open]));
    play.aim(MemoryPlay.spot(i)[0], MemoryPlay.spot(i)[1]);
    play.press();
  } else if (play instanceof OddPlay) {
    play.aim(...play.crowd[play.odd]);
    play.press();
  } else if (play instanceof ThrowPlay) {
    if (play.shot) return;
    for (let x = 130; x < PLAY.width; x += 30) for (let y = 40; y < 280; y += 30) {
      if (!wouldHit(play, x, y)) continue;
      play.aim(x, y);
      return play.press();
    }
  } else if (play instanceof WhackPlay) {
    const i = play.holes.findIndex((guest) => guest && !guest.bad && !guest.hit && guest.total - guest.left > 0.3);
    if (i < 0) return;
    play.aim(WhackPlay.spot(i)[0], WhackPlay.spot(i)[1] - 38);
    play.press();
  } else if (play instanceof SteerPlay) {
    const near = play.things.filter((t) => t.x > PLAY.steer.x - 40 && t.x < PLAY.steer.x + 150).sort((a, b) => a.x - b.x)[0];
    if (!near) return;
    play.aim(0, near.snack ? near.y : near.y > 190 ? near.y - 80 : near.y + 80);
  }
}
function finish(play: Play, player: (play: Play) => void): number {
  for (let i = 0; i < 60 * 200 && !play.done; i++) {
    player(play);
    play.step(STEP);
  }
  expect(play.done).toBe(true);
  return play.stars;
}

describe('the Scrapbook', () => {
  it('has a card for every place, and one for a weapon', () => {
    for (const { continents, postcards, weapons } of Object.values(LEVELS)) {
      const places = continents.flatMap((c) => c.territories.map((t) => t.id));
      expect(postcards.flatMap((c) => c.place ?? []).sort()).toEqual([...places].sort());
      for (const { weapon } of postcards.filter((c) => !c.place)) expect(weapons[weapon!]).toBeDefined();
      expect(new Set(postcards.map((c) => c.title)).size).toBe(postcards.length);
    }
  });
  it('has a drawing for everything', () => {
    const places = new Set(Object.values(LEVELS).flatMap((l) => l.continents.flatMap((c) => c.territories.map((t) => t.id))));
    for (const { card } of all) for (const ref of [card.hero, card.target, ...(card.good ?? []), ...(card.bad ?? [])]) if (ref) expect(hasBit(ref) || places.has(ref), ref).toBe(true);
  });
  it.each(all)('$card.title: a good player gets 3 stars', ({ card }) => {
    const rng: Rng = rngFor({ seed: 5 });
    const results = Array.from({ length: 5 }, () => finish(newPlay(card, rng), expert)).sort();
    expect(results[2]).toBe(3);
  });
  it.each(all)('$card.title: doing nothing never crashes, and gets no stars', ({ card }) => {
    const play = newPlay(card, rngFor({ seed: 9 }));
    for (let i = 0; i < 60 * 40 && !play.done; i++) play.step(STEP);
    // Sitting in the middle of the road can be lucky for a while. Everything else needs hands.
    if (card.kind !== 'steer' && card.kind !== 'catch') expect(play.stars).toBe(0);
  });
  it('finds cards by taking places and owning weapons, and keeps them', () => {
    const state = game();
    findPostcards(state);
    expect(state.progress.postcards.every((stars) => stars === -1)).toBe(true);
    state.run.conquered = 2;
    state.run.owned[9] = 10;
    state.run.owned[0] = 0;
    findPostcards(state);
    expect(state.progress.postcards.filter((stars) => stars === 0)).toHaveLength(3);
    state.run.conquered = 0;
    findPostcards(state);
    expect(state.progress.postcards.filter((stars) => stars === 0)).toHaveLength(3);
  });
  it('pays for stars, rests, and only gets better', () => {
    const state = game((s) => {
      s.run.owned[0] = 10;
      s.run.conquered = 1;
      s.progress.postcards[0] = 0;
    });
    const before = globalMult(state);
    const pay = RULES.postcards.paySeconds * 3 * lootPerSec(state) * (1 + 3 * RULES.postcards.starBonus);
    expect(scorePostcard(state, 0, 3)).toBeCloseTo(pay);
    expect(globalMult(state) / before).toBeCloseTo(1 + 3 * RULES.postcards.starBonus);
    expect(scorePostcard(state, 0, 1)).toBe(0);
    expect(state.progress.postcards[0]).toBe(3);
    expect(scorePostcard(state, 5, 3)).toBe(0);
    tick(state, RULES.postcards.restSeconds, rngFor({ seed: 1 }));
    expect(scorePostcard(state, 0, 1)).toBeGreaterThan(0);
  });
  it('is saved, and an old save finds its cards again', () => {
    const state = game((s) => {
      s.run.conquered = 3;
      s.progress.postcards[1] = 2;
    });
    expect(postcardMult(fromCode(toCode(state)))).toBe(1 + 2 * RULES.postcards.starBonus);
    delete (state.progress as Partial<typeof state.progress>).postcards;
    const old = fromCode(toCode(state));
    findPostcards(old);
    expect(old.progress.postcards.filter((stars) => stars === 0)).toHaveLength(3);
  });
});

describe('a tower with weight', () => {
  const card = all.find(({ card: { kind } }) => kind === 'stack')!.card;
  const { width, misses } = PLAY.stack;
  const middle = PLAY.width / 2;
  /** A tower with these pieces, and one more that is just about to land. */
  const land = (tower: number[], x: number): StackPlay => {
    const play = new StackPlay(card, rngFor({ seed: 1 }));
    play.tower = tower;
    play.dropX = x;
    play.dropY = play.topY() - 1;
    play.step(STEP);
    return play;
  };
  const settle = (play: StackPlay): void => { for (let i = 0; i < 600 && play.falling; i++) play.step(STEP); };

  it('stands while the weight is over the piece below', () => {
    const play = land([middle, middle], middle + width * 0.45);
    expect(play.falling).toBeNull();
    expect(play.tower).toHaveLength(3);
    expect(play.weakest()).toMatchObject({ joint: 1 });
    expect(play.weakest().lean).toBeCloseTo(0.9);
  });

  it('tips over when a piece sticks out too far, and costs one try', () => {
    const play = land([middle, middle], middle + width * 0.6);
    expect(play.falling).toMatchObject({ joint: 1, side: 1 });
    settle(play);
    expect(play.tower).toHaveLength(2);
    expect(play.misses).toBe(1);
    expect(play.lost).toHaveLength(1);
  });

  it('falls from the bottom when small steps to one side add up', () => {
    const step = width * 0.3;
    const play = land([middle, middle + step, middle + step * 2], middle + step * 3);
    expect(play.falling?.joint).toBe(0);
    settle(play);
    expect(play.tower).toHaveLength(1);
    expect(play.lost).toHaveLength(3);
  });

  it('can be saved with a piece on the other side', () => {
    const step = width * 0.3;
    const play = land([middle, middle + step, middle + step * 2], middle + step * 1.2);
    expect(play.falling).toBeNull();
  });

  it('is over after the last try, with the stars of the highest tower', () => {
    const play = land([middle, middle, middle, middle], middle);
    play.misses = misses - 1;
    play.dropX = middle + width;
    play.dropY = play.topY() - 1;
    play.step(STEP);
    settle(play);
    expect(play.done).toBe(true);
    expect(play.stars).toBe(1);
  });
});
