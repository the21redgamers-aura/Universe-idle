/** Drawings turned into small pictures, so 150 figures cost almost nothing to draw. */
import { COLORS, paint, toSvg, type Doodle } from './art/pen.ts';
import { LOOKS, type Look } from '../engine/state.ts';
import { BLOCK_ROOM, paintBlocks } from './art/blocks.ts';
import { paintSolid, SOLID_ROOM } from './art/solid.ts';

interface Sprite {
  canvas: HTMLCanvasElement;
  /** Pixels per drawing unit in the picture. */
  scale: number;
  /** Room around the drawing, in drawing units. */
  room: number;
}

/** The style of every picture on a canvas. Pictures made before have to be made again. */
let look: Look = 'notebook';
export function useLook(next: Look): void {
  look = LOOKS.includes(next) ? next : 'notebook';
  if (look !== picturesIn) {
    picturesIn = look;
    pictures = new WeakMap();
  }
}
export const lookNow = (): Look => look;

/** Pixels per drawing unit for pictures on the page. */
const PICTURE_SCALE = 2;
let pictures = new WeakMap<Doodle, string>();
let picturesIn: Look = 'notebook';

/** A drawing for the page: a doodle, or its model in the 3D look. */
export function toPicture(art: Doodle): string {
  if (look === 'notebook') return toSvg(art);
  let html = pictures.get(art);
  if (!html) {
    const { canvas, room } = render(art, PICTURE_SCALE, 0, 0);
    const [wide, tall] = [canvas.width / PICTURE_SCALE, canvas.height / PICTURE_SCALE];
    // A little of the room is needed for the backs, most of it is empty.
    const cut = room - 4;
    html = `<svg class="doodle" viewBox="${cut} ${cut} ${wide - cut * 2} ${tall - cut * 2}" aria-hidden="true"><image href="${canvas.toDataURL()}" width="${wide}" height="${tall}"/></svg>`;
    pictures.set(art, html);
  }
  return html;
}

const SHADOW = 'rgba(18,22,44,.22)';
const STEP = 1.25;
/** How much paper color is mixed in per row further back. */
const FADE_PER_LEVEL = 0.15;
export const FADE_LEVELS = 4;

/** How big one unit is on the screen, however the page is turned or flipped. */
function pixelsPerUnit(ctx: CanvasRenderingContext2D): number {
  const { a, b } = ctx.getTransform();
  return Math.hypot(a, b);
}

export class Sprites {
  /** Where models throw a shadow, in screen pixels from the top. Not set: nowhere. */
  floor = Infinity;
  private readonly cache = new Map<Doodle, Map<number, Sprite>>();

  /** Draw with its feet at x, y. `scale` is screen pixels per drawing unit. */
  draw(
    ctx: CanvasRenderingContext2D, art: Doodle, x: number, y: number, scale: number, frame: number,
    options: { fade?: number; flip?: boolean; turn?: number; stretch?: number } = {},
  ): void {
    const { fade = 0, flip = false, turn = 0, stretch = 1 } = options;
    const sprite = this.get(art, scale * pixelsPerUnit(ctx), look === 'notebook' ? frame : 0, Math.min(FADE_LEVELS, fade));
    const [left, top] = art.box;
    const size = scale / sprite.scale;
    if (look !== 'notebook' && y > this.floor && !turn && Math.abs(art.box[3]) < 12) {
      const wide = ((art.box[2] - left) * scale) / 2;
      ctx.fillStyle = SHADOW;
      ctx.beginPath();
      ctx.ellipse(x + ((flip ? -1 : 1) * (left + art.box[2]) * scale) / 2 + wide * 0.12, y + 1, wide * 0.95, Math.min(9, wide * 0.2), 0, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.save();
    ctx.translate(x, y);
    if (turn) ctx.rotate(turn);
    ctx.scale((flip ? -1 : 1) / Math.sqrt(stretch), stretch);
    ctx.drawImage(sprite.canvas, (left - sprite.room) * scale, (top - sprite.room) * scale, sprite.canvas.width * size, sprite.canvas.height * size);
    ctx.restore();
  }

  private get(art: Doodle, pixels: number, frame: number, fade: number): Sprite {
    const size = Math.ceil(Math.log(Math.max(0.05, pixels)) / Math.log(STEP));
    const key = (size + 60) * 100 + frame * 10 + fade;
    let versions = this.cache.get(art);
    if (!versions) this.cache.set(art, (versions = new Map()));
    let sprite = versions.get(key);
    if (!sprite) versions.set(key, (sprite = render(art, STEP ** size, frame, fade)));
    return sprite;
  }

  clear(): void {
    this.cache.clear();
  }
}

function render(art: Doodle, scale: number, frame: number, fade: number): Sprite {
  const room = { notebook: 0, poly: SOLID_ROOM, blocks: BLOCK_ROOM }[look];
  const left = art.box[0] - room;
  const top = art.box[1] - room;
  const right = art.box[2] + room;
  const bottom = art.box[3] + room;
  const canvas = document.createElement('canvas');
  canvas.width = Math.max(1, Math.ceil((right - left) * scale));
  canvas.height = Math.max(1, Math.ceil((bottom - top) * scale));
  const ctx = canvas.getContext('2d')!;
  ctx.setTransform(scale, 0, 0, scale, -left * scale, -top * scale);
  if (look === 'poly') paintSolid(ctx, art);
  else if (look === 'blocks') paintBlocks(ctx, art);
  else paint(ctx, art, frame);
  if (fade > 0) {
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.globalCompositeOperation = 'source-atop';
    ctx.globalAlpha = fade * FADE_PER_LEVEL;
    ctx.fillStyle = COLORS.paper;
    ctx.fillRect(0, 0, canvas.width, canvas.height);
  }
  return { canvas, scale, room };
}
