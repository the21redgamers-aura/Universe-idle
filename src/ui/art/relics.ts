/** The 12 relics, by the id of the place where they were found. */
import { star } from './galaxy.ts';
import { doodle, type Doodle, type Pen } from './pen.ts';

type Draw = (p: Pen) => void;
const W = 2.4;

const RELICS: Record<string, Draw> = {
  // A Jar of Nothing.
  bigEmpty: (p) => { p.blob([-20, -16, -25, -4, -25, 28, 0, 32, 25, 28, 25, -4, 20, -16], { fill: 'paper' }).rect(-20, -30, 40, 13, { fill: 'yellow' }).line([-17, 0, -17, 18], { width: 2 }).rect(-12, 4, 25, 15, { fill: 'faint', width: 2 }).circle(0, 11, 4, { width: 2 }); },
  // The Other Sock.
  sockCluster: (p) => { p.shape([-16, -34, 10, -34, 9, 6, 32, 14, 30, 28, -16, 28], { fill: 'red' }).line([-16, -26, 10, -26], { width: 5 }).line([-16, -10, 9, -10], { ink: 'yellow', width: 5 }).line([-16, 2, 9, 2], { ink: 'yellow', width: 5 }).circle(24, 20, 3, { fill: 'main', width: 1 }); for (const [x, y] of [[-26, -30], [24, -20]]) p.at(x, y, () => star(p, 7)); },
  // Ticket Number 4.
  waitingRoom: (p) => { p.at(0, 0, () => p.shape([-30, -18, 30, -18, 30, -6, 25, 0, 30, 6, 30, 18, -30, 18, -30, 6, -25, 0, -30, -6], { fill: 'yellow' }).line([3, -11, -9, 4, 11, 4], { width: 4 }).line([5, -4, 5, 12], { width: 4 }).line([-20, -10, -20, 10], { width: 2 }).line([20, -10, 20, 10], { width: 2 }), -12); },
  // The Loud Stamp.
  frontDesk: (p) => { p.blob([-8, 4, -12, -20, 0, -32, 12, -20, 8, 4], { fill: 'red' }).shape([-24, 4, 24, 4, 26, 18, -26, 18], { fill: 'main' }).line([-26, 26, 26, 26], { ink: 'red', width: 5 }); for (const s of [-1, 1]) p.line([s * 34, 8, s * 42, 2], { width: W }).line([s * 35, 18, s * 45, 18], { width: W }); },
  // Upside-Down Umbrella.
  upsideDown: (p) => { p.line([0, 8, 0, -34], { width: 4 }).curve([0, -34, 6, -42, 12, -34], { width: 4 }).blob([-34, -4, 0, -2, 34, -4, 22, 20, 0, 28, -22, 20], { fill: 'green' }).curve([-12, -3, -10, 14, 0, 27], { width: 2 }).curve([12, -3, 10, 14, 0, 27], { width: 2 }).circle(-16, -10, 5, { fill: 'yellow', width: W }).circle(14, -12, 5, { fill: 'yellow', width: W }).circle(0, -8, 5, { fill: 'yellow', width: W }); },
  // A Bottled Echo.
  echoCanyon: (p) => { p.blob([-7, -30, 7, -30, 7, -14, 22, 6, 18, 28, -18, 28, -22, 6, -7, -14], { fill: 'pink' }).rect(-8, -38, 16, 9, { fill: 'main' }); for (const r of [4, 9, 14]) p.arc(-8, 10, r, -50, 50, { ink: 'paper', width: 2.6 }); for (const r of [30, 38]) p.arc(0, 4, r, -30, 24, { width: 2 }); },
  // Broken Egg Timer.
  lastTuesday: (p) => { p.blob([-26, 12, -20, -14, 0, -32, 20, -14, 26, 12, 14, 28, -14, 28], { fill: 'paper' }).line([-26, 6, 26, 6], { width: 3 }).line([0, 6, 0, -8], { ink: 'red', width: 4 }).line([-14, 6, -14, 0], { width: 2 }).line([14, 6, 14, 0], { width: 2 }).line([6, -28, 0, -18, 9, -15, 4, -6], { width: W }).line([28, -20, 36, -26], { width: W }).line([31, -10, 40, -11], { width: W }); },
  // Couch Coins.
  bigCouch: (p) => { for (const [x, y] of [[-16, 12], [12, 16], [-2, -4]]) p.circle(x, y, 13, { fill: 'yellow' }).circle(x, y, 7, { width: 1.8, fill: null }); p.circle(18, -14, 9, { fill: 'green' }).dot(15, -16, 1.7).dot(21, -16, 1.7).dot(15, -11, 1.7).dot(21, -11, 1.7).shape([-34, -14, -16, -30, -10, -14], { fill: 'faint', width: W }).dot(-20, -19, 1.5); },
  // A Folder Named Stuff.
  cloudStorage: (p) => { p.rect(-20, -30, 38, 30, { width: W }).line([-12, -23, 10, -23], { width: 2 }).shape([-34, 26, -34, -20, -14, -20, -8, -12, 34, -12, 34, 26], { fill: 'yellow' }).line([-14, 2, -24, 1, -25, 7, -15, 9, -16, 16, -26, 15], { width: W }).line([-10, 2, 2, 2], { width: W }).line([-4, 2, -4, 16], { width: W }).line([15, 2, 6, 2, 6, 16], { width: W }).line([6, 8, 13, 8], { width: W }).line([28, 2, 20, 2, 20, 16], { width: W }).line([20, 8, 26, 8], { width: W }); },
  // Party Size Bubble Wrap.
  spareUniverse: (p) => { p.at(0, 0, () => { p.blob([-32, -28, 30, -30, 33, 26, 0, 30, -31, 27], { fill: 'faint' }); for (let y = -18; y <= 18; y += 18) for (let x = -20; x <= 20; x += 20) { p.circle(x, y, 7.6, { width: 2 }); if (x || y) p.arc(x, y, 4, 190, 260, { width: 1.8 }); else p.line([-4, -3, 4, 4], { width: 2 }).line([4, -4, -3, 4], { width: 2 }); } }, 5); },
  // A Loose Thread.
  theEdge: (p) => { p.rect(-15, -24, 30, 44, { fill: 'red' }).shape([-22, -24, 22, -24, 22, -34, -22, -34], { fill: 'yellow' }).shape([-22, 20, 22, 20, 22, 30, -22, 30], { fill: 'yellow' }); for (const y of [-14, -4, 6]) p.line([-15, y + 5, 15, y], { width: 2 }); p.curve([15, 10, 34, 16, 24, 2, 42, -6, 32, -22, 48, -30], { ink: 'red', width: 3 }); },
  // The Master Key.
  landlordOffice: (p) => { p.circle(-18, -14, 15, { fill: 'yellow' }).circle(-18, -14, 6).line([-7, -4, 28, 28], { width: 9 }).line([-7, -4, 28, 28], { ink: 'yellow', width: 4 }).line([18, 19, 27, 10], { width: 5 }).line([26, 26, 34, 17], { width: 5 }); p.at(20, -22, () => star(p, 9)); },
};

const cache = new Map<string, Doodle>();
export function relicArt(place: string): Doodle {
  let art = cache.get(place);
  if (!art) cache.set(place, (art = doodle(RELICS[place])));
  return art;
}
/** For the gallery and the tests. */
export const RELIC_IDS = Object.keys(RELICS);
