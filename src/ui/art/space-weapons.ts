/** The 10 weapons of the solar system, and what they throw. Same rules as weapons.ts. */
import { beast, face, HEAD, stickman, type Pose } from './figures.ts';
import type { Pen } from './pen.ts';
import type { WeaponArt } from './weapons.ts';

/** Everyone in space wears a fishbowl. */
export function fishbowl(pen: Pen, lean = 3): void {
  pen.circle(HEAD.x + lean, HEAD.y, 22, { fill: null, width: 2.4 }).arc(HEAD.x + lean, HEAD.y, 16.5, 200, 250, { width: 2 });
  pen.line([lean - 12, -67, lean + 12, -67], { width: 4 });
}
const spaceman = (p: Pen, pose: Pose, hat: () => void = () => {}): void =>
  stickman(p, pose, { hat: () => { p.at(HEAD.x + (pose.lean ?? 3), HEAD.y, hat); fishbowl(p, pose.lean ?? 3); } });

export function spaceRock(pen: Pen, size = 1): void {
  pen.at(0, 0, () => {
    pen.blob([-15, 3, -13, -9, -3, -15, 9, -13, 16, -2, 12, 10, 0, 14, -11, 11]);
    pen.oval(-4, -5, 4.6, 3.6, { width: 2 }).oval(6, 3, 3.6, 3, { width: 2 }).dot(-6, 6, 1.6).dot(7, -7, 1.6);
  }, 0, size);
}
export const spark = (p: Pen, x: number, y: number, s = 1): void => { p.at(x, y, () => p.line([0, -6, 0, 6], { width: 2 }).line([-6, 0, 6, 0], { width: 2 }), 0, s); };

function pointer(pen: Pen): void {
  pen.line([20, -9, 58, -24], { ink: 'red', width: 2.6 }).dot(60, -25, 4.6, 'red');
  pen.at(0, 0, () => pen.blob([-22, -6, 14, -6, 20, -3, 20, 3, 14, 6, -22, 6]).rect(-16, -6, 9, 12, { fill: 'main' }).line([2, -6, 2, -10, 9, -10, 9, -6], { width: 2.4 }), -22);
}
function rayGun(pen: Pen): void {
  pen.shape([-14, 4, -20, 28, -7, 28, -1, 6], { fill: 'main' });
  pen.blob([-26, -4, -16, -17, 8, -17, 20, -6, 8, 6, -14, 7], { fill: 'yellow' }).shape([-14, -16, -26, -28, -2, -18], { fill: 'main' });
  pen.line([18, -6, 40, -6], { width: 5 }).circle(45, -6, 4.5, { fill: 'red' });
  for (const [x, r] of [[24, 10], [31, 7.5], [37, 5]]) pen.oval(x, -6, 2, r, { width: 2.4, fill: null });
  pen.arc(-2, 8, 6, 0, 150, { width: 2 });
}
function jetpack(pen: Pen): void {
  for (const x of [-13, 13]) {
    pen.blob([x - 6, 18, x - 9, 34, x, 48, x + 9, 34, x + 6, 18], { fill: 'yellow', ink: 'red' });
    pen.blob([x - 10, 18, x - 10, -16, x, -28, x + 10, -16, x + 10, 18]).line([x - 10, -6, x + 10, -6], { width: 2 });
  }
  pen.rect(-5, -14, 10, 24, { fill: 'main' }).curve([-20, -16, -30, 0, -22, 12], { width: 2.6 }).curve([20, -16, 30, 0, 22, 12], { width: 2.6 });
}
function laserShip(pen: Pen): void {
  pen.blob([-54, 4, -74, 0, -62, 6, -76, 12, -54, 12], { fill: 'yellow', ink: 'red' });
  pen.shape([-44, -6, -60, -34, -40, -30, -18, -12], { fill: 'main' }).shape([-30, 14, -50, 34, -28, 32, -4, 16], { fill: 'main' });
  pen.blob([-54, 4, -36, -12, 14, -14, 62, 4, 14, 18, -36, 18]).blob([2, -12, 12, -28, 30, -22, 40, -5], { fill: 'yellow' });
  pen.circle(-26, 3, 4.6, { width: 2 }).circle(-10, 3, 4.6, { width: 2 }).line([44, 12, 66, 12], { width: 4 }).line([70, 12, 92, 12], { ink: 'red', width: 3 });
}
export function moon(pen: Pen, r: number): void {
  pen.circle(0, 0, r, { fill: 'yellow' }).oval(-r * 0.3, -r * 0.3, r * 0.24, r * 0.2, { width: 2 }).oval(r * 0.34, r * 0.1, r * 0.17, r * 0.15, { width: 2 }).oval(-r * 0.1, r * 0.46, r * 0.14, r * 0.12, { width: 2 });
}
function moonCannon(pen: Pen): void {
  pen.at(-6, -40, () => {
    pen.shape([-30, -22, 34, -24, 34, 24, -30, 22]).blob([-30, -22, -46, -10, -46, 10, -30, 22], { fill: 'main' }).rect(30, -28, 9, 56, { fill: 'main' });
    pen.line([-10, -22, -10, 22], { width: 2 }).line([10, -23, 10, 23], { width: 2 }).at(46, 0, () => moon(pen, 21)).circle(-52, 0, 5);
  }, -20);
  pen.shape([-40, 0, -24, -24, 10, -24, 26, 0]).line([-20, -8, 8, -8], { width: 2 });
}
function slingshot(pen: Pen): void {
  pen.blob([-9, 0, -8, -44, -34, -84, -24, -92, 0, -60, 24, -92, 34, -84, 8, -44, 9, 0]).line([-14, 0, 14, 0], { width: 5 }).line([-6, -24, 6, -26], { width: 2 }).line([-6, -32, 6, -34], { width: 2 });
  pen.curve([-28, -88, -52, -78, -64, -60], { ink: 'red', width: 4 }).curve([28, -88, -10, -70, -64, -56], { ink: 'red', width: 4 }).at(-68, -60, () => spaceRock(pen, 1.2));
}
/** She is fine. */
export function cow(pen: Pen): void {
  beast(pen, { body: [44, 24], legs: 14, neck: [4, 2], head: [10, 9], face: 'happy', tail: 12 }, () => pen.line([-6, -8, -10, -14], { width: 2.4 }).line([4, -8, 8, -14], { width: 2.4 }).blob([6, -1, 14, 0, 14, 7, 5, 7], { fill: 'pink', width: 2 }));
  pen.blob([-12, -34, -2, -36, 0, -26, -10, -24], { fill: 'main', width: 1 }).blob([8, -30, 15, -28, 12, -20, 6, -22], { fill: 'main', width: 1 });
}
function beamTruck(pen: Pen): void {
  pen.shape([34, -66, 84, -104, 104, -78, 40, -58], { ink: null, fill: 'yellow' }).at(80, -78, () => cow(pen), -18, 0.62);
  pen.rect(-54, -36, 66, 24).shape([12, -12, 12, -46, 34, -46, 44, -28, 52, -26, 52, -12]).shape([18, -30, 18, -40, 31, -40, 37, -30], { fill: 'yellow', width: 2 });
  pen.line([-22, -36, -6, -58], { width: 5 }).blob([-14, -68, 4, -76, 22, -60, 32, -78, 42, -52, 20, -44, 2, -52], { fill: 'main' }).line([-48, -28, 4, -28], { width: 2 });
  for (const x of [-36, 32]) pen.circle(x, -9, 10).circle(x, -9, 3, { fill: 'main' });
}
function plasmaCarrier(pen: Pen): void {
  pen.blob([-78, 0, -98, -6, -86, 2, -100, 8, -78, 12], { fill: 'green', ink: 'green' });
  pen.shape([-78, -8, 60, -12, 88, 4, 58, 20, -78, 18]).line([-74, 4, 80, 4], { width: 2 });
  for (const x of [-56, -22, 12]) pen.blob([x - 12, -10, x - 13, -30, x, -40, x + 13, -30, x + 12, -10], { fill: 'green' }).circle(x - 3, -26, 3, { ink: null, fill: 'paper' }).circle(x + 4, -17, 2, { ink: null, fill: 'paper' });
  pen.rect(38, -30, 18, 19, { fill: 'main' }).line([47, -30, 47, -44], { width: 2 }).circle(47, -46, 2.6, { fill: 'red' });
  for (const x of [-60, -40, -20, 0, 20, 40]) pen.circle(x, 11, 2.6, { width: 1.8 });
}
/** A nutcracker, the size of a building. */
function cracker(pen: Pen, holds: () => void): void {
  pen.rect(-26, -16, 22, 16, { fill: 'main' }).rect(6, -16, 22, 16, { fill: 'main' }).rect(-20, -46, 14, 30).rect(8, -46, 14, 30);
  pen.rect(-28, -100, 58, 54, { fill: 'red' }).line([1, -100, 1, -46], { ink: 'paper', width: 2 });
  for (const y of [-90, -76, -62]) pen.line([-14, y, 16, y], { ink: 'yellow', width: 3 });
  pen.line([-28, -94, -48, -78, -46, -58], { width: 7 }).line([30, -94, 46, -106], { width: 7 });
  // The jaw hangs open.
  pen.rect(-22, -124, 46, 20, { fill: 'paper' }).line([-12, -122, -12, -116], { width: 2 }).line([1, -122, 1, -116], { width: 2 }).line([14, -122, 14, -116], { width: 2 });
  pen.rect(-24, -162, 50, 28).line([-14, -140, -14, -134], { width: 2 }).line([1, -140, 1, -134], { width: 2 }).line([16, -140, 16, -134], { width: 2 });
  face(pen, 'angry', -2, -149, 1.2);
  pen.blob([-22, -136, -8, -142, 1, -138, 10, -142, 24, -136, 10, -132, -8, -132], { fill: 'main', width: 2 });
  pen.rect(-22, -194, 46, 32, { fill: 'main' }).line([-26, -162, 28, -162], { width: 5 }).circle(1, -178, 6, { fill: 'yellow' });
  pen.at(62, -122, holds);
}
const ringed = (pen: Pen): void => {
  pen.circle(0, 0, 17, { fill: 'green' }).curve([-14, -6, 0, -2, 14, -8], { width: 2 }).curve([-27, 9, 0, 11, 28, -10], { width: 3 }).line([4, -17, 0, -8, 6, -3], { width: 2.6 });
};
function crackerItem(pen: Pen): void {
  pen.at(0, 86, () => cracker(pen, () => ringed(pen)));
}

export const SPACE_WEAPONS: WeaponArt[] = [
  { item: (p) => spaceRock(p, 1.1), troop: (p) => { spaceman(p, { front: [24, -56], face: 'happy' }); p.at(29, -62, () => spaceRock(p, 0.85)); } },
  { item: pointer, troop: (p) => { spaceman(p, { front: [24, -58], back: [-18, -56] }); p.at(29, -60, () => pointer(p), 0, 0.72); } },
  { item: rayGun, troop: (p) => { p.at(28, -60, () => rayGun(p), -4, 0.72); spaceman(p, { front: [24, -52], back: [-14, -40], face: 'angry' }); } },
  {
    item: jetpack, flies: true, size: 0.95,
    troop: (p) => p.at(0, 0, () => { p.at(-15, -54, () => jetpack(p), 0, 0.62); spaceman(p, { front: [28, -76], back: [-22, -66], feet: [-22, -6], lean: 8, face: 'happy' }); }, 14),
  },
  { item: laserShip, troop: laserShip, flies: true, size: 0.85 },
  { item: moonCannon, size: 0.85, troop: (p) => { p.at(-62, 0, () => spaceman(p, { front: [20, -48], face: 'worried' }), 0, 0.8); moonCannon(p); } },
  { item: slingshot, size: 0.95, troop: (p) => { p.at(-84, 0, () => spaceman(p, { front: [16, -56], back: [8, -60], lean: -6, face: 'happy' }), 0, 0.8); slingshot(p); } },
  { item: beamTruck, troop: beamTruck, size: 0.8 },
  { item: plasmaCarrier, troop: plasmaCarrier, flies: true, size: 0.8 },
  { item: crackerItem, size: 0.95, troop: (p) => cracker(p, () => ringed(p)) },
];
/** The last upgrade of the last weapon: it's holding a rock. */
export const crackerWithRock = (p: Pen): void => cracker(p, () => spaceRock(p, 1.5));

export const SPACE_SHOTS: ((p: Pen) => void)[] = [
  (p) => spaceRock(p),
  (p) => p.dot(0, 0, 6, 'red').line([-26, 0, -6, 0], { ink: 'red' }),
  (p) => { p.oval(0, 0, 7, 12, { ink: 'red', fill: null }).oval(-9, 0, 4.5, 8, { ink: 'red', fill: null, width: 2 }); },
  (p) => p.line([-16, 0, 12, 0], { ink: 'green', width: 4.5 }),
  (p) => p.line([-26, 0, 18, 0], { ink: 'red', width: 4.5 }),
  (p) => moon(p, 17),
  (p) => spaceRock(p, 1.5),
  (p) => p.at(0, 16, () => cow(p), 0, 0.72),
  (p) => { p.blob([-13, 2, -9, -10, 3, -13, 13, -4, 11, 9, -2, 13], { fill: 'green', ink: 'green' }).circle(-3, -3, 3, { ink: null, fill: 'paper' }); },
  // Half a pistachio.
  (p) => { p.blob([-13, 0, 0, -11, 14, 0, 0, 7], { fill: 'yellow' }).curve([-12, 1, 0, -3, 13, 1], { width: 2 }).oval(1, -2, 6, 4, { fill: 'green', width: 2 }); },
];
/** Shots that point the way they fly, instead of tumbling. */
export const STRAIGHT_SHOTS = new Set([1, 2, 3, 4]);

