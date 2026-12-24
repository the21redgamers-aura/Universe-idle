/** Small drawings for buttons, upgrades and perks. */
import { hats, stickman } from './figures.ts';
import { doodle, type Doodle, type Pen } from './pen.ts';
import { GALAXY_ICONS } from './galaxy-places.ts';
import { MULTIVERSE_ICONS } from './multiverse.ts';
import { UNIVERSE_ICONS } from './universe-places.ts';
import { SPACE_ICONS } from './space.ts';
import { WEAPON_ART } from './weapons.ts';

const medal = (p: Pen): void => {
  p.shape([-14, -40, -4, -40, 4, -12, -4, -8], { fill: 'red' }).shape([14, -40, 4, -40, -4, -12, 4, -8], { fill: 'main' });
  p.circle(0, 8, 19, { fill: 'yellow' }).shape([-6, 13, -10, 4, -2, -1, 6, 0, 10, 7, 4, 15], { width: 2.4 });
};
const zzz = (p: Pen, x: number, y: number, s: number): void => { p.at(x, y, () => p.line([-6, -6, 6, -6, -6, 6, 6, 6]), -8, s); };
const map = (p: Pen, folds: number): void => {
  const w = 60 / folds;
  for (let i = 0; i < folds; i++) p.shape([-30 + i * w, i % 2 ? -18 : -24, -30 + (i + 1) * w, i % 2 ? -24 : -18, -30 + (i + 1) * w, i % 2 ? 18 : 24, -30 + i * w, i % 2 ? 24 : 18]);
  p.curve([-22, 10, -8, -2, 4, 6, 16, -8], { ink: 'red', width: 2.4 }).line([12, -12, 21, -4], { ink: 'red' }).line([21, -12, 12, -4], { ink: 'red' });
};

/** One for each challenge. */
const CHALLENGE_ICONS = {
  rockBottom: (p: Pen) => { p.line([-32, 26, 32, 26], { width: 4 }).at(0, 5, () => WEAPON_ART[0].item(p), 0, 1.7).line([-24, -28, -24, -10], { ink: 'red', width: 3 }).line([-30, -16, -24, -9, -18, -16], { ink: 'red', width: 3 }).line([24, -28, 24, -10], { ink: 'red', width: 3 }).line([18, -16, 24, -9, 30, -16], { ink: 'red', width: 3 }); },
  budgetCuts: (p: Pen) => { p.rect(-30, -14, 60, 30, { fill: 'green' }).circle(0, 1, 9, { fill: 'yellow' }).line([14, -26, 6, -8, 16, 4, 6, 28], { ink: 'paper', width: 6 }).line([14, -26, 6, -8, 16, 4, 6, 28], { ink: 'red', width: 2.4 }); },
  pacifist: (p: Pen) => { p.circle(0, 0, 33, { ink: 'red', width: 3.6 }).at(0, 27, () => stickman(p, { front: [14, -34], back: [-14, -34], face: 'happy' }), 0, 0.52).line([-23, -23, 23, 23], { ink: 'red', width: 3.6 }); },
  noCaptains: (p: Pen) => { p.at(-8, 28, () => stickman(p, { front: [22, -84], face: 'angry' }, { hat: () => p.at(3, -87, () => hats.helmet(p, 'main')) }), 0, 0.58).line([10, -14, 10, 26], { width: 3 }).rect(-8, -36, 40, 22, { fill: 'yellow' }); for (const [x, y] of [[0, -28], [0, -22]]) p.line([x, y, x + 24, y], { ink: 'red', width: 2.4 }); },
  speedBump: (p: Pen) => { for (const [x, y] of [[-30, 8], [-10, 8], [10, 8], [-20, -6], [0, -6], [-10, -20], [10, -20], [-30, -20], [20, -6]]) p.rect(x, y, 19, 13, { fill: 'red', width: 2.2 }); p.line([-34, 24, 34, 24], { width: 4 }); },
  gooseGovernment: (p: Pen) => { p.blob([-26, 14, -12, 2, 8, 4, 18, 14, 8, 26, -16, 26]).blob([8, 8, 8, -14, 18, -20, 22, -10, 18, 10]).dot(16, -13, 2.4).shape([21, -12, 33, -8, 21, -6], { fill: 'yellow' }).at(14, -10, () => hats.topHat(p), 0, 0.7).line([-6, 27, -6, 33]).line([4, 27, 4, 33]); },
};

/** The roads to late places, by id. */
const ROAD_ICONS = {
  shortcut: (p: Pen) => { p.shape([-8, -30, 8, -30, 8, 4, 28, 10, 28, 24, -10, 24], { fill: 'main' }).line([-10, 24, 28, 24], { width: 4 }).dot(-22, 18, 4).dot(-26, 4, 3).dot(22, -4, 3); },
  market: (p: Pen) => { p.rect(-24, -4, 48, 30).shape([-30, -4, -24, -26, 24, -26, 30, -4], { fill: 'red' }).line([-10, -26, -12, -4], { width: 2 }).line([10, -26, 12, -4], { width: 2 }).circle(-10, 10, 6, { fill: 'yellow' }).circle(8, 10, 6, { fill: 'yellow' }); },
  goose: (p: Pen) => { p.blob([-26, 12, -12, 0, 8, 2, 18, 12, 8, 24, -16, 24]).blob([8, 6, 8, -18, 18, -26, 24, -14, 18, 8]).dot(17, -17, 2.4).shape([23, -17, 35, -12, 22, -10], { fill: 'yellow' }).line([-6, 25, -6, 32]).line([4, 25, 4, 32]); },
  scenic: (p: Pen) => { p.circle(16, -16, 9, { fill: 'yellow' }).shape([-32, 24, -12, -14, 4, 24], { fill: 'green' }).shape([-8, 24, 12, 0, 32, 24], { fill: 'green' }); },
  gravel: (p: Pen) => { for (const [x, y, r] of [[-20, 14, 9], [0, 16, 8], [19, 13, 10], [-10, 0, 8], [9, -1, 9], [0, -16, 8]]) p.circle(x, y, r, { fill: 'faint' }); },
  gym: (p: Pen) => { p.line([-22, 0, 22, 0], { width: 5 }); for (const x of [-26, 18]) p.rect(x, -18, 8, 36, { fill: 'main' }); for (const x of [-33, 27]) p.rect(x, -11, 6, 22, { fill: 'main' }); },
};

const ICONS = {
  ...CHALLENGE_ICONS,
  ...ROAD_ICONS,
  medal,
  soundOn: (p: Pen) => { p.shape([-20, -7, -9, -7, 4, -19, 4, 19, -9, 7, -20, 7], { fill: 'main' }).arc(6, 0, 10, -50, 50).arc(6, 0, 19, -50, 50); },
  soundOff: (p: Pen) => { p.shape([-20, -7, -9, -7, 4, -19, 4, 19, -9, 7, -20, 7], { fill: 'faint' }).line([12, -9, 26, 9]).line([26, -9, 12, 9]); },
  hint: (p: Pen) => {
    p.blob([-13, -2, -15, -18, 0, -29, 15, -18, 13, -2, 7, 8, 7, 14, -7, 14, -7, 8], { fill: 'yellow' }).line([-7, 19, 7, 19]).line([-5, 24, 5, 24]).line([-4, 12, -5, -4, 0, -9, 5, -4, 4, 12], { width: 2 });
  },
  bigger: (p: Pen) => { for (const [x, y] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) p.line([x * 6, y * 6, x * 20, y * 20], { width: 3 }).line([x * 20, y * 9, x * 20, y * 20, x * 9, y * 20], { width: 3 }); },
  smaller: (p: Pen) => { for (const [x, y] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) p.line([x * 6, y * 6, x * 20, y * 20], { width: 3 }).line([x * 6, y * 17, x * 6, y * 6, x * 17, y * 6], { width: 3 }); },
  star: (p: Pen) => {
    const points: number[] = [];
    for (let i = 0; i < 10; i++) points.push(Math.cos(i * 0.628 - 1.571) * (i % 2 ? 8 : 19), Math.sin(i * 0.628 - 1.571) * (i % 2 ? 8 : 19));
    p.shape(points, { fill: 'yellow', width: 2.4 });
  },
  bonk: (p: Pen) => {
    p.at(4, 0, () => { const points: number[] = []; for (let i = 0; i < 16; i++) points.push(Math.cos(i * 0.3927) * (i % 2 ? 19 : 32), Math.sin(i * 0.3927) * (i % 2 ? 19 : 32)); p.shape(points, { fill: 'yellow', width: 2.4 }); });
    p.blob([-14, 12, -15, -4, -9, -13, 12, -13, 17, -4, 14, 12, 0, 15]).line([-7, -12, -6, 0], { width: 2 }).line([1, -13, 1, 0], { width: 2 }).line([9, -12, 8, 0], { width: 2 }).curve([-15, 3, -4, 5, 2, 1], { width: 2.4 });
  },
  army: (p: Pen) => {
    p.line([-20, 28, -20, -30], { width: 4 }).blob([-20, -30, 2, -36, 26, -28, 24, -4, 2, -8, -20, -2], { fill: 'yellow' });
    for (const x of [-8, 6, 20]) p.circle(x, 8, 5).line([x, 13, x, 22]).line([x, 22, x - 4, 29]).line([x, 22, x + 4, 29]);
  },
  nuke: (p: Pen) => { p.blob([-30, 20, -26, 2, 26, 2, 30, 20, 0, 26]).blob([-19, 4, -17, -14, 0, -20, 17, -14, 19, 4, 0, 9], { fill: 'red' }).curve([-9, -10, -3, -14, 4, -14], { ink: 'paper' }); },

  rockCollection: (p: Pen) => { for (const [x, y, s] of [[-15, 10, 1], [15, 11, 0.95], [0, -12, 1.05]]) p.at(x, y, () => WEAPON_ART[0].item(p), 0, s); },
  familyBusiness: (p: Pen) => { p.at(-15, 28, () => stickman(p, { front: [18, -50], face: 'happy' }, { hat: () => p.at(3, -87, () => hats.topHat(p)) }), 0, 0.52).at(16, 28, () => stickman(p, { front: [16, -46], face: 'happy' }), 0, 0.36); },
  loyalCaptains: (p: Pen) => { p.at(0, 26, () => stickman(p, { front: [10, -84], face: 'angry' }, { hat: () => p.at(3, -87, () => hats.helmet(p, 'main')) }), 0, 0.6); },
  biggerLadder: (p: Pen) => { p.line([-13, 30, -7, -32], { width: 4 }).line([13, 30, 7, -32], { width: 4 }); for (let i = 0; i < 6; i++) p.line([-12 + i, 22 - i * 10, 12 - i, 22 - i * 10]); },
  quartermaster: (p: Pen) => { p.rect(-20, -24, 40, 52).rect(-8, -30, 16, 10, { fill: 'main' }); for (const y of [-10, 3, 16]) p.line([-14, y, -11, y + 4, -6, y - 5], { ink: 'green' }).line([0, y, 14, y], { width: 2 }); },
  oldMaps: (p: Pen) => map(p, 3),
  olderMaps: (p: Pen) => { p.at(6, -7, () => map(p, 4), 8).at(-3, 5, () => map(p, 4), -5); },
  parachuteDiscount: (p: Pen) => { p.line([-28, -8, -7, 14], { width: 2 }).line([28, -8, 7, 14], { width: 2 }).blob([-32, -6, -26, -27, 0, -34, 26, -27, 32, -6, 16, -11, 0, -5, -16, -11], { fill: 'pink' }).rect(-10, 10, 20, 18, { fill: 'yellow' }).line([-10, 10, 10, 28], { width: 2 }); },
  bulkRocksCard: (p: Pen) => { p.rect(-31, -20, 62, 40, { fill: 'yellow' }).at(-15, 0, () => WEAPON_ART[0].item(p), 0, 0.75).line([4, -7, 24, -7]).line([4, 2, 24, 2]).line([4, 11, 16, 11]); },
  famousLastName: (p: Pen) => { p.blob([-34, 12, -30, -12, 0, -18, 30, -12, 34, 12, 0, 18], { fill: 'yellow' }).line([-9, -6, -16, -8, -20, 1, -14, 9, -8, 5, -8, 1, -13, 1]).line([-3, -7, -3, 5, 2, 8, 6, 4, 6, -7]).line([11, -8, 16, 0, 21, -8]).line([16, 0, 16, 9]); },
  statueOfGuy: (p: Pen) => { p.rect(-22, 14, 44, 16, { fill: 'faint' }).rect(-16, 6, 32, 8, { fill: 'faint' }).at(0, 6, () => { stickman(p, { front: [18, -96], feet: [-9, 9], face: 'happy' }); p.at(20, -106, () => WEAPON_ART[0].item(p)); }, 0, 0.42); },
  powerNap: (p: Pen) => { p.line([-32, 24, -32, -4], { width: 4 }).line([32, 24, 32, 6], { width: 4 }).blob([-32, 14, -14, 6, 32, 8, 32, 18, -32, 18], { fill: 'yellow' }).circle(-20, 0, 9); zzz(p, -4, -12, 0.7); zzz(p, 10, -24, 1); },
  gooseWhistle: (p: Pen) => { p.blob([-26, -6, -6, -8, 8, -14, 22, -4, 22, 12, 6, 20, -8, 10, -10, 4, -26, 5], { fill: 'yellow' }).circle(8, 3, 5, { fill: 'main' }).line([20, -16, 26, -24]).line([12, -20, 14, -29]).line([27, -8, 35, -11]); },
  hibernate: (p: Pen) => { p.blob([-32, 24, -34, 0, -16, -14, 12, -14, 30, 0, 32, 24], { fill: 'faint' }).at(-14, 6, () => { p.circle(-9, -11, 5, { fill: 'main' }).circle(9, -11, 5, { fill: 'main' }).circle(0, 0, 13).line([-7, -1, -2, -1], { width: 2 }).line([3, -1, 8, -1], { width: 2 }).dot(0, 4, 2.2); }); zzz(p, 12, -24, 0.8); zzz(p, 28, -34, 1.1); },
  rome: (p: Pen) => { p.shape([-34, -14, 0, -32, 34, -14]).rect(-32, 20, 64, 7); for (const x of [-26, -9, 8, 23]) p.rect(x - 2, -12, 7, 31); },
  mongolia: (p: Pen) => { p.blob([-32, 24, -32, 0, -22, -12, 0, -22, 22, -12, 32, 0, 32, 24, 0, 27]).line([-32, 0, 32, 0], { ink: 'red' }).shape([-8, 25, -8, 5, 8, 5, 8, 25], { fill: 'yellow' }).line([0, -22, 0, -32]).blob([0, -32, 12, -34, 12, -26, 0, -26], { fill: 'main', width: 2 }); },
  egypt: (p: Pen) => { p.shape([-34, 24, -4, -28, 26, 24]).shape([-4, -28, 26, 24, 36, 18, -4, -28], { fill: 'yellow' }).line([-24, 8, 16, 8], { width: 2 }).line([-15, -8, 7, -8], { width: 2 }).circle(26, -22, 7, { fill: 'yellow' }); },
  ...SPACE_ICONS,
  ...GALAXY_ICONS, ...UNIVERSE_ICONS, ...MULTIVERSE_ICONS,
} satisfies Record<string, (p: Pen) => void>;

export type IconName = keyof typeof ICONS;

const cache = new Map<string, Doodle>();
export function icon(name: IconName): Doodle {
  let art = cache.get(name);
  if (!art) cache.set(name, (art = doodle(ICONS[name])));
  return art;
}

export function hasIcon(name: string): name is IconName {
  return name in ICONS;
}

export const ALL_ICONS = Object.keys(ICONS) as IconName[];

const HAND_ICONS = { rock: 'handRock', paper: 'handPaper', scissors: 'handScissors' } as const;
/** What a guard throws, in red pen. */
export function handArt(hand: keyof typeof HAND_ICONS): Doodle {
  const key = `red-${hand}`;
  let art = cache.get(key);
  if (!art) cache.set(key, (art = doodle(ICONS[HAND_ICONS[hand]], 'red')));
  return art;
}
