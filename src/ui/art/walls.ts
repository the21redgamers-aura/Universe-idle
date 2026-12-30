/** The seven capital walls. About 110 wide and 170 tall, standing on y = 0. The weak spot can move anywhere on them. */
import { doodle, type Doodle, type Pen } from './pen.ts';
import { GALAXY_GAGS, GALAXY_WALLS } from './galaxy-places.ts';
import { MULTIVERSE_GAGS, MULTIVERSE_WALLS } from './multiverse-places.ts';
import { UNIVERSE_GAGS, UNIVERSE_WALLS } from './universe-places.ts';
import { SPACE_GAGS, SPACE_WALLS } from './space.ts';

export const WALL_WIDTH = 110;
export const WALL_HEIGHT = 170;

const WALLS: Record<string, (p: Pen) => void> = {
  ...SPACE_WALLS,
  ...GALAXY_WALLS, ...UNIVERSE_WALLS, ...MULTIVERSE_WALLS,
  france: (p) => {
    for (let row = 0; row < 6; row++) {
      const y = -14 - row * 25;
      p.at(row % 2 ? 4 : -4, y, () => {
        p.blob([-60, 0, -48, -12, 0, -14, 50, -12, 61, 0, 50, 11, 0, 13, -48, 11], { fill: 'yellow' });
        for (const x of [-38, -20, -2, 16, 34]) p.curve([x - 6, 7, x, -1, x + 8, -8], { width: 2.4 });
      }, row % 2 ? 2 : -2);
    }
    for (const x of [-30, 28]) p.at(x, -152, () => p.blob([-8, 6, -10, -22, 0, -30, 10, -22, 8, 6], { fill: 'yellow' }).line([-5, -8, 5, -13], { width: 2 }).line([-5, 0, 6, -5], { width: 2 }));
  },
  southAfrica: (p) => {
    p.shape([-66, 0, -56, -58, -52, -120, 50, -124, 56, -60, 68, 0]);
    for (const [x, h] of [[-40, 60], [-18, 78], [6, 70], [28, 84], [44, 50]]) p.line([x, -112, x + 3, -112 + h * 0.5, x - 2, -112 + h], { width: 2 });
    p.scribble(-54, -26, 104, 18, { ink: 'faint' }, 6);
    // It is not a table, but someone put a tablecloth on it.
    p.shape([-60, -120, 58, -126, 60, -108, 48, -98, 36, -110, 24, -98, 12, -110, 0, -98, -12, -110, -24, -98, -36, -109, -48, -97, -61, -106]).line([-54, -114, 54, -118], { ink: 'main', width: 2 });
    p.shape([-10, -125, -14, -146, 6, -146, 3, -126], { fill: 'yellow' }).circle(-4, -154, 8, { fill: 'pink' }).oval(30, -128, 14, 4).line([46, -127, 46, -146], { width: 2.4 });
  },
  china: (p) => {
    p.shape([-62, 0, -56, -112, 56, -112, 62, 0]);
    for (let row = 0; row < 7; row++) {
      const y = -16 * row - 10;
      p.line([-58, y, 58, y], { width: 1.8 });
      for (let x = -46 + (row % 2) * 12; x < 54; x += 24) p.line([x, y, x, y - 14], { width: 1.8 });
    }
    for (const x of [-60, -30, 0, 30]) p.rect(x + 2, -130, 20, 20);
    p.rect(-24, -160, 46, 32).shape([-38, -158, -20, -176, 18, -176, 36, -158], { fill: 'main' }).rect(-8, -150, 14, 14, { fill: 'yellow' });
  },
  unitedStates: (p) => {
    p.shape([-58, 0, -58, -104, 58, -104, 58, 0]).shape([-66, -104, -58, -126, 58, -126, 66, -104], { fill: 'main' });
    for (const x of [-44, -20, 4, 28]) p.shape([x, -105, x + 3, -125, x + 14, -125, x + 13, -105], { width: 1.6 });
    p.rect(-46, -86, 46, 34, { fill: 'yellow' }).line([-23, -86, -23, -52], { width: 2 }).line([-50, -50, 4, -50], { width: 6 });
    p.rect(14, -88, 34, 60).line([19, -78, 42, -78], { width: 2 }).line([19, -68, 38, -68], { width: 2 }).line([19, -58, 42, -58], { width: 2 }).circle(31, -40, 6, { width: 2 });
    p.line([-2, -126, -2, -138], { width: 5 }).blob([-28, -140, -22, -158, -2, -166, 20, -158, 26, -140], { fill: 'yellow' }).line([-30, -140, 28, -140], { ink: 'green', width: 5 }).blob([-28, -136, 26, -136, 22, -128, -24, -128], { fill: 'yellow' });
    p.line([-58, -30, 10, -30], { ink: 'faint', width: 3 }).line([-58, -16, 52, -16], { ink: 'faint', width: 3 });
  },
  argentina: (p) => {
    p.shape([-60, 0, -54, -60, 54, -60, 60, 0]).line([-30, -4, -26, -56], { width: 2 }).line([2, -4, 0, -56], { width: 2 }).line([32, -4, 27, -56], { width: 2 });
    p.blob([-44, -60, -48, -78, -36, -72, -30, -94, -18, -74, -6, -100, 4, -74, 16, -96, 24, -72, 38, -86, 44, -60], { fill: 'yellow', ink: 'main' });
    p.line([-62, -106, 62, -106], { width: 6 });
    for (let x = -50; x <= 52; x += 17) p.line([x, -104, x, -118], { width: 4 });
    p.line([-60, -120, 60, -120], { width: 5 }).line([-58, 0, -58, -120], { width: 6 }).line([58, 0, 58, -120], { width: 6 });
    p.blob([-46, -124, -48, -142, -26, -150, -6, -142, -8, -126], { fill: 'pink' }).oval(-34, -137, 5, 4, { width: 2 }).blob([4, -124, 8, -138, 44, -138, 48, -124], { fill: 'pink' }).line([14, -136, 12, -126], { width: 2 }).line([26, -137, 24, -126], { width: 2 }).line([38, -136, 37, -126], { width: 2 });
    p.curve([-20, -154, -26, -162, -16, -168, -22, -176], { ink: 'gray', width: 2.4 }).curve([24, -144, 18, -154, 28, -160, 22, -170], { ink: 'gray', width: 2.4 });
  },
  australia: (p) => {
    const stone = (x: number, y: number, w: number, h: number, bite: boolean): void => {
      p.blob([x - w, y, x - w * 0.9, y - h * 0.8, x, y - h, x + w * 0.9, y - h * 0.8, x + w, y, x, y + 3]);
      p.circle(x - w * 0.35, y - h * 0.66, 5, { fill: 'yellow', width: 2 }).dot(x - w * 0.32, y - h * 0.66, 2).circle(x + w * 0.35, y - h * 0.66, 5, { fill: 'yellow', width: 2 }).dot(x + w * 0.38, y - h * 0.66, 2);
      const teeth: number[] = [];
      const wide = w * 0.6;
      for (let i = 0; i <= 6; i++) teeth.push(x - wide + (i * wide) / 3, y - h * (i % 2 ? 0.14 : 0.36));
      p.line(teeth, { width: bite ? 3.4 : 2.4 });
    };
    stone(-32, -2, 30, 50, true);
    stone(30, -2, 32, 46, false);
    stone(-2, -48, 34, 46, true);
    stone(-42, -52, 20, 36, false);
    stone(42, -48, 22, 38, true);
    stone(-24, -92, 26, 40, false);
    stone(26, -90, 26, 42, true);
    stone(0, -130, 22, 34, true);
    p.at(40, -138, () => { p.oval(0, 0, 9, 8, { fill: 'main' }); for (const side of [-1, 1]) for (const a of [-8, 0, 8]) p.line([side * 7, a * 0.6, side * 16, a - 5, side * 20, a + 4], { width: 2 }); });
  },
  penguinEmpire: (p) => {
    p.shape([-62, 0, -60, -96, 60, -96, 62, 0]).rect(-66, -138, 34, 138).rect(32, -138, 34, 138);
    for (const x of [-66, -50, 32, 48]) p.rect(x, -150, 12, 14);
    p.blob([-16, 0, -17, -36, 0, -50, 17, -36, 16, 0], { fill: 'main' });
    for (const [x, y, w] of [[-26, -70, 22], [4, -64, 24], [-58, -30, 20], [38, -26, 20], [-56, -84, 18], [40, -80, 18], [-24, -24, 0]]) if (w) p.line([x, y, x + w, y], { width: 2, ink: 'faint' }).line([x + w * 0.5, y, x + w * 0.5, y + 14], { width: 2, ink: 'faint' });
    for (const x of [-52, -36, 38, 54]) p.shape([x - 4, -97 + (x < 0 ? 0 : 1), x + 4, -97, x, -78], { width: 2 });
    p.line([0, -96, 0, -160], { width: 4 }).shape([0, -160, 40, -154, 34, -142, 40, -130, 0, -126], { fill: 'main' });
    p.blob([8, -143, 18, -149, 28, -143, 18, -137], { ink: null }).shape([27, -143, 34, -148, 34, -138], { ink: null, fill: 'paper' });
  },
};

const cache = new Map<string, Doodle>();
export function wallArt(id: string): Doodle {
  let art = cache.get(id);
  if (!art) cache.set(id, (art = doodle(WALLS[id], 'red')));
  return art;
}

const rubble = new Map<string, Doodle>();
/** A lump of that wall, about 26 wide around 0,0, in one of the colors the wall is painted in. */
export function rubbleArt(id: string, which: number): Doodle {
  const paints = [...new Set(wallArt(id).shapes.filter((s) => s.closed && s.fill).map((s) => s.fill!))];
  // Mostly what walls are made of, now and then a bit of the pretty parts.
  const paint = which % 3 === 0 ? paints[(which / 3) % paints.length] : paints[0];
  const key = `${paint}/${which % 2}`;
  let art = rubble.get(key);
  if (!art) {
    const points = which % 2 ? [-13, 5, -9, -9, 4, -11, 13, -3, 9, 9, -4, 10] : [-14, 7, -13, -7, 12, -9, 14, 6];
    rubble.set(key, (art = doodle((p) => p.shape(points, { fill: paint }), 'red')));
  }
  return art;
}

/** One gag per wall: these pile up on it while it breaks. Each is about 30 wide, around 0,0. */
const GAGS: Record<string, (p: Pen) => void> = {
  ...SPACE_GAGS,
  ...GALAXY_GAGS, ...UNIVERSE_GAGS, ...MULTIVERSE_GAGS,
  // Someone is eating the wall.
  france: (p) => {
    p.blob([-17, -3, -14, -13, -6, -11, 0, -17, 7, -11, 15, -12, 17, -1, 12, 7, 15, 13, 5, 12, -1, 17, -7, 11, -15, 12, -12, 4], { fill: 'paper' });
    p.dot(-22, 15, 2).dot(21, 18, 2.4).dot(3, 25, 1.8);
  },
  // It is a table after all: forks.
  southAfrica: (p) => {
    p.line([0, 20, 0, -4], { width: 4, ink: 'gray' }).curve([-8, -20, -8, -6, 0, -3, 8, -6, 8, -20], { width: 3, ink: 'gray' }).line([0, -20, 0, -4], { width: 3, ink: 'gray' });
  },
  // Pandas live behind the bricks.
  china: (p) => {
    p.blob([-18, 0, -13, -13, 0, -16, 14, -12, 18, 1, 11, 13, -2, 15, -14, 11], { fill: 'main' });
    p.circle(-8, -9, 4, { fill: 'gray', ink: 'gray' }).circle(8, -9, 4, { fill: 'gray', ink: 'gray' }).circle(0, 0, 10, { fill: 'paper', ink: 'gray', width: 2 });
    p.oval(-4, -1, 2.6, 3.2, { fill: 'gray', ink: 'gray' }).oval(4, -1, 2.6, 3.2, { fill: 'gray', ink: 'gray' }).dot(0, 4, 1.6);
  },
  // Fries, everywhere.
  unitedStates: (p) => {
    p.shape([-12, 14, -14, -4, 14, -4, 12, 14], { fill: 'main' });
    for (const [x, h, t] of [[-10, 14, -3], [-4, 20, -1], [2, 16, 1], [8, 19, 3]]) p.shape([x - 2.5, -4, x - 2.5 + t, -4 - h, x + 2.5 + t, -4 - h, x + 2.5, -4], { fill: 'yellow', width: 2 });
  },
  // The grill gets hotter.
  argentina: (p) => {
    p.blob([-13, 15, -16, 0, -8, 4, -7, -12, 0, -4, 4, -20, 9, 0, 15, -4, 13, 15], { fill: 'yellow' }).curve([-5, 14, -5, 5, 1, 0, 5, 7, 5, 14], { width: 2 });
  },
  // Band-aids for a wall that bites.
  australia: (p) => {
    p.at(0, 0, () => {
      p.blob([-20, 0, -18, -7, 0, -7, 18, -7, 20, 0, 18, 7, 0, 7, -18, 7], { fill: 'pink', ink: 'gray', width: 2.2 }).rect(-7, -7, 14, 14, { ink: 'gray', width: 1.8 });
      for (const x of [-13, 13]) p.dot(x, -2.5, 1.2).dot(x, 2.5, 1.2);
    }, 28);
  },
  // Gregory kept his fish in there.
  penguinEmpire: (p) => {
    p.blob([-16, 0, -8, -9, 6, -9, 14, 0, 6, 8, -8, 8], { fill: 'paper', ink: 'blue' }).shape([13, 0, 23, -8, 23, 8], { fill: 'blue', ink: 'blue' }).dot(-9, -2, 1.8, 'blue').curve([-2, -7, 2, 0, -2, 6], { ink: 'blue', width: 1.8 });
  },
};

const gags = new Map<string, Doodle>();
export function gagArt(id: string): Doodle {
  let art = gags.get(id);
  if (!art) gags.set(id, (art = doodle(GAGS[id], 'red')));
  return art;
}
