import { describe, expect, it } from 'vitest';
import { LEVELS } from '../src/data/levels/index.ts';
import { SHOWDOWN, SHOWDOWNS } from '../src/data/showdown.ts';
import { might } from '../src/engine/formulas.ts';
import { rngFor } from '../src/engine/rng.ts';
import { fromCode, toCode } from '../src/engine/save.ts';
import { scoreShowdown, Showdown, showdownMult, showdownWaits } from '../src/engine/showdown.ts';
import { bitArt, hasBit } from '../src/ui/art/bits.ts';
import { game } from './helpers.ts';

const DT = 1 / 60;
/** Somebody who answers `late` seconds before a throw lands, and gets every n-th one wrong. */
function fight(seed: number, { late = 0.3, wrong = 0, bonksPerSecond = 5 } = {}): Showdown {
  const play = new Showdown(SHOWDOWNS[seed % SHOWDOWNS.length], rngFor(game((s) => { s.seed = seed; })));
  let count = 0;
  let rest = 0;
  const answered = new Set<object>();
  for (let t = 0; t < 240 && !play.over; t += DT) {
    for (const shot of play.thrown) {
      if (shot.back || answered.has(shot) || shot.flight - shot.age > late) continue;
      answered.add(shot);
      if (wrong && ++count % wrong === 0) continue;
      if (shot.kind === 'low') play.jump();
      else if (shot.kind === 'high') { play.duck(true); play.duck(false); } else play.bonk();
    }
    rest -= DT;
    if (play.phase === 'dizzy' && rest <= 0) {
      play.bonk();
      rest = 1 / bonksPerSecond;
    }
    play.step(DT);
  }
  return play;
}
const won = () => game((s) => { s.progress.unlocked.world = true; s.run.owned[0] = 10; });

describe('the showdown', () => {
  it('exists for every level, with things that can be drawn', () => {
    expect(SHOWDOWNS.map(({ level }) => level)).toEqual(Object.keys(LEVELS));
    for (const { low, high, gold } of SHOWDOWNS) {
      for (const ref of [...low, ...high, gold]) {
        expect(hasBit(ref), ref).toBe(true);
        expect(bitArt(ref).shapes.length, ref).toBeGreaterThan(0);
      }
    }
  });

  it('gives three stars for a clean fight, also to slow reactions', () => {
    for (let seed = 1; seed <= 30; seed++) {
      for (const late of [0.18, 0.3]) {
        const play = fight(seed, { late });
        expect([play.over, play.hits, play.stars], `seed ${seed}, ${late}`).toEqual([true, 0, 3]);
      }
    }
  });

  it('gives fewer stars for hits, and ends when there were too many', () => {
    expect(fight(3, { wrong: 9 }).stars).toBeLessThan(3);
    const asleep = fight(4, { late: -1 });
    expect(asleep.stars).toBe(0);
    expect(asleep.hits).toBe(SHOWDOWN.hits.at(-1)! + 1);
  });

  it('takes under a minute, and slow bonkers win too', () => {
    for (let seed = 1; seed <= 10; seed++) {
      expect(fight(seed).time).toBeLessThan(60);
      expect(fight(seed, { bonksPerSecond: 2 }).stars).toBe(3);
    }
  });

  it('waits until the level is yours, and keeps the best stars', () => {
    const early = game();
    expect(showdownWaits(early)).toBe(false);
    expect(scoreShowdown(early, 3)).toBe(0);
    const s = won();
    const before = might(s);
    expect(showdownWaits(s)).toBe(true);
    expect(scoreShowdown(s, 2)).toBe(2);
    expect(scoreShowdown(s, 1)).toBe(0);
    expect(scoreShowdown(s, 3)).toBe(1);
    expect(might(s) / before).toBeCloseTo(1 + 3 * SHOWDOWN.starBonus);
    expect(s.stats.bossesBeaten).toBe(1);
    expect(showdownWaits(s)).toBe(false);
    expect(showdownMult(fromCode(toCode(s)))).toBe(showdownMult(s));
  });

  it('never costs a save: an older one has no stars, and nonsense is put right', () => {
    const raw = JSON.parse(JSON.stringify(won()));
    delete raw.showdowns;
    expect(fromCode(toCode(raw)).showdowns).toEqual(SHOWDOWNS.map(() => 0));
    raw.showdowns = [9, -2, 1.5, 2, 3];
    expect(fromCode(toCode(raw)).showdowns).toEqual([3, 0, 0, 2, 3]);
  });
});
