/** The very end: Guy looks up and sees the desk. After that the pencil is yours, and so is the choice. */
import { CHOICES, CREDITS, DAY_OFF, FINALE } from '../data/ending.ts';
import { LEVELS } from '../data/levels/index.ts';
import { PENS } from '../data/pens.ts';
import { RULES } from '../data/rules.ts';
import { ENDINGS, type Ending } from '../data/types.ts';
import { pagesMult } from '../engine/formulas.ts';
import { stickman } from './art/figures.ts';
import { gooseArt, guyArt, rockArt, theRock, type Looks } from './art/scene.ts';
import { icon } from './art/icons.ts';
import { captainArt } from './art/looks.ts';
import { crumple, pencil, plane } from './art/multiverse.ts';
import { COLORS, doodle, wobbleFrame, type Pen } from './art/pen.ts';
import { openDialog } from './dialog.ts';
import { button, el, setOff } from './dom.ts';
import { openBackupDialog } from './more.ts';
import { setSceneOpen } from './retirement.ts';
import type { Sound } from './sound.ts';
import { Sprites, toPicture } from './sprites.ts';
import { openScene } from './telescope.ts';
import type { Ui } from './ui.ts';
import { times } from './words.ts';

/** When things happen, in parts of the whole scene. */
const RISES = 0.17;
const ZOOM_FROM = 0.3;
const ZOOM_TO = 0.55;
const HAND_FROM = 0.46;
const DRAWS_FROM = 0.64;
const DRAWS_TO = 0.86;

/** The page they stand on, and the desk around it, in the same units. */
const PAGE = { width: 1000, height: 1300, ground: 760 };
const DESK = '#a87b50';
const GRAIN = '#8f653e';
const MOST_POINTS = 6000;

const clamp = (value: number): number => Math.min(1, Math.max(0, value));
const mix = (from: number, to: number, part: number): number => from + (to - from) * clamp(part);
const between = (t: number, from: number, to: number): number => clamp((t - from) / (to - from));
const smooth = (part: number): number => { const t = clamp(part); return t * t * (3 - 2 * t); };

/** A hand with a pencil. The point is at 0,0. */
const HAND = doodle((p: Pen) => {
  p.at(68, -68, () => pencil(p, 1.9), 0);
  const finger = (points: number[], width: number): void => { p.curve(points, { width: width + 6 }).curve(points, { ink: 'paper', width }); };
  p.shape([190, 40, 250, -70, 470, 90, 420, 200], { fill: 'green' }).line([204, 48, 262, -58], { width: 3 });
  p.blob([96, 10, 104, -40, 150, -78, 226, -64, 244, -8, 200, 48, 138, 52]);
  finger([190, 30, 140, 44, 92, 22, 74, 2], 25); finger([176, 6, 128, 14, 86, -8, 66, -24], 25);
  finger([196, -56, 140, -84, 96, -78, 58, -52], 26); finger([150, -20, 108, -34, 70, -44], 27);
  p.line([54, -44, 64, -56], { width: 2.4 });
}, 'gray', 1.2);
/** What it draws while you watch: another one. Every stroke is a list of points. */
const ring = (x: number, y: number, r: number): number[] => Array.from({ length: 25 }, (_, i) => [x + Math.sin((i / 24) * Math.PI * 2) * r, y - Math.cos((i / 24) * Math.PI * 2) * r]).flat();
const NEW_GUY: number[][] = [ring(0, -148, 24), [0, -124, 2, -60], [2, -60, -20, 0, -10, 0], [2, -60, 24, 0, 34, 0], [0, -108, -28, -72], [0, -108, 40, -100], ring(52, -110, 15)];
const LENGTHS = NEW_GUY.map((s) => { let sum = 0; for (let i = 2; i < s.length; i += 2) sum += Math.hypot(s[i] - s[i - 2], s[i + 1] - s[i - 1]); return sum; });
const WHOLE = LENGTHS.reduce((a, b) => a + b, 0);
/** Things on the desk, and what is on the page next to it. */
const THINGS = doodle((p) => {
  p.at(-1190, 330, () => p.circle(0, 0, 118, { fill: 'red' }).circle(0, 0, 94, { fill: 'main' }).arc(118, 0, 46, -85, 85, { width: 18 }));
  p.at(1130, 160, () => crumple(p, 84)).at(1290, 640, () => crumple(p, 60), 40).at(-420, 1090, () => plane(p), -24, 3.4);
}, 'gray', 2);
const OTHER_PAGE = doodle((p) => {
  p.at(-640, 330, () => stickman(p, { front: [24, -58], face: 'happy' }), 0, 1.7).at(-590, 220, () => theRock(p), 0, 1.6);
  p.at(-330, 330, () => p.circle(0, -90, 74).blob([-40, -100, -10, -130, 20, -104, 4, -70, -30, -74], { fill: 'green' }).blob([20, -60, 46, -74, 50, -44, 26, -36], { fill: 'green' }));
  p.at(-520, 640, () => p.circle(0, 0, 60, { fill: 'yellow' }).oval(0, 6, 106, 24, { fill: null })).at(-300, 600, () => p.shape([0, -60, 16, -18, 60, -18, 26, 10, 38, 54, 0, 28, -38, 54, -26, 10, -60, -18, -16, -18], { fill: 'yellow' }));
  p.at(-440, 960, () => p.curve([0, 0, 24, -20, 44, 10, 16, 46, -40, 34, -56, -20, -10, -66, 70, -50, 96, 20]));
}, 'blue', 2);

export interface Finale { looks: Looks; still: boolean; sound: Sound }

export function playFinale(app: HTMLElement, { looks, still, sound }: Finale, done: () => void): void {
  const scene = openScene(app, { total: RULES.endings.finaleSeconds * 1000, still, sound, go: FINALE.button }, done);
  const { root, canvas, ctx } = scene;
  root.classList.add('finale');
  const sprites = new Sprites();
  const lines: [number, string][] = still ? [[0, FINALE.still]] : FINALE.captions.map((line, i) => [[0, RISES, ZOOM_FROM + 0.08, HAND_FROM + 0.07, DRAWS_FROM, DRAWS_TO + 0.02][i], line]);
  /** Where the hand rests, and what you drew with it. */
  let point: [number, number] | null = null;
  const mine: number[][] = [];
  let points = 0;
  let drawing = false;
  let view = { x: 0, y: 0, zoom: 1 };
  let free = false;
  let rustled = false;

  const place = (event: PointerEvent): [number, number] => [(event.clientX - view.x) / view.zoom, (event.clientY - view.y) / view.zoom];
  canvas.addEventListener('pointermove', (event) => {
    if (!free) return;
    point = place(event);
    if (drawing && points < MOST_POINTS) {
      mine[mine.length - 1].push(...point);
      points++;
    }
  });
  canvas.addEventListener('pointerdown', (event) => {
    if (!free || event.button !== 0) return;
    point = place(event);
    drawing = true;
    canvas.setPointerCapture(event.pointerId);
    mine.push([...point, point[0] + 0.1, point[1]]);
  });
  for (const type of ['pointerup', 'pointercancel'] as const) canvas.addEventListener(type, () => { drawing = false; });

  function stroke(list: number[], color: string, width: number): void {
    ctx.strokeStyle = color;
    ctx.lineWidth = width;
    ctx.beginPath();
    for (let i = 0; i < list.length; i += 2) ctx.lineTo(list[i], list[i + 1]);
    ctx.stroke();
  }
  function sheet(x: number, y: number, width: number, height: number): void {
    ctx.fillStyle = COLORS.paper;
    ctx.fillRect(x, y, width, height);
    for (let line = y + 60; line < y + height - 20; line += 42) stroke([x, line, x + width, line], '#dcc9a2', 2);
    ctx.lineWidth = 4;
    ctx.strokeStyle = COLORS.gray;
    ctx.strokeRect(x, y, width, height);
  }

  function draw(now: number): void {
    if (scene.over()) return;
    const t = scene.time(now);
    const { clientWidth: width, clientHeight: height } = root;
    const dpr = Math.min(2, devicePixelRatio || 1);
    if (canvas.width !== Math.round(width * dpr) || canvas.height !== Math.round(height * dpr)) {
      canvas.width = Math.round(width * dpr);
      canvas.height = Math.round(height * dpr);
    }
    const frame = wobbleFrame(now, still);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.lineCap = ctx.lineJoin = 'round';
    ctx.fillStyle = DESK;
    ctx.fillRect(0, 0, width, height);

    // ---- one camera, from the two of them up to the whole desk
    const close = Math.max(width / PAGE.width, height / 620);
    const whole = Math.min(width / 2500, height / 1560);
    const part = smooth(between(t, ZOOM_FROM, ZOOM_TO));
    const zoom = close * (whole / close) ** part;
    const slide = clamp((1 / zoom - 1 / close) / (1 / whole - 1 / close));
    const centerX = mix(PAGE.width / 2, 120, slide);
    const centerY = mix(PAGE.ground - 190, PAGE.height / 2 - 60, slide);
    view = { x: width / 2 - centerX * zoom, y: height / 2 - centerY * zoom, zoom };
    if (t > ZOOM_FROM && !rustled) {
      rustled = true;
      sound.play('paper');
    }
    ctx.translate(view.x, view.y);
    ctx.scale(zoom, zoom);
    for (let y = -900; y < 2400; y += 88) stroke([-2600, y, -900, y + Math.sin(y) * 16, 900, y - Math.sin(y * 2) * 18, 3200, y + 8], GRAIN, 5);

    // ---- the notebook: an old page left, page one right
    ctx.fillStyle = '#0000002e';
    ctx.fillRect(-PAGE.width + 24, 26, PAGE.width * 2, PAGE.height);
    sheet(-PAGE.width, 0, PAGE.width, PAGE.height);
    sheet(0, 0, PAGE.width, PAGE.height);
    stroke([92, 0, 92, PAGE.height], COLORS.pink, 4);
    for (let y = 60; y < PAGE.height; y += 90) stroke([-22, y, 0, y - 12, 22, y], COLORS.gray, 7);
    sprites.draw(ctx, OTHER_PAGE, 0, 0, 1, frame);
    sprites.draw(ctx, THINGS, 0, 0, 1, frame);

    // ---- the two of them, and the original rock
    const { ground } = PAGE;
    stroke([120, ground + 2, 420, ground - 3, 940, ground + 1], COLORS.gray, 3);
    const up = t >= RISES;
    sprites.draw(ctx, guyArt(looks, up ? 'lift' : 'idleEmpty'), 340, ground, 1.7, frame);
    sprites.draw(ctx, up ? FIRST_POINTS : FIRST_STANDS, 590, ground, 1.7, frame);
    if (!up) sprites.draw(ctx, rockArt(), 540, ground - mix(108, 16, smooth(between(t, 0.05, 0.13))), 1.7, frame);

    // ---- the pencil at work
    const drawn = between(t, DRAWS_FROM, DRAWS_TO);
    let tip: [number, number] = [780, ground - 172 * 1.1];
    let left = drawn * WHOLE;
    ctx.save();
    ctx.translate(780, ground);
    ctx.scale(1.1, 1.1);
    for (const [i, list] of NEW_GUY.entries()) {
      if (left <= 0) break;
      const seen: number[] = [list[0], list[1]];
      let room = left;
      for (let k = 2; k < list.length && room > 0; k += 2) {
        const length = Math.hypot(list[k] - list[k - 2], list[k + 1] - list[k - 1]);
        const share = Math.min(1, room / length);
        seen.push(mix(list[k - 2], list[k], share), mix(list[k - 1], list[k + 1], share));
        room -= length;
      }
      stroke(seen, COLORS.blue, 5);
      tip = [780 + seen[seen.length - 2] * 1.1, ground + seen[seen.length - 1] * 1.1];
      left -= LENGTHS[i];
    }
    ctx.restore();
    if (drawn >= 1) for (const x of [-7, 7]) { ctx.fillStyle = COLORS.blue; ctx.beginPath(); ctx.arc(780 + x, ground - 166, 3.6, 0, Math.PI * 2); ctx.fill(); }
    for (const list of mine) stroke(list, COLORS.blue, 6);

    free = drawn >= 1;
    root.classList.toggle('free', free);
    const come = smooth(between(t, HAND_FROM, DRAWS_FROM));
    if (come > 0) {
      const [x, y] = point ?? tip;
      const rest = still || free || drawn > 0 ? 0 : Math.sin(now / 500) * 6;
      sprites.draw(ctx, HAND, mix(2300, x, come), mix(1900, y, come) + rest, 1.9, frame);
    }
    scene.say(lines, t);
    requestAnimationFrame(draw);
  }
  requestAnimationFrame(draw);
}
const FIRST_STANDS = doodle((p) => stickman(p, { front: [-30, -56], back: [16, -42], lean: -3, face: 'calm' }), 'red');
const FIRST_POINTS = doodle((p) => stickman(p, { front: [16, -128], back: [-18, -44], lean: 0, face: 'happy' }), 'red');

// ---------------------------------------------------------------- what happens now

export interface Decisions {
  rule(): void;
  free(): void;
  /** False if there was no room for a backup, so nothing happened. */
  turn(pen: string, withoutBackup: boolean): boolean;
  watch(): void;
}

export function openChoices(ui: Ui, decide: Decisions): void {
  const { state } = ui.game;
  const ruling = state.progress.endless;
  const pick: Record<Ending, () => void> = { rule: () => { close(); decide.rule(); }, free: () => { close(); decide.free(); }, turn: () => openTurnDialog(ui, decide) };
  const cards = ENDINGS.map((id) => {
    const { icon: art, name, text } = CHOICES[id];
    const picture = el('span', 'start-art');
    picture.innerHTML = toPicture(icon(art as Parameters<typeof icon>[0]));
    const busy = id === 'rule' && ruling;
    const card = button('start', () => { if (!busy) pick[id](); }, picture, el('b', '', name), el('span', '', text), el('span', 'about', busy ? 'You are doing it right now.' : state.endings.includes(id) ? 'You did this once.' : ''));
    card.id = `ending-${id}`;
    setOff(card, busy);
    return card;
  });
  openDialog('Your notebook. Your pencil.', [
    el('p', '', 'What happens now? You can do all three, one after the other.'),
    el('div', 'starts endings', ...cards),
  ], [{ label: 'Decide later', main: true }, { label: 'Look up again', run: () => { setTimeout(decide.watch); } }], { careful: true });
}
/** Another dialog, or none, takes over right after this. */
const close = (): void => (document.querySelector<HTMLButtonElement>('.dialog-buttons .main'))?.click();

function openTurnDialog(ui: Ui, decide: Decisions): void {
  const { state } = ui.game;
  let pen = PENS.find((p) => p.id !== state.pen && p.id !== '')!.id;
  const pens = penButtons((id) => { pen = id; }, () => pen);
  openDialog('Turn the page?', [
    el('p', '', 'This starts a whole new game: Earth, one guy, one rock. Every army, medal, perk, trophy, friend and relic stays behind on this page.'),
    el('ul', 'facts',
      el('li', '', `You earn ${times(RULES.endings.pageLoot)} loot on every level, for good${state.pages > 0 ? `. With this page it is ${times(pagesMult(state) * RULES.endings.pageLoot)}` : ''}.`),
      el('li', '', 'Your achievements stay, and so does their Morale.'),
      el('li', '', 'This game is kept as a backup, under More, Settings, See saves.')),
    el('p', '', 'Pick a pen for the new page:'), pens,
  ], [
    {
      label: 'Turn the page',
      run: () => {
        if (decide.turn(pen, false)) return true;
        openDialog('There is no room for a backup', [el('p', '', 'This browser has no space left to keep this game, so nothing was changed. Copy its backup code first.')], [
          { label: 'Copy my game first', main: true, run: () => { openBackupDialog(ui); return false; } },
          { label: 'Turn it without a backup', run: () => void decide.turn(pen, true) },
          { label: 'Stay on this page' },
        ]);
        return false;
      },
    },
    { label: 'Stay on this page', main: true },
  ], { careful: true });
}

/** One button for every pen, in its own ink. */
export function penButtons(choose: (id: string) => void, chosen: () => string): HTMLElement {
  const root = el('div', 'pens');
  const all = PENS.map(({ id, name, onLight }) => {
    const element = button('mode pen', () => { choose(id); mark(); }, el('span', 'pen-ink'), name);
    element.style.setProperty('--ink', onLight || '#1f3fae');
    return { id, element };
  });
  const mark = (): void => { for (const { id, element } of all) element.setAttribute('aria-pressed', String(id === chosen())); };
  root.append(...all.map((p) => p.element));
  root.setAttribute('role', 'group');
  root.setAttribute('aria-label', 'Pen');
  mark();
  return root;
}

/** Everybody gets the day off. The list rolls by itself, and you can scroll it too. */
export function playCredits(app: HTMLElement, still: boolean, sound: Sound, done: () => void): void {
  setSceneOpen(true);
  const row = (art: string, name: string, text: string): HTMLElement => {
    const picture = el('span', 'credit-art');
    picture.innerHTML = art;
    return el('li', '', picture, el('div', '', el('b', '', name), ' ', text));
  };
  const list = el('ul', 'credit-list');
  for (const { id, name, weapons } of Object.values(LEVELS)) {
    list.append(el('li', 'credit-title', name), ...weapons.map((weapon, i) => row(toPicture(captainArt(id, i)), weapon.captain, DAY_OFF[id][i])));
  }
  list.append(el('li', 'credit-title', 'And of course'), row(toPicture(gooseArt()), 'The goose.', CREDITS.geese), el('li', 'credit-title', CREDITS.end), el('li', 'credit-title', CREDITS.drawnBy));
  const roll = el('div', 'credit-roll', el('h2', '', CREDITS.start), el('p', '', 'Everybody gets the day off.'), list);
  roll.tabIndex = 0;
  const finish = (): void => {
    if (!root.isConnected) return;
    setSceneOpen(false);
    window.removeEventListener('keydown', onKey, true);
    root.remove();
    done();
  };
  const root = el('div', 'scene reveal credits', roll, button('big main', finish, CREDITS.button));
  function onKey(event: KeyboardEvent): void {
    if (event.key === 'Escape') { event.preventDefault(); event.stopPropagation(); finish(); }
    // The page behind it does not bonk along.
    else event.stopPropagation();
  }
  window.addEventListener('keydown', onKey, true);
  app.append(root);
  roll.focus();
  sound.play('fanfare');
  let last = performance.now();
  let at = 0;
  const step = (now: number): void => {
    if (!root.isConnected) return;
    const end = roll.scrollHeight - roll.clientHeight;
    // Someone who scrolls goes on from where they are.
    if (Math.abs(roll.scrollTop - at) > 2) at = roll.scrollTop;
    at = Math.min(end, at + ((now - last) / 1000) * (end / RULES.endings.creditsSeconds));
    last = now;
    roll.scrollTop = at;
    requestAnimationFrame(step);
  };
  if (!still) requestAnimationFrame(step);
}
