/** The silly defenders of each territory, in red pen. They are drawn facing right and flipped on the battlefield. */
import { beast, face, hats, HEAD, stickman, type Pose } from './figures.ts';
import { doodle, type Doodle, type Pen } from './pen.ts';
import { GALAXY_DEFENDERS } from './galaxy-places.ts';
import { GUARDS, MULTIVERSE_DEFENDERS } from './multiverse-places.ts';
import { onHead, type Looks } from './scene.ts';
import { UNIVERSE_DEFENDERS } from './universe-places.ts';
import { SPACE_DEFENDERS, visitorArt } from './space.ts';

const shade = (hex: string, by: number): string => `#${[1, 3, 5].map((i) => Math.round(parseInt(hex.slice(i, i + 2), 16) * by).toString(16).padStart(2, '0')).join('')}`;
const person = (p: Pen, pose: Pose, hat?: () => void): void =>
  stickman(p, pose, hat && { hat: () => { p.at(HEAD.x + (pose.lean ?? 3), HEAD.y, hat); } });

function sheep(p: Pen, mood: 'calm' | 'angry' = 'calm'): void {
  beast(p, { body: [62, 38], legs: 22, neck: [6, -8], head: [13, 12], fluff: 8, face: mood }, () => {
    p.blob([-9, -8, -20, -10, -14, -1], { fill: 'main' }).blob([-8, -9, 0, -17, 9, -9, 0, -6]);
  });
}
function penguin(p: Pen, king = false): void {
  p.blob([-22, -8, -26, -40, -16, -72, 0, -80, 16, -72, 26, -40, 22, -8, 0, -2], { fill: 'main' });
  p.blob([-10, -9, -13, -36, -4, -54, 12, -54, 19, -36, 15, -9, 3, -5], { width: 1 });
  p.blob([-2, -58, 2, -72, 12, -71, 15, -60, 6, -55], { width: 1 }).dot(5, -65, 2.2).dot(12, -65, 2);
  p.shape([13, -63, 27, -59, 13, -55], { fill: 'yellow', width: 2 });
  p.blob([-22, -46, -36, -26, -30, -18, -20, -32], { fill: 'main' }).blob([22, -48, 35, -40, 36, -30, 22, -36], { fill: 'main' });
  p.blob([-14, -3, -2, -4, 0, 1, -14, 2], { fill: 'yellow', width: 2 }).blob([5, -3, 17, -4, 20, 1, 6, 2], { fill: 'yellow', width: 2 });
  if (king) {
    p.at(1, -68, () => hats.crown(p)).line([36, 0, 38, -70], { width: 4 });
    p.at(38, -82, () => p.blob([-15, 0, -4, -7, 9, 0, -4, 7], { fill: 'paper' }).shape([8, 0, 18, -7, 18, 7]).dot(-8, -1, 1.6), 0);
  }
}

const DEFENDERS: Record<string, (p: Pen) => void> = {
  ...SPACE_DEFENDERS,
  ...GALAXY_DEFENDERS, ...UNIVERSE_DEFENDERS, ...MULTIVERSE_DEFENDERS,
  // ---- Europe
  italy: (p) => {
    // A colander makes a fine helmet.
    person(p, { front: [22, -50], face: 'angry' }, () => { hats.helmet(p); for (const [x, y] of [[-8, -11], [0, -15], [8, -11], [-2, -9], [5, -8]]) p.dot(x, y, 1.3); });
    p.circle(33, -50, 21, { fill: 'yellow' }).circle(33, -50, 16, { width: 1.6 });
    for (const [x, y] of [[27, -56], [39, -57], [33, -43], [42, -45], [25, -44]]) p.circle(x, y, 3, { fill: 'main', width: 1 });
  },
  belgium: (p) => {
    person(p, { front: [22, -50], face: 'worried' });
    p.at(32, -50, () => { p.rect(-17, -21, 34, 42, { fill: 'yellow' }); for (const i of [-6, 6]) p.line([i, -21, i, 21], { width: 2 }); for (const j of [-10, 0, 10]) p.line([-17, j, 17, j], { width: 2 }); }, 5);
  },
  norway: (p) => {
    p.line([-34, 4, 40, 4, 48, -3], { width: 4 });
    person(p, { front: [24, -44], face: 'calm' }, () => hats.beanie(p));
    p.at(26, -48, () => p.blob([-16, 0, 0, -10, 18, 0, 0, 9]).shape([-14, 0, -26, -9, -24, 9]).dot(10, -2, 1.8).line([2, -7, -1, 0, 2, 6], { width: 1.6 }), -70);
  },
  france: (p) => {
    person(p, { front: [20, -50], face: 'angry' }, () => p.shape([-14, -7, -15, -24, 15, -24, 14, -7], { fill: 'faint' }).line([15, -19, 32, -21], { width: 4.5 }).line([-16, -7, 17, -7], { width: 3 }));
    p.blob([20, -26, 14, -40, 16, -58, 26, -74, 40, -78, 32, -64, 32, -42, 40, -28, 30, -24], { fill: 'yellow' });
    for (const [a, b, c, d] of [[15, -44, 32, -42], [16, -58, 33, -58], [24, -72, 36, -70], [19, -31, 34, -33]]) p.line([a, b, c, d], { width: 2 });
  },
  // ---- Africa
  egypt: (p) => beast(p, { body: [66, 30], legs: 40, neck: [14, 26], head: [15, 9], tail: 10, face: 'none' }, () => {
    p.blob([-6, -5, 4, -6, 3, 1, -4, 1], { fill: 'main', width: 2 }).blob([6, -6, 14, -5, 12, 1, 7, 1], { fill: 'main', width: 2 }).line([4, -4, 7, -4], { width: 2 }).line([4, 5, 12, 4], { width: 2 }).line([-9, -7, -12, -13]);
    p.blob([-58, 34, -48, 12, -36, 14, -30, 34, -44, 38]).curve([-52, 24, -46, 20, -40, 24], { width: 2 });
  }),
  kenya: (p) => beast(p, { body: [54, 28], legs: 42, neck: [16, 64], head: [15, 9], tail: 12, face: 'sleepy' }, () => {
    p.line([-7, -7, -8, -17]).dot(-8, -18, 3).line([0, -8, 0, -18]).dot(0, -19, 3);
    for (const [x, y] of [[-10, 16], [-7, 30], [-12, 42], [-10, 56], [-34, 72], [-20, 78], [-44, 80], [-27, 88]]) p.oval(x, y, 4, 3.4, { fill: 'main', width: 1 });
  }),
  madagascar: (p) => {
    p.curve([-10, -24, -34, -26, -40, -56, -26, -80, -14, -70], { width: 9 }).curve([-10, -24, -34, -26, -40, -56, -26, -80, -14, -70], { ink: 'paper', width: 3.4 });
    p.blob([-14, -4, -17, -30, -6, -46, 10, -46, 17, -28, 14, -4]).line([-8, 0, -14, 0]).line([8, 0, 16, 0]).curve([12, -36, 24, -40, 27, -52]).curve([-10, -36, -4, -28, 6, -26]);
    p.at(4, -58, () => { p.blob([-16, -8, -20, -22, -8, -15], { fill: 'main' }).blob([16, -8, 20, -22, 8, -15], { fill: 'main' }).oval(0, 0, 18, 15); for (const x of [-7, 8]) p.circle(x, -2, 6.5, { fill: 'main' }).circle(x, -2, 3, { fill: 'yellow', width: 1 }); p.dot(1, 6, 2.6); });
  },
  southAfrica: (p) => {
    p.blob([-12, 0, -13, -30, -8, -62, 8, -62, 12, -30, 12, 0]).curve([-12, -4, -30, -4, -38, -14]).line([-9, 0, -16, 0]).line([8, 0, 17, 0]).curve([-6, -48, 0, -36, 9, -40]).curve([8, -50, 14, -40, 4, -36]);
    p.at(3, -72, () => p.oval(0, 0, 15, 12).blob([-13, -6, -19, -12, -10, -13], { fill: 'main' }).blob([10, 0, 21, 3, 12, 8]).dot(21, 3, 2.4).oval(3, -3, 4.5, 3.6, { fill: 'main' }).dot(4, -3.4, 1.4, 'paper'));
  },
  // ---- Asia
  mongolia: (p) => beast(p, { body: [80, 46], legs: 18, neck: [10, -14], head: [18, 16], fluff: 10, tail: 16, face: 'calm' }, () => {
    p.curve([-10, -12, -24, -20, -18, -34], { width: 4 }).curve([10, -13, 24, -22, 16, -35], { width: 4 }).blob([-12, -10, -6, -20, 2, -12, 8, -20, 12, -10, 2, -5], { fill: 'main' });
  }),
  thailand: (p) => {
    person(p, { front: [24, -48], back: [14, -58], face: 'happy' }, () => p.blob([-15, -6, -11, -18, 0, -21, 12, -18, 16, -6]).line([-5, -22, 6, -22], { width: 4 }));
    p.blob([10, -52, 42, -52, 38, -36, 26, -31, 14, -36]).line([20, -31, 32, -31], { width: 4 });
    p.curve([14, -53, 18, -59, 22, -53, 26, -59, 30, -53, 34, -59, 38, -53], { width: 2.4 }).line([27, -56, 47, -80], { width: 2.4 }).line([32, -55, 53, -76], { width: 2.4 });
  },
  japan: (p) => {
    person(p, { front: [28, -62], back: [-14, -40], face: 'angry' }, () => p.shape([-15, -7, -14, -19, 15, -19, 16, -7], { fill: 'main' }).line([4, -7, 24, -6], { width: 4 }).line([-14, -12, 15, -12], { ink: 'yellow', width: 2.4 }));
    p.circle(34, -68, 14).line([34, -82, 34, -87], { width: 4 }).line([34, -68, 34, -77], { width: 2.4 }).line([34, -68, 40, -65], { width: 2.4 });
  },
  china: (p) => {
    p.blob([-28, -6, -30, -34, -16, -52, 14, -52, 28, -34, 28, -6, 0, 0]).oval(-16, -5, 12, 7, { fill: 'main' }).oval(18, -5, 12, 7, { fill: 'main' });
    p.curve([-22, -40, -4, -30, 14, -34], { width: 11 }).line([18, -72, 26, -12], { ink: 'green', width: 5 }).blob([20, -68, 34, -76, 38, -70], { ink: 'green', fill: 'green', width: 1 }).curve([22, -42, 16, -34, 10, -36], { width: 11 });
    p.at(0, -66, () => p.circle(-17, -15, 7.5, { fill: 'main' }).circle(17, -15, 7.5, { fill: 'main' }).oval(0, 0, 23, 19).oval(-8, -1, 6, 7, { fill: 'main', width: 1 }).oval(9, -1, 6, 7, { fill: 'main', width: 1 }).dot(-7, -2, 2, 'paper').dot(10, -2, 2, 'paper').dot(1, 6, 2.6).curve([-4, 10, 1, 13, 6, 10], { width: 2 }));
  },
  // ---- North America
  canada: (p) => beast(p, { body: [74, 40], legs: 38, neck: [12, 10], head: [19, 12], tail: 5, face: 'sleepy' }, () => {
    for (const side of [-1, 1]) p.at(-5, -9, () => p.blob([2, 0, 14, -8, 18, -26, 23, -14, 28, -30, 32, -14, 40, -24, 36, -4, 18, 4], { fill: 'yellow' }), 0, side * 0.9, 0.9);
    p.blob([-3, 11, 5, 11, 2, 24], { fill: 'main', width: 2 });
  }),
  mexico: (p) => {
    p.blob([-13, 0, -14, -50, -12, -80, 0, -90, 12, -80, 14, -50, 13, 0], { fill: 'green' }).curve([-13, -34, -28, -36, -28, -56], { ink: 'main', width: 13 }).curve([-13, -34, -28, -36, -28, -56], { ink: 'green', width: 7 }).curve([13, -40, 24, -42, 26, -50], { ink: 'main', width: 13 }).curve([13, -40, 24, -42, 26, -50], { ink: 'green', width: 7 });
    p.oval(3, -68, 10, 9, { ink: null }).at(0, -67, () => face(p, 'angry', 0, 0, 0.9)).blob([18, -36, 20, -62, 38, -74, 56, -60, 56, -36, 38, -42], { fill: 'yellow' }).curve([22, -60, 30, -72, 40, -78, 52, -68, 58, -58], { ink: 'green', width: 4 }).dot(34, -54).dot(44, -58).dot(40, -48).blob([-5, -89, 0, -99, 6, -90], { fill: 'pink', width: 2 });
  },
  jamaica: (p) => {
    person(p, { front: [22, -50], back: [-18, -40], face: 'happy' }, () => p.blob([-14, -4, -14, -16, 0, -20, 14, -12, 14, -5], { fill: 'main' }).line([-3, -3, 14, -3], { width: 6 }));
    p.circle(33, -48, 20).circle(33, -48, 9).arc(33, -48, 14.5, -25, 25, { width: 9 }).arc(33, -48, 14.5, 65, 115, { width: 9 }).arc(33, -48, 14.5, 155, 205, { width: 9 }).arc(33, -48, 14.5, 245, 295, { width: 9 });
  },
  unitedStates: (p) => {
    person(p, { front: [22, -52], back: [-16, -46], face: 'happy' }, () => p.blob([-15, -6, -13, -17, 0, -20, 14, -15, 16, -6], { fill: 'main' }).line([12, -7, 24, -6], { width: 4 }).arc(-1, 0, 16, 180, 240, { width: 2.4 }).curve([-13, 4, -4, 13, 6, 9], { width: 2.4 }));
    p.shape([20, -34, 17, -58, 45, -58, 42, -34], { fill: 'main' }).blob([14, -60, 18, -74, 32, -78, 46, -72, 48, -60], { fill: 'yellow' }).line([13, -60, 49, -60], { ink: 'green', width: 4 }).dot(26, -70, 1.4).dot(35, -72, 1.4).dot(31, -67, 1.4);
  },
  // ---- South America
  brazil: (p) => {
    person(p, { front: [28, -74], back: [-24, -70], feet: [-18, 18], face: 'angry' });
    for (const [x, y] of [[29, -77], [-25, -73]]) p.blob([x - 9, y + 6, x - 9, y - 7, x + 1, y - 12, x + 9, y - 6, x + 7, y + 7], { fill: 'yellow' });
    p.circle(36, -12, 12).shape([36, -18, 42, -13, 40, -7, 32, -7, 30, -13], { fill: 'main', width: 1 });
  },
  peru: (p) => beast(p, { body: [54, 32], legs: 28, neck: [8, 32], head: [13, 11], fluff: 8, face: 'calm' }, () => {
    p.blob([-10, -7, -12, -22, -4, -11], { fill: 'paper' }).blob([-9, -6, -4, -18, 6, -18, 10, -7, 0, -3], { fill: 'main' }).blob([-20, 24, -6, 20, 5, 25, 4, 32, -8, 28, -18, 32], { fill: 'yellow', width: 2 });
  }),
  chile: (p) => {
    person(p, { front: [24, -34], back: [-14, -44], face: 'worried' }, () => hats.beanie(p));
    p.line([24, -48, 27, 0]).curve([-8, -70, 4, -66, 13, -71], { ink: 'main', width: 9 }).curve([-6, -68, -30, -72, -44, -52, -62, -60, -76, -40], { ink: 'main', width: 9 }).curve([-8, -68, -30, -72, -44, -52, -62, -60, -75, -41], { ink: 'yellow', width: 4 });
  },
  argentina: (p) => {
    p.shape([-9, -62, 14, -62, 18, -28, -12, -28]);
    person(p, { front: [22, -48], face: 'happy' }, () => hats.chef(p));
    p.line([22, -30, 27, -88], { width: 4 }).line([18, -88, 36, -88]).line([18, -88, 18, -104]).line([27, -88, 27, -104]).line([36, -88, 36, -104]).blob([14, -98, 20, -108, 36, -107, 41, -98, 30, -92], { fill: 'pink' });
  },
  // ---- Oceania
  newZealand: (p) => sheep(p, 'angry'),
  fiji: (p) => {
    p.curve([-62, 0, -56, -40, -60, -88], { width: 6 }).curve([62, 0, 56, -40, 60, -88], { width: 6 });
    for (const x of [-60, 60]) for (const [dx, dy] of [[-22, -4], [-14, -18], [10, -20], [22, -6]]) p.curve([x, -88, x + dx * 0.6, -92 + dy, x + dx, -84 + dy * 0.4], { ink: 'green', width: 4 });
    p.at(-20, -46, () => { p.circle(0, 0, 13); face(p, 'sleepy', 1, 1); });
    p.curve([-8, -40, 14, -28, 40, -44]).blob([-57, -58, -30, -30, 0, -20, 30, -28, 57, -58, 30, -18, 0, -8, -30, -18], { fill: 'yellow' }).circle(20, -44, 6, { fill: 'green', width: 2 }).line([22, -49, 27, -60], { width: 2 });
  },
  tonga: (p) => {
    person(p, { front: [28, -58], back: [16, -56], face: 'happy' }, () => { for (const [x, y] of [[-10, -13], [0, -16], [10, -13]]) p.circle(x, y, 5, { fill: 'pink', width: 2 }); });
    p.blob([4, -58, 60, -58, 52, -50, 12, -50]).oval(24, -66, 13, 8, { fill: 'yellow' }).line([36, -69, 44, -73], { width: 5 }).circle(46, -65, 6, { fill: 'green' }).blob([10, -72, 16, -84, 28, -80, 30, -72], { fill: 'pink', width: 2 });
  },
  australia: (p) => {
    p.curve([-12, -22, -34, -8, -56, -4], { width: 9 }).blob([-18, -10, -20, -38, -4, -64, 12, -62, 18, -36, 12, -10, -4, -4]).line([-4, -4, 24, 0], { width: 7 }).blob([-2, -26, 14, -30, 14, -14, 0, -12], { width: 2 });
    p.at(8, -74, () => { p.blob([-8, -8, -16, -34, -3, -13], { fill: 'main' }).blob([-1, -11, 1, -36, 8, -11]).oval(3, 0, 16, 11); face(p, 'angry', 2, 0, 0.9); });
    for (const [x, y, sx, sy] of [[36, -58, 10, -54], [32, -40, 12, -46]]) p.line([sx, sy, x - 6, y], { width: 5 }).blob([x - 8, y + 7, x - 8, y - 7, x + 4, y - 10, x + 10, y, x + 3, y + 9], { fill: 'main' });
  },
  // ---- Antarctica
  penguinEmpire: (p) => penguin(p),
};

/** In the 3D looks everybody on the other side has a loud color of their own, so nobody mistakes them for your army. */
const RED_TEAM = ['#d8432f', '#e0632c', '#c93a55'];
const TEAMS: [Record<string, unknown>, string[]][] = [
  [SPACE_DEFENDERS, ['#86c93f', '#e8527f', '#f28a30', '#a65fe6']],
  [GALAXY_DEFENDERS, ['#f2703a', '#93d64a', '#f04d5e', '#f4b52f']],
  [UNIVERSE_DEFENDERS, ['#f05a4a', '#b9e04a', '#ff9340', '#d56bf0']],
];
function teamColor(id: string): string {
  const [all, colors] = TEAMS.find(([team]) => id in team) ?? [DEFENDERS, RED_TEAM];
  return colors[Object.keys(all).indexOf(id) % colors.length];
}
/** Bodies and legs in the color of their team, white eyes, black pupils. What they carry stays what it is. */
function inTeamColors(art: Doodle, color: string): Doodle {
  const dark = shade(color, 0.55);
  for (const shape of art.shapes) {
    if (shape.color || (shape.tag && shape.tag !== 'fur')) continue;
    const xs = shape.points.filter((_, i) => i % 2 === 0);
    const ys = shape.points.filter((_, i) => i % 2);
    const area = (Math.max(...xs) - Math.min(...xs)) * (Math.max(...ys) - Math.min(...ys));
    if (!shape.fill) { if (shape.ink === 'red') shape.color = shape.width >= 3 ? dark : '#2a1420'; }
    else if (shape.fill === 'paper') { if (area > 1300 || (shape.smooth && area > 650)) shape.color = color; else shape.color = '#fbfaf5'; }
    else if (shape.fill === 'red') shape.color = !shape.ink && area < 60 ? '#17101c' : dark;
  }
  return art;
}

const cache = new Map<string, Doodle>();
export function defenderArt(id: string): Doodle {
  let art = cache.get(id);
  if (!art) cache.set(id, (art = inTeamColors(doodle(DEFENDERS[id], 'red'), teamColor(id))));
  return art;
}
/** One of your own old Guys, on the page he guards. */
export function guardArt(id: string, looks: Looks): Doodle {
  const key = `${id}/${looks.hair}/${looks.hat}`;
  let art = cache.get(key);
  if (!art) cache.set(key, (art = doodle((p) => GUARDS[id](p, () => onHead(p, looks)), 'red')));
  return art;
}

/** The Blorbs who come back for a place they lost. */
export function invaderArt(): Doodle {
  let art = cache.get('invader');
  if (!art) cache.set('invader', (art = inTeamColors(visitorArt(), '#86c93f')));
  return art;
}

export function gregoryArt(): Doodle {
  let art = cache.get('gregory');
  if (!art) cache.set('gregory', (art = inTeamColors(doodle((p) => penguin(p, true), 'red'), RED_TEAM[0])));
  return art;
}
/** Someone from that place, but on your side now: in blue pen. */
export function friendArt(id: string): Doodle {
  const key = `friend-${id}`;
  let art = cache.get(key);
  if (!art) cache.set(key, (art = doodle(DEFENDERS[id])));
  return art;
}
