/** What each level looks like. Territories are found by id, weapons and captains by level and position. */
import { CAPTAINS } from './captains.ts';
import { defenderArt, gregoryArt } from './defenders.ts';
import { doodle, gild, type Doodle, type Paper, type Pen } from './pen.ts';
import { SPACE_CAPTAINS } from './space.ts';
import { GALAXY_CAPTAINS, GALAXY_SHOTS, GALAXY_STRAIGHT, GALAXY_WEAPONS, lickedWhisk } from './galaxy.ts';
import { GALAXY_BACKDROP, GALAXY_DETAILS, GALAXY_HOME, GALAXY_LANDS, GALAXY_LINES, GALAXY_SPOTS } from './galaxy-places.ts';
import { pressedIt, UNIVERSE_CAPTAINS, UNIVERSE_SHOTS, UNIVERSE_STRAIGHT, UNIVERSE_WEAPONS } from './universe.ts';
import { UNIVERSE_BACKDROP, UNIVERSE_DETAILS, UNIVERSE_FLAGS, UNIVERSE_HOME, UNIVERSE_LANDS, UNIVERSE_LINES } from './universe-places.ts';
import { drawsItself, MULTIVERSE_CAPTAINS, MULTIVERSE_SHOTS, MULTIVERSE_STRAIGHT, MULTIVERSE_WEAPONS } from './multiverse.ts';
import { MULTIVERSE_BACKDROP, MULTIVERSE_DETAILS, MULTIVERSE_FLAGS, MULTIVERSE_HOME, MULTIVERSE_LANDS, MULTIVERSE_LINES } from './multiverse-places.ts';
import type { IconName } from './icons.ts';
import { crackerWithRock, SPACE_SHOTS, SPACE_WEAPONS, STRAIGHT_SHOTS } from './space-weapons.ts';
import { ORBITS, SPACE_BACKDROP, SPACE_DETAILS, SPACE_LANDS, WORLD_SPOTS } from './space-map.ts';
import { robot, WEAPON_ART, type WeaponArt } from './weapons.ts';
import { FLAG_SPOTS, LAND_DETAILS, LAND_MARKS, PENGUIN_EMPIRE, SEA_MARKS } from './world.ts';
import { COASTLINES, LANDS } from './world-shapes.ts';

type Draw = (p: Pen) => void;

export interface MapArt {
  title: string;
  /** Only there for the view. The class says how it is colored. */
  backdrop: { draw: Draw; look: string }[];
  orbits?: Draw;
  lands: Record<string, Draw>;
  details: Record<string, Draw>;
  /** Where the flag goes. */
  flags: Record<string, [number, number]>;
  /** How shaky the lines are: less for shapes with small bays. */
  wobble?: number;
  /** Where the level before this one is, and how big: the zoom starts there. */
  home?: [number, number, number];
}

interface LevelLook {
  /** Stars, craters and fishbowls. */
  space: boolean;
  /** Its own kind of paper. Without one, light or dark is up to the player. */
  paper: Paper | null;
  icon: IconName;
  medal: IconName;
  weapons: WeaponArt[];
  captains: Draw[];
  /** What a weapon throws: a drawing, or null for the weapon itself. */
  shot: (weapon: number) => Draw | null;
  /** Shots that do not tumble. */
  straight: Set<number>;
  /** The last weapon with its last upgrade. */
  finale: Draw;
  boss: () => Doodle;
  /** Who joins the party when everything is taken, by position in the conquest order. */
  party: number[];
  map: MapArt;
}

const KEVIN = 17;
const BOLT = 19;

const each = <T, R>(from: Record<string, T>, make: (value: T, id: string) => R): Record<string, R> =>
  Object.fromEntries(Object.entries(from).map(([id, value]) => [id, make(value, id)]));

const cannonball: Draw = (p) => { p.circle(0, 0, 8, { fill: 'main' }).arc(-1, -1, 5, 190, 260, { ink: 'paper', width: 1.6 }); };

const LOOKS: Record<string, LevelLook> = {
  earth: {
    space: false,
    paper: null,
    icon: 'earth',
    medal: 'medal',
    weapons: WEAPON_ART,
    captains: CAPTAINS,
    shot: (weapon) => (weapon <= 7 || weapon === 16 ? null : cannonball),
    straight: new Set(),
    finale: (p) => {
      robot(p);
      p.at(61, -122, () => p.shape([-9, 3, -6, -7, 3, -9, 9, 0, 4, 8, -5, 8]), 0, 0.9);
    },
    boss: gregoryArt,
    party: [2, 5, 6],
    map: {
      title: 'Map of the world',
      backdrop: [
        { draw: SEA_MARKS, look: 'sea' },
        ...COASTLINES.map((points) => ({ draw: (p: Pen) => void p.blob(points), look: 'coast' })),
        { draw: LAND_MARKS, look: 'marks' },
      ],
      lands: each({ ...LANDS, penguinEmpire: [PENGUIN_EMPIRE] }, (shapes): Draw => (p) => shapes.forEach((points) => p.blob(points))),
      details: LAND_DETAILS,
      flags: FLAG_SPOTS,
      wobble: 1,
    },
  },
  solar: {
    space: true,
    paper: 'space',
    icon: 'solar',
    medal: 'moonMedal',
    weapons: SPACE_WEAPONS,
    captains: SPACE_CAPTAINS.map((art) => (art === 'kevin' ? CAPTAINS[KEVIN] : art === 'bolt' ? CAPTAINS[BOLT] : art)),
    shot: (weapon) => SPACE_SHOTS[weapon],
    straight: STRAIGHT_SHOTS,
    finale: crackerWithRock,
    boss: () => defenderArt('pluto'),
    party: [0, 4, 8],
    map: {
      title: 'Map of the solar system',
      backdrop: SPACE_BACKDROP,
      orbits: ORBITS,
      lands: SPACE_LANDS,
      details: SPACE_DETAILS,
      flags: each(WORLD_SPOTS, ([x, y]): [number, number] => [x, y]),
    },
  },
  galaxy: {
    space: true,
    paper: 'galaxy',
    icon: 'galaxy',
    medal: 'starMedal',
    weapons: GALAXY_WEAPONS,
    captains: GALAXY_CAPTAINS,
    shot: (weapon) => GALAXY_SHOTS[weapon],
    straight: GALAXY_STRAIGHT,
    finale: lickedWhisk,
    boss: () => defenderArt('theMiddle'),
    party: [0, 4, 9],
    map: {
      title: 'Map of the galaxy',
      backdrop: GALAXY_BACKDROP,
      orbits: GALAXY_LINES,
      lands: GALAXY_LANDS,
      details: GALAXY_DETAILS,
      flags: each(GALAXY_SPOTS, ([x, y]): [number, number] => [x, y]),
      home: GALAXY_HOME,
    },
  },
  universe: {
    space: true,
    paper: 'universe',
    icon: 'universe',
    medal: 'cosmicMedal',
    weapons: UNIVERSE_WEAPONS,
    captains: UNIVERSE_CAPTAINS,
    shot: (weapon) => UNIVERSE_SHOTS[weapon],
    straight: UNIVERSE_STRAIGHT,
    finale: pressedIt,
    boss: () => defenderArt('landlordOffice'),
    party: [1, 6, 10],
    map: {
      title: 'Floor plan of the universe',
      backdrop: UNIVERSE_BACKDROP,
      orbits: UNIVERSE_LINES,
      lands: UNIVERSE_LANDS,
      details: UNIVERSE_DETAILS,
      flags: UNIVERSE_FLAGS,
      home: UNIVERSE_HOME,
    },
  },
  multiverse: {
    space: false,
    paper: 'multiverse',
    icon: 'multiverse',
    medal: 'goldSticker',
    weapons: MULTIVERSE_WEAPONS,
    captains: MULTIVERSE_CAPTAINS,
    shot: (weapon) => MULTIVERSE_SHOTS[weapon],
    straight: MULTIVERSE_STRAIGHT,
    finale: drawsItself,
    boss: () => defenderArt('pageOne'),
    party: [2, 4, 8],
    map: {
      title: 'Every page, all over the desk',
      backdrop: MULTIVERSE_BACKDROP,
      orbits: MULTIVERSE_LINES,
      lands: MULTIVERSE_LANDS,
      details: MULTIVERSE_DETAILS,
      flags: MULTIVERSE_FLAGS,
      home: MULTIVERSE_HOME,
    },
  },
};
export const lookOf = (levelId: string): LevelLook => LOOKS[levelId];

const cache = new Map<string, Doodle>();
function keep(key: string, make: () => Doodle): Doodle {
  let art = cache.get(key);
  if (!art) cache.set(key, (art = make()));
  return art;
}

export const weaponArt = (levelId: string, i: number, kind: 'item' | 'troop'): Doodle =>
  keep(`${levelId}-${i}-${kind}`, () => doodle(LOOKS[levelId].weapons[i][kind]));

export const captainArt = (levelId: string, i: number): Doodle =>
  keep(`${levelId}-captain-${i}`, () => doodle(LOOKS[levelId].captains[i]));

/** The same captain on foot: mostly head. The feet are at 0,0. */
export const captainOnFoot = (levelId: string, i: number): Doodle =>
  keep(`${levelId}-captain-${i}-foot`, () => doodle((p) => {
    p.line([-11, -26, -13, -3]).line([13, -26, 15, -3]).line([-13, -3, -4, -2], { width: 6 }).line([15, -3, 24, -2], { width: 6 });
    // A coat with a belt, so nobody is only a head.
    p.shape([-27, -46, 30, -46, 24, -14, -20, -14], { fill: 'main', width: 2.6 }).shape([-24, -30, 27, -30, 26, -24, -23, -24], { fill: 'yellow', width: 1.6 });
    p.at(0, -80, () => LOOKS[levelId].captains[i](p));
  }));

export const finaleArt = (levelId: string): Doodle => keep(`${levelId}-finale`, () => doodle(LOOKS[levelId].finale));

/** A golden weapon, and what it throws. */
export const goldenArt = (levelId: string, i: number, kind: 'troop' | 'shot'): Doodle =>
  keep(`${levelId}-${i}-${kind}-gold`, () => gild(kind === 'troop' ? weaponArt(levelId, i, 'troop') : projectileArt(levelId, i)));

export function projectileArt(levelId: string, weapon: number): Doodle {
  const draw = LOOKS[levelId].shot(weapon);
  return draw ? keep(`${levelId}-shot-${weapon}`, () => doodle(draw)) : weaponArt(levelId, weapon, 'item');
}

/** A team-up shows both weapons, a small one helping a big one. */
export function teamUpArt(levelId: string, older: number, newer: number): Doodle {
  return keep(`${levelId}-team-${older}-${newer}`, () => {
    const fitted = (p: Pen, i: number, x: number, y: number, size: number): void => {
      const [l, t, r, b] = weaponArt(levelId, i, 'item').box;
      const scale = size / Math.max(r - l, b - t);
      p.at(x - ((l + r) / 2) * scale, y - ((t + b) / 2) * scale, () => LOOKS[levelId].weapons[i].item(p), 0, scale);
    };
    return doodle((p) => {
      fitted(p, newer, 9, 4, 58);
      fitted(p, older, -22, -20, 32);
      p.line([-30, 16, -18, 16], { ink: 'green', width: 4 }).line([-24, 10, -24, 22], { ink: 'green', width: 4 });
    });
  });
}
