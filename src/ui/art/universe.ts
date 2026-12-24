/** The universe: 10 weapons, what they throw, and 10 captains. Same rules as weapons.ts. */
import { hats, HEAD, stickman, type Pose } from './figures.ts';
import { star } from './galaxy.ts';
import type { Pen } from './pen.ts';
import { fishbowl, spark } from './space-weapons.ts';
import type { WeaponArt } from './weapons.ts';

type Draw = (p: Pen) => void;
const W = 2.4;
const spaceman = (p: Pen, pose: Pose, hat: () => void = () => {}): void =>
  stickman(p, pose, { hat: () => { p.at(HEAD.x + (pose.lean ?? 3), HEAD.y, hat); fishbowl(p, pose.lean ?? 3); } });

/** A pebble that is not there: only its outline, and everything around it leans away. */
export const antiPebble: Draw = (p) => {
  p.shape([-14, 4, -11, -9, -1, -14, 10, -10, 15, 1, 8, 11, -7, 12], { fill: 'main' }).line([-1, -10, 1, -3, 10, 0], { ink: 'paper', width: 2 }).line([1, -3, -4, 6], { ink: 'paper', width: 2 });
  for (let i = 0; i < 6; i++) p.at(0, 0, () => p.arc(0, 0, 23, -16, 16, { ink: 'pink', width: 2.6 }), i * 60 + 10);
};
const hammer: Draw = (p) => {
  p.line([-26, 34, 10, -14], { width: 7 }).at(14, -20, () => p.rect(-28, -15, 56, 30, { fill: 'pink' }).line([-16, -15, -16, 15], { width: 2 }).line([16, -15, 16, 15], { width: 2 }), 37);
  for (const [x, y] of [[-34, -26], [44, 22], [-8, -46]]) p.circle(x, y, 4, { fill: 'yellow', width: 2 });
  p.arc(14, -20, 42, 200, 250, { width: 2 }).arc(14, -20, 42, 20, 60, { width: 2 });
};
export const timeBomb: Draw = (p) => {
  p.circle(0, 4, 25, { fill: 'red' }).circle(0, 4, 17).line([0, 4, 0, -8], { width: W }).line([0, 4, -8, 9], { width: W });
  for (const a of [0, 90, 180, 270]) p.at(0, 4, () => p.dot(13, 0, 1.6), a);
  p.rect(-7, -28, 14, 9, { fill: 'main' }).curve([0, -28, 4, -40, 16, -38, 22, -46], { width: 3 }); spark(p, 24, -48, 0.8);
  // It points back.
  p.arc(0, 4, 34, 200, 320, { ink: 'yellow', width: 3 }).line([-32, -8, -34, -20], { ink: 'yellow', width: 3 }).line([-32, -8, -21, -14], { ink: 'yellow', width: 3 });
};
const vacuum: Draw = (p) => {
  p.circle(-26, 0, 9, { fill: 'main' }).circle(20, 0, 9, { fill: 'main' });
  p.blob([-44, -4, -46, -34, -20, -46, 16, -42, 34, -18, 32, -4], { fill: 'green' }).circle(-14, -24, 9, { fill: 'yellow', width: W }).line([-34, -10, 24, -10], { width: 2 });
  p.curve([20, -34, 44, -72, 66, -48, 74, -14], { width: 9 }).curve([20, -34, 44, -72, 66, -48, 74, -14], { ink: 'faint', width: 4 }).shape([60, -12, 90, -12, 98, 0, 54, 0], { fill: 'main' });
  p.curve([112, -4, 106, -14, 116, -20, 126, -12], { ink: 'pink', width: 3 }).dot(110, -26, 2.4, 'yellow').dot(130, -20, 3, 'yellow').dot(122, -4, 2.4, 'yellow');
};
const yoyo = (p: Pen, x: number, y: number, s = 1): void => { p.at(x, y, () => p.circle(0, 0, 22, { fill: 'yellow' }).circle(0, 0, 14, { fill: 'red', width: W }).at(0, 0, () => star(p, 8, 'paper')), 0, s); };
const holeRing = (p: Pen, x: number, y: number, r: number): void => { p.at(x, y, () => p.oval(0, 0, r * 0.55, r, { fill: 'main' }).oval(0, 0, r * 0.36, r * 0.72, { ink: 'pink', fill: 'paper', width: 3 }).arc(0, 0, r * 0.2, 30, 300, { ink: 'pink', width: 2.4 }, r * 0.42)); };
const wormCannon: Draw = (p) => {
  p.shape([-52, 0, -36, -34, 4, -34, 20, 0], { fill: 'faint' }).circle(-16, -16, 11, { width: W }).at(-14, -46, () => p.blob([-46, -16, -30, -21, 22, -17, 40, -25, 40, 25, 22, 17, -30, 21, -46, 16], { fill: 'green' }).line([-22, -20, -22, 20], { width: 2 }).line([4, -18, 4, 18], { width: 2 }), -14);
  holeRing(p, 27, -56, 27);
  // The other end comes out behind it.
  holeRing(p, -84, -74, 19); p.line([-98, -76, -116, -78], { width: 4 }).line([-116, -78, -108, -85], { width: 3 }).line([-116, -78, -109, -71], { width: 3 });
};
export const quantumCat = (p: Pen, inside = false): void => {
  if (!inside) p.curve([-34, -16, -56, -22, -50, -50, -62, -58], { width: 6 });
  if (!inside) p.blob([-36, -2, -38, -30, -14, -42, 18, -38, 26, -2, 0, 0], { fill: 'main' });
  p.at(20, -50, () => {
    p.blob([-22, 4, -24, -14, -23, -32, -9, -22, 10, -22, 23, -32, 24, -12, 21, 6, 10, 16, -10, 16], { fill: 'main' });
    // One eye open, one closed: it depends.
    p.circle(-9, -5, 6, { fill: 'yellow', ink: null }).oval(-9, -5, 1.6, 5, { fill: 'main', ink: null }).line([5, -4, 16, -4], { ink: 'paper', width: 2.6 }).shape([-1, 3, 5, 3, 2, 6], { fill: 'pink', ink: null });
    for (const y of [4, 9]) p.line([-12, y, -30, y - 3 + (y - 4)], { ink: 'faint', width: 1.8 }).line([15, y, 33, y - 3 + (y - 4)], { ink: 'faint', width: 1.8 });
  });
};
const boxCat: Draw = (p) => {
  p.at(-4, -24, () => quantumCat(p, true)); p.shape([-44, -44, 48, -44, 42, 0, -38, 0], { fill: 'yellow' }).line([-44, -44, -60, -30], { width: 3 }).line([48, -44, 64, -32], { width: 3 });
  p.curve([-6, -29, 0, -36, 7, -29, 1, -22, 1, -16], { width: 3.4 }).dot(1, -9, 2.4).curve([-40, -20, -58, -26, -54, -8], { width: 5 });
};
export const pin = (p: Pen, x: number, y: number, s = 1, turn = 0): void => { p.at(x, y, () => p.blob([-8, 0, -11, -16, -4, -30, -7, -40, 0, -47, 7, -40, 4, -30, 11, -16, 8, 0], { fill: 'paper', width: W }).line([-4, -29, 4, -29], { ink: 'red', width: 3 }), turn, s); };
export const planetPin = (p: Pen, x: number, y: number, s = 1): void => { p.at(x, y, () => p.circle(0, -14, 13, { fill: 'pink' }).oval(0, -14, 21, 5, { fill: null, width: W }), 0, s); };
const bowler: Draw = (p) => {
  spaceman(p, { front: [34, -30], back: [-34, -66], feet: [-34, 16], lean: 9, face: 'happy' }, () => hats.band(p));
  p.at(44, -20, () => star(p, 19)); p.dot(40, -24, 2).dot(47, -25, 2).dot(43, -17, 2);
  p.line([-34, 0, -24, 0], { ink: 'red', width: 6 }).line([16, 0, 27, 0], { ink: 'red', width: 6 });
};
export const popcorn = (p: Pen, x: number, y: number, s = 1): void => { p.at(x, y, () => p.blob([-13, 3, -11, -8, -2, -12, 4, -9, 12, -10, 14, 0, 8, 9, -1, 7, -9, 11]).curve([-3, 1, 1, -4, 6, 0], { ink: 'yellow', width: 3 }), 0, s); };
const popper: Draw = (p) => {
  p.circle(-28, -10, 14).line([-28, -24, -28, 4], { width: 2 }).line([-42, -10, -14, -10], { width: 2 }).circle(34, -10, 14).line([34, -24, 34, 4], { width: 2 }).line([20, -10, 48, -10], { width: 2 });
  p.rect(-40, -44, 86, 26, { fill: 'red' }).rect(-34, -118, 74, 74).shape([-46, -118, 52, -118, 38, -142, -32, -142], { fill: 'red' });
  for (const x of [-20, 0, 20]) p.line([x, -118, x * 0.85 + 1, -142], { ink: 'paper', width: 6 });
  p.at(3, -96, () => star(p, 15)); for (const [x, y, s] of [[-20, -54, 1], [0, -52, 1.1], [22, -54, 1], [-10, -68, 0.9], [14, -70, 0.9], [-24, -84, 0.7], [30, -88, 0.7]]) popcorn(p, x, y, s);
  p.line([46, -30, 60, -46], { width: 4 }).circle(62, -49, 5, { fill: 'yellow' }); popcorn(p, 62, -128, 0.8); popcorn(p, 78, -104, 0.7);
};
/** Twelve rows of buttons, and nobody knows what most of them do. */
const remoteShape = (p: Pen, s = 1): void => {
  p.at(0, 0, () => {
    p.blob([-24, 74, -28, -66, -16, -80, 16, -80, 28, -66, 24, 74, 0, 80], { fill: 'main' }).circle(-10, -64, 7, { fill: 'red', ink: null }).oval(12, -64, 6, 3.4, { fill: 'faint', ink: null });
    for (let row = 0; row < 5; row++) for (let i = 0; i < 3; i++) p.circle(-13 + i * 13, -42 + row * 14, 4.6, { fill: (['yellow', 'paper', 'pink', 'green'] as const)[(row * 2 + i) % 4], ink: null });
    p.circle(0, 46, 15, { fill: 'faint', ink: null }).circle(0, 46, 6, { fill: 'yellow', ink: null });
  }, 0, s);
};
const zap: Draw = (p) => { for (const r of [14, 26, 38]) p.arc(0, 0, r, 225, 315, { ink: 'yellow', width: 3.4 }); };
const remoteCrew: Draw = (p) => {
  p.at(0, -150, () => { remoteShape(p, 1.05); p.at(0, -92, () => zap(p)); }, 58);
  for (const [x, face] of [[-46, 'worried'], [34, 'happy']] as const) p.at(x, 0, () => spaceman(p, { front: [18, -122], back: [-14, -118], lean: 2, face }), 0, 0.95);
};

export const UNIVERSE_WEAPONS: WeaponArt[] = [
  { item: (p) => p.at(0, 0, () => antiPebble(p), 0, 1.3), troop: (p) => { spaceman(p, { front: [28, -58], lean: -2, face: 'worried' }); p.at(34, -66, () => antiPebble(p), 0, 0.9); } },
  { item: hammer, troop: (p) => { spaceman(p, { front: [22, -62], back: [16, -50], face: 'angry' }, () => p.line([-14, -8, 14, -8], { ink: 'red', width: 4 })); p.at(34, -78, () => hammer(p), 6, 0.85); } },
  { item: timeBomb, troop: (p) => { spaceman(p, { front: [24, -62], back: [-22, -78], face: 'happy' }); p.at(32, -70, () => timeBomb(p), 0, 0.75); } },
  { item: (p) => p.at(-26, 22, () => vacuum(p), 0, 0.78), size: 0.9, troop: (p) => { p.at(-46, 0, () => spaceman(p, { front: [42, -42], back: [-14, -40], face: 'calm' }), 0, 0.9); p.at(10, 0, () => vacuum(p), 0, 0.72); } },
  { item: (p) => { p.curve([-34, -44, -10, -30, 4, -10], { width: W }).circle(-36, -46, 6, { width: W }); yoyo(p, 10, 8, 1.25); }, troop: (p) => { spaceman(p, { front: [28, -86], back: [-18, -40], face: 'happy' }, () => hats.cap(p, 'red')); p.curve([28, -86, 46, -60, 44, -34], { width: 2 }); yoyo(p, 45, -22, 0.8); } },
  { item: (p) => p.at(20, 34, () => wormCannon(p), 0, 0.85), troop: wormCannon, size: 0.9 },
  { item: (p) => p.at(4, 28, () => boxCat(p), 0, 0.95), size: 0.95, troop: (p) => quantumCat(p) },
  { item: (p) => { pin(p, -24, 12, 0.95, -8); pin(p, 24, 12, 0.95, 10); planetPin(p, 0, -20); p.at(0, 20, () => star(p, 24)); p.dot(-5, 15, 2.2).dot(4, 14, 2.2).dot(0, 23, 2.2); }, troop: bowler },
  { item: (p) => p.at(0, 62, () => popper(p), 0, 0.85), troop: popper, size: 0.85 },
  { item: (p) => { p.at(0, 8, () => remoteShape(p, 0.75), 18); p.at(26, -62, () => zap(p), 24, 0.6); }, troop: remoteCrew, size: 0.95 },
];
/** The last upgrade: the button nobody labeled. */
export const pressedIt: Draw = (p) => {
  remoteCrew(p);
  p.circle(-60, -200, 21, { fill: 'red' }).curve([-67, -205, -60, -213, -53, -205, -60, -199, -60, -194], { ink: 'paper', width: 3.4 }).dot(-60, -187, 2.6, 'paper').line([-44, -184, -20, -160], { width: W });
};

export const UNIVERSE_SHOTS: (Draw | null)[] = [
  antiPebble,
  (p) => p.at(6, 6, () => hammer(p), 0, 0.7),
  (p) => p.at(0, 0, () => timeBomb(p), 0, 0.8),
  // The bag was full.
  (p) => p.blob([-20, 6, -16, -8, -2, -14, 12, -12, 20, 2, 10, 14, -10, 14], { fill: 'pink' }).dot(-6, 0, 2, 'yellow').dot(6, -4, 2.6, 'yellow').dot(4, 6, 2, 'yellow'),
  (p) => yoyo(p, 0, 0, 0.8),
  (p) => p.oval(0, 0, 13, 17, { fill: 'pink' }).arc(0, 0, 7, 30, 300, { ink: 'paper', width: 3 }),
  (p) => p.at(-10, 24, () => quantumCat(p), 0, 0.62),
  (p) => { star(p, 21); p.dot(-4, -4, 2).dot(4, -5, 2).dot(0, 3, 2); },
  (p) => popcorn(p, 0, 0, 1.4),
  (p) => p.at(0, 14, () => zap(p), 90, 0.9),
];
export const UNIVERSE_STRAIGHT = new Set([9]);

// ---------------------------------------------------------------- captains, head centered on 0,0 with radius 24

function robe(p: Pen, fill: 'paper' | 'main' | 'pink' | 'green' | 'red' | 'faint' = 'paper'): void {
  p.blob([-38, 56, -35, 40, -18, 33, 20, 33, 37, 40, 40, 56, 0, 60], { fill }).line([-12, 34, 1, 50, 14, 34], { width: W });
}
const eyes = (p: Pen, y = -3): void => { p.dot(-8, y, 2.8).dot(10, y, 2.8); };
const smile = (p: Pen, wide = 9): void => { p.arc(1, 9, wide, 15, 165, { width: W }, 6); };
const head = (p: Pen, rx = 24, ry = 25): void => { p.oval(0, 0, rx, ry); };

export const UNIVERSE_CAPTAINS: Draw[] = [
  // Nana Nope: arms crossed, tight bun, no.
  (p) => { robe(p, 'faint'); p.circle(4, -32, 11, { fill: 'main' }).blob([-26, 2, -28, -16, 0, -29, 28, -16, 27, 2, 16, -16, -14, -16], { fill: 'main' }); head(p); p.line([-15, -10, -4, -6], { width: 3 }).line([6, -6, 17, -10], { width: 3 }); eyes(p); p.arc(1, 16, 8, 200, 340, { width: W }, 5); p.blob([-30, 50, -10, 42, 24, 48, 22, 55, -8, 51, -28, 57], { width: W }); },
  // Big Thud: tiny head, no neck, everything near him leans in.
  (p) => { p.blob([-54, 58, -52, 30, -26, 16, 26, 16, 54, 30, 56, 58], { fill: 'pink' }); p.oval(0, 0, 21, 21); eyes(p); p.line([-7, 9, 10, 9], { width: W }).line([-16, -9, 16, -9], { width: 5 }); for (const [x, y, a] of [[-46, -8, 60], [48, -4, -60], [-32, -34, 130]]) p.at(x, y, () => p.rect(-5, -5, 10, 10, { fill: 'yellow', width: 2 }).line([0, 9, 0, 16], { width: 2 }), a - 90); },
  // Early Earl: pajamas, hair still in bed, watch on each arm.
  (p) => { robe(p, 'green'); head(p); p.shape([-23, -10, -34, -24, -16, -22, -18, -40, -2, -26, 10, -42, 12, -24, 30, -28, 23, -10, 0, -18], { fill: 'faint' }); eyes(p); smile(p, 10); p.circle(-29, 46, 8, { fill: 'yellow', width: W }).line([-29, 46, -29, 41], { width: 2 }).line([-29, 46, -25, 47], { width: 2 }).circle(31, 46, 8, { fill: 'yellow', width: W }).line([31, 46, 31, 41], { width: 2 }).line([31, 46, 27, 48], { width: 2 }); },
  // Mister Tidy: apron, headscarf, rubber gloves, one speck on him.
  (p) => { robe(p); p.shape([-15, 60, -13, 38, 15, 38, 17, 60], { fill: 'yellow', width: W }); head(p); p.blob([-27, -4, -22, -28, 0, -36, 23, -28, 28, -4, 14, -14, -14, -14], { fill: 'red' }).dot(-10, -24, 2.4, 'paper').dot(6, -27, 2.4, 'paper').dot(17, -18, 2.4, 'paper').blob([26, -10, 40, -16, 38, -4], { fill: 'red', width: W }); eyes(p); p.curve([-9, 7, 0, 4, 11, 7], { width: 5 }).line([-4, 14, 6, 14], { width: 2 }); },
  // Loopy Lou: hair in loops.
  (p) => { robe(p, 'pink'); for (const [x, y] of [[-24, -16], [-12, -28], [4, -32], [19, -25], [27, -11]]) p.circle(x, y, 10, { fill: 'yellow', width: W }); head(p); eyes(p); smile(p, 11); p.circle(-26, 14, 6, { fill: null, width: W }).circle(27, 14, 6, { fill: null, width: W }).curve([22, 44, 40, 30, 50, 10], { width: 2 }); yoyo(p, 50, 4, 0.4); },
  // Captain Detour: a hat with a hole. He looks out of the hole.
  (p) => { robe(p, 'main'); head(p); p.circle(-9, -3, 8, { fill: 'main' }).line([-17, -7, -24, -12], { width: 2 }).dot(10, -3, 2.8); smile(p); p.blob([-34, -14, -26, -34, 0, -42, 28, -34, 36, -14, 0, -20], { fill: 'green' }).oval(1, -28, 9, 7, { ink: 'pink', fill: 'paper' }).at(32, 44, () => p.oval(0, 0, 8, 13, { ink: 'pink', fill: 'main' })); },
  // Kevin, Maybe: a box, two ears, and one eye that might be there.
  (p) => { p.at(-14, 14, () => quantumCat(p, true), 0, 1.15); p.shape([-42, 10, 46, 10, 40, 58, -36, 58], { fill: 'yellow' }).line([-42, 10, -54, 24]).line([46, 10, 58, 22]).curve([-6, 27, 1, 19, 9, 27, 2, 35, 2, 41], { width: 3.4 }).dot(2, 49, 2.4); },
  // Gutter Gus: bowling shirt, big mustache, ball.
  (p) => { robe(p, 'red'); head(p, 25, 25); eyes(p); p.blob([-19, 6, -8, 2, 1, 6, 10, 2, 21, 6, 12, 15, 1, 10, -10, 15], { fill: 'main', width: 2 }); p.blob([-25, -8, -20, -28, 6, -34, 27, -18, 25, -8, 6, -20], { fill: 'main' }).circle(31, 46, 12, { fill: 'main' }); p.dot(28, 42, 1.8, 'paper').dot(34, 42, 1.8, 'paper').dot(31, 48, 1.8, 'paper'); pin(p, -28, 58, 0.5); },
  // Pop Corinne: hair of popcorn, striped hat.
  (p) => { robe(p); p.line([-26, 40, -28, 57], { ink: 'red', width: 5 }).line([28, 40, 30, 57], { ink: 'red', width: 5 }); for (const [x, y] of [[-26, -8], [-28, 6], [28, -8], [30, 6], [-20, 18], [23, 18]]) popcorn(p, x, y, 0.8); head(p); eyes(p); smile(p, 11); p.shape([-22, -18, -17, -42, 19, -42, 24, -18]).line([-9, -19, -7, -41], { ink: 'red', width: 6 }).line([11, -19, 10, -41], { ink: 'red', width: 6 }); popcorn(p, -8, -48, 0.7); popcorn(p, 9, -48, 0.7); },
  // Uncle Click: under a blanket, glasses, screen light, thumb ready.
  (p) => { p.blob([-46, 60, -42, 14, -28, -26, 0, -38, 30, -26, 44, 14, 48, 60], { fill: 'pink' }).line([-34, 30, -26, 38], { width: 2 }).line([32, 26, 26, 36], { width: 2 }); head(p, 21, 23); p.rect(-17, -10, 15, 12, { fill: 'yellow', width: W }).rect(4, -10, 15, 12, { fill: 'yellow', width: W }).line([-2, -5, 4, -5], { width: 2 }).line([-5, 11, 8, 11], { width: W }); p.at(20, 46, () => remoteShape(p, 0.24), 30); },
];
