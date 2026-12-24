/** Portraits of the 20 captains: head and shoulders, head centered on 0,0 with radius 24. */
import { doodle, type Doodle, type Pen } from './pen.ts';

const W = 2.4;

function shoulders(pen: Pen, fill: 'paper' | 'main' = 'paper'): void {
  pen.line([-3, 23, -3, 32]).line([5, 23, 5, 32]).blob([-36, 56, -33, 38, -16, 32, 18, 32, 35, 38, 38, 56, 0, 60], { fill });
}
function head(pen: Pen, rx = 24, ry = 25): void {
  pen.oval(0, 0, rx, ry);
}
function eyes(pen: Pen, look: 'dots' | 'wide' | 'sly' | 'closed' = 'dots', y = -3): void {
  for (const x of [-7, 9]) {
    if (look === 'wide') pen.circle(x, y, 6, { width: W }).dot(x + 1, y, 2.2);
    else if (look === 'closed') pen.arc(x, y - 2, 5, 20, 160, { width: W });
    else if (look === 'sly') pen.dot(x, y, 2.6).line([x - 6, y - 4, x + 6, y - 4], { width: W });
    else pen.dot(x, y, 2.8);
  }
}
const nose = (pen: Pen, size = 1): void => { pen.curve([2, -1, 7 * size + 1, 6, 1, 7], { width: W }); };
const smile = (pen: Pen, wide = 9): void => { pen.arc(1, 9, wide, 15, 165, { width: W }, 6); };
const flat = (pen: Pen): void => { pen.line([-6, 14, 9, 13], { width: W }); };
const grin = (pen: Pen): void => { pen.blob([-11, 9, 1, 12, 13, 8, 9, 18, 0, 20, -7, 17], { width: W }).line([-9, 13, 11, 13], { width: 1.6 }); };
const brows = (pen: Pen, tilt: number): void => { pen.line([-13, -11 - tilt, -2, -11 + tilt], { width: 3.4 }).line([4, -11 + tilt, 15, -11 - tilt], { width: 3.4 }); };

const CAPTAINS: ((pen: Pen) => void)[] = [
  // Gary: rock on his head, no idea why.
  (p) => { shoulders(p); head(p); eyes(p); nose(p); smile(p); p.shape([-16, -23, -13, -36, 0, -42, 14, -37, 18, -24, 2, -20]).line([0, -41, 3, -31, 17, -26], { width: 2 }); p.line([-24, 2, -29, 0, -28, 9, -23, 9], { width: W }); },
  // Linda from Branch Management: bun held up by a twig, glasses, name tag.
  (p) => { p.circle(-2, -33, 11, { fill: 'main' }).line([-20, -40, 18, -28], { width: 3 }).blob([18, -28, 24, -35, 28, -29], { fill: 'green', width: 2 }); shoulders(p); p.rect(10, 40, 17, 10, { fill: 'yellow', width: 2 }); head(p); p.curve([-24, -4, -14, -18, 4, -16, 24, -6], { width: 5 }); p.circle(-8, -1, 7, { width: W }).circle(9, -1, 7, { width: W }).line([-1, -1, 2, -1], { width: W }).dot(-7, -1, 2).dot(10, -1, 2); smile(p, 7); },
  // Tony Two Hands: both of them, right here.
  (p) => { shoulders(p, 'main'); head(p, 25, 24); p.blob([-25, -6, -22, -22, 0, -29, 22, -22, 25, -6, 12, -15, -12, -15], { fill: 'main' }); eyes(p, 'sly', -1); nose(p, 1.3); smile(p, 6); for (const x of [-34, 36]) { p.blob([x - 11, 34, x - 11, 20, x + 11, 20, x + 11, 34, x, 38]); for (const f of [-7, 0, 7]) p.circle(x + f, 20, 4, { fill: 'yellow', width: 2 }); } },
  // Chef Paulette
  (p) => { shoulders(p); p.line([1, 34, 1, 56], { width: 2 }).dot(-5, 42).dot(-5, 50).dot(7, 42).dot(7, 50); p.blob([-24, 2, -30, 14, -24, 22, -18, 12], { fill: 'main' }).blob([24, 2, 31, 14, 25, 22, 18, 12], { fill: 'main' }); head(p); p.shape([-20, -14, -21, -28, 21, -28, 20, -14]).blob([-24, -27, -30, -42, -14, -48, 0, -54, 15, -48, 30, -42, 24, -27, 0, -30]); eyes(p, 'dots', -1); nose(p); smile(p); },
  // Long John Longer: a very long face.
  (p) => { shoulders(p); p.oval(0, -10, 17, 38); p.blob([-17, -24, -14, -44, 0, -52, 15, -44, 17, -24, 6, -36, -8, -34], { fill: 'main' }); eyes(p, 'dots', -16); p.curve([2, -14, 10, 4, 1, 5], { width: W }).line([-6, 15, 8, 14], { width: W }); },
  // Timber Tina: braids, flannel.
  (p) => { shoulders(p); p.line([-20, 36, -22, 56], { width: 2 }).line([-6, 34, -6, 58], { width: 2 }).line([10, 34, 10, 58], { width: 2 }).line([24, 36, 26, 56], { width: 2 }).line([-33, 44, 34, 44], { width: 2 }); for (const x of [-25, 26]) p.circle(x, 14, 6, { fill: 'main' }).circle(x, 24, 5.5, { fill: 'main' }).circle(x, 33, 5, { fill: 'main' }).line([x - 5, 38, x + 5, 38], { ink: 'red' }); head(p); p.blob([-25, -4, -20, -24, 0, -30, 20, -24, 25, -4, 14, -14, 0, -10, -14, -14], { fill: 'main' }); eyes(p); grin(p); },
  // Robin Hoodie
  (p) => { shoulders(p, 'main'); p.blob([-31, 24, -33, -10, -20, -32, 4, -40, 24, -30, 33, -8, 31, 24, 14, 32, -14, 32], { fill: 'main' }).blob([-20, 14, -22, -8, -10, -22, 10, -22, 22, -8, 20, 14, 8, 24, -8, 24], { width: 1 }); eyes(p, 'sly'); nose(p); smile(p, 6); p.line([-9, 34, -11, 50], { ink: 'paper' }).line([11, 34, 13, 50], { ink: 'paper' }); },
  // Sir Loin: knight helmet, steak crest.
  (p) => { shoulders(p); p.blob([-8, -32, -20, -46, -2, -54, 18, -50, 20, -38, 8, -30], { ink: 'red', fill: 'pink' }).oval(9, -44, 4, 3, { ink: 'red', width: 2 }); p.blob([-26, 20, -28, -10, -16, -30, 0, -34, 18, -30, 28, -10, 27, 20, 0, 28]); p.shape([-20, -10, 23, -10, 23, 0, -20, 0], { fill: 'main' }).dot(-6, -5, 2.4, 'paper').dot(11, -5, 2.4, 'paper'); for (const x of [-6, 2, 10]) p.line([x, 8, x, 20], { width: 2.4 }); },
  // Peanut, who is the elephant
  (p) => { p.blob([-20, -22, -46, -34, -52, -6, -40, 18, -20, 12]).blob([20, -22, 46, -34, 52, -6, 40, 18, 20, 12]).curve([-26, -18, -40, -20, -42, 0, -34, 10], { width: 2, ink: 'faint' }).curve([26, -18, 40, -20, 42, 0, 34, 10], { width: 2, ink: 'faint' }); p.oval(0, -2, 26, 27).blob([-9, 8, -10, 34, -2, 50, 14, 50, 18, 42, 8, 42, 9, 30, 10, 8]).line([-9, 20, 8, 20], { width: 1.8 }).line([-9, 29, 8, 29], { width: 1.8 }).dot(-12, -5, 3).dot(13, -5, 3); p.blob([-14, -24, -10, -38, 10, -38, 15, -24, 0, -28], { fill: 'main' }).curve([-16, 14, -20, 22, -26, 22], { width: 4 }).curve([16, 14, 20, 22, 26, 22], { width: 4 }); },
  // Flingus Maximus: laurel crown, big chin.
  (p) => { shoulders(p); p.curve([-30, 40, 0, 52, 34, 36], { width: 2 }).curve([-34, 48, -4, 58, 30, 46], { width: 2 }); p.blob([-22, -10, -14, -25, 6, -27, 22, -14, 22, 8, 16, 28, 0, 32, -14, 27, -21, 8]); for (const [x, y, t] of [[-23, -10, -60], [-20, -21, -35], [-10, -28, -10], [4, -30, 15], [16, -25, 45], [23, -13, 70]]) p.at(x, y, () => p.oval(0, 0, 8, 4, { fill: 'green', width: 1.8 }), t); eyes(p, 'sly'); nose(p, 1.7); flat(p); p.line([1, 25, 1, 29], { width: 2 }); },
  // Boom Boom Brenda: hair that has seen an explosion, big earmuffs.
  (p) => { shoulders(p); p.shape([-26, -4, -42, -14, -28, -20, -40, -36, -20, -32, -20, -50, -4, -36, 6, -54, 13, -35, 32, -46, 26, -28, 44, -28, 28, -14, 40, -4, 26, 0], { fill: 'main' }); head(p); eyes(p, 'wide'); grin(p); p.oval(-27, 0, 7, 11, { fill: 'yellow' }).oval(27, 0, 7, 11, { fill: 'yellow' }).dot(-14, 9, 1.8, 'gray').dot(17, 11, 1.8, 'gray'); },
  // Colonel Reload: huge moustache, still reloading.
  (p) => { shoulders(p, 'main'); for (const x of [-26, 28]) p.oval(x, 39, 11, 4.5, { fill: 'yellow' }); head(p); p.blob([-38, -12, -18, -18, -12, -38, 14, -38, 20, -18, 40, -13, 0, -9], { fill: 'main' }).curve([-28, -12, 0, -14, 30, -13], { ink: 'paper', width: 2 }); eyes(p, 'closed', 0); p.blob([1, 8, -14, 5, -30, 14, -24, 21, -10, 17, 1, 13, 12, 17, 26, 21, 32, 14, 16, 5], { fill: 'main' }); },
  // Brr Bradley: winter hat, and he talks fast.
  (p) => { shoulders(p); p.blob([-30, 34, 0, 28, 32, 34, 30, 42, 0, 38, -28, 42], { ink: 'red', fill: 'pink' }); head(p); p.blob([-26, -8, -25, -26, 0, -34, 25, -26, 27, -8, 0, -13], { fill: 'main' }).blob([-26, -8, -34, 8, -26, 18, -20, 4]).blob([27, -8, 35, 8, 27, 18, 21, 4]).circle(0, -36, 6); eyes(p, 'wide', 0); p.rect(-8, 11, 19, 8, { width: W }).line([-3, 11, -3, 19], { width: 1.6 }).line([2, 11, 2, 19], { width: 1.6 }).line([7, 11, 7, 19], { width: 1.6 }); },
  // Sergeant Parallel Park: sergeant hat, whistle.
  (p) => { shoulders(p, 'main'); p.line([-28, 42, -20, 48, -12, 42], { ink: 'yellow', width: 3 }).line([-28, 49, -20, 55, -12, 49], { ink: 'yellow', width: 3 }); p.shape([-22, -8, -22, 14, -14, 26, 15, 26, 23, 14, 23, -8]); p.oval(0, -13, 37, 6).blob([-20, -15, -16, -37, 0, -33, 16, -37, 21, -15]).line([-19, -19, 20, -19], { fill: null, width: 4 }); eyes(p, 'dots', 1); brows(p, 2.4); flat(p); p.circle(15, 19, 5, { fill: 'yellow', width: W }); },
  // Admiral Bathtub: captain hat, bubbles, rubber duck.
  (p) => { shoulders(p); head(p); p.blob([-24, 4, -22, 26, 0, 36, 22, 26, 25, 4, 14, 13, 0, 9, -14, 13]); p.blob([-27, -14, -30, -30, 0, -38, 30, -30, 27, -14, 0, -18], { width: 3 }).line([-25, -14, 26, -14], { width: 6 }).dot(0, -25, 4, 'yellow'); eyes(p); nose(p); p.arc(1, 14, 6, 15, 165, { width: W }); for (const [x, y, r] of [[-40, -8, 5], [-35, -24, 3.4], [38, -30, 4], [42, -14, 5.4]]) p.circle(x, y, r, { width: 2, ink: 'faint' }); p.blob([16, 52, 14, 42, 24, 40, 24, 32, 34, 32, 36, 41, 40, 50, 28, 56], { fill: 'yellow', width: 2 }).dot(30, 37, 1.6); },
  // Loop-de-Lou: aviator goggles, and upside down.
  (p) => { p.at(0, 4, () => { shoulders(p); p.blob([-24, 36, 0, 30, 28, 36, 44, 46, 40, 54, 20, 44, -20, 46], { ink: 'red', fill: 'pink' }); head(p); p.blob([-25, 6, -28, -18, 0, -33, 28, -18, 26, 6, 18, -10, 0, -14, -17, -10], { fill: 'main' }); p.circle(-9, -3, 9.5, { fill: 'yellow' }).circle(11, -3, 9.5, { fill: 'yellow' }).dot(-8, -3, 2.4).dot(12, -3, 2.4); grin(p); }, 180); },
  // Miss Isle: sun hat with a palm tree, sunglasses.
  (p) => { shoulders(p); p.blob([-24, -8, -34, 14, -30, 32, -18, 28, -18, 4], { fill: 'main' }).blob([24, -8, 34, 14, 31, 32, 19, 28, 18, 4], { fill: 'main' }); head(p); p.oval(0, -17, 40, 7, { fill: 'yellow' }).blob([-19, -18, -16, -34, 0, -38, 17, -34, 20, -18], { fill: 'yellow' }); p.line([2, -36, 5, -52], { width: 3 }).curve([5, -52, -8, -58, -14, -50], { ink: 'green', width: 3 }).curve([5, -52, 18, -58, 22, -48], { ink: 'green', width: 3 }).curve([5, -52, 4, -62, 12, -64], { ink: 'green', width: 3 }); p.blob([-17, -6, -1, -6, -3, 5, -14, 5], { fill: 'main' }).blob([3, -6, 19, -6, 16, 5, 5, 5], { fill: 'main' }).line([-1, -5, 4, -5], { width: W }); smile(p); },
  // Intern Kevin: lanyard, huge grin, remote.
  (p) => { shoulders(p); p.line([-13, 33, 0, 50, 14, 33], { ink: 'red', width: 2.4 }).rect(-6, 48, 13, 10, { fill: 'yellow', width: 2 }); head(p, 23, 24); p.shape([-23, -6, -26, -22, -14, -20, -12, -32, -1, -24, 8, -34, 13, -22, 26, -24, 23, -6, 10, -15, -10, -15], { fill: 'main' }); eyes(p, 'wide', -1); p.blob([-12, 9, 1, 11, 14, 8, 11, 19, 0, 22, -9, 18], { fill: 'paper', width: W }); p.at(34, 30, () => p.rect(-9, -8, 19, 25, { fill: 'main' }).line([0, -8, 4, -24], { width: 2.4 }).dot(0, 0, 3, 'yellow').dot(0, 9, 2.4, 'paper'), 12); },
  // Dr. Oops: lab coat, singed hair, goggles, smoke.
  (p) => { shoulders(p); p.line([-6, 34, 1, 46, 9, 34], { width: 2.4 }).line([1, 46, 1, 58], { width: 2 }); p.shape([-22, -12, -34, -26, -20, -26, -20, -42, -8, -30, 2, -46, 8, -30, 22, -40, 20, -25, 34, -24, 23, -11], { fill: 'paper' }); head(p); p.circle(-9, -4, 9, { width: W }).circle(10, -4, 9, { width: W }).line([-18, -6, -24, -8], { width: W }).line([19, -6, 24, -8], { width: W }).dot(-8, -2, 2.2).dot(11, -2, 2.2); p.oval(1, 14, 5, 5.5, { fill: 'main', width: W }); p.curve([16, -44, 12, -52, 20, -56, 16, -64], { ink: 'gray', width: 2.4 }).dot(-15, 11, 2, 'gray').dot(18, 9, 2, 'gray'); },
  // BOLT-ON 3000
  (p) => { p.shape([-36, 56, -34, 36, 36, 36, 38, 56]).rect(-8, 27, 18, 9).circle(1, 47, 5, { fill: 'yellow', width: 2 }); p.rect(-28, -26, 58, 53).rect(-20, -15, 42, 14, { fill: 'main' }).dot(-8, -8, 4.4, 'yellow').dot(11, -8, 4.4, 'yellow'); p.rect(-14, 9, 30, 9, { width: W }); for (const x of [-7, 1, 9]) p.line([x, 9, x, 18], { width: 1.8 }); p.rect(-36, -8, 8, 16, { fill: 'main' }).rect(30, -8, 8, 16, { fill: 'main' }).line([1, -26, 1, -38]).circle(1, -43, 5.5, { fill: 'red' }); },
];

const cache: Doodle[] = [];
export function captainArt(i: number): Doodle {
  return (cache[i] ??= doodle(CAPTAINS[i]));
}
