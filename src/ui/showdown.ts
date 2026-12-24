/** Draws the last round with the boss and feeds it the keys and buttons. The rules are in engine/showdown.ts. */
import { PLAY } from '../data/postcards.ts';
import { SHOWDOWN, type ThrowKind } from '../data/showdown.ts';
import { landOf } from '../data/lands.ts';
import { conquestOrder } from '../engine/formulas.ts';
import { formatPercent } from '../engine/num.ts';
import { scoreShowdown, Showdown, showdownOf, type FightNote } from '../engine/showdown.ts';
import { lookOf } from './art/looks.ts';
import { COLORS, WOBBLE_FRAMES, wobbleFrame } from './art/pen.ts';
import { guyArt, type GuyPose, type Looks } from './art/scene.ts';
import { openDialog } from './dialog.ts';
import { button, el, setClass, setHtml, setText } from './dom.ts';
import { drawPlace, Stage } from './minigame.ts';
import { starsHtml } from './scrapbook.ts';
import type { SoundName } from './sound.ts';
import { fontNow, landNow } from './sprites.ts';
import type { Ui } from './ui.ts';

const { width: W, height: H, ground: GROUND } = PLAY;
const NOTE_SECONDS = 0.8;
/** How tall Guy and the boss stand on the sheet. */
const GUY_SCALE = 1.05;
const BOSS_TALL = 150;
const BOSS_WIDE = 190;
/** Where the middle of a thrown thing flies, above the ground. */
const LANE: Record<ThrowKind, number> = { low: 22, high: 92, gold: 58 };
const SIZE: Record<ThrowKind, number> = { low: 58, high: 50, gold: 46 };
/** Things that look right while they turn. */
const ROLLS = new Set(['snowball', 'boulder', 'bowlingBall', 'spaceRock', 'iceCream', 'moonBall', 'coin', 'bigStar', 'alarmClock']);
const HELP: Record<ThrowKind, string> = { low: 'Jump!', high: 'Duck!', gold: 'Bonk it back!' };
const SOUNDS: Record<FightNote['kind'], SoundName> = { hit: 'lose', bonk: 'bonk', back: 'weak', jump: 'paper', duck: 'paper', dizzy: 'claim', round: 'siege', swing: 'paper' };

const clamp = (value: number): number => Math.min(1, Math.max(0, value));

function drawFight(s: Stage, fight: Showdown, ui: Ui, looks: Looks, still: boolean): void {
  const { ctx } = s;
  const look = lookOf(ui.game.state.levelId);
  drawPlace(s);
  s.line([0, GROUND, W, GROUND], COLORS.gray, 3);

  // The boss, facing left. A swing leans back and then forward, being dizzy sways.
  const boss = look.boss();
  const [left, top, right, bottom] = boss.box;
  const scale = Math.min(BOSS_TALL / (bottom - top), BOSS_WIDE / (right - left));
  const dizzy = fight.phase === 'dizzy';
  const beaten = fight.over && fight.stars > 0;
  const lean = still ? 0 : beaten ? 0 : dizzy ? Math.sin(fight.time * 7) * 0.12 : fight.swing > 0 ? Math.sin(fight.swing * Math.PI * 1.5) * 0.16 : Math.sin(fight.time * 2.4) * 0.02;
  const oof = fight.oof < 0.16 ? 1 - fight.oof / 0.16 : 0;
  ctx.save();
  ctx.translate(SHOWDOWN.bossX + (still ? 0 : oof * 12), GROUND);
  ctx.rotate(lean + (beaten ? 1.35 : 0));
  ctx.scale(-1 - oof * 0.06, 1 - oof * 0.08);
  s.sprites.draw(ctx, boss, (-(left + right) / 2) * scale, -bottom * scale, scale, s.frame);
  ctx.restore();
  if (dizzy || beaten) {
    for (let i = 0; i < 3; i++) {
      const a = (still ? 0 : fight.time * 3.4) + (i * Math.PI * 2) / 3;
      s.item('bigStar', SHOWDOWN.bossX + Math.cos(a) * 52, GROUND - (beaten ? 70 : BOSS_TALL + 14) + Math.sin(a) * 11, 22);
    }
  }
  if (fight.next) {
    const { kind, ref } = fight.next;
    s.item(ref, SHOWDOWN.bossX - 62 + fight.swing * 8, GROUND - LANE[kind], SIZE[kind] * (0.5 + 0.5 * clamp(fight.swing * 2)));
  }

  // Guy
  const hitting = fight.bonked < 0.13;
  const pose: GuyPose = hitting ? 'hit' : fight.over ? (beaten ? 'lift' : 'bend') : fight.jumping >= 0 ? 'lift' : dizzy ? 'windup' : fight.low ? 'bend' : 'idle';
  const blinks = fight.hurt < SHOWDOWN.blink && !fight.over;
  ctx.save();
  ctx.translate(fight.guyX, GROUND - fight.height);
  if (fight.low) ctx.scale(1.12, 0.56);
  ctx.globalAlpha = blinks ? 0.5 : 1;
  s.sprites.draw(ctx, guyArt(looks, pose, look.space), 0, 0, GUY_SCALE, s.frame);
  ctx.restore();
  ctx.globalAlpha = 1;

  // What is in the air
  for (const t of fight.thrown) {
    const way = clamp(t.age / t.flight);
    const from = SHOWDOWN.bossX - 56;
    const to = fight.guyX + 14;
    const x = t.back ? to + (from - to) * way : from + (to - from) * way;
    const bounce = t.kind === 'low' ? Math.abs(Math.sin(way * Math.PI * 4)) * 7 : t.back ? Math.sin(way * Math.PI) * 46 : 0;
    const y = GROUND - LANE[t.kind] - bounce;
    if (t.kind === 'gold') {
      // The same yellow ring as the flying lunch: bonk it while it is full.
      const near = !t.back && t.flight - t.age <= SHOWDOWN.reach;
      ctx.beginPath();
      ctx.arc(x, y, SIZE.gold * 0.72, 0, 7);
      ctx.fillStyle = COLORS.yellow;
      ctx.globalAlpha = near ? 0.85 : 0.35;
      ctx.fill();
      ctx.globalAlpha = 1;
      ctx.strokeStyle = near ? COLORS.red : COLORS.yellow;
      ctx.lineWidth = near ? 5 : 3;
      ctx.stroke();
    }
    s.item(t.ref, x, y, SIZE[t.kind], { turn: still || !ROLLS.has(t.ref) ? 0 : -t.age * 5 * (t.back ? -1 : 1), flip: t.ref === 'slidingPenguin' || t.ref === 'fish' });
    if (!t.back && fight.isNew(t.kind)) s.text(HELP[t.kind], x, y - 42, 30, COLORS.blue);
  }

  // The boss's three rounds, as three bars.
  const long = 86;
  SHOWDOWN.rounds.forEach((_, i) => {
    const x = W - 24 - (SHOWDOWN.rounds.length - i) * (long + 8);
    const full = beaten || i < fight.round ? 0 : i === fight.round ? fight.health : 1;
    s.box(x, 16, long, 15, COLORS.paper, COLORS.gray);
    if (full > 0) s.box(x + 2, 18, Math.max(6, (long - 4) * full), 11, COLORS.red);
  });
  for (let i = 0; i < 3; i++) s.item(i < fight.hope ? 'bigStar' : 'smallStar', 34 + i * 34, 28, i < fight.hope ? 30 : 14, { fade: i < fight.hope ? 0 : 0.5 });
}

let fighting = false;
/** The band hurries while this is true. */
export const showdownIsOn = (): boolean => fighting;

export function openShowdown(ui: Ui, looks: Looks): void {
  const { state, rng } = ui.game;
  const def = showdownOf(state);
  const stage = new Stage();
  stage.land = landNow(landOf(state.levelId, conquestOrder(state).at(-1)!.id), W, H);
  const { canvas, ctx } = stage;
  const still = (): boolean => document.documentElement.classList.contains('still');
  let fight = new Showdown(def, rng);
  let on = false;
  let running = true;
  let told = false;
  let last = performance.now();
  let notes: (FightNote & { age: number })[] = [];

  const status = el('div', 'play-status');
  const words = el('p', 'play-words');
  const stars = el('div', 'play-stars');
  const result = el('div', 'play-result off', stars, words, button('big main', () => begin(), 'Fight again'));
  const begin = (): void => {
    fight = new Showdown(def, rng);
    on = told = false;
    notes = [];
    setClass(result, 'off', true);
    if (document.activeElement instanceof HTMLButtonElement) document.activeElement.blur();
  };
  /** The first press only starts it. */
  const act = (what: () => void): void => {
    if (on) what();
    else on = true;
  };
  const key = (label: string, keys: string, down: () => void, up?: () => void): HTMLButtonElement => {
    const element = button('mode', () => {}, label, el('small', '', keys));
    // On the way down, so nothing comes late. The keyboard has its own keys for all three.
    element.addEventListener('pointerdown', (event) => {
      if (event.button !== 0) return;
      event.preventDefault();
      act(down);
    });
    if (up) for (const name of ['pointerup', 'pointerleave', 'pointercancel']) element.addEventListener(name, up);
    element.tabIndex = -1;
    return element;
  };
  const keys = el('div', 'fight-keys',
    key('Jump', 'arrow up', () => fight.jump()),
    key('Duck', 'arrow down', () => fight.duck(true), () => fight.duck(false)),
    key('Bonk', 'space', () => fight.bonk()));
  canvas.addEventListener('pointerdown', (event) => {
    if (event.button !== 0) return;
    event.preventDefault();
    act(() => fight.bonk());
  });
  const nameOf = (event: KeyboardEvent): 'up' | 'down' | 'bonk' | '' => {
    const name = event.key.toLowerCase();
    if (name === 'arrowup' || name === 'w') return 'up';
    if (name === 'arrowdown' || name === 's') return 'down';
    return name === ' ' && !(document.activeElement instanceof HTMLButtonElement) ? 'bonk' : '';
  };
  const onKey = (event: KeyboardEvent): void => {
    const what = nameOf(event);
    if (!what) return;
    event.preventDefault();
    if (event.repeat || told) return;
    act(() => (what === 'up' ? fight.jump() : what === 'down' ? fight.duck(true) : fight.bonk()));
  };
  const offKey = (event: KeyboardEvent): void => {
    if (nameOf(event) === 'down') fight.duck(false);
  };

  function finish(): void {
    told = true;
    const more = scoreShowdown(state, fight.stars);
    ui.sound.play(fight.stars > 0 ? 'fanfare' : 'lose');
    setHtml(stars, starsHtml(fight.stars));
    setText(words, [
      fight.stars > 0 ? def.won : `${def.lost} Nothing lost. Try again!`,
      more > 0 ? `+${formatPercent(more * SHOWDOWN.starBonus)} loot and might on every level, forever.` : '',
      fight.stars > 0 && fight.stars < 3 ? 'Take fewer hits for more stars.' : '',
    ].filter(Boolean).join(' '));
    ui.game.save();
    ui.refresh();
    // A moment to see who fell over.
    setTimeout(() => setClass(result, 'off', !told), 900);
  }

  function frame(now: number): void {
    if (!running) return;
    const dt = Math.min(0.05, (now - last) / 1000);
    last = now;
    stage.time += dt;
    stage.frame = wobbleFrame(now, still()) % WOBBLE_FRAMES;
    if (on) fight.step(dt);
    fighting = on && !fight.over;
    for (const note of fight.notes.splice(0)) {
      ui.sound.play(SOUNDS[note.kind]);
      if (note.text) notes.push({ ...note, age: 0 });
    }
    ctx.clearRect(0, 0, W, H);
    drawFight(stage, fight, ui, looks, still());
    notes = notes.filter((note) => (note.age += dt) < NOTE_SECONDS);
    for (const note of notes) {
      ctx.globalAlpha = Math.min(1, (NOTE_SECONDS - note.age) * 3);
      stage.text(note.text, note.x, note.y - (still() ? 10 : note.age * 34), note.kind === 'round' ? 44 : 28, note.kind === 'hit' ? COLORS.red : COLORS.green);
      ctx.globalAlpha = 1;
    }
    if (!on) {
      stage.box(W / 2 - 130, H / 2 - 34, 260, 68, COLORS.yellow, COLORS.blue, 3);
      ctx.font = fontNow(30);
      ctx.textAlign = 'center';
      ctx.fillStyle = '#333';
      ctx.fillText('Press to start', W / 2, H / 2 + 10);
    }
    setText(status, fight.status());
    if (fight.over && !told) finish();
    requestAnimationFrame(frame);
  }

  openDialog(def.title, [
    el('p', 'play-how', `${def.how} Jump over what rolls, duck under what flies, and bonk back what glows. When ${def.boss.replace(/^The /, 'the ')} gets dizzy, bonk away!`),
    el('div', 'play-stage', el('div', 'play', status, canvas), result), keys,
  ], [{ label: 'Leave' }], {
    careful: true,
    closed() {
      running = fighting = false;
      window.removeEventListener('keydown', onKey);
      window.removeEventListener('keyup', offKey);
    },
  });
  document.querySelector('.dialog')!.classList.add('play-dialog');
  window.addEventListener('keydown', onKey);
  window.addEventListener('keyup', offKey);
  requestAnimationFrame(frame);
}
