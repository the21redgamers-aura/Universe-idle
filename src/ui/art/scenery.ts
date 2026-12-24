/** What you see far behind the fight: one view per territory, about 380 wide and 130 tall, standing on y = 0 around x = 0. */
import { LAND_OF_LEVEL, LAND_OF_PLACE, LANDS } from '../../data/lands.ts';
import { doodle, type Doodle, type Ink, type Pen } from './pen.ts';

type Draw = (p: Pen) => void;
const THIN = 1.8;

const each = (spots: [number, number, number?][], draw: Draw) => (p: Pen): void => {
  for (const [x, y, size = 1] of spots) p.at(x, y, () => draw(p), 0, size);
};
const cloud: Draw = (p) => { p.as('sky', () => p.blob([-26, 0, -30, -10, -16, -14, -10, -24, 6, -24, 12, -15, 28, -13, 28, 0])); };
const pine: Draw = (p) => { p.rect(-3, -8, 6, 8).shape([-16, -6, 0, -32, 16, -6], { fill: 'green' }).shape([-12, -22, 0, -46, 12, -22], { fill: 'green' }); };
const tree: Draw = (p) => { p.rect(-3, -20, 6, 20).blob([-18, -20, -20, -38, 0, -52, 20, -38, 18, -20, 0, -16], { fill: 'green' }); };
const palm: Draw = (p) => {
  p.curve([0, 0, 5, -24, 0, -52], { width: 5 });
  for (const [x, y] of [[-28, -44], [-20, -66], [24, -68], [30, -44]]) p.blob([0, -52, x * 0.5, -58 + (y + 52) * 0.6, x, y, x * 0.5, -50 + (y + 52) * 0.3], { fill: 'green', width: 2 });
  p.dot(-3, -47, 3.4).dot(5, -46, 3.4);
};
const hill = (wide: number, tall: number, fill: Ink = 'paper'): Draw => (p) => { p.as('land', () => p.blob([-wide, 2, -wide * 0.6, -tall * 0.7, 0, -tall, wide * 0.6, -tall * 0.7, wide, 2], { fill })); };
const peak = (wide: number, tall: number): Draw => (p) => {
  p.shape([-wide, 0, 0, -tall, wide, 0]).shape([-wide * 0.3, -tall * 0.7, 0, -tall, wide * 0.3, -tall * 0.7, wide * 0.1, -tall * 0.62, -wide * 0.08, -tall * 0.72], { width: THIN, fill: 'faint' });
};
const house = (roof: Ink): Draw => (p) => { p.rect(-16, -24, 32, 24).shape([-21, -23, 0, -42, 21, -23], { fill: roof }).rect(-4, -13, 8, 13, { width: THIN }); };
const sheep: Draw = (p) => { p.line([-5, 0, -5, -6], { width: 2.4 }).line([5, 0, 5, -6], { width: 2.4 }).blob([-12, -6, -13, -16, 0, -20, 12, -16, 11, -6]).circle(13, -15, 4, { fill: 'gray' }); };
const waves = (from: number, to: number): Draw => (p) => { for (let x = from, i = 0; x < to; x += 34, i++) p.curve([x, -4 - (i % 2) * 5, x + 8, -9 - (i % 2) * 5, x + 16, -4 - (i % 2) * 5, x + 24, -9 - (i % 2) * 5], { width: THIN }); };
const crater: Draw = (p) => { p.oval(0, -3, 24, 6).arc(0, -3, 15, 180, 350, { width: THIN }, 3); };
const planet = (r: number, fill: Ink = 'paper'): Draw => (p) => { p.circle(0, 0, r, { fill }).curve([-r * 0.8, -r * 0.2, 0, r * 0.05, r * 0.85, -r * 0.25], { width: THIN }).curve([-r * 0.7, r * 0.45, 0, r * 0.6, r * 0.7, r * 0.4], { width: THIN }); };
const rock: Draw = (p) => { p.shape([-18, -4, -14, -20, 2, -26, 17, -16, 19, -2, 0, 4]).line([-4, -16, 4, -9], { width: THIN }); };
const lamp: Draw = (p) => { p.line([0, 0, 0, -50, 12, -56], { width: 3 }).blob([6, -56, 20, -60, 20, -50, 8, -50], { fill: 'yellow' }); };
const chair: Draw = (p) => { p.line([-11, 0, -11, -36], { width: 3 }).line([11, 0, 11, -16], { width: 3 }).rect(-13, -21, 26, 6, { fill: 'pink' }); };
const sock = (fill: Ink): Draw => (p) => { p.blob([-8, -40, 8, -40, 8, -16, 22, -6, 18, 2, -2, 1, -9, -10], { fill }).line([-8, -33, 8, -33], { width: THIN }); };
const lines = (x: number, y: number, wide: number, count: number, gap = 12): Draw => (p) => { for (let i = 0; i < count; i++) p.line([x, y + i * gap, x + wide * (i % 3 === 2 ? 0.7 : 1), y + i * gap], { width: THIN }); };
const paper = (x: number, y: number, w: number, h: number, turn: number, inside: Draw = () => {}): Draw => (p) => { p.at(x, y, () => { p.rect(-w / 2, -h, w, h); inside(p); }, turn); };

const EARTH: Record<string, Draw> = {
  // The tower leans on a slice of pizza.
  italy: (p) => {
    each([[-150, 0, 1.2], [150, 0, 1.1]], hill(60, 40, 'green'))(p);
    p.at(10, 0, () => { p.rect(-17, -108, 34, 108); for (let y = -90; y < -6; y += 20) { p.line([-19, y, 19, y], { width: 2.4 }); for (const x of [-9, 0, 9]) p.line([x, y + 4, x, y + 15], { width: THIN }); } p.rect(-12, -124, 24, 16).oval(0, -124, 14, 4); }, 7);
    p.shape([44, 0, 104, 0, 66, -54], { fill: 'yellow' }).blob([42, 0, 74, 6, 106, 0, 74, -8], { fill: 'pink' }).circle(68, -30, 6, { fill: 'red' }).circle(82, -14, 6, { fill: 'red' }).circle(60, -14, 5, { fill: 'red' });
    each([[-96, 0], [130, 0, 0.8]], (q) => { q.blob([-8, 0, -11, -30, 0, -62, 11, -30, 8, 0], { fill: 'green' }); })(p);
  },
  belgium: (p) => {
    for (const [x, tall, fill] of [[-96, 62, 'pink'], [-62, 78, 'yellow'], [-28, 66, 'paper'], [6, 84, 'pink'], [40, 70, 'yellow']] as [number, number, Ink][]) {
      p.shape([x, 0, x, -tall, x + 8, -tall, x + 8, -tall - 10, x + 17, -tall - 20, x + 26, -tall - 10, x + 26, -tall, x + 34, -tall, x + 34, 0], { fill });
      for (const y of [-tall + 12, -tall + 32]) for (const wx of [8, 20]) p.rect(x + wx, y, 6, 9, { width: THIN });
    }
    p.at(118, 0, () => { p.shape([-22, -46, 22, -46, 14, 0, -14, 0], { fill: 'red' }); for (const [x, y] of [[-16, -72], [-8, -82], [0, -70], [8, -84], [15, -74]]) p.line([x * 0.8, -46, x, y], { width: 7 }).line([x * 0.8, -48, x, y + 1], { ink: 'yellow', width: 3.4 }); });
  },
  norway: (p) => {
    each([[-130, 0], [140, 0, 0.9]], peak(70, 104))(p); peak(80, 124)(p); peak(46, 66)(p);
    waves(-60, 70)(p); each([[-74, 0, 1.1], [84, 0], [104, 0, 0.8]], pine)(p); p.at(60, 0, () => house('red')(p), 0, 0.7);
  },
  france: (p) => {
    each([[-150, 0], [150, 0, 1.2]], tree)(p); each([[-110, 0], [104, 0]], house('gray'))(p);
    p.line([-46, 0, -20, -46, -8, -90, 0, -128, 8, -90, 20, -46, 46, 0], { width: 3.4 }).line([-26, 0, -14, -20, 0, -26, 14, -20, 26, 0], { width: 2.4 }).rect(-24, -50, 48, 6).rect(-12, -86, 24, 5);
    p.line([-32, -26, 20, -46, -14, -60, 11, -84], { width: THIN }).line([32, -26, -20, -46, 14, -60, -11, -84], { width: THIN });
  },
  egypt: (p) => {
    p.circle(118, -112, 14, { fill: 'yellow' });
    for (const [x, s] of [[-92, 0.8], [96, 0.66], [0, 1.1]]) p.at(x, 0, () => { p.shape([-76, 0, 0, -100, 76, 0], { fill: 'yellow' }).line([0, -100, 22, 0], { width: 2.4 }); for (const y of [-24, -48, -72]) p.line([-76 * (1 + y / 100) + 4, y, 18, y + 3], { width: THIN }); }, 0, s);
    each([[-160, 0], [168, 0, 0.8]], palm)(p);
  },
  kenya: (p) => {
    peak(120, 92)(p); p.circle(-120, -92, 15, { fill: 'yellow' });
    each([[-112, 0], [92, 0, 1.3], [160, 0, 0.8]], (q) => { q.line([0, 0, 0, -30, -14, -46], { width: 4 }).line([0, -30, 14, -46], { width: 4 }).blob([-36, -46, -20, -58, 20, -58, 38, -46, 0, -42], { fill: 'green' }); })(p);
    p.at(40, 0, () => { p.line([-12, 0, -12, -28], { width: 3 }).line([8, 0, 8, -28], { width: 3 }).blob([-18, -26, -14, -40, 8, -44, 14, -30], { fill: 'yellow' }).line([10, -40, 24, -84], { width: 9 }).line([10, -40, 24, -84], { ink: 'yellow', width: 4 }).blob([18, -84, 24, -92, 40, -84, 26, -80], { fill: 'yellow' }); });
  },
  madagascar: (p) => {
    each([[-140, 0, 1.2], [130, 0, 1.4]], hill(56, 34, 'green'))(p);
    each([[-84, 0], [-10, 0, 1.25], [64, 0, 1.05], [128, 0, 0.8]], (q) => { q.blob([-12, 0, -15, -40, -10, -74, 10, -74, 15, -40, 12, 0], { fill: 'pink' }); for (const x of [-26, -12, 10, 26]) q.line([x * 0.3, -72, x, -90], { width: 3 }).oval(x, -94, 11, 5, { fill: 'green', width: 2 }); })(p);
    p.curve([24, -6, 36, -40, 28, -62], { width: 7 }).line([31, -16, 34, -24], { ink: 'paper', width: 5 }).line([33, -36, 32, -46], { ink: 'paper', width: 5 });
  },
  southAfrica: (p) => {
    p.shape([-170, 0, -128, -58, -96, -66, -84, -96, 74, -98, 86, -64, 130, -50, 176, 0]); for (const [x, y] of [[-60, -84], [-30, -90], [4, -86], [36, -90], [62, -82]]) p.line([x, y, x + 3, y + 46], { width: THIN });
    p.blob([-94, -92, -60, -104, 0, -108, 62, -104, 86, -92, 60, -88, 0, -92, -60, -86], { fill: 'faint' });
    each([[-110, 0], [-76, 0, 0.8], [112, 0]], house('red'))(p); each([[146, 0, 0.9]], tree)(p);
  },
  mongolia: (p) => {
    each([[-120, 0, 1.3], [30, 0, 1.6], [140, 0, 1.1]], hill(80, 32, 'green'))(p); each([[-60, -104], [70, -112, 1.2], [150, -92, 0.7]], cloud)(p);
    each([[-60, 0, 1.2], [50, 0, 1.5], [128, 0]], (q) => { q.blob([-28, -20, -20, -34, 0, -42, 20, -34, 28, -20]).rect(-26, -22, 52, 22).line([-26, -15, 26, -15], { ink: 'red', width: 3 }).rect(-6, -16, 12, 16, { fill: 'yellow', width: 2 }); })(p);
  },
  thailand: (p) => {
    each([[-140, 0, 1.2], [142, 0, 1.1]], palm)(p);
    each([[-70, 0, 0.72], [84, 0, 0.72], [4, 0, 1.15]], (q) => { q.shape([-32, 0, -32, -10, -24, -10, -24, -22, -16, -22, -12, -44, -5, -66, 0, -106, 5, -66, 12, -44, 16, -22, 24, -22, 24, -10, 32, -10, 32, 0], { fill: 'yellow' }).line([-16, -30, 16, -30], { width: THIN }).line([-11, -48, 11, -48], { width: THIN }); })(p);
  },
  japan: (p) => {
    p.shape([-150, 0, -40, -94, -22, -110, 22, -110, 40, -94, 150, 0]).shape([-54, -82, -22, -110, 22, -110, 54, -82, 34, -70, 18, -82, 0, -66, -18, -82, -36, -70], { fill: 'faint', width: 2 }).circle(112, -98, 15, { fill: 'red' });
    p.at(50, 0, () => { p.rect(-26, -56, 6, 56, { fill: 'red' }).rect(20, -56, 6, 56, { fill: 'red' }).shape([-42, -72, 0, -66, 42, -72, 38, -60, -38, -60], { fill: 'red' }).rect(-30, -50, 60, 5, { fill: 'red' }); });
    each([[-88, 0], [130, 0, 1.1]], (q) => { q.line([0, 0, 2, -28], { width: 5 }).blob([-22, -24, -24, -42, 0, -56, 24, -42, 22, -24, 0, -20], { fill: 'pink' }); })(p);
  },
  china: (p) => {
    each([[-120, 0, 1.2], [10, 0, 1.5], [140, 0, 1.2]], hill(70, 46, 'green'))(p);
    p.line([-180, -34, -120, -62, -60, -44, 10, -76, 80, -46, 140, -62, 186, -36], { width: 11 }).line([-180, -34, -120, -62, -60, -44, 10, -76, 80, -46, 140, -62, 186, -36], { ink: 'paper', width: 6 });
    each([[-120, -56], [10, -70, 1.1], [140, -56]], (q) => { q.rect(-12, -26, 24, 28).shape([-18, -25, 0, -38, 18, -25], { fill: 'red' }).rect(-4, -18, 8, 9, { width: THIN }); })(p);
  },
  canada: (p) => {
    each([[-120, 0], [-10, 0, 1.15], [120, 0, 0.9]], peak(76, 92))(p); each([[-150, 0, 1.2], [-104, 0], [-70, 0, 1.3], [84, 0, 1.3], [126, 0], [160, 0, 1.2]], pine)(p);
    p.at(16, 0, () => { p.rect(-28, -26, 56, 26); for (const y of [-19, -12, -5]) p.line([-28, y, 28, y], { width: THIN }); p.shape([-36, -25, 0, -50, 36, -25], { fill: 'red' }).rect(-6, -17, 12, 17, { fill: 'yellow', width: 2 }); });
  },
  mexico: (p) => {
    p.circle(-112, -100, 15, { fill: 'yellow' });
    for (let i = 0; i < 5; i++) p.rect(-74 + i * 14, -20 - i * 18, 148 - i * 28, 20, { fill: i === 4 ? 'red' : 'yellow' });
    p.shape([-10, 0, -7, -90, 7, -90, 10, 0], { width: 2 }); for (let y = -82; y < 0; y += 11) p.line([-8, y, 8, y], { width: THIN });
    each([[-126, 0, 1.2], [112, 0, 1.4], [160, 0, 0.9]], (q) => { q.blob([-6, 0, -7, -46, 0, -54, 7, -46, 6, 0], { fill: 'green' }).curve([-6, -18, -19, -20, -19, -36], { ink: 'main', width: 6 }).curve([6, -26, 18, -28, 18, -42], { ink: 'main', width: 6 }); })(p);
  },
  jamaica: (p) => {
    p.circle(0, -88, 20, { fill: 'yellow' }); each([[-110, 0, 1.1], [130, 0, 1.2]], hill(70, 40, 'green'))(p); waves(-50, 80)(p);
    each([[-80, 0, 1.5], [-46, 0, 1.1], [98, 0, 1.6]], palm)(p); p.curve([-78, -46, -30, -18, 0, -16, 60, -26, 98, -52], { ink: 'red', width: 3 });
    p.at(150, 0, () => { p.line([0, 0, 0, -44], { width: 3 }).blob([-28, -38, -16, -56, 16, -56, 28, -38], { fill: 'pink' }); });
  },
  unitedStates: (p) => {
    for (const [x, w, tall] of [[-160, 26, 52], [-130, 30, 84], [-96, 24, 66], [-68, 32, 108], [-32, 26, 78], [70, 30, 92], [104, 26, 64], [134, 32, 82]]) { p.rect(x, -tall, w, tall); for (let y = -tall + 9; y < -10; y += 14) for (let wx = 6; wx < w - 6; wx += 9) p.rect(x + wx, y, 4, 6, { width: 1.2, fill: 'yellow' }); }
    p.line([-52, -108, -52, -126], { width: 2.4 }).at(28, 0, () => { p.line([0, 0, 0, -62], { width: 5 }).blob([-32, -66, -30, -86, 0, -96, 30, -86, 32, -66], { fill: 'yellow' }).rect(-34, -68, 68, 8, { fill: 'red' }).blob([-32, -58, 32, -58, 28, -48, -28, -48], { fill: 'yellow' }); });
  },
  brazil: (p) => {
    each([[-130, 0, 1.2], [140, 0, 1.3]], hill(66, 50, 'green'))(p); p.blob([-40, 2, -34, -60, -10, -92, 18, -88, 40, -50, 52, 2], { fill: 'green' });
    each([[-90, 0, 1.2], [92, 0, 1.3], [160, 0]], palm)(p); p.at(62, 0, () => { p.circle(0, -14, 14).shape([-5, -18, 0, -22, 5, -18, 3, -11, -3, -11], { fill: 'main', width: 1 }).line([0, -22, 0, -28], { width: THIN }).line([5, -18, 12, -20], { width: THIN }).line([-5, -18, -12, -20], { width: THIN }); });
  },
  peru: (p) => {
    peak(70, 126)(p); each([[-116, 0], [116, 0, 0.9]], peak(84, 88))(p);
    for (let i = 0; i < 4; i++) p.shape([-96 + i * 16, -i * 14, 100 - i * 16, -i * 14, 94 - i * 16, -14 - i * 14, -90 + i * 16, -14 - i * 14], { fill: i % 2 ? 'paper' : 'green' });
    p.at(74, -14, () => { p.line([-9, 0, -9, -12], { width: 3 }).line([7, 0, 7, -12], { width: 3 }).blob([-15, -10, -14, -24, 6, -26, 13, -14]).line([9, -20, 13, -42], { width: 8 }).blob([8, -42, 12, -50, 24, -44, 14, -38]); });
  },
  chile: (p) => {
    for (const [x, tall] of [[-150, 80], [-96, 104], [-40, 88], [18, 124], [78, 96], [134, 110], [170, 70]]) p.at(x, 0, () => peak(44, tall)(p));
    each([[-70, 0, 1.1], [-20, 0, 1.3], [30, 0, 1.1]], (q) => { q.blob([-12, 0, -14, -34, -10, -50, 10, -50, 13, -34, 12, 0], { fill: 'gray' }).line([-9, -36, 10, -36], { ink: 'paper', width: 3 }).line([0, -34, 5, -22, -2, -22], { ink: 'paper', width: 2 }); })(p);
  },
  argentina: (p) => {
    each([[-130, 0, 0.8], [130, 0, 0.7]], peak(80, 90))(p); each([[-70, 0], [150, 0, 1.2]], tree)(p); p.line([-180, -14, 180, -14], { width: 2 }); for (let x = -172; x < 180; x += 28) p.line([x, 0, x, -22], { width: 3 });
    each([[-24, 0, 1.3], [70, 0]], (q) => { q.line([-16, 0, -16, -14], { width: 4 }).line([14, 0, 14, -14], { width: 4 }).blob([-24, -12, -24, -34, 18, -36, 24, -14]).blob([-14, -20, -10, -32, 2, -28, 0, -18], { fill: 'main', width: 1 }).blob([16, -32, 26, -44, 40, -34, 30, -24]).line([22, -42, 18, -50], { width: 2.4 }).line([32, -42, 38, -49], { width: 2.4 }); })(p);
  },
  newZealand: (p) => {
    peak(90, 110)(p); each([[-120, 0, 1.4], [-20, 0, 1.5], [110, 0, 1.5]], hill(74, 36, 'green'))(p);
    each([[-130, -34], [-96, -20, 0.9], [-40, -34, 1.1], [4, -22], [50, -8, 1.2], [92, -40, 0.9], [130, -26], [160, -6, 1.1], [-166, -8]], sheep)(p);
  },
  fiji: (p) => {
    p.circle(20, -96, 18, { fill: 'yellow' }); each([[-100, 0, 1.2], [116, 0, 1.2]], hill(58, 26, 'green'))(p); waves(-60, 90)(p); each([[-110, 0, 1.6], [-28, 0, 1.4], [120, 0, 1.6]], palm)(p);
    p.blob([-106, -44, -70, -20, -34, -42, -44, -28, -70, -10, -98, -30], { fill: 'pink' }).at(70, 0, () => { p.line([-20, 0, -20, -20], { width: 3 }).line([20, 0, 20, -20], { width: 3 }).rect(-24, -36, 48, 18).shape([-32, -34, 0, -60, 32, -34], { fill: 'yellow' }); });
  },
  tonga: (p) => {
    waves(-180, 180)(p); each([[-116, 0, 1.4], [142, 0, 1.4]], palm)(p);
    p.blob([-54, -6, -30, -46, 14, -58, 56, -44, 70, -18, 92, -42, 104, -34, 92, -12, 62, 0, 0, 2], { fill: 'faint' }).curve([-46, -14, -20, -6, 20, -6], { width: 2 }).dot(-28, -24, 3).curve([4, -58, 0, -84, -18, -92], { width: 3 }).curve([6, -58, 8, -86, 24, -92], { width: 3 });
  },
  australia: (p) => {
    p.circle(-110, -98, 16, { fill: 'yellow' }).blob([-128, 2, -116, -44, -70, -62, 20, -64, 82, -54, 116, -34, 126, 2], { fill: 'red' }); for (const x of [-84, -46, -6, 34, 72]) p.curve([x, -54, x + 4, -30, x - 2, -8], { width: THIN });
    each([[-150, 0, 1.1], [150, 0, 1.2]], tree)(p); p.at(96, 0, () => { p.line([0, 0, 0, -52], { width: 4 }).shape([0, -88, 20, -68, 0, -48, -20, -68], { fill: 'yellow' }).blob([-6, -62, -4, -74, 6, -70, 7, -62], { fill: 'main', width: 1 }); });
  },
  penguinEmpire: (p) => {
    each([[-124, 0], [30, 0, 1.3], [140, 0, 0.9]], (q) => { q.shape([-60, 0, -44, -54, -16, -40, 4, -88, 26, -48, 44, -60, 62, 0]).line([4, -88, -2, -50, 10, -20], { width: THIN }).line([-44, -54, -36, -20], { width: THIN }); })(p);
    p.at(-46, 0, () => { p.blob([-32, 0, -28, -24, 0, -36, 28, -24, 32, 0]).blob([-10, 0, -8, -14, 8, -14, 10, 0], { fill: 'gray' }).line([-26, -14, -12, -14], { width: THIN }).line([14, -20, 26, -18], { width: THIN }); });
    p.curve([-180, -112, -90, -126, 0, -110, 90, -126, 180, -112], { ink: 'green', width: 4 }).curve([-150, -100, -60, -114, 40, -100, 130, -114], { ink: 'pink', width: 4 });
  },
};

const SOLAR: Record<string, Draw> = {
  moon: (p) => {
    each([[-130, 0, 0.8], [110, 0]], hill(80, 34))(p); each([[-96, 0], [10, 0, 1.3], [128, 0, 0.8]], crater)(p); p.at(96, -92, () => { planet(24)(p); p.blob([-14, -10, 0, -18, 8, -8, -4, 0], { fill: 'green', width: 2 }).blob([2, 4, 14, 2, 10, 14, 4, 14], { fill: 'green', width: 2 }); });
    p.at(50, 0, () => { p.line([0, 0, 0, -50], { width: 2.4 }).shape([1, -50, 28, -46, 27, -30, 1, -32], { fill: 'yellow' }); });
  },
  station: (p) => {
    p.at(0, -66, () => { p.rect(-48, -13, 96, 26).rect(-13, -34, 26, 68).circle(0, 0, 10, { fill: 'yellow' }); for (const x of [-150, 62]) { p.rect(x, -24, 88, 48, { fill: 'faint' }).line([x, 0, x + 88, 0], { width: 2 }); for (const wx of [22, 44, 66]) p.line([x + wx, -24, x + wx, 24], { width: 2 }); } }, -5);
    p.blob([-190, 2, -90, -14, 0, -18, 90, -14, 190, 2]);
  },
  mercury: (p) => {
    p.circle(-112, -86, 42, { fill: 'yellow' }); for (let a = 0; a < 360; a += 30) p.at(-112, -86, () => p.line([50, 0, 62, 0], { width: 3 }), a);
    each([[-20, 0], [70, 0, 1.5], [150, 0]], crater)(p); each([[30, 0, 1.2], [124, 0]], (q) => { q.shape([-26, 0, -16, -36, -4, -22, 8, -52, 20, -18, 28, 0]); })(p);
    p.at(128, -60, () => { for (const a of [0, 60, 120]) p.at(0, 0, () => p.line([-12, 0, 12, 0], { width: 2 }), a); });
  },
  venus: (p) => {
    each([[-100, 0], [84, 0, 1.2]], (q) => { q.shape([-64, 0, -18, -76, 18, -76, 64, 0], { fill: 'pink' }).blob([-19, -76, 0, -84, 19, -76, 10, -54, 2, -66, -8, -48], { fill: 'yellow' }).blob([-14, -90, -8, -108, 12, -112, 22, -94, 6, -86]); })(p);
    each([[-10, -96, 1.3], [160, -104], [-166, -98]], cloud)(p); for (const x of [-30, -8, 14, 150]) p.line([x, -84, x - 6, -66], { ink: 'yellow', width: 2.4 });
  },
  mars: (p) => {
    p.shape([-140, 0, -96, -46, -40, -58, -20, -46, 22, -50, 56, -30, 120, 0], { fill: 'red' }); each([[-150, 0], [100, 0, 1.3], [160, 0]], rock)(p); each([[110, -100, 0.4], [146, -84, 0.25]], planet(24))(p);
    p.at(48, 0, () => { for (const x of [-18, 0, 18]) p.circle(x, -7, 7); p.rect(-24, -26, 48, 12, { fill: 'yellow' }).line([8, -26, 8, -48], { width: 3 }).rect(0, -60, 20, 12).circle(12, -54, 3, { fill: 'main' }); });
  },
  belt: (p) => { each([[-160, -20, 1.2], [-120, -76], [-74, -34, 1.6], [-22, -92, 1.2], [10, -10, 1.4], [44, -54, 0.9], [84, -96, 1.3], [112, -28, 1.8], [160, -70, 1.2]], rock)(p); each([[-46, -62, 0.4], [70, -14, 0.4], [142, -104, 0.4], [-100, -110, 0.5]], rock)(p); },
  ceres: (p) => { each([[-120, 0, 1.1], [120, 0, 1.2]], hill(70, 28))(p); p.at(0, 0, () => { p.blob([-60, 2, -44, -40, 0, -56, 44, -40, 60, 2]).oval(-6, -34, 20, 6, { fill: 'yellow' }).oval(24, -18, 9, 3, { fill: 'yellow' }).oval(-34, -14, 8, 3, { fill: 'yellow' }); }); each([[-150, -84, 0.7], [70, -98, 0.8], [146, -70, 0.6]], rock)(p); },
  jupiter: (p) => {
    p.blob([-190, 4, -150, -70, -70, -112, 20, -122, 110, -104, 170, -60, 196, 4]); for (const [y, wide, fill] of [[-88, 116, 'pink'], [-56, 152, 'yellow'], [-26, 172, 'pink']] as [number, number, Ink][]) p.blob([-wide, y, -wide * 0.4, y - 9, wide * 0.4, y - 5, wide, y, wide * 0.4, y + 9, -wide * 0.4, y + 6], { fill, width: 2 });
    p.oval(46, -50, 34, 19, { fill: 'red' }).curve([28, -50, 46, -60, 62, -50, 48, -42, 38, -48], { width: 2 });
  },
  saturn: (p) => { p.at(4, -66, () => { p.oval(0, 6, 150, 24).oval(0, 6, 122, 17); planet(50, 'yellow')(p); p.arc(0, 6, 150, 20, 160, { width: 4 }, 24).arc(0, 6, 124, 24, 156, { width: 2.4 }, 17); }, -8); each([[-150, 0, 0.7], [-60, 0, 0.5], [90, 0, 0.6], [150, 0, 0.8]], rock)(p); },
  uranus: (p) => { p.at(0, -68, () => { planet(48, 'faint')(p); p.oval(0, 0, 13, 78, { fill: null, width: 3 }); }, 14); each([[-126, 0, 1.2], [118, 0, 1.1]], hill(66, 26))(p); each([[-120, -80, 0.9], [130, -92]], cloud)(p); },
  neptune: (p) => {
    each([[-120, -100, 1.3], [96, -108, 1.5]], cloud)(p); for (const y of [-70, -52, -34]) p.curve([-180, y, -90, y - 12, 0, y + 6, 90, y - 10, 180, y + 2], { width: 2.4 }); waves(-180, 180)(p);
    p.at(40, -78, () => { p.line([0, 40, 0, -28], { width: 5 }).line([-20, -26, -20, -8, 20, -8, 20, -26], { width: 5 }); }, 10); p.at(-60, -84, () => { p.oval(0, 0, 20, 5, { fill: 'red' }).rect(-11, -20, 22, 18, { fill: 'red' }); }, -24);
  },
  pluto: (p) => { each([[-134, 0], [130, 0, 1.1]], (q) => { q.shape([-50, 0, -26, -56, -10, -36, 12, -78, 34, -30, 50, 0]); })(p); p.at(0, -58, () => { planet(46)(p); p.blob([0, 24, -26, -2, -20, -20, 0, -10, 20, -20, 26, -2], { fill: 'pink' }); }); p.at(82, 0, () => { p.line([0, 0, 0, -30], { width: 3 }).rect(-26, -54, 52, 24, { fill: 'yellow' }); lines(-18, -47, 36, 2, 9)(p); }); },
};

const GALAXY: Record<string, Draw> = {
  nextDoor: (p) => { each([[-120, 0, 1.4], [-30, 0, 1.7], [70, 0, 1.5], [150, 0, 1.3]], house('pink'))(p); for (let x = -180; x < 184; x += 14) p.shape([x, 0, x, -16, x + 5, -22, x + 10, -16, x + 10, 0], { width: 2 }); for (const x of [-120, 70]) p.curve([x + 14, -56, x + 18, -86, x + 10, -104], { width: 9 }).oval(x + 14, -108, 14, 9, { fill: 'pink' }); },
  dustLane: (p) => { each([[-150, -10, 1.8], [-80, -44, 1.6], [0, -16, 2.2], [64, -66, 1.7], [140, -20, 2]], cloud)(p); p.at(20, 0, () => { p.line([0, 0, 24, -84], { width: 4 }).shape([-26, 2, 10, -4, 2, -26, -18, -22], { fill: 'yellow' }); for (const x of [-16, -8, 0]) p.line([x, -20, x - 2, 0], { width: THIN }); }); },
  soupNebula: (p) => {
    p.blob([-100, -46, -84, -8, -40, 2, 40, 2, 84, -8, 100, -46]).oval(0, -46, 100, 16, { fill: 'pink' }).circle(-40, -46, 8, { fill: 'yellow' }).circle(18, -42, 8, { fill: 'green' }).circle(52, -49, 7, { fill: 'yellow' }).line([-40, -20, 40, -20], { ink: 'red', width: 3 });
    p.line([62, -48, 118, -112], { width: 6 }).oval(122, -116, 14, 9); for (const x of [-46, -8, 26]) p.curve([x, -70, x - 9, -84, x + 9, -96, x, -112], { width: 2.4 });
  },
  trafficJam: (p) => { p.line([-184, -22, 184, -22], { width: 3 }).line([-184, -72, 184, -72], { width: 3 }); each([[-150, -24], [-84, -24, 1.1], [-14, -24], [56, -24, 1.1], [130, -24], [-120, -74, 0.9], [-50, -74], [24, -74, 0.9], [96, -74]], (q) => { q.blob([-28, -4, -26, -16, -12, -18, -6, -28, 12, -28, 18, -16, 28, -13, 28, -4], { fill: 'pink' }).circle(-15, -4, 6).circle(15, -4, 6).dot(27, -11, 2.6, 'yellow'); })(p); each([[-172, 0], [172, 0]], lamp)(p); },
  pillowNebula: (p) => { each([[-140, 0, 1.3], [-60, 0, 1.5], [40, 0, 1.7], [140, 0, 1.4], [-96, -44, 1.1], [-6, -52, 1.2], [92, -48, 1.2]], (q) => { q.blob([-36, 0, -30, -14, -36, -32, 0, -28, 36, -32, 30, -14, 36, 0, 0, -3], { fill: 'pink' }).curve([-14, -18, 0, -13, 14, -18], { width: THIN }); })(p); p.at(40, -100, () => p.line([-9, -9, 9, -9, -9, 9, 9, 9], { width: 3 })); },
  planetDisco: (p) => { p.line([10, -130, 10, -110], { width: 2.4 }).circle(10, -80, 32, { fill: 'faint' }); for (const y of [-96, -80, -64]) p.curve([-20, y, 10, y + 6, 40, y], { width: THIN }); for (const x of [-6, 10, 26]) p.line([x, -108, x, -52], { width: THIN }); for (const [x, fill] of [[-170, 'pink'], [-90, 'yellow'], [70, 'green'], [140, 'pink']] as [number, Ink][]) p.shape([10, -52, x, 0, x + 40, 0], { ink: 'faint', fill: null, width: 2 }).rect(x, -10, 40, 10, { fill }); each([[-140, 0], [150, 0]], (q) => { q.rect(-18, -64, 36, 54).circle(0, -26, 12).circle(0, -50, 6); })(p); },
  twoSunDesert: (p) => { p.circle(-60, -96, 20, { fill: 'yellow' }).circle(6, -106, 13, { fill: 'yellow' }); each([[-110, 0, 1.4], [30, 0, 1.5], [132, 0, 1.2]], hill(80, 30, 'yellow'))(p); each([[90, 0, 1.6], [-150, 0, 1.2]], (q) => { q.blob([-6, 0, -7, -46, 0, -54, 7, -46, 6, 0], { fill: 'green' }).curve([-6, -18, -19, -20, -19, -36], { width: 6 }).curve([6, -26, 18, -28, 18, -42], { width: 6 }); })(p); },
  quietPlanet: (p) => { for (const x of [-170, -90, -10, 70, 140]) { p.rect(x, -100, 52, 100); for (let row = 0; row < 4; row++) { p.line([x, -76 + row * 25, x + 52, -76 + row * 25], { width: 2.4 }); for (let i = 0; i < 6; i++) p.rect(x + 5 + i * 7, -93 + row * 25 + (i * 5 + row) % 5, 6, 17 - (i * 5 + row) % 5, { width: 1.3, fill: (['pink', 'yellow', 'faint', 'green'] as Ink[])[(i + row) % 4] }); } } },
  planetPuddle: (p) => { each([[-130, -4, 1.7], [0, -6, 2.4], [134, -4, 1.7]], (q) => { q.oval(0, 0, 34, 6, { fill: 'faint' }); })(p); each([[-60, -96, 1.3], [70, -104, 1.6]], cloud)(p); for (let i = 0; i < 11; i++) p.line([-100 + i * 21, -78 + (i * 17) % 30, -104 + i * 21, -64 + (i * 17) % 30], { width: 2.4 }); p.at(40, -10, () => { p.shape([-26, 0, 26, 0, 14, 12, -16, 12], { fill: 'yellow' }).shape([0, -2, 0, -36, 20, -6]); }); each([[-96, 0], [-88, 0, 0.8]], (q) => { q.blob([-7, 0, -7, -24, 6, -24, 6, -8, 16, -5, 16, 0], { fill: 'yellow' }); })(p); },
  cheeseMoons: (p) => { p.shape([-60, 0, 70, 0, 70, -58, -60, -20], { fill: 'yellow' }).line([-60, -20, 70, -24], { width: 2 }).circle(-20, -9, 6).circle(30, -12, 5).circle(52, -40, 6); each([[-118, -76, 1.1], [120, -86, 0.8]], (q) => { q.circle(0, 0, 28, { fill: 'yellow' }).circle(-9, -7, 6).circle(9, 4, 8).circle(-7, 13, 4); })(p); each([[-120, 0, 1.2], [130, 0]], hill(54, 22, 'yellow'))(p); },
  holeParking: (p) => { p.at(10, -72, () => { p.oval(0, 0, 92, 26, { fill: 'pink' }).oval(0, 0, 62, 17, { fill: 'yellow' }).circle(0, 0, 24, { fill: 'main' }).arc(0, 2, 62, 10, 170, { width: 3 }, 17); }, -9); for (let x = -176; x < 180; x += 44) p.line([x, 0, x + 10, -20], { width: 3 }); p.at(-120, 0, () => { p.line([0, 0, 0, -36], { width: 4 }).rect(-17, -72, 34, 36, { fill: 'faint' }).line([-5, -44, -5, -64, 5, -63, 7, -57, -5, -54], { width: 3.4 }); }); },
  theMiddle: (p) => { for (const [x, s] of [[-140, 1], [140, 1]]) p.at(x, 0, () => p.rect(-6, -96, 12, 96).circle(0, -102, 9, { fill: 'yellow' }), 0, s); p.shape([-134, -70, -90, -92, 0, -100, 90, -92, 134, -70, 134, -10, -134, -10]); for (const x of [-90, -45, 0, 45, 90]) p.line([x, -92, x, -12], { width: 2 }); each([[-70, 0, 1.2], [60, 0, 1.3]], (q) => { q.blob([-34, 0, -30, -16, -34, -30, 0, -26, 34, -30, 30, -16, 34, 0], { fill: 'pink' }); })(p); p.at(10, -114, () => p.line([-8, -8, 8, -8, -8, 8, 8, 8], { width: 3 })); },
};

const UNIVERSE: Record<string, Draw> = {
  // Nothing, with a sign that says so.
  bigEmpty: (p) => { p.at(40, 0, () => { p.line([0, 0, 0, -40], { width: 3 }).rect(-34, -70, 68, 30, { fill: 'yellow' }).line([-20, -55, 20, -55], { width: 2 }); }, -4); p.at(-90, 0, () => { p.circle(0, -12, 11).line([-9, -20, 9, -4], { width: THIN }).line([-10, -10, 8, -20], { width: THIN }).line([-4, -2, 4, -22], { width: THIN }); }); },
  sockCluster: (p) => { p.curve([-186, -104, -90, -84, 0, -80, 90, -84, 186, -104], { width: 2.4 }); (['pink', 'yellow', 'green', 'red', 'faint', 'pink', 'yellow'] as Ink[]).forEach((fill, i) => p.at(-150 + i * 50, -48 - Math.abs(i - 3) * 5, () => sock(fill)(p), (i % 3) * 6 - 6)); each([[-100, 0], [20, 0, 1.2], [130, 0]], (q) => { q.oval(0, -8, 26, 9, { fill: 'pink' }).oval(-8, -18, 18, 8, { fill: 'yellow' }); })(p); },
  waitingRoom: (p) => { each([[-140, 0, 1.2], [-106, 0, 1.2], [-72, 0, 1.2], [70, 0, 1.2], [104, 0, 1.2], [138, 0, 1.2]], chair)(p); p.circle(0, -92, 24).line([0, -92, 0, -108], { width: 3 }).line([0, -92, 10, -86], { width: 3 }); p.at(0, 0, () => { p.shape([-14, 0, 14, 0, 18, -24, -18, -24], { fill: 'red' }); for (const [x, y] of [[-22, -48], [-8, -58], [8, -58], [22, -48]]) p.blob([0, -24, x - 5, y + 8, x, y, x + 5, y + 10], { fill: 'green', width: 2 }); }); p.rect(-138, -100, 60, 36, { fill: 'faint' }).rect(78, -100, 60, 36, { fill: 'faint' }); },
  frontDesk: (p) => { p.rect(-90, -44, 180, 44, { fill: 'yellow' }).rect(-98, -54, 196, 12).arc(-50, -56, 13, 180, 360, { width: 3 }).line([-65, -55, -35, -55], { width: 3 }).dot(-50, -71, 3); for (let i = 0; i < 6; i++) p.rect(24 + (i % 2) * 3, -62 - i * 7, 46, 7, { width: 2 }); for (let i = 0; i < 5; i++) for (let j = 0; j < 3; j++) p.rect(-180 + j * 24, -112 + i * 20, 20, 15, { width: 2 }).dot(-162 + j * 24, -98 + i * 20, 2); each([[150, 0, 1.4]], lamp)(p); },
  upsideDown: (p) => { p.at(0, -130, () => { each([[-140, 0, 1.2], [-50, 0, 1.3], [110, 0, 1.1]], tree)(p); each([[30, 0, 1.4], [160, 0]], house('red'))(p); p.line([-186, 0, 186, 0], { width: 3 }); }, 0, 1, -1); each([[-90, -14, 1.2], [60, -20, 1.4]], cloud)(p); },
  echoCanyon: (p) => { p.shape([-190, 0, -190, -110, -104, -110, -92, -76, -72, -72, -58, 0], { fill: 'pink' }).shape([190, 0, 190, -118, 112, -118, 98, -80, 76, -74, 62, 0], { fill: 'pink' }); for (const y of [-88, -60, -30]) p.line([-188, y, -96 - y * 0.2, y + 2], { width: THIN }).line([188, y, 104 + y * 0.2, y + 2], { width: THIN }); for (const r of [14, 30, 46]) p.arc(-30, -60, r, -40, 40, { width: 3 }); },
  lastTuesday: (p) => { p.rect(-52, -112, 104, 104).rect(-52, -112, 104, 24, { fill: 'red' }); for (let i = 0; i < 15; i++) p.rect(-44 + (i % 5) * 19, -80 + Math.floor(i / 5) * 23, 13, 15, { width: THIN, fill: i === 6 ? 'yellow' : 'paper' }); p.arc(-44 + 19 + 6, -50, 16, 0, 330, { ink: 'red', width: 3 }); for (const x of [-30, 30]) p.line([x, -120, x, -106], { width: 4 }); each([[-122, -50, 1], [122, -56, 1.1]], (q) => { q.circle(0, 0, 32).line([0, 0, 0, -22], { width: 3 }).line([0, 0, -15, 6], { width: 3 }).arc(0, 0, 42, 200, 320, { width: 2 }); })(p); },
  bigCouch: (p) => { p.blob([-130, -40, -124, -100, 0, -108, 124, -100, 130, -40, 0, -36], { fill: 'pink' }).line([0, -106, 0, -40], { width: 2 }).rect(-110, -46, 220, 30, { fill: 'pink' }).line([0, -46, 0, -16], { width: 2 }).blob([-152, -8, -156, -62, -134, -72, -112, -60, -110, -8], { fill: 'pink' }).blob([152, -8, 156, -62, 134, -72, 112, -60, 110, -8], { fill: 'pink' }).line([-130, -8, -130, 0], { width: 5 }).line([130, -8, 130, 0], { width: 5 }); p.at(64, -46, () => p.rect(-18, -34, 36, 34, { fill: 'yellow' }), 12); },
  cloudStorage: (p) => { for (const y of [-6, -54, -102]) p.line([-180, y, 180, y], { width: 3.4 }); for (const x of [-180, -60, 60, 180]) p.line([x, 0, x, -128], { width: 3 }); each([[-120, -8, 1.3], [0, -8, 1.5], [120, -8, 1.2], [-120, -56, 1.5], [4, -56, 1.2], [120, -56, 1.5]], cloud)(p); for (const [x, y] of [[-120, -14], [0, -14], [120, -62]]) p.rect(x - 9, y - 6, 18, 9, { fill: 'yellow', width: THIN }); },
  spareUniverse: (p) => { p.shape([-80, 0, 80, 0, 80, -66, -80, -66], { fill: 'yellow' }).shape([-80, -66, -118, -92, -40, -92, 0, -66], { fill: 'yellow' }).shape([80, -66, 118, -92, 40, -92, 0, -66], { fill: 'yellow' }).rect(-12, -66, 24, 66, { fill: 'faint', width: 2 }); each([[-20, -100, 0.6], [22, -112, 0.4]], planet(24, 'pink'))(p); each([[-140, 0, 0.5], [140, 0, 0.6]], (q) => { q.rect(-40, -50, 80, 50, { fill: 'yellow' }).line([0, -50, 0, 0], { width: 5 }); })(p); },
  theEdge: (p) => { p.shape([-190, 0, -190, -36, -60, -36, -46, -22, -34, -30, -20, 0], { fill: 'faint' }); for (let y = -118; y < 0; y += 18) p.line([-10, y, 186, y], { width: 2 }); p.line([22, -126, 22, 0], { ink: 'red', width: 2 }); p.at(-70, -36, () => { p.line([0, 0, 0, -26], { width: 3 }).shape([-20, -26, 20, -26, 20, -50, -20, -50], { fill: 'yellow' }).line([0, -45, 0, -36], { width: 3 }).dot(0, -31, 2); }); },
  landlordOffice: (p) => { p.rect(-120, -116, 58, 92, { fill: 'faint' }).line([-91, -116, -91, -24], { width: 2 }).line([-120, -70, -62, -70], { width: 2 }); for (let row = 0; row < 3; row++) for (let i = 0; i < 6; i++) p.at(-24 + i * 32, -100 + row * 32, () => p.circle(0, 0, 5, { fill: 'yellow', width: 2 }).line([0, 5, 0, 18, 5, 18], { width: 2.4 })); p.rect(-20, -40, 130, 7).line([-10, -33, -10, 0], { width: 4 }).line([100, -33, 100, 0], { width: 4 }); each([[150, 0, 1.5]], lamp)(p); },
};

const MULTIVERSE: Record<string, Draw> = {
  blankPage: (p) => { paper(20, 0, 150, 118, 3)(p); p.line([92, -112, 78, -96, 96, -94], { width: THIN }).curve([110, -8, 128, -14, 146, -6], { width: 2 }); p.at(-110, 0, () => { p.rect(-6, -84, 12, 70, { fill: 'yellow' }).shape([-6, -14, 6, -14, 0, 0]).rect(-6, -94, 12, 11, { fill: 'pink' }); }, 24); },
  backwardsPage: (p) => { p.at(0, 0, () => { each([[-120, 0, 1.4], [120, 0, 1.2]], tree)(p); p.line([0, 0, 0, -60], { width: 4 }).rect(-46, -104, 92, 44, { fill: 'yellow' }).line([-30, -72, -30, -94, -18, -82, -6, -94, -6, -72], { width: 3 }).line([22, -94, 6, -94, 6, -72, 22, -72], { width: 3 }).line([6, -83, 18, -83], { width: 3 }).line([32, -94, 32, -80], { width: 3 }); }, 0, -1, 1); },
  coffeeStain: (p) => { p.blob([-70, -6, -76, -76, 60, -76, 54, -6, 20, 2, -36, 2]).oval(-8, -76, 68, 12, { fill: 'gray' }).arc(66, -44, 22, -100, 90, { width: 9 }); for (const x of [-34, -6, 22]) p.curve([x, -92, x - 9, -104, x + 8, -114, x, -128], { width: 2.4 }); each([[-140, -6, 1], [136, -5, 1.2]], (q) => { q.oval(0, 0, 40, 8, { fill: null, width: 5 }); })(p); },
  homework: (p) => { p.rect(-120, -122, 240, 92, { fill: 'green' }); p.line([-90, -92, -76, -92], { width: 3 }).line([-83, -99, -83, -85], { width: 3 }).line([-104, -104, -104, -80], { width: 3 }).line([-60, -104, -60, -80], { width: 3 }).line([-44, -96, -30, -96], { width: 3 }).line([-44, -88, -30, -88], { width: 3 }).curve([-14, -100, -2, -106, 2, -94, -14, -80, 6, -80], { width: 3 }); p.circle(60, -78, 26, { fill: null }).line([60, -78, 60, -104], { width: 2 }).line([60, -78, 84, -68], { width: 2 }); each([[-90, 0], [0, 0], [90, 0]], (q) => { q.rect(-24, -22, 48, 6, { fill: 'yellow' }).line([-18, -16, -18, 0], { width: 3 }).line([18, -16, 18, 0], { width: 3 }); })(p); },
  bigHead: (p) => { each([[-124, 0, 0.9], [128, 0, 0.8], [6, 0, 1.25]], (q) => { q.line([0, 0, 0, -40], { width: 6 }).circle(0, -66, 34).dot(-10, -70, 4).dot(12, -70, 4).arc(0, -62, 14, 20, 160, { width: 2.4 }); })(p); },
  crossedOut: (p) => { each([[-110, 0, 1.6], [10, 0, 1.8]], house('faint'))(p); each([[126, 0, 1.6]], tree)(p); for (const [x, w] of [[-110, 44], [10, 48], [126, 40]]) p.line([x - w, -84, x + w, -4], { ink: 'red', width: 4 }).line([x + w, -84, x - w, -4], { ink: 'red', width: 4 }); },
  paperPlane: (p) => { each([[-120, -90, 1.4], [30, -112, 1.2], [140, -76, 1.5]], cloud)(p); for (const [x, y, s] of [[-40, -56, 1.3], [84, -30, 0.9], [-140, -24, 0.8]]) p.at(x, y, () => { p.shape([-36, -8, 36, -20, -8, 14]).shape([-14, -4, 36, -20, -8, 14, -14, 18], { fill: 'faint' }).curve([-44, 4, -60, 12, -76, 4], { width: 2 }); }, 0, s); },
  comicPage: (p) => { for (const [x, fill] of [[-176, 'yellow'], [-54, 'pink'], [68, 'yellow']] as [number, Ink][]) p.rect(x, -120, 110, 112, { fill }); p.at(-121, 0, () => { p.blob([-34, -104, 34, -104, 38, -80, 6, -74, -2, -62, -6, -74, -38, -80]).line([-18, -90, 18, -90], { width: 2.4 }); }); p.shape([0, -104, 8, -82, 32, -92, 20, -68, 44, -54, 16, -48, 20, -22, 0, -40, -20, -20, -18, -48, -44, -54, -20, -68, -32, -92, -8, -84], { fill: 'red' }); p.at(123, 0, () => { p.circle(0, -72, 20); lines(-34, -34, 68, 2, 12)(p); }); },
  groceryList: (p) => { p.at(-60, 0, () => { p.shape([-22, 0, -22, -60, 0, -84, 22, -60, 22, 0]).line([-22, -60, 22, -60], { width: 2.4 }).rect(-14, -44, 28, 18, { fill: 'pink', width: 2 }); }); p.at(24, 0, () => { p.blob([-44, 0, -48, -34, -30, -52, 34, -52, 48, -34, 44, 0], { fill: 'yellow' }); for (const x of [-20, 2, 24]) p.line([x, -44, x + 8, -30], { width: 2.4 }); }); for (const [x, y] of [[96, 0], [122, 0], [109, -20]]) p.oval(x, y - 14, 11, 14); each([[-140, 0, 1.4]], (q) => { q.circle(0, -20, 19, { fill: 'red' }).line([0, -38, 4, -50], { width: 3 }); })(p); },
  tornPage: (p) => { p.shape([-140, 0, -140, -112, -20, -118, -34, -96, -12, -78, -36, -56, -14, -34, -34, -16, -18, 0]).shape([140, 0, 146, -114, 26, -110, 10, -92, 34, -74, 12, -52, 34, -32, 14, -12, 28, 0]); lines(-126, -96, 80, 7)(p); lines(50, -94, 80, 7)(p); },
  margin: (p) => { p.line([-60, -130, -60, 0], { ink: 'red', width: 4 }); for (let y = -112; y < 0; y += 22) p.line([-60, y, 186, y], { width: THIN }); for (const y of [-104, -60, -16]) p.circle(-130, y, 11, { fill: 'faint' }); p.at(-94, -10, () => p.curve([0, 0, -14, -14, 0, -30, 16, -14, 6, -6, 0, -14], { width: 2.4 })); p.at(60, -30, () => { p.shape([0, -30, 9, -9, 31, -9, 13, 5, 20, 27, 0, 13, -20, 27, -13, 5, -31, -9, -9, -9], { fill: 'yellow' }); }); },
  pageOne: (p) => { p.shape([-150, 0, -140, -104, -6, -92, 0, -4]).shape([150, 0, 140, -104, 6, -92, 0, -4]); lines(-122, -80, 96, 5)(p); p.at(74, -14, () => { p.circle(4, -56, 11).line([4, -45, 0, -20, -10, 0], { width: 3 }).line([0, -20, 12, 0], { width: 3 }).line([3, -38, 20, -32], { width: 3 }).shape([18, -40, 28, -46, 36, -38, 32, -28, 20, -28], { fill: 'faint' }); }); },
};

const VIEWS: Record<string, Record<string, Draw>> = { earth: EARTH, solar: SOLAR, galaxy: GALAXY, universe: UNIVERSE, multiverse: MULTIVERSE };
const kept = new Map<string, Doodle>();

/** The view behind a fight, or null where there is none. */
export function sceneryArt(levelId: string, territoryId: string): Doodle | null {
  const draw = VIEWS[levelId]?.[territoryId];
  if (!draw) return null;
  const key = `${levelId}/${territoryId}`;
  let art = kept.get(key);
  if (!art) {
    kept.set(key, art = doodle(draw, 'gray', 0.9));
    const { hills } = LANDS[LAND_OF_PLACE[territoryId] ?? LAND_OF_LEVEL[levelId]];
    for (const shape of art.shapes) if (shape.tag === 'land') shape.color = hills;
  }
  return art;
}
