/** Small things for the games in the Scrapbook. Pieces for stacking are 116 wide and 27 high and stand on y = 0. */
import { defenderArt } from './defenders.ts';
import { beast, face, hats, stickman, type Face } from './figures.ts';
import { doodle, type Doodle, type Ink, type Pen } from './pen.ts';
import { GALAXY_BITS } from './galaxy-places.ts';
import { MULTIVERSE_BITS } from './multiverse.ts';
import { UNIVERSE_BITS } from './universe-places.ts';
import { gooseArt } from './scene.ts';
import { cow, moon, spaceRock } from './space-weapons.ts';

type Draw = (p: Pen) => void;

const cheese = (holes: number): Draw => (p) => {
  p.shape([-34, 10, 34, -18, 36, 22, -34, 26], { fill: 'yellow' }).line([-34, 10, 36, 4], { width: 2 });
  for (let i = 0; i < holes; i++) p.oval(-24 + (i % 3) * 23 + (i > 2 ? 9 : 0), i > 2 ? 11 : 18, 4.5, 3, { fill: 'paper', width: 2 });
};
/** A ringed tail, with as many dark rings as its number. */
const tail = (rings: number): Draw => (p) => {
  p.curve([-20, 34, 20, 26, 18, -6, -14, -16, -8, -36], { width: 17 }).curve([-20, 34, 20, 26, 18, -6, -14, -16, -8, -36], { ink: 'paper', width: 11 });
  const spots: [number, number, number][] = [[-9, -27, 80], [2, -12, 20], [15, -2, 60], [17, 12, 100], [8, 25, 150], [-8, 31, 170]];
  for (const [x, y, turn] of spots.slice(0, rings)) p.at(x, y, () => p.line([0, -6, 0, 6], { width: 6 }), turn - 90);
};
const pepper = (mood: Face, hot: number): Draw => (p) => {
  p.blob([-18, -20, 0, -27, 19, -18, 18, 6, 6, 26, -12, 36, -4, 20, -17, 4], { fill: hot > 3 ? 'red' : hot > 1 ? 'yellow' : 'green' });
  p.curve([0, -25, 3, -34, 12, -37], { ink: 'green', width: 5 }).oval(3, -5, 13, 11, { ink: null, fill: 'paper' }).at(-1, -5, () => face(p, mood, 0, 0));
  for (let i = 0; i < hot - 3; i++) p.curve([-20 + i * 19, -32, -25 + i * 19, -40, -18 + i * 19, -46], { ink: 'red', width: 2.4 });
};
const pushButton = (draw: Draw): Draw => (p) => {
  p.oval(0, 14, 34, 17, { fill: 'faint' }).blob([-25, 10, -25, -8, 0, -18, 25, -8, 25, 10, 0, 18], { fill: 'yellow' }).at(0, -4, () => draw(p));
};
const layer = (fill: Ink, wavy = false): Draw => (p) => {
  if (wavy) p.blob([-60, -12, -46, -22, -30, -15, -14, -24, 4, -15, 20, -24, 36, -15, 50, -22, 60, -12, 44, -2, 26, -8, 8, 0, -10, -7, -28, 0, -44, -6], { fill });
  else p.blob([-57, -13, -50, -25, 0, -26, 50, -25, 57, -13, 50, -2, 0, -1, -50, -2], { fill });
};
const ball: Draw = (p) => p.circle(0, 0, 22).shape([0, -10, 10, -2, 6, 9, -6, 9, -10, -2], { fill: 'main', width: 1 }).line([0, -10, 0, -21], { width: 2 }).line([10, -2, 20, -6], { width: 2 }).line([6, 9, 13, 17], { width: 2 }).line([-6, 9, -13, 17], { width: 2 }).line([-10, -2, -20, -6], { width: 2 });
const boulder: Draw = (p) => p.blob([-32, 20, -36, -4, -16, -24, 10, -26, 32, -8, 34, 18, 0, 24], { fill: 'faint' }).line([-10, -8, 2, -2, -3, 8], { width: 2 }).line([14, -10, 20, -2], { width: 2 });
const goal = (p: Pen): void => {
  p.line([-44, 40, -44, -44, 48, -44, 48, 40], { ink: 'gray', width: 5 });
  for (let i = -30; i < 48; i += 16) p.line([i, -42, i, 40], { ink: 'faint', width: 1.6 });
  for (let i = -30; i < 40; i += 16) p.line([-42, i, 46, i], { ink: 'faint', width: 1.6 });
};

const BITS: Record<string, [Draw, Ink?]> = {
  ...Object.fromEntries(Object.entries({ ...GALAXY_BITS, ...UNIVERSE_BITS, ...MULTIVERSE_BITS }).map(([name, draw]): [string, [Draw, Ink?]] => [name, [draw, ['nextDoorBack', 'cone', 'somethingSmall'].includes(name) || name === 'spaceCar' ? 'red' : 'blue']])),
  // ---- to stop
  pot: [(p) => {
    p.shape([-44, -14, 44, -14, 38, 34, -38, 34], { fill: 'faint' }).line([-50, -14, 50, -14], { width: 5 }).line([-44, 2, -60, -2], { width: 6 }).line([44, 2, 60, -2], { width: 6 });
    for (const x of [-26, -10, 8, 24]) p.curve([x, -16, x - 7, -32, x + 6, -40, x, -52], { ink: 'yellow', width: 5 });
  }],
  steak: [(p) => {
    p.blob([-46, 4, -40, -22, -8, -30, 32, -24, 48, 2, 34, 24, 4, 20, -20, 28], { fill: 'pink' }).blob([-10, -8, 0, -18, 10, -8, 2, 2], { fill: 'paper', width: 2 });
    for (const x of [-26, -4, 18]) p.line([x, 16, x + 16, -18], { width: 3 });
  }],
  cooker: [(p) => {
    p.blob([-42, -8, 42, -8, 40, 36, 0, 42, -40, 36], { fill: 'faint' }).blob([-46, -8, -34, -28, 0, -34, 34, -28, 46, -8], { fill: 'pink' }).circle(0, 14, 15, { fill: 'yellow' }).line([0, 14, 8, 5], { width: 3 });
    p.line([0, -34, 0, -44], { width: 5 }).curve([-6, -50, -12, -60, -4, -68], { ink: 'gray', width: 2.4 }).curve([8, -50, 2, -60, 10, -68], { ink: 'gray', width: 2.4 });
  }],
  train: [(p) => {
    p.blob([-62, 20, -62, -22, 24, -24, 56, -4, 62, 20]).shape([26, -16, 46, -2, 28, -2], { fill: 'yellow', width: 2 }).line([-62, 8, 60, 8], { ink: 'red', width: 4 });
    for (const x of [-52, -32, -12, 8]) p.rect(x, -16, 13, 13, { fill: 'yellow', width: 2 });
    for (const x of [-40, -20, 20, 40]) p.circle(x, 23, 6, { fill: 'main' });
  }],
  // ---- to stack
  waffle: [(p) => { layer('yellow')(p); for (let x = -42; x < 50; x += 14) p.line([x, -24, x, -3], { width: 2 }); p.line([-55, -13, 55, -13], { width: 2 }); }],
  block: [(p) => p.rect(-57, -26, 114, 25, { fill: 'yellow' }).line([-40, -18, -26, -18], { width: 2 }).line([10, -8, 30, -8], { width: 2 }).line([36, -19, 44, -19], { width: 2 })],
  bun: [layer('yellow')],
  bunTop: [(p) => { p.blob([-57, -2, -54, -20, -20, -34, 20, -34, 54, -20, 57, -2], { fill: 'yellow' }); for (const x of [-28, -8, 12, 30]) p.line([x, -22, x + 5, -24], { width: 2.6 }); }],
  lettuce: [layer('green', true), 'green'],
  patty: [layer('red')],
  cheeseSlice: [(p) => p.shape([-58, -24, 58, -24, 40, -12, 20, -4, 6, -14, -20, -14, -34, -3, -46, -14], { fill: 'yellow' })],
  tomato: [(p) => { p.blob([-52, -14, -46, -24, 0, -26, 46, -24, 52, -14, 46, -3, 0, -2, -46, -3], { fill: 'pink', ink: 'red' }); for (const x of [-24, 0, 24]) p.oval(x, -14, 6, 4, { ink: 'red', width: 2 }); }],
  slidingPenguin: [(p) => {
    p.blob([-54, -8, -34, -24, 10, -26, 34, -22, 38, -8, 20, -1, -34, -1], { fill: 'main' }).blob([-34, -4, -10, -9, 26, -7, 24, -1, -30, -1], { fill: 'paper', width: 1 });
    p.circle(40, -16, 11, { fill: 'main' }).oval(43, -15, 6, 6, { fill: 'paper', width: 1 }).dot(45, -17, 1.8).shape([50, -17, 60, -14, 50, -11], { fill: 'yellow', width: 2 }).line([-54, -8, -62, -14], { ink: 'yellow', width: 5 });
  }],
  bigSnowball: [(p) => p.blob([-57, -13, -46, -26, 0, -28, 46, -26, 57, -13, 46, -1, 0, 0, -46, -1], { fill: 'paper' }).curve([-34, -8, -20, -5, -4, -6], { ink: 'faint', width: 3 }).dot(16, -16, 2).dot(28, -10, 2)],
  form: [(p) => {
    p.shape([-56, -1, -52, -25, 56, -26, 57, -2], { fill: 'paper' });
    for (const y of [-20, -14, -8]) p.line([-42, y, 10, y], { width: 1.8 });
    p.rect(24, -20, 14, 12, { width: 2 }).line([27, -14, 30, -10, 37, -20], { ink: 'green', width: 2.6 });
  }],
  // ---- to catch
  bucket: [(p) => p.shape([-34, -18, 34, -18, 26, 26, -26, 26], { fill: 'faint' }).arc(0, -18, 33, 180, 360, { width: 2.6 }).line([-31, -4, 31, -4], { width: 2 })],
  basket: [(p) => { p.blob([-38, -10, 38, -10, 28, 26, -28, 26], { fill: 'yellow' }); for (const y of [2, 14]) p.curve([-34, y, -16, y + 5, 0, y, 16, y + 5, 34, y], { width: 2 }); p.arc(0, -10, 32, 180, 360, { width: 4 }); }],
  pancakes: [(p) => { p.oval(0, 22, 48, 7, { fill: 'faint' }); for (const y of [12, 3, -6]) p.oval(0, y, 36, 8, { fill: 'yellow' }); p.blob([-10, -10, 0, -16, 12, -9, 20, 2, 12, 0, 4, 8, -4, -3], { fill: 'red', ink: 'red', width: 2 }); }],
  bowl: [(p) => p.blob([-40, -10, 40, -10, 26, 24, -26, 24], { fill: 'faint' }).line([-42, -10, 42, -10], { width: 4 }).line([-14, 26, 14, 26], { width: 4 })],
  bigNet: [(p) => { p.oval(0, -14, 40, 9).curve([-38, -12, -22, 22, 0, 30, 22, 22, 38, -12], { width: 3 }); for (const x of [-18, 0, 18]) p.curve([x, -6, x * 0.7, 26], { width: 1.6 }); p.curve([-30, 6, 0, 12, 30, 6], { width: 1.6 }).line([38, -14, 66, 8], { width: 5 }); }],
  fish: [(p) => p.blob([-24, 0, -4, -15, 20, -10, 28, 0, 18, 10, -4, 14], { fill: 'faint' }).shape([-22, 0, -38, -13, -34, 13], { fill: 'faint' }).dot(17, -3, 2.6).curve([6, -10, 2, 0, 6, 10], { width: 2 })],
  shrimp: [(p) => { p.curve([20, -14, 0, -20, -16, -4, -10, 14, 8, 16], { ink: 'main', width: 15 }).curve([20, -14, 0, -20, -16, -4, -10, 14, 8, 16], { ink: 'pink', width: 9 }).line([24, -16, 38, -24], { width: 2 }).line([24, -13, 40, -12], { width: 2 }).dot(18, -16, 2.2); }],
  boot: [(p) => p.shape([-14, -30, 12, -30, 12, 6, 34, 12, 34, 26, -14, 26], { fill: 'main' }).line([-14, 26, 36, 26], { ink: 'gray', width: 5 }).line([-14, -20, 12, -20], { ink: 'paper', width: 2 })],
  mango: [(p) => p.blob([-24, 6, -18, -18, 6, -24, 24, -8, 20, 16, -4, 24], { fill: 'yellow' }).curve([4, -22, 6, -32, 16, -36], { ink: 'green', width: 4 }).curve([-14, 4, -10, -8, 0, -14], { ink: 'red', width: 3 })],
  durian: [(p) => {
    const spikes: number[] = [];
    for (let i = 0; i < 28; i++) { const a = (i / 28) * Math.PI * 2; const r = i % 2 ? 20 : 30; spikes.push(Math.cos(a) * r, Math.sin(a) * r); }
    p.shape(spikes, { fill: 'green' }).line([0, -28, 2, -40], { width: 5 });
    for (const [x, y] of [[-8, -6], [6, -8], [0, 6], [11, 5], [-12, 7]]) p.line([x - 3, y + 3, x, y - 3, x + 3, y + 3], { width: 2 });
  }],
  syrup: [(p) => p.blob([0, -30, 10, -8, 17, 8, 10, 22, -10, 22, -17, 8, -10, -8], { fill: 'red', ink: 'red' }).curve([-8, 6, -6, 14, 0, 16], { ink: 'paper', width: 3 })],
  snowball: [(p) => p.circle(0, 0, 19).curve([-10, 6, -4, 11, 5, 11], { ink: 'faint', width: 3 }).dot(-5, -6, 1.8).dot(6, -2, 1.8)],
  iceCream: [(p) => p.shape([-15, -2, 15, -2, 0, 34], { fill: 'yellow' }).line([-8, 6, 5, 20], { width: 1.8 }).line([8, 6, -5, 20], { width: 1.8 }).blob([-18, -2, -16, -20, 0, -30, 16, -20, 18, -2, 0, 3], { fill: 'pink' }).circle(2, -32, 4.5, { fill: 'red', ink: 'red' })],
  spark: [(p) => { const pts: number[] = []; for (let i = 0; i < 16; i++) { const a = (i / 16) * Math.PI * 2; const r = i % 2 ? 12 : 27; pts.push(Math.cos(a) * r, Math.sin(a) * r); } p.shape(pts, { fill: 'red', ink: 'red' }).circle(0, 0, 7, { fill: 'yellow', ink: null }); }],
  hat: [(p) => p.at(0, 22, () => hats.topHat(p))],
  bill: [(p) => p.shape([-18, -26, 20, -24, 18, 26, -20, 24]).line([-10, -14, 11, -13], { width: 2 }).line([-10, -5, 11, -4], { width: 2 }).line([-10, 4, 5, 4], { width: 2 }).line([0, 14, 12, 14], { ink: 'red', width: 4 })],
  // ---- pairs
  ...Object.fromEntries([1, 2, 3, 4, 5, 6].flatMap((n): [string, [Draw, Ink?]][] => [[`cheese${n}`, [cheese(n)]], [`tail${n}`, [tail(n)]]])),
  pepper1: [pepper('happy', 1)], pepper2: [pepper('calm', 2)], pepper3: [pepper('sleepy', 3)], pepper4: [pepper('worried', 4)], pepper5: [pepper('angry', 5)], pepper6: [pepper('dizzy', 6)],
  button1: [pushButton((p) => p.line([-9, 6, 0, -8, 9, 6], { width: 4 }))], button2: [pushButton((p) => p.line([-9, -7, 0, 7, 9, -7], { width: 4 }))],
  button3: [pushButton((p) => p.circle(0, 0, 8, { fill: 'red', ink: 'red' }))], button4: [pushButton((p) => p.line([-8, -7, 8, 7], { width: 4 }).line([8, -7, -8, 7], { width: 4 }))],
  button5: [pushButton((p) => p.rect(-7, -7, 14, 14, { fill: 'main' }))], button6: [pushButton((p) => { p.curve([-6, -4, -2, -10, 6, -7, 4, -1, 0, 2], { width: 4 }); p.dot(0, 8, 2.6); })],
  // ---- odd ones
  lamp: [(p) => p.line([0, 0, 0, -78], { width: 6 }).line([-20, 0, 20, 0], { width: 5 }).shape([-24, -72, 24, -72, 13, -104, -13, -104], { fill: 'yellow' }).line([14, -72, 14, -58], { width: 1.8 }).dot(14, -56, 2.4), 'red'],
  ball: [ball],
  scarfPenguin: [(p) => {
    p.blob([-22, -6, -26, -42, -14, -78, 0, -86, 14, -78, 26, -42, 22, -6, 0, -1], { fill: 'main' }).blob([-10, -8, -13, -38, -2, -56, 13, -54, 18, -36, 14, -8], { width: 1 }).oval(5, -70, 9, 8, { width: 1 }).dot(3, -71, 2).dot(10, -71, 2).shape([10, -67, 22, -64, 10, -61], { fill: 'yellow', width: 2 });
    p.curve([-18, -58, 0, -52, 20, -58], { width: 9 }).curve([-18, -57, -40, -60, -56, -44, -74, -52], { width: 9 });
    p.curve([-18, -58, 0, -52, 20, -58], { ink: 'yellow', width: 5 }).curve([-18, -57, -40, -60, -56, -44, -74, -52], { ink: 'yellow', width: 5 });
  }, 'red'],
  spaceRock: [(p) => spaceRock(p, 1.6)],
  potato: [(p) => p.blob([-26, 6, -22, -14, 0, -20, 20, -18, 28, 0, 20, 18, -8, 20], { fill: 'faint' }).dot(-10, -4, 1.8).dot(4, 6, 1.8).dot(13, -7, 1.8).line([-4, -10, 1, -11], { width: 2 }).line([12, 8, 17, 6], { width: 2 })],
  // ---- to throw, and to throw at
  thrower: [(p) => stickman(p, { front: [28, -66], back: [-20, -40], face: 'happy' }, { hat: () => p.at(3, -87, () => hats.band(p)) })],
  dumpling: [(p) => p.blob([-24, 12, -20, -4, 0, -14, 20, -4, 24, 12, 0, 16], { fill: 'paper' }).curve([-14, -3, -8, -12, 0, -14, 8, -12, 14, -3], { width: 2.4 }).line([-5, -8, -3, -1], { width: 2 }).line([5, -8, 3, -1], { width: 2 })],
  coconut: [(p) => p.circle(0, 0, 19, { fill: 'main' }).dot(-5, -5, 2.6, 'paper').dot(5, -6, 2.6, 'paper').dot(1, 3, 2.6, 'paper')],
  golfball: [(p) => { p.circle(0, 0, 14); for (const [x, y] of [[-5, -5], [4, -6], [-1, 2], [6, 3], [-7, 4]]) p.dot(x, y, 1.6); }],
  ring: [(p) => p.oval(0, 0, 28, 12, { fill: null, width: 9 }).oval(0, 0, 28, 12, { fill: null, ink: 'yellow', width: 4.5 })],
  piano: [(p) => { p.blob([-34, -16, -30, -30, 0, -32, 18, -18, 36, -14, 36, 2, -34, 2], { fill: 'main' }).rect(-34, 2, 70, 9); for (let x = -28; x < 34; x += 7) p.line([x, 3, x, 10], { width: 1.6 }); for (const x of [-28, 4, 30]) p.line([x, 11, x, 28], { width: 4 }); }],
  cow: [cow],
  moonBall: [(p) => moon(p, 26)],
  goal: [(p) => { goal(p); p.at(2, 40, () => stickman(p, { front: [30, -72], back: [-28, -72], feet: [-16, 16], lean: 0, face: 'worried' }), 0, 0.72); }, 'red'],
  flag: [(p) => p.line([0, 40, 0, -44], { width: 4 }).shape([0, -44, 34, -32, 0, -20], { fill: 'red', ink: 'red' }).oval(0, 40, 24, 6, { fill: 'main' })],
  bullseye: [(p) => p.line([-20, 44, -8, 10], { width: 4 }).line([20, 44, 8, 10], { width: 4 }).circle(0, -4, 38, { fill: 'red', ink: 'red' }).circle(0, -4, 26, { fill: 'paper', ink: null }).circle(0, -4, 14, { fill: 'red', ink: null })],
  // ---- to tap
  porcupine: [(p) => { for (let i = 0; i < 9; i++) { const a = Math.PI + (i / 8) * Math.PI; p.line([Math.cos(a) * 24, -26 + Math.sin(a) * 18, Math.cos(a) * 46, -26 + Math.sin(a) * 42], { width: 2.4 }); } p.blob([-32, -4, -30, -30, 0, -44, 28, -32, 46, -12, 30, -2, 0, 0], { fill: 'faint' }).dot(26, -20, 2.4).dot(45, -12, 3); }],
  dog: [(p) => beast(p, { body: [50, 26], legs: 22, neck: [6, 14], head: [15, 13], tail: 16, face: 'happy' }, () => p.blob([-12, -8, -20, 2, -14, 12, -8, 2], { fill: 'main' }).blob([10, 1, 20, 2, 18, 9, 9, 8], { fill: 'faint', width: 2 }).dot(20, 2, 2.6))],
  seagull: [(p) => {
    p.line([-6, -12, -6, 0, 0, 0], { ink: 'yellow' }).line([6, -12, 6, 0, 12, 0], { ink: 'yellow' }).blob([-42, -34, -14, -40, 14, -44, 26, -30, 12, -12, -14, -12], { fill: 'paper' });
    p.blob([-46, -36, -10, -38, 8, -26, -16, -20], { fill: 'faint' }).circle(24, -54, 14).dot(28, -57, 2.4).shape([36, -56, 58, -50, 37, -46], { fill: 'yellow' }).line([20, -63, 30, -61], { width: 2.4 });
  }],
  cook: [(p) => stickman(p, { front: [24, -52], back: [-22, -52], face: 'happy' }, { hat: () => p.at(3, -87, () => hats.chef(p)) })],
  spot: [(p) => p.blob([-34, -6, -26, -34, -4, -42, 20, -36, 36, -18, 24, -2, -8, 0], { fill: 'red', ink: 'red' }).at(-3, -20, () => { p.oval(3, 1, 15, 11, { ink: null, fill: 'paper' }); face(p, 'angry', 0, 0); }), 'red'],
  // ---- to steer around
  bobsled: [(p) => {
    p.blob([-42, 14, -46, -4, 10, -8, 44, 2, 50, 14], { fill: 'yellow' }).line([-44, 22, 44, 22, 54, 14], { width: 4 }).line([-26, 14, -26, 22], { width: 3 }).line([26, 14, 26, 22], { width: 3 });
    for (const x of [-26, -4, 16]) p.circle(x, -20, 11).at(x, -20, () => face(p, 'happy', 1, 2, 0.8)).arc(x, -21, 12, 180, 360, { width: 5, ink: 'green' });
  }],
  melon: [(p) => p.blob([-28, -8, 28, -8, 20, 14, 0, 22, -20, 14], { fill: 'red', ink: 'green' }).dot(-9, 2, 2).dot(3, 7, 2).dot(12, 1, 2)],
  crab: [(p) => { p.oval(0, 4, 23, 14, { fill: 'red' }).line([-7, -8, -8, -18], { width: 2 }).dot(-8, -19, 3).line([7, -8, 8, -18], { width: 2 }).dot(8, -19, 3); for (const s of [-1, 1]) { p.line([s * 20, 0, s * 32, -10], { width: 3 }).blob([s * 32, -10, s * 28, -24, s * 40, -26, s * 42, -12], { fill: 'red' }).line([s * 16, 14, s * 24, 24], { width: 2.6 }).line([s * 22, 9, s * 33, 16], { width: 2.6 }); } }, 'red'],
  corn: [(p) => p.blob([-10, 24, -14, -6, 0, -32, 14, -6, 10, 24], { fill: 'yellow' }).line([-4, -18, -5, 14], { width: 1.8 }).line([5, -18, 5, 14], { width: 1.8 }).blob([-10, 28, -22, 4, -8, 6, 0, 28], { fill: 'green', ink: 'green' }).blob([10, 28, 22, 4, 8, 6, 0, 28], { fill: 'green', ink: 'green' })],
  cheeseWheel: [(p) => {
    p.circle(0, 0, 34, { fill: 'yellow' }).circle(0, 0, 27, { ink: 'gray', width: 2 }).shape([0, 0, 33, -12, 34, 10], { fill: 'paper', width: 2 });
    for (const [x, y, r] of [[-14, -12, 5], [-16, 9, 6.5], [4, 17, 4.5], [5, -17, 4]]) p.circle(x, y, r, { fill: 'paper', width: 2 });
  }],
  discoBall: [(p) => {
    p.circle(0, 0, 32, { fill: 'pink' });
    for (const y of [-19, -7, 7, 19]) p.line([-Math.sqrt(1024 - y * y), y, Math.sqrt(1024 - y * y), y], { width: 2 });
    for (const w of [10, 23]) p.oval(0, 0, w, 32, { width: 2 });
    p.shape([-14, -20, -4, -20, -6, -9, -16, -9], { fill: 'paper', width: 1 }).shape([13, 0, 22, 0, 20, 10, 12, 10], { fill: 'yellow', width: 1 });
  }],
  boulder: [boulder, 'red'],
  bush: [(p) => p.blob([-34, 20, -38, 0, -22, -16, -4, -24, 18, -18, 36, -2, 34, 20], { fill: 'green' }).line([-14, 2, -8, -6, -2, 2], { width: 2 }).line([10, 8, 16, 0, 22, 8], { width: 2 }), 'red'],
  pie: [(p) => p.shape([-26, 2, 26, 2, 18, 20, -18, 20], { fill: 'faint' }).blob([-31, 2, -20, -14, 0, -20, 20, -14, 31, 2], { fill: 'yellow' }).line([-8, -10, -5, -3], { width: 2 }).line([2, -12, 4, -4], { width: 2 })],
  spider: [(p) => { p.circle(0, 0, 14, { fill: 'main' }).dot(-4, -3, 3, 'paper').dot(5, -3, 3, 'paper'); for (const s of [-1, 1]) for (const y of [-14, -4, 6, 16]) p.curve([s * 11, y / 3, s * 25, y - 6, s * 33, y + 8], { width: 2.6 }); }, 'red'],
  snake: [(p) => p.curve([-36, 12, -20, -6, -4, 12, 12, -6, 28, 6, 32, -10], { width: 11 }).curve([-36, 12, -20, -6, -4, 12, 12, -6, 28, 6, 32, -10], { ink: 'green', width: 6 }).circle(32, -14, 8, { fill: 'green' }).dot(34, -16, 2).line([39, -13, 50, -12], { ink: 'red', width: 2 }), 'red'],
  battery: [(p) => p.rect(-22, -12, 40, 25, { fill: 'green' }).rect(18, -5, 6, 11, { fill: 'main' }).shape([-1, -9, -11, 3, -3, 3, -6, 11, 6, -2, -2, -2], { fill: 'yellow', width: 2 })],
  crater: [(p) => p.oval(0, 0, 34, 14, { fill: 'main' }).oval(3, 3, 22, 7, { ink: null, fill: 'faint' }).line([-40, -8, -48, -14], { width: 2 }).line([38, -8, 46, -14], { width: 2 }), 'red'],
};

const cache = new Map<string, Doodle>();
/** Any small thing by name, or the defender of a place by its id. */
export function bitArt(name: string): Doodle {
  if (name === 'goose') return gooseArt();
  if (!BITS[name]) return defenderArt(name);
  let art = cache.get(name);
  if (!art) cache.set(name, (art = doodle(BITS[name][0], BITS[name][1] ?? 'blue')));
  return art;
}
export const hasBit = (name: string): boolean => name === 'goose' || name in BITS;
export const ALL_BITS = Object.keys(BITS);
