/** Guy himself, and the small things that fly around the battlefield. */
import { face, hats, HEAD, stickman, type Face, type Pose } from './figures.ts';
import { WEAR } from './hats.ts';
import { doodle, type Doodle, type Ink, type Pen } from './pen.ts';
import { fishbowl, spaceRock } from './space-weapons.ts';

export type GuyPose = 'idle' | 'hit' | 'windup' | 'walk' | 'stride' | 'idleEmpty' | 'bend' | 'lift';

const POSES: Record<GuyPose, { pose: Pose; rock?: [number, number] }> = {
  idle: { pose: { front: [22, -56], back: [-15, -42], feet: [-12, 12], face: 'calm' }, rock: [25, -63] },
  windup: { pose: { front: [-12, -112], back: [16, -58], feet: [-16, 12], lean: -5, face: 'happy' }, rock: [-13, -121] },
  // Without a rock, for the retirement scene.
  walk: { pose: { front: [20, -50], back: [-20, -48], feet: [-20, 18], lean: 5, face: 'happy' } },
  stride: { pose: { front: [10, -42], back: [-10, -42], feet: [-5, 6], lean: 4, face: 'happy' } },
  idleEmpty: { pose: { front: [18, -44], back: [-15, -42], feet: [-12, 12], face: 'calm' } },
  bend: { pose: { front: [36, -14], back: [22, -20], feet: [-16, 10], lean: 22, face: 'calm' } },
  lift: { pose: { front: [14, -122], back: [-8, -120], feet: [-14, 14], lean: 2, face: 'happy' }, rock: [4, -132] },
  hit: { pose: { front: [40, -38], back: [-24, -62], feet: [-20, 16], lean: 13, face: 'angry' }, rock: [48, -34] },
};

const HAIR: ((pen: Pen) => void)[] = [
  () => {},
  (p) => { p.line([-6, -13, -9, -22]).line([0, -14, 0, -24]).line([6, -13, 9, -22]); },
  (p) => { p.blob([-15, 0, -16, -12, -6, -20, 8, -19, 15, -10, 4, -11, -8, -8], { fill: 'main' }); },
  (p) => { p.curve([-13, -6, -22, -4, -20, 6, -26, 10]).curve([-10, -11, -20, -14, -26, -6]); },
  (p) => { p.curve([-2, -14, -6, -24, 4, -26, 3, -19]); },
  (p) => { for (const [x, y] of [[-12, -9], [-5, -15], [4, -16], [11, -11]]) p.circle(x, y, 5.5, { fill: 'main' }); },
];
const HATS: ((pen: Pen) => void)[] = [
  () => {}, () => {}, () => {},
  hats.cap, hats.beanie, hats.topHat, hats.band,
];

export interface Looks {
  hair: number;
  hat: number;
  /** Something from the hat box, on top of all that. */
  wear?: string;
}

/** The first Guy has nothing on his head. His descendants roll for hair and a hat. */
export function looksOf(generation: number, seed: number): Looks {
  if (generation <= 1) return { hair: 0, hat: 0 };
  return { hair: Math.abs(seed) % HAIR.length, hat: Math.abs(Math.floor(seed / 97)) % HATS.length };
}

export function theRock(p: Pen): void {
  p.shape([-14, 4, -11, -9, -1, -14, 10, -10, 15, 1, 8, 11, -7, 12]);
  p.line([-1, -14, 1, -5, 15, 1], { width: 2 }).line([1, -5, -6, 5, -7, 12], { width: 2 });
}

const guys = new Map<string, Doodle>();
/** Hair and hat, on a head around 0,0. */
export const onHead = (p: Pen, looks: Looks): void => {
  const worn = WEAR[looks.wear ?? ''];
  // Hair that stands up would come out through the top.
  if (!worn || looks.hair === 2 || looks.hair === 3) HAIR[looks.hair](p);
  (worn ?? HATS[looks.hat])(p);
};

export function guyArt(looks: Looks, pose: GuyPose, inSpace = false): Doodle {
  const key = `${looks.hair}/${looks.hat}/${looks.wear ?? ''}/${pose}/${inSpace}`;
  let art = guys.get(key);
  if (!art) {
    const { pose: body, rock } = POSES[pose];
    art = doodle((p) => {
      stickman(p, { ...body, hero: true }, {
        hat: () => {
          p.at(HEAD.x + (body.lean ?? 3), HEAD.y, () => onHead(p, looks));
          if (inSpace) fishbowl(p, body.lean ?? 3);
        },
      });
      if (rock) p.at(rock[0], rock[1], () => (inSpace ? spaceRock(p) : theRock(p)), 0, 0.9);
    });
    guys.set(key, art);
  }
  return art;
}

function once(make: () => Doodle): () => Doodle {
  let art: Doodle | undefined;
  return () => (art ??= make());
}

export const rockArt = once(() => doodle(theRock));

/** Head and shoulders, for the family wall. */
export function portraitArt(looks: Looks, seed: number): Doodle {
  const moods: Face[] = ['calm', 'happy', 'angry', 'sleepy', 'worried'];
  return doodle((p) => {
    p.curve([-27, 40, -24, 24, -8, 19, 0, 17, 8, 19, 24, 24, 27, 40]);
    p.circle(0, 0, HEAD.r);
    face(p, moods[Math.abs(Math.floor(seed / 13)) % moods.length], 1, 1);
    onHead(p, looks);
  });
}

const crate = (p: Pen): void => {
  p.rect(-20, -17, 40, 34, { fill: 'yellow' }).line([-20, -17, 20, 17], { width: 2 }).line([20, -17, -20, 17], { width: 2 }).rect(-20, -17, 40, 34, { fill: null });
};
/** Something to hide behind. */
export const boxArt = once(() => doodle((p) => p.at(0, -17, () => crate(p))));
export const crateArt = once(() => doodle((p) => {
  p.line([-34, -62, -16, -17], { width: 1.8 }).line([34, -62, 16, -17], { width: 1.8 }).line([0, -62, 0, -17], { width: 1.8 });
  p.blob([-44, -58, -38, -86, 0, -100, 38, -86, 44, -58, 30, -66, 15, -58, 0, -66, -15, -58, -30, -66]);
  p.curve([-15, -60, -14, -84, 0, -98], { width: 2 }).curve([15, -60, 14, -84, 0, -98], { width: 2 });
  crate(p);
}));
const goose = (p: Pen): void => {
  p.line([-8, -14, -14, 0, -6, 0], { ink: 'main' }).line([8, -14, 14, -1, 22, 0], { ink: 'main' });
  p.blob([-36, -30, -44, -42, -26, -40, 4, -44, 26, -34, 22, -16, -4, -10, -28, -16]);
  p.blob([14, -34, 22, -58, 20, -76, 28, -84, 40, -78, 38, -66, 32, -56, 30, -30]);
  p.shape([38, -78, 56, -74, 39, -69], { fill: 'yellow' }).dot(31, -76, 2.2).line([26, -83, 34, -80], { width: 2 }).curve([-22, -30, -6, -24, 8, -30], { width: 2 });
};
/** One without luggage. */
export const plainGooseArt = once(() => doodle(goose));
export const gooseArt = once(() => doodle((p) => {
  p.at(-8, -58, () => crate(p), -8, 0.8);
  goose(p);
}));

export const starArt = once(() => doodle((p) => {
  const points: number[] = [];
  for (let i = 0; i < 10; i++) {
    const angle = (i / 10) * Math.PI * 2 - Math.PI / 2;
    const r = i % 2 ? 5 : 12;
    points.push(Math.cos(angle) * r, Math.sin(angle) * r);
  }
  p.shape(points, { fill: 'yellow', width: 2 });
}));
export const burstArt = once(() => doodle((p) => {
  const points: number[] = [];
  for (let i = 0; i < 22; i++) {
    const angle = (i / 22) * Math.PI * 2;
    const r = i % 2 ? 24 : 40 + (i % 3) * 5;
    points.push(Math.cos(angle) * r, Math.sin(angle) * r);
  }
  p.shape(points, { fill: 'yellow', width: 3 });
}));
export const poofArt = once(() => doodle((p) => {
  p.blob([-60, 0, -78, -22, -58, -46, -62, -78, -28, -84, -6, -106, 24, -92, 56, -90, 62, -58, 80, -34, 62, -2, 30, 6, 0, -2, -28, 8], { ink: 'gray' });
  p.curve([-40, -30, -30, -44, -14, -38], { ink: 'gray', width: 2 }).curve([10, -62, 26, -72, 38, -58], { ink: 'gray', width: 2 }).curve([18, -22, 32, -30, 44, -20], { ink: 'gray', width: 2 });
}));
export const flagArt = once(() => doodle((p) => {
  p.line([0, 0, 0, -62], { width: 3.4 }).blob([0, -62, 14, -67, 28, -60, 42, -65, 40, -40, 26, -36, 14, -42, 0, -37]);
}, 'red'));
/** What is on the flag, around 0, 0 and about 34 wide. */
const SIGN: Record<string, (p: Pen, fill: Ink) => void> = {
  rock: (p, fill) => { p.shape([-12, 9, -14, -6, -4, -15, 10, -12, 14, 2, 4, 13], { fill }).line([-4, -15, -1, -2, 14, 2], { width: 2 }).line([-1, -2, -12, 9], { width: 2 }); },
  fist: (p, fill) => { p.shape([0, -17, 4, -8, 13, -12, 10, -3, 18, 1, 9, 5, 12, 14, 3, 9, -3, 17, -5, 8, -15, 11, -10, 2, -18, -2, -9, -5, -12, -14, -3, -9], { fill }); },
  goose: (p, fill) => { p.blob([-17, 8, -14, -1, -2, 1, 3, -4, 2, -13, 8, -17, 14, -12, 10, -5, 12, 6, 2, 13, -10, 13], { fill }).line([13, -13, 20, -11], { width: 4 }).dot(8, -12, 1.8); },
  sandwich: (p, fill) => { p.shape([-17, 9, 0, -14, 17, 9], { fill }).line([-15, 13, 15, 13], { width: 4 }).line([-10, 3, 10, 3], { width: 2 }); },
  spoon: (p, fill) => { p.line([-15, 13, 4, -4], { width: 5 }).oval(9, -8, 9, 7, { fill }); },
  sock: (p, fill) => { p.shape([-9, -16, 5, -16, 5, 0, 16, 6, 14, 14, -2, 13, -9, 5], { fill }).line([-9, -10, 5, -10], { width: 3 }); },
  fish: (p, fill) => { p.blob([-8, 0, 2, -9, 15, 0, 2, 9], { fill }).shape([-6, 0, -18, -8, -18, 8], { fill }).dot(8, -2, 1.8); },
  smile: (p, fill) => { p.circle(0, 0, 15, { fill }).dot(-5, -4, 2.2).dot(6, -4, 2.2).curve([-7, 4, 0, 9, 8, 3], { width: 2.4 }); },
};
const flags = new Map<string, Doodle>();
const signs = new Map<string, Doodle>();
export function signArt(id: string): Doodle {
  const known = signs.get(id) ?? doodle((p) => SIGN[id](p, id === 'spoon' || id === 'rock' ? 'faint' : 'yellow'));
  signs.set(id, known);
  return known;
}
/** The flag that goes into the ground of a place you took: a sign on a big sheet. */
export function ourFlagArt(cloth: string, sign: string): Doodle {
  const key = `${cloth}/${sign}`;
  const known = flags.get(key) ?? doodle((p) => {
    p.line([0, 4, 0, -118], { width: 5 }).circle(0, -121, 4, { fill: 'yellow' });
    p.blob([1, -115, 24, -121, 48, -112, 74, -118, 71, -92, 73, -70, 48, -64, 24, -72, 1, -66], { fill: cloth as Ink });
    p.at(37, -92, () => SIGN[sign](p, cloth === 'paper' ? 'yellow' : 'paper'), 0, 1.08);
    p.blob([-13, 3, -9, -6, 0, -9, 10, -6, 14, 3, 0, 5], { fill: 'faint' });
  });
  flags.set(key, known);
  return known;
}
export const spoonGuyArt = once(() => doodle((p) => {
  stickman(p, { front: [26, -54], back: [14, -40], lean: 8, face: 'worried' });
  p.at(26, -54, () => p.line([-10, 6, 10, -8], { width: 3 }).oval(17, -13, 8, 5.5, { fill: 'paper' }));
}));

export type Cheer = 'stand' | 'cheer' | 'jump';
const CHEERS: Record<Cheer, Pose> = {
  stand: { front: [16, -42], back: [-16, -42], feet: [-9, 9], face: 'calm' },
  cheer: { front: [22, -112], back: [-22, -110], feet: [-12, 12], face: 'happy' },
  jump: { front: [26, -104], back: [-14, -118], feet: [-22, 20], lean: 4, face: 'happy' },
};
const cheerers = new Map<Cheer, Doodle>();
/** Someone on the Morale banner. */
export function cheererArt(mood: Cheer): Doodle {
  let art = cheerers.get(mood);
  if (!art) {
    art = doodle((p) => stickman(p, CHEERS[mood]), mood === 'stand' ? 'gray' : 'blue');
    cheerers.set(mood, art);
  }
  return art;
}

const goldStar = once(() => doodle((p) => {
  p.shape([0, -34, 9, -12, 33, -10, 14, 6, 21, 30, 0, 16, -21, 30, -14, 6, -33, -10, -9, -12], { fill: 'yellow' });
}));
const emptyStar = once(() => doodle((p) => {
  p.shape([0, -34, 9, -12, 33, -10, 14, 6, 21, 30, 0, 16, -21, 30, -14, 6, -33, -10, -9, -12], { ink: 'faint' });
}));
/** The star next to an achievement. */
export const stampArt = (done: boolean): Doodle => (done ? goldStar() : emptyStar());
