/** The rules of the small games on the postcards. No drawing in here: ui/minigame.ts reads these and draws them. */
import { PLAY } from '../data/postcards.ts';
import type { PostcardDef } from '../data/types.ts';
import { between, type Rng } from './rng.ts';

const { width: W, height: H, ground: GROUND } = PLAY;

/** Something that happened, so the drawing can add a sound and a word. */
export type PlayNote = { kind: 'good' | 'bad' | 'great' | 'soft'; x: number; y: number; text: string };

export abstract class Play {
  aimX = W / 2;
  aimY = H / 2;
  time = 0;
  done = false;
  stars = 0;
  notes: PlayNote[] = [];
  readonly card: PostcardDef;
  protected readonly rng: Rng;
  constructor(card: PostcardDef, rng: Rng) {
    this.card = card;
    this.rng = rng;
  }
  step(dt: number): void {
    if (this.done) return;
    this.time += dt;
    this.move(dt);
  }
  aim(x: number, y: number): void {
    this.aimX = Math.min(W, Math.max(0, x));
    this.aimY = Math.min(H, Math.max(0, y));
  }
  press(): void {
    if (!this.done) this.act();
  }
  /** One line about how it is going, shown above the sheet. */
  abstract status(): string;
  protected abstract move(dt: number): void;
  protected act(): void {}
  protected note(kind: PlayNote['kind'], text: string, x = this.aimX, y = this.aimY): void {
    this.notes.push({ kind, x, y, text });
  }
  protected finish(stars: number): void {
    this.done = true;
    this.stars = stars;
  }
  protected pick<T>(list: T[]): T {
    return list[Math.floor(this.rng.next() * list.length)];
  }
}

/** How many of the three limits were reached. */
const starsFor = (value: number, limits: number[]): number => limits.filter((limit) => value >= limit).length;
const secondsLeft = (left: number): string => `${Math.max(0, Math.ceil(left))} s left`;

export class StopPlay extends Play {
  round = 0;
  /** How far along it is, from 0 to 1. */
  at = 0;
  spot = this.newSpot();
  score = 0;
  /** Where a slide started, or -1. */
  private slideFrom = -1;
  private slideTime = 0;
  pause = 0;
  last: 'good' | 'great' | 'bad' | '' = '';

  private newSpot(): number {
    return between(this.rng, PLAY.stop.from, PLAY.stop.to);
  }
  status(): string {
    return `Try ${Math.min(PLAY.stop.rounds, this.round + 1)} of ${PLAY.stop.rounds}`;
  }
  protected move(dt: number): void {
    const rules = PLAY.stop;
    if (this.pause > 0) {
      this.pause -= dt;
      if (this.pause > 0) return;
      this.round += 1;
      this.last = '';
      if (this.round >= rules.rounds) return this.finish(starsFor(this.score, rules.stars));
      this.at = 0;
      this.spot = this.newSpot();
      return;
    }
    if (this.slideFrom >= 0) {
      this.slideTime += dt;
      const t = Math.min(1, this.slideTime / rules.slideSeconds);
      this.at = this.slideFrom + rules.slide * (1 - (1 - t) ** 2);
      if (t >= 1) {
        this.slideFrom = -1;
        this.judge();
      }
      return;
    }
    this.at += dt / rules.seconds[this.round];
    if (this.at >= 1) {
      this.at = 1;
      this.judge();
    }
  }
  protected act(): void {
    if (this.pause > 0 || this.slideFrom >= 0) return;
    if (this.card.slides) {
      this.slideFrom = this.at;
      this.slideTime = 0;
    } else this.judge();
  }
  private judge(): void {
    const off = Math.abs(this.at - this.spot);
    const { zone, perfect } = PLAY.stop;
    this.last = off <= perfect / 2 ? 'great' : off <= zone / 2 ? 'good' : 'bad';
    this.score += this.last === 'great' ? 2 : this.last === 'good' ? 1 : 0;
    this.note(this.last, this.last === 'great' ? 'Perfect!' : this.last === 'good' ? 'Good!' : this.at < this.spot ? 'Too early.' : 'Too late.', W / 2, 90);
    this.pause = PLAY.stop.pause;
  }
}

/** A tower with real weight: whatever leans too far over an edge falls off, and takes everything above it along. */
export class StackPlay extends Play {
  /** Middle of every piece that landed, from the bottom up. */
  tower: number[] = [];
  lost: { x: number; y: number; vx: number; vy: number; turn: number; spin: number; piece: number }[] = [];
  /** Everything above this piece is falling over right now. */
  falling: { joint: number; side: number; turn: number; speed: number } | null = null;
  dropY = -1;
  dropX = 0;
  misses = 0;
  best = 0;
  private phase = 0;

  /** The piece on the hook. */
  get x(): number {
    return W / 2 + Math.sin(this.phase) * PLAY.stack.swing;
  }
  get piece(): number {
    return this.tower.length;
  }
  topY(count = this.tower.length): number {
    return GROUND - count * PLAY.stack.height;
  }
  status(): string {
    const { lean } = this.weakest();
    return `${this.tower.length} of ${PLAY.stack.pieces} stacked${this.falling ? '. Timber!' : Math.abs(lean) > PLAY.stack.warn ? `. It leans ${lean > 0 ? 'right' : 'left'}!` : ''}`;
  }

  /** The joint where the weight above is closest to an edge. At a lean of 1 or -1 it goes over. */
  weakest(): { joint: number; lean: number } {
    let worst = { joint: 0, lean: 0 };
    let sum = 0;
    for (let i = this.tower.length - 1; i > 0; i--) {
      sum += this.tower[i];
      const lean = (sum / (this.tower.length - i) - this.tower[i - 1]) / (PLAY.stack.width / 2);
      if (Math.abs(lean) > Math.abs(worst.lean)) worst = { joint: i - 1, lean };
    }
    return worst;
  }

  /** Where a piece is right now, with the tower swaying or falling over the edge of a joint. */
  place(i: number, still = false): { x: number; y: number; turn: number } {
    const at = { x: this.tower[i], y: this.topY(i), turn: 0 };
    const { falling } = this;
    const { joint, lean } = falling ? { joint: falling.joint, lean: falling.side } : this.weakest();
    if (i <= joint || lean === 0) return at;
    const { width, sway } = PLAY.stack;
    const turn = falling ? falling.side * falling.turn : still ? 0 : lean * Math.abs(lean) * sway * (0.5 + 0.5 * Math.sin(this.time * 5));
    const [px, py] = [this.tower[joint] + Math.sign(lean) * (width / 2), this.topY(joint + 1)];
    const [dx, dy] = [at.x - px, at.y - py];
    return { x: px + dx * Math.cos(turn) - dy * Math.sin(turn), y: py + dx * Math.sin(turn) + dy * Math.cos(turn), turn };
  }

  protected act(): void {
    if (this.dropY >= 0 || this.falling) return;
    this.dropX = this.x;
    this.dropY = 46;
  }
  protected move(dt: number): void {
    const rules = PLAY.stack;
    this.phase += dt * (rules.speed + rules.faster * this.tower.length);
    for (const piece of this.lost) {
      piece.vy += rules.fall * dt;
      piece.x += piece.vx * dt;
      piece.y += piece.vy * dt;
      piece.turn += piece.spin * dt;
    }
    this.lost = this.lost.filter((piece) => piece.y < H + 80);
    if (this.falling) return this.tip(dt, this.falling);
    if (this.dropY < 0) return;
    this.dropY += rules.fall * 0.62 * dt;
    if (this.dropY < this.topY()) return;
    this.dropY = -1;
    const off = this.dropX - (this.tower.at(-1) ?? W / 2);
    // The first one may land anywhere near the middle.
    if (Math.abs(off) > rules.width * (this.tower.length ? rules.hold : 1.2)) {
      const side = Math.sign(off);
      this.lost.push({ x: this.dropX, y: this.topY(), vx: side * 70, vy: 40, turn: 0, spin: side * 2.5, piece: this.piece });
      return this.miss('Missed!', this.dropX);
    }
    this.tower.push(this.dropX);
    const { joint, lean } = this.weakest();
    if (Math.abs(lean) >= 1) {
      this.falling = { joint, side: Math.sign(lean), turn: 0.02, speed: 0.2 };
      return;
    }
    const neat = Math.abs(off) < rules.width * 0.1 && this.tower.length > 1;
    this.note(neat ? 'great' : 'good', neat ? 'Neat!' : '', this.dropX, this.topY());
    this.best = Math.max(this.best, this.tower.length);
    if (this.tower.length >= rules.pieces) this.finish(starsFor(this.best, rules.stars));
  }

  /** Slow at first, then faster and faster, until the pieces come apart. */
  private tip(dt: number, falling: NonNullable<StackPlay['falling']>): void {
    const { tip, far } = PLAY.stack;
    falling.speed += tip * Math.sin(falling.turn + 0.15) * dt * 2;
    falling.turn += falling.speed * dt;
    if (falling.turn < far) return;
    for (let i = falling.joint + 1; i < this.tower.length; i++) {
      const { x, y, turn } = this.place(i);
      const away = (i - falling.joint) * 34;
      this.lost.push({ x, y, vx: falling.side * (60 + away), vy: 60 + away, turn, spin: falling.side * (1.5 + i * 0.3), piece: i });
    }
    const x = this.tower[falling.joint];
    this.tower.length = falling.joint + 1;
    this.falling = null;
    this.miss('It fell over!', x);
  }

  private miss(why: string, x: number): void {
    this.misses += 1;
    this.note('bad', why, x, this.topY());
    if (this.misses >= PLAY.stack.misses) this.finish(starsFor(this.best, PLAY.stack.stars));
  }
}

export class CatchPlay extends Play {
  things: { x: number; y: number; speed: number; ref: string; bad: boolean; turn: number }[] = [];
  score = 0;
  private wait = 0;
  private sent = 0;
  private over = 0;

  status(): string {
    return `${this.score} caught, ${secondsLeft(PLAY.catch.seconds - this.time)}`;
  }
  protected move(dt: number): void {
    const rules = PLAY.catch;
    this.wait -= dt;
    if (this.wait <= 0 && this.time < rules.seconds - 1.4) {
      this.wait = rules.every;
      const bad = this.rng.next() < rules.bad;
      if (!bad) this.sent += 1;
      this.things.push({ x: between(this.rng, 50, W - 50), y: -30, speed: between(this.rng, rules.fall[0], rules.fall[1]), ref: this.pick(bad ? this.card.bad! : this.card.good!), bad, turn: between(this.rng, -0.5, 0.5) });
    }
    this.things = this.things.filter((thing) => {
      const before = thing.y;
      thing.y += thing.speed * dt;
      if (before < rules.line && thing.y >= rules.line && Math.abs(thing.x - this.aimX) < rules.reach) {
        this.score = Math.max(0, this.score + (thing.bad ? -rules.cost : 1));
        this.note(thing.bad ? 'bad' : 'good', thing.bad ? `-${rules.cost}` : '+1', thing.x, rules.line - 20);
        return false;
      }
      return thing.y < H + 30;
    });
    if (this.time < rules.seconds) return;
    // Whatever is still in the air may land first.
    this.over += dt;
    if (this.things.length === 0 || this.over > 1.5) this.finish(starsFor(this.score / this.sent, rules.stars));
  }
}

export class MemoryPlay extends Play {
  cards = this.shuffled();
  open: number[] = [];
  found = new Set<number>();
  mistakes = 0;
  private closing = 0;

  private shuffled(): string[] {
    const deck = [...this.card.good!, ...this.card.good!];
    for (let i = deck.length - 1; i > 0; i--) {
      const j = Math.floor(this.rng.next() * (i + 1));
      [deck[i], deck[j]] = [deck[j], deck[i]];
    }
    return deck;
  }
  /** Middle and size of a card. */
  static spot(i: number): [number, number, number, number] {
    const { columns, rows } = PLAY.memory;
    const w = 104;
    const h = 100;
    return [W / 2 + ((i % columns) - (columns - 1) / 2) * (w + 12), H / 2 + (Math.floor(i / columns) - (rows - 1) / 2) * (h + 10), w, h];
  }
  status(): string {
    return `${this.found.size / 2} of ${this.card.good!.length} pairs, ${this.mistakes === 1 ? '1 mistake' : `${this.mistakes} mistakes`}`;
  }
  protected move(dt: number): void {
    if (this.closing <= 0) return;
    this.closing -= dt;
    if (this.closing <= 0) this.open = [];
  }
  protected act(): void {
    const i = this.cards.findIndex((_, k) => {
      const [x, y, w, h] = MemoryPlay.spot(k);
      return Math.abs(this.aimX - x) < w / 2 && Math.abs(this.aimY - y) < h / 2;
    });
    if (i < 0 || this.found.has(i) || (this.open.includes(i) && this.closing <= 0)) return;
    // A third card closes the two that did not match right away.
    if (this.open.length === 2) this.open = [];
    this.closing = 0;
    this.open.push(i);
    if (this.open.length < 2) return this.note('soft', '');
    const [a, b] = this.open;
    if (this.cards[a] === this.cards[b]) {
      this.found.add(a).add(b);
      this.open = [];
      this.note('good', 'Pair!');
      if (this.found.size === this.cards.length) this.finish(PLAY.memory.mistakes.filter((most) => this.mistakes <= most).length);
    } else {
      this.mistakes += 1;
      this.closing = PLAY.memory.show;
      this.note('soft', '');
    }
  }
}

export class OddPlay extends Play {
  round = 0;
  won = 0;
  left = 0;
  odd = 0;
  /** Where everyone stands. */
  crowd: [number, number][] = [];
  constructor(card: PostcardDef, rng: Rng) {
    super(card, rng);
    this.deal();
  }
  private deal(): void {
    const columns = PLAY.odd.columns[this.round];
    const rows = PLAY.odd.rows[this.round];
    this.left = PLAY.odd.seconds[this.round];
    this.crowd = Array.from({ length: columns * rows }, (_, i) => [
      ((i % columns) + 0.5 + between(this.rng, -0.22, 0.22)) * (W / columns),
      46 + (Math.floor(i / columns) + 0.5 + between(this.rng, -0.18, 0.18)) * ((H - 60) / rows),
    ]);
    this.odd = Math.floor(this.rng.next() * this.crowd.length);
  }
  status(): string {
    return `Round ${Math.min(PLAY.odd.rounds, this.round + 1)} of ${PLAY.odd.rounds}, ${secondsLeft(this.left)}`;
  }
  protected move(dt: number): void {
    this.left -= dt;
    if (this.left <= 0) {
      this.note('bad', 'Too slow.', ...this.crowd[this.odd]);
      this.next();
    }
  }
  protected act(): void {
    let near = 0;
    let best = Infinity;
    this.crowd.forEach(([x, y], i) => {
      const off = Math.hypot(x - this.aimX, y - this.aimY);
      if (off < best) [near, best] = [i, off];
    });
    if (best > 60) return;
    if (near === this.odd) {
      this.won += 1;
      this.note('great', 'Found it!');
      this.next();
    } else {
      this.left -= PLAY.odd.cost;
      this.note('bad', 'Nope.');
    }
  }
  private next(): void {
    this.round += 1;
    if (this.round >= PLAY.odd.rounds) this.finish(this.won);
    else this.deal();
  }
}

export class ThrowPlay extends Play {
  readonly startX = 66;
  readonly startY = GROUND - 44;
  ammo = this.card.good!.length > 1 ? 1 : 0;
  shot: { x: number; y: number; vx: number; vy: number } | null = null;
  thrown = 0;
  hits = 0;
  wind = 0;
  private base = 0;
  constructor(card: PostcardDef, rng: Rng) {
    super(card, rng);
    this.next();
  }
  private next(): void {
    const { near, far, wind } = PLAY.throw;
    this.base = between(this.rng, near, far);
    this.wind = Math.round(between(this.rng, -wind, wind));
  }
  get targetX(): number {
    const { swing, swingSpeed } = PLAY.throw;
    return this.base + (this.card.moves ? Math.sin(this.time * swingSpeed) * swing : 0);
  }
  readonly targetY = GROUND - 42;
  private get flight(): { gravity: number; wind: number; radius: number } {
    const { gravity, radius } = PLAY.throw;
    const own = PLAY.ammo[this.card.good![this.ammo]] ?? { gravity: 1, wind: 1, radius: 1 };
    return { gravity: gravity * own.gravity * (this.card.gravity ?? 1), wind: this.wind * own.wind, radius: radius * own.radius };
  }
  /** Speed at the start: toward the pointer, stronger when it is further away. */
  private launch(): [number, number] {
    const { speed, longest } = PLAY.throw;
    const dx = this.aimX - this.startX;
    const dy = this.aimY - this.startY;
    const length = Math.hypot(dx, dy) || 1;
    // Weak gravity needs less of a push, so every game fits on the sheet.
    const push = (Math.min(length, longest) * speed * Math.sqrt(this.card.gravity ?? 1)) / length;
    return [dx * push, dy * push];
  }
  /** The first bit of the way it will fly. */
  preview(): [number, number][] {
    const [vx, vy] = this.launch();
    const { gravity, wind } = this.flight;
    return Array.from({ length: 7 }, (_, i) => {
      const t = (i + 1) * 0.055 / Math.sqrt(this.card.gravity ?? 1);
      return [this.startX + vx * t + (wind * t * t) / 2, this.startY + vy * t + (gravity * t * t) / 2];
    });
  }
  choose(i: number): void {
    if (!this.shot && this.card.good![i]) this.ammo = i;
  }
  status(): string {
    const { throws } = PLAY.throw;
    const breeze = Math.abs(this.wind) < 12 ? 'no wind' : `wind ${this.wind > 0 ? 'to the right' : 'to the left'}`;
    return `${this.hits} ${this.hits === 1 ? 'hit' : 'hits'}, ${throws - this.thrown} left, ${breeze}`;
  }
  protected act(): void {
    if (this.shot) return;
    const [vx, vy] = this.launch();
    this.shot = { x: this.startX, y: this.startY, vx, vy };
    this.thrown += 1;
    this.note('soft', '', this.startX, this.startY);
  }
  protected move(dt: number): void {
    const { shot } = this;
    if (!shot) return;
    const { gravity, wind, radius } = this.flight;
    shot.vx += wind * dt;
    shot.vy += gravity * dt;
    shot.x += shot.vx * dt;
    shot.y += shot.vy * dt;
    const hit = Math.hypot(shot.x - this.targetX, shot.y - this.targetY) < radius;
    if (!hit && shot.y < GROUND && shot.x < W + 80 && shot.x > -80) return;
    this.shot = null;
    if (hit) {
      this.hits += 1;
      this.note('great', 'Hit!', this.targetX, this.targetY - 40);
    } else {
      const short = shot.x < this.targetX;
      this.note('bad', short ? 'Short.' : 'Too far.', Math.min(W - 40, Math.max(40, shot.x)), GROUND - 20);
    }
    if (this.thrown >= PLAY.throw.throws) this.finish(starsFor(this.hits, PLAY.throw.stars));
    else if (hit) this.next();
  }
}

export class WhackPlay extends Play {
  /** Who is up in each hole, and for how long still. */
  holes: ({ ref: string; bad: boolean; left: number; total: number; hit: boolean } | null)[] = Array(8).fill(null);
  score = 0;
  private sent = 0;
  private wait = 0.4;

  static spot(i: number): [number, number] {
    return [((i % 4) + 0.5) * (W / 4), i < 4 ? 160 : 310];
  }
  status(): string {
    return `${this.score} tapped, ${secondsLeft(PLAY.whack.seconds - this.time)}`;
  }
  protected move(dt: number): void {
    const rules = PLAY.whack;
    this.holes = this.holes.map((guest) => (guest && (guest.left -= dt) > 0 ? guest : null));
    this.wait -= dt;
    const free = this.holes.flatMap((guest, i) => (guest ? [] : [i]));
    if (this.wait <= 0 && this.time < rules.seconds - 1.2) {
      this.wait = rules.every;
      const bad = this.rng.next() < rules.bad;
      if (!bad) this.sent += 1;
      const total = rules.up[0] + (rules.up[1] - rules.up[0]) * (this.time / rules.seconds);
      this.holes[this.pick(free)] = { ref: this.pick(bad ? this.card.bad! : this.card.good!), bad, left: total, total, hit: false };
    }
    if (this.time >= rules.seconds) this.finish(starsFor(this.score / this.sent, rules.stars));
  }
  protected act(): void {
    const i = this.holes.findIndex((guest, k) => {
      const [x, y] = WhackPlay.spot(k);
      return guest && !guest.hit && Math.hypot(this.aimX - x, this.aimY - (y - 38)) < PLAY.whack.radius * 1.25;
    });
    if (i < 0) return;
    const guest = this.holes[i]!;
    guest.hit = true;
    guest.left = Math.min(guest.left, 0.18);
    this.score = Math.max(0, this.score + (guest.bad ? -PLAY.whack.cost : 1));
    this.note(guest.bad ? 'bad' : 'good', guest.bad ? 'Sorry!' : '+1');
  }
}

export class SteerPlay extends Play {
  y = H / 2;
  things: { x: number; y: number; ref: string; snack: boolean }[] = [];
  hits = 0;
  snacks = 0;
  /** Seconds of wobble after a bump, during which nothing else hits. */
  dizzy = 0;
  far = 0;
  private wait = 0.6;

  status(): string {
    return `${this.snacks} grabbed, ${this.hits} of ${PLAY.steer.hits} bumps, ${secondsLeft(PLAY.steer.seconds - this.time)}`;
  }
  protected move(dt: number): void {
    const rules = PLAY.steer;
    const goal = Math.min(GROUND - 20, Math.max(60, this.aimY));
    const step = rules.follow * dt;
    this.y += Math.max(-step, Math.min(step, goal - this.y));
    this.dizzy = Math.max(0, this.dizzy - dt);
    const speed = rules.speed[0] + (rules.speed[1] - rules.speed[0]) * (this.time / rules.seconds);
    this.far += speed * dt;
    this.wait -= dt;
    if (this.wait <= 0 && this.time < rules.seconds - 1.5) {
      this.wait = rules.every;
      const snack = this.rng.next() < rules.snack;
      this.things.push({ x: W + 40, y: between(this.rng, 66, GROUND - 24), ref: this.pick(snack ? this.card.good! : this.card.bad!), snack });
    }
    this.things = this.things.filter((thing) => {
      thing.x -= speed * dt;
      if (Math.abs(thing.x - rules.x) < rules.reach && Math.abs(thing.y - this.y) < rules.reach + (thing.snack ? 8 : -4)) {
        if (thing.snack) {
          this.snacks += 1;
          this.note('good', '+1', thing.x, thing.y);
          return false;
        }
        if (this.dizzy === 0) {
          this.hits += 1;
          this.dizzy = 0.8;
          this.note('bad', 'Bump!', thing.x, thing.y);
          return false;
        }
      }
      return thing.x > -50;
    });
    if (this.hits >= rules.hits) this.finish(0);
    else if (this.time >= rules.seconds) this.finish(rules.hits - this.hits);
  }
}

const KINDS: Record<PostcardDef['kind'], new (card: PostcardDef, rng: Rng) => Play> = {
  stop: StopPlay, stack: StackPlay, catch: CatchPlay, memory: MemoryPlay, odd: OddPlay, throw: ThrowPlay, whack: WhackPlay, steer: SteerPlay,
};
export const newPlay = (card: PostcardDef, rng: Rng): Play => new KINDS[card.kind](card, rng);
