/**
 * The 3D look. Takes the same drawings as the notebook and builds little low-poly models out of them: filled shapes become
 * faceted blocks and balls, lines become sticks, and one lamp in the top left shines on everything.
 */
import { solidColor, type Doodle, type Ink, type Shape } from './pen.ts';

type Point = [number, number];
type Rgb = [number, number, number];

/** How far the back of a model sticks out to the right and up, for each unit it is thick. */
const BACK: Point = [0.62, -0.42];
/** Where the lamp is: left, up, and in front. */
const LAMP: [number, number, number] = [-0.45, -0.62, 0.64];
/** Thin lines and small shapes are paint on the model: faces, stripes, letters. */
const PAINT_WIDTH = 2.45;
const PAINT_SIZE = 7;
/** Sticks have to be thicker than lines to look solid. */
const STICK = 1.75;
const THICKEST = 9;
/** Room the models need outside the box of the drawing. */
export const SOLID_ROOM = THICKEST + 3;

/** Repeatable noise from -1 to 1. */
const noise = (seed: number): number => (Math.abs(Math.sin(seed * 12.9898 + 4.1) * 43758.5453) % 1) * 2 - 1;

function rgb(ink: Ink): Rgb {
  const value = parseInt(solidColor(ink).slice(1), 16);
  return [value >> 16, (value >> 8) & 255, value & 255];
}

/** 1 is the color itself. More light goes toward white, less toward a cool dark. */
export function lit([r, g, b]: Rgb, light: number): string {
  const mix = (value: number, dark: number): number =>
    Math.round(light > 1 ? value + (255 - value) * Math.min(1, light - 1) : dark + (value - dark) * Math.max(0, light));
  return `rgb(${mix(r, 14)},${mix(g, 14)},${mix(b, 34)})`;
}

function lightOn(x: number, y: number, z: number): number {
  const long = Math.hypot(x, y, z) || 1;
  return 0.5 + 0.72 * Math.max(0, (x * LAMP[0] + y * LAMP[1] + z * LAMP[2]) / long);
}

/** The drawing's own points, with curves turned into a few straight pieces. */
export function corners({ points, closed, smooth }: Pick<Shape, 'points' | 'closed' | 'smooth'>): Point[] {
  const all: Point[] = [];
  for (let i = 0; i < points.length; i += 2) all.push([points[i], points[i + 1]]);
  const n = all.length;
  if (!smooth || n < 3) return all;
  const middle = (a: Point, b: Point): Point => [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2];
  const curve = (a: Point, by: Point, b: Point, t: number): Point =>
    [0, 1].map((k) => (1 - t) ** 2 * a[k] + 2 * t * (1 - t) * by[k] + t * t * b[k]) as Point;
  const steps = n < 8 ? [1 / 3, 2 / 3, 1] : [1];
  const out: Point[] = closed ? [] : [all[0]];
  for (let i = closed ? 0 : 1; i < (closed ? n : n - 1); i++) {
    const from = closed || i > 1 ? middle(all[(i + n - 1) % n], all[i]) : all[0];
    const to = closed || i < n - 2 ? middle(all[i], all[(i + 1) % n]) : all[n - 1];
    for (const t of steps) out.push(curve(from, all[i], to, t));
  }
  return out;
}

const area = (line: Point[]): number =>
  line.reduce((sum, [x, y], i) => { const [nx, ny] = line[(i + 1) % line.length]; return sum + x * ny - nx * y; }, 0) / 2;

const cross = (a: Point, b: Point, c: Point): number => (b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0]);

const isRound = (line: Point[]): boolean => {
  const bent = line.reduce((sum, p, i) => sum + Math.max(0, -cross(line[(i + line.length - 1) % line.length], p, line[(i + 1) % line.length])), 0);
  return bent < Math.abs(area(line)) * 0.05;
};

/** Cuts a shape without holes into triangles. Shapes that cross themselves just give fewer. */
export function triangles(line: Point[]): [Point, Point, Point][] {
  const left = [...line];
  const out: [Point, Point, Point][] = [];
  while (left.length > 2) {
    const n = left.length;
    const ear = left.findIndex((b, i) => {
      const a = left[(i + n - 1) % n];
      const c = left[(i + 1) % n];
      if (cross(a, b, c) <= 0) return false;
      return !left.some((p) => p !== a && p !== b && p !== c && cross(a, b, p) >= 0 && cross(b, c, p) >= 0 && cross(c, a, p) >= 0);
    });
    if (ear < 0) break;
    out.push([left[(ear + n - 1) % n], left[ear], left[(ear + 1) % n]]);
    left.splice(ear, 1);
  }
  return out;
}

class Lathe {
  private readonly ctx: CanvasRenderingContext2D;
  private seed = 0;
  constructor(ctx: CanvasRenderingContext2D) {
    this.ctx = ctx;
  }

  /** One flat piece. The thin line in the same color hides the seams. */
  facet(points: Point[], color: string): void {
    const { ctx } = this;
    this.trace(points);
    ctx.fillStyle = ctx.strokeStyle = color;
    ctx.lineWidth = 0.35;
    ctx.fill();
    ctx.stroke();
  }

  private trace(points: Point[]): void {
    this.ctx.beginPath();
    for (const [x, y] of points) this.ctx.lineTo(x, y);
    this.ctx.closePath();
  }

  private vary(): number {
    return noise(++this.seed) * 0.05;
  }

  /** The sides you can see because the model has a back. */
  private sides(line: Point[], thick: number, color: Rgb): void {
    const back = (p: Point): Point => [p[0] + BACK[0] * thick, p[1] + BACK[1] * thick];
    line.forEach((a, i) => {
      const b = line[(i + 1) % line.length];
      const out: Point = [b[1] - a[1], a[0] - b[0]];
      if (out[0] * BACK[0] + out[1] * BACK[1] <= 0) return;
      this.facet([a, b, back(b), back(a)], lit(color, lightOn(out[0], out[1], 0) * 0.82 + this.vary()));
    });
  }

  /** A ball, an egg, a cushion: rings of facets around the middle. */
  private dome(line: Point[], color: Rgb): void {
    const middle: Point = [0, 1].map((k) => line.reduce((sum, p) => sum + p[k], 0) / line.length) as Point;
    const ring = (share: number, turn: number): Point[] => line.map((p, i) => {
      const next = line[(i + 1) % line.length];
      return [0, 1].map((k) => middle[k] + (p[k] + (next[k] - p[k]) * turn - middle[k]) * share) as Point;
    });
    const piece = (points: Point[], height: number): void => {
      const x = points.reduce((sum, p) => sum + p[0], 0) / points.length - middle[0];
      const y = points.reduce((sum, p) => sum + p[1], 0) / points.length - middle[1];
      const long = Math.hypot(x, y) || 1;
      this.facet(points, lit(color, lightOn((x / long) * (1 - height), (y / long) * (1 - height), height + 0.12) + this.vary()));
    };
    const rings = [ring(1, 0), ring(0.74, 0.5), ring(0.4, 0)];
    const heights = [0.35, 0.62];
    for (let r = 0; r < 2; r++) {
      const [outer, inner] = [rings[r], rings[r + 1]];
      for (let i = 0; i < line.length; i++) {
        const j = (i + 1) % line.length;
        if (r === 0) {
          piece([outer[i], outer[j], inner[i]], heights[r]);
          piece([outer[j], inner[j], inner[i]], heights[r] + 0.1);
        } else {
          piece([outer[i], inner[j], inner[i]], heights[r]);
          piece([outer[i], outer[j], inner[j]], heights[r] + 0.1);
        }
      }
    }
    rings[2].forEach((p, i) => piece([p, rings[2][(i + 1) % line.length], middle], 0.88));
  }

  /** Any other shape: a flat front with its edges cut at an angle. */
  private block(line: Point[], edge: number, color: Rgb): void {
    const { ctx } = this;
    const front = lightOn(0, 0, 1);
    this.facet(line, lit(color, front));
    for (const piece of triangles(line)) this.facet(piece, lit(color, front + this.vary()));
    ctx.save();
    this.trace(line);
    ctx.clip();
    line.forEach((a, i) => {
      const b = line[(i + 1) % line.length];
      const long = Math.hypot(b[0] - a[0], b[1] - a[1]);
      if (long < 0.01) return;
      const out: Point = [(b[1] - a[1]) / long, (a[0] - b[0]) / long];
      const along: Point = [((b[0] - a[0]) / long) * edge, ((b[1] - a[1]) / long) * edge];
      const inside = (p: Point, way: number): Point => [p[0] - out[0] * edge + along[0] * way, p[1] - out[1] * edge + along[1] * way];
      this.facet([a, b, inside(b, -1), inside(a, 1)], lit(color, lightOn(out[0], out[1], 0.75) + this.vary()));
    });
    ctx.restore();
  }

  solid(line: Point[], smooth: boolean, fill: Rgb, rim: Rgb, size: number): void {
    const thick = Math.min(THICKEST, size * 0.22);
    this.sides(line, thick, rim);
    if (smooth && isRound(line) && line.length <= 24) this.dome(line, fill);
    else this.block(line, Math.min(3.4, size * 0.1), fill);
  }

  /** A stick with three sides showing: one in the light, one in front, one in the shade. */
  stick(line: Point[], width: number, color: Rgb): void {
    const half = width / 2;
    const knob = (p: Point): void => this.facet(
      Array.from({ length: 6 }, (_, i): Point => [p[0] + Math.cos((i * Math.PI) / 3) * half, p[1] + Math.sin((i * Math.PI) / 3) * half]), lit(color, 0.84));
    line.forEach(knob);
    for (let i = 0; i < line.length - 1; i++) {
      const [a, b] = [line[i], line[i + 1]];
      const long = Math.hypot(b[0] - a[0], b[1] - a[1]);
      if (long < 0.01) continue;
      const side: Point = [-(b[1] - a[1]) / long, (b[0] - a[0]) / long];
      const at = (p: Point, way: number): Point => [p[0] + side[0] * half * way, p[1] + side[1] * half * way];
      for (const [from, to, lean] of [[-1, -0.35, -1], [-0.35, 0.35, 0], [0.35, 1, 1]] as const) {
        this.facet([at(a, from), at(b, from), at(b, to), at(a, to)], lit(color, lightOn(side[0] * lean, side[1] * lean, 0.55) + this.vary()));
      }
    }
  }

  /** The same line as in the notebook: this is paint, not a part. */
  paint(line: Point[], shape: Shape): void {
    const { ctx } = this;
    ctx.beginPath();
    for (const [x, y] of line) ctx.lineTo(x, y);
    if (shape.closed) ctx.closePath();
    if (shape.fill) {
      ctx.fillStyle = lit(rgb(shape.fill), shape.fill === 'paper' ? 1 : 0.8);
      ctx.fill();
    }
    if (!shape.ink) return;
    ctx.strokeStyle = lit(rgb(shape.ink), 0.72);
    ctx.lineWidth = shape.width;
    ctx.stroke();
  }
}

export function paintSolid(ctx: CanvasRenderingContext2D, { shapes }: Doodle): void {
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  const lathe = new Lathe(ctx);
  for (const shape of shapes) {
    let line = corners(shape);
    const xs = line.map((p) => p[0]);
    const ys = line.map((p) => p[1]);
    const [wide, tall] = [Math.max(...xs) - Math.min(...xs), Math.max(...ys) - Math.min(...ys)];
    const isPart = shape.fill ? Math.min(wide, tall) > PAINT_SIZE && Math.abs(area(line)) > PAINT_SIZE ** 2 : shape.width >= PAINT_WIDTH;
    if (!isPart) lathe.paint(line, shape);
    else if (shape.fill) {
      if (area(line) < 0) line = line.reverse();
      lathe.solid(line, shape.smooth, rgb(shape.fill), rgb(shape.ink ?? shape.fill), Math.min(wide, tall));
    } else lathe.stick(shape.closed ? [...line, line[0]] : line, shape.width * STICK, rgb(shape.ink ?? 'gray'));
  }
}
