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

/** Snacks in the air, snack owners behind boxes, or all of them on the run under a big rock. They take turns. */
export type RaidKind = 'throw' | 'hide' | 'rock';
const TURNS: RaidKind[] = ['throw', 'hide', 'rock'];
export const nextRaid = (state: GameState): RaidKind => TURNS[state.stats.raids % TURNS.length];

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
/** The big rock came down here, on all of these. */
export interface Slam {
  x: number;
  reach: number;
  caught: Catch[];
}

/** One raid. Places are parts of the width, heights parts of the room above the ground. */
export class Raid {
  readonly snacks: Snack[] = [];
  time = 0;
  caught = 0;
  points = 0;
  streak = 0;
  private wait = 0;
  /** The big rock: where it hangs, where it should go, how far it reaches, and seconds until it lands. */
  rockX = 0.7;
  aim = 0.7;
  reach: number = RAID.rock.reach;
  slamIn: number = RAID.rock.slam;
  private slams: Slam[] = [];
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
    // A rock that grows is enough of a prize.
    if (this.kind === 'rock') return 1;
    return 1 + RAID.streaks.filter((count) => this.streak >= count).length;
  }

  step(dt: number): void {
    this.time += dt;
    for (const snack of this.snacks) snack.age += dt;
    for (let i = this.snacks.length - 1; i >= 0; i--) if (this.snacks[i].age >= this.snacks[i].flight) this.snacks.splice(i, 1);
    if (this.kind === 'rock') return this.stepRock(dt);
    this.wait -= dt;
    // The last ones still have time to come down.
    const hides = this.kind === 'hide';
    if (this.wait > 0 || this.left < (hides ? RAID.hide.up[1] : RAID.flight[0])) return;
    const part = this.time / RAID.seconds;
    const ease = ([slow, fast]: readonly [number, number]): number => slow + (fast - slow) * part;
    this.wait = ease(hides ? RAID.hide.every : RAID.every);
    const { rng } = this;
    const { kind, ref } = this.anyone();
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

  private stepRock(dt: number): void {
    const { rock } = RAID;
    this.rockX += (this.aim - this.rockX) * Math.min(1, dt * rock.follow);
    this.slamIn -= dt;
    if (this.slamIn <= 0) {
      this.slamIn += rock.slam;
      this.slam();
    }
    this.wait -= dt;
    if (this.wait > 0 || this.left < rock.last) return;
    const part = this.time / RAID.seconds;
    const ease = ([slow, fast]: readonly [number, number]): number => slow + (fast - slow) * part;
    this.wait = ease(rock.every);
    const { rng } = this;
    const flight = ease(rock.run) * between(rng, 0.9, 1.1);
    const right = rng.next() < 0.5;
    const count = rock.group[0] + Math.floor(rng.next() * (rock.group[1] - rock.group[0] + 1));
    for (let i = 0; i < count; i++) {
      const start = 0.04 + i * rock.gap;
      this.snacks.push({ ...this.anyone(), age: 0, flight, peak: 0, from: right ? 1 + start : -start, to: right ? start - 0.25 : 1.25 - start, turn: right ? -1 : 1 });
    }
  }

  private slam(): void {
    const caught: Catch[] = [];
    const { x, reach } = { x: this.rockX, reach: this.reach };
    const geese = this.snacks.some((snack) => snack.kind === 'bad' && Math.abs(this.place(snack).x - x) <= reach);
    for (const snack of [...this.snacks]) if (Math.abs(this.place(snack).x - x) <= reach) caught.push(this.take(snack));
    this.reach = geese ? RAID.rock.reach : Math.min(RAID.rock.most, this.reach + RAID.rock.grows * caught.length);
    this.slams.push({ x, reach, caught });
  }

  /** Where the rock came down since the last look. */
  landed(): Slam[] {
    return this.slams.splice(0);
  }

  /** For the keyboard: send the rock where most of them are, but not where the goose is. */
  aimAtCrowd(): void {
    const soon = this.slamIn;
    const at = this.snacks.map((snack) => ({ snack, x: this.place(snack).x + ((snack.to - snack.from) / snack.flight) * soon }));
    let most = 0;
    for (const { x } of at) {
      if (x < 0 || x > 1) continue;
      const near = at.filter((other) => Math.abs(other.x - x) <= this.reach);
      const worth = near.some(({ snack }) => snack.kind === 'bad') ? 0 : near.reduce((sum, { snack }) => sum + (snack.kind === 'gold' ? RAID.goldPoints : 1), 0);
      if (worth <= most) continue;
      most = worth;
      this.aim = x;
    }
  }

  /** A snack, a golden one, or something nobody wants. */
  private anyone(): Pick<Snack, 'ref' | 'kind'> {
    const { rng } = this;
    const luck = rng.next();
    const kind = luck < RAID.bad ? 'bad' : luck < RAID.bad + RAID.gold ? 'gold' : 'good';
    const pick = (list: readonly string[]): string => list[Math.floor(rng.next() * list.length)];
    return { kind, ref: kind === 'gold' ? GOLD_SNACK : pick(kind === 'bad' ? NOT_SNACKS : this.foods) };
  }

  /** For somebody behind a box, `y` says how much of them is up. */
  place(snack: Snack): { x: number; y: number } {
    const part = snack.age / snack.flight;
    if (this.kind === 'rock') return { x: snack.from + (snack.to - snack.from) * part, y: 0 };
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
