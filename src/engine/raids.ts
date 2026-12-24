/** Raids: when one can start, what a catch is worth, and the flying snacks themselves. Numbers are in data/raids.ts. */
import { GOLD_SNACK, NOT_SNACKS, RAID, SNACKS } from '../data/raids.ts';
import { dealDamage, gainLoot } from './actions.ts';
import { ignoreEvents, type EventSink } from './events.ts';
import { atCapital, currentTarget, levelIsDone, might, secondsToCapture } from './formulas.ts';
import { between, type Rng } from './rng.ts';
import { gearMult } from './souvenirs.ts';
import { levelOf, type GameState } from './state.ts';

/** There is a pantry here, whether or not Guy may open it right now. */
export function raidPossible(state: GameState): boolean {
  const { run, progress } = state;
  if (run.conquered < RAID.fromTaken || levelIsDone(state) || run.siege || run.lost >= 0) return false;
  return atCapital(state) ? progress.firstCapitalDone : secondsToCapture(state) > RAID.minSecondsLeft;
}

export function startRaid(state: GameState): boolean {
  const { run, stats } = state;
  if (run.raidIn > 0 || run.raidLeft > 0 || !raidPossible(state)) return false;
  run.raidLeft = RAID.seconds;
  run.raidIn = RAID.restSeconds;
  stats.raids += 1;
  return true;
}

/** Snacks in the air, or snack owners behind boxes. They take turns. */
export type RaidKind = 'throw' | 'hide';
export const nextRaid = (state: GameState): RaidKind => (state.stats.raids % 2 === 0 ? 'throw' : 'hide');

/** War Frenzy does not count, so nobody has to wait for it. */
export const raidGift = (state: GameState, points = 1): number => points * RAID.pointSeconds * might(state) * gearMult(state, 'raid');

/** Something was caught. Returns the loot it paid. */
export function raidCatch(state: GameState, points: number, emit: EventSink = ignoreEvents): number {
  const { run } = state;
  const most = RAID.goldPoints * (RAID.streaks.length + 1);
  if (run.raidLeft <= 0 || !(points > 0)) return 0;
  const count = Math.min(points, most);
  const gift = raidGift(state, count);
  state.stats.snacksCaught += 1;
  gainLoot(state, gift);
  if (!currentTarget(state) || run.siege || run.lost >= 0) return gift;
  if (atCapital(state)) run.wall *= 1 - count * RAID.wallShare * gearMult(state, 'raid');
  else dealDamage(state, gift, emit);
  return gift;
}

/** The food of a place: its own from the Scrapbook first, then what everybody has. */
export function snacksOf(state: GameState): string[] {
  const { postcards } = levelOf(state);
  const card = postcards.find(({ place }) => place === currentTarget(state)?.id);
  const own = card && ['catch', 'steer', 'stack'].includes(card.kind) ? card.good! : [];
  return [...own, ...own, ...SNACKS[state.levelId]];
}

export interface Snack {
  ref: string;
  kind: 'good' | 'bad' | 'gold';
  age: number;
  flight: number;
  from: number;
  to: number;
  peak: number;
  turn: number;
}

export type Catch = { snack: Snack; points: number };

/** One raid. Places are parts of the width, heights parts of the room above the ground. */
export class Raid {
  readonly snacks: Snack[] = [];
  time = 0;
  caught = 0;
  points = 0;
  streak = 0;
  private wait = 0;
  private readonly foods: string[];
  private readonly rng: Rng;
  readonly kind: RaidKind;

  constructor(foods: string[], rng: Rng, kind: RaidKind = 'throw') {
    this.kind = kind;
    this.foods = foods;
    this.rng = rng;
  }

  get left(): number {
    return Math.max(0, RAID.seconds - this.time);
  }
  get done(): boolean {
    return this.time >= RAID.seconds;
  }
  get mult(): number {
    return 1 + RAID.streaks.filter((count) => this.streak >= count).length;
  }

  step(dt: number): void {
    this.time += dt;
    for (const snack of this.snacks) snack.age += dt;
    for (let i = this.snacks.length - 1; i >= 0; i--) if (this.snacks[i].age >= this.snacks[i].flight) this.snacks.splice(i, 1);
    this.wait -= dt;
    // The last ones still have time to come down.
    const hides = this.kind === 'hide';
    if (this.wait > 0 || this.left < (hides ? RAID.hide.up[1] : RAID.flight[0])) return;
    const part = this.time / RAID.seconds;
    const ease = ([slow, fast]: readonly [number, number]): number => slow + (fast - slow) * part;
    this.wait = ease(hides ? RAID.hide.every : RAID.every);
    const { rng } = this;
    const luck = rng.next();
    const kind = luck < RAID.bad ? 'bad' : luck < RAID.bad + RAID.gold ? 'gold' : 'good';
    const pick = (list: readonly string[]): string => list[Math.floor(rng.next() * list.length)];
    const ref = kind === 'gold' ? GOLD_SNACK : pick(kind === 'bad' ? NOT_SNACKS : this.foods);
    if (hides) {
      const free = RAID.hide.boxes.filter((x) => !this.snacks.some((snack) => snack.from === x));
      const x = free[Math.floor(rng.next() * free.length)];
      if (x !== undefined) this.snacks.push({ ref, kind, age: 0, flight: Math.min(this.left, ease(RAID.hide.up)), peak: 1, from: x, to: x, turn: 0 });
      return;
    }
    this.snacks.push({
      ref, kind, age: 0,
      flight: between(rng, RAID.flight[0], RAID.flight[1]), peak: between(rng, RAID.peak[0], RAID.peak[1]),
      from: between(rng, 0.62, 0.92), to: between(rng, 0.08, 0.62), turn: between(rng, -4, 4),
    });
  }

  /** For somebody behind a box, `y` says how much of them is up. */
  place(snack: Snack): { x: number; y: number } {
    const part = snack.age / snack.flight;
    if (this.kind === 'hide') return { x: snack.from, y: Math.min(1, part / RAID.hide.rise, (1 - part) / RAID.hide.rise) };
    return { x: snack.from + (snack.to - snack.from) * part, y: 4 * snack.peak * part * (1 - part) };
  }

  /** `near` says how far away one is, in heights. Null when nothing was close enough: that ends the streak. */
  grab(near: (snack: Snack) => number): Catch | null {
    let best: Snack | null = null;
    for (const snack of this.snacks) if (near(snack) <= RAID.reach && (!best || near(snack) < near(best))) best = snack;
    if (best) return this.take(best);
    this.streak = 0;
    return null;
  }

  /** For the keyboard: the one that is closest to the ground on its way down, or whoever has been up the longest. */
  grabLowest(): Catch | null {
    if (this.kind === 'hide') {
      const [first] = this.snacks.filter(({ age }) => age > RAID.hide.seen);
      return first ? this.take(first) : null;
    }
    const falling = this.snacks.filter(({ age, flight }) => age > flight / 2).sort((a, b) => this.place(a).y - this.place(b).y);
    return falling.length > 0 ? this.take(falling[0]) : null;
  }

  private take(snack: Snack): Catch {
    this.snacks.splice(this.snacks.indexOf(snack), 1);
    if (snack.kind === 'bad') {
      this.streak = 0;
      return { snack, points: 0 };
    }
    this.streak += 1;
    this.caught += 1;
    const points = (snack.kind === 'gold' ? RAID.goldPoints : 1) * this.mult;
    this.points += points;
    return { snack, points };
  }
}
