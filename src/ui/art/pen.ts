/**
 * A pen that draws like a kid with a ballpoint. Drawings are recorded as points, then turned into a few slightly
 * different wobbly versions, so they can play like a flipbook. The same drawing works on a canvas and as SVG.
 */
import type { Look } from '../../engine/state.ts';

import { PENS } from '../../data/pens.ts';

export type Ink = 'blue' | 'red' | 'gray' | 'yellow' | 'green' | 'paper' | 'main' | 'pink' | 'faint';

export interface Style {
  /** Line color, or null for no line. */
  ink?: Ink | null;
  /** Fill color, or null for no fill. Closed shapes are filled with paper so they hide what is behind them. */
  fill?: Ink | null;
  width?: number;
}

export interface Shape {
  points: number[];
  closed: boolean;
  smooth: boolean;
  ink: Ink | null;
  fill: Ink | null;
  width: number;
  /** What it is, for the 3D models: a stickman's own body, something on a head, or bare skin. */
  tag?: Tag;
  /** An exact color for the 3D looks. */
  color?: string;
  /** Which of the drawing's people it belongs to. */
  who?: number;
}

/** `sky` things have no place in a 3D view, `land` takes the color of the land around it. */
export type Tag = 'body' | 'hat' | 'skin' | 'sky' | 'land';

/** A stickman in a drawing. The 3D models put a whole person there. */
export interface Someone {
  /** From the person's own measures to the drawing: a, b, c, d, e, f. */
  place: number[];
  front: [number, number];
  back: [number, number];
  feet: [number, number];
  lean: number;
  mood: string;
  /** Guy wears his own clothes, so you always find him. */
  hero?: boolean;
}

export interface PathPart {
  d: string;
  ink: Ink | null;
  fill: Ink | null;
  width: number;
}

export const WOBBLE_FRAMES = 3;
const WOBBLE_MS = 250;

/** Which version of every drawing to show right now. Reduced motion always shows the first. */
export function wobbleFrame(now: number, still: boolean): number {
  return still ? 0 : Math.floor(now / WOBBLE_MS) % WOBBLE_FRAMES;
}

export class Pen {
  readonly shapes: Shape[] = [];
  readonly people: Someone[] = [];
  private tag: Tag | undefined;
  private m = [1, 0, 0, 1, 0, 0];
  private readonly main: Ink;

  constructor(main: Ink = 'blue') {
    this.main = main;
  }

  /** Draw something moved, turned (degrees) and scaled. */
  at(x: number, y: number, draw: () => void, turn = 0, scaleX = 1, scaleY = scaleX): this {
    const old = this.m;
    const angle = (turn * Math.PI) / 180;
    const [a, b, c, d, e, f] = old;
    const cos = Math.cos(angle);
    const sin = Math.sin(angle);
    this.m = [
      (a * cos + c * sin) * scaleX, (b * cos + d * sin) * scaleX,
      (c * cos - a * sin) * scaleY, (d * cos - b * sin) * scaleY,
      a * x + c * y + e, b * x + d * y + f,
    ];
    draw();
    this.m = old;
    return this;
  }

  /** Everything drawn in here is this part of somebody. */
  as(tag: Tag, draw: () => void): this {
    const old = this.tag;
    this.tag = tag;
    draw();
    this.tag = old;
    return this;
  }

  meet(someone: Omit<Someone, 'place'>): this {
    this.people.push({ ...someone, place: this.m });
    return this;
  }

  private add(points: number[], closed: boolean, smooth: boolean, style: Style): this {
    const [a, b, c, d, e, f] = this.m;
    const moved: number[] = [];
    for (let i = 0; i < points.length; i += 2) {
      moved.push(a * points[i] + c * points[i + 1] + e, b * points[i] + d * points[i + 1] + f);
    }
    const color = (ink: Ink | null): Ink | null => (ink === 'main' ? this.main : ink);
    this.shapes.push({
      points: moved, closed, smooth,
      ink: color(style.ink === undefined ? 'main' : style.ink),
      fill: color(style.fill === undefined ? (closed ? 'paper' : null) : style.fill),
      width: (style.width ?? 3) * Math.sqrt(Math.abs(a * d - b * c)),
      ...(this.tag && { tag: this.tag, who: this.people.length - 1 }),
    });
    return this;
  }

  line(points: number[], style: Style = {}): this {
    return this.add(points, false, false, style);
  }
  curve(points: number[], style: Style = {}): this {
    return this.add(points, false, true, style);
  }
  shape(points: number[], style: Style = {}): this {
    return this.add(points, true, false, style);
  }
  blob(points: number[], style: Style = {}): this {
    return this.add(points, true, true, style);
  }
  rect(x: number, y: number, w: number, h: number, style: Style = {}): this {
    return this.shape([x, y, x + w, y, x + w, y + h, x, y + h], style);
  }
  oval(x: number, y: number, rx: number, ry = rx, style: Style = {}): this {
    const points: number[] = [];
    const count = Math.max(8, Math.min(20, Math.round((rx + ry) / 2)));
    for (let i = 0; i < count; i++) {
      const angle = (i / count) * Math.PI * 2;
      points.push(x + Math.cos(angle) * rx, y + Math.sin(angle) * ry);
    }
    return this.blob(points, style);
  }
  circle(x: number, y: number, r: number, style: Style = {}): this {
    return this.oval(x, y, r, r, style);
  }
  /** Part of a circle, in degrees, clockwise from the right. */
  arc(x: number, y: number, r: number, from: number, to: number, style: Style = {}, ry = r): this {
    const points: number[] = [];
    const count = Math.max(4, Math.ceil(Math.abs(to - from) / 24));
    for (let i = 0; i <= count; i++) {
      const angle = ((from + ((to - from) * i) / count) * Math.PI) / 180;
      points.push(x + Math.cos(angle) * r, y + Math.sin(angle) * ry);
    }
    return this.curve(points, style);
  }
  dot(x: number, y: number, r = 2, ink: Ink = 'main'): this {
    return this.oval(x, y, r, r, { ink: null, fill: ink });
  }
  /** Zigzag shading inside a box. */
  scribble(x: number, y: number, w: number, h: number, style: Style = {}, gap = 5): this {
    const points: number[] = [];
    for (let i = 0, along = 0; along <= w; i++, along += gap) points.push(x + along, i % 2 ? y : y + h);
    return this.line(points, { width: 1.4, ...style });
  }
}

// ---------------------------------------------------------------- wobble

/** Repeatable noise from -1 to 1. */
function noise(seed: number): number {
  let t = Math.imul(seed ^ (seed >>> 15), 0x2c1b3c6d);
  t = Math.imul(t ^ (t >>> 12), 0x297a2d39);
  return (((t ^ (t >>> 15)) >>> 0) / 2147483648) - 1;
}

const LONGEST_PIECE = 22;

function wobbly(shape: Shape, seed: number, amount: number): string {
  const { points, closed, smooth } = shape;
  const count = points.length / 2;
  const line: number[] = [];
  for (let i = 0; i < count; i++) {
    const x = points[i * 2];
    const y = points[i * 2 + 1];
    line.push(x, y);
    if (smooth || (i === count - 1 && !closed)) continue;
    // Long straight lines get extra points in the middle, so they are not ruler-straight.
    const nextX = points[((i + 1) % count) * 2];
    const nextY = points[((i + 1) % count) * 2 + 1];
    const pieces = Math.floor(Math.hypot(nextX - x, nextY - y) / LONGEST_PIECE);
    for (let p = 1; p <= pieces; p++) {
      const t = p / (pieces + 1);
      line.push(x + (nextX - x) * t, y + (nextY - y) * t);
    }
  }
  const n = line.length / 2;
  const at = (i: number): [string, string, number, number] => {
    const k = ((i % n) + n) % n;
    const x = line[k * 2] + noise(seed + k * 7919) * amount;
    const y = line[k * 2 + 1] + noise(seed + k * 104729 + 13) * amount;
    return [x.toFixed(1), y.toFixed(1), x, y];
  };
  const middle = (i: number): string => {
    const [, , x1, y1] = at(i);
    const [, , x2, y2] = at(i + 1);
    return `${((x1 + x2) / 2).toFixed(1)} ${((y1 + y2) / 2).toFixed(1)}`;
  };
  if (!smooth || n < 3) {
    let d = '';
    for (let i = 0; i < n; i++) d += `${i ? 'L' : 'M'}${at(i)[0]} ${at(i)[1]}`;
    return closed ? `${d}Z` : d;
  }
  if (closed) {
    let d = `M${middle(-1)}`;
    for (let i = 0; i < n; i++) d += `Q${at(i)[0]} ${at(i)[1]} ${middle(i)}`;
    return `${d}Z`;
  }
  let d = `M${at(0)[0]} ${at(0)[1]}`;
  for (let i = 1; i < n - 1; i++) {
    const end = i === n - 2 ? `${at(i + 1)[0]} ${at(i + 1)[1]}` : middle(i);
    d += `Q${at(i)[0]} ${at(i)[1]} ${end}`;
  }
  return d;
}

/** A finished drawing, with one set of paths per wobble frame. */
export interface Doodle {
  frames: PathPart[][];
  /** The clean shapes it was made from. The 3D look builds its models from these. */
  shapes: Shape[];
  people: Someone[];
  /** Left, top, right, bottom, with room for the line width. */
  box: [number, number, number, number];
}

export function doodle(draw: (pen: Pen) => void, main: Ink = 'blue', wobble = 0.7): Doodle {
  const pen = new Pen(main);
  draw(pen);
  const box: Doodle['box'] = [Infinity, Infinity, -Infinity, -Infinity];
  for (const shape of pen.shapes) {
    const edge = shape.width / 2 + wobble + 1;
    for (let i = 0; i < shape.points.length; i += 2) {
      box[0] = Math.min(box[0], shape.points[i] - edge);
      box[1] = Math.min(box[1], shape.points[i + 1] - edge);
      box[2] = Math.max(box[2], shape.points[i] + edge);
      box[3] = Math.max(box[3], shape.points[i + 1] + edge);
    }
  }
  const frames = Array.from({ length: WOBBLE_FRAMES }, (_, frame) =>
    pen.shapes.map((shape, i) => ({
      d: wobbly(shape, (frame + 1) * 1_000_003 + i * 611_953, wobble),
      ink: shape.ink,
      fill: shape.fill,
      width: shape.width,
    })));
  return { frames, shapes: pen.shapes, people: pen.people, box };
}

// ---------------------------------------------------------------- output

type Colors = Record<Exclude<Ink, 'main'>, string>;
/** The paint of golden weapons in the 3D looks. */
const GOLD = '#f4be2e';
/** The same drawing in gold. On paper everything white is filled with yellow, the 3D looks paint all of it except the person. */
export function gild(art: Doodle): Doodle {
  const fill = (ink: Ink | null): Ink | null => (ink === 'paper' ? 'yellow' : ink);
  return {
    ...art,
    frames: art.frames.map((parts) => parts.map((part) => ({ ...part, fill: fill(part.fill) }))),
    shapes: art.shapes.map((shape) => (shape.tag ? shape : { ...shape, fill: fill(shape.fill), color: GOLD })),
  };
}

const COLORS_LIGHT: Colors = {
  blue: '#1f3fae', red: '#d3222a', gray: '#55565a', yellow: '#ffe94a', green: '#1d8a4e',
  paper: '#fdfdfb', pink: '#f6b8bd', faint: '#c4c6cc',
};
const COLORS_DARK: Colors = {
  blue: '#a9c9ff', red: '#ffa199', gray: '#d6dad3', yellow: '#f5df72', green: '#98e0ad',
  paper: '#25322c', pink: '#c9828a', faint: '#62726a',
};
const COLORS_SPACE: Colors = {
  blue: '#a6cdff', red: '#ff9d94', gray: '#d9dae0', yellow: '#ffe273', green: '#92e6ac',
  paper: '#16171c', pink: '#d08a94', faint: '#5f626e',
};
const COLORS_GALAXY: Colors = {
  blue: '#a9d4ff', red: '#ff9fb2', gray: '#dfd8ec', yellow: '#ffe07a', green: '#8fe8c0',
  paper: '#231a38', pink: '#c987bb', faint: '#6d5f8c',
};
const COLORS_UNIVERSE: Colors = {
  blue: '#dcecff', red: '#ff9a8a', gray: '#e6eefb', yellow: '#ffe27a', green: '#8fe3c4',
  paper: '#12346b', pink: '#e39ac4', faint: '#5f82bd',
};
/** The last one is light again: brown paper, like the bag the notebook came in. */
const COLORS_MULTIVERSE: Colors = {
  blue: '#233f8f', red: '#b3271f', gray: '#544c42', yellow: '#ffdf5c', green: '#3f9a5f',
  paper: '#ecdcbc', pink: '#f0a79b', faint: '#c4b08c',
};
/** White notebook paper, a chalkboard, black construction paper, purple paper for the galaxy, a blueprint for the universe. */
export type Paper = 'light' | 'dark' | 'space' | 'galaxy' | 'universe' | 'multiverse' | 'blocks' | 'blocksDark' | 'poly' | 'polyDark' | 'real';
/** The pages of the 3D looks. The same colors as in looks.css. */
const COLORS_BLOCKS: Colors = { blue: '#2c4f8f', red: '#b3261e', gray: '#3d3530', yellow: '#ffcf33', green: '#2c7a2e', paper: '#efe6d0', pink: '#f2a6a6', faint: '#a89a80' };
const COLORS_BLOCKS_DARK: Colors = { blue: '#9ec5ff', red: '#ff9a8d', gray: '#e2dfd8', yellow: '#ffd23f', green: '#93e08a', paper: '#35343d', pink: '#d08a94', faint: '#76737f' };
const COLORS_POLY: Colors = { blue: '#4a45b8', red: '#c93a4c', gray: '#4b4660', yellow: '#ffc94d', green: '#1c7a5c', paper: '#fffaf2', pink: '#ffb3b8', faint: '#d5cbdc' };
const COLORS_POLY_DARK: Colors = { blue: '#c3bfff', red: '#ff9fa8', gray: '#e5e0f5', yellow: '#ffd069', green: '#8ee6c0', paper: '#2d2850', pink: '#d98aa0', faint: '#6c6594' };
const COLORS_REAL: Colors = { blue: '#e3c27a', red: '#f08a76', gray: '#d3d7dc', yellow: '#d9ae55', green: '#9fd08a', paper: '#20252c', pink: '#c98d84', faint: '#5a636e' };
const PAPERS: Record<Paper, Colors> = { light: COLORS_LIGHT, dark: COLORS_DARK, space: COLORS_SPACE, galaxy: COLORS_GALAXY, universe: COLORS_UNIVERSE, multiverse: COLORS_MULTIVERSE, blocks: COLORS_BLOCKS, blocksDark: COLORS_BLOCKS_DARK, poly: COLORS_POLY, polyDark: COLORS_POLY_DARK, real: COLORS_REAL };

/** Paint for the 3D models: the same on every level, so a face is never as dark as the sky behind it. */
const COLORS_SOLID: Colors = {
  blue: '#3c62e6', red: '#e4413b', gray: '#5d6376', yellow: '#ffcf3a', green: '#33a566',
  paper: '#f6f1e6', pink: '#f7a5ae', faint: '#b7bdcb',
};
export const solidColor = (ink: Ink): string => (ink === 'blue' && pen ? pen.onLight : COLORS_SOLID[ink as keyof Colors]);

/** Real colors for the canvas. SVG uses the CSS variables with the same names. */
export const COLORS: Colors = { ...COLORS_LIGHT };

const isLight = (paper: Paper): boolean => ['light', 'multiverse', 'blocks', 'poly'].includes(paper);
let pen: { onLight: string; onDark: string } | null = null;
/** Your side in another color than blue, on every paper from now on. Returns that color for the page, or nothing for blue. */
export function usePen(id: string, paper: Paper): string {
  const found = PENS.find((p) => p.id === id);
  pen = found?.onLight ? found : null;
  return pen ? (isLight(paper) ? pen.onLight : pen.onDark) : '';
}

/** Swap the inks for another kind of paper. Pictures drawn before have to be drawn again. */
/** The page a look has where the notebook would have this paper. */
let theme: Look = 'notebook';
export const useTheme = (look: Look): void => void (theme = look);
export function paperNow(paper: Paper): Paper {
  if (theme === 'notebook') return paper;
  if (theme === 'real') return 'real';
  return isLight(paper) ? theme : `${theme}Dark`;
}

export function usePaper(wanted: Paper): void {
  const paper = paperNow(wanted);
  Object.assign(COLORS, PAPERS[paper], pen && { blue: isLight(paper) ? pen.onLight : pen.onDark });
}

const paths = new WeakMap<PathPart, Path2D>();
/** The first wobble of a drawing, piece by piece. */
export const pathsOf = (drawing: Doodle): (Omit<PathPart, 'd'> & { path: Path2D })[] =>
  drawing.frames[0].map(({ d, ...part }) => ({ ...part, path: new Path2D(d) }));

export function paint(ctx: CanvasRenderingContext2D, drawing: Doodle, frame: number, solid?: string): void {
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  for (const part of drawing.frames[frame % WOBBLE_FRAMES]) {
    let path = paths.get(part);
    if (!path) paths.set(part, (path = new Path2D(part.d)));
    if (part.fill) {
      ctx.fillStyle = solid ?? COLORS[part.fill as keyof typeof COLORS];
      ctx.fill(path);
    }
    if (part.ink) {
      ctx.strokeStyle = solid ?? COLORS[part.ink as keyof typeof COLORS];
      ctx.lineWidth = part.width;
      ctx.stroke(path);
    }
  }
}

/** Inline SVG with all wobble frames. The page shows them one after another. */
export function toSvg(drawing: Doodle, className = '', padding = 2): string {
  const [left, top, right, bottom] = drawing.box;
  const view = [left - padding, top - padding, right - left + padding * 2, bottom - top + padding * 2];
  const frames = drawing.frames.map((parts, f) => {
    const inner = parts.map((part) => {
      const fill = part.fill ? `var(--${part.fill})` : 'none';
      const stroke = part.ink ? ` stroke="var(--${part.ink})" stroke-width="${part.width.toFixed(1)}"` : '';
      return `<path d="${part.d}" fill="${fill}"${stroke}/>`;
    }).join('');
    return `<g class="wob wob${f}">${inner}</g>`;
  }).join('');
  return `<svg class="doodle ${className}" viewBox="${view.map((n) => n.toFixed(1)).join(' ')}" aria-hidden="true">${frames}</svg>`;
}
