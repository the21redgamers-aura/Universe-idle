/** Hats for Guy, on a head of radius 14 around 0,0. Most are the same on both sides, so they also work all the way around. */
import type { Pen } from './pen.ts';
import { hats } from './figures.ts';

export const WEAR: Record<string, (pen: Pen) => void> = {
  pot: (p) => { p.shape([-16, -6, -16, -25, 16, -25, 16, -6]).line([-17, -25, 17, -25], { width: 4 }).line([16, -18, 34, -21], { width: 4 }); },
  cone: (p) => { p.shape([-13, -10, -4, -42, 4, -42, 13, -10], { fill: 'yellow' }).line([-20, -9, 20, -9], { width: 5 }).line([-9, -23, 9, -23], { width: 4, ink: 'red' }); },
  pan: (p) => { for (const [y, w] of [[-12, 19], [-17, 18], [-22, 19], [-27, 17]]) p.oval(0, y, w, 3.6, { fill: 'yellow' }); p.rect(-4, -34, 8, 5, { fill: 'paper', width: 2 }); },
  boat: (p) => { p.shape([-24, -20, -13, -7, 13, -7, 24, -20, 9, -17, 0, -36, -9, -17]).line([-9, -17, 9, -17], { width: 2 }); },
  box: (p) => { p.rect(-15, -34, 30, 25, { fill: 'yellow' }).line([-15, -34, 15, -9], { width: 2 }).line([15, -34, -15, -9], { width: 2 }); },
  duck: (p) => { p.blob([-15, -14, -20, -24, -8, -22, 4, -24, 15, -20, 12, -10, 0, -8], { fill: 'yellow' }).circle(8, -30, 8, { fill: 'yellow' }).shape([15, -32, 24, -29, 15, -27], { fill: 'red', width: 2 }).dot(10, -32, 1.8); },
  wizard: (p) => { p.shape([-13, -10, -2, -48, 2, -48, 13, -10], { fill: 'main' }).line([-24, -9, 24, -9], { width: 5 }).dot(-3, -20, 2.2, 'yellow').dot(4, -28, 1.8, 'yellow'); },
  propeller: (p) => { p.blob([-15, -5, -14, -18, 0, -23, 14, -18, 15, -5, 0, -8], { fill: 'red' }).line([0, -23, 0, -30], { width: 3 }).oval(-9, -31, 9, 2.6, { fill: 'yellow', width: 2 }).oval(9, -31, 9, 2.6, { fill: 'yellow', width: 2 }).line([10, -7, 25, -5], { width: 4 }); },
  pie: (p) => { p.shape([-20, -20, -14, -9, 14, -9, 20, -20], { fill: 'paper' }).blob([-22, -20, -16, -28, 0, -32, 16, -28, 22, -20, 0, -18], { fill: 'yellow' }).line([-6, -27, -5, -23], { width: 2 }).line([5, -27, 5, -23], { width: 2 }); },
  lamp: (p) => { p.shape([-20, -4, -10, -33, 10, -33, 20, -4], { fill: 'yellow' }).line([-20, -4, 20, -4], { width: 3 }).line([0, -33, 0, -38], { width: 3 }); },
  star: (p) => { p.shape([-11, -11, -2, -40, 2, -40, 11, -11], { fill: 'pink' }).line([-7, -22, 7, -22], { width: 3, ink: 'red' }).circle(0, -42, 4.5, { fill: 'yellow' }); },
  news: (p) => { p.shape([-23, -9, 0, -34, 23, -9]).line([-23, -9, 23, -9], { width: 4 }).line([-7, -21, 7, -21], { width: 1.6, ink: 'gray' }).line([-10, -16, 10, -16], { width: 1.6, ink: 'gray' }); },
  crown: (p) => hats.crown(p),
  fish: (p) => { p.blob([-20, -17, -6, -27, 12, -25, 22, -16, 12, -8, -6, -8], { fill: 'faint' }).shape([-19, -17, -32, -27, -30, -7], { fill: 'faint' }).dot(13, -18, 2.2).curve([4, -25, 0, -17, 4, -9], { width: 2 }); },
  nightcap: (p) => { p.shape([-15, -7, -8, -27, 8, -38, 26, -26, 13, -24, 15, -7], { fill: 'main' }).line([-17, -7, 17, -7], { ink: 'paper', width: 7 }).line([-18, -3, 18, -3], { width: 2 }).line([-18, -11, 18, -11], { width: 2 }).circle(28, -23, 5.5); },
  orbit: (p) => { p.oval(0, -22, 27, 7, { fill: null, width: 2, ink: 'gray' }); for (const [x, y, r] of [[-24, -25, 5], [-4, -15, 6.5], [22, -18, 5.5], [6, -29, 4]]) p.shape([x - r, y + r * 0.6, x - r * 0.8, y - r * 0.7, x + r * 0.2, y - r, x + r, y - r * 0.2, x + r * 0.5, y + r * 0.9], { fill: 'faint' }); },
  atlas: (p) => { p.shape([-24, -8, -16, -30, -5, -25, 5, -31, 16, -26, 24, -8, 10, -12, 0, -7, -11, -12], { fill: 'paper' }).line([-5, -25, -11, -12], { width: 1.8 }).line([5, -31, 0, -7], { width: 1.8 }).line([16, -26, 10, -12], { width: 1.8 }).curve([-16, -16, -9, -20, 2, -17, 8, -22], { width: 1.8, ink: 'red' }).line([11, -24, 15, -18], { width: 2, ink: 'red' }).line([15, -24, 11, -18], { width: 2, ink: 'red' }); },
  rock: (p) => { p.shape([-14, -10, -17, -22, -8, -33, 6, -34, 16, -24, 14, -10]).line([-8, -33, -3, -22, 16, -24], { width: 2 }).line([-3, -22, -6, -10], { width: 2 }); },
};
