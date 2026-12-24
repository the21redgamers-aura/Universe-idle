/** Drawings turned into small pictures, so 150 figures cost almost nothing to draw. */
import { COLORS, paint, type Doodle } from './art/pen.ts';

interface Sprite {
  canvas: HTMLCanvasElement;
  /** Pixels per drawing unit in the picture. */
  scale: number;
}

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
  private readonly cache = new Map<Doodle, Map<number, Sprite>>();

  /** Draw with its feet at x, y. `scale` is screen pixels per drawing unit. */
  draw(
    ctx: CanvasRenderingContext2D, art: Doodle, x: number, y: number, scale: number, frame: number,
    options: { fade?: number; flip?: boolean; turn?: number; stretch?: number } = {},
  ): void {
    const { fade = 0, flip = false, turn = 0, stretch = 1 } = options;
    const sprite = this.get(art, scale * pixelsPerUnit(ctx), frame, Math.min(FADE_LEVELS, fade));
    const [left, top] = art.box;
    const size = scale / sprite.scale;
    ctx.save();
    ctx.translate(x, y);
    if (turn) ctx.rotate(turn);
    ctx.scale((flip ? -1 : 1) / Math.sqrt(stretch), stretch);
    ctx.drawImage(sprite.canvas, left * scale, top * scale, sprite.canvas.width * size, sprite.canvas.height * size);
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
  const [left, top, right, bottom] = art.box;
  const canvas = document.createElement('canvas');
  canvas.width = Math.max(1, Math.ceil((right - left) * scale));
  canvas.height = Math.max(1, Math.ceil((bottom - top) * scale));
  const ctx = canvas.getContext('2d')!;
  ctx.setTransform(scale, 0, 0, scale, -left * scale, -top * scale);
  paint(ctx, art, frame);
  if (fade > 0) {
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.globalCompositeOperation = 'source-atop';
    ctx.globalAlpha = fade * FADE_PER_LEVEL;
    ctx.fillStyle = COLORS.paper;
    ctx.fillRect(0, 0, canvas.width, canvas.height);
  }
  return { canvas, scale };
}
