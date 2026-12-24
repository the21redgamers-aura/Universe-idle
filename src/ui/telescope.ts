/**
 * The best moment in the game: one long zoom out from the battlefield, past the map and the edges of the page,
 * until the page is a paper ball and the ball is a planet. Then someone floats in with a space rock.
 */
import { LEVELS } from '../data/levels/index.ts';
import { RULES } from '../data/rules.ts';
import { defenderArt, gregoryArt } from './art/defenders.ts';
import { lookOf, weaponArt } from './art/looks.ts';
import { COLORS, doodle, paint, usePaper, wobbleFrame, type Doodle, type Paper, type Pen } from './art/pen.ts';
import { flagArt, guyArt, type Looks } from './art/scene.ts';
import { bigEarth, wavingArt } from './art/space.ts';
import { button, el, setHidden, setText } from './dom.ts';
import { setSceneOpen } from './retirement.ts';
import type { Sound } from './sound.ts';
import { Sprites } from './sprites.ts';

/** When things happen, in parts of the whole scene. */
const PAGE_WHOLE = 0.34;
const BALL = 0.54;
const PLANET = 0.6;
const CORNER = 0.76;
const WAVES = 0.7;
const GUY_COMES = 0.78;
const BUTTON = 0.95;
/** Hammering Space should not press the button the moment it shows up. */
const BUTTON_REST_MS = 700;

const CAPTIONS: [number, string][] = [
  [0, 'Guy looked through the telescope.'],
  [0.17, 'Then he looked the other way.'],
  [PAGE_WHOLE, 'Huh.'],
  [PLANET, 'Earth is a lot smaller than it felt.'],
  [CORNER, 'And there is so much more to bonk.'],
];

/** The page as a picture. Battlefield top left, map under it, shop on the right. */
const PAGE = { width: 1600, height: 1000 };
const FIGHT = { x: 40, y: 96, width: 720, height: 430 };
const MAP = { x: 60, y: 560, width: 680, height: 420 };

const clamp = (value: number): number => Math.min(1, Math.max(0, value));
const mix = (from: number, to: number, part: number): number => from + (to - from) * clamp(part);
/** Slow start, slow end. */
const smooth = (part: number): number => { const t = clamp(part); return t * t * (3 - 2 * t); };
const between = (t: number, from: number, to: number): number => clamp((t - from) / (to - from));
/** Repeatable noise from -1 to 1. */
const noise = (seed: number): number => { const n = Math.abs(Math.sin(seed * 12.9898) * 43758.5453) % 1; return n * 2 - 1; };

interface Planet {
  art: Doodle;
  /** Parts of the screen, size in parts of its height. */
  x: number;
  y: number;
  size: number;
  at: number;
}
const planet = (draw: (p: Pen) => void): Doodle => doodle(draw);
const PLANETS: () => Planet[] = () => [
  { art: planet((p) => p.circle(0, 0, 50, { fill: 'yellow' }).oval(-16, -14, 11, 9, { width: 2 }).oval(17, 6, 8, 7, { width: 2 }).oval(-6, 24, 6, 5, { width: 2 })), x: 0.21, y: 0.4, size: 0.07, at: 0.62 },
  { art: planet((p) => p.circle(0, 0, 50, { fill: 'red' }).curve([-46, -8, -14, 0, 10, -10, 46, -2], { width: 2 })), x: 0.28, y: 0.16, size: 0.05, at: 0.65 },
  { art: planet((p) => { p.oval(0, 0, 88, 16, { fill: null }).circle(0, 0, 50).arc(0, 0, 88, 0, 180, {}, 16).curve([-44, -20, 0, -14, 44, -20], { width: 2 }); }), x: 0.74, y: 0.2, size: 0.085, at: 0.67 },
  { art: planet((p) => { p.circle(0, 0, 50).curve([-46, -18, 0, -10, 46, -20], { width: 2 }).curve([-49, 4, 0, 12, 49, 2], { width: 2 }).curve([-42, 24, 0, 32, 42, 24], { width: 2 }).oval(18, 16, 12, 7, { ink: 'red', fill: 'red' }); }), x: 0.86, y: 0.66, size: 0.26, at: 0.66 },
];

function drawPage(fight: HTMLCanvasElement | null, looks: Looks, paper: Paper): HTMLCanvasElement {
  const canvas = el('canvas');
  canvas.width = PAGE.width;
  canvas.height = PAGE.height;
  const ctx = canvas.getContext('2d')!;
  usePaper(paper);
  const sprites = new Sprites();
  ctx.fillStyle = COLORS.paper;
  ctx.fillRect(0, 0, PAGE.width, PAGE.height);
  ctx.strokeStyle = COLORS.faint;
  ctx.globalAlpha = 0.35;
  ctx.lineWidth = 1.5;
  for (let y = 30; y < PAGE.height; y += 30) {
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(PAGE.width, y);
    ctx.stroke();
  }
  ctx.globalAlpha = 1;
  ctx.fillStyle = COLORS.pink;
  ctx.fillRect(18, 0, 2, PAGE.height);

  const ground = FIGHT.y + FIGHT.height * 0.88;
  if (fight && fight.width > 0) {
    const scale = Math.min(FIGHT.width / fight.width, FIGHT.height / fight.height);
    const width = fight.width * scale;
    const height = fight.height * scale;
    ctx.drawImage(fight, FIGHT.x + (FIGHT.width - width) / 2, FIGHT.y + (FIGHT.height - height) / 2, width, height);
  } else {
    // Watching it again: Guy, his robot, and an emperor with a flag.
    ctx.fillStyle = COLORS.gray;
    ctx.fillRect(FIGHT.x, ground, FIGHT.width, 2);
    sprites.draw(ctx, weaponArt('earth', LEVELS.earth.weapons.length - 1, 'troop'), FIGHT.x + 170, ground, 1.7, 0);
    sprites.draw(ctx, guyArt(looks, 'lift'), FIGHT.x + 370, ground, 1.7, 0);
    sprites.draw(ctx, gregoryArt(), FIGHT.x + 580, ground, 1.6, 0, { flip: true });
    sprites.draw(ctx, flagArt(), FIGHT.x + 615, ground - 90, 1.6, 0);
  }

  const { map, weapons } = lookOf('earth');
  const world = doodle((p) => {
    for (const { draw } of map.backdrop) draw(p);
    for (const draw of Object.values(map.lands)) draw(p);
  }, 'blue', 2);
  ctx.save();
  ctx.translate(MAP.x, MAP.y);
  ctx.scale(MAP.width / 1000, MAP.width / 1000);
  paint(ctx, world, 0);
  ctx.restore();

  for (let i = 0; i < 9; i++) {
    const y = 96 + i * 98;
    const row = doodle((p) => p.shape([0, 0, 760, 3, 757, 82, 2, 79]).rect(590, 14, 150, 52, { fill: 'yellow' }).line([110, 28, 330, 28]).line([110, 52, 260, 52], { width: 2 }).line([620, 40, 712, 40]), 'blue', 1.5);
    ctx.save();
    ctx.translate(800, y);
    paint(ctx, row, 0);
    ctx.restore();
    const art = weaponArt('earth', weapons.length - 1 - i, 'item');
    const [left, top, right, bottom] = art.box;
    const scale = 62 / Math.max(right - left, bottom - top);
    sprites.draw(ctx, art, 852 - ((left + right) / 2) * scale, y + 41 - ((top + bottom) / 2) * scale, scale, 0);
  }
  return canvas;
}

interface Scene {
  root: HTMLElement;
  canvas: HTMLCanvasElement;
  ctx: CanvasRenderingContext2D;
  over(): boolean;
  /** How far along, 0 to 1. */
  time(now: number): number;
  /** The caption for this moment, and at the end the button. */
  say(captions: [number, string][], t: number): void;
}

/** What every zoom has around it: the canvas, the caption, Skip, and one button at the end. */
export function openScene(app: HTMLElement, { total, still, sound, go: label }: { total: number; still: boolean; sound: Sound; go: string }, done: () => void): Scene {
  setSceneOpen(true);
  const canvas = el('canvas');
  const text = el('p', 'scene-text');
  text.setAttribute('role', 'status');
  const skip = button('mode', () => { began = performance.now() - total; }, 'Skip');
  const go = button('big main reveal-go', () => finish(), label);
  go.hidden = true;
  const root = el('div', 'scene reveal', canvas, text, skip, go);
  app.append(root);
  let began = performance.now();
  if (still) began -= total;
  let ended = false;
  let ready = Infinity;

  function finish(): void {
    if (ended || performance.now() < ready) return;
    ended = true;
    setSceneOpen(false);
    window.removeEventListener('keydown', onKey, true);
    root.remove();
    done();
  }
  function onKey(event: KeyboardEvent): void {
    if (event.key === 'Tab') return;
    event.preventDefault();
    event.stopPropagation();
    if (event.repeat) return;
    if (!go.hidden) finish();
    else if (event.key === 'Escape') skip.click();
  }
  window.addEventListener('keydown', onKey, true);

  return {
    root, canvas, ctx: canvas.getContext('2d')!,
    over: () => ended,
    time: (now) => clamp((now - began) / total),
    say(captions, t) {
      setText(text, captions.filter(([from]) => t >= from).pop()![1]);
      if (t < BUTTON || !go.hidden) return;
      go.hidden = false;
      setHidden(skip, true);
      ready = performance.now() + (still ? 0 : BUTTON_REST_MS);
      sound.play('fanfare');
    },
  };
}

export interface Reveal {
  still: boolean;
  looks: Looks;
  /** What Earth's page is made of. */
  paper: Paper;
  /** The battlefield as it is right now, if this is the first time. */
  fight: HTMLCanvasElement | null;
  sound: Sound;
}

export function playReveal(app: HTMLElement, { still, looks, paper, fight, sound }: Reveal, done: () => void): void {
  const page = drawPage(fight, looks, paper);
  usePaper('space');
  const planets = PLANETS();
  const sprites = new Sprites();

  const total = RULES.reveal.seconds * 1000;
  const scene = openScene(app, { total, still, sound, go: 'Bonk (in space).' }, done);
  const { root, canvas, ctx } = scene;
  let rustled = false;

  function stars(width: number, height: number, show: number): void {
    const count = Math.round((width * height) / 7000);
    for (let i = 1; i <= count; i++) {
      const bright = i % 9 === 0;
      ctx.globalAlpha = show;
      ctx.fillStyle = bright ? COLORS.yellow : COLORS.gray;
      ctx.beginPath();
      ctx.arc((noise(i + 0.3) * 0.5 + 0.5) * width, (noise(i + 0.7) * 0.5 + 0.5) * height, bright ? 2.2 : 0.7 + 0.5 * (noise(i) + 1), 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.globalAlpha = 1;
  }

  /** The page from flat (0) to a crumpled ball (1). */
  function drawSheet(cx: number, cy: number, zoom: number, crumple: number, radius: number, beat: number): void {
    const halfWidth = (PAGE.width / 2) * zoom;
    const halfHeight = (PAGE.height / 2) * zoom;
    const outline = new Path2D();
    const jag = Math.sin(Math.min(1, crumple * 1.15) * Math.PI) * 0.16 + crumple * 0.05;
    // The four corners have to be in there, or the flat page would lose them.
    const corner = Math.atan2(halfHeight, halfWidth);
    const angles = [corner, Math.PI - corner, Math.PI + corner, 2 * Math.PI - corner, ...Array.from({ length: 44 }, (_, i) => (i / 44) * Math.PI * 2)].sort((a, b) => a - b);
    for (const [i, angle] of angles.entries()) {
      const flat = Math.min(halfWidth / Math.max(1e-6, Math.abs(Math.cos(angle))), halfHeight / Math.max(1e-6, Math.abs(Math.sin(angle))));
      const far = mix(flat, radius, smooth(crumple)) * (1 + noise(i * 3.1 + beat) * jag);
      outline.lineTo(cx + Math.cos(angle) * far, cy + Math.sin(angle) * far);
    }
    outline.closePath();
    ctx.save();
    ctx.clip(outline);
    ctx.fillStyle = '#fdfdfb';
    ctx.fill(outline);
    ctx.translate(cx, cy);
    ctx.rotate(crumple * 0.5);
    ctx.drawImage(page, -halfWidth, -halfHeight, halfWidth * 2, halfHeight * 2);
    ctx.rotate(-crumple * 0.5);
    // Folds: more and more of them, each with a shadow on one side.
    const reach = mix(Math.hypot(halfWidth, halfHeight), radius, smooth(crumple));
    for (let i = 0; i < crumple * 34; i++) {
      const at = (salt: number): number => noise(i * 7.7 + salt + beat * 0.5) * reach * 0.95;
      ctx.beginPath();
      ctx.moveTo(at(1), at(2));
      ctx.lineTo(at(3), at(4));
      ctx.lineTo(at(5) * 0.6, at(6) * 0.6);
      ctx.closePath();
      ctx.fillStyle = i % 2 ? '#0000000f' : '#ffffff55';
      ctx.fill();
      ctx.strokeStyle = '#55565a55';
      ctx.lineWidth = 1.2;
      ctx.stroke();
    }
    ctx.restore();
    ctx.strokeStyle = '#8b8c92';
    ctx.lineWidth = 2.5;
    ctx.lineJoin = 'round';
    ctx.stroke(outline);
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
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.fillStyle = COLORS.paper;
    ctx.fillRect(0, 0, width, height);
    const frame = wobbleFrame(now, still);
    stars(width, height, between(t, 0.1, 0.4));

    // ---- one camera, always pulling up
    const close = Math.max(width / FIGHT.width, height / FIGHT.height);
    const whole = Math.min((width * 0.62) / PAGE.width, (height * 0.62) / PAGE.height);
    const ball = height * 0.13;
    if (t < PLANET) {
      const zoom = close * (whole / close) ** smooth(between(t, 0.02, PAGE_WHOLE));
      // The middle of the picture slides from the battlefield to the middle of the page, in a straight line.
      const slide = clamp((1 / zoom - 1 / close) / (1 / whole - 1 / close));
      const crumple = between(t, PAGE_WHOLE + 0.02, BALL);
      if (crumple > 0 && !rustled) {
        rustled = true;
        sound.play('paper');
      }
      const centerX = mix(FIGHT.x + FIGHT.width / 2, PAGE.width / 2, slide);
      const centerY = mix(FIGHT.y + FIGHT.height / 2, PAGE.height / 2, slide);
      const shrink = mix(1, (ball * 2.3) / (PAGE.height * whole), smooth(crumple));
      drawSheet(width / 2 + (PAGE.width / 2 - centerX) * zoom, height / 2 + (PAGE.height / 2 - centerY) * zoom, zoom * shrink, crumple, ball, crumple > 0 && crumple < 1 ? Math.floor(now / 110) % 60 : 0);
    }

    // ---- the ball is a planet
    const known = smooth(between(t, BALL, PLANET));
    if (known > 0) {
      const leave = smooth(between(t, PLANET + 0.02, CORNER));
      const size = mix(ball, Math.max(13, height * 0.024), leave);
      ctx.globalAlpha = known;
      sprites.draw(ctx, bigEarth(), mix(width / 2, width * 0.07, leave), mix(height / 2, height * 0.12, leave), size / 50, frame);
      ctx.globalAlpha = 1;
    }
    for (const { art, x, y, size, at } of planets) {
      const show = smooth(between(t, at, at + 0.1));
      if (show <= 0) continue;
      const drift = still ? 0 : Math.sin(now / 2300 + x * 9) * 4;
      sprites.draw(ctx, art, x * width, y * height + (1 - show) * height * 0.12 + drift, ((size * height) / 50) * show, frame);
    }

    // ---- something waves back
    const up = smooth(between(t, WAVES, WAVES + 0.08));
    if (up > 0) {
      const big = planets[3];
      const wave = still ? 0 : Math.sin(now / 150) * 0.12;
      const foot = big.y * height - big.size * height * 0.96;
      ctx.save();
      ctx.beginPath();
      ctx.rect(0, 0, width, foot + 4);
      ctx.clip();
      const scale = height / 900;
      sprites.draw(ctx, wavingArt(), big.x * width, foot + (1 - up) * 130 * scale, scale, frame, { flip: true, turn: wave });
      ctx.restore();
    }

    // ---- and someone floats in, with a space rock
    const come = smooth(between(t, GUY_COMES, 0.98));
    if (come > 0) {
      const bob = still ? 0 : Math.sin(now / 900) * height * 0.012;
      const turn = (1 - come) * -1.5 + (still ? 0 : Math.sin(now / 1300) * 0.07);
      sprites.draw(ctx, guyArt(looks, 'idle', true), mix(-width * 0.1, width * 0.48, come), mix(height * 0.98, height * 0.72, come) + bob, height / 360, frame, { turn });
    }

    scene.say(CAPTIONS, t);
    requestAnimationFrame(draw);
  }
  requestAnimationFrame(draw);
}

// ---------------------------------------------------------------- and further out

const ZOOM_FROM = 0.08;
const ZOOM_TO = 0.6;
const GREETED = 0.66;
const MAP_WIDTH = 1000;
const MAP_HEIGHT = 620;

/** One level's whole map as a picture, on its own paper, all taken. */
function drawMap(levelId: string, paper: Paper, skipHome: boolean): HTMLCanvasElement {
  const scale = 2;
  usePaper(paper);
  const { map } = lookOf(levelId);
  const canvas = el('canvas');
  canvas.width = MAP_WIDTH * scale;
  canvas.height = MAP_HEIGHT * scale;
  const ctx = canvas.getContext('2d')!;
  ctx.scale(scale, scale);
  if (map.orbits) {
    ctx.globalAlpha = 0.5;
    paint(ctx, doodle(map.orbits, 'faint', 1), 0);
    ctx.globalAlpha = 1;
  }
  for (const { draw, look } of map.backdrop) {
    if (skipHome && look.startsWith('home')) continue;
    const tint = { arm: 'pink', sun: 'yellow', home: 'blue', 'home-land': 'green' }[look];
    ctx.globalAlpha = look === 'arm' ? 0.25 : look === 'grid' ? 0.1 : 1;
    paint(ctx, doodle(draw, 'gray', 1.5), 0, tint && COLORS[tint as keyof typeof COLORS]);
  }
  ctx.globalAlpha = 1;
  for (const [id, draw] of Object.entries(map.lands)) {
    paint(ctx, doodle(draw, 'blue', 1.5), 0);
    if (map.details[id]) paint(ctx, doodle(map.details[id], 'blue', 1.5), 0);
  }
  return canvas;
}

export interface ZoomOut {
  still: boolean;
  looks: Looks;
  from: string;
  to: string;
  /** What the map you leave is made of. */
  paper: Paper;
  sound: Sound;
}

/** Every step after the first: the whole map you own shrinks into one small dot on a much bigger map. */
export function playZoomOut(app: HTMLElement, { still, looks, from, to, paper, sound }: ZoomOut, done: () => void): void {
  const old = drawMap(from, paper, false);
  const oldPaper = COLORS.paper;
  const next = lookOf(to);
  const { captions, button: go } = LEVELS[to].arrival!;
  const [homeX, homeY, homeSize] = next.map.home!;
  const far = drawMap(to, next.paper!, true);
  const greeter = defenderArt(LEVELS[to].continents[0].territories[0].id);
  const sprites = new Sprites();
  const scene = openScene(app, { total: RULES.reveal.seconds * 1000, still, sound, go }, done);
  const { root, canvas, ctx } = scene;
  root.classList.add('further');
  const lines: [number, string][] = captions.map((line, i) => [[0, 0.24, ZOOM_TO, 0.8][i], line]);
  let whooshed = false;

  function draw(now: number): void {
    if (scene.over()) return;
    const t = scene.time(now);
    const { clientWidth: width, clientHeight: height } = root;
    const dpr = Math.min(2, devicePixelRatio || 1);
    if (canvas.width !== Math.round(width * dpr) || canvas.height !== Math.round(height * dpr)) {
      canvas.width = Math.round(width * dpr);
      canvas.height = Math.round(height * dpr);
    }
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.fillStyle = COLORS.paper;
    ctx.fillRect(0, 0, width, height);

    // The old map lies inside the dot. One camera pulls away from it until the new map fits.
    const radius = Math.hypot(MAP_WIDTH, MAP_HEIGHT) / 2;
    const close = (Math.min(width / MAP_WIDTH, height / MAP_HEIGHT) * radius) / homeSize;
    const whole = Math.min((width * 0.94) / MAP_WIDTH, (height * 0.78) / MAP_HEIGHT);
    const zoom = close * (whole / close) ** smooth(between(t, ZOOM_FROM, ZOOM_TO));
    const slide = clamp((1 / zoom - 1 / close) / (1 / whole - 1 / close));
    // Room for the caption above the map.
    const middle = height * mix(0.5, 0.54, slide);
    const centerX = mix(homeX, MAP_WIDTH / 2, slide);
    const centerY = mix(homeY, MAP_HEIGHT / 2, slide);
    if (t > ZOOM_FROM && !whooshed) {
      whooshed = true;
      sound.play('paper');
    }
    ctx.save();
    ctx.translate(width / 2, middle);
    ctx.scale(zoom, zoom);
    ctx.translate(-centerX, -centerY);
    ctx.drawImage(far, 0, 0, MAP_WIDTH, MAP_HEIGHT);
    ctx.beginPath();
    ctx.arc(homeX, homeY, homeSize, 0, Math.PI * 2);
    ctx.fillStyle = oldPaper;
    ctx.fill();
    ctx.lineWidth = 2.5 / zoom;
    ctx.strokeStyle = COLORS.blue;
    ctx.stroke();
    ctx.clip();
    const inside = homeSize / radius;
    ctx.drawImage(old, homeX - (MAP_WIDTH / 2) * inside, homeY - (MAP_HEIGHT / 2) * inside, MAP_WIDTH * inside, MAP_HEIGHT * inside);
    ctx.restore();

    const frame = wobbleFrame(now, still);
    const seen = smooth(between(t, ZOOM_TO, GREETED));
    if (seen > 0) {
      // "You were here", with an arrow. It used to be everything.
      const x = width / 2 + (homeX - centerX) * zoom;
      const y = middle + (homeY - centerY) * zoom;
      ctx.globalAlpha = seen;
      sprites.draw(ctx, HERE, x, y - homeSize * zoom - 4, height / 800, frame);
      ctx.globalAlpha = 1;
    }
    const up = smooth(between(t, GREETED, GREETED + 0.09));
    if (up > 0) sprites.draw(ctx, greeter, width * 0.87, height + (1 - up) * height * 0.3, height / 420, frame, { flip: true, turn: still ? 0 : Math.sin(now / 420) * 0.03 });
    const come = smooth(between(t, GUY_COMES, 0.98));
    if (come > 0) {
      const bob = still ? 0 : Math.sin(now / 900) * height * 0.012;
      sprites.draw(ctx, guyArt(looks, 'idle', true), mix(-width * 0.1, width * 0.73, come), mix(height * 1.1, height * 0.94, come) + bob, height / 360, frame, { turn: (1 - come) * -1.5 + (still ? 0 : Math.sin(now / 1300) * 0.07) });
    }
    scene.say(lines, t);
    requestAnimationFrame(draw);
  }
  requestAnimationFrame(draw);
}
const HERE = doodle((p) => p.curve([26, -62, 34, -36, 4, -8], { width: 4 }).line([4, -26, 2, -6, 20, -12], { width: 4 }), 'red');
