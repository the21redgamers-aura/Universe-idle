/** The 20 weapons. `item` is the thing by itself, held at 0,0. `troop` is a soldier (or vehicle) that uses it. */
import { hats, HEAD, stickman, face } from './figures.ts';
import { doodle, type Doodle, type Pen } from './pen.ts';

interface WeaponArt {
  item: (pen: Pen) => void;
  troop: (pen: Pen) => void;
  /** Flies above the ground army. */
  flies?: boolean;
  /** Size on the battlefield, so ships do not bury the people. */
  size?: number;
}

const onHead = (pen: Pen, draw: () => void, lean = 3): (() => void) => () => { pen.at(HEAD.x + lean, HEAD.y, draw); };
const wheel = (pen: Pen, x: number, y: number, r: number): void => {
  pen.circle(x, y, r).circle(x, y, r * 0.3, { fill: 'main' });
  for (const turn of [20, 80, 140]) pen.at(x, y, () => pen.line([-r * 0.9, 0, r * 0.9, 0], { width: 1.8 }), turn);
};

function rock(pen: Pen, size = 1): void {
  pen.at(0, 0, () => {
    pen.shape([-14, 4, -11, -9, -1, -14, 10, -10, 15, 1, 8, 11, -7, 12]);
    pen.line([-1, -14, 1, -5, 15, 1], { width: 2 }).line([1, -5, -6, 5, -7, 12], { width: 2 }).line([4, 5, 8, 2], { width: 1.8 });
  }, 0, size);
}
function stick(pen: Pen): void {
  pen.line([-2, 14, 1, -8, -1, -28, 3, -50], { width: 6 }).line([0, -26, 11, -38], { width: 4 }).line([0, -12, -9, -20], { width: 3.4 });
  pen.blob([11, -38, 14, -48, 21, -48, 18, -39], { fill: 'green', width: 2 });
}
function knuckles(pen: Pen): void {
  for (const x of [-15, -5, 5, 15]) pen.circle(x, -7, 6.5, { width: 4, fill: null });
  pen.blob([-19, 3, 0, 0, 19, 3, 16, 12, 0, 14, -16, 12], { fill: 'yellow', width: 3.4 });
}
function knife(pen: Pen): void {
  pen.blob([-4, 12, -5, -2, 5, -2, 4, 12], { fill: 'main' }).line([-8, -3, 8, -3], { width: 4 });
  pen.shape([-5, -5, -5, -36, 1, -46, 6, -32, 5, -5]).line([0, -10, 0, -34], { width: 1.6 });
}
function spear(pen: Pen): void {
  pen.line([0, 34, 1, -10, 0, -54], { width: 4.5 }).shape([-7, -54, 0, -80, 7, -54, 0, -49]).line([0, -58, 0, -72], { width: 1.6 });
  pen.line([-4, -46, 4, -44], { width: 2 }).line([-4, -41, 4, -39], { width: 2 }).curve([3, -43, 12, -36, 9, -27], { ink: 'red', width: 2.4 });
}
function axe(pen: Pen): void {
  pen.line([-1, 16, 1, -20, 0, -46], { width: 5.5 });
  pen.blob([1, -45, 13, -52, 27, -53, 30, -36, 26, -20, 12, -25, 1, -29]).curve([22, -49, 25, -36, 21, -24], { width: 1.8 });
}
function bow(pen: Pen): void {
  pen.line([-3, -34, -10, 0, -3, 34], { width: 1.6 }).curve([-3, -34, 9, -24, 13, 0, 9, 24, -3, 34], { width: 4.5 });
  pen.line([-10, 0, 32, 0], { width: 3 }).shape([30, -5, 41, 0, 30, 5], { fill: 'main', width: 2 }).line([-10, 0, -16, -5], { width: 2 }).line([-10, 0, -16, 5], { width: 2 });
}
function sword(pen: Pen): void {
  pen.shape([-5, -7, -5, -52, 0, -63, 5, -52, 5, -7]).line([0, -11, 0, -50], { width: 1.8 });
  pen.line([-14, -5, 14, -5], { width: 5.5 }).line([0, -4, 0, 8], { width: 6 }).circle(0, 12, 4.5, { fill: 'yellow' });
}
export function elephant(pen: Pen): void {
  pen.curve([-46, -58, -56, -50, -54, -34]);
  for (const x of [-32, -14, 10, 28]) pen.shape([x - 8, -30, x - 7, 0, x + 8, 0, x + 8, -30]).line([x - 3, -2, x - 3, -6], { width: 1.6 }).line([x + 3, -2, x + 3, -6], { width: 1.6 });
  pen.blob([-48, -52, -40, -78, -8, -86, 24, -80, 40, -56, 32, -26, -8, -20, -40, -26]);
  pen.blob([24, -94, 48, -102, 66, -88, 66, -66, 48, -54, 28, -62]);
  // Trunk up, ready to toot.
  pen.blob([56, -78, 70, -70, 82, -78, 82, -96, 90, -98, 94, -76, 80, -56, 60, -56]).curve([64, -56, 74, -50, 80, -44], { width: 4 });
  pen.blob([18, -96, 36, -92, 40, -70, 30, -54, 14, -62, 10, -82]).curve([20, -86, 30, -80, 28, -66], { width: 1.8 });
  pen.dot(52, -82, 2.6).curve([48, -90, 53, -92, 58, -89], { width: 2 });
}
function catapult(pen: Pen): void {
  pen.shape([-42, -14, 40, -14, 40, -21, -42, -21]).line([-16, -20, 6, -54, 20, -20], { width: 4.5 });
  pen.line([34, -24, 6, -46, -40, -70], { width: 5.5 }).blob([-56, -78, -36, -78, -34, -66, -46, -61, -57, -67]);
  pen.at(-46, -84, () => rock(pen, 0.75)).line([-6, -34, 12, -34], { width: 2 });
  wheel(pen, -28, -9, 10);
  wheel(pen, 26, -9, 10);
}
function cannon(pen: Pen): void {
  pen.at(-4, -36, () => {
    pen.shape([-26, -15, 44, -11, 44, 11, -26, 15], { fill: 'main' }).blob([-26, -15, -38, -8, -38, 8, -26, 15], { fill: 'main' });
    pen.rect(41, -14, 8, 28).line([-8, -14, -8, 14], { ink: 'paper', width: 2 }).line([16, -12, 16, 12], { ink: 'paper', width: 2 }).circle(-42, 0, 4.5);
  }, -16);
  pen.line([-10, -26, -46, -3], { width: 5.5 });
  wheel(pen, -6, -18, 18);
}
function musket(pen: Pen): void {
  pen.shape([-34, 10, -38, -2, -10, -5, 14, -4, 14, 2, -8, 4, -20, 6]).line([8, -3, 56, -4], { width: 4.5 });
  pen.line([56, -5, 72, -7], { width: 2.4 }).line([-6, 4, -2, 10, 4, 5], { width: 2 }).line([-6, -5, -2, -11, 3, -8], { width: 2.4 });
}
function machineGun(pen: Pen): void {
  pen.line([4, 4, -12, 30], { width: 3.4 }).line([8, 4, 26, 30], { width: 3.4 }).line([6, 4, 8, 28], { width: 3.4 });
  pen.rect(-22, -12, 40, 17, { fill: 'main' }).line([-22, -4, -34, -8], { width: 4.5 }).line([-34, -14, -34, 0], { width: 4.5 });
  pen.rect(18, -9, 30, 10).line([48, -4, 58, -4], { width: 6 });
  for (const x of [24, 31, 38]) pen.line([x, -8, x, 0], { width: 1.8 });
  pen.curve([-6, 5, -12, 14, -4, 20, 2, 27], { width: 3 });
  for (let i = 0; i < 4; i++) pen.line([-12 + i * 3.4, 8 + i * 5.4, -4 + i * 3.4, 6 + i * 5.4], { ink: 'main', width: 2.4 });
}
function tank(pen: Pen): void {
  pen.blob([-54, -16, -46, -30, 44, -30, 54, -16, 44, -1, -46, -1]).curve([-44, -25, 0, -27, 42, -25], { width: 1.6 });
  for (const x of [-36, -18, 0, 18, 36]) pen.circle(x, -13, 7.5).dot(x, -13, 2);
  pen.shape([-48, -31, -40, -46, 36, -46, 50, -31]).blob([-24, -46, -20, -64, 2, -68, 20, -62, 24, -46]);
  pen.line([22, -56, 74, -62], { width: 7 }).line([22, -56, 72, -62], { ink: 'paper', width: 2 }).rect(70, -68, 9, 12);
  pen.oval(-2, -68, 11, 3.6, { fill: 'main' }).line([-18, -64, -26, -92], { width: 1.8 }).shape([-26, -92, -10, -88, -25, -82], { fill: 'yellow', width: 2 });
}
function battleship(pen: Pen): void {
  pen.shape([-72, -44, 78, -48, 58, -16, -58, -16]).line([-68, -36, 72, -40], { width: 2 });
  for (const x of [-40, -18, 4, 26, 46]) pen.circle(x, -28, 3.8, { width: 2 });
  pen.rect(-34, -62, 60, 17).rect(-20, -78, 32, 16).rect(-12, -100, 11, 22, { fill: 'main' }).rect(3, -94, 10, 16, { fill: 'main' });
  pen.curve([-8, -104, -14, -112, -4, -116, -10, -124], { ink: 'gray', width: 2.4 });
  pen.at(40, -54, () => pen.blob([-11, 6, -8, -8, 8, -8, 11, 6], { fill: 'main' }).line([7, -4, 32, -10], { width: 5 }));
  pen.at(-50, -50, () => pen.blob([-9, 6, -7, -7, 7, -7, 9, 6], { fill: 'main' }).line([-6, -4, -28, -9], { width: 5 }));
  wheel(pen, -36, -9, 9);
  wheel(pen, 34, -9, 9);
}
function jet(pen: Pen): void {
  pen.line([-62, 2, -96, 0], { ink: 'faint', width: 3 }).line([-60, 8, -82, 9], { ink: 'faint', width: 3 });
  pen.shape([-50, -4, -62, -30, -48, -30, -28, -8], { fill: 'main' });
  pen.blob([-56, 0, -30, -10, 24, -11, 64, 2, 24, 11, -44, 9]).blob([14, -9, 24, -20, 38, -14, 44, -5], { fill: 'yellow' });
  pen.shape([-14, 2, 18, 3, -26, 32, -38, 32]).line([-52, -1, -52, 8], { width: 4 }).dot(58, 1, 2.6);
}
function missile(pen: Pen): void {
  pen.shape([-34, -8, -48, -22, -40, -22, -20, -8], { fill: 'red' }).shape([-34, 8, -48, 22, -40, 22, -20, 8], { fill: 'red' });
  pen.blob([-36, 0, -48, -8, -66, -3, -58, 1, -68, 6, -48, 8], { fill: 'yellow', ink: 'red' });
  pen.blob([-38, -10, 20, -11, 40, -8, 52, 0, 40, 8, 20, 11, -38, 10]).line([20, -11, 20, 11], { width: 2 }).line([-24, -10, -24, 10], { width: 2 });
  face(pen, 'worried', 29, 0, 0.8);
}
function drone(pen: Pen): void {
  pen.line([-20, -8, 20, -8], { width: 3 }).blob([-9, -8, -7, 4, 7, 4, 9, -8, 0, -11], { fill: 'main' });
  for (const x of [-20, 20]) pen.line([x, -8, x, -14], { width: 3 }).oval(x, -15, 13, 2.4, { width: 2 });
  pen.circle(0, -2, 3.6, { ink: null, fill: 'yellow' }).line([-6, 4, -9, 10], { width: 2 }).line([6, 4, 9, 10], { width: 2 });
}
function swarm(pen: Pen): void {
  pen.at(0, -26, () => drone(pen), -6).at(-30, 6, () => drone(pen), 8, 0.85).at(30, 10, () => drone(pen), -4, 0.9);
}
function nuke(pen: Pen): void {
  pen.shape([-14, -66, -26, -88, 26, -88, 14, -66], { fill: 'main' }).line([0, -68, 0, -88], { ink: 'paper', width: 2 });
  pen.blob([-14, -68, -26, -50, -25, -28, -12, -10, 0, -5, 12, -10, 25, -28, 26, -50, 14, -68]);
  pen.circle(0, -42, 12, { fill: 'yellow' });
  for (const turn of [30, 150, 270]) pen.at(0, -42, () => pen.shape([3, -3.4, 10, -5, 10, 5, 3, 3.4], { ink: null, fill: 'gray' }), turn);
}
export function robot(pen: Pen): void {
  pen.rect(-26, -14, 22, 14, { fill: 'main' }).rect(6, -14, 22, 14, { fill: 'main' }).rect(-20, -50, 12, 36).rect(10, -50, 12, 36);
  pen.shape([-30, -112, 32, -112, 26, -50, -24, -50]).circle(1, -84, 11, { fill: 'yellow' }).line([-16, -60, 18, -60], { width: 2 });
  pen.line([-30, -104, -46, -88, -44, -66], { width: 8 }).line([32, -104, 50, -90, 58, -108], { width: 8 });
  pen.arc(-43, -58, 8, -60, 240, { width: 4.5 }).arc(61, -118, 9, 130, 420, { width: 4.5 });
  pen.rect(-18, -146, 38, 30).rect(-11, -138, 24, 9, { fill: 'main' }).dot(-4, -133.5, 2.6, 'yellow').dot(7, -133.5, 2.6, 'yellow');
  pen.line([-8, -123, 12, -123], { width: 2 }).line([1, -146, 1, -158]).circle(1, -161, 4, { fill: 'red' });
}

export const WEAPON_ART: WeaponArt[] = [
  { item: rock, troop: (p) => stickman(p, { front: [22, -58] }, { hat: () => p.at(26, -64, () => rock(p, 0.85)) }) },
  { item: stick, troop: (p) => { p.at(20, -48, () => stick(p), 14); stickman(p, { front: [20, -48] }); } },
  {
    item: knuckles,
    troop: (p) => {
      stickman(p, { front: [26, -62], back: [12, -54], feet: [-15, 14], lean: 5, face: 'angry' });
      p.at(28, -62, () => knuckles(p), 80, 0.5).at(14, -54, () => knuckles(p), 80, 0.5);
    },
  },
  { item: knife, troop: (p) => { p.at(23, -52, () => knife(p), 32, 0.85); stickman(p, { front: [22, -51], face: 'happy' }, { hat: onHead(p, () => hats.chef(p)) }); } },
  { item: spear, troop: (p) => { p.at(20, -44, () => spear(p), 8); stickman(p, { front: [20, -44] }, { hat: onHead(p, () => hats.band(p)) }); } },
  {
    item: axe,
    troop: (p) => {
      p.at(21, -50, () => axe(p), 10);
      stickman(p, { front: [21, -50] }, { hat: onHead(p, () => p.blob([-8, 7, 0, 5, 13, 6, 12, 18, 3, 25, -7, 17], { fill: 'main' })) });
    },
  },
  { item: bow, troop: (p) => { stickman(p, { front: [24, -60], back: [10, -60] }, { hat: onHead(p, () => hats.hood(p)) }); p.at(24, -60, () => bow(p), -8, 0.85); } },
  {
    item: sword,
    troop: (p) => {
      p.blob([0, -72, -14, -50, -24, -14, -6, -20, 2, -40], { fill: 'red' }).at(22, -50, () => sword(p), 24, 0.9);
      stickman(p, { front: [21, -49], face: 'happy' });
    },
  },
  {
    item: elephant,
    size: 0.9,
    troop: (p) => { p.at(-8, -80, () => stickman(p, { feet: [-12, 14], front: [24, -56], face: 'happy' }), 0, 0.6); elephant(p); },
  },
  { item: catapult, troop: catapult, size: 0.85 },
  { item: cannon, size: 0.85, troop: (p) => { p.at(-52, 0, () => stickman(p, { front: [20, -52] }, { hat: onHead(p, () => hats.helmet(p)) }), 0, 0.8); cannon(p); } },
  { item: musket, troop: (p) => { stickman(p, { front: [22, -58], back: [4, -52] }, { hat: onHead(p, () => hats.tricorn(p)) }); p.at(18, -56, () => musket(p), -6, 0.85); } },
  {
    item: machineGun,
    size: 0.95,
    troop: (p) => { p.at(-26, 0, () => stickman(p, { front: [18, -46], back: [16, -42], lean: 8, face: 'happy' }, { hat: onHead(p, () => hats.helmet(p, 'main'), 8) }), 0, 0.9); p.at(18, -31, () => machineGun(p)); },
  },
  { item: tank, size: 0.85, troop: (p) => { p.at(-2, -62, () => stickman(p, { front: [18, -50], face: 'happy' }, { hat: onHead(p, () => hats.helmet(p)) }), 0, 0.5); tank(p); } },
  { item: battleship, troop: battleship, size: 0.8 },
  { item: jet, troop: jet, flies: true, size: 0.8 },
  { item: missile, troop: missile, flies: true, size: 0.7 },
  { item: swarm, troop: swarm, flies: true, size: 0.85 },
  {
    item: nuke,
    size: 0.9,
    troop: (p) => { p.at(-46, 0, () => stickman(p, { front: [28, -44], face: 'worried' }), 0, 0.85); p.at(0, -16, () => nuke(p), 0, 0.9).line([-28, -14, 28, -14], { width: 5 }).line([-28, -14, -40, -36], { width: 3.4 }); wheel(p, -16, -6, 6); wheel(p, 16, -6, 6); },
  },
  { item: robot, troop: robot },
];

const cache = new Map<string, Doodle>();
export function weaponArt(i: number, kind: 'item' | 'troop'): Doodle {
  const key = `${i}-${kind}`;
  let art = cache.get(key);
  if (!art) cache.set(key, (art = doodle(WEAPON_ART[i][kind])));
  return art;
}
