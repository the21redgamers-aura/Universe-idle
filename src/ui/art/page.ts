/** The land behind a fight on paper, in colored pencil. The ruled lines of the notebook shine through everywhere. */
import { landOf, type LandDef } from '../../data/lands.ts';
import { COLORS } from './pen.ts';

type Ctx = CanvasRenderingContext2D;
const TAU = Math.PI * 2;

/** The same numbers every time, or the hills would jump. */
function dice(seed: number): () => number {
  let s = (seed * 7919 + 17) % 2147483647;
  return () => (s = (s * 16807) % 2147483647) / 2147483647;
}

/** Even strokes of a pencil inside whatever is cut out right now. */
function strokes(ctx: Ctx, [left, top, right, bottom]: number[], gap: number, lean: number, roll: () => number): void {
  ctx.beginPath();
  const tall = bottom - top;
  for (let x = left - Math.abs(tall * lean); x < right + Math.abs(tall * lean); x += gap * (0.7 + roll() * 0.6)) {
    ctx.moveTo(x, bottom);
    ctx.quadraticCurveTo(x + tall * lean * 0.5 + (roll() - 0.5) * gap, (top + bottom) / 2, x + tall * lean + (roll() - 0.5) * gap, top);
  }
  ctx.stroke();
}

/** A row of hills: colored in, then a line on top. */
function hills(ctx: Ctx, width: number, floor: number, tall: number, sharp: boolean, color: string, strength: number, roll: () => number): void {
  const path = new Path2D();
  path.moveTo(-10, floor);
  const count = sharp ? 9 : 6;
  const step = (width + 20) / count;
  let high = tall * (0.4 + roll() * 0.4);
  path.lineTo(-10, floor - high);
  for (let i = 0; i < count; i++) {
    const x = -10 + step * i;
    const next = tall * (sharp ? (i % 2 ? 0.35 : 0.75) + roll() * 0.25 : 0.35 + roll() * 0.65);
    if (sharp) path.lineTo(x + step * (0.8 + roll() * 0.2), floor - next);
    else path.bezierCurveTo(x + step * 0.4, floor - high, x + step * 0.6, floor - next, x + step, floor - next);
    high = next;
  }
  path.lineTo(width + 10, floor);
  path.closePath();
  ctx.save();
  ctx.fillStyle = COLORS.paper;
  ctx.fill(path);
  ctx.globalAlpha = strength * 0.55;
  ctx.fillStyle = color;
  ctx.fill(path);
  ctx.clip(path);
  ctx.globalAlpha = strength * 0.6;
  ctx.strokeStyle = color;
  ctx.lineWidth = 2.2;
  strokes(ctx, [0, floor - tall * 1.1, width, floor], 7, 0.55, roll);
  ctx.globalAlpha = strength;
  ctx.lineWidth = 3;
  ctx.stroke(path);
  ctx.restore();
}

function cloud(ctx: Ctx, x: number, y: number, size: number): void {
  const puff = new Path2D();
  puff.moveTo(x - size, y);
  for (const [cx, cy, ex, ey] of [[-1.35, -0.42, -0.72, -0.44], [-0.62, -0.98, 0, -0.72], [0.5, -1, 0.66, -0.46], [1.36, -0.42, 1, 0]]) puff.quadraticCurveTo(x + cx * size, y + cy * size, x + ex * size, y + ey * size);
  puff.closePath();
  ctx.fillStyle = COLORS.paper;
  ctx.fill(puff);
  ctx.strokeStyle = COLORS.faint;
  ctx.lineWidth = 2;
  ctx.stroke(puff);
}

function sun(ctx: Ctx, x: number, y: number, r: number, night: boolean): void {
  ctx.fillStyle = COLORS.yellow;
  ctx.strokeStyle = COLORS.yellow;
  ctx.globalAlpha = 0.85;
  ctx.beginPath();
  if (night) {
    ctx.arc(x, y, r, 0.9, 0.9 + Math.PI * 1.25);
    ctx.quadraticCurveTo(x + r * 0.1, y + r * 0.1, x + r * Math.cos(0.9), y + r * Math.sin(0.9));
  } else ctx.arc(x, y, r, 0, TAU);
  ctx.fill();
  if (!night) {
    ctx.lineWidth = 4;
    ctx.beginPath();
    for (let i = 0; i < 12; i++) {
      const [c, s] = [Math.cos((i / 12) * TAU + 0.2), Math.sin((i / 12) * TAU + 0.2)];
      const long = i % 2 ? 1.55 : 1.8;
      ctx.moveTo(x + c * r * 1.28, y + s * r * 1.28);
      ctx.lineTo(x + c * r * long, y + s * r * long);
    }
    ctx.stroke();
  }
  ctx.globalAlpha = 1;
}

function planet(ctx: Ctx, x: number, y: number, r: number, [main, band]: [string, string], roll: () => number): void {
  ctx.save();
  const ball = new Path2D();
  ball.arc(x, y, r, 0, TAU);
  ctx.fillStyle = COLORS.paper;
  ctx.fill(ball);
  ctx.save();
  ctx.clip(ball);
  ctx.globalAlpha = 0.6;
  ctx.fillStyle = main;
  ctx.fill(ball);
  ctx.strokeStyle = band;
  ctx.globalAlpha = 0.55;
  for (const [at, wide] of [[-0.5, 0.16], [0.02, 0.24], [0.5, 0.12]]) {
    ctx.lineWidth = r * wide;
    ctx.beginPath();
    ctx.moveTo(x - r, y + at * r - r * 0.06);
    ctx.quadraticCurveTo(x, y + at * r + r * 0.22, x + r, y + at * r - r * 0.12);
    ctx.stroke();
  }
  ctx.globalAlpha = 0.35;
  ctx.strokeStyle = '#000';
  ctx.lineWidth = 2.4;
  ctx.beginPath();
  ctx.rect(x - r, y - r, r * 2, r * 2);
  ctx.arc(x - r * 0.35, y - r * 0.3, r * 1.12, 0, TAU);
  ctx.clip('evenodd');
  strokes(ctx, [x - r, y - r, x + r, y + r], 5, 0.7, roll);
  ctx.restore();
  ctx.strokeStyle = main;
  ctx.lineWidth = 3;
  ctx.stroke(ball);
  // A ring that goes behind and in front.
  ctx.strokeStyle = band;
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.ellipse(x, y, r * 1.75, r * 0.42, -0.28, -0.42, Math.PI + 0.42);
  ctx.stroke();
  ctx.restore();
}

function ground(ctx: Ctx, def: LandDef, width: number, height: number, floor: number, strength: number, roll: () => number): void {
  ctx.save();
  ctx.fillStyle = COLORS.paper;
  ctx.fillRect(0, floor, width, height - floor);
  ctx.fillStyle = def.ground;
  ctx.globalAlpha = strength * 0.6;
  ctx.fillRect(0, floor, width, height - floor);
  ctx.beginPath();
  ctx.rect(0, floor, width, height - floor);
  ctx.clip();
  ctx.globalAlpha = strength * 0.5;
  ctx.strokeStyle = def.hills;
  ctx.lineWidth = 2.4;
  strokes(ctx, [0, floor, width, height], 8, 0.8, roll);
  ctx.restore();
  ctx.save();
  ctx.lineCap = 'round';
  // Tufts of grass, with a flower now and then.
  const count = Math.round((width / 34) * Math.min(1, def.grass));
  for (let i = 0; i < count; i++) {
    const x = roll() * width;
    const y = floor + 4 + roll() * (height - floor) * 0.8;
    const size = 6 + ((y - floor) / (height - floor)) * 7;
    ctx.globalAlpha = Math.min(1, strength + 0.2);
    ctx.strokeStyle = def.leaf;
    ctx.lineWidth = 2;
    ctx.beginPath();
    for (const lean of [-0.6, 0, 0.6]) {
      ctx.moveTo(x + lean * 3, y);
      ctx.quadraticCurveTo(x + lean * 4, y - size * 0.6, x + lean * size, y - size * (1.1 - Math.abs(lean) * 0.3));
    }
    ctx.stroke();
    if (def.flowers.length === 0 || i % 4 > 0) continue;
    ctx.fillStyle = def.flowers[(i / 4) % def.flowers.length | 0];
    ctx.beginPath();
    for (let k = 0; k < 5; k++) ctx.arc(x + size + Math.cos(k * 1.257) * 3, y - size + Math.sin(k * 1.257) * 3, 2.4, 0, TAU);
    ctx.fill();
    ctx.fillStyle = COLORS.yellow;
    ctx.beginPath();
    ctx.arc(x + size, y - size, 1.9, 0, TAU);
    ctx.fill();
  }
  ctx.restore();
}

let kept: { key: string; canvas: HTMLCanvasElement } | null = null;

/** Draws the land of a place across the page. `floor` is where people stand, in pixels from the top. */
export function drawPage(ctx: Ctx, width: number, height: number, floor: number, level: string, place: string, night: boolean): void {
  const sharp = Math.max(1, Math.abs(ctx.getTransform().a));
  const key = [Math.round(width), Math.round(height), Math.round(floor), level, place, night, COLORS.paper, sharp].join('/');
  if (kept?.key !== key) {
    const canvas = document.createElement('canvas');
    canvas.width = Math.ceil(width * sharp);
    canvas.height = Math.ceil(height * sharp);
    const p = canvas.getContext('2d')!;
    p.scale(sharp, sharp);
    p.lineCap = p.lineJoin = 'round';
    const def = landOf(level, place);
    const roll = dice([...`${level}${place}`].reduce((sum, c) => sum * 31 + c.charCodeAt(0), 7) % 100_003);
    const space = Boolean(def.stars);
    // Dark paper swallows color, light paper shows it.
    const strength = night || space ? 0.5 : 0.62;
    const [high, low] = night ? def.night : def.day;
    const sky = p.createLinearGradient(0, 0, 0, floor);
    sky.addColorStop(0, high);
    sky.addColorStop(1, low);
    p.globalAlpha = space ? 0.55 : night ? 0.35 : 0.3;
    p.fillStyle = sky;
    p.fillRect(0, 0, width, floor);
    p.globalAlpha = 1;
    const unit = Math.min(width * 0.6, height) / 400;
    if (space && def.planet) planet(p, width * 0.62, floor * 0.2, 42 * unit, def.planet, roll);
    else if (!space) {
      sun(p, width * 0.53, floor * 0.16, 21 * unit, night);
      for (const [x, y, size] of [[0.14, 0.17, 34], [0.7, 0.12, 40], [0.93, 0.25, 28]]) cloud(p, width * x, floor * y, size * unit);
    }
    hills(p, width, floor, floor * (0.2 + 0.2 * def.peaks), def.peaks > 0.5, def.far, strength * 0.55, roll);
    hills(p, width, floor, floor * 0.17, false, def.hills, strength * 0.8, roll);
    ground(p, def, width, height, floor, strength, roll);
    kept = { key, canvas };
  }
  ctx.drawImage(kept.canvas, 0, 0, width, height);
}
