/** The multiverse: things from a pencil case, what they throw, and 10 captains. Same rules as weapons.ts. */
import { face, hats, stickman } from './figures.ts';
import { star } from './galaxy.ts';
import type { Ink, Pen } from './pen.ts';
import type { WeaponArt } from './weapons.ts';

type Draw = (p: Pen) => void;
const W = 2.4;

/** A finger or an arm: a thick line with an outline. */
function tube(p: Pen, points: number[], width: number, fill: Ink = 'paper', ink: Ink = 'main'): void {
  p.curve(points, { ink, width }).curve(points, { ink: fill, width: width - 5 });
}
/** Hands stand on their wrist, around 0,0 and about 80 tall. */
const wrist = (p: Pen): void => { p.shape([-15, 44, -13, 22, 15, 22, 17, 44], { fill: 'green' }).line([-15, 34, 16, 34], { width: 2 }); };
export const fist: Draw = (p) => {
  wrist(p);
  p.blob([-26, 14, -28, -12, -18, -26, 14, -27, 27, -14, 26, 12, 14, 26, -14, 26]);
  for (const x of [-13, 0, 13]) p.line([x, -25, x, -7], { width: W });
  p.blob([-28, 2, -10, -6, 16, -4, 19, 6, 8, 12, -16, 12], { width: W });
};
export const flatHand: Draw = (p) => {
  wrist(p);
  for (const [x, y, x2, y2] of [[-15, -4, -22, -36], [-5, -8, -7, -44], [6, -8, 8, -43], [16, -3, 23, -34]]) tube(p, [x, y, (x + x2) / 2, (y + y2) / 2, x2, y2], 14);
  tube(p, [-16, 12, -28, 2, -37, -8], 14);
  p.blob([-22, 14, -23, -8, -10, -14, 12, -14, 23, -8, 22, 14, 12, 26, -12, 26]).blob([-19, 14, -18, -9, 0, -12, 18, -9, 18, 13, 8, 22, -9, 22], { ink: null }).curve([-12, 8, 0, 2, 13, 5], { width: 2 });
};
export const scissorsHand: Draw = (p) => {
  wrist(p);
  tube(p, [-7, -6, -14, -26, -20, -44], 15); tube(p, [7, -6, 16, -25, 24, -42], 15);
  p.blob([-24, 14, -25, -6, -12, -13, 14, -13, 25, -4, 24, 14, 12, 26, -12, 26]).line([10, -12, 12, 4], { width: W }).line([20, -8, 21, 5], { width: W }).blob([-25, 4, -8, -3, 18, 0, 19, 9, 6, 13, -16, 13], { width: W });
};
const waving: Draw = (p) => { p.at(0, 0, () => flatHand(p), 16); p.arc(4, -10, 50, 290, 320, { width: W }).arc(4, -10, 50, 200, 230, { width: W }); };
export const thumbUp: Draw = (p) => {
  tube(p, [-6, -4, -10, -24, -4, -42], 19);
  p.blob([-26, 24, -28, -4, -16, -12, 16, -12, 26, 0, 25, 22, 8, 28, -12, 28]); for (const y of [0, 10, 19]) p.line([4, y, 25, y], { width: W });
};
const highFive: Draw = (p) => { p.at(-14, 4, () => flatHand(p), 10, 0.8).at(18, 4, () => flatHand(p), -10, -0.8, 0.8); for (const a of [-120, -90, -60]) p.at(2, -16, () => p.line([34, 0, 44, 0], { ink: 'yellow', width: 4 }), a); };

export const crumple = (p: Pen, r = 20): void => {
  p.at(0, 0, () => p.shape([-19, 6, -21, -7, -11, -12, -6, -21, 6, -17, 15, -18, 17, -7, 22, 3, 13, 11, 9, 20, -4, 16, -13, 18]).line([-11, -12, -3, -3, 6, -17], { width: 2 }).line([-3, -3, -8, 8, -19, 6], { width: 2 }).line([-8, 8, 2, 7, 9, 20], { width: 2 }).line([2, 7, 9, -4, 22, 3], { width: 2 }).line([9, -4, 17, -7], { width: 2 }), 0, r / 20);
};
/** Around 0,0, nose to the right, about 84 long. */
export const plane: Draw = (p) => {
  p.shape([42, 0, -40, -26, -24, 2], { fill: 'paper' }).shape([42, 0, -24, 2, -28, 20, -12, 9], { fill: 'faint' }).shape([42, 0, -12, 9, -40, 14, -24, 2]).line([42, 0, -24, 2], { width: 2 });
};
/** Around 0,0 with the point down to the left at about -34,34. */
export const pencil = (p: Pen, s = 1): void => {
  p.at(0, 0, () => p.rect(-34, -9, 62, 18, { fill: 'yellow' }).line([-34, -3, 28, -3], { width: 1.8 }).line([-34, 4, 28, 4], { width: 1.8 }).shape([-34, -9, -34, 9, -54, 0]).shape([-47, -3, -47, 3, -54, 0], { fill: 'main' }).rect(28, -9, 8, 18, { fill: 'faint' }).blob([36, -9, 48, -8, 49, 8, 36, 9], { fill: 'pink' }), -45, s);
};
export const eraser: Draw = (p) => {
  p.shape([-30, -13, 26, -13, 34, 13, -22, 13], { fill: 'pink' }).shape([0, -13, 26, -13, 34, 13, 8, 13], { fill: 'main' }).line([13, -5, 22, -5], { ink: 'paper', width: W }).line([15, 3, 25, 3], { ink: 'paper', width: W });
};
const crumbs = (p: Pen, x: number, y: number): void => { for (const [dx, dy] of [[0, 0], [9, 3], [-8, 4], [4, -7], [-14, -2]]) p.oval(x + dx, y + dy, 3.4, 2, { fill: 'pink', width: 1.4 }); };
export const blot: Draw = (p) => {
  p.blob([-26, 4, -22, -10, -30, -24, -12, -18, -4, -34, 8, -19, 26, -24, 22, -4, 34, 8, 16, 14, 8, 30, -6, 18, -24, 24], { fill: 'main' }).circle(-8, -5, 6.5, { fill: 'paper', ink: null }).circle(9, -5, 6.5, { fill: 'paper', ink: null }).dot(-6, -4, 2.8).dot(11, -4, 2.8);
};
/** Lies on the ground: a hole with a question in it. */
const hole = (p: Pen, wide = 48): void => { p.oval(0, 0, wide, wide * 0.3, { fill: 'main' }).arc(0, 2, wide * 0.8, 15, 165, { ink: 'faint', width: 2 }, wide * 0.18); };
const question = (p: Pen, s = 1, ink: Ink = 'red'): void => { p.at(0, 0, () => p.curve([-9, -20, -6, -32, 6, -32, 10, -21, 2, -13, 0, -4], { ink, width: 5 }).dot(0, 6, 3.6, ink), 0, s); };
const bandGun: Draw = (p) => {
  p.shape([-40, -5, 38, -12, 39, -3, -39, 5], { fill: 'yellow' }); for (let i = 0; i < 7; i++) p.line([-31 + i * 10, 3 - i * 0.9, -31 + i * 10, -2 - i * 0.9], { width: 1.8 });
  p.curve([38, -8, 0, -19, -42, 0, 0, 4, 38, -8], { ink: 'red', width: 4 });
};
const pasteGun: Draw = (p) => {
  p.shape([-30, -12, 22, -12, 22, 8, -6, 8, -10, 28, -26, 28, -22, 8, -30, 8], { fill: 'green' }).rect(22, -9, 12, 7, { fill: 'main' }).rect(22, 0, 12, 7, { fill: 'main' }).rect(-20, -26, 18, 14, { width: W }).rect(-14, -31, 18, 14, { width: W }).line([-9, -26, -1, -26], { width: 1.8 }).line([-9, -22, -3, -22], { width: 1.8 });
};
const gator: Draw = (p) => {
  p.curve([-54, -10, -78, -10, -92, -26], { width: 11 }).curve([-54, -10, -78, -10, -92, -26], { ink: 'green', width: 6 });
  for (const x of [-46, -22, 12, 34]) p.line([x, -10, x - 2, 0, x + 8, 0], { width: 5 });
  p.shape([-60, -8, -56, -30, 30, -30, 76, -20, 78, -8], { fill: 'faint' }); for (let x = 36; x < 76; x += 9) p.line([x, -20, x + 2, -28], { width: W });
  p.at(-22, -34, () => p.blob([-32, 6, -30, -12, 0, -18, 48, -14, 96, -8, 100, 4, 40, 6], { fill: 'green' }).circle(28, -20, 9, { fill: 'yellow', width: W }).dot(31, -20, 3.4).line([90, -4, 93, -4], { width: 4 }), -15);
  for (let i = 0; i < 4; i++) p.shape([-46 + i * 12, -47 - i * 3, -40 + i * 12, -58 - i * 3, -34 + i * 12, -50 - i * 3], { fill: 'green', width: 2 });
};
const horn: Draw = (p) => {
  p.circle(-24, -13, 13, { fill: 'yellow' }).circle(-24, -13, 4, { fill: 'main' }).circle(20, -13, 13, { fill: 'yellow' }).circle(20, -13, 4, { fill: 'main' });
  p.shape([-44, -26, 34, -26, 30, -36, -40, -36], { fill: 'faint' }).at(-8, -58, () => p.shape([-38, -9, -10, -13, 38, -32, 42, 28, -10, 13, -38, 9], { fill: 'red' }).oval(40, -2, 8, 30, { fill: 'main' }).rect(-46, -7, 9, 14, { fill: 'main' }), -10);
  p.at(56, -100, () => p.blob([-34, 12, -40, -8, -24, -22, 20, -22, 36, -8, 32, 12, 0, 18, -20, 30, -18, 16]).line([-24, -8, -6, -8], { width: 5 }).line([0, -8, 22, -8], { width: 5 }).line([-22, 4, 14, 4], { width: 5 }));
};
const eraserCart: Draw = (p) => {
  for (const [x, mood] of [[-46, 'angry'], [-22, 'happy']] as const) p.at(x, 0, () => stickman(p, { front: [28, -50], back: [18, -44], feet: [-22, 12], lean: 9, face: mood }));
  p.at(34, -34, () => eraser(p), 12, 1.7); crumbs(p, 0, -8); crumbs(p, 74, -6);
};
const bigPencil: Draw = (p) => {
  p.at(18, -104, () => pencil(p, 1.75), 5);
  for (const [x, y] of [[-40, -78], [8, -120], [36, -118]]) p.at(x, 0, () => stickman(p, { front: [12, y], back: [-8, y + 8], feet: [-12, 12], face: 'happy' }), 0, 0.9);
  p.curve([-52, -26, -40, -4, -20, -10, -8, 2, 20, -8, 52, 0], { ink: 'red', width: 3.4 });
};
export const drawsItself: Draw = (p) => { bigPencil(p); p.at(82, 0, () => stickman(p, { front: [16, -100], back: [-16, -98], face: 'happy' }, { hat: () => p.at(3, -87, () => hats.crown(p)) }), 0, 0.8); };

export const MULTIVERSE_WEAPONS: WeaponArt[] = [
  { item: (p) => crumple(p, 30), troop: (p) => { stickman(p, { front: [-14, -108], back: [18, -58], feet: [-16, 12], lean: -5, face: 'happy' }); p.at(-16, -120, () => crumple(p, 15)); } },
  { item: (p) => p.at(0, 0, () => bandGun(p), -14, 0.95), troop: (p) => { stickman(p, { front: [30, -66], back: [2, -58], lean: -1, face: 'angry' }, { hat: () => p.at(2, -87, () => hats.band(p)) }); p.at(28, -68, () => bandGun(p), -4, 0.75); } },
  { item: (p) => p.at(0, 0, () => blot(p), 0, 1.05), troop: (p) => { p.at(0, -34, () => blot(p), 0, 1.15); p.line([-14, -10, -16, 0, -6, 0], { width: 4 }).line([12, -12, 13, 0, 23, 0], { width: 4 }); }, size: 0.85 },
  { item: (p) => { p.at(0, 18, () => hole(p, 36)); p.at(0, 0, () => question(p, 0.95)); }, troop: (p) => { hole(p, 46); p.at(-4, 6, () => p.circle(0, -34, 14).at(1, -33, () => face(p, 'worried', 0, 0))).line([-24, -2, -30, -22], { width: 4 }).line([20, -2, 28, -24], { width: 4 }); p.at(30, -56, () => question(p, 0.8)); p.arc(0, 0, 46, 5, 175, { width: 3 }, 14); } },
  { item: plane, troop: (p) => { p.at(0, -46, () => plane(p), -6, 1.6); p.at(-6, -52, () => stickman(p, { front: [24, -52], back: [-12, -46], feet: [8, 20], face: 'happy' }, { hat: () => p.at(3, -87, () => { hats.helmet(p, 'yellow'); p.line([-2, -3, 14, -3], { width: 4 }); }) }), 0, 0.6); }, flies: true },
  { item: (p) => { p.at(9, 5, () => pasteGun(p), 0, 0.95); }, troop: (p) => { for (const x of [-20, 14]) p.at(x, 0, () => { stickman(p, { front: [26, -58], back: [16, -50], face: 'happy' }, { hat: () => p.at(3, -87, () => p.blob([-15, 4, -17, -10, 0, -20, 16, -10, 10, -9, -8, -8], { fill: 'main' })) }); p.at(38, -62, () => pasteGun(p), 0, 0.62); }); } },
  { item: (p) => p.at(4, 24, () => gator(p), 0, 0.62), troop: gator, size: 0.95 },
  { item: (p) => p.at(-6, 44, () => horn(p), 0, 0.72), troop: horn, size: 0.95 },
  { item: (p) => { p.at(0, -4, () => eraser(p), -14, 1.05); crumbs(p, -8, 26); }, troop: eraserCart },
  { item: (p) => pencil(p, 0.82), troop: bigPencil, size: 1.05 },
];

export const MULTIVERSE_SHOTS: (Draw | null)[] = [
  (p) => crumple(p, 17),
  (p) => p.oval(0, 0, 18, 8, { ink: 'red', fill: null, width: 5 }),
  (p) => p.blob([-12, 2, -4, -12, 10, -8, 13, 6, 0, 12], { fill: 'main' }).dot(18, -6, 3).dot(-16, -8, 2.4),
  (p) => p.at(0, 8, () => question(p, 0.9)),
  (p) => p.at(0, 0, () => plane(p), 0, 0.5),
  // One shot. And one shot.
  (p) => { for (const x of [-9, 3]) p.rect(x - 7, -9, 15, 19, { width: W }).line([x - 3, -3, x + 4, -3], { width: 1.8 }).line([x - 3, 3, x + 4, 3], { width: 1.8 }); },
  (p) => p.line([-11, 8, -11, -7, 11, -7, 11, 8], { width: 5 }),
  (p) => { p.blob([-26, 9, -29, -8, 0, -15, 28, -8, 26, 9, 0, 13]).line([-16, -3, -4, -3], { width: 4 }).line([2, -3, 17, -3], { width: 4 }); },
  (p) => p.at(0, 0, () => eraser(p), 0, 0.7),
  (p) => p.at(0, 0, () => pencil(p, 0.42), 225),
];
export const MULTIVERSE_STRAIGHT = new Set([4, 7, 9]);

// ---------------------------------------------------------------- captains, head centered on 0,0 with radius 24

const coat = (p: Pen, fill: Ink = 'paper'): void => { p.blob([-38, 56, -35, 40, -18, 33, 20, 33, 37, 40, 40, 56, 0, 60], { fill }); };
const eyes = (p: Pen, y = -3): void => { p.dot(-8, y, 2.8).dot(10, y, 2.8); };
const smile = (p: Pen, wide = 9): void => { p.arc(1, 9, wide, 15, 165, { width: W }, 6); };
const head = (p: Pen, rx = 24, ry = 25): void => { p.oval(0, 0, rx, ry); };
const paula = (p: Pen, x: number, s: number): void => { p.at(x, 6, () => { coat(p, 'pink'); p.blob([-31, 24, -33, -10, -14, -32, 16, -32, 34, -10, 32, 24, 18, 26, -16, 26], { fill: 'main' }); head(p); p.blob([-25, -6, -14, -26, 14, -27, 26, -6, 8, -14], { fill: 'main' }); eyes(p, 1); smile(p); }, 0, s); };

export const MULTIVERSE_CAPTAINS: Draw[] = [
  // Carl Crumple: everything about him is a bit creased.
  (p) => { coat(p, 'faint'); p.line([-22, 40, -12, 50, -20, 58], { width: 2 }).line([22, 40, 12, 48, 24, 57], { width: 2 }); p.shape([-23, 6, -25, -9, -13, -22, 2, -25, 17, -20, 25, -5, 21, 12, 9, 24, -9, 23]); eyes(p); p.line([-7, 10, 0, 13, 10, 9], { width: W }); for (const [x, y] of [[-20, -22], [0, -31], [20, -23]]) p.at(x, y, () => crumple(p, 10)); },
  // Twangy Tess: ponytail in a rubber band, one eye closed to aim.
  (p) => { coat(p, 'green'); p.blob([-20, -18, -44, -28, -52, 0, -42, 14, -38, -8], { fill: 'yellow' }).circle(-23, -17, 5, { ink: 'red', width: 4 }); head(p); p.blob([-25, -4, -19, -27, 8, -32, 26, -12, 6, -18, -12, -12], { fill: 'yellow' }); p.line([-13, -3, -4, -3], { width: 3 }).dot(10, -3, 2.8); smile(p, 10); p.line([24, 52, 30, 30], { width: 5 }).line([46, 54, 44, 32], { width: 5 }).curve([29, 32, 38, 40, 45, 33], { ink: 'red', width: 4 }); },
  // Professor Splot: the coat used to be white.
  (p) => { coat(p); p.blob([-28, 48, -20, 40, -12, 46, -16, 56], { fill: 'main' }).dot(20, 48, 5).dot(29, 53, 3); for (const x of [-26, 26]) p.blob([x - 10, -4, x - 8, -20, x + 4, -24, x + 12, -8, x + 3, 6], { fill: 'faint' }); head(p); p.circle(-9, -3, 9, { width: W }).circle(11, -3, 9, { width: W }); eyes(p); p.line([-5, 13, 8, 12], { width: W }).dot(18, 10, 3.4); },
  // Digby Whynot: coming out of a hole that is not on the ground.
  (p) => { p.oval(0, 46, 52, 14, { fill: 'main' }); p.blob([-22, 48, -20, 30, 20, 30, 24, 48], { fill: 'yellow' }); head(p); p.dot(-8, -3, 2.8).dot(10, -3, 2.8).line([-14, -13, -4, -10], { width: W }).line([5, -14, 15, -15], { width: W }).oval(2, 12, 4, 5, { width: W }); p.at(0, 2, () => p.blob([-26, -8, -22, -26, 0, -34, 22, -26, 27, -8, 0, -13], { fill: 'yellow' }).circle(0, -22, 6, { width: W })); p.at(37, -18, () => question(p, 0.7)); },
  // Wing Commander Fold: folded hat, scarf, very straight mustache.
  (p) => { coat(p, 'main'); p.blob([-22, 28, 0, 22, 24, 28, 20, 40, 0, 36, -20, 40], { fill: 'red' }).shape([14, 36, 40, 44, 34, 58, 18, 46], { fill: 'red' }); head(p); eyes(p); p.shape([-20, 7, 1, 3, 22, 7, 1, 12], { fill: 'main', width: 2 }); p.shape([-38, -14, 0, -48, 38, -14]).line([-26, -14, 0, -36, 26, -14], { width: 2 }); },
  // Paula and Paula.
  (p) => { paula(p, -19, 0.76); paula(p, 20, 0.76); },
  // Chomps: mostly mouth.
  (p) => { p.blob([-46, 58, -48, 26, -30, 14, 34, 16, 48, 34, 46, 58], { fill: 'green' }); p.shape([-34, 20, -38, 2, 52, 4, 50, 20], { fill: 'faint' }); for (let x = -28; x < 48; x += 11) p.line([x, 4, x, 13], { width: W }); p.blob([-40, -4, -40, -22, -14, -32, 18, -24, 56, -18, 56, -4], { fill: 'green' }).circle(-18, -30, 11, { fill: 'yellow' }).dot(-15, -30, 4).circle(6, -29, 10, { fill: 'yellow' }).dot(9, -29, 4).dot(46, -13, 2.6); },
  // Nan Spoiler: big glasses, book, hand next to her mouth.
  (p) => { coat(p, 'pink'); p.circle(0, -31, 12, { fill: 'faint' }); head(p); p.blob([-26, -2, -24, -20, 0, -29, 24, -20, 27, -2, 14, -15, -12, -15], { fill: 'faint' }); p.circle(-9, -2, 10, { width: W }).circle(12, -2, 10, { width: W }); eyes(p, -2); p.oval(3, 14, 5, 4, { fill: 'red', width: W }); tube(p, [30, 52, 30, 32, 16, 20], 11); p.at(-20, 47, () => p.shape([-20, -11, 0, -7, 20, -11, 20, 11, 0, 15, -20, 11], { fill: 'yellow' }).line([0, -7, 0, 15], { width: W })); },
  // Rosie Rubb: her hair is an eraser. She rubbed out her other eyebrow.
  (p) => { coat(p, 'yellow'); head(p); p.shape([-27, -8, -24, -34, 24, -38, 28, -10, 0, -16], { fill: 'pink' }).shape([-24, -34, 24, -38, 25, -28, -25, -24], { fill: 'main' }); eyes(p); p.line([5, -10, 15, -12], { width: 3 }); smile(p); p.at(26, 46, () => eraser(p), -20, 0.55); crumbs(p, -18, 52); },
  // The Thumb.
  (p) => { p.at(4, 14, () => thumbUp(p), 0, 1.35); p.dot(-8, -34, 4).dot(2, -26, 2.6); p.line([20, 40, 34, 58], { width: 2 }).line([-22, 48, -30, 60], { width: 2 }); },
];

export const MULTIVERSE_ICONS = {
  handRock: fist, handPaper: flatHand, handScissors: scissorsHand,
  multiverse: (p: Pen) => { for (const [x, y, a, fill] of [[-8, 4, -14, 'faint'], [6, 2, 9, 'yellow'], [0, 0, -2, 'paper']] as const) p.at(x, y, () => p.rect(-21, -28, 42, 56, { fill }), a); p.line([-14, -28, -15, 28], { ink: 'red', width: 1.8 }); p.at(4, 22, () => stickman(p, { front: [18, -48], face: 'happy' }), 0, 0.42); },
  goldSticker: (p: Pen) => { p.at(0, 2, () => star(p, 33)); p.at(-4, 3, () => face(p, 'happy', 0, 0, 1.4)); },
  paperStack: (p: Pen) => { for (let i = 0; i < 5; i++) p.shape([-28 + (i % 2) * 3, 26 - i * 7, 26 + (i % 2) * 4, 26 - i * 7, 30, 20 - i * 7, -24, 20 - i * 7]); p.at(4, -20, () => crumple(p, 14)); },
  everyFamily: (p: Pen) => { for (const [x, s, h] of [[-22, 0.42, 0], [0, 0.55, 1], [23, 0.42, 2]]) p.at(x, 30, () => stickman(p, { front: [18, -50], face: 'happy' }, { hat: () => p.at(3, -87, () => [hats.cap, hats.topHat, hats.beanie][h](p)) }), 0, s); },
  familyReunion: (p: Pen) => { p.rect(-32, -4, 64, 6, { fill: 'yellow' }).line([-24, 2, -24, 28]).line([24, 2, 24, 28]); for (const x of [-20, 0, 20]) p.circle(x, -18, 9).at(x - 3, -17, () => face(p, 'happy', 0, 0, 0.7)); p.line([-34, -36, -17, -30, 0, -36, 17, -30, 34, -36], { ink: 'red', width: 3 }); },
  muscleMemory: (p: Pen) => { p.at(-4, 4, () => scissorsHand(p), -8, 0.72).arc(0, 0, 33, 300, 400, { ink: 'green', width: 4 }).line([25, 21, 25, 10], { ink: 'green', width: 4 }).line([25, 21, 36, 21], { ink: 'green', width: 4 }); },
  slowNarrator: (p: Pen) => { p.blob([-32, 14, -34, -16, -16, -28, 20, -28, 34, -14, 32, 12, 0, 18, -16, 32, -14, 18]); for (const x of [-15, 1, 17]) p.dot(x, -5, 4); },
  ghostwriter: (p: Pen) => { p.blob([-20, 30, -24, -10, -10, -32, 12, -32, 24, -10, 21, 30, 12, 22, 5, 31, -4, 22, -11, 31]).dot(-6, -12, 3).dot(8, -12, 3).oval(1, 0, 4, 5, { fill: 'main' }).at(26, 6, () => pencil(p, 0.42)); },
  bookmark: (p: Pen) => { p.shape([-32, -18, 0, -11, 32, -18, 32, 20, 0, 27, -32, 20]).line([0, -11, 0, 27], { width: W }).shape([8, -28, 20, -30, 20, 8, 14, 1, 8, 10], { fill: 'red' }); },
  doubleSided: (p: Pen) => { p.at(-9, 2, () => p.rect(-18, -25, 36, 50, { fill: 'faint' }), -8).at(8, 0, () => { p.rect(-18, -25, 36, 50); for (const y of [-14, -5, 4, 13]) p.line([-11, y, 11, y], { width: 2 }); }, 6); },
  officeDiscount: (p: Pen) => { p.blob([-20, 32, -24, -12, -12, -24, 14, -24, 25, -12, 21, 32], { fill: 'red' }).curve([-9, -24, -8, -34, 9, -34, 10, -24]).rect(-14, 2, 29, 20, { fill: 'yellow' }).line([-14, 9, 15, 9], { width: 2 }).line([-8, -8, 10, -8], { ink: 'paper', width: W }); },
  mainCharacter: (p: Pen) => { p.shape([-32, 32, -12, -30, 12, -30, 32, 32], { fill: 'yellow', ink: null }).line([-32, 32, 32, 32], { width: 4 }).at(0, 31, () => stickman(p, { front: [16, -100], back: [-14, -98], face: 'happy' }), 0, 0.5); },
  skipAhead: (p: Pen) => { p.shape([-32, -8, 0, 0, 32, -8, 32, 24, 0, 32, -32, 24]).line([0, 0, 0, 32], { width: W }).curve([-20, -14, -4, -40, 20, -18], { ink: 'red', width: 4 }).line([20, -18, 20, -30], { ink: 'red', width: 4 }).line([20, -18, 9, -20], { ink: 'red', width: 4 }); },
  sequel: (p: Pen) => { p.rect(-23, -32, 46, 64, { fill: 'green' }).line([-15, -32, -15, 32], { width: W }).curve([-6, -10, -2, -22, 10, -20, 12, -8, -5, 14, 15, 13], { ink: 'paper', width: 6 }); },
  dogEar: (p: Pen) => { p.shape([-22, -30, 8, -30, 24, -14, 24, 30, -22, 30]).shape([8, -30, 8, -14, 24, -14], { fill: 'yellow' }); for (const y of [-2, 8, 18]) p.line([-13, y, 15, y], { width: 2 }); },
  longPause: (p: Pen) => { p.circle(0, 0, 30).rect(-12, -14, 8, 28, { fill: 'main' }).rect(5, -14, 8, 28, { fill: 'main' }); },
  toBeContinued: (p: Pen) => { p.shape([-34, -13, 8, -13, 8, -26, 34, 0, 8, 26, 8, 13, -34, 13], { fill: 'yellow' }); for (const x of [-20, -8, 4]) p.dot(x, 0, 3.4); },
  pencilCup: (p: Pen) => { p.at(-8, -16, () => pencil(p, 0.5), 30).at(13, -14, () => pencil(p, 0.5), 65); p.shape([-20, -4, 20, -4, 16, 32, -16, 32], { fill: 'green' }).line([-18, 6, 18, 6], { width: 2 }); },
  paperClip: (p: Pen) => { p.at(0, 0, () => p.curve([8, -16, 8, 14, -8, 14, -8, -26, 14, -26, 14, 24, -14, 24, -14, -14], { width: 5 }), 24); },
  pieceOfGum: (p: Pen) => { p.at(0, 4, () => p.rect(-30, -10, 60, 20, { fill: 'pink' }).shape([-30, -10, -4, -10, -9, -3, -4, 3, -9, 10, -30, 10], { fill: 'faint' }), -14); p.circle(16, -20, 10, { fill: 'pink', width: W }).arc(14, -21, 6, 190, 260, { width: 2 }); },
  penPage: (p: Pen) => { p.shape([-24, -30, 24, -30, 24, 30, -24, 30]).shape([24, 30, 2, 30, 10, 8, 24, 4], { fill: 'yellow' }).at(-4, -8, () => pencil(p, 0.45)); },
  crownBig: (p: Pen) => { p.at(0, 32, () => hats.crown(p), 0, 2); },
  openDoor: (p: Pen) => { p.rect(-20, -34, 40, 66, { fill: 'yellow' }).shape([-20, -34, 4, -26, 4, 38, -20, 32], { fill: 'green' }).dot(-2, 6, 3).line([-32, 32, 32, 32], { width: 4 }); },
} satisfies Record<string, Draw>;

export const MULTIVERSE_BITS: Record<string, Draw> = {
  blot, rubber: eraser, handRock: fist, handPaper: flatHand, handScissors: scissorsHand, handThumb: thumbUp, handWave: waving, handFive: highFive,
  mug: (p) => { p.shape([-26, -20, 20, -20, 16, 28, -22, 28], { fill: 'red' }).arc(20, 2, 12, -80, 80, { width: 5 }).oval(-3, -20, 23, 6, { fill: 'main' }); },
  drop: (p) => p.blob([0, -20, 9, -4, 12, 8, 0, 18, -12, 8, -9, -4], { fill: 'yellow' }).arc(1, 6, 7, 100, 170, { ink: 'paper', width: W }),
  shortPencil: (p) => { p.at(0, 0, () => pencil(p, 0.75), 0); },
  flatHat: (p) => { p.oval(0, -4, 57, 5, { fill: 'main' }).shape([-34, -6, -32, -26, 32, -26, 34, -6], { fill: 'main' }).line([-33, -11, 33, -11], { ink: 'red', width: 6 }); },
  crossedGuy: (p) => { stickman(p, { face: 'worried' }); p.line([-22, -100, 24, -6], { ink: 'red', width: 3.4 }).line([26, -98, -22, -8], { ink: 'red', width: 3.4 }); },
  plainGuy: (p) => stickman(p, { front: [18, -48], face: 'happy' }),
  plane, crumple: (p) => crumple(p, 20),
  pow: (p) => { const points: number[] = []; for (let i = 0; i < 20; i++) { const a = (i / 20) * Math.PI * 2; const r = i % 2 ? 26 : 42; points.push(Math.cos(a) * r * 1.15, Math.sin(a) * r * 0.85); } p.shape(points, { fill: 'yellow' }).line([-23, 10, -23, -9, -14, -9, -13, 0, -22, 1], { ink: 'red', width: 4 }).oval(-1, 1, 7, 9, { ink: 'red', fill: null, width: 4 }).line([11, -9, 14, 10, 18, 0, 22, 10, 26, -9], { ink: 'red', width: 4 }); },
  oops: (p) => { p.blob([-34, 12, -38, -10, -16, -24, 18, -24, 36, -10, 33, 12, 0, 18, -14, 30, -13, 17], { fill: 'pink' }).at(-5, -3, () => face(p, 'worried', 0, 0, 1.7)); },
  strip: (p) => { p.shape([-58, 0, -54, -7, -58, -14, -53, -20, -57, -27, 57, -27, 53, -20, 58, -13, 54, -6, 58, 0]).line([-44, -18, 44, -18], { width: 1.8 }).line([-44, -9, 30, -9], { width: 1.8 }).rect(-12, -27, 22, 27, { fill: 'yellow', width: 1.8 }); },
  tinyFlower: (p) => { p.line([0, 0, 0, -44], { ink: 'green', width: 4 }).curve([0, -16, 14, -26, 20, -20], { ink: 'green', width: 4 }); for (let a = 0; a < 360; a += 72) p.at(0, -58, () => p.circle(12, 0, 9, { fill: 'pink', width: W }), a); p.circle(0, -58, 7, { fill: 'yellow', width: W }); },
  tinyGuy: (p) => { stickman(p, { front: [16, -84], back: [-18, -80], face: 'happy' }); for (let a = 0; a < 360; a += 72) p.at(3, -87, () => p.circle(20, 0, 7, { fill: 'pink', width: W }), a); },
  pebble: (p) => p.shape([-12, 4, -9, -8, 1, -12, 11, -7, 13, 3, 6, 11, -6, 10], { fill: 'faint' }).line([-3, -5, 3, -7], { width: 2 }),
  bin: (p) => { p.shape([-26, -30, 26, -30, 20, 36, -20, 36], { fill: 'faint' }).oval(0, -30, 26, 7); for (const x of [-12, 0, 12]) p.line([x, -20, x * 0.8, 32], { width: 2 }); },
};
