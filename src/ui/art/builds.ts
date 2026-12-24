/** The giant machine of each level, piece by piece. Its feet are on y = 0. */
import { doodle, type Doodle, type Pen } from './pen.ts';

type Draw = (p: Pen) => void;
const bolt = (p: Pen, ...at: number[]): void => { for (let i = 0; i < at.length; i += 2) p.dot(at[i], at[i + 1], 2); };
const ferris = (p: Pen, x: number, r: number): void => {
  p.circle(x, -r, r, { fill: 'faint', width: 4 });
  for (let i = 0; i < 6; i++) p.at(x, -r, () => p.line([0, 0, 0, -r], { width: 2.4 }).rect(-4, -r - 2, 8, 8, { fill: i % 2 ? 'yellow' : 'red', width: 2 }), i * 60);
  p.circle(x, -r, 5, { fill: 'yellow' });
};

/** Drawn in this order, so later pieces can lie on top. `z` says which ones go behind the others. */
interface Piece { draw: Draw; z: number }
const PIECES: Record<string, Piece[]> = {
  solar: [
    { z: 1, draw: (p) => {
      for (const side of [-1, 1]) p.shape([side * 58 - 8, 0, side * 50 - 7, -150, side * 50 + 7, -150, side * 58 + 8, 0], { fill: 'main', width: 3.4 }).line([side * 62, 0, side * 84, -4], { width: 6 }).line([side * 56, -46, side * 80, -4], { width: 4 });
      p.line([-54, -30, 54, -30], { width: 6 });
      bolt(p, -54, -30, 54, -30, -51, -110, 51, -110);
    } },
    { z: 2, draw: (p) => { p.line([-50, -140, -20, -78], { width: 8, ink: 'red' }).line([50, -140, 20, -78], { width: 8, ink: 'red' }).rect(-61, -147, 22, 10, { fill: 'red' }).rect(39, -147, 22, 10, { fill: 'red' }); } },
    { z: 3, draw: (p) => { p.shape([-28, -84, 28, -84, 20, -58, -20, -58], { fill: 'yellow' }).curve([-28, -84, 0, -74, 28, -84], { width: 3 }); } },
    { z: 5, draw: (p) => {
      p.blob([32, -156, 36, -168, 54, -170, 72, -166, 68, -154, 50, -150], { fill: 'yellow' }).circle(42, -178, 10, { fill: 'yellow' });
      p.rect(23, -184, 14, 7, { fill: 'main', width: 2 }).shape([32, -175, 24, -172, 33, -170], { fill: 'red', width: 2 }).dot(44, -181, 1.6);
    } },
    { z: 2.5, draw: (p) => { p.circle(0, -98, 25, { fill: 'faint', width: 3.4 }).circle(-9, -106, 6, { width: 2 }).circle(9, -94, 4, { width: 2 }).circle(6, -112, 3, { width: 2 }); } },
  ],
  galaxy: [
    { z: 3, draw: (p) => { ferris(p, -34, 32); ferris(p, 40, 27); } },
    { z: 2, draw: (p) => {
      p.shape([-66, -52, -52, -86, 62, -140, 84, -96, -30, -42], { fill: 'main', width: 3.6 });
      p.shape([58, -146, 72, -150, 98, -98, 86, -90], { fill: 'yellow', width: 3.4 });
      p.line([-10, -106, 12, -62], { width: 4, ink: 'yellow' }).line([22, -121, 44, -77], { width: 4, ink: 'yellow' });
    } },
    { z: 1, draw: (p) => { for (const [x, y] of [[-104, 0], [-104, -34], [-104, -68], [-76, 0]]) p.rect(x, y - 32, 27, 32, { fill: 'faint', width: 2.8 }).circle(x + 13.5, y - 12, 8, { fill: 'red', width: 2 }).circle(x + 13.5, y - 25, 4, { fill: 'red', width: 2 }); } },
    { z: 1.5, draw: (p) => { p.blob([-52, -88, -58, -120, -36, -134, -14, -122, -18, -96], { fill: 'pink', width: 3 }).rect(-44, -144, 14, 12, { fill: 'yellow' }); for (const [x, y] of [[-44, -110], [-32, -120], [-28, -104], [-40, -98]]) p.dot(x, y, 2.4, 'yellow'); } },
    { z: 4, draw: (p) => {
      p.line([22, -122, 22, -186, 2, -186], { width: 5, ink: 'gray' }).line([2, -186, 2, -178], { width: 3 }).circle(2, -158, 20, { fill: 'faint', width: 3 });
      p.arc(2, -158, 20, 0, 360, { width: 1.8 }, 8).line([2, -178, 2, -138], { width: 1.8 }).curve([-9, -174, -13, -158, -9, -142], { width: 1.8 }).curve([13, -174, 17, -158, 13, -142], { width: 1.8 });
      p.line([-30, -172, -24, -169], { ink: 'yellow', width: 3 }).line([-28, -150, -34, -147], { ink: 'yellow', width: 3 });
    } },
  ],
  universe: [
    { z: 2, draw: (p) => { p.shape([-24, 0, -34, -6, -22, -104, -2, -112, 4, -100, -10, -4], { fill: 'red', width: 3.4 }); bolt(p, -14, -92, -20, -20); } },
    { z: 1, draw: (p) => { p.shape([24, 0, 34, -6, 22, -104, 2, -112, -4, -100, 10, -4], { fill: 'red', width: 3.4 }); bolt(p, 14, -92, 20, -20); } },
    { z: 4, draw: (p) => {
      for (let i = 0; i < 10; i++) p.at(4, -122, () => p.rect(-6, -36, 12, 14, { fill: 'faint', width: 2.4 }), i * 36);
      p.circle(4, -122, 27, { fill: 'faint', width: 3.4 }).circle(4, -122, 9, { fill: 'yellow' });
    } },
    { z: 3, draw: (p) => { p.shape([20, -140, 74, -158, 92, -132, 84, -104, 66, -118, 24, -112], { fill: 'main', width: 3.4 }).line([70, -148, 80, -122], { width: 2.4, ink: 'paper' }); } },
    { z: 5, draw: (p) => {
      p.line([-8, -126, -56, -140], { width: 9, ink: 'gray' }).circle(-66, -156, 14, { fill: 'yellow', width: 4 }).circle(-72, -128, 14, { fill: 'yellow', width: 4 }).circle(-66, -156, 5, { fill: 'paper' }).circle(-72, -128, 5, { fill: 'paper' });
    } },
  ],
  multiverse: [
    { z: 2, draw: (p) => { p.rect(-66, -88, 132, 80, { fill: 'faint', width: 3.6 }).line([-66, -34, 66, -34], { width: 3 }).rect(-58, -8, 20, 8, { fill: 'main' }).rect(38, -8, 20, 8, { fill: 'main' }).rect(-54, -28, 108, 14, { fill: 'paper', width: 2.6 }).line([-10, -21, 10, -21], { width: 4 }); } },
    { z: 1, draw: (p) => { p.shape([62, -70, 112, -84, 116, -76, 66, -56], { fill: 'main', width: 3 }).shape([68, -72, 106, -96, 112, -84, 74, -66], { fill: 'paper', width: 2.4 }); } },
    { z: 3, draw: (p) => { p.shape([-66, -88, -52, -102, 56, -102, 66, -88], { fill: 'green', width: 3 }).line([-34, -92, -24, -99], { width: 2, ink: 'paper' }).line([-20, -92, -10, -99], { width: 2, ink: 'paper' }); } },
    { z: 1.5, draw: (p) => { p.rect(-108, -74, 38, 74, { fill: 'pink', width: 3.4 }).oval(-89, -74, 19, 7, { fill: 'main', width: 3 }).curve([-90, -80, -92, -108, -62, -112, -56, -92], { width: 6, ink: 'gray' }); p.blob([-98, -80, -96, -87, -82, -86, -78, -80, -88, -76], { fill: 'main', width: 2 }).circle(-97, -91, 5, { fill: 'main', width: 2 }); } },
    { z: 4, draw: (p) => {
      p.shape([-52, -102, 56, -102, 44, -160, -40, -160], { fill: 'faint', width: 3.4 }).rect(-30, -150, 62, 34, { fill: 'paper', width: 2.6 });
      p.circle(48, -62, 13, { fill: 'green', width: 3.4 }).rect(-54, -78, 60, 32, { fill: 'main', width: 2.6 }).line([-46, -66, -20, -66], { width: 3, ink: 'green' }).line([-46, -58, -32, -58], { width: 3, ink: 'green' });
      p.shape([-9, -124, -12, -134, -2, -142, 10, -138, 12, -126, 2, -121], { fill: 'faint', width: 2.4 });
    } },
  ],
};

const SHOTS: Record<string, Draw> = {
  solar: (p) => { p.circle(0, 0, 25, { fill: 'faint', width: 3.4 }).circle(-9, -8, 6, { width: 2 }).circle(9, 4, 4, { width: 2 }).circle(6, -14, 3, { width: 2 }); },
  galaxy: (p) => { p.circle(0, 0, 22, { fill: 'pink', width: 3 }).arc(0, 0, 22, 0, 360, { width: 1.8 }, 8).line([0, -22, 0, 22], { width: 1.8 }).curve([-11, -18, -15, 0, -11, 18], { width: 1.8 }).curve([11, -18, 15, 0, 11, 18], { width: 1.8 }); },
  universe: (p) => { for (let i = 0; i < 10; i++) p.at(0, 0, () => p.rect(-5, -30, 10, 12, { fill: 'faint', width: 2.2 }), i * 36); p.circle(0, 0, 22, { fill: 'faint', width: 3.2 }).circle(0, 0, 8, { fill: 'yellow' }); },
  multiverse: (p) => { p.shape([-17, 8, -20, -6, -8, -18, 10, -16, 18, -2, 10, 14, -6, 16], { fill: 'faint', width: 3 }).line([-8, -18, -2, -2, 18, -2], { width: 2 }).line([-2, -2, -6, 16], { width: 2 }); },
};

const made = new Map<string, Doodle>();
const once = (key: string, draw: Draw): Doodle => {
  const known = made.get(key) ?? doodle(draw);
  made.set(key, known);
  return known;
};

/** The machine with this many pieces. */
export const buildArt = (level: string, pieces: number): Doodle => once(`${level}/${pieces}`, (p) => {
  for (const { draw } of PIECES[level].slice(0, pieces).sort((a, b) => a.z - b.z)) draw(p);
});
export const buildShot = (level: string): Doodle => once(`${level} shot`, SHOTS[level]);
