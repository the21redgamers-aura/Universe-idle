/** Who and what waits out there: the Blorbs, three walls, ten captains and the small pictures. */
import { face, HEAD, stickman, hats } from './figures.ts';
import { doodle, type Doodle, type Pen } from './pen.ts';
import { cow, fishbowl, moon, spaceRock, spark } from './space-weapons.ts';

type Draw = (p: Pen) => void;
const W = 2.4;

// ---------------------------------------------------------------- Blorbs: round, polite, very disappointed

interface Blorb {
  r?: number;
  /** Arms: where the hands are. */
  hands?: [number, number, number, number];
  mood?: 'sorry' | 'angry' | 'happy';
  onHead?: Draw;
  tie?: boolean;
}
function blorb(p: Pen, { r = 34, hands = [40, -34, -40, -30], mood = 'sorry', onHead, tie = true }: Blorb = {}, body: Draw = () => {}): void {
  const y = -r - 9;
  for (const x of [-r * 0.38, r * 0.38]) p.line([x, y + r * 0.86, x, -1], { width: 4 }).line([x, -1, x + 8, -1], { width: 4 });
  for (const side of [-1, 1]) p.curve([side * r * 0.3, y - r * 0.9, side * r * 0.42, y - r * 1.25, side * r * 0.62, y - r * 1.4], { width: W }).circle(side * r * 0.64, y - r * 1.46, 4, { fill: 'main' });
  p.curve([-r * 0.86, y + 4, (hands[2] - r) / 2, (y + hands[3]) / 2 + 5, hands[2], hands[3]]);
  p.oval(0, y, r * 1.04, r);
  body(p);
  const eye = r * 0.3;
  for (const x of [-r * 0.24, r * 0.4]) {
    p.circle(x, y - r * 0.18, eye, { width: W }).dot(x + eye * 0.25, y - r * 0.12, eye * 0.4);
    if (mood === 'angry') p.line([x - eye, y - r * (x < 0 ? 0.62 : 0.46), x + eye, y - r * (x < 0 ? 0.46 : 0.62)], { width: 3.4 });
    // Half-closed lids: not angry, just disappointed.
    if (mood === 'sorry') p.line([x - eye, y - r * 0.24, x + eye, y - r * 0.24], { width: W });
  }
  if (mood === 'happy') p.arc(r * 0.08, y + r * 0.22, r * 0.26, 15, 165, { width: W });
  else p.arc(r * 0.08, y + r * 0.46, r * 0.2, 200, 340, { width: W });
  if (tie) p.shape([-2, y + r * 0.72, -14, y + r * 0.58, -14, y + r * 0.88], { fill: 'main', width: 2 }).shape([2, y + r * 0.72, 14, y + r * 0.58, 14, y + r * 0.88], { fill: 'main', width: 2 });
  if (onHead) p.at(0, y - r * 0.9, () => onHead(p));
  p.curve([r * 0.86, y + 4, (hands[0] + r) / 2, (y + hands[1]) / 2 + 5, hands[0], hands[1]]);
}
/** The usual kind, with a suitcase: they came to stay. */
const visitor: Draw = (p) => {
  blorb(p, { hands: [42, -24, -42, -62] });
  p.rect(32, -24, 28, 22, { fill: 'yellow' }).curve([40, -24, 41, -31, 50, -31, 51, -24], { width: W }).line([32, -14, 60, -14], { width: 2 });
};
const waving: Draw = (p) => blorb(p, { hands: [44, -96, -42, -30], mood: 'happy' });

const rocky = (p: Pen, x: number, y: number, s: number): void => {
  p.at(x, y, () => {
    p.line([-7, 12, -8, 26, -2, 26], { width: 3 }).line([7, 12, 8, 26, 14, 26], { width: 3 });
    p.shape([-19, 8, -17, -11, -4, -20, 13, -16, 21, -2, 13, 14, -9, 15]);
    p.dot(-2, -5, 2.4).dot(9, -5, 2.4).line([-7, -11, 1, -8], { width: 2 }).line([6, -8, 13, -11], { width: 2 }).line([0, 5, 9, 4], { width: 2 });
  }, 0, s);
};

export const SPACE_DEFENDERS: Record<string, Draw> = {
  // Guards the cheese that is not there.
  moon: (p) => {
    blorb(p, { hands: [40, -42, -42, -30], mood: 'angry' });
    p.blob([32, -26, 34, -62, 66, -52, 66, -24], { fill: 'yellow' }).circle(46, -46, 4.6, { width: 2 }).circle(56, -36, 3.4, { width: 2 }).circle(42, -34, 2.8, { width: 2 });
  },
  // A very tired astronaut with a clipboard.
  station: (p) => {
    p.blob([-20, -70, -22, -30, -10, -28, 14, -28, 24, -32, 22, -70]);
    stickman(p, { front: [30, -50], back: [-22, -44], face: 'worried' }, { hat: () => p.circle(HEAD.x + 3, HEAD.y, 23, { fill: null, width: 4 }).arc(HEAD.x + 3, HEAD.y, 17, 200, 250, { width: 2 }) });
    p.at(38, -54, () => p.rect(-13, -17, 27, 34, { fill: 'paper' }).rect(-5, -21, 11, 7, { fill: 'main' }).line([-7, -7, 8, -7], { width: 2 }).line([-7, 1, 8, 1], { width: 2 }).line([-7, 9, 3, 9], { width: 2 }), 8);
  },
  // Too hot on one side, too cold on the other.
  mercury: (p) => {
    blorb(p, { hands: [40, -26, -42, -26], tie: false, onHead: () => {
      p.blob([-14, 2, -10, -14, 1, -18, 1, 4], { fill: 'yellow' }).line([1, 4, 1, -18]).shape([4, 2, 8, -14, 12, 0, 18, -12, 20, 3], { fill: 'paper', width: 2 });
    } });
    p.blob([34, -56, 40, -68, 44, -54, 40, -50], { width: 2 }).blob([-40, -58, -34, -70, -30, -56, -34, -52], { fill: 'yellow', width: 2 }).line([0, -10, 0, -22], { width: 1.6 });
    p.blob([30, -22, 52, -28, 58, -12, 34, -6], { fill: 'pink' });
  },
  venus: (p) => {
    p.line([40, -30, 46, -112], { width: 3.4 }).blob([4, -92, 16, -118, 46, -128, 76, -116, 86, -90, 72, -98, 58, -88, 46, -98, 32, -88, 18, -98], { fill: 'pink' });
    blorb(p, { hands: [41, -40, -40, -28] });
    for (const [x, y] of [[-34, -96], [-48, -76], [96, -72], [0, -112]]) p.line([x, y, x - 4, y + 10], { ink: 'green', width: 3 });
  },
  // Everyone's favorite small robot, now with a union card.
  mars: (p) => {
    p.rect(-34, -46, 64, 22).shape([-44, -50, 38, -50, 34, -46, -40, -46], { fill: 'main' });
    for (const x of [-30, -2, 26]) p.circle(x, -10, 10).circle(x, -10, 3, { fill: 'main' });
    p.line([-26, -24, -30, -12], { width: 3 }).line([22, -24, 26, -12], { width: 3 }).line([18, -50, 22, -82], { width: 4 });
    p.rect(8, -104, 34, 22).circle(18, -93, 6, { width: W }).circle(33, -93, 6, { width: W }).dot(20, -92, 2.4).dot(35, -92, 2.4).line([12, -106, 22, -109], { width: W }).line([29, -109, 39, -106], { width: W });
    p.line([-34, -40, -50, -58, -42, -66], { width: 4 }).line([-46, -70, -34, -64], { width: 4 }).line([-22, -50, -22, -70], { width: 2 }).circle(-22, -73, 3, { fill: 'red' });
  },
  belt: (p) => { rocky(p, -20, -28, 1.05); rocky(p, 22, -28, 1); rocky(p, 2, -80, 0.8); },
  // Small planet, big handshake.
  ceres: (p) => {
    blorb(p, { r: 22, hands: [34, -34, -28, -20], mood: 'happy' });
    p.blob([30, -24, 32, -48, 40, -58, 48, -56, 54, -66, 64, -58, 74, -60, 76, -48, 84, -42, 78, -28, 60, -14, 42, -14]).line([48, -56, 52, -40], { width: W }).line([64, -57, 64, -42], { width: W });
  },
  jupiter: (p) => {
    blorb(p, { r: 44, hands: [52, -56, -52, -42] }, () => {
      p.curve([-42, -36, 0, -30, 43, -38], { width: 2 }).curve([-38, -26, 0, -20, 38, -27], { width: 2 }).oval(-20, -38, 11, 7, { ink: 'red', fill: 'red' });
    });
    p.shape([48, -44, 48, -68, 64, -68, 68, -44], { fill: 'yellow' }).line([56, -68, 56, -78, 70, -80], { width: 4 }).line([74, -82, 84, -86], { width: 2 }).line([74, -78, 86, -78], { width: 2 });
  },
  // Skates, and a ring that keeps slipping down.
  saturn: (p) => {
    p.arc(0, -40, 58, 180, 360, { width: 4 }, 13);
    blorb(p, { hands: [44, -66, -44, -62], mood: 'happy', tie: false });
    p.arc(0, -40, 58, 0, 180, { width: 4 }, 13).arc(0, -40, 48, 10, 170, { width: 2 }, 9);
    for (const x of [-9, 17]) p.line([x - 10, 1, x + 12, 1], { width: 4 });
  },
  // Lies on its side and has heard every joke.
  uranus: (p) => {
    p.at(0, -42, () => { p.arc(0, 0, 14, 90, 270, { width: 3.4 }, 56); p.at(0, 43, () => blorb(p, { hands: [36, -20, -36, -20] })); p.arc(0, 0, 14, -90, 90, { width: 3.4 }, 56); }, -14);
  },
  neptune: (p) => {
    p.line([44, 0, 48, -96], { width: 4 }).curve([32, -110, 34, -94, 48, -92, 62, -94, 66, -108], { width: 4 }).line([48, -92, 49, -114], { width: 4 });
    blorb(p, { hands: [45, -42, -42, -34], onHead: () => p.at(-18, -14, () => hats.topHat(p), -34, 0.9) });
    for (const y of [-96, -80, -20]) p.curve([-70, y, -58, y - 6, -48, y, -36, y - 4], { ink: 'faint', width: W });
  },
  // Small, furious, and technically a dwarf.
  pluto: (p) => {
    blorb(p, { r: 30, hands: [40, -50, -38, -26], mood: 'angry', onHead: () => p.at(0, 14, () => hats.crown(p), 0, 1.1) }, () => {
      p.blob([-20, -26, -25, -35, -18, -40, -12, -34, -6, -39, -1, -32, -10, -20], { fill: 'pink', width: 2 });
    });
    p.at(50, -58, () => p.rect(-13, -17, 27, 34, { fill: 'paper' }).line([-8, -10, 8, -10], { width: 2 }).line([-8, -3, 8, -3], { width: 2 }).line([-8, 9, 9, 6], { width: 3 }), 12);
  },
};

// ---------------------------------------------------------------- walls: about 110 wide and 170 tall

export const SPACE_WALLS: Record<string, Draw> = {
  venus: (p) => {
    p.blob([-56, -6, -60, -60, -58, -112, 0, -118, 58, -112, 60, -60, 56, -6, 0, 0]).line([-58, -100, 58, -100], { width: 3 });
    for (const side of [-1, 1]) p.blob([side * 58, -88, side * 74, -86, side * 74, -66, side * 58, -64], { fill: 'main' });
    p.blob([-62, -112, -52, -134, 0, -144, 52, -134, 62, -112, 0, -106], { fill: 'pink' }).rect(-14, -156, 28, 14, { fill: 'main' });
    p.circle(0, -58, 24, { fill: 'yellow' }).line([0, -58, 14, -72], { ink: 'red', width: 4 }).circle(0, -58, 3, { fill: 'red', ink: 'red' });
    for (const turn of [-120, -80, -40, 0, 40]) p.at(0, -58, () => p.line([18, 0, 23, 0], { width: 2 }), turn);
    p.line([28, -142, 28, -154], { width: 4 }).curve([28, -156, 20, -164, 32, -168, 24, -178], { ink: 'gray', width: W }).curve([36, -154, 44, -160, 38, -168], { ink: 'gray', width: W });
    p.rect(-46, -134, 12, 26, { fill: 'main' }).rect(34, -134, 12, 26, { fill: 'main' }).line([-40, -20, 40, -20], { ink: 'faint', width: 3 });
  },
  jupiter: (p) => {
    p.blob([-50, 0, -54, -50, -50, -96, -26, -116, 26, -116, 50, -96, 54, -50, 50, 0, 0, 3]);
    p.rect(-18, -136, 36, 20, { fill: 'main' }).shape([-24, -160, 34, -160, 50, -148, 34, -138, -18, -136], { fill: 'red' }).line([-6, -138, -18, -118], { width: 5 }).line([50, -149, 60, -149], { width: 5 });
    p.shape([-42, -88, 42, -88, 44, -20, -44, -20], { fill: 'yellow' }).oval(0, -54, 26, 17, { ink: 'red', fill: 'red' }).circle(0, -54, 31, { fill: null, width: 4 }).line([-22, -76, 22, -32], { width: 4 });
    for (const [x, y, r] of [[-60, -20, 9], [-66, -40, 6], [62, -14, 8], [64, -36, 5], [70, -150, 5], [80, -158, 7]]) p.circle(x, y, r, { width: 2 });
  },
  pluto: (p) => {
    // Forms, forms about forms, and a box of forms.
    for (let i = 0; i < 9; i++) {
      const x = [0, -5, 6, -3, 4, -7, 2, -4, 5][i];
      p.at(x, -i * 15, () => p.shape([-54, 0, -52, -14, 54, -14, 56, 0]).line([-46, -5, 44, -5], { width: 1.6, ink: 'faint' }).line([-46, -9.5, 50, -9.5], { width: 1.6, ink: 'faint' }));
    }
    for (const [x, y, t] of [[-50, -52, -20], [50, -88, 16], [48, -28, 24]]) p.at(x, y, () => p.shape([-12, 0, -9, -20, 14, -18, 12, 3]).line([-5, -13, 8, -12], { width: 2 }).line([-6, -7, 7, -6], { width: 2 }), t);
    p.at(-14, -98, () => p.circle(0, 0, 19, { ink: 'red', width: 4, fill: 'paper' }).line([-10, 4, -2, 10, 11, -8], { ink: 'red', width: 4 }).line([-12, -10, 12, 12], { ink: 'red', width: 3 }), -12);
    p.at(24, -142, () => p.rect(-18, -10, 30, 18, { fill: 'main' }).line([12, -1, 42, 6], { width: 6 }), -28);
    p.rect(-46, -140, 34, 6, { fill: 'main' });
  },
};

export const SPACE_GAGS: Record<string, Draw> = {
  // It was cooking something after all.
  venus: (p) => { p.blob([-14, 8, -16, -4, -6, -12, 6, -13, 16, -4, 13, 9, 0, 13], { fill: 'yellow' }).curve([-6, -16, -10, -22, -4, -26], { ink: 'gray', width: W }).curve([5, -16, 1, -22, 7, -27], { ink: 'gray', width: W }).dot(-5, -2).dot(5, 2).dot(0, 7); },
  // Suds.
  jupiter: (p) => { for (const [x, y, r] of [[-9, 4, 10], [8, 6, 8], [1, -9, 11], [15, -8, 5]]) p.circle(x, y, r, { width: 2 }).arc(x, y, r * 0.6, 200, 260, { width: 1.6 }); },
  // Approved.
  pluto: (p) => { p.at(0, 0, () => p.shape([-14, 18, -14, -18, 14, -18, 14, 18]).line([-8, -10, 8, -10], { width: 2 }).line([-8, -3, 8, -3], { width: 2 }).line([-8, 8, -2, 14, 9, 3], { ink: 'green', width: 4 }), -14); },
};

// ---------------------------------------------------------------- captains, head centered on 0,0 with radius 24

function suit(p: Pen, fill: 'paper' | 'main' = 'paper'): void {
  p.blob([-38, 56, -35, 40, -18, 33, 20, 33, 37, 40, 40, 56, 0, 60], { fill }).oval(1, 31, 24, 6).rect(12, 42, 14, 9, { fill: 'yellow', width: 2 });
}
const eyes = (p: Pen, y = -3): void => { p.dot(-8, y, 2.8).dot(10, y, 2.8); };
const smile = (p: Pen, wide = 9): void => { p.arc(1, 9, wide, 15, 165, { width: W }, 6); };
const bowl = (p: Pen): void => { p.arc(0, -4, 38, 125, 415, { width: W }, 40).arc(0, -4, 31, 205, 245, { width: 2 }); };

export const SPACE_CAPTAINS: (Draw | 'kevin' | 'bolt')[] = [
  // Gary's Cousin Larry: same family, floating rock.
  (p) => { suit(p); p.oval(0, 0, 24, 25); eyes(p); smile(p); p.blob([-12, 6, 1, 3, 14, 6, 9, 11, 1, 8, -8, 11], { fill: 'main', width: 2 }); bowl(p); p.at(8, -60, () => spaceRock(p, 0.95), 12).line([-8, -50, -11, -56], { width: 2 }).line([20, -47, 23, -52], { width: 2 }); },
  // Professor Whiskers: a cat with glasses.
  (p) => { suit(p); p.shape([-24, -10, -22, -38, -6, -23], { fill: 'main' }).shape([24, -10, 22, -38, 6, -23], { fill: 'main' }); p.oval(0, 0, 26, 24); p.circle(-9, -3, 8, { width: W }).circle(10, -3, 8, { width: W }).line([-1, -3, 2, -3], { width: W }).line([-9, -7, -9, 1], { width: 3.4 }).line([10, -7, 10, 1], { width: 3.4 }); p.shape([-3, 7, 5, 7, 1, 11], { fill: 'pink', width: 2 }).curve([-7, 15, -2, 17, 1, 11, 4, 17, 9, 15], { width: W }); for (const s of [-1, 1]) p.line([s * 14, 9, s * 38, 5], { width: 1.8 }).line([s * 14, 12, s * 37, 15], { width: 1.8 }); },
  // Ray: big hair, bigger sunglasses.
  (p) => { suit(p, 'main'); p.oval(0, 0, 23, 25); p.blob([-25, -8, -26, -26, -8, -42, 22, -44, 36, -30, 24, -20, 23, -8, 10, -18, -12, -18], { fill: 'main' }).curve([-10, -30, 6, -36, 22, -34], { ink: 'paper', width: 2 }); p.blob([-20, -9, -1, -8, -3, 4, -16, 5], { fill: 'red' }).blob([3, -8, 22, -9, 18, 5, 6, 4], { fill: 'red' }).line([-1, -6, 4, -6], { width: W }); p.curve([-6, 13, 4, 15, 12, 9], { width: W }); },
  // Captain Up: hair pointing where he is headed, a bit singed.
  (p) => { suit(p); p.shape([-22, -12, -20, -44, -11, -26, -6, -56, 2, -28, 9, -52, 13, -26, 22, -42, 23, -12], { fill: 'main' }); p.oval(0, 0, 24, 24); p.rect(-20, -11, 42, 14, { fill: 'yellow' }); eyes(p, -4); p.oval(1, 13, 5, 6, { fill: 'main', width: W }).dot(-16, 12, 2, 'gray').dot(17, 9, 2, 'gray').curve([26, -44, 32, -50, 27, -58], { ink: 'gray', width: W }); },
  'kevin',
  // Big Luna: a round face, and proud of every crater.
  (p) => { suit(p); p.circle(0, -4, 32, { fill: 'yellow' }).oval(-18, -20, 6, 5, { width: 2 }).oval(20, 8, 4, 3.4, { width: 2 }).oval(8, -26, 4, 3, { width: 2 }); eyes(p, -6); smile(p, 11); p.circle(-28, 10, 4.5, { fill: 'main' }).circle(29, 12, 4.5, { fill: 'main' }).line([-12, -12, -4, -14], { width: W }).line([6, -14, 15, -12], { width: W }); },
  // Stretch: elastic.
  (p) => { suit(p); p.shape([-8, 34, -9, 4, 11, 4, 10, 34]).line([-8, 14, 10, 14], { width: 2 }).line([-8, 24, 10, 24], { width: 2 }); p.oval(0, -20, 20, 26); p.dot(-7, -24, 2.6).dot(8, -24, 2.6).arc(1, -13, 7, 15, 165, { width: W }, 5); p.blob([-21, -28, -14, -48, 12, -48, 22, -28, 0, -36], { fill: 'main' }).line([-23, -34, 24, -34], { ink: 'red', width: 5 }); p.curve([24, -34, 36, -28, 32, -16], { ink: 'red', width: 3 }); },
  // Farmer Jo: straw hat, straw, friend.
  (p) => { suit(p); p.blob([-24, -8, -32, 16, -26, 30, -18, 6], { fill: 'main' }).blob([24, -8, 32, 16, 27, 30, 19, 6], { fill: 'main' }); p.oval(0, 0, 24, 24); eyes(p); smile(p); p.oval(0, -15, 42, 7, { fill: 'yellow' }).blob([-20, -17, -16, -36, 0, -40, 17, -36, 21, -17], { fill: 'yellow' }).line([-19, -20, 20, -20], { ink: 'red', width: 4 }); p.line([9, 13, 26, 20, 30, 16], { ink: 'green', width: 2.6 }); p.at(-34, 58, () => cow(p), 0, 0.55); },
  // Admiral Glow: he spilled some.
  (p) => { for (let i = 0; i < 10; i++) p.at(0, -2, () => p.line([36, 0, 44, 0], { ink: 'green' }), i * 36 - 90); suit(p, 'main'); p.oval(0, 0, 25, 25, { ink: 'green' }); p.blob([-27, -12, -30, -28, 0, -38, 30, -28, 27, -12, 0, -16]).line([-25, -12, 26, -12], { width: 6 }).dot(0, -24, 4, 'yellow'); eyes(p); p.blob([-13, 9, 1, 6, 15, 9, 10, 15, 1, 11, -8, 15], { fill: 'green', ink: 'green', width: 2 }); },
  'bolt',
];

// ---------------------------------------------------------------- small pictures: perks, launch sites, stances

const planet = (p: Pen, r: number): void => {
  const land = { ink: 'paper', fill: 'green', width: r * 0.05 } as const;
  p.circle(0, 0, r, { fill: 'blue' });
  p.blob([-r * 0.86, -r * 0.3, -r * 0.6, -r * 0.7, -r * 0.1, -r * 0.8, r * 0.02, -r * 0.5, -r * 0.3, -r * 0.3, -r * 0.4, 0, -r * 0.7, -r * 0.05], land);
  p.blob([-r * 0.4, r * 0.14, -r * 0.12, r * 0.2, -r * 0.1, r * 0.5, -r * 0.3, r * 0.86, -r * 0.44, r * 0.5], land);
  p.blob([r * 0.24, -r * 0.6, r * 0.62, -r * 0.62, r * 0.88, -r * 0.2, r * 0.7, 0, r * 0.76, r * 0.3, r * 0.5, r * 0.62, r * 0.36, r * 0.1, r * 0.16, -r * 0.1], land);
};
const telescope: Draw = (p) => {
  p.line([0, 4, -16, 34], { width: 4 }).line([0, 4, 16, 34], { width: 4 }).line([0, 4, 0, 32], { width: 4 });
  p.at(0, 0, () => p.rect(-32, -7, 22, 14).rect(-10, -10, 24, 20, { fill: 'yellow' }).rect(14, -13, 22, 26, { fill: 'main' }), -28);
  spark(p, 30, -34, 0.8);
  spark(p, 8, -40, 0.5);
};
const chart = (p: Pen, dots: [number, number][]): void => {
  p.shape([-32, -24, 32, -26, 32, 24, -32, 26]).line(dots.flat(), { ink: 'faint', width: 2 });
  for (const [x, y] of dots) p.circle(x, y, 4, { fill: 'yellow', width: 2 });
};
const shield = (p: Pen, x: number, y: number, s: number, fill: 'yellow' | 'paper' = 'yellow'): void => { p.at(x, y, () => p.blob([0, -24, 20, -17, 19, 6, 0, 24, -19, 6, -20, -17], { fill }), 0, s); };

export const SPACE_ICONS = {
  telescope,
  earth: (p: Pen) => planet(p, 24),
  solar: (p: Pen) => { p.circle(-16, 8, 15, { fill: 'yellow' }).arc(-16, 8, 34, -75, 20, { ink: 'faint', width: 2 }).circle(10, -14, 7, { fill: 'red' }).circle(26, 14, 5); },
  moonMedal: (p: Pen) => { p.shape([-14, -40, -4, -40, 4, -12, -4, -8], { fill: 'red' }).shape([14, -40, 4, -40, -4, -12, 4, -8], { fill: 'main' }).at(0, 8, () => moon(p, 19)); },
  attack: (p: Pen) => { for (const s of [-1, 1]) p.at(0, 0, () => p.shape([-3.5, 8, -3.5, -24, 0, -31, 3.5, -24, 3.5, 8]).line([-9, 9, 9, 9], { width: 4 }).line([0, 9, 0, 21], { width: 4 }), s * 42); },
  defend: (p: Pen) => { shield(p, 0, 0, 1.2); p.line([-10, 0, -2, 9, 12, -10], { width: 4 }); },
  loot: (p: Pen) => { p.blob([-22, 26, -26, 4, -8, -12, 8, -12, 26, 4, 22, 26], { fill: 'yellow' }).blob([-10, -14, -15, -28, 0, -23, 15, -28, 10, -14]).line([-10, -13, 10, -13], { width: 4 }).at(0, 9, () => p.shape([-9, 3, -6, -7, 3, -8, 9, 0, 5, 8, -5, 8], { width: 2 })); },
  blorb: (p: Pen) => p.at(0, 30, () => blorb(p, {}), 0, 0.72),

  moonRocks: (p: Pen) => { for (const [x, y, s] of [[-15, 10, 1], [15, 11, 0.95], [0, -12, 1.05]]) p.at(x, y, () => spaceRock(p, s)); },
  autoDefend: (p: Pen) => { shield(p, 0, 2, 1.25); p.circle(0, 0, 11).line([0, 0, 0, -7], { width: 2 }).line([0, 0, 6, 3], { width: 2 }); },
  spaceBusiness: (p: Pen) => { p.rect(-28, -10, 56, 36, { fill: 'yellow' }).curve([-10, -10, -9, -20, 9, -20, 10, -10]).line([-28, 6, 28, 6], { width: 2 }).rect(-5, 1, 10, 10, { fill: 'main' }); spark(p, -20, -26, 0.8); spark(p, 24, -28, 0.6); },
  frequentFlyers: (p: Pen) => { p.rect(-32, -20, 64, 40).rect(-32, -20, 64, 12, { fill: 'main' }).circle(-17, 6, 9, { fill: 'yellow' }).line([0, 0, 24, 0], { width: 2 }).line([0, 8, 24, 8], { width: 2 }); },
  longerTether: (p: Pen) => { p.curve([-34, 24, -20, -6, -4, 20, 8, -10, 16, -8], { width: 3.4 }).at(16, 28, () => { stickman(p, { front: [26, -84], back: [-24, -76], face: 'happy' }); fishbowl(p); }, 14, 0.46); },
  cargoRobot: (p: Pen) => { p.rect(-16, -32, 32, 24).rect(-10, -26, 20, 8, { fill: 'main' }).dot(-4, -22, 2, 'yellow').dot(5, -22, 2, 'yellow').line([0, -32, 0, -40]).circle(0, -42, 2.6, { fill: 'red' }).rect(-20, -8, 40, 32, { fill: 'yellow' }).line([-20, 8, 20, 8], { width: 2 }).line([-20, -4, -30, 8, -20, 14]).line([20, -4, 30, 8, 20, 14]); },
  starChart: (p: Pen) => chart(p, [[-20, 10], [0, -12], [20, 4]]),
  betterStarChart: (p: Pen) => { p.at(5, -5, () => p.shape([-32, -24, 32, -26, 32, 24, -32, 26]), 7); chart(p, [[-24, 14], [-14, -8], [-3, 6], [6, -14], [14, 4], [25, -6], [22, 16]]); },
  spaceMail: (p: Pen) => { p.shape([-28, -14, 28, -14, 28, 22, -28, 22]).line([-28, -14, 0, 8, 28, -14]).circle(20, 14, 7, { fill: 'red', width: 2 }).line([-44, -4, -34, -4], { width: 2 }).line([-46, 6, -34, 6], { width: 2 }).line([-42, 16, -34, 16], { width: 2 }); },
  zeroGravityDiscount: (p: Pen) => { p.at(4, 0, () => p.blob([-20, -16, 14, -20, 30, 0, 14, 20, -20, 16, -26, 0], { fill: 'yellow' }).circle(20, 0, 3.4, { width: 2 }).line([-10, 9, 8, -9]).circle(-8, -6, 4, { width: W }).circle(6, 6, 4, { width: W }), -18).curve([28, -8, 38, -20, 30, -30], { width: 2 }); },
  famousOnTheMoon: (p: Pen) => { p.at(0, 6, () => moon(p, 27)).at(0, 6, () => { p.shape([0, -17, 5, -5, 17, -5, 7, 3, 11, 15, 0, 8, -11, 15, -7, 3, -17, -5, -5, -5], { fill: 'paper' }); }); },
  moonFaceOfGuy: (p: Pen) => { p.circle(0, 0, 30, { fill: 'yellow' }).oval(-18, -16, 5, 4, { width: 2 }).oval(20, 16, 4, 3, { width: 2 }).oval(-14, 18, 3.4, 3, { width: 2 }); face(p, 'happy', -7, 0, 2); },
  floatingNap: (p: Pen) => { p.at(-2, 14, () => { p.blob([-30, 2, -14, -8, 28, -6, 30, 4, 0, 9], { fill: 'pink' }).circle(-20, -12, 9).line([-24, -13, -20, -13], { width: 2 }).line([-17, -13, -13, -13], { width: 2 }); }, -12); p.line([6, -14, 14, -14, 6, -6, 14, -6]).line([20, -30, 32, -30, 20, -18, 32, -18]); },
  cryoSleep: (p: Pen) => { p.blob([-18, 30, -20, -20, 0, -36, 20, -20, 18, 30], { fill: 'paper' }).at(0, 26, () => stickman(p, { front: [14, -50], back: [-14, -50], face: 'sleepy', lean: 0 }), 0, 0.5).line([-22, 30, 22, 30], { width: 5 }); for (const [x, y] of [[-30, -14], [30, -4]]) for (const t of [0, 60, 120]) p.at(x, y, () => p.line([-7, 0, 7, 0], { width: 2 }), t); },
  biggerNet: (p: Pen) => { p.line([-28, 28, -4, 4], { width: 4 }).oval(12, -12, 20, 20, { fill: null }).curve([-5, 0, 6, 24, 30, 6], { width: 2 }).line([0, -26, 28, 2], { width: 1.8 }).line([-6, -14, 20, 10], { width: 1.8 }).line([24, -26, -4, 2], { width: 1.8 }).line([31, -14, 6, 10], { width: 1.8 }); },
  trampoline: (p: Pen) => { p.oval(0, 16, 32, 8, { fill: 'main' }).line([-24, 20, -28, 32], { width: 4 }).line([24, 20, 28, 32], { width: 4 }).at(0, -2, () => stickman(p, { front: [24, -96], back: [-24, -96], feet: [-22, 22], face: 'happy' }), 0, 0.36); },
  volcano: (p: Pen) => { p.shape([-34, 28, -12, -10, 12, -10, 34, 28]).blob([-12, -10, -8, 6, -2, -2, 4, 10, 12, -10, 0, -14], { fill: 'red', width: 2 }).circle(-8, -24, 4, { fill: 'red', width: 2 }).circle(6, -32, 5, { fill: 'red', width: 2 }).circle(16, -20, 3, { fill: 'red', width: 2 }); },
  verytallstairs: (p: Pen) => { p.line([-34, 28, -34, 18, -22, 18, -22, 8, -10, 8, -10, -2, 2, -2, 2, -12, 14, -12, 14, -22, 26, -22, 26, -34], { width: 4 }).at(-28, 18, () => stickman(p, { front: [16, -46], face: 'worried' }), 0, 0.2); spark(p, 32, -38, 0.6); },
} satisfies Record<string, Draw>;

// ---------------------------------------------------------------- things that fly by

function once(make: () => Doodle): () => Doodle {
  let art: Doodle | undefined;
  return () => (art ??= make());
}
export const visitorArt = once(() => doodle(visitor, 'red'));
export const wavingArt = once(() => doodle(waving, 'red'));
export const saucerArt = once(() => doodle((p) => {
  p.at(0, -8, () => blorb(p, { r: 24, hands: [32, -20, -32, -20] }), 0, 0.9);
  p.blob([-62, -4, -34, -18, 34, -18, 62, -4, 34, 12, -34, 12]).line([-54, -4, 54, -4], { width: 2 });
  for (const x of [-34, -12, 10, 32]) p.circle(x, 3, 4, { fill: 'yellow', width: 2 });
}, 'red'));
/** About 50 in radius. */
export const bigEarth = once(() => doodle((p) => planet(p, 50)));
export const spaceRockArt = once(() => doodle((p) => spaceRock(p)));
