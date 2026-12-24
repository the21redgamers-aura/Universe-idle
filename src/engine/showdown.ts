/** The last round with whoever ran the level: jump, duck, bonk it back. No drawing in here. Numbers are in data/showdown.ts. */
import { SHOWDOWN, SHOWDOWNS, type ShowdownDef, type ThrowKind } from '../data/showdown.ts';
import { PLAY } from '../data/postcards.ts';
import type { Rng } from './rng.ts';
import type { GameState } from './state.ts';

/** Its place in the list, for the level you are on. */
const placeOf = (state: GameState): number => SHOWDOWNS.findIndex(({ level }) => level === state.levelId);
export const showdownOf = (state: GameState): ShowdownDef => SHOWDOWNS[placeOf(state)];
/** The level is yours, so the boss wants to talk. */
export const showdownOpen = (state: GameState): boolean => Boolean(state.progress.unlocked.world);
export const showdownStars = (state: GameState): number => state.showdowns[placeOf(state)];
/** Nobody has won it yet. */
export const showdownWaits = (state: GameState): boolean => showdownOpen(state) && showdownStars(state) === 0;
export const showdownMult = (state: GameState): number => 1 + SHOWDOWN.starBonus * state.showdowns.reduce((sum, stars) => sum + stars, 0);

/** Writes the stars down. Returns how many are new. */
export function scoreShowdown(state: GameState, stars: number): number {
  if (!showdownOpen(state) || !Number.isInteger(stars) || stars < 0 || stars > 3) return 0;
  const place = placeOf(state);
  const more = Math.max(0, stars - state.showdowns[place]);
  state.showdowns[place] += more;
  state.stats.bossesBeaten = state.showdowns.filter((best) => best > 0).length;
  return more;
}

export interface Thrown {
  kind: ThrowKind;
  ref: string;
  age: number;
  flight: number;
  /** Bonked, and on the way back. */
  back: boolean;
}
export type FightNote = { kind: 'hit' | 'bonk' | 'back' | 'jump' | 'duck' | 'dizzy' | 'round' | 'swing'; text: string; x: number; y: number };

const { ground: GROUND } = PLAY;

export class Showdown {
  time = 0;
  round = 0;
  phase: 'calm' | 'throw' | 'dizzy' | 'over' = 'calm';
  /** What is left of the boss in this round, from 1 to 0. */
  health = 1;
  hits = 0;
  stars = 0;
  thrown: Thrown[] = [];
  /** What the boss is about to throw. */
  next: { kind: ThrowKind; ref: string } | null = null;
  guyX = SHOWDOWN.guyX;
  /** Seconds since the jump, the last bonk and the last hit. */
  jumping = -1;
  bonked = 9;
  hurt = 9;
  oof = 9;
  notes: FightNote[] = [];
  private left = SHOWDOWN.calm;
  private toThrow = SHOWDOWN.rounds[0].throws;
  private ducking = 0;
  private holds = false;
  /** Every kind comes once before luck decides. */
  private lessons: ThrowKind[] = ['low', 'high', 'gold'];
  readonly def: ShowdownDef;
  private readonly rng: Rng;
  constructor(def: ShowdownDef, rng: Rng) {
    this.def = def;
    this.rng = rng;
  }

  get over(): boolean { return this.phase === 'over'; }
  get height(): number {
    return this.jumping < 0 ? 0 : Math.sin((this.jumping / SHOWDOWN.jump.seconds) * Math.PI) * SHOWDOWN.jump.height;
  }
  get low(): boolean { return this.height <= 0 && (this.holds || this.ducking > 0); }
  /** From 0 to 1 while the boss swings for a throw. */
  get swing(): number { return this.phase === 'throw' && this.next ? Math.min(1, Math.max(0, 1 - this.left / SHOWDOWN.swing)) : 0; }
  /** The stars Guy would get if he takes no more hits. */
  get hope(): number { return SHOWDOWN.hits.filter((most) => this.hits <= most).length; }
  /** Has this kind come by before? The first of each gets a word of help. */
  isNew(kind: ThrowKind): boolean { return this.round === 0 && this.thrown.filter((t) => t.kind === kind).length === 1 && this.seen[kind] === 1; }
  private readonly seen: Record<ThrowKind, number> = { low: 0, high: 0, gold: 0 };

  status(): string {
    const { rounds } = SHOWDOWN;
    return `Round ${Math.min(rounds.length, this.round + 1)} of ${rounds.length}. ${this.hits === 0 ? 'No hits taken' : `${this.hits} of ${SHOWDOWN.hits.at(-1)! + 1} hits taken`}.`;
  }

  jump(): void {
    if (this.over || this.jumping >= 0 || this.phase === 'dizzy') return;
    this.jumping = 0;
    this.ducking = 0;
    this.note('jump', '');
  }
  /** Down and up of the key. A tap is enough for one throw. */
  duck(down: boolean): void {
    if (down && !this.over && !this.holds && this.height <= 0) {
      this.ducking = SHOWDOWN.duck;
      this.note('duck', '');
    }
    this.holds = down;
  }
  bonk(): void {
    if (this.over) return;
    this.bonked = 0;
    if (this.phase === 'dizzy') {
      this.hurtBoss(1);
      this.note('bonk', 'Bonk!', SHOWDOWN.bossX + (this.rng.next() - 0.5) * 150, GROUND - 70 - this.rng.next() * 90);
      return;
    }
    const gold = this.thrown.find((t) => t.kind === 'gold' && !t.back && t.flight - t.age <= SHOWDOWN.reach);
    if (!gold) return this.note('swing', '');
    gold.back = true;
    gold.age = 0;
    gold.flight *= 0.6;
    this.note('back', 'Back to you!');
  }

  private note(kind: FightNote['kind'], text: string, x = this.guyX, y = GROUND - 130): void {
    this.notes.push({ kind, text, x, y });
  }
  private hurtBoss(bonks: number): void {
    this.oof = 0;
    this.health = Math.max(0, this.health - bonks / SHOWDOWN.rounds[this.round].bonks);
    if (this.health > 1e-9) return;
    this.round += 1;
    this.thrown = [];
    this.next = null;
    if (this.round >= SHOWDOWN.rounds.length) {
      this.round = SHOWDOWN.rounds.length - 1;
      this.health = 0;
      this.phase = 'over';
      this.stars = this.hope;
      return;
    }
    this.health = 1;
    this.note('round', `Round ${this.round + 1}!`, PLAY.width / 2, 120);
    this.rest();
  }
  private rest(): void {
    this.phase = 'calm';
    this.left = SHOWDOWN.calm;
    this.toThrow = SHOWDOWN.rounds[this.round].throws;
  }
  private choose(): void {
    const kind = this.lessons.shift() ?? (this.rng.next() < SHOWDOWN.gold ? 'gold' : this.rng.next() < 0.5 ? 'low' : 'high');
    const { low, high, gold } = this.def;
    const from = kind === 'gold' ? [gold] : kind === 'low' ? low : high;
    this.next = { kind, ref: from[Math.floor(this.rng.next() * from.length)] };
  }

  step(dt: number): void {
    if (this.over) return;
    const rules = SHOWDOWN.rounds[this.round];
    this.time += dt;
    this.bonked += dt;
    this.hurt += dt;
    this.oof += dt;
    this.ducking = Math.max(0, this.ducking - dt);
    if (this.jumping >= 0 && (this.jumping += dt) >= SHOWDOWN.jump.seconds) this.jumping = -1;
    const home = this.phase === 'dizzy' ? SHOWDOWN.closeX : SHOWDOWN.guyX;
    const way = SHOWDOWN.run * dt;
    this.guyX += Math.max(-way, Math.min(way, home - this.guyX));
    for (const t of this.thrown) t.age += dt;
    for (const t of this.thrown.filter((t) => t.age >= t.flight)) {
      const at = this.thrown.indexOf(t);
      // The one before it may have ended the round.
      if (at < 0) continue;
      this.thrown.splice(at, 1);
      this.land(t);
      if (this.over) return;
    }
    this.left -= dt;
    if (this.phase === 'calm') {
      if (this.left > 0) return;
      this.phase = 'throw';
      this.left = SHOWDOWN.swing;
      this.choose();
    } else if (this.phase === 'throw') {
      if (this.left > 0) return;
      if (this.next) {
        this.thrown.push({ ...this.next, age: 0, flight: rules.flight, back: false });
        this.seen[this.next.kind] += 1;
        this.toThrow -= 1;
        this.next = null;
        this.left = rules.gap - SHOWDOWN.swing;
      } else if (this.toThrow > 0) {
        this.choose();
        this.left = SHOWDOWN.swing;
      } else if (this.thrown.length === 0) {
        this.phase = 'dizzy';
        this.left = rules.dizzy;
        this.note('dizzy', 'Dizzy! Bonk!', SHOWDOWN.bossX - 40, 90);
      }
    } else if (this.left <= 0) this.rest();
  }
  private land(t: Thrown): void {
    if (t.back) {
      this.note('bonk', 'Oof!', SHOWDOWN.bossX, GROUND - 150);
      return this.hurtBoss(SHOWDOWN.goldBonks);
    }
    const safe = this.hurt < SHOWDOWN.blink || (t.kind === 'low' ? this.height >= SHOWDOWN.jump.clears : t.kind === 'high' && this.low);
    if (safe) return;
    this.hits += 1;
    this.hurt = 0;
    this.note('hit', 'Ouch!');
    if (this.hope > 0) return;
    this.phase = 'over';
    this.stars = 0;
  }
}
