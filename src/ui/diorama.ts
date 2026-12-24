/** The place behind the fight in the 3D look: a tinted sky, faceted hills and a faceted floor. Drawn once per size and level. */
import { COLORS } from './art/pen.ts';
import type { Look } from '../engine/state.ts';
import { lit } from './art/solid.ts';

type Rgb = [number, number, number];
type Point = [number, number];

/** Sky at the horizon, hills far and near, floor. The paper of the level is mixed in, so dark mode is evening. */
const PLACES: Record<string, { sky: Rgb; far: Rgb; near: Rgb; floor: Rgb }> = {
  earth: { sky: [255, 196, 140], far: [150, 176, 196], near: [112, 160, 118], floor: [134, 186, 104] },
  solar: { sky: [70, 62, 120], far: [92, 84, 124], near: [128, 104, 112], floor: [172, 140, 122] },
  galaxy: { sky: [150, 70, 160], far: [84, 60, 130], near: [104, 74, 158], floor: [134, 98, 186] },
  universe: { sky: [90, 170, 220], far: [40, 88, 150], near: [52, 112, 176], floor: [84, 148, 204] },
  multiverse: { sky: [250, 214, 150], far: [206, 180, 136], near: [190, 152, 104], floor: [214, 178, 126] },
};
const PAPER_SHARE = 0.32;

const noise = (seed: number): number => Math.abs(Math.sin(seed * 78.233 + 1.7) * 43758.5453) % 1;

let kept: { key: string; canvas: HTMLCanvasElement } | null = null;

export function drawDiorama(ctx: CanvasRenderingContext2D, width: number, height: number, ground: number, level: string, space: boolean, look: Look): void {
  const pixels = ctx.getTransform().a;
  const key = [width, height, pixels.toFixed(2), level, COLORS.paper, look].join();
  if (kept?.key !== key) kept = { key, canvas: build(width, height, pixels, ground, level, space, look) };
  ctx.drawImage(kept.canvas, 0, 0, width, height);
}

function build(width: number, height: number, pixels: number, ground: number, level: string, space: boolean, look: Look): HTMLCanvasElement {
  const canvas = document.createElement('canvas');
  canvas.width = Math.max(1, Math.round(width * pixels));
  canvas.height = Math.max(1, Math.round(height * pixels));
  const ctx = canvas.getContext('2d')!;
  ctx.scale(pixels, pixels);
  const paper = parseInt(COLORS.paper.slice(1), 16);
  const paperRgb: Rgb = [paper >> 16, (paper >> 8) & 255, paper & 255];
  const place = PLACES[level] ?? PLACES.earth;
  const color = (own: Rgb, share = PAPER_SHARE): Rgb => own.map((v, i) => Math.round(v + (paperRgb[i] - v) * share)) as Rgb;
  const horizon = height * ground;

  // Clear at the top, where the words are.
  const sky = ctx.createLinearGradient(0, 0, 0, horizon);
  const [r, g, b] = color(place.sky, 0.2);
  sky.addColorStop(0, `rgba(${r},${g},${b},0)`);
  sky.addColorStop(1, `rgba(${r},${g},${b},${space ? 0.75 : 0.6})`);
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, width, horizon);

  const facet = (points: Point[], fill: string): void => {
    ctx.beginPath();
    for (const [x, y] of points) ctx.lineTo(x, y);
    ctx.closePath();
    ctx.fillStyle = ctx.strokeStyle = fill;
    ctx.lineWidth = 0.6;
    ctx.fill();
    ctx.stroke();
  };
  if (look === 'blocks') {
    // Hills in steps, and a floor of tiles with a lit edge.
    const cube = Math.max(14, Math.round(height / 22));
    const across = Math.ceil(width / cube) + 1;
    const stack = (own: Rgb, tall: number, wave: number, salt: number): void => {
      for (let x = 0; x < across; x++) {
        const up = Math.max(1, Math.round((height * tall * (0.55 + 0.45 * Math.sin(x / wave + salt) * Math.sin(x / (wave * 2.3) + salt * 2))) / cube + noise(x + salt) * 0.8));
        for (let y = 1; y <= up; y++) {
          const [a, b] = [x * cube, horizon - y * cube];
          facet([[a, b], [a + cube, b], [a + cube, b + cube], [a, b + cube]], lit(own, (y === up ? 1.1 : 0.94) + (noise(x * 13 + y * 7 + salt) - 0.5) * 0.09));
        }
      }
    };
    stack(color(place.far, 0.45), 0.3, 3.2, 1);
    stack(color(place.near), 0.13, 2.1, 5);
    const tiles = color(place.floor, 0.12);
    for (let y = 0, at = horizon - 2; at < height; at += cube, y++) {
      for (let x = 0; x < across; x++) {
        const a = x * cube;
        facet([[a, at], [a + cube, at], [a + cube, at + cube], [a, at + cube]], lit(tiles, (y === 0 ? 1.12 : 0.92 - y * 0.06) + (noise(x * 11 + y * 29) - 0.5) * 0.12));
      }
    }
    return canvas;
  }
  const hills = (own: Rgb, tall: number, step: number, salt: number): void => {
    for (let x = -step, i = 0; x < width + step; x += step, i++) {
      const top: Point = [x + step * (0.3 + noise(i + salt) * 0.4), horizon - height * tall * (0.45 + noise(i * 3 + salt) * 0.55)];
      const wide = step * 0.95;
      const fold: Point = [top[0] + step * 0.12, horizon - height * tall * 0.16];
      facet([[top[0] - wide, horizon], top, fold, [top[0] - step * 0.1, horizon]], lit(own, 1.08));
      facet([[top[0] - step * 0.1, horizon], fold, [top[0] + step * 0.3, horizon]], lit(own, 0.96));
      facet([top, [top[0] + wide, horizon], [top[0] + step * 0.3, horizon], fold], lit(own, 0.8));
    }
  };
  hills(color(place.far, 0.45), 0.34, Math.max(90, width * 0.2), 3);
  hills(color(place.near), 0.17, Math.max(60, width * 0.12), 11);

  // Two rows of triangles, lighter toward the back.
  const floor = color(place.floor, 0.12);
  const rows = 3;
  const step = 38;
  const at = (row: number, i: number): Point => [
    (i + (row % 2) / 2) * step - step + (row > 0 && row < rows ? (noise(i * 5 + row) - 0.5) * 16 : 0),
    horizon - 2 + ((height - horizon + 2) * row) / rows,
  ];
  for (let row = 0; row < rows; row++) {
    for (let i = 0; i * step < width + step * 3; i++) {
      const [a, b2, c, d] = [at(row, i), at(row, i + 1), at(row + 1, i), at(row + 1, i + 1)];
      const light = 1.08 - row * 0.09;
      const odd = row % 2;
      facet(odd ? [a, b2, d] : [a, b2, c], lit(floor, light + (noise(i * 7 + row) - 0.5) * 0.16));
      facet(odd ? [a, d, c] : [b2, d, c], lit(floor, light + (noise(i * 9 + row + 50) - 0.5) * 0.16));
    }
  }
  return canvas;
}
