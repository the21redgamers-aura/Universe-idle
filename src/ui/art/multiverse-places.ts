/** Twelve pages, a Guy on each of them, three walls, and a desk full of paper as the map. */
import { face, HEAD, stickman, type Pose } from './figures.ts';
import { star } from './galaxy.ts';
import { crumple, pencil, plane } from './multiverse.ts';
import type { Pen } from './pen.ts';
import { theRock } from './scene.ts';

type Draw = (p: Pen) => void;
/** Hair and hat of the Guy who guards it. */
type OnHead = () => void;
const W = 2.4;

const guy = (p: Pen, pose: Pose, onHead: OnHead): void => stickman(p, pose, { hat: () => { p.at(HEAD.x + (pose.lean ?? 3), HEAD.y, onHead); } });
const rock = (p: Pen, x: number, y: number, s = 0.9): void => { p.at(x, y, () => theRock(p), 0, s); };

/** Every old Guy looks like himself, and a bit like the page he lives on. */
export const GUARDS: Record<string, (p: Pen, onHead: OnHead) => void> = {
  // Not quite finished: the helper lines are still there.
  blankPage: (p, onHead) => {
    p.circle(3, -87, 22, { ink: 'faint', width: 2 }).line([3, -116, 3, 4], { ink: 'faint', width: 2 }).line([-24, -87, 30, -87], { ink: 'faint', width: 2 }).line([-26, -36, 30, -36], { ink: 'faint', width: 2 }).oval(1, -50, 13, 20, { ink: 'faint', width: 2 });
    guy(p, { front: [22, -56] }, onHead); rock(p, 25, -63);
  },
  backwardsPage: (p, onHead) => { p.at(0, 0, () => { guy(p, { front: [22, -56], face: 'none' }, onHead); rock(p, 25, -63); }, 0, -1, 1); p.line([-40, -118, -16, -118], { ink: 'gray', width: 3 }).line([-30, -125, -40, -118, -30, -111], { ink: 'gray', width: 3 }); },
  coffeeStain: (p, onHead) => {
    p.oval(0, 0, 44, 11, { fill: 'yellow' }).oval(6, -1, 30, 6, { fill: null, width: 2 }).oval(-40, 4, 7, 3, { fill: 'yellow', width: 2 });
    guy(p, { front: [24, -60], face: 'happy' }, onHead); p.at(32, -66, () => p.shape([-9, -10, 9, -10, 7, 10, -7, 10], { fill: 'pink' }).arc(9, 0, 6, -80, 80, { width: 3 }).curve([-3, -15, 1, -20, -2, -26], { ink: 'gray', width: 2 }));
  },
  homework: (p, onHead) => {
    guy(p, { front: [34, -66], back: [-24, -50], face: 'worried' }, onHead); p.circle(4, -88, 5.5, { fill: null, width: 2 }).circle(13, -88, 5.5, { fill: null, width: 2 });
    p.at(38, -78, () => p.rect(-6, -34, 12, 60, { fill: 'yellow' }), 14); for (let i = 0; i < 6; i++) p.line([38 - i * 2 - 1, -104 + i * 9, 44 - i * 2, -102 + i * 9], { width: 1.8 });
    p.at(-30, -48, () => { p.rect(-14, -18, 28, 36); for (const y of [-9, -2, 5]) p.line([-8, y, 8, y], { width: 1.8 }); p.line([-6, 12, -1, 15, 7, 9], { ink: 'green', width: 3 }); }, -8);
  },
  bigHead: (p, onHead) => {
    stickman(p, { front: [22, -34], back: [-20, -30], feet: [-12, 14], lean: 0, face: 'none' });
    p.at(0, -92, () => { p.circle(0, 0, 14); face(p, 'happy', 0, 1); onHead(); }, 0, 2.7);
  },
  crossedOut: (p, onHead) => { guy(p, { front: [22, -56], face: 'worried' }, onHead); rock(p, 25, -63); p.line([-34, -112, 36, -92, -36, -72, 38, -52, -34, -32, 36, -14], { ink: 'gray', width: 3.6 }); },
  paperPlane: (p, onHead) => { p.at(-2, -26, () => plane(p), 0, 1.35); p.at(-4, -24, () => guy(p, { front: [28, -72], back: [-20, -78], feet: [6, 18], face: 'happy' }, onHead), 0, 0.82); p.line([-64, -34, -82, -36], { ink: 'gray', width: W }).line([-62, -18, -78, -16], { ink: 'gray', width: W }).line([-12, -8, -14, 0], { width: W }).line([10, -10, 12, 0], { width: W }); },
  comicPage: (p, onHead) => {
    p.blob([-2, -72, -20, -64, -52, -32, -44, -14, -28, -22, -6, -40], { fill: 'yellow' });
    guy(p, { front: [36, -76], back: [-14, -44], feet: [-16, 16], lean: 5, face: 'angry' }, onHead); p.blob([-6, -92, 6, -95, 20, -92, 19, -83, 6, -86, -6, -83], { fill: 'gray', width: 2 }).circle(5, -88, 2.6, { fill: 'paper', ink: null }).circle(13, -88, 2.6, { fill: 'paper', ink: null });
    p.at(52, -80, () => { const points: number[] = []; for (let i = 0; i < 16; i++) { const a = (i / 16) * Math.PI * 2; points.push(Math.cos(a) * (i % 2 ? 11 : 20), Math.sin(a) * (i % 2 ? 11 : 20)); } p.shape(points, { fill: 'yellow' }); });
  },
  groceryList: (p, onHead) => {
    guy(p, { front: [30, -72], back: [-22, -36], face: 'happy' }, onHead);
    p.at(38, -78, () => p.shape([-20, 10, 16, -7, 20, 0], { fill: 'pink' }).curve([17, -4, 28, -14, 32, -8], { ink: 'green', width: 4 }).curve([18, -4, 32, -2, 34, 4], { ink: 'green', width: 4 }), -28);
    p.at(-28, -18, () => p.shape([-16, -18, 16, -18, 14, 18, -14, 18], { fill: 'yellow' }).curve([-7, -18, 0, -30, 7, -18], { width: W }).at(-6, -24, () => p.line([0, 8, -5, -8], { ink: 'green', width: 5 })).circle(8, -22, 6, { fill: 'pink', width: 2 }));
  },
  // He was on the fold.
  tornPage: (p, onHead) => {
    p.line([-10, -34, -20, 0, -13, 0]).line([-10, -34, 4, 0, 11, 0]).shape([-24, -34, -17, -41, -10, -35, -3, -42, 5, -35, 5, -29, -24, -28], { width: W });
    p.at(12, -4, () => { p.curve([1, -46, 0, -58, 3, -74]).curve([3, -64, -10, -58, -16, -48]).curve([3, -64, 14, -60, 22, -70]).circle(3, -87, 14).at(4, -86, () => face(p, 'worried', 0, 0)).at(3, -87, onHead).shape([-14, -52, 16, -53, 14, -44, 7, -49, 1, -42, -6, -48, -12, -42], { width: W }); rock(p, 26, -78, 0.8); });
  },
  // Very small, but there are three of him.
  margin: (p, onHead) => { p.line([-46, 4, -46, -112], { ink: 'pink', width: 4 }); for (const [x, y, s] of [[-24, 0, 0.5], [6, -4, 0.56], [34, 0, 0.5]]) p.at(x, y, () => { guy(p, { front: [16, -98], back: [-18, -96], face: 'angry' }, onHead); }, 0, s); p.at(4, -72, () => pencil(p, 0.42), 45); },
  // The first one. He never needed a hat.
  pageOne: (p) => { stickman(p, { front: [24, -58], back: [-15, -42], face: 'calm' }); rock(p, 29, -66, 1.25); for (const a of [-150, -120, -90, -60, -30]) p.at(29, -66, () => p.line([25, 0, 32, 0], { ink: 'yellow', width: 4 }), a); p.line([-4, -97, 1, -98], { ink: 'gray', width: 2 }).line([8, -98, 13, -97], { ink: 'gray', width: 2 }); },
};
export const MULTIVERSE_DEFENDERS: Record<string, Draw> = Object.fromEntries(Object.entries(GUARDS).map(([id, draw]) => [id, (p: Pen) => draw(p, () => {})]));

export const MULTIVERSE_WALLS: Record<string, Draw> = {
  // 5,417 divided by 3. He still has to carry the one.
  homework: (p) => {
    p.shape([-52, 0, -56, -84, -50, -166, 52, -168, 56, -80, 52, 0]); for (let y = -148; y < -6; y += 14) p.line([-50, y, 51, y], { ink: 'faint', width: 1.6 });
    p.line([-38, -150, -38, -132], { width: 4 }).curve([-26, -128, -20, -142, -26, -156], { width: 3 }).line([-26, -156, 42, -156], { width: 3 });
    const digit = (x: number, y: number, n: number): void => { p.at(x, y, () => { if (n === 1) p.line([0, -7, 0, 7], { width: 3 }); else if (n === 4) p.line([3, 7, 3, -7, -5, 3, 6, 3], { width: 3 }); else if (n === 7) p.line([-5, -7, 5, -7, -1, 7], { width: 3 }); else if (n === 5) p.curve([5, -7, -4, -7, -4, -1, 4, 0, 3, 7, -5, 6], { width: 3 }); else p.curve([-4, -5, 4, -7, 3, 0, -2, 0, 5, 2, 2, 8, -5, 6], { width: 3 }); }); };
    [[-10, 5], [4, 4], [18, 1], [32, 7]].forEach(([x, n]) => digit(x, -141, n));
    let y = -118; for (const row of [[-10, 3], [4, 4], [18, 1], [32, 1], [18, 7], [32, 5]]) { digit(row[0], y, row[1]); y += 15; if (row[0] !== 4) p.line([-22, y - 5, 42, y - 5], { width: 2 }); }
    p.circle(32, -27, 17, { fill: null, ink: 'green', width: 3 }).line([-40, -30, -26, -16], { ink: 'pink', width: 5 }).line([-26, -30, -40, -16], { ink: 'pink', width: 5 });
  },
  comicPage: (p) => {
    p.rect(-56, -168, 112, 168); p.rect(-48, -160, 44, 68, { fill: 'yellow' }).rect(4, -160, 44, 68, { fill: 'pink' }).rect(-48, -84, 96, 76, { fill: 'faint' });
    p.at(-28, -94, () => stickman(p, { front: [22, -56], face: 'angry' }), 0, 0.5).at(26, -94, () => stickman(p, { front: [-16, -100], back: [18, -96], face: 'worried' }), 0, 0.5);
    p.at(0, -45, () => { const points: number[] = []; for (let i = 0; i < 22; i++) { const a = (i / 22) * Math.PI * 2; points.push(Math.cos(a) * (i % 2 ? 26 : 43), Math.sin(a) * (i % 2 ? 19 : 33)); } p.shape(points, { fill: 'yellow' }).line([-20, 8, -20, -9], { width: 5 }).line([-20, 0, -9, 0], { width: 5 }).line([-9, 8, -9, -9], { width: 5 }).line([-1, 8, -1, -9], { width: 5 }).line([9, -9, 9, 8], { width: 5 }).line([4, -9, 15, -9], { width: 5 }).line([22, -9, 22, 1], { width: 5 }).dot(22, 8, 3); });
  },
  // Property of Guy.
  pageOne: (p) => {
    p.blob([-56, 0, -57, -166, -48, -170, 54, -170, 58, -162, 57, 0], { fill: 'green' }).line([-40, 0, -40, -169], { width: 3 }); for (let y = -154; y < 0; y += 24) p.circle(-49, y, 4, { width: W }).arc(-56, y, 8, 100, 280, { width: 3 });
    p.rect(-24, -138, 66, 46).line([-14, -124, 34, -124], { width: 3 }).line([-14, -112, 24, -112], { ink: 'gray', width: 2 }).line([-14, -102, 30, -102], { ink: 'gray', width: 2 });
    rock(p, 10, -52, 2); p.at(36, -22, () => star(p, 11)); p.line([57, -40, 40, 0], { width: W });
  },
};
export const MULTIVERSE_GAGS: Record<string, Draw> = {
  homework: (p) => { p.shape([-20, 14, -16, -14, -4, -8, 6, -16, 18, -12, 20, 12, 8, 8, -6, 16]).line([-10, 0, 10, -2], { width: 2 }).line([-10, 7, 6, 5], { width: 2 }).arc(16, 14, 9, 190, 330, { width: W }); },
  comicPage: (p) => { p.blob([-24, 8, -26, -10, 0, -18, 26, -10, 24, 8, 0, 13, -10, 22, -9, 12]).line([-15, -3, -5, -3], { width: 4 }).line([1, -3, 6, -3], { width: 4 }).dot(14, -3, 2.6); },
  pageOne: (p) => { p.at(0, 0, () => star(p, 17)); },
};

// ---------------------------------------------------------------- map: a desk full of loose pages, 1000 x 620

/** Middle, size and turn of every page. */
const PAGES: Record<string, [number, number, number, number, number]> = {
  blankPage: [150, 500, 160, 176, -7], backwardsPage: [350, 498, 158, 178, 4], coffeeStain: [548, 506, 160, 172, -4], homework: [742, 500, 166, 180, 5], bigHead: [905, 408, 146, 170, -6],
  crossedOut: [722, 306, 154, 164, -5], paperPlane: [530, 306, 190, 130, 0], comicPage: [334, 298, 164, 172, 5], groceryList: [150, 292, 108, 182, -5],
  tornPage: [216, 108, 190, 146, 4], margin: [416, 104, 84, 176, -3], pageOne: [622, 106, 176, 178, 4],
};
export const MULTIVERSE_HOME: [number, number, number] = [36, 588, 12];
const on = (id: string, draw: Draw): Draw => (p) => { const [x, y, , , turn] = PAGES[id]; p.at(x, y, () => draw(p), turn); };
const sheet = (id: string): Draw => {
  const [, , w, h] = PAGES[id]; const x = w / 2; const y = h / 2;
  if (id === 'paperPlane') return on(id, (p) => p.shape([100, 4, -96, -62, -58, 8, -66, 52, -26, 26, 100, 4]));
  if (id === 'tornPage') return on(id, (p) => p.shape([-x, -y, -8, -y, -20, -40, -4, -18, -18, 6, -2, 30, -14, y, 8, y, 20, 32, 6, 8, 20, -16, 6, -40, 16, -y, x, -y, x, y, -x, y]));
  return on(id, (p) => p.shape([-x, -y, x, -y, x, y - 22, x - 22, y, -x, y]));
};
const small = (p: Pen, x: number, y: number, s: number, onIt: OnHead = () => {}): void => { p.at(x, y, () => stickman(p, { front: [20, -52], face: 'none' }, { hat: () => { p.at(HEAD.x + 3, HEAD.y, onIt); } }), 0, s); };
export const MULTIVERSE_FLAGS: Record<string, [number, number]> = Object.fromEntries(Object.entries(PAGES).map(([id, [x, y, w, h]]) => [id, id === 'paperPlane' ? [x + 4, y + 2] : [x + w / 2 - 34, y + h / 2 - 34]]));
export const MULTIVERSE_LANDS: Record<string, Draw> = Object.fromEntries(Object.keys(PAGES).map((id) => [id, sheet(id)]));
export const MULTIVERSE_DETAILS: Record<string, Draw> = {
  blankPage: on('blankPage', (p) => { p.line([-60, -88, -60, 88]).circle(-70, -58, 4).circle(-70, 0, 4).circle(-70, 58, 4); }),
  backwardsPage: on('backwardsPage', (p) => { for (let i = 0; i < 5; i++) p.line([62, -62 + i * 24, -40 + (i % 3) * 22, -62 + i * 24]); p.line([-58, 60, -34, 60]).line([-48, 52, -58, 60, -48, 68]); }),
  coffeeStain: on('coffeeStain', (p) => { p.oval(-6, -6, 46, 42).oval(-4, -5, 37, 33).circle(46, 44, 8).circle(58, 26, 4).curve([-40, 28, -50, 50, -44, 66]); }),
  homework: on('homework', (p) => { p.curve([-46, -30, -40, -48, -46, -66]).line([-46, -66, 36, -66]); for (const [x, y] of [[-28, -48], [-8, -48], [12, -48], [-8, -16], [12, -16], [12, 18]]) p.curve([x - 5, y - 9, x + 6, y - 8, x, y, x + 6, y + 8, x - 6, y + 9]); p.line([-20, -32, 28, -32]).line([-4, 2, 30, 2]); }),
  bigHead: on('bigHead', (p) => { p.circle(-6, -28, 40).dot(4, -34, 4).dot(22, -34, 4).curve([0, -14, 12, -6, 24, -16]).line([-6, 12, -6, 42]).line([-6, 22, -24, 34]).line([-6, 22, 12, 34]).line([-6, 42, -18, 64]).line([-6, 42, 6, 64]); }),
  crossedOut: on('crossedOut', (p) => { small(p, -8, 52, 1); p.line([-60, -60, 56, -40, -58, -14, 58, 6, -56, 30, 40, 48]); }),
  paperPlane: on('paperPlane', (p) => p.line([100, 4, -58, 8]).line([100, 4, -26, 26]).line([-110, -20, -140, -24]).line([-104, 30, -136, 36])),
  comicPage: on('comicPage', (p) => { p.rect(-70, -74, 64, 66).rect(6, -74, 62, 66).rect(-70, 4, 116, 68); small(p, -40, -16, 0.5); small(p, 34, -16, 0.5); p.shape([-50, 38, -34, 28, -36, 12, -16, 22, 0, 10, 4, 26, 24, 26, 12, 40, 22, 56, 0, 52, -12, 66, -20, 52, -42, 58, -36, 46]); }),
  groceryList: on('groceryList', (p) => { for (let i = 0; i < 6; i++) p.rect(-40, -72 + i * 23, 11, 11).line([-20, -66 + i * 23, 10 + ((i * 17) % 28), -66 + i * 23]); p.line([-40, -68, -35, -61, -26, -76]).line([-40, -45, -35, -38, -26, -53]); }),
  tornPage: on('tornPage', (p) => { for (const y of [-44, -22, 0, 22, 44]) p.line([-80, y, -34, y]).line([36, y, 80, y]); }),
  margin: on('margin', (p) => { p.line([22, -88, 22, 88]); small(p, -12, -40, 0.3); small(p, -4, 8, 0.3); small(p, -18, 52, 0.3); p.at(4, -64, () => star(p, 8, 'paper')).curve([-26, 70, -12, 62, 2, 72, 14, 64]); }),
  pageOne: on('pageOne', (p) => { p.line([-66, -89, -66, 89]); for (const y of [-66, -33, 0, 33, 66]) p.circle(-76, y, 4); small(p, -2, 62, 1.05); p.at(23, -4, () => theRock(p), 0, 0.95); p.line([-44, -68, -30, -72, -30, -50]).line([-40, -50, -20, -50]); }),
};
export const MULTIVERSE_BACKDROP: { draw: Draw; look: string }[] = [
  // Somebody left their things here.
  { look: 'marks', draw: (p) => { p.at(866, 176, () => pencil(p, 2.1), 12); p.oval(912, 560, 42, 38).oval(912, 560, 34, 30); p.line([4, 22, 60, 22]).line([4, 602, 14, 602]).line([984, 600, 996, 600]); p.at(56, 176, () => crumple(p, 28)); } },
  { look: 'home', draw: (p) => p.circle(...MULTIVERSE_HOME) },
];
export const MULTIVERSE_LINES: Draw = (p) => {
  // The way through the stack.
  const way = Object.values(PAGES).flatMap(([x, y]) => [x, y]);
  for (let i = 0; i + 3 < way.length; i += 2) p.line(way.slice(i, i + 4));
};
