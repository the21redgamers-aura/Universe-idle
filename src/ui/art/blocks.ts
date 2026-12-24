/**
 * The blocky look: a drawing cut into little cubes. The flat picture is sampled in a grid, and every filled square
 * becomes a cube, with a top where nothing stands on it and a side where nothing stands next to it.
 */
import { COLORS, pathsOf, solidColor, type Doodle } from './pen.ts';
import { lit } from './solid.ts';

/** Edge of a cube in drawing units. A person is 100 tall. */
const CUBE = 3.1;
/** How far tops and sides stick out, in cubes. */
const DEPTH = 0.75;
/** Samples along each edge of a cube. */
const FINE = 3;
/** This many of the samples have to be filled. */
const ENOUGH = 0.34;
/** Lines win from the paper behind them, or every face would be blank. */
const LINE_VOTES = 2.2;
const LINE_WIDER = 1.35;
export const BLOCK_ROOM = CUBE * 2;

const noise = (seed: number): number => (Math.abs(Math.sin(seed * 12.9898 + 4.1) * 43758.5453) % 1) * 2 - 1;

export function paintBlocks(ctx: CanvasRenderingContext2D, drawing: Doodle): void {
  const [left, top, right, bottom] = drawing.box;
  const wide = Math.ceil((right - left) / CUBE);
  const tall = Math.ceil((bottom - top) / CUBE);
  const flat = document.createElement('canvas');
  flat.width = wide * FINE;
  flat.height = tall * FINE;
  const f = flat.getContext('2d', { willReadFrequently: true })!;
  const scale = FINE / CUBE;
  // The lowest cubes stand exactly on the floor.
  const floor = top + tall * CUBE - bottom;
  f.setTransform(scale, 0, 0, scale, -left * scale, (floor - top) * scale);
  f.lineCap = f.lineJoin = 'round';

  // Every ink gets a number, written as a flat color, so the grid can count them.
  const inks = Object.keys(COLORS) as (keyof typeof COLORS)[];
  const code = (i: number): string => `rgb(${(i + 1) * 20},0,0)`;
  for (const { path, fill, ink, width } of pathsOf(drawing)) {
    if (fill) {
      f.fillStyle = code(inks.indexOf(fill as keyof typeof COLORS));
      f.fill(path);
    }
    if (ink) {
      f.strokeStyle = code(inks.indexOf(ink as keyof typeof COLORS));
      f.lineWidth = width * LINE_WIDER;
      f.stroke(path);
    }
  }
  const { data } = f.getImageData(0, 0, flat.width, flat.height);
  const paper = inks.indexOf('paper');
  const cubes = new Int8Array(wide * tall).fill(-1);
  for (let y = 0; y < tall; y++) {
    for (let x = 0; x < wide; x++) {
      const votes = new Array<number>(inks.length).fill(0);
      let filled = 0;
      for (let k = 0; k < FINE * FINE; k++) {
        const at = ((y * FINE + Math.floor(k / FINE)) * flat.width + x * FINE + (k % FINE)) * 4;
        if (data[at + 3] < 128) continue;
        const ink = Math.round(data[at] / 20) - 1;
        filled += 1;
        if (ink >= 0 && ink < inks.length) votes[ink] += ink === paper ? 1 : LINE_VOTES;
      }
      if (filled >= FINE * FINE * ENOUGH) cubes[y * wide + x] = votes.indexOf(Math.max(...votes));
    }
  }

  const colors = inks.map((ink) => {
    const value = parseInt(solidColor(ink).slice(1), 16);
    return [value >> 16, (value >> 8) & 255, value & 255] as [number, number, number];
  });
  const out = CUBE * DEPTH;
  const piece = (points: number[], color: string): void => {
    ctx.beginPath();
    for (let i = 0; i < points.length; i += 2) ctx.lineTo(points[i], points[i + 1]);
    ctx.closePath();
    ctx.fillStyle = ctx.strokeStyle = color;
    ctx.fill();
    ctx.stroke();
  };
  ctx.lineWidth = 0.25;
  const has = (x: number, y: number): boolean => x >= 0 && y >= 0 && x < wide && y < tall && cubes[y * wide + x] >= 0;
  // From the back to the front: first what sticks out, then the fronts.
  for (const fronts of [false, true]) {
    for (let y = 0; y < tall; y++) {
      for (let x = 0; x < wide; x++) {
        const ink = cubes[y * wide + x];
        if (ink < 0) continue;
        const color = colors[ink];
        const [a, b] = [left + x * CUBE, top + y * CUBE - floor];
        const [c, d] = [a + CUBE, b + CUBE];
        const vary = noise(x * 31 + y * 17) * 0.045;
        if (fronts) piece([a, b, c, b, c, d, a, d], lit(color, 0.96 + vary));
        else {
          if (!has(x, y - 1)) piece([a, b, a + out, b - out, c + out, b - out, c, b], lit(color, 1.22 + vary));
          if (!has(x + 1, y)) piece([c, b, c + out, b - out, c + out, d - out, c, d], lit(color, 0.68 + vary));
        }
      }
    }
  }
}
