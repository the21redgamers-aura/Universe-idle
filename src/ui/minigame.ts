/** Draws a postcard game and feeds it the mouse, a finger or the keyboard. The rules are in engine/play.ts. */
import { PLAY } from '../data/postcards.ts';
import type { PostcardDef } from '../data/types.ts';
import {
  CatchPlay, MemoryPlay, newPlay, OddPlay, StackPlay, SteerPlay, StopPlay, ThrowPlay, WhackPlay, type Play, type PlayNote,
} from '../engine/play.ts';
import type { Rng } from '../engine/rng.ts';
import { bitArt } from './art/bits.ts';
import { COLORS, WOBBLE_FRAMES, wobbleFrame } from './art/pen.ts';
import { button, el, setText } from './dom.ts';
import type { Sound } from './sound.ts';
import { fontNow, landNow, Sprites } from './sprites.ts';
import { landOf } from '../data/lands.ts';

const { width: W, height: H, ground: GROUND } = PLAY;
/** How much of a landscape shows through behind a game. The game itself has to stay easy to see. */
const LAND_SHOWS = 0.5;
const NOTE_SECONDS = 0.9;

export class Stage {
  readonly canvas = el('canvas', 'play-sheet');
  readonly ctx = this.canvas.getContext('2d')!;
  readonly sprites = new Sprites();
  frame = 0;
  time = 0;
  /** Where the postcard comes from, in the 3D looks. */
  land: HTMLCanvasElement | null = null;

  constructor() {
    const pixels = Math.min(2, devicePixelRatio || 1);
    this.canvas.width = W * pixels;
    this.canvas.height = H * pixels;
    this.ctx.scale(pixels, pixels);
  }
  /** A picture with its middle at x, y, as big as fits in `size`. */
  item(name: string, x: number, y: number, size: number, options: { turn?: number; fade?: number; flip?: boolean } = {}): void {
    const art = bitArt(name);
    const [left, top, right, bottom] = art.box;
    const scale = size / Math.max(right - left, bottom - top);
    this.ctx.save();
    this.ctx.translate(x, y);
    if (options.turn) this.ctx.rotate(options.turn);
    if (options.flip) this.ctx.scale(-1, 1);
    this.ctx.globalAlpha = 1 - (options.fade ?? 0);
    this.sprites.draw(this.ctx, art, (-(left + right) / 2) * scale, (-(top + bottom) / 2) * scale, scale, this.frame);
    this.ctx.restore();
  }
  /** A picture that stands on x, y at its own size. */
  stand(name: string, x: number, y: number, scale = 1, turn = 0): void {
    this.sprites.draw(this.ctx, bitArt(name), x, y, scale, this.frame, { turn });
  }
  line(points: number[], color: string, width = 2.5): void {
    const { ctx } = this;
    ctx.strokeStyle = color;
    ctx.lineWidth = width;
    ctx.lineCap = 'round';
    ctx.beginPath();
    for (let i = 0; i < points.length; i += 2) ctx.lineTo(points[i], points[i + 1]);
    ctx.stroke();
  }
  box(x: number, y: number, w: number, h: number, fill: string, ink = '', width = 2.5): void {
    const { ctx } = this;
    ctx.beginPath();
    ctx.roundRect(x, y, w, h, 7);
    ctx.fillStyle = fill;
    ctx.fill();
    if (!ink) return;
    ctx.strokeStyle = ink;
    ctx.lineWidth = width;
    ctx.stroke();
  }
  text(words: string, x: number, y: number, size: number, color: string): void {
    const { ctx } = this;
    ctx.font = fontNow(size);
    ctx.textAlign = 'center';
    ctx.lineJoin = 'round';
    ctx.strokeStyle = COLORS.paper;
    ctx.lineWidth = 5;
    ctx.strokeText(words, x, y);
    ctx.fillStyle = color;
    ctx.fillText(words, x, y);
  }
}

function drawStop(s: Stage, play: StopPlay): void {
  const { card } = play;
  const { zone, perfect } = PLAY.stop;
  const [x0, y, long] = [70, card.slides ? 268 : 300, W - 140];
  const mark = (width: number, color: string, tall: number): void => {
    s.ctx.globalAlpha = 0.75;
    s.box(x0 + (play.spot - width / 2) * long, y - tall / 2, width * long, tall, color);
    s.ctx.globalAlpha = 1;
  };
  if (card.slides) {
    // The platform is the target, and the thing itself is the needle.
    mark(zone, COLORS.yellow, 26);
    mark(perfect, COLORS.green, 26);
    s.line([20, y + 14, W - 20, y + 14], COLORS.gray, 4);
    for (let x = 30; x < W - 20; x += 26) s.line([x, y + 14, x - 6, y + 24], COLORS.gray, 3);
    s.item(card.hero!, x0 + play.at * long, y - 38, 118);
    return;
  }
  const steam = play.at * 5;
  s.item(card.hero!, W / 2 + Math.sin(s.time * 24) * steam * 0.4, 172, 170 + steam);
  s.box(x0, y - 14, long, 28, COLORS.paper, COLORS.gray);
  mark(zone, COLORS.yellow, 25);
  mark(perfect, COLORS.green, 25);
  s.line([x0 + play.at * long, y - 22, x0 + play.at * long, y + 22], COLORS.red, 5);
}

function drawStack(s: Stage, play: StackPlay, still: boolean): void {
  const pieces = play.card.good!;
  const ref = (i: number): string => pieces[i % pieces.length];
  s.line([60, GROUND, W - 60, GROUND], COLORS.gray, 4);
  s.line([W / 2 - 70, GROUND + 9, W / 2 + 70, GROUND + 9], COLORS.faint, 4);
  play.tower.forEach((_, i) => {
    const { x, y, turn } = play.place(i, still);
    s.stand(ref(i), x, y, 1, turn);
  });
  for (const { piece, x, y, turn } of play.lost) s.stand(ref(piece), x, y, 1, turn);
  if (play.done) return;
  if (play.falling) return;
  if (play.dropY >= 0) s.stand(ref(play.piece), play.dropX, play.dropY);
  else {
    s.line([play.x, 0, play.x, 20], COLORS.gray, 3);
    s.stand(ref(play.piece), play.x, 46);
  }
}

function drawCatch(s: Stage, play: CatchPlay): void {
  s.line([20, GROUND + 14, W - 20, GROUND + 14], COLORS.gray, 3);
  for (const thing of play.things) s.item(thing.ref, thing.x, thing.y, 50, { turn: thing.turn + Math.sin(s.time * 3 + thing.speed) * 0.2 });
  s.item(play.card.hero!, play.aimX, PLAY.catch.line + 6, 92);
}

function drawMemory(s: Stage, play: MemoryPlay): void {
  play.cards.forEach((ref, i) => {
    const [x, y, w, h] = MemoryPlay.spot(i);
    const found = play.found.has(i);
    const open = found || play.open.includes(i);
    const near = Math.abs(play.aimX - x) < w / 2 && Math.abs(play.aimY - y) < h / 2;
    s.box(x - w / 2, y - h / 2, w, h, open ? COLORS.paper : COLORS.blue, found ? COLORS.green : near ? COLORS.red : COLORS.gray, found || near ? 4 : 2.5);
    if (open) s.item(ref, x, y, 82);
    else s.text('?', x, y + 14, 42, COLORS.paper);
  });
}

function drawOdd(s: Stage, play: OddPlay): void {
  const { good, bad, turned } = play.card;
  play.crowd.forEach(([x, y], i) => {
    const odd = i === play.odd;
    const lean = Math.sin(s.time * 2.2 + i * 1.7) * 0.09;
    s.item(odd ? bad![0] : good![0], x, y, PLAY.odd.size[Math.min(play.round, PLAY.odd.rounds - 1)], { turn: (turned && !odd ? (i % 2 ? 1.57 : -1.57) : 0) + lean, flip: i % 3 === 0 });
  });
}

function drawThrow(s: Stage, play: ThrowPlay): void {
  s.line([10, GROUND, W - 10, GROUND], COLORS.gray, 4);
  const ref = play.card.good![play.ammo];
  // A little flag shows the wind.
  s.line([W / 2, 16, W / 2, 58], COLORS.gray, 3);
  const blow = play.wind / 1.4;
  s.line([W / 2, 20, W / 2 + blow, 26 + Math.sin(s.time * 6) * 2, W / 2, 36], COLORS.red, 4);
  s.item(play.card.target!, play.targetX, play.targetY, 90, { flip: true });
  s.stand('thrower', play.startX - 22, GROUND, 0.72);
  if (play.shot) s.item(ref, play.shot.x, play.shot.y, 46, { turn: play.shot.x / 60 });
  else if (!play.done) {
    s.item(ref, play.startX, play.startY, 46);
    play.preview().forEach(([x, y], i) => {
      s.ctx.fillStyle = COLORS.red;
      s.ctx.beginPath();
      s.ctx.arc(x, y, 4.5 - i * 0.45, 0, 7);
      s.ctx.fill();
    });
  }
}

function drawWhack(s: Stage, play: WhackPlay): void {
  play.holes.forEach((guest, i) => {
    const [x, y] = WhackPlay.spot(i);
    s.ctx.fillStyle = COLORS.faint;
    s.ctx.beginPath();
    s.ctx.ellipse(x, y, 58, 13, 0, 0, 7);
    s.ctx.fill();
    if (guest) {
      const up = Math.min(1, (guest.total - guest.left) * 9, guest.left * 9);
      s.ctx.save();
      s.ctx.beginPath();
      s.ctx.rect(x - 78, y - 130, 156, 134);
      s.ctx.clip();
      s.item(guest.ref, x, y - 42 + (1 - up) * 96, 88, { turn: guest.hit ? 0.35 : 0 });
      s.ctx.restore();
    }
    s.line([x - 58, y, x - 30, y + 9, x + 30, y + 9, x + 58, y], COLORS.gray, 3);
  });
}

function drawSteer(s: Stage, play: SteerPlay): void {
  for (const [y, gap, pace] of [[44, 130, 0.5], [GROUND + 14, 70, 1]]) {
    for (let x = -((play.far * pace) % gap); x < W; x += gap) s.line([x, y, x + gap * 0.55, y], COLORS.faint, 4);
  }
  for (const thing of play.things) s.item(thing.ref, thing.x, thing.y, thing.snack ? 46 : 60);
  const dizzy = play.dizzy > 0;
  s.item(play.card.hero!, PLAY.steer.x, play.y, 88, { turn: dizzy ? Math.sin(play.dizzy * 16) * 0.3 : Math.sin(s.time * 8) * 0.04, fade: dizzy ? 0.35 : 0 });
}

/** A few faint lines, so the sheet looks like a place. */
function drawBackdrop(s: Stage, play: Play): void {
  drawPlace(s, play instanceof SteerPlay ? play.far : 0, !(play instanceof MemoryPlay || play instanceof OddPlay || play instanceof WhackPlay));
}
export function drawPlace(s: Stage, far = 0, lines = true): void {
  if (s.land) {
    // Rides roll past it. Every second copy is mirrored, so there is no seam.
    const rolled = (far * 0.2) % (2 * W);
    for (const [x, way] of [[-rolled, 1], [2 * W - rolled, -1], [2 * W - rolled, 1]]) {
      s.ctx.save();
      s.ctx.translate(x, 0);
      s.ctx.scale(way, 1);
      s.ctx.drawImage(s.land, 0, 0, W, H);
      s.ctx.restore();
    }
    s.ctx.globalAlpha = 1 - LAND_SHOWS;
    s.ctx.fillStyle = COLORS.paper;
    s.ctx.fillRect(0, 0, W, H);
    s.ctx.globalAlpha = 1;
    return;
  }
  if (!lines) return;
  const drift = far * 0.2;
  const faint = COLORS.faint;
  s.ctx.globalAlpha = 0.6;
  const at = (x: number): number => ((((x - drift) % 760) + 760) % 760) - 60;
  if (document.documentElement.classList.contains('space')) {
    for (let i = 0; i < 22; i++) {
      const [x, y] = [at((i * 197) % 760), 14 + ((i * 83) % 250)];
      s.line([x, y - 3, x, y + 3], faint, 2);
      s.line([x - 3, y, x + 3, y], faint, 2);
    }
  } else {
    for (const [x0, y, size] of [[90, 60, 1], [330, 110, 0.7], [560, 48, 1.15]]) {
      const x = at(x0);
      s.line([x - 40 * size, y, x - 34 * size, y - 13 * size, x - 17 * size, y - 15 * size, x - 6 * size, y - 25 * size, x + 13 * size, y - 23 * size, x + 20 * size, y - 12 * size, x + 36 * size, y - 10 * size, x + 41 * size, y, x - 40 * size, y], faint);
    }
    for (const [x0, w, h] of [[120, 130, 60], [300, 170, 86], [520, 140, 66], [700, 120, 54]]) {
      const x = at(x0);
      s.line([x - w, GROUND, x - w * 0.5, GROUND - h * 0.7, x, GROUND - h, x + w * 0.45, GROUND - h * 0.75, x + w, GROUND], faint);
    }
  }
  s.ctx.globalAlpha = 1;
}

function drawPlay(s: Stage, play: Play, still: boolean): void {
  drawBackdrop(s, play);
  if (play instanceof StopPlay) drawStop(s, play);
  else if (play instanceof StackPlay) drawStack(s, play, still);
  else if (play instanceof CatchPlay) drawCatch(s, play);
  else if (play instanceof MemoryPlay) drawMemory(s, play);
  else if (play instanceof OddPlay) drawOdd(s, play);
  else if (play instanceof ThrowPlay) drawThrow(s, play);
  else if (play instanceof WhackPlay) drawWhack(s, play);
  else if (play instanceof SteerPlay) drawSteer(s, play);
}

const SOUNDS = { good: 'buy', great: 'upgrade', bad: 'goose', soft: 'paper' } as const;
/** Waiting for the first press, so nobody misses the start. */
type Phase = 'ready' | 'on' | 'over';

export interface PlaySheet {
  root: HTMLElement;
  start(): void;
  stop(): void;
}

/** "spaceRock" is "Space rock" on its button. */
const ammoName = (name: string): string => (name === 'moonBall' ? 'Moon' : name[0].toUpperCase() + name.slice(1).replace(/[A-Z]/g, (letter) => ` ${letter.toLowerCase()}`));

export function createPlaySheet(levelId: string, card: PostcardDef, rng: Rng, sound: Sound, still: () => boolean, over: (stars: number) => void): PlaySheet {
  const stage = new Stage();
  const { canvas, ctx } = stage;
  stage.land = landNow(landOf(levelId, card.place), W, H);
  const status = el('div', 'play-status');
  let play = newPlay(card, rng);
  let phase: Phase = 'ready';
  let running = false;
  let last = 0;
  let notes: (PlayNote & { age: number })[] = [];
  let byKeys = false;
  const held = new Set<string>();

  const ammo = el('div', 'modes');
  const ammoButtons = card.kind === 'throw' && card.good!.length > 1
    ? card.good!.map((name, i) => button('mode', () => { if (play instanceof ThrowPlay) play.choose(i); showAmmo(); }, ammoName(name)))
    : [];
  ammo.append(...ammoButtons);
  const showAmmo = (): void => ammoButtons.forEach((b, i) => b.setAttribute('aria-pressed', String(play instanceof ThrowPlay && play.ammo === i)));

  const press = (): void => {
    if (phase === 'ready') phase = 'on';
    else if (phase === 'on') play.press();
  };
  const place = (event: PointerEvent): void => {
    const box = canvas.getBoundingClientRect();
    byKeys = false;
    play.aim(((event.clientX - box.left) / box.width) * W, ((event.clientY - box.top) / box.height) * H);
  };
  canvas.addEventListener('pointermove', place);
  canvas.addEventListener('pointerdown', (event) => {
    if (event.button !== 0) return;
    event.preventDefault();
    place(event);
    press();
  });
  const onKey = (event: KeyboardEvent): void => {
    if (event.key.startsWith('Arrow')) {
      event.preventDefault();
      byKeys = true;
      held.add(event.key);
    } else if (event.key === ' ' && !(document.activeElement instanceof HTMLButtonElement)) {
      event.preventDefault();
      if (!event.repeat) press();
    } else if (/^[1-3]$/.test(event.key)) ammoButtons[Number(event.key) - 1]?.click();
  };
  const offKey = (event: KeyboardEvent): void => void held.delete(event.key);

  function frame(now: number): void {
    if (!running) return;
    const dt = Math.min(0.05, (now - last) / 1000);
    last = now;
    stage.time += dt;
    stage.frame = wobbleFrame(now, still()) % WOBBLE_FRAMES;
    const steer = (minus: string, plus: string): number => (Number(held.has(plus)) - Number(held.has(minus))) * PLAY.keySpeed * dt;
    if (held.size) play.aim(play.aimX + steer('ArrowLeft', 'ArrowRight'), play.aimY + steer('ArrowUp', 'ArrowDown'));
    if (phase === 'on') play.step(dt);
    for (const note of play.notes.splice(0)) {
      sound.play(SOUNDS[note.kind]);
      if (note.text) notes.push({ ...note, age: 0 });
    }
    ctx.clearRect(0, 0, W, H);
    // No peeking before the clock runs.
    if (phase === 'ready' && (play instanceof OddPlay || play instanceof MemoryPlay)) drawBackdrop(stage, play);
    else drawPlay(stage, play, still());
    notes = notes.filter((note) => (note.age += dt) < NOTE_SECONDS);
    for (const note of notes) {
      ctx.globalAlpha = Math.min(1, (NOTE_SECONDS - note.age) * 3);
      stage.text(note.text, note.x, note.y - (still() ? 10 : note.age * 34), 30, note.kind === 'bad' ? COLORS.red : COLORS.green);
      ctx.globalAlpha = 1;
    }
    if (byKeys && phase === 'on' && ['memory', 'odd', 'whack', 'throw'].includes(card.kind)) {
      ctx.strokeStyle = COLORS.red;
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.arc(play.aimX, play.aimY, 13, 0, 7);
      ctx.stroke();
    }
    if (phase === 'ready') {
      stage.box(W / 2 - 130, H / 2 - 34, 260, 68, COLORS.yellow, COLORS.blue, 3);
      ctx.font = fontNow(30);
      ctx.textAlign = 'center';
      ctx.fillStyle = '#333';
      ctx.fillText('Press to start', W / 2, H / 2 + 10);
    }
    setText(status, play.status());
    if (phase === 'on' && play.done) {
      phase = 'over';
      over(play.stars);
    }
    requestAnimationFrame(frame);
  }

  return {
    root: el('div', 'play', status, canvas, ...(ammoButtons.length ? [ammo] : [])),
    start() {
      play = newPlay(card, rng);
      notes = [];
      phase = 'ready';
      showAmmo();
      if (running) return;
      running = true;
      last = performance.now();
      window.addEventListener('keydown', onKey);
      window.addEventListener('keyup', offKey);
      requestAnimationFrame(frame);
    },
    stop() {
      running = false;
      window.removeEventListener('keydown', onKey);
      window.removeEventListener('keyup', offKey);
    },
  };
}
