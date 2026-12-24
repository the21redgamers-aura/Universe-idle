/** The galaxy: 10 weapons, what they throw, and 10 captains. Same rules as weapons.ts. */
import { beast, face, hats, HEAD, stickman, type Pose } from './figures.ts';
import type { Pen } from './pen.ts';
import { fishbowl, spark } from './space-weapons.ts';
import type { WeaponArt } from './weapons.ts';

type Draw = (p: Pen) => void;
const W = 2.4;
const spaceman = (p: Pen, pose: Pose, hat: () => void = () => {}): void =>
  stickman(p, pose, { hat: () => { p.at(HEAD.x + (pose.lean ?? 3), HEAD.y, hat); fishbowl(p, pose.lean ?? 3); } });

export function star(p: Pen, r: number, fill: 'yellow' | 'paper' | 'red' = 'yellow', points = 5): void {
  const at: number[] = [];
  for (let i = 0; i < points * 2; i++) {
    const angle = (i / points) * Math.PI - Math.PI / 2;
    at.push(Math.cos(angle) * r * (i % 2 ? 0.45 : 1), Math.sin(angle) * r * (i % 2 ? 0.45 : 1));
  }
  p.shape(at, { fill, width: Math.min(3, r / 5 + 1) });
}

export function glowRock(p: Pen, size = 1): void {
  p.at(0, 0, () => {
    for (let i = 0; i < 8; i++) p.at(0, 0, () => p.line([20, 0, 26, 0], { ink: 'green', width: 2.4 }), i * 45 + 20);
    p.shape([-14, 4, -11, -9, -1, -14, 10, -10, 15, 1, 8, 11, -7, 12], { fill: 'green' }).line([-1, -14, 1, -5, 15, 1], { width: 2 }).line([1, -5, -6, 5, -7, 12], { width: 2 });
  }, 0, size);
}
const glowStick: Draw = (p) => {
  p.at(0, 0, () => p.blob([-34, -6, 26, -6, 33, 0, 26, 6, -34, 6], { fill: 'pink' }).line([-26, 0, 22, 0], { ink: 'yellow', width: 3 }).circle(-40, 0, 5, { width: W }), -32);
  spark(p, 34, -34, 0.9);
  spark(p, 12, -34, 0.6);
};
export const bubble = (p: Pen, x: number, y: number, r: number): void => { p.circle(x, y, r, { width: 2.2, fill: null }).arc(x, y, r * 0.66, 195, 255, { width: 2 }); };
const bubbleBlaster: Draw = (p) => {
  p.shape([-12, 6, -18, 30, -4, 30, 2, 8], { fill: 'main' }).blob([-34, -12, -6, -15, 16, -10, 16, 6, -8, 9, -34, 6], { fill: 'pink' });
  p.blob([-26, -14, -28, -32, -10, -34, -8, -15], { fill: 'green' }).rect(-24, -40, 12, 7, { fill: 'main' }).oval(24, -2, 6, 15, { fill: null }).line([16, -2, 18, -2], { width: 5 });
  bubble(p, 44, -8, 10); bubble(p, 40, -30, 6); bubble(p, 58, -26, 7);
};
const cloneVat: Draw = (p) => {
  p.rect(-34, -14, 68, 14, { fill: 'main' }).rect(-34, -122, 68, 14, { fill: 'main' });
  p.shape([-28, -108, 28, -108, 28, -14, -28, -14], { fill: 'green' });
  p.at(-2, -20, () => stickman(p, { front: [16, -70], back: [-16, -70], face: 'sleepy', feet: [-6, 8], lean: 0 }), 0, 0.8);
  bubble(p, -18, -96, 4); bubble(p, 19, -84, 5); bubble(p, 17, -36, 4);
  p.curve([34, -116, 52, -112, 50, -60, 54, -8, 34, -6], { width: 4 }).rect(44, -62, 14, 20, { fill: 'yellow' }).dot(51, -56, 2.4, 'red').line([47, -48, 55, -48], { width: 2 });
};
const robotDog: Draw = (p) => {
  p.line([-34, -46, -46, -62], { width: 3 }).circle(-48, -65, 4, { fill: 'red' });
  for (const x of [-26, -14, 14, 26]) p.line([x, -24, x + 3, -12, x, 0, x + 7, 0], { width: 4 });
  p.rect(-36, -48, 72, 26).line([-22, -48, -22, -22], { width: 2 }).line([20, -48, 20, -22], { width: 2 }).circle(0, -35, 6, { fill: 'yellow', width: W });
  p.rect(26, -78, 36, 30).rect(56, -64, 16, 14, { fill: 'faint' }).dot(71, -61, 3).circle(42, -67, 5, { width: W }).dot(43, -67, 2);
  p.shape([28, -78, 22, -94, 38, -78], { fill: 'main' }).line([58, -50, 60, -40, 66, -40, 66, -50], { ink: 'red', width: 3 }).line([28, -46, 58, -46], { ink: 'red', width: 5 });
};
const starSlingshot: Draw = (p) => {
  p.blob([-9, 0, -8, -44, -34, -84, -24, -92, 0, -60, 24, -92, 34, -84, 8, -44, 9, 0]).line([-14, 0, 14, 0], { width: 5 });
  p.curve([-28, -88, -52, -78, -66, -62], { ink: 'green', width: 4 }).curve([28, -88, -10, -70, -66, -58], { ink: 'green', width: 4 });
  p.at(-72, -62, () => star(p, 20));
  for (let i = 0; i < 5; i++) p.at(-72, -62, () => p.line([24, 0, 30, 0], { ink: 'yellow', width: W }), 80 + i * 50);
  p.rect(-10, -30, 20, 14, { fill: 'yellow', width: W }).dot(0, -23, 2.4);
};
const holeSwirl: Draw = (p) => {
  p.circle(0, 0, 21, { fill: 'paper', ink: 'gray' }).curve([-8, 2, -4, -7, 6, -6, 8, 3, 0, 7, -3, 2], { width: 2, ink: 'pink' });
  p.arc(0, 0, 28, 10, 150, { ink: 'pink', width: 3 }).arc(0, 0, 28, 190, 330, { ink: 'pink', width: 3 }).arc(0, 0, 35, 60, 130, { width: 2 }).arc(0, 0, 35, 240, 310, { width: 2 });
};
const holeNet: Draw = (p) => {
  p.line([-58, 44, -14, 8], { width: 6 }).oval(8, -12, 32, 30, { fill: null, width: 4 });
  for (const at of [-18, 0, 18]) p.line([8 + at, -38, 8 + at * 0.6, 12], { width: 1.8 }).line([-20, -12 + at, 36, -12 + at], { width: 1.8 });
  p.at(9, -12, () => holeSwirl(p), 0, 0.68);
};
const comet = (p: Pen, x: number, y: number, s = 1): void => {
  p.at(x, y, () => {
    p.blob([-10, -22, -60, -30, -40, -12, -84, -8, -48, 4, -70, 20, -10, 20], { fill: 'faint', width: W });
    p.blob([-24, 0, -18, -20, 4, -26, 24, -14, 28, 4, 14, 22, -10, 22]).line([-6, -14, 2, -6, -4, 2], { width: 2 }).line([12, -8, 18, 0], { width: 2 });
  }, 0, s);
};
const cowboy: Draw = (p) => {
  comet(p, 0, -26);
  p.at(0, -44, () => stickman(p, { front: [28, -76], back: [-24, -88], feet: [-22, 22], lean: -4, face: 'happy' }, { hat: () => {
    p.at(-4, -87, () => p.blob([-26, -8, -14, -12, -10, -28, 0, -24, 10, -28, 14, -12, 26, -10, 0, -5], { fill: 'yellow' }));
  } }), 0, 0.72);
  p.oval(34, -126, 18, 7, { fill: null, width: W }).line([20, -99, 26, -120], { width: 2 });
};
const deathRay: Draw = (p) => {
  p.line([-30, 0, -6, -34], { width: 5 }).line([18, 0, -2, -34], { width: 5 }).line([-6, 0, -4, -34], { width: 5 });
  p.at(-6, -52, () => {
    p.blob([-52, -18, -30, -26, 8, -22, 8, 22, -30, 26, -52, 18], { fill: 'main' }).rect(8, -14, 30, 28).oval(44, 0, 6, 21, { fill: 'yellow' });
    for (const x of [14, 22, 30]) p.line([x, -14, x, 14], { width: 2 });
    p.oval(-22, 0, 11, 9, { ink: 'paper', width: 2, fill: 'main' }).line([-27, 0, -17, 0], { ink: 'paper', width: 2 });
  }, -12);
  for (const [x, y, s] of [[58, -76, 0.9], [74, -92, 1.2], [94, -112, 1.5]]) p.at(x, y, () => p.line([-6, -6, 6, -6, -6, 6, 6, 6], { width: 2.6 }), -8, s);
};
/** A whisk the size of a building, and the galaxy it is whisking. */
const whisk = (p: Pen, dip: Draw): void => {
  p.at(0, 0, () => {
    dip(p);
    p.rect(-34, -186, 70, 34, { fill: 'red' }).rect(-14, -200, 28, 14, { fill: 'main' }).circle(-14, -169, 6, { fill: 'yellow', width: W }).line([4, -174, 26, -174], { width: 2 }).line([4, -165, 26, -165], { width: 2 });
    p.line([1, -152, 1, -118], { width: 7 });
    for (const w of [34, 20, 7]) p.oval(1, -72, w, 48, { fill: null, width: 3.4 });
    p.line([-34, -158, -52, -128, -44, -96], { width: 6 }).line([36, -158, 54, -146, 62, -164], { width: 6 });
  });
};
const spiral: Draw = (p) => {
  p.oval(0, -14, 66, 14, { fill: 'main' });
  p.curve([-52, -12, -20, -4, 26, -8, 40, -16, 12, -22, -16, -20, -20, -14, 0, -11], { ink: 'yellow', width: 3 });
  for (const [x, y] of [[-40, -18], [30, -21], [50, -13], [-6, -5]]) p.dot(x, y, 2, 'paper');
};
const bowlOfGalaxy: Draw = (p) => { p.shape([-74, -30, 76, -30, 48, 0, -46, 0]).oval(1, -30, 75, 12, { fill: 'main' }).curve([-52, -29, -10, -22, 40, -28, 20, -36, -10, -34], { ink: 'yellow', width: 3 }).dot(-36, -34, 2, 'paper').dot(48, -31, 2, 'paper'); };

export const GALAXY_WEAPONS: WeaponArt[] = [
  { item: (p) => glowRock(p, 1.3), troop: (p) => { spaceman(p, { front: [24, -56], face: 'happy' }); p.at(29, -62, () => glowRock(p, 0.9)); } },
  { item: glowStick, troop: (p) => { spaceman(p, { front: [24, -62], back: [-24, -76], face: 'happy' }, () => p.line([-14, -8, 14, -8], { ink: 'green', width: 4 })); p.at(30, -68, () => glowStick(p), -14, 0.7); } },
  { item: bubbleBlaster, troop: (p) => { p.at(30, -60, () => bubbleBlaster(p), -4, 0.7); spaceman(p, { front: [24, -52], back: [-14, -40], face: 'calm' }); } },
  { item: (p) => p.at(0, 34, () => cloneVat(p), 0, 0.72), troop: cloneVat, size: 0.85 },
  { item: (p) => p.at(-8, 34, () => robotDog(p), 0, 0.85), troop: robotDog, size: 0.95 },
  { item: starSlingshot, size: 0.95, troop: (p) => { p.at(-88, 0, () => spaceman(p, { front: [18, -56], back: [8, -60], lean: -6, face: 'worried' }), 0, 0.8); starSlingshot(p); } },
  { item: holeNet, troop: (p) => { spaceman(p, { front: [20, -60], back: [-6, -46], lean: -4, face: 'worried' }); p.at(44, -84, () => holeNet(p), 0, 0.95); } },
  { item: (p) => p.at(4, 40, () => cowboy(p), 0, 0.75), troop: cowboy, flies: true, size: 0.9 },
  { item: deathRay, size: 0.95, troop: (p) => { p.at(-66, 0, () => spaceman(p, { front: [22, -48], back: [-8, -70], face: 'sleepy' }), 0, 0.8); deathRay(p); } },
  { item: (p) => p.at(0, 80, () => whisk(p, spiral), 0, 0.9), size: 0.95, troop: (p) => whisk(p, bowlOfGalaxy) },
];
/** The last upgrade: somebody licked it. */
export const lickedWhisk: Draw = (p) => {
  whisk(p, bowlOfGalaxy);
  p.at(-88, 0, () => spaceman(p, { front: [30, -84], back: [-12, -44], face: 'happy' }), 0, 0.8);
  p.dot(-58, -72, 5, 'yellow').dot(-50, -66, 3, 'yellow');
};

export const GALAXY_SHOTS: (Draw | null)[] = [
  (p) => glowRock(p, 0.9),
  (p) => p.blob([-18, -4, 16, -4, 20, 0, 16, 4, -18, 4], { fill: 'pink' }),
  (p) => bubble(p, 0, 0, 14),
  // One more Guy.
  (p) => p.at(0, 28, () => stickman(p, { front: [26, -70], back: [-24, -76], feet: [-18, 18], lean: 6, face: 'happy' }), 0, 0.6),
  (p) => p.blob([-18, -8, -22, 0, -18, 8, -10, 5, 10, 5, 18, 8, 22, 0, 18, -8, 10, -5, -10, -5]),
  (p) => star(p, 20),
  (p) => p.at(0, 0, () => holeSwirl(p), 0, 0.62),
  (p) => comet(p, 0, 0, 0.6),
  (p) => { p.line([-9, -9, 9, -9, -9, 9, 9, 9], { width: 4.5 }); },
  (p) => p.blob([-20, 6, -14, -6, -4, -8, 2, -20, 8, -7, 18, 0, 12, 12, -2, 10, -12, 15], { fill: 'yellow' }).dot(-24, -10, 3.4, 'yellow').dot(20, -14, 2.6, 'yellow'),
];
export const GALAXY_STRAIGHT = new Set([7, 8]);

// ---------------------------------------------------------------- captains, head centered on 0,0 with radius 24

function suit(p: Pen, fill: 'paper' | 'main' | 'pink' | 'green' = 'paper'): void {
  p.blob([-38, 56, -35, 40, -18, 33, 20, 33, 37, 40, 40, 56, 0, 60], { fill }).oval(1, 31, 24, 6).at(18, 47, () => star(p, 7));
}
const eyes = (p: Pen, y = -3): void => { p.dot(-8, y, 2.8).dot(10, y, 2.8); };
const smile = (p: Pen, wide = 9): void => { p.arc(1, 9, wide, 15, 165, { width: W }, 6); };
const bowl = (p: Pen): void => { p.arc(0, -4, 38, 125, 415, { width: W }, 40).arc(0, -4, 31, 205, 245, { width: 2 }); };

export const GALAXY_CAPTAINS: Draw[] = [
  // Aunt Pebble: gray bun, big glasses, glowing brooch.
  (p) => { suit(p); p.circle(0, -34, 13, { fill: 'faint' }).blob([-27, 2, -28, -18, 0, -30, 28, -18, 27, 2, 18, -14, -16, -14], { fill: 'faint' }).oval(0, 0, 24, 25); p.circle(-9, -2, 9, { width: W }).circle(11, -2, 9, { width: W }); eyes(p, -2); smile(p, 10); p.at(-20, 46, () => glowRock(p, 0.5)); },
  // DJ Crackle: headphones, glow necklace.
  (p) => { suit(p, 'main'); p.oval(0, 0, 24, 25).arc(0, -4, 29, 190, 350, { width: 5 }).rect(-35, -10, 11, 20, { fill: 'pink' }).rect(25, -10, 11, 20, { fill: 'pink' }).line([-17, -6, -1, -6], { width: 6 }).line([4, -6, 20, -6], { width: 6 }); smile(p, 11); p.arc(1, 26, 22, 20, 160, { ink: 'green', width: 5 }, 12); },
  // Miss Suds: shower cap and a rubber duck.
  (p) => { suit(p, 'pink'); p.oval(0, 0, 24, 25); eyes(p); smile(p); p.blob([-27, -8, -34, -20, -24, -36, -6, -42, 14, -41, 30, -30, 32, -16, 25, -8, 0, -14], { fill: 'paper' }).dot(-14, -26, 3, 'green').dot(4, -31, 3, 'green').dot(20, -22, 3, 'green'); bubble(p, 38, -34, 8); bubble(p, 46, -16, 5); p.blob([-34, 38, -30, 26, -20, 30, -8, 26, -10, 40, -30, 44], { fill: 'yellow', width: W }).circle(-30, 23, 7, { fill: 'yellow', width: W }).dot(-32, 22, 1.6); },
  // Guy, Also: exactly Guy, with a name tag, and one more behind him.
  (p) => { p.at(30, 6, () => { p.oval(0, 0, 20, 21).dot(-4, -3, 2.4).dot(9, -3, 2.4).line([-2, 9, 8, 8], { width: W }); }); p.blob([-38, 56, -35, 40, -18, 33, 14, 33, 30, 40, 34, 56, 0, 60]); p.oval(-6, 0, 24, 25).dot(-10, -3, 2.8).dot(7, -3, 2.8).line([-8, 11, 5, 10], { width: W }); p.rect(-26, 38, 34, 17, { fill: 'yellow', width: 2 }).line([-21, 46, 3, 46], { width: 2 }); },
  // Biscuit.
  (p) => { p.rect(-30, 34, 60, 24).line([-30, 36, 30, 36], { ink: 'red', width: 6 }).circle(0, 45, 7, { fill: 'yellow', width: W }); p.shape([-28, -18, -36, -44, -10, -26], { fill: 'main' }).shape([28, -18, 36, -44, 10, -26], { fill: 'main' }).rect(-28, -26, 56, 46).rect(-15, 0, 30, 24, { fill: 'faint' }).rect(-6, 0, 12, 8, { fill: 'main' }).circle(-14, -11, 7, { width: W }).circle(14, -11, 7, { width: W }).dot(-13, -11, 3).dot(15, -11, 3).line([0, 8, 0, 14], { width: 2 }).line([-8, 16, 0, 14, 8, 16], { width: 2 }).blob([1, 17, 9, 17, 8, 29, 2, 28], { fill: 'red', width: 2 }); },
  // Twang: singed eyebrows, sunglasses, mittens.
  (p) => { suit(p); p.oval(0, 0, 24, 25); p.shape([-22, -12, -25, -34, -10, -22, -2, -40, 8, -22, 24, -34, 22, -12], { fill: 'red' }); p.blob([-21, -8, -2, -7, -4, 4, -17, 4], { fill: 'main' }).blob([4, -7, 23, -8, 19, 4, 6, 4], { fill: 'main' }).line([-2, -5, 4, -5]); smile(p); p.blob([-44, 40, -46, 18, -34, 14, -24, 22, -18, 18, -16, 26, -24, 40], { fill: 'pink' }); },
  // Uncle Gulp: the mustache is bending toward the net.
  (p) => { suit(p, 'main'); p.oval(0, 0, 27, 26); eyes(p, -5); p.blob([-20, 6, 0, 4, 18, 6, 32, 0, 42, -8, 36, 8, 18, 15, 0, 11, -14, 14], { fill: 'main', width: 2 }); p.line([-24, -22, 24, -24], { width: 5 }).blob([-20, -24, -16, -42, 18, -44, 22, -25], { fill: 'faint' }); p.at(48, -20, () => holeSwirl(p), 0, 0.42); },
  // Dusty Tail: hat, straw, frosty beard.
  (p) => { suit(p); p.oval(0, 0, 24, 25).blob([-24, 4, -12, 8, 0, 5, 14, 8, 25, 4, 20, 26, 8, 36, 0, 30, -8, 37, -19, 26], { fill: 'faint' }).line([-5, 14, 8, 13], { width: W }); eyes(p, -5); p.blob([-48, -14, -24, -18, -20, -46, -2, -40, 16, -46, 22, -18, 48, -16, 24, -8, -22, -8], { fill: 'yellow' }).line([-21, -21, 22, -21], { ink: 'red', width: 4 }); },
  // Professor Nap: nightcap over wild hair.
  (p) => { suit(p); for (const [x, y] of [[-26, -6], [-28, 6], [27, -6], [29, 6]]) p.circle(x, y, 9, { fill: 'faint', width: W }); p.oval(0, 0, 24, 25).line([-13, -2, -4, -2], { width: W }).line([5, -2, 14, -2], { width: W }).oval(1, 12, 4, 5, { width: W }); p.blob([-25, -12, -14, -34, 10, -44, 40, -38, 46, -18, 34, -28, 24, -12, 0, -18], { fill: 'pink' }).circle(47, -14, 6); p.line([48, -46, 58, -46, 48, -36, 58, -36], { width: W }); },
  // Chef Spiral: hat like a galaxy, star on his cheek.
  (p) => { suit(p); p.oval(0, 0, 25, 25); eyes(p); p.curve([-14, 7, -6, 10, 1, 6, 9, 10, 17, 6], { width: 4 }).arc(1, 13, 6, 15, 165, { width: W }, 4); p.at(-17, 10, () => star(p, 5)); p.rect(-20, -30, 41, 14).blob([-24, -30, -36, -44, -20, -60, 2, -64, 26, -58, 36, -42, 22, -30]).curve([-20, -44, -4, -36, 16, -42, 10, -52, -4, -50, -2, -45], { ink: 'yellow', width: 3 }); },
];
// Everyone but the clone, the dog and the cowboy keeps a fishbowl on.
for (const i of [1, 5]) { const inner = GALAXY_CAPTAINS[i]; GALAXY_CAPTAINS[i] = (p) => { inner(p); bowl(p); }; }

/** For the pictures of the starts. */
export const smallGuy = (p: Pen, x: number, y: number, s: number): void => { p.at(x, y, () => stickman(p, { front: [18, -48], face: 'happy' }, { hat: () => fishbowl(p) }), 0, s); };
export { beast, face, hats };
