/** Stickers, each on its bit of white paper, around 0,0. */
import type { StickerId } from '../../data/stickers.ts';
import { doodle, type Doodle, type Pen } from './pen.ts';

const star = (r: number, small: number): number[] => Array.from({ length: 10 }, (_, i) => {
  const angle = (i / 10) * Math.PI * 2 - Math.PI / 2;
  const reach = i % 2 ? small : r;
  return [Math.cos(angle) * reach, Math.sin(angle) * reach];
}).flat();

const DRAW: Record<StickerId, (p: Pen) => void> = {
  star: (p) => { p.shape(star(26, 13), { fill: 'yellow' }); },
  goose: (p) => { p.blob([-24, 14, -20, 2, -2, 4, 4, -8, 2, -20, 12, -26, 20, -18, 14, -6, 18, 10, 4, 20, -14, 20], { fill: 'paper' }).shape([18, -21, 32, -16, 18, -12], { fill: 'yellow', width: 2 }).dot(12, -17, 2.4).line([6, -25, 15, -20], { width: 3, ink: 'red' }); },
  smile: (p) => { p.circle(0, 0, 24, { fill: 'yellow' }).dot(-8, -7, 3).dot(8, -7, 3).curve([-13, 5, 0, 18, 13, 5], { width: 4 }); },
  clip: (p) => { p.curve([-10, 14, -12, -12, -2, -25, 10, -14, 10, 14, 1, 24, -4, 14, -4, -8, 2, -14, 4, -4, 4, 10], { width: 4, ink: 'main' }); },
  bolt: (p) => { p.shape([4, -28, -16, 4, -3, 4, -8, 28, 16, -8, 3, -8, 12, -28], { fill: 'yellow' }); },
};
const made = new Map<StickerId, Doodle>();
export function stickerArt(id: StickerId): Doodle {
  if (!made.has(id)) made.set(id, doodle((p) => { p.circle(0, 0, 38, { fill: 'paper', ink: 'gray', width: 2 }); DRAW[id](p); }));
  return made.get(id)!;
}
