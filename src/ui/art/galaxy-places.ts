/** Who lives in the galaxy, their three walls, the map, and the small pictures. */
import { beast, face, hats, stickman } from './figures.ts';
import { glowRock, smallGuy, star } from './galaxy.ts';
import type { Pen } from './pen.ts';
import { spark } from './space-weapons.ts';

type Draw = (p: Pen) => void;
const W = 2.4;

/** One of the Neighbors: a very long neck, for looking over fences. */
const neighbor = (looksAway: boolean): Draw => (p) => {
  p.line([-9, -22, -10, 0, -3, 0], { width: 4 }).line([9, -22, 10, 0, 17, 0], { width: 4 });
  p.blob([-22, -22, -20, -44, 0, -52, 20, -44, 22, -22, 0, -16], { fill: 'pink' }).curve([0, -48, -5, -72, 3, -92], { width: 13 }).curve([0, -48, -5, -72, 3, -92], { ink: 'paper', width: 8 });
  p.oval(5, -103, 22, 16);
  if (looksAway) p.curve([-10, -110, 0, -114, 12, -111], { width: 2 }).curve([-6, -102, 4, -98, 14, -102], { width: 2 });
  else p.circle(-1, -106, 7, { width: W }).circle(14, -106, 7, { width: W }).dot(2, -106, 3).dot(17, -106, 3).line([4, -94, 13, -95], { width: 2 });
  for (const x of [-7, 17]) p.line([x, -117, x + (x > 0 ? 5 : -5), -128], { width: W }).circle(x + (x > 0 ? 6 : -6), -131, 3.4, { fill: 'main' });
};
const bunny: Draw = (p) => {
  const fluff: number[] = [];
  for (let i = 0; i < 22; i++) { const a = (i / 22) * Math.PI * 2; const r = i % 2 ? 31 : 24; fluff.push(Math.cos(a) * r * 1.1, -28 + Math.sin(a) * r * 0.92); }
  p.blob([-12, -48, -20, -84, -4, -82, -1, -50], { fill: 'faint' }).blob([4, -50, 8, -86, 22, -80, 15, -48], { fill: 'faint' }).blob(fluff, { fill: 'faint' });
  p.dot(4, -32, 3).dot(18, -32, 3).shape([8, -25, 15, -25, 11.5, -21], { fill: 'pink', width: 1.6 }).line([-14, -20, -26, -18], { width: 1.8 }).curve([6, -16, 11, -14, 17, -17], { width: 2 });
  p.oval(-10, -3, 11, 4, { fill: 'faint' }).oval(14, -3, 11, 4, { fill: 'faint' });
};
const noodling: Draw = (p) => {
  for (const [x, bend] of [[-26, -8], [-14, 6], [0, -6], [14, 7], [26, -4]]) p.curve([x * 0.8, -40, x + bend, -24, x - bend, -12, x + bend * 0.4, 0], { width: 5 }).curve([x * 0.8, -40, x + bend, -24, x - bend, -12, x + bend * 0.4, 0], { ink: 'yellow', width: 2 });
  p.blob([-32, -50, -28, -74, -8, -84, 14, -82, 32, -66, 32, -44, 14, -34, -16, -34], { fill: 'yellow' });
  for (const [x, y, w] of [[-18, -70, 22], [2, -78, 20], [-24, -48, 14]]) p.curve([x, y, x + w * 0.3, y - 6, x + w * 0.7, y + 4, x + w, y - 2], { width: 2 });
  p.at(6, -57, () => face(p, 'happy', 0, 0, 1.6)).circle(28, -84, 9, { fill: 'red' });
};
/** A goose that found a horn. */
const honker: Draw = (p) => {
  p.line([-6, -14, -6, 0, 4, 0], { ink: 'yellow', width: 4 }).line([10, -14, 10, 0, 20, 0], { ink: 'yellow', width: 4 });
  p.blob([-44, -36, -30, -46, 6, -46, 28, -34, 22, -14, -10, -10, -36, -20]).curve([-28, -36, -8, -24, 12, -30], { width: W });
  p.blob([8, -38, 12, -70, 14, -90, 30, -90, 30, -66, 28, -34], { width: 3 }).oval(24, -94, 15, 12).dot(28, -97, 2.8).line([20, -105, 32, -101], { width: 3 });
  p.shape([36, -98, 50, -98, 74, -112, 74, -76, 50, -90, 36, -90], { fill: 'yellow' });
  for (const [x1, y1, x2, y2] of [[80, -106, 90, -112], [82, -94, 94, -94], [80, -82, 90, -76]]) p.line([x1, y1, x2, y2], { width: W });
};
const snoozer: Draw = (p) => {
  p.blob([-66, 0, -64, -16, -30, -22, 34, -20, 62, -14, 64, 0], { fill: 'pink' });
  p.blob([-46, -20, -40, -48, -6, -56, 28, -50, 40, -22, 0, -14], { fill: 'faint' }).at(38, -36, () => { p.oval(0, 0, 20, 17).oval(-2, 0, 14, 11, { ink: null, fill: 'paper' }); p.blob([-9, -5, -1, -6, -2, 3, -9, 3], { fill: 'main', width: 1 }).blob([4, -6, 12, -5, 12, 3, 5, 3], { fill: 'main', width: 1 }).line([-6, 0, -3, 0], { ink: 'paper', width: 2 }).line([7, 0, 10, 0], { ink: 'paper', width: 2 }).oval(2, 7, 3, 2, { fill: 'main' }); });
  p.curve([10, -24, 30, -14, 50, -18], { width: 8 }).curve([10, -24, 30, -14, 50, -18], { ink: 'faint', width: 4 });
  for (const [x, y, s] of [[58, -66, 1], [74, -84, 1.4]]) p.at(x, y, () => p.line([-6, -6, 6, -6, -6, 6, 6, 6], { width: W }), -8, s);
};
const wiggler: Draw = (p) => {
  p.curve([-6, 0, 18, -16, -20, -34, 16, -54, 0, -74], { width: 27 }).curve([-6, 0, 18, -16, -20, -34, 16, -54, 0, -74], { ink: 'pink', width: 21 });
  p.circle(2, -84, 19, { fill: 'pink' }).blob([-16, -92, 0, -96, 2, -82, -12, -80], { fill: 'main' }).blob([4, -94, 21, -92, 18, -80, 6, -82], { fill: 'main' }).arc(3, -76, 7, 15, 165, { width: W });
  p.curve([12, -58, 34, -66, 30, -90, 40, -104], { width: 4 }).curve([-10, -56, -32, -54, -34, -34, -46, -30], { width: 4 }).line([40, -104, 44, -114], { width: 4 });
  for (const [x, y] of [[-34, -88], [52, -62]]) p.line([x, y, x, y - 18, x + 10, y - 21, x + 10, y - 4], { width: W }).dot(x - 3, y, 4).dot(x + 7, y - 4, 4);
};
const prickle: Draw = (p) => {
  p.line([-10, -8, -12, 0, -4, 0], { width: 4 }).line([10, -8, 12, 0, 20, 0], { width: 4 });
  p.blob([-19, -8, -22, -56, -18, -94, 0, -104, 18, -94, 22, -56, 19, -8, 0, -4], { fill: 'green' });
  p.blob([-20, -44, -40, -46, -46, -74, -36, -78, -32, -58, -19, -58], { fill: 'green' }).blob([20, -36, 42, -40, 48, -66, 38, -70, 33, -50, 20, -50], { fill: 'green' });
  for (const [x, y] of [[-12, -30], [12, -24], [-8, -92], [12, -88], [-14, -50], [14, -60]]) p.line([x - 3, y - 4, x, y, x + 3, y - 4], { width: 1.8 });
  p.at(-1, -70, () => face(p, 'happy', 0, 0, 1.4)).at(2, -100, () => { for (const a of [0, 72, 144, 216, 288]) p.at(0, -4, () => p.oval(6, 0, 5, 3.4, { fill: 'pink', width: 1.8 }), a); p.dot(0, -4, 3, 'yellow'); });
};
/** Everyone here is a librarian. */
const shusher: Draw = (p) => {
  p.line([-8, -14, -8, 0, 0, 0], { width: 4 }).line([10, -14, 10, 0, 18, 0], { width: 4 });
  p.blob([-26, -12, -24, -54, 0, -66, 26, -54, 28, -12, 0, -8], { fill: 'faint' }).shape([-10, -60, 2, -46, 14, -60, 2, -34], { fill: 'main', width: 2 });
  p.oval(2, -82, 26, 22).circle(0, -111, 9, { fill: 'main' }).blob([-24, -88, -18, -104, 2, -108, 22, -104, 28, -88, 2, -98], { fill: 'main' });
  p.circle(-6, -83, 8, { width: W }).circle(14, -83, 8, { width: W }).line([2, -84, 6, -84], { width: 2 }).dot(-5, -82, 2.4).dot(15, -82, 2.4).circle(8, -69, 3, { width: 2 });
  p.curve([24, -46, 40, -50, 20, -66], { width: 4 }).line([18, -78, 12, -64], { width: 5 });
};
const blub: Draw = (p) => {
  p.line([-12, -16, -14, 0, -6, 0], { width: 4 }).line([12, -16, 14, 0, 22, 0], { width: 4 });
  p.arc(0, -52, 38, -62, 242, { width: 3 }).blob([-36, -56, -18, -52, 0, -57, 18, -52, 37, -56, 32, -30, 14, -16, -14, -16, -32, -30], { fill: 'blue', ink: null });
  p.oval(0, -87, 19, 5, { fill: null });
  p.at(2, -42, () => p.blob([-20, 0, -4, -13, 14, -9, 20, 0, 14, 9, -4, 12], { fill: 'yellow' }).shape([-18, 0, -30, -10, -28, 10], { fill: 'yellow' }).circle(10, -3, 5, { width: 2 }).dot(11.5, -3, 2.4).line([14, 5, 19, 3], { width: 2 }));
  p.curve([36, -44, 48, -52, 46, -66], { width: 4 }).curve([-36, -44, -48, -36, -50, -26], { width: 4 });
};
const squeak: Draw = (p) => {
  p.curve([-24, -12, -48, -6, -52, -26, -66, -24], { width: W });
  p.blob([-26, -4, -28, -30, -6, -46, 16, -40, 24, -20, 20, -3, 0, 0], { fill: 'faint' }).circle(-4, -70, 14, { fill: 'pink' }).circle(26, -70, 14, { fill: 'pink' });
  p.blob([-10, -48, -2, -66, 18, -66, 30, -54, 44, -46, 28, -38, 6, -36], { fill: 'faint' }).dot(12, -54, 2.8).dot(24, -54, 2.8).dot(44, -46, 3.4).line([34, -42, 46, -36], { width: 1.8 }).line([32, -40, 42, -30], { width: 1.8 });
  p.shape([18, -4, 56, -8, 56, -30, 22, -18], { fill: 'yellow' }).circle(44, -16, 4, { width: 2 }).circle(32, -11, 3, { width: 2 }).line([10, -28, 24, -18], { width: 4 });
};
/** Been near the hole too long. */
const stretchy: Draw = (p) => {
  p.curve([0, -46, -8, -20, -14, 0], { width: 3 }).curve([0, -46, 10, -20, 12, 0], { width: 3 }).line([-14, 0, -4, 0]).line([12, 0, 24, 0]);
  p.curve([0, -46, -4, -76, 3, -106, 0, -132], { width: 3 }).oval(3, -150, 11, 21).dot(1, -156, 2).dot(9, -156, 2).oval(5, -141, 2.4, 5, { width: 2 });
  p.curve([1, -116, 24, -92, 28, -50, 52, -28], { width: 3 }).curve([1, -116, -24, -96, -26, -54, -48, -20], { width: 3 });
  p.curve([-10, -100, 4, -96, 14, -101], { ink: 'green', width: 7 }).curve([10, -99, 20, -78, 16, -58], { ink: 'green', width: 5 });
};
/** Very old, very tired, very large. */
const maurice: Draw = (p) => {
  p.blob([-96, -30, -118, -62, -96, -54, -84, -72, -82, -44, -60, -30], { fill: 'faint' });
  p.blob([-82, -14, -76, -48, -30, -72, 34, -74, 78, -52, 88, -22, 60, -4, -40, -2], { fill: 'faint' }).blob([-20, -4, 10, -14, 50, -18, 87, -24, 74, -8, 40, -2], { width: W });
  for (const x of [14, 28, 42, 56]) p.curve([x, -4, x + 3, -9, x + 6, -13], { width: 1.8 });
  p.line([46, -42, 60, -41], { width: 3.4 }).line([42, -52, 60, -54], { ink: 'main', width: 5 }).curve([48, -36, 54, -33, 60, -35], { width: 2 }).curve([64, -28, 74, -26, 84, -30], { width: W });
  p.blob([-2, -8, -14, 8, 14, 2, 18, -12], { fill: 'faint' });
  p.blob([-6, -72, 4, -96, 34, -104, 62, -92, 72, -70, 52, -66, 24, -78], { fill: 'pink' }).circle(-10, -70, 8).curve([14, -84, 32, -90, 52, -80], { width: 2 });
  p.at(100, -84, () => p.line([-8, -8, 8, -8, -8, 8, 8, 8]), -8, 1).at(118, -108, () => p.line([-8, -8, 8, -8, -8, 8, 8, 8]), -8, 1.3);
};

export const GALAXY_DEFENDERS: Record<string, Draw> = {
  nextDoor: neighbor(false), dustLane: bunny, soupNebula: noodling, trafficJam: honker, pillowNebula: snoozer, planetDisco: wiggler,
  twoSunDesert: prickle, quietPlanet: shusher, planetPuddle: blub, cheeseMoons: squeak, holeParking: stretchy, theMiddle: maurice,
};
export const neighborBack: Draw = neighbor(true);

export const GALAXY_WALLS: Record<string, Draw> = {
  // It has been red since the dinosaurs.
  trafficJam: (p) => {
    p.rect(-9, -36, 18, 36, { fill: 'main' }).line([-30, 0, 30, 0], { width: 5 }).blob([-36, -40, -38, -166, 0, -172, 38, -166, 36, -40, 0, -36], { fill: 'faint' });
    p.circle(0, -140, 19, { fill: 'red' }).circle(0, -101, 19, { fill: 'paper' }).circle(0, -62, 19, { fill: 'paper' }).at(-3, -140, () => face(p, 'angry', 0, 0, 1.3));
    for (const y of [-148, -109, -70]) for (const s of [-1, 1]) p.line([s * 38, y - 12, s * 52, y - 4, s * 38, y + 8], { width: 3 });
    p.curve([-34, -170, -46, -186, -60, -176], { width: 2 }).curve([-34, -166, -52, -168, -58, -154], { width: 2 });
  },
  quietPlanet: (p) => {
    // Shelves and shelves, and one very long finger.
    p.rect(-58, -168, 116, 168);
    for (let row = 0; row < 4; row++) {
      const y = -8 - row * 40;
      p.line([-56, y, 56, y], { width: 4 });
      let x = -52;
      for (let i = 0; x < 44; i++) {
        const w = 9 + ((i * 7 + row * 5) % 6);
        const h = 24 + ((i * 5 + row * 3) % 9);
        p.rect(x, y - h, w, h, { fill: (['pink', 'yellow', 'faint', 'green', 'main'] as const)[(i * 2 + row) % 5], width: 2 });
        x += w + 1;
      }
    }
    p.at(4, -86, () => p.rect(-40, -20, 78, 38, { fill: 'paper' }).line([-19, -9, -28, -11, -31, -5, -21, 0, -20, 5, -31, 7], { width: 3 }).line([-11, -11, -11, 7], { width: 3 }).line([-11, -1, -2, -2], { width: 3 }).line([-2, -11, -2, 7], { width: 3 }).line([7, -11, 7, 7], { width: 3 }).line([7, -1, 16, -2], { width: 3 }).line([16, -11, 16, 7], { width: 3 }).line([26, -11, 26, 0], { width: 3 }).dot(26, 7, 2.4), -4);
  },
  theMiddle: (p) => {
    p.blob([-64, 0, -70, -60, -58, -128, -20, -158, 24, -160, 58, -130, 70, -62, 64, 0, 0, 4], { fill: 'pink' });
    for (const [y, w] of [[-126, 54], [-92, 64], [-58, 67], [-24, 66]]) p.curve([-w, y, -w / 2, y + 7, 0, y - 2, w / 2, y + 7, w, y], { width: 2 });
    for (const x of [-34, 0, 34]) p.curve([x, -152, x + 5, -100, x - 4, -50, x, -2], { width: 2 });
    for (const [x, y] of [[-17, -106], [17, -74], [-50, -74], [50, -106], [-17, -40], [50, -40]]) p.at(x, y, () => star(p, 9));
    p.at(17, -108, () => p.blob([-12, -11, 12, -12, 12, 11, -11, 12], { fill: 'green', width: W }).line([-15, -6, -8, -6], { width: 2 }).line([8, 6, 15, 7], { width: 2 }), 8);
    for (let x = -58; x < 62; x += 14) p.line([x, 2, x - 2, 11], { width: W });
  },
};
export const GALAXY_GAGS: Record<string, Draw> = {
  // A parking ticket.
  trafficJam: (p) => { p.at(0, 0, () => p.rect(-12, -17, 25, 34, { fill: 'yellow' }).line([-6, -9, 7, -9], { width: 2 }).line([-6, -2, 7, -2], { width: 2 }).line([-4, 6, 5, 13], { ink: 'red', width: 3 }).line([5, 6, -4, 13], { ink: 'red', width: 3 }), 10); },
  // Shh.
  quietPlanet: (p) => { p.blob([-20, -14, 20, -15, 22, 8, 4, 10, -4, 19, -6, 9, -21, 8], { fill: 'paper' }).curve([-9, -7, -14, -6, -10, -1, -9, 3, -15, 3], { width: 2 }).line([-3, -9, -3, 4], { width: 2 }).line([-3, -2, 3, -3], { width: 2 }).line([3, -9, 3, 4], { width: 2 }).line([12, -9, 12, -1], { width: 2 }).dot(12, 4, 1.8); },
  // One missing sock found.
  theMiddle: (p) => { p.shape([-9, -18, 8, -18, 8, 2, 19, 8, 17, 17, -9, 16], { fill: 'green' }).line([-9, -11, 8, -11], { width: 2 }).dot(4, 9, 1.8).line([-14, 0, -20, 3], { width: 2 }); },
};

// ---------------------------------------------------------------- map: a spiral, 1000 x 620, the middle is warm

const CENTER = [548, 300] as const;
/** Two arms, drawn out from the middle. */
function arm(turn: number, wide = 0): number[] {
  const points: number[] = [];
  for (let i = 0; i <= 30; i++) {
    const t = i / 30;
    const angle = turn + t * 4.1;
    const far = 78 + t * 300 + wide;
    points.push(CENTER[0] + Math.cos(angle) * far * 1.18, CENTER[1] + Math.sin(angle) * far * 0.72);
  }
  return points;
}
const band = (turn: number): Draw => (p) => {
  const inner = arm(turn, -16);
  const back: number[] = [];
  const outer = arm(turn, 40);
  for (let i = outer.length - 2; i >= 0; i -= 2) back.push(outer[i], outer[i + 1]);
  p.blob([...inner, ...back]);
};

export const GALAXY_SPOTS: Record<string, [number, number, number]> = {
  nextDoor: [128, 412, 24], dustLane: [196, 246, 34], soupNebula: [330, 128, 40], trafficJam: [505, 78, 30], pillowNebula: [700, 86, 42],
  planetDisco: [878, 196, 30], twoSunDesert: [900, 372, 34], quietPlanet: [762, 494, 34], planetPuddle: [560, 540, 32],
  cheeseMoons: [368, 452, 30], holeParking: [352, 300, 30], theMiddle: [548, 300, 62],
};
export const GALAXY_HOME: [number, number, number] = [66, 520, 9];

export const GALAXY_BACKDROP: { draw: Draw; look: string }[] = [
  { look: 'arm', draw: band(0.35) },
  { look: 'arm', draw: band(3.5) },
  { look: 'sun', draw: (p) => p.oval(CENTER[0], CENTER[1], 112, 84) },
  { look: 'home', draw: (p) => p.circle(...GALAXY_HOME) },
];
export const GALAXY_LINES: Draw = (p) => {
  // The way so far: home to the first stop and on through the arms.
  const ids = Object.keys(GALAXY_SPOTS);
  let [x, y]: readonly number[] = GALAXY_HOME;
  for (const id of ids) {
    const [nx, ny, r] = GALAXY_SPOTS[id];
    const far = Math.hypot(nx - x, ny - y);
    for (let at = 16; at < far - r - 6; at += 22) {
      const t = at / far;
      const u = Math.min(1, (at + 11) / far);
      p.line([x + (nx - x) * t, y + (ny - y) * t, x + (nx - x) * u, y + (ny - y) * u]);
    }
    [x, y] = [nx, ny];
  }
  for (const [sx, sy] of [[70, 80], [150, 130], [240, 560], [430, 200], [640, 190], [690, 400], [470, 400], [960, 90], [950, 540], [860, 590], [60, 300], [440, 590], [620, 440], [800, 300]]) spark(p, sx, sy, 0.9);
};
const cloud = (x: number, y: number, r: number): Draw => (p) => {
  const points: number[] = [];
  for (let i = 0; i < 16; i++) { const a = (i / 16) * Math.PI * 2; const far = r * (i % 2 ? 1.14 : 0.86); points.push(x + Math.cos(a) * far * 1.15, y + Math.sin(a) * far * 0.85); }
  p.blob(points);
};
const round = (id: string): Draw => (p) => { const [x, y, r] = GALAXY_SPOTS[id]; p.circle(x, y, r); };
export const GALAXY_LANDS: Record<string, Draw> = {
  ...Object.fromEntries(Object.keys(GALAXY_SPOTS).map((id) => [id, round(id)])),
  dustLane: cloud(196, 246, 36), soupNebula: cloud(330, 128, 42), pillowNebula: cloud(700, 86, 44),
  trafficJam: (p) => p.rect(462, 58, 86, 40),
  cheeseMoons: (p) => { p.circle(356, 460, 27).circle(398, 428, 13); },
  theMiddle: (p) => p.oval(548, 300, 74, 52),
};
export const GALAXY_DETAILS: Record<string, Draw> = {
  nextDoor: (p) => { p.line([108, 424, 148, 424]); for (const x of [112, 122, 132, 142]) p.line([x, 418, x, 432]); },
  dustLane: (p) => { p.curve([172, 240, 186, 234, 200, 242, 218, 236]).curve([176, 256, 194, 262, 212, 254]); },
  soupNebula: (p) => { p.curve([302, 122, 318, 112, 334, 124, 352, 114]).curve([306, 142, 324, 134, 340, 146, 358, 136]).circle(326, 130, 5); },
  trafficJam: (p) => { for (const x of [470, 490, 510, 530]) p.rect(x, 74, 13, 8).circle(x + 3, 84, 2).circle(x + 10, 84, 2); p.line([464, 90, 546, 90]); },
  pillowNebula: (p) => { p.line([684, 74, 694, 74, 684, 84, 694, 84]).line([704, 90, 718, 90, 704, 104, 718, 104]); },
  planetDisco: (p) => { p.curve([849, 186, 878, 194, 907, 186]).curve([849, 206, 878, 214, 907, 206]).curve([868, 168, 864, 196, 868, 224]).curve([890, 168, 894, 196, 890, 224]); },
  twoSunDesert: (p) => { p.curve([870, 380, 886, 370, 900, 382, 930, 374]).circle(888, 352, 5).circle(912, 356, 5).line([900, 396, 900, 384]).line([894, 392, 894, 388, 900, 390]); },
  quietPlanet: (p) => { p.line([754, 480, 754, 502]).dot(754, 510, 3).line([770, 480, 770, 502]).dot(770, 510, 3); },
  planetPuddle: (p) => { p.curve([530, 534, 544, 528, 558, 536, 574, 530, 590, 536]).curve([534, 552, 550, 546, 566, 554, 586, 548]); },
  cheeseMoons: (p) => { p.circle(348, 452, 5).circle(364, 468, 6).circle(362, 446, 3).circle(396, 426, 3); },
  holeParking: (p) => { p.circle(352, 300, 13).arc(352, 300, 20, 20, 140).arc(352, 300, 20, 200, 320).line([347, 306, 347, 294, 354, 294, 354, 300, 347, 300]); },
  theMiddle: (p) => { p.blob([508, 312, 512, 294, 540, 282, 572, 284, 592, 300, 586, 314, 546, 320]).line([572, 298, 580, 298]).line([508, 308, 496, 292]).line([508, 308, 496, 300]).line([596, 276, 604, 276, 596, 284, 604, 284]); },
};

// ---------------------------------------------------------------- small pictures: perks, starts, the Lab

const flask = (p: Pen, x: number, y: number, s = 1): void => { p.at(x, y, () => p.blob([-6, -24, 6, -24, 6, -8, 22, 20, 16, 28, -16, 28, -22, 20, -6, -8]).blob([-14, 8, 14, 8, 20, 20, 14, 26, -14, 26, -20, 20], { fill: 'green', width: 1 }).line([-10, -25, 10, -25], { width: 4 }).circle(-2, 16, 3, { width: 1.8 }).circle(6, 20, 2, { width: 1.8 }), 0, s); };
const route = (p: Pen, dots: [number, number][]): void => { p.shape([-32, -24, 32, -26, 32, 24, -32, 26]).line(dots.flat(), { ink: 'faint', width: 2 }); for (const [x, y] of dots) p.at(x, y, () => star(p, 6)); };

export const GALAXY_ICONS = {
  galaxy: (p: Pen) => { p.oval(0, 0, 32, 20, { fill: 'main' }).curve([-26, 4, -10, 12, 16, 8, 24, -2, 8, -10, -10, -8, -12, 0, 0, 3], { ink: 'yellow', width: 3 }).dot(-18, -6, 1.8, 'paper').dot(20, 7, 1.8, 'paper').dot(12, -14, 1.8, 'paper'); },
  starMedal: (p: Pen) => { p.shape([-14, -40, -4, -40, 4, -12, -4, -8], { fill: 'green' }).shape([14, -40, 4, -40, -4, -12, 4, -8], { fill: 'main' }).at(0, 9, () => star(p, 24)); },
  idea: (p: Pen) => { p.blob([-13, -2, -15, -18, 0, -29, 15, -18, 13, -2, 7, 8, 7, 14, -7, 14, -7, 8], { fill: 'yellow' }).line([-7, 19, 7, 19]).line([-5, 24, 5, 24]); },
  lab: (p: Pen) => flask(p, 0, 0, 1.1),
  starterSwarm: (p: Pen) => { for (const [x, y, s] of [[-15, 12, 0.9], [16, 12, 0.85], [0, -12, 1]]) p.at(x, y, () => glowRock(p, s)); },
  grant: (p: Pen) => { flask(p, -10, 2, 0.95); p.circle(18, -12, 13, { fill: 'yellow' }).line([18, -18, 18, -6], { width: W }).line([12, -12, 24, -12], { width: W }); },
  galacticBusiness: (p: Pen) => { p.rect(-28, -10, 56, 36, { fill: 'yellow' }).curve([-10, -10, -9, -20, 9, -20, 10, -10]).line([-28, 6, 28, 6], { width: 2 }).at(0, 6, () => star(p, 10, 'paper')).at(22, -26, () => star(p, 8)); },
  groupHug: (p: Pen) => { for (const [x, s] of [[-16, 0.5], [16, 0.5], [0, 0.6]]) p.at(x, 30, () => stickman(p, { front: [30, -56], back: [-30, -56], face: 'happy' }), 0, s); },
  slowClock: (p: Pen) => { p.circle(0, -2, 26).line([0, -2, 0, -18]).line([0, -2, 10, 4]).dot(0, -2, 2.6); for (const a of [0, 90, 180, 270]) p.at(0, -2, () => p.line([19, 0, 23, 0], { width: 2 }), a); p.blob([-30, 30, -24, 20, 8, 20, 22, 26, 30, 18, 34, 28, 24, 32, -26, 33], { fill: 'green', width: W }); },
  shoppingOctopus: (p: Pen) => { for (const [x, y] of [[-32, 8], [-22, 28], [-6, 32], [10, 32], [24, 26], [33, 6]]) p.curve([x * 0.3, 4, x * 0.8, y * 0.4, x, y], { width: 5 }); p.blob([-19, 8, -22, -14, 0, -30, 22, -14, 19, 8], { fill: 'pink' }).at(-3, -8, () => face(p, 'happy', 0, 0, 1.2)).rect(27, -8, 14, 14, { fill: 'yellow', width: 2 }).rect(-41, -6, 14, 14, { fill: 'green', width: 2 }); },
  shortcut: (p: Pen) => route(p, [[-20, 10], [0, -12], [20, 4]]),
  secretShortcut: (p: Pen) => { p.at(5, -5, () => p.shape([-32, -24, 32, -26, 32, 24, -32, 26]), 7); route(p, [[-24, 14], [-14, -8], [-3, 6], [6, -14], [14, 4], [25, -6], [22, 16]]); },
  carrierComet: (p: Pen) => { p.blob([-4, -12, -38, -22, -24, -6, -40, 2, -22, 8, -34, 18, 0, 14], { fill: 'faint', width: W }).circle(8, 0, 17, { fill: 'paper' }).shape([0, -6, 26, -6, 26, 11, 0, 11], { fill: 'yellow', width: 2 }).line([0, -6, 13, 4, 26, -6], { width: 2 }); },
  loyaltyCard: (p: Pen) => { p.at(0, 0, () => { p.rect(-33, -21, 66, 42, { fill: 'yellow' }); for (let i = 0; i < 8; i++) p.at(-22 + (i % 4) * 15, i < 4 ? -8 : 8, () => (i < 6 ? star(p, 6, 'red') : p.circle(0, 0, 5, { width: 1.8 }))); }, -6); },
  constellation: (p: Pen) => { const dots = [[0, -30], [0, -8], [-18, -14], [20, -20], [0, 8], [-14, 30], [14, 30]] as const; p.line([0, -30, 0, -8, 0, 8, -14, 30], { ink: 'faint', width: 2 }).line([0, 8, 14, 30], { ink: 'faint', width: 2 }).line([-18, -14, 0, -8, 20, -20], { ink: 'faint', width: 2 }); for (const [x, y] of dots) p.at(x, y, () => star(p, 7)); },
  milkyBath: (p: Pen) => { p.at(0, 8, () => stickman(p, { front: [24, -96], back: [-22, -92], face: 'happy' }), 0, 0.4).blob([-36, -2, 36, -2, 28, 24, -28, 24]).line([-38, -2, 38, -2], { width: 5 }).line([-22, 24, -26, 31]).line([22, 24, 26, 31]); for (const [x, y] of [[-20, -8], [14, -10], [26, -9]]) p.circle(x, y, 6, { width: 2 }); },
  lightYearNap: (p: Pen) => { p.at(-2, 14, () => { p.blob([-32, 2, -14, -10, 28, -8, 32, 4, 0, 10], { fill: 'green' }).circle(-21, -13, 9).line([-25, -14, -21, -14], { width: 2 }).line([-18, -14, -14, -14], { width: 2 }); }, -8); p.line([4, -16, 14, -16, 4, -6, 14, -6]).at(24, -22, () => star(p, 9)); },
  deepSleep: (p: Pen) => { p.blob([-32, 24, -34, 4, -10, -6, 30, -2, 33, 24], { fill: 'pink' }).circle(-20, -10, 11).line([-25, -10, -21, -10], { width: 2 }).line([-17, -10, -13, -10], { width: 2 }).arc(18, -18, 13, 60, 300, { width: 3 }); spark(p, 32, -30, 0.7); spark(p, 2, -30, 0.5); },
  stickyTongs: (p: Pen) => { p.line([-28, 28, 6, -4, 26, -14], { width: 5 }).line([-22, 32, 0, 4, 22, 6], { width: 5 }).rect(20, -22, 18, 18, { fill: 'yellow' }).circle(-26, 31, 5, { fill: 'main' }); },
  signpost: (p: Pen) => { p.line([0, 32, 0, -32], { width: 5 }).shape([-4, -28, 24, -28, 32, -20, 24, -12, -4, -12], { fill: 'yellow' }).shape([4, -6, -24, -6, -32, 2, -24, 10, 4, 10], { fill: 'green' }).line([4, -20, 20, -20], { width: 2 }).line([-20, 2, -2, 2], { width: 2 }); },
  gasStation: (p: Pen) => { p.rect(-20, -26, 28, 54, { fill: 'red' }).rect(-14, -20, 16, 14, { fill: 'paper', width: W }).line([-26, 28, 14, 28], { width: 5 }).curve([8, -4, 22, -4, 22, 16, 30, 16, 30, -14, 20, -22], { width: 3.4 }); spark(p, -30, -26, 0.7); },
  campfire: (p: Pen) => { p.blob([-34, 26, -28, 14, 0, 10, 28, 14, 34, 26, 0, 32], { fill: 'faint' }).line([-12, 16, 12, 8], { width: 5 }).line([12, 16, -12, 8], { width: 5 }).blob([-10, 8, -12, -8, -3, -4, 0, -26, 10, -8, 12, 8], { fill: 'yellow', ink: 'red' }); smallGuy(p, -26, 16, 0.3); },
} satisfies Record<string, Draw>;

/** For the Scrapbook. */
export const GALAXY_BITS = {
  nextDoorBack: neighborBack,
  sock: ((p) => p.shape([-14, -56, 10, -56, 10, -18, 34, -12, 32, 0, -14, 0], { fill: 'green' }).line([-14, -46, 10, -46], { width: 3 }).line([-14, -36, 10, -36], { width: 3 })) as Draw,
  ...Object.fromEntries(([['letterA', [-10, 14, 0, -14, 10, 14], [-6, 4, 6, 4]], ['letterB', [-7, 14, -7, -14, 6, -10, 5, -2, -7, 0], [-7, 0, 9, 4, 6, 13, -7, 14]], ['letterG', [9, -10, -2, -15, -10, 0, -2, 14, 9, 10, 9, 1], [9, 1, 1, 1]], ['letterU', [-8, -14, -8, 6, 0, 14, 8, 6, 8, -14], [8, -14, 8, -12]], ['letterY', [-9, -14, 0, 0, 9, -14], [0, 0, 0, 14]]] as [string, number[], number[]][])
    .map(([name, a, b]): [string, Draw] => [name, (p) => { p.oval(0, 0, 30, 28, { fill: 'red' }).oval(0, 0, 25, 23, { fill: 'paper', ink: null }); for (const line of [a, b]) p.line(line, { width: 8 }); for (const line of [a, b]) p.line(line, { ink: 'yellow', width: 3.6 }); }])),
  meatball: ((p) => p.circle(0, 0, 22, { fill: 'main' }).dot(-8, -7, 2.4, 'paper').dot(6, -10, 2, 'paper').dot(3, 5, 2.4, 'paper').dot(-9, 7, 2, 'paper')) as Draw,
  scooter: ((p) => { p.blob([-46, 10, -40, -4, 26, -4, 44, 8, 30, 18, -40, 18], { fill: 'yellow' }).line([30, 0, 36, -34, 26, -36], { width: 4 }).circle(-28, 20, 8, { fill: 'main' }).circle(30, 20, 8, { fill: 'main' }); p.at(-6, -4, () => stickman(p, { front: [42, -46], back: [36, -44], feet: [-6, 10], lean: 8, face: 'happy' }, { hat: () => p.at(8, -87, () => hats.helmet(p, 'red')) }), 0, 0.62); }) as Draw,
  donut: ((p) => p.circle(0, 0, 22, { fill: 'pink' }).circle(0, 0, 8, { fill: 'paper' }).line([-14, -6, -10, -11], { width: 2.6, ink: 'green' }).line([10, -13, 15, -9], { width: 2.6, ink: 'yellow' }).line([12, 8, 8, 14], { width: 2.6, ink: 'red' })) as Draw,
  spaceCar: ((p) => { p.blob([-46, 12, -48, -4, -26, -8, -14, -26, 16, -26, 28, -8, 46, -4, 48, 12, 0, 18], { fill: 'green' }).shape([-20, -9, -11, -21, 0, -21, 0, -9], { fill: 'paper', width: 2 }).shape([5, -9, 5, -21, 14, -21, 22, -9], { fill: 'paper', width: 2 }).oval(-26, 18, 10, 5, { fill: 'yellow', width: 2 }).oval(26, 18, 10, 5, { fill: 'yellow', width: 2 }).dot(43, 1, 3, 'red'); }) as Draw,
  cone: ((p) => p.shape([-20, 24, -6, -28, 6, -28, 20, 24], { fill: 'red' }).line([-11, 0, 11, 0], { ink: 'paper', width: 6 }).line([-28, 25, 28, 25], { width: 5 })) as Draw,
  pillow: ((p) => p.blob([-58, -3, -54, -13, -57, -25, -40, -22, 0, -27, 40, -22, 57, -25, 54, -13, 58, -3, 40, -4, 0, 0, -40, -4], { fill: 'pink' }).curve([-40, -13, -20, -10, 0, -13], { width: 2 }).line([22, -18, 34, -18, 22, -8, 34, -8], { width: 2 })) as Draw,
  alarmClock: ((p) => { p.line([-12, 18, -18, 27]).line([12, 18, 18, 27]).circle(0, 0, 22, { fill: 'yellow' }).circle(-15, -21, 8, { fill: 'red' }).circle(15, -21, 8, { fill: 'red' }).line([0, 0, 0, -13], { width: W }).line([0, 0, 9, 4], { width: W }).line([-30, -10, -37, -14], { width: 2 }).line([30, -10, 37, -14], { width: 2 }); }) as Draw,
  trumpet: ((p) => { p.shape([-44, -4, 14, -5, 40, -26, 40, 26, 14, 5, -44, 4], { fill: 'yellow' }).oval(-10, 8, 17, 10, { fill: null }); for (const x of [-18, -8, 2]) p.line([x, -5, x, -16], { width: 4 }); }) as Draw,
  bigStar: ((p) => star(p, 34)) as Draw,
  smallStar: ((p) => star(p, 18)) as Draw,
} as Record<string, Draw>;
export { beast };
