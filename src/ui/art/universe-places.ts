/** Who lives in the universe, their three walls, the floor plan, and the small pictures. */
import { face, stickman } from './figures.ts';
import { smallGuy, star } from './galaxy.ts';
import type { Pen } from './pen.ts';
import { spark } from './space-weapons.ts';
import { antiPebble, pin, planetPin, popcorn } from './universe.ts';

type Draw = (p: Pen) => void;
const W = 2.4;

/** A Nobody: only the dashes around where somebody would be. */
const nobody = (somebody: boolean): Draw => (p) => {
  const dash = (points: number[]): void => { for (let i = 0; i + 3 < points.length; i += 4) p.line(points.slice(i, i + 4), { width: 3 }); };
  const ring: number[] = [];
  for (let i = 0; i < 24; i++) { const a = (i / 24) * Math.PI * 2; ring.push(Math.cos(a) * 19 + 2, Math.sin(a) * 20 - 92); }
  dash(ring);
  dash([-14, -68, -20, -58, -22, -48, -23, -36, -23, -26, -21, -14, 18, -68, 24, -58, 26, -48, 27, -36, 27, -26, 25, -14, -16, -4, -8, -8, 0, -4, 8, -8, 16, -4, 22, -7]);
  if (somebody) p.dot(-3, -95, 3).dot(9, -95, 3).arc(3, -87, 7, 15, 165, { width: W });
};
const sockPuppet: Draw = (p) => {
  p.blob([-20, 0, -18, -52, -22, -86, -4, -106, 34, -104, 48, -88, 44, -70, 18, -62, 18, 0], { fill: 'green' });
  p.line([-18, -14, 18, -14], { width: 5 }).line([-18, -28, 18, -28], { ink: 'yellow', width: 5 }).line([-17, -40, 18, -40], { ink: 'yellow', width: 5 });
  p.curve([48, -86, 30, -82, 10, -84], { ink: 'red', width: 5 }).circle(6, -98, 8, { width: W }).circle(24, -100, 8, { width: W }).line([3, -101, 9, -95], { width: 2 }).line([9, -101, 3, -95], { width: 2 }).dot(25, -100, 3);
  for (const x of [-10, 0, 10]) p.curve([x, -104, x - 6, -114, x - 2, -122], { ink: 'red', width: 4 });
};
/** He has had number 4 for a while. */
const waiter: Draw = (p) => {
  p.line([-28, 0, -28, -72], { width: 4 }).line([-28, -32, 14, -32, 14, 0], { width: 4 });
  p.line([0, -34, 30, -32, 32, 0, 42, 0], { width: 4 }).curve([0, -34, -6, -56, -2, -76], { width: 4 }).circle(0, -92, 17).line([-8, -97, -2, -97], { width: 2 }).line([6, -97, 12, -97], { width: 2 });
  p.blob([-14, -86, 0, -82, 16, -86, 22, -50, 14, -20, 6, -4, -2, -22, -12, -54], { fill: 'faint' }).curve([-2, -76, 0, -50, 4, -20], { width: 1.8 }).curve([8, -76, 12, -50, 8, -26], { width: 1.8 });
  p.line([-2, -70, 26, -58, 38, -66], { width: 4 }).at(46, -72, () => p.rect(-9, -12, 20, 24, { fill: 'yellow' }).line([2, -7, -4, 2, 6, 2], { width: 2 }).line([3, -2, 3, 7], { width: 2 }), 10);
  p.line([-28, -72, -52, -90], { width: 1.6 }).line([-28, -52, -52, -90], { width: 1.6 }).line([-28, -60, -42, -72], { width: 1.6 }).arc(-34, -70, 9, 100, 220, { width: 1.6 });
};
const clerk: Draw = (p) => {
  for (const [x, y, x2, y2] of [[-14, -60, -50, -84], [-10, -50, -48, -44], [16, -60, 52, -88], [12, -50, 50, -46]]) p.curve([x, y, (x + x2) / 2, y - 4, x2, y2], { width: 7 });
  p.blob([-24, -46, -28, -84, -12, -110, 14, -110, 30, -84, 26, -46], { fill: 'pink' }).circle(-6, -82, 9, { width: W }).circle(14, -82, 9, { width: W }).line([3, -82, 5, -82], { width: 2 }).dot(-6, -80, 2.4).dot(14, -80, 2.4).line([-2, -64, 10, -65], { width: W });
  p.shape([-20, -104, 26, -104, 20, -94, -16, -94], { fill: 'green', width: W });
  p.rect(-56, -40, 116, 12, { fill: 'main' }).rect(-50, -28, 104, 28, { fill: 'faint' });
  p.at(-54, -92, () => p.rect(-11, -14, 22, 26, { width: 2 }).line([-6, -7, 6, -7], { width: 1.8 }).line([-6, 0, 6, 0], { width: 1.8 }), -10).at(56, -96, () => p.blob([-4, 2, -5, -12, 5, -12, 4, 2], { fill: 'red', width: 2 }).rect(-10, 2, 20, 8, { fill: 'main' }));
  p.rect(-44, -52, 26, 12, { width: 2 }).line([-44, -46, -18, -46], { width: 1.8 }).at(50, -52, () => p.blob([-6, 9, -8, -2, 0, -8, 8, -2, 6, 9], { fill: 'yellow', width: 2 }));
};
const headstander: Draw = (p) => {
  p.at(0, -108, () => stickman(p, { front: [26, -34], back: [-24, -34], feet: [-16, 18], lean: 0, face: 'happy' }), 0, 1, -1);
  p.at(34, -72, () => p.blob([-16, 4, 16, 4, 9, -11, -9, -11], { fill: 'yellow' })).at(30, -52, () => p.curve([0, -10, 4, 0, 0, 12], { ink: 'red', width: 5 }).dot(1, 24, 3.4, 'red').dot(-6, 38, 2.6, 'red'));
};
const echoBat: Draw = (p) => {
  p.blob([-14, -54, -40, -92, -78, -84, -66, -66, -70, -48, -50, -52, -40, -36, -26, -44], { fill: 'main' }).blob([14, -54, 40, -92, 78, -84, 66, -66, 70, -48, 50, -52, 40, -36, 26, -44], { fill: 'main' });
  p.blob([-22, -34, -20, -66, 0, -76, 20, -66, 22, -34, 0, -22], { fill: 'pink' }).shape([-20, -66, -34, -104, -4, -76], { fill: 'pink' }).shape([20, -66, 34, -104, 4, -76], { fill: 'pink' });
  p.dot(-7, -58, 3).dot(8, -58, 3).oval(1, -44, 7, 8, { fill: 'main' }).line([-3, -51, -2, -46], { ink: 'paper', width: 2 }).line([5, -51, 4, -46], { ink: 'paper', width: 2 });
  p.line([-8, -24, -10, -8], { width: W }).line([8, -24, 10, -8], { width: W });
  for (const r of [16, 25, 34]) p.arc(1, -44, r, 55, 125, { ink: 'yellow', width: W });
};
/** It is always his birthday. It is always Tuesday. */
const dinosaur: Draw = (p) => {
  p.blob([-18, -30, -46, -30, -74, -8, -40, -14, -16, -10], { fill: 'green' }).line([-10, -14, -12, 0, 0, 0], { width: 6 }).line([14, -14, 14, 0, 26, 0], { width: 6 });
  p.blob([-26, -14, -28, -50, -10, -74, 18, -70, 26, -40, 22, -12], { fill: 'green' }).blob([-14, -66, -16, -98, 4, -112, 44, -104, 54, -90, 48, -78, 20, -74, 14, -60], { fill: 'green' });
  p.dot(16, -96, 3.4).dot(47, -96, 1.8).line([22, -84, 48, -86], { width: W }); for (const x of [28, 35, 42]) p.shape([x, -84, x + 5, -85, x + 3, -79], { width: 1.4 });
  p.line([18, -52, 32, -50, 36, -56], { width: 4 }).shape([-6, -108, 6, -140, 18, -110], { fill: 'red' }).circle(6, -142, 5, { fill: 'yellow' }).line([-1, -120, 13, -120], { ink: 'yellow', width: 3 });
  p.at(48, -50, () => p.shape([-14, 0, 14, 0, 14, -15, -14, -15], { fill: 'pink' }).line([-14, -7, 14, -7], { width: 2 }).line([0, -15, 0, -24], { ink: 'yellow', width: 3 }).dot(0, -28, 2.4, 'red'));
};
/** A couch potato. A real one. */
const couchPotato: Draw = (p) => {
  p.blob([-54, 0, -56, -44, -44, -60, 44, -60, 56, -44, 56, 0], { fill: 'faint' }).blob([-68, 0, -70, -34, -58, -42, -46, -34, -46, 0], { fill: 'faint' }).blob([68, 0, 70, -34, 58, -42, 46, -34, 46, 0], { fill: 'faint' });
  p.blob([-26, -10, -32, -46, -22, -86, 6, -96, 28, -80, 30, -42, 24, -10, 0, -6], { fill: 'yellow' }).dot(-20, -40, 2).dot(18, -76, 2).dot(-8, -84, 1.8).at(-4, -62, () => face(p, 'sleepy', 0, 0, 1.6));
  p.blob([-44, -8, -40, -30, 0, -36, 40, -30, 44, -8, 0, -2], { fill: 'green' }).line([-26, -30, -28, -6], { width: 2 }).line([0, -35, 0, -4], { width: 2 }).line([26, -31, 28, -6], { width: 2 });
  p.line([28, -46, 44, -56], { width: 4 }).at(48, -64, () => p.rect(-6, -14, 12, 26, { fill: 'main' }).dot(0, -8, 2, 'red').dot(0, 0, 1.8, 'paper').dot(0, 6, 1.8, 'paper'), 24); popcorn(p, -56, -48, 0.6); popcorn(p, -38, -64, 0.5);
};
const cloudKeeper: Draw = (p) => {
  p.line([-14, -30, -16, 0, -8, 0], { width: 4 }).line([14, -30, 14, 0, 22, 0], { width: 4 });
  p.blob([-46, -36, -56, -58, -38, -74, -26, -96, 2, -98, 18, -88, 44, -84, 54, -60, 44, -38, 0, -28]).at(-6, -62, () => face(p, 'calm', 0, 0, 1.6));
  for (const [x, y, turn] of [[-56, -100, -12], [40, -112, 10]]) p.at(x, y, () => p.rect(-13, -11, 26, 22, { fill: 'yellow', width: W }).circle(-3, -2, 3, { width: 1.6 }).line([-10, 8, 0, 1, 10, 8], { width: 1.8 }), turn);
  p.line([44, -56, 58, -50], { width: 4 }).shape([52, -60, 52, -34, 82, -34, 82, -56, 68, -56, 65, -60], { fill: 'green' });
};
/** Still in the box. */
const unopened: Draw = (p) => {
  p.line([-16, -8, -18, 0, -8, 0], { width: 4 }).line([16, -8, 18, 0, 28, 0], { width: 4 });
  p.shape([-42, -80, 42, -80, 42, -8, -42, -8], { fill: 'yellow' }).shape([-42, -80, -66, -98, 0, -92, 2, -80], { fill: 'yellow' }).shape([42, -80, 66, -100, 6, -92, 2, -80], { fill: 'yellow' });
  p.shape([-28, -66, 30, -66, 30, -46, -28, -46], { fill: 'main' }).circle(-10, -56, 6, { fill: 'paper', ink: null }).circle(12, -56, 6, { fill: 'paper', ink: null }).dot(-8, -56, 2.6, 'yellow').dot(14, -56, 2.6, 'yellow');
  p.line([-28, -18, -28, -34], { width: W }).line([-34, -28, -28, -35, -22, -28], { width: W }).line([-12, -18, -12, -34], { width: W }).line([-18, -28, -12, -35, -6, -28], { width: W }).at(22, -26, () => star(p, 9, 'paper'));
  for (const [x, y] of [[-24, -98], [22, -102]]) p.circle(x, y, 7, { width: 2 }).arc(x, y, 4, 190, 260, { width: 1.6 });
};
/** He got here on foot. */
const snail: Draw = (p) => {
  p.blob([-62, 0, -44, -14, 20, -14, 34, -38, 32, -62, 50, -66, 58, -48, 54, -10, 40, 0], { fill: 'green' });
  p.circle(-10, -42, 34, { fill: 'pink' }).curve([-10, -10, 16, -28, 12, -58, -14, -66, -32, -46, -22, -28, -4, -32, -4, -46, -14, -48], { width: 3 });
  p.line([38, -62, 32, -84], { width: 3 }).line([50, -64, 54, -86], { width: 3 }).circle(31, -90, 7, { width: W }).circle(55, -92, 7, { width: W }).dot(33, -90, 2.6).dot(57, -92, 2.6).curve([42, -44, 48, -40, 54, -44], { width: W });
  p.shape([-24, -80, 6, -80, 6, -98, -24, -98], { fill: 'red' }).line([-9, -98, -9, -80], { width: 2 }).line([-24, -89, 6, -89], { width: 2 });
};
/** He owns the building. You owe rent. */
const landlord: Draw = (p) => {
  p.line([-18, -20, -20, -4], { width: 6 }).line([18, -20, 20, -4], { width: 6 }).blob([-36, 0, -34, -9, -14, -9, -12, 0], { fill: 'yellow' }).blob([12, 0, 14, -9, 34, -9, 38, 0], { fill: 'yellow' });
  p.blob([-44, -16, -50, -70, -28, -104, 28, -104, 50, -70, 46, -16, 0, -10], { fill: 'pink' }).shape([-18, -104, 0, -62, 20, -104], { width: W }).line([0, -62, 0, -14], { width: W }).line([-46, -48, 48, -48], { ink: 'yellow', width: 6 }).curve([4, -48, 14, -34, 8, -24], { ink: 'yellow', width: 4 });
  p.oval(0, -128, 30, 28).line([-14, -138, -3, -133], { width: 4 }).line([6, -133, 17, -138], { width: 4 }).dot(-8, -128, 3).dot(11, -128, 3).blob([-20, -116, -8, -121, 1, -117, 10, -121, 22, -116, 12, -109, 1, -113, -10, -109], { fill: 'main', width: 1.6 });
  for (const s of [-1, 1]) p.blob([s * 29, -126, s * 36, -136, s * 34, -146, s * 24, -144], { fill: 'faint', width: W });
  p.curve([44, -86, 66, -78, 62, -58], { width: 7 }).circle(64, -44, 15, { fill: null, width: 3.4 }); for (const a of [50, 80, 110, 140]) p.at(64, -44, () => p.line([15, 0, 32, 0], { ink: 'yellow', width: 4 }).line([28, 0, 28, 6], { ink: 'yellow', width: 3 }), a);
  p.curve([-44, -86, -68, -84, -72, -100], { width: 7 }).at(-74, -122, () => { p.shape([-17, -24, 17, -24, 17, 46, 11, 41, 5, 47, -2, 41, -9, 47, -17, 42], { fill: 'paper' }); for (const y of [-14, -5, 4, 13]) p.line([-10, y, 4, y], { width: 1.8 }).dot(10, y, 1.6); p.line([-10, 26, 10, 26], { ink: 'red', width: 4 }); }, -6);
};

export const UNIVERSE_DEFENDERS: Record<string, Draw> = {
  bigEmpty: nobody(false), sockCluster: sockPuppet, waitingRoom: waiter, frontDesk: clerk, upsideDown: headstander, echoCanyon: echoBat,
  lastTuesday: dinosaur, bigCouch: couchPotato, cloudStorage: cloudKeeper, spareUniverse: unopened, theEdge: snail, landlordOffice: landlord,
};

const door: Draw = (p) => {
  p.rect(-58, -170, 116, 170, { fill: 'faint' }).rect(-48, -160, 96, 160, { fill: 'pink' }).rect(-38, -152, 76, 16, { fill: 'yellow', width: W });
  for (const x of [-24, -12, 0, 12, 24]) p.line([x - 3, -144, x + 3, -144], { width: 3 });
  for (let row = 0; row < 7; row++) for (let i = 0; i < 4; i++) {
    const x = -33 + i * 22 + (row % 2 ? 3 : -2);
    const y = -122 + row * 18;
    if (row % 3 === 0 && i === 3) p.line([x - 9, y, x + 9, y], { ink: 'yellow', width: 5 }).dot(x + 9, y, 3);
    else p.arc(x, y - 3, 5, 180, 360, { width: W }).rect(x - 7, y - 3, 14, 10, { fill: (row + i) % 3 ? 'yellow' : 'paper', width: 2 }).dot(x, y + 2, 1.6);
  }
};

export const UNIVERSE_WALLS: Record<string, Draw> = {
  // Forms, all the way up.
  frontDesk: (p) => {
    for (let i = 0; i < 17; i++) {
      const y = -9 - i * 8.6;
      const lean = Math.sin(i * 1.9) * 5;
      p.rect(-50 + lean, y, 100, 8, { fill: i % 5 === 3 ? 'yellow' : i % 7 === 4 ? 'pink' : 'paper', width: 2 });
    }
    p.at(0, -154, () => p.shape([-50, 0, -50, -14, -30, -14, -30, -5, -10, -5, -10, -14, 10, -14, 10, -5, 30, -5, 30, -14, 50, -14, 50, 0], { fill: 'faint' }));
    p.at(4, -80, () => { p.rect(-28, -32, 58, 64).line([-19, -22, 20, -22], { width: 4 }); for (const y of [-10, 0, 10]) p.rect(-19, y - 4, 7, 7, { width: 1.8 }).line([-7, y, 20, y], { width: 2 }); p.line([-12, 25, 18, 21], { ink: 'red', width: 3 }); }, 4);
  },
  // No grown-ups.
  bigCouch: (p) => {
    p.at(-34, -38, () => p.blob([-24, 38, -27, -34, -18, -38, 20, -38, 26, 38], { fill: 'pink' }).line([-20, -30, -18, 32], { width: 1.8 }), -3).at(36, -38, () => p.blob([-24, 38, -26, -36, 22, -38, 26, -30, 24, 38], { fill: 'green' }).line([18, -30, 17, 32], { width: 1.8 }), 3);
    p.shape([-14, 0, -14, -48, 14, -48, 14, 0], { fill: 'main' }).dot(-5, -28, 3.4, 'yellow').dot(7, -28, 3.4, 'yellow');
    p.blob([-66, -76, -60, -98, 0, -92, 62, -98, 68, -76, 0, -70], { fill: 'yellow' }).at(-24, -114, () => p.blob([-30, 18, -32, -18, 30, -20, 32, 18], { fill: 'red' })).at(34, -112, () => p.blob([-26, 17, -24, -20, 26, -16, 28, 17], { fill: 'faint' }), 5);
    p.blob([-62, -126, -34, -156, 6, -164, 44, -150, 64, -122, 30, -132, 0, -128, -32, -134], { fill: 'pink' }); for (const [x, y] of [[-30, -144], [2, -148], [34, -140]]) p.circle(x, y, 4, { width: 1.8 });
    p.line([4, -162, 4, -186], { width: 3 }).shape([4, -186, 28, -180, 4, -172], { fill: 'green' });
  },
  // One of them is only painted on.
  landlordOffice: (q) => q.at(0, 0, () => door(q), 0, 1.06, 0.74),
};
export const UNIVERSE_GAGS: Record<string, Draw> = {
  // Form 1b: request to have fewer forms.
  frontDesk: (p) => { p.at(0, 0, () => p.rect(-14, -18, 28, 36).line([-8, -10, 8, -10], { width: 2 }).line([-8, -3, 8, -3], { width: 2 }).line([-7, 7, -2, 12, 8, 2], { ink: 'green', width: 4 }), -8); },
  // The remote.
  bigCouch: (p) => { p.at(0, 0, () => { p.rect(-9, -22, 18, 44, { fill: 'main' }).dot(0, -15, 3, 'red'); for (const y of [-5, 3, 11]) p.dot(-4, y, 2, 'paper').dot(4, y, 2, 'paper'); }, 60); },
  // A spare key, under the mat all along.
  landlordOffice: (p) => { p.shape([-24, 6, 20, 2, 26, 14, -20, 18], { fill: 'faint' }).circle(-9, -9, 8, { fill: 'yellow' }).line([-3, -5, 16, 8], { ink: 'yellow', width: 5 }).line([12, 5, 16, -1], { ink: 'yellow', width: 4 }); },
};

// ---------------------------------------------------------------- map: a floor plan of everything, 1000 x 620

/** Left, top, width, height. The way goes along the ground floor, up the stairs, back, and up again. */
const ROOMS: Record<string, [number, number, number, number]> = {
  bigEmpty: [150, 432, 140, 140], sockCluster: [298, 432, 140, 140], waitingRoom: [446, 432, 140, 140], frontDesk: [594, 432, 140, 140], upsideDown: [742, 432, 140, 140],
  echoCanyon: [704, 270, 178, 140], lastTuesday: [520, 270, 176, 140], bigCouch: [336, 270, 176, 140], cloudStorage: [150, 270, 178, 140],
  spareUniverse: [150, 108, 210, 140], theEdge: [368, 108, 210, 140], landlordOffice: [586, 108, 296, 140],
};
const doorway = (id: string): Draw => (p) => { const [x, y, w, h] = ROOMS[id]; p.shape([x, y, x + w, y, x + w, y + h, x, y + h]); };
export const UNIVERSE_HOME: [number, number, number] = [78, 548, 10];
export const UNIVERSE_FLAGS: Record<string, [number, number]> = Object.fromEntries(Object.entries(ROOMS).map(([id, [x, y, w, h]]) => [id, [x + w - 26, y + h - 22]]));

export const UNIVERSE_BACKDROP: { draw: Draw; look: string }[] = [
  { look: 'grid', draw: (p) => { for (let x = 50; x < 1000; x += 50) p.line([x, 0, x, 620]); for (let y = 35; y < 620; y += 50) p.line([0, y, 1000, y]); } },
  { look: 'house', draw: (p) => p.shape([120, 96, 912, 96, 896, 590, 136, 590]) },
  { look: 'house', draw: (p) => p.shape([92, 100, 300, 34, 740, 30, 940, 100]) },
  { look: 'home', draw: (p) => p.circle(...UNIVERSE_HOME) },
];
export const UNIVERSE_LINES: Draw = (p) => {
  // The doormat, the chimney, and arrows that say how big it is.
  p.line([40, 590, 960, 590]).line([48, 578, 112, 578]).shape([770, 56, 770, 10, 812, 10, 812, 64]).curve([790, 6, 800, -6, 822, 2, 836, -8]);
  p.line([136, 606, 896, 606]).line([148, 600, 136, 606, 148, 612]).line([884, 600, 896, 606, 884, 612]).line([950, 108, 950, 590]).line([944, 120, 950, 108, 956, 120]).line([944, 578, 950, 590, 956, 578]);
  // Stairs.
  p.line([826, 432, 826, 424, 838, 424, 838, 416, 850, 416, 850, 410]).line([206, 270, 206, 262, 194, 262, 194, 254, 182, 254, 182, 248]);
  p.circle(520, 62, 14).line([506, 62, 534, 62]).line([520, 48, 520, 76]);
};
export const UNIVERSE_LANDS: Record<string, Draw> = Object.fromEntries(Object.keys(ROOMS).map((id) => [id, doorway(id)]));
export const UNIVERSE_DETAILS: Record<string, Draw> = {
  bigEmpty: (p) => { for (const [x, y] of [[200, 478], [214, 478], [228, 478]]) p.dot(x, y, 2.4).circle(x, y, 2); p.line([164, 560, 180, 560]); },
  sockCluster: (p) => { p.line([308, 456, 428, 462]); for (const x of [324, 352, 380, 404]) p.shape([x, 459, x + 11, 460, x + 11, 484, x + 20, 490, x + 18, 497, x, 495]); },
  waitingRoom: (p) => { for (const x of [462, 494, 526]) p.line([x, 512, x, 552]).line([x, 534, x + 20, 534, x + 20, 552]); p.circle(556, 464, 15).line([556, 464, 556, 454]).line([556, 464, 563, 468]); },
  frontDesk: (p) => { p.rect(612, 518, 84, 36).rect(622, 494, 26, 24).line([627, 502, 642, 502]).line([627, 509, 642, 509]).rect(656, 500, 20, 18).line([660, 506, 672, 506]).curve([706, 474, 696, 462, 706, 452, 716, 462, 706, 474]); },
  upsideDown: (p) => { p.rect(772, 440, 62, 9).line([780, 449, 780, 470]).line([826, 449, 826, 470]).circle(803, 462, 9).line([850, 440, 850, 462, 838, 462]).line([850, 462, 850, 476]); },
  echoCanyon: (p) => { for (const r of [10, 22, 34, 46]) p.arc(738, 344, r, -50, 50); p.shape([724, 352, 724, 336, 738, 328, 738, 360]); },
  lastTuesday: (p) => { p.rect(546, 290, 66, 60).line([546, 306, 612, 306]).line([562, 284, 562, 296]).line([596, 284, 596, 296]); for (const y of [320, 336]) for (const x of [558, 574, 590, 604]) p.circle(x, y, 3); p.circle(574, 320, 9); },
  bigCouch: (p) => { p.blob([366, 388, 362, 352, 380, 344, 450, 344, 468, 352, 464, 388]).line([414, 346, 414, 372]).line([374, 372, 456, 372]).rect(388, 288, 52, 34).line([406, 322, 402, 330]).line([422, 322, 426, 330]); },
  cloudStorage: (p) => { p.blob([190, 330, 184, 314, 200, 304, 214, 294, 236, 300, 250, 304, 256, 320, 244, 332]); for (const x of [204, 222, 240]) p.rect(x - 6, 346, 13, 11).rect(x - 9, 368, 13, 11); },
  spareUniverse: (p) => { p.shape([204, 170, 288, 170, 288, 232, 204, 232]).line([204, 170, 186, 154]).line([288, 170, 306, 154]).line([246, 170, 246, 190]).curve([226, 206, 238, 196, 258, 202, 268, 214, 250, 220, 238, 212]); },
  theEdge: (p) => { p.line([392, 224, 470, 224, 470, 236]).line([478, 214, 552, 214]).line([478, 224, 552, 224]).line([478, 234, 552, 234]).circle(428, 206, 13).curve([428, 206, 434, 202, 430, 196, 422, 200]).blob([402, 224, 416, 216, 444, 216, 450, 204, 456, 206, 454, 224]); },
  landlordOffice: (p) => { p.rect(640, 188, 124, 44).line([640, 202, 764, 202]).blob([680, 188, 676, 150, 702, 138, 728, 150, 724, 188]).circle(806, 146, 13).line([806, 159, 806, 196]).line([806, 184, 816, 184]).line([806, 194, 818, 194]).rect(604, 122, 40, 30).line([608, 146, 620, 134, 630, 142, 640, 130]); },
};

// ---------------------------------------------------------------- small pictures: perks and starts

const keyShape = (p: Pen, x: number, y: number, turn = 0, s = 1): void => { p.at(x, y, () => p.circle(0, -12, 9, { fill: 'yellow' }).circle(0, -12, 3, { width: 2 }).line([0, -3, 0, 20], { width: 7 }).line([0, -3, 0, 20], { ink: 'yellow', width: 3 }).line([1, 18, 9, 18], { width: 4 }).line([1, 11, 8, 11], { width: 4 }), turn, s); };

export const UNIVERSE_ICONS = {
  universe: (p: Pen) => { p.shape([-30, 28, -30, -10, 0, -31, 30, -10, 30, 28], { fill: 'main' }).at(-10, 2, () => star(p, 8)).at(13, -4, () => star(p, 6)).oval(8, 15, 12, 5, { ink: 'pink', fill: null, width: 2.4 }).dot(-14, 18, 2, 'yellow'); },
  cosmicMedal: (p: Pen) => { p.shape([-14, -40, -4, -40, 4, -12, -4, -8], { fill: 'red' }).shape([14, -40, 4, -40, -4, -12, 4, -8], { fill: 'pink' }).circle(0, 10, 22, { fill: 'yellow' }).oval(0, 10, 13, 5, { width: 2, fill: null }).circle(0, 10, 6, { fill: 'main', width: 1.6 }); },
  pebbleHandful: (p: Pen) => { for (const [x, y, s] of [[-14, -4, 0.75], [15, -4, 0.7], [0, -18, 0.8]]) p.at(x, y, () => antiPebble(p), 0, s); p.blob([-34, 6, -20, 14, 20, 14, 34, 6, 28, 28, 0, 34, -28, 28]).line([-10, 20, -8, 30], { width: 2 }).line([6, 20, 6, 31], { width: 2 }); },
  universalBusiness: (p: Pen) => { p.rect(-28, -10, 56, 36, { fill: 'green' }).curve([-10, -10, -9, -20, 9, -20, 10, -10]).line([-28, 6, 28, 6], { width: 2 }).rect(-7, 1, 14, 11, { fill: 'yellow', width: W }); planetPin(p, 24, -14, 0.7); p.at(-24, -24, () => star(p, 8)); },
  fourthPocket: (p: Pen) => { p.blob([-28, -30, -26, 24, 0, 30, 26, 24, 28, -30], { fill: 'main' }); for (const [x, y] of [[-12, -14], [12, -14], [-12, 11], [12, 11]]) p.shape([x - 9, y - 9, x + 9, y - 9, x + 8, y + 6, x, y + 10, x - 8, y + 6], { fill: x > 0 && y > 0 ? 'yellow' : 'faint', width: 2, ink: 'paper' }); },
  sleepover: (p: Pen) => { for (const [x, fill] of [[-20, 'pink'], [0, 'green'], [20, 'red']] as const) p.blob([x - 9, 28, x - 10, -4, x, -8, x + 10, -4, x + 9, 28], { fill }).circle(x, -14, 8).line([x - 4, -14, x - 1, -14], { width: 1.8 }).line([x + 2, -14, x + 5, -14], { width: 1.8 }); p.line([4, -32, 12, -32, 4, -24, 12, -24], { width: 2 }); },
  patientClock: (p: Pen) => { p.circle(0, 0, 28); for (let a = 0; a < 360; a += 30) p.at(0, 0, () => p.line([22, 0, 25, 0], { width: W }), a); p.dot(0, 0, 3).at(-3, 9, () => face(p, 'happy', 0, 0, 1.2)); },
  robotButler: (p: Pen) => { p.line([0, -26, 0, -34], { width: 3 }).circle(0, -36, 4, { fill: 'red' }).rect(-17, -26, 34, 26, { fill: 'faint' }).circle(-7, -15, 4, { fill: 'yellow', width: 2 }).circle(8, -15, 4, { fill: 'yellow', width: 2 }).line([-6, -6, 7, -6], { width: 2 }).shape([-22, 32, -18, 2, 18, 2, 22, 32], { fill: 'main' }).shape([-9, 8, 0, 13, -9, 18], { fill: 'red', width: 1.6 }).shape([9, 8, 0, 13, 9, 18], { fill: 'red', width: 1.6 }); },
  spareKey: (p: Pen) => { p.shape([-32, 14, 26, 8, 34, 24, -26, 31], { fill: 'green' }).line([-22, 20, 24, 15], { width: 2 }); keyShape(p, 0, -8, 40, 1.05); },
  roomService: (p: Pen) => { p.arc(0, 8, 27, 180, 360, { width: 3 }).blob([-27, 8, -22, -10, 0, -19, 22, -10, 27, 8], { fill: 'yellow' }).circle(0, -23, 4).line([-34, 9, 34, 9], { width: 5 }).line([-14, 9, -14, 26], { width: 3 }).line([14, 9, 14, 26], { width: 3 }).line([-24, 27, 24, 27], { width: 4 }).arc(-6, 6, 14, 200, 260, { width: 2 }); },
  bulkCoupon: (p: Pen) => { p.at(0, 0, () => p.shape([-32, -19, 32, -19, 32, 19, -32, 19], { fill: 'pink' }).line([12, -19, 12, -11]).line([12, -4, 12, 4]).line([12, 11, 12, 19]).circle(-19, -6, 5, { width: W }).circle(-3, 8, 5, { width: W }).line([-2, -11, -20, 13], { width: W }).at(22, 0, () => star(p, 7)), -7); },
  guyShapedGalaxy: (p: Pen) => { const dots = [[0, -20], [0, 4], [-20, -8], [22, -14], [-14, 28], [15, 28]]; p.circle(0, -24, 9, { fill: 'yellow' }).line([0, -14, 0, 4, -14, 28], { ink: 'faint', width: 2 }).line([0, 4, 15, 28], { ink: 'faint', width: 2 }).line([-20, -8, 0, -6, 22, -14], { ink: 'faint', width: 2 }); for (const [x, y] of dots.slice(1)) p.at(x, y, () => star(p, 7)); p.arc(0, 2, 34, 110, 190, { ink: 'pink', width: 3 }).arc(0, 2, 34, 290, 370, { ink: 'pink', width: 3 }); },
  keyRing: (p: Pen) => { p.circle(0, -12, 18, { fill: null, width: 4 }); for (const [x, a] of [[-17, 40], [-6, 14], [6, -14], [17, -40]]) keyShape(p, x, 13, a, 0.72); },
  theoryOfGuy: (p: Pen) => { p.rect(-34, -26, 68, 46, { fill: 'green' }).rect(-34, 20, 68, 6, { fill: 'yellow', width: 2 }); p.at(-17, 14, () => stickman(p, { front: [18, -50], face: 'happy' }), 0, 0.3); p.line([0, -7, 9, -7], { width: 3 }).line([0, 1, 9, 1], { width: 3 }); p.at(21, -3, () => star(p, 10)); },
  lazyWeekend: (p: Pen) => { p.line([-32, -20, -32, 30], { width: 4 }).line([32, -20, 32, 30], { width: 4 }).blob([-32, -10, -14, 12, 14, 12, 32, -10, 16, 22, -16, 22], { fill: 'pink' }).circle(-15, 0, 7).line([-18, -1, -13, -1], { width: 2 }); p.line([2, -24, 12, -24, 2, -14, 12, -14], { width: W }); },
  elevatorMusic: (p: Pen) => { p.rect(-24, -30, 48, 60, { fill: 'faint' }).line([0, -30, 0, 30], { width: W }).shape([-14, -4, -8, -14, -2, -4], { fill: 'yellow', width: 1.8 }).shape([2, 2, 8, 12, 14, 2], { fill: 'yellow', width: 1.8 }).line([30, -6, 30, -26, 40, -29], { width: W }).dot(27, -5, 4).line([-32, 14, -32, -4], { width: W }).dot(-35, 15, 4); },
  eternalSunday: (p: Pen) => { p.circle(0, 0, 18, { fill: 'yellow' }).at(-5, 0, () => face(p, 'sleepy', 0, 0, 1.2)); for (let a = 0; a < 360; a += 45) p.at(0, 0, () => p.line([24, 0, 32, 0], { ink: 'yellow', width: 4 }), a); },
  wrongDoor: (p: Pen) => { p.rect(-20, -32, 38, 62, { fill: 'red' }).rect(-13, -25, 24, 18, { width: 2 }).circle(11, 6, 3, { fill: 'yellow' }).line([-28, 30, 28, 30], { width: 4 }).line([20, -30, 34, -18], { ink: 'yellow', width: 4 }).line([34, -30, 20, -18], { ink: 'yellow', width: 4 }); },
  loadingDock: (p: Pen) => { p.rect(-8, -4, 28, 28, { fill: 'yellow' }).line([-8, 8, 20, 8], { width: 2 }).rect(-2, -24, 20, 20, { fill: 'pink' }).line([-18, -34, -18, 26, 28, 26], { width: 4 }).circle(-14, 31, 5).circle(22, 31, 5); },
  bigBangCafe: (p: Pen) => { p.blob([-22, -4, 18, -4, 14, 24, -18, 24]).arc(19, 8, 9, -80, 80, { width: 3 }).line([-30, 29, 28, 29], { width: 4 }).at(-2, -21, () => star(p, 12)); spark(p, -22, -24, 0.7); spark(p, 18, -28, 0.7); smallGuy(p, 34, 28, 0.2); },
} satisfies Record<string, Draw>;

/** For the Scrapbook. */
const patterned = (fill: 'red' | 'green' | 'pink' | 'yellow' | 'faint' | 'paper', pattern: Draw): Draw => (p) => {
  p.shape([-18, -34, 10, -34, 10, 8, 32, 16, 30, 32, -18, 32], { fill }); pattern(p); p.line([-18, -29, 10, -29], { width: 4 });
};
export const UNIVERSE_BITS: Record<string, Draw> = {
  somethingSmall: nobody(true),
  sock1: patterned('red', (p) => { for (const y of [-14, -2, 10]) p.line([-18, y, 10, y], { ink: 'paper', width: 5 }); }),
  sock2: patterned('green', (p) => { for (const [x, y] of [[-10, -16], [2, -6], [-10, 4], [2, 16], [18, 22]]) p.dot(x, y, 4, 'paper'); }),
  sock3: patterned('yellow', (p) => { p.at(-4, -6, () => star(p, 11, 'red')).at(14, 23, () => star(p, 6, 'red')); }),
  sock4: patterned('pink', (p) => { p.line([-18, -12, -11, -20, -4, -12, 3, -20, 10, -12], { width: 4 }).line([-18, 4, -11, -4, -4, 4, 3, -4, 10, 4], { width: 4 }); }),
  sock5: patterned('faint', (p) => { p.circle(4, 10, 8, { width: W }).line([0, 6, 8, 14], { width: 2 }).line([8, 6, 0, 14], { width: 2 }); }),
  sock6: patterned('paper', (p) => { p.at(-8, -4, () => face(p, 'happy', 0, 0, 1.3)); }),
  ticket: (p) => { p.shape([-34, -22, 34, -22, 34, -8, 28, 0, 34, 8, 34, 22, -34, 22, -34, 8, -28, 0, -34, -8], { fill: 'yellow' }).line([3, -13, -10, 5, 12, 5], { width: 4 }).line([6, -5, 6, 14], { width: 4 }); },
  cakeSlice: (p) => { p.shape([-26, 18, -26, -8, 22, -14, 28, 18], { fill: 'pink' }).line([-26, 5, 26, 3], { ink: 'paper', width: 5 }).blob([-28, -6, -20, -18, 14, -24, 24, -14, 8, -10, -6, -4, -16, -8]).circle(0, -26, 6, { fill: 'red' }); },
  photo: (p) => { p.at(0, 0, () => p.rect(-22, -24, 44, 50).rect(-16, -18, 32, 28, { fill: 'green', width: 2 }).circle(7, -9, 4, { fill: 'yellow', width: 1.6 }).line([-16, 8, -5, -4, 3, 4, 9, -1, 16, 6], { width: 2 }), -8); },
  wrapBubble: (p) => { p.rect(-32, -32, 64, 64, { fill: 'faint' }).circle(0, 0, 25).arc(0, 0, 17, 190, 260, { width: 4 }); },
  noBubble: (p) => { p.rect(-32, -32, 64, 64, { fill: 'faint' }).circle(0, 0, 25, { fill: 'red' }).line([-14, 9, -14, -8, -3, 9, -3, -8], { ink: 'paper', width: 4 }).circle(10, 1, 7, { ink: 'paper', fill: null, width: 4 }); },
  coin: (p) => { p.circle(0, 0, 17, { fill: 'yellow' }).at(0, 0, () => star(p, 9, 'paper')); },
  bowlingBall: (p) => { p.circle(0, 0, 22, { fill: 'red' }).dot(-6, -8, 3).dot(4, -10, 3).dot(1, -1, 3); },
  pins: (p) => { p.line([-46, 42, 46, 42], { width: 4 }); pin(p, -30, 40, 1.3, -3); pin(p, 30, 40, 1.3, 3); pin(p, 0, 42, 1.4); planetPin(p, -15, 14, 0.8); planetPin(p, 16, 14, 0.8); },
};
