/** The machine from the Garage. It rolls to the right, with its wheels on y = 0. The tool is a picture of its own, so it can swing. */
import { doodle, type Doodle, type Pen } from './pen.ts';

type Draw = (p: Pen) => void;
const wheel = (p: Pen, x: number, r = 9): void => { p.circle(x, -r, r, { fill: 'faint' }).dot(x, -r, r * 0.3); };

/** Each body, and where the engine and the tool sit on it. */
const BODIES: Record<string, { draw: Draw; engine: [number, number]; tool: [number, number]; gadget: [number, number] }> = {
  cart: {
    draw: (p) => {
      p.shape([-40, -50, 40, -46, 32, -20, -30, -20], { fill: 'paper' });
      for (const x of [-22, -6, 10, 24]) p.line([x, -48, x + 1, -20], { width: 1.8 });
      p.line([-36, -36, 36, -33], { width: 1.8 }).line([-40, -50, -52, -62, -60, -62], { width: 4 }).line([-30, -20, -26, -10, 28, -10], { width: 2.6 });
      wheel(p, -26, 8); wheel(p, 28, 8);
    },
    engine: [-14, -46], tool: [34, -48], gadget: [-38, -50],
  },
  tub: {
    draw: (p) => {
      p.shape([-52, -44, 50, -44, 42, -18, 30, -12, -34, -12, -44, -20], { fill: 'paper' }).rect(-56, -50, 110, 8, { fill: 'main' });
      p.line([48, -50, 48, -64, 38, -64], { width: 4, ink: 'gray' });
      for (const [x, r] of [[-38, 7], [-24, 9], [20, 7]]) p.circle(x, -54, r, { fill: 'faint', width: 1.8 });
      wheel(p, -28, 8); wheel(p, 26, 8);
    },
    engine: [-6, -48], tool: [32, -50], gadget: [-44, -50],
  },
  couch: {
    draw: (p) => {
      p.shape([-54, -72, -30, -76, -28, -34, -54, -34], { fill: 'red' }).rect(-50, -44, 96, 28, { fill: 'red' }).rect(-28, -52, 34, 12, { fill: 'red' }).rect(8, -52, 34, 12, { fill: 'red' });
      p.blob([38, -58, 54, -58, 56, -18, 38, -18], { fill: 'red' });
      wheel(p, -32, 9); wheel(p, 32, 9);
    },
    engine: [-10, -52], tool: [40, -56], gadget: [-42, -74],
  },
  piano: {
    draw: (p) => {
      p.shape([-54, -52, 26, -56, 46, -48, 46, -24, -54, -24], { fill: 'main' }).rect(20, -42, 34, 9, { fill: 'paper' });
      for (const x of [26, 33, 40, 47]) p.line([x, -42, x, -36], { width: 3 });
      p.shape([-48, -54, 12, -57, -14, -92, -58, -86], { fill: 'main' }).line([-6, -56, -16, -78], { width: 2 });
      wheel(p, -40, 11); wheel(p, 34, 11);
    },
    engine: [2, -56], tool: [38, -52], gadget: [-38, -87],
  },
  sled: {
    draw: (p) => {
      p.shape([-46, -40, 24, -42, 58, -28, 24, -14, -46, -16], { fill: 'red' }).shape([-46, -40, -58, -58, -28, -41], { fill: 'main' }).shape([-46, -36, -74, -28, -46, -20], { fill: 'yellow' }).circle(26, -29, 7, { fill: 'paper' });
      p.curve([-50, 0, 40, 0, 56, -4, 60, -14], { width: 5 }).line([-24, -15, -26, -1], { width: 4 }).line([20, -14, 22, -1], { width: 4 });
    },
    engine: [-16, -42], tool: [24, -44], gadget: [-44, -42],
  },
};

const ENGINES: Record<string, Draw> = {
  hamster: (p) => {
    p.line([-14, 0, 0, -20, 14, 0], { width: 3.4 }).circle(0, -20, 18, { fill: 'paper' });
    for (let i = 0; i < 3; i++) p.at(0, -20, () => p.line([0, -17, 0, 17], { width: 1.6 }), i * 60);
    p.blob([-10, -10, -9, -20, 0, -24, 11, -18, 10, -9, 0, -7], { fill: 'yellow' }).circle(5, -23, 3, { fill: 'yellow' }).dot(7, -17, 1.6);
  },
  kettle: (p) => {
    p.blob([-17, -4, -19, -20, 0, -31, 18, -20, 16, -4, 0, 0], { fill: 'faint' }).line([15, -14, 25, -24], { width: 5 }).dot(0, -33, 3).arc(0, -26, 15, 200, 340);
    p.blob([24, -30, 32, -40, 26, -48, 38, -52, 44, -42, 36, -32], { fill: 'paper', width: 2 });
  },
  rubber: (p) => {
    p.line([-16, 0, -16, -32], { width: 5 }).line([14, 0, 14, -32], { width: 5 });
    for (const y of [-27, -20, -13]) p.curve([-18, y, 0, y - 6, 16, y, 0, y + 6, -18, y], { ink: 'red', width: 2.6 });
  },
  honker: (p) => {
    p.blob([-22, -6, -26, -16, -8, -18, 8, -14, 10, -4, -6, 0], { fill: 'paper' }).blob([4, -10, 8, -28, 8, -38, 17, -42, 24, -36, 18, -30, 14, -8], { fill: 'paper' }).shape([23, -38, 36, -35, 23, -33], { fill: 'yellow' }).dot(18, -37, 1.8).curve([-14, -11, -4, -7, 3, -12], { width: 2 });
  },
  toaster: (p) => {
    for (const [x, y] of [[-20, 0], [0, 0], [20, 0], [-10, -17], [10, -17], [0, -34]]) p.rect(x - 9, y - 15, 18, 14, { fill: 'faint', width: 2.2 }).line([x - 4, y - 15, x - 4, y - 19, x + 4, y - 19, x + 4, y - 15], { ink: 'yellow', width: 3 });
  },
};

/** Around the bolt that holds it, which is at 0, 0. */
const TOOLS: Record<string, Draw> = {
  boot: (p) => { p.line([0, 0, 12, -22], { width: 6 }).shape([2, -52, 24, -54, 26, -30, 46, -24, 48, -12, 4, -12], { fill: 'yellow' }).line([4, -17, 48, -17], { width: 2.4 }).line([12, -44, 25, -45], { ink: 'red', width: 2.4 }).line([12, -37, 25, -38], { ink: 'red', width: 2.4 }); },
  spoon: (p) => { p.line([0, 0, -8, -38], { width: 5 }).oval(-10, -44, 15, 7, { fill: 'faint' }).shape([-24, -48, 4, -48, -2, -40, -18, -40], { fill: 'yellow' }).blob([-24, -49, -10, -60, 4, -49], { fill: 'red' }); },
  vacuum: (p) => { p.curve([0, 0, 12, -24, 26, -26, 34, -10], { width: 8, ink: 'gray' }).shape([22, -10, 48, -10, 54, 4, 18, 4], { fill: 'main' }).circle(0, -8, 12, { fill: 'red' }).dot(0, -8, 4); },
  megaphone: (p) => { p.line([0, 0, 6, -16], { width: 5 }).shape([-4, -26, 10, -30, 42, -48, 42, 0, 10, -14, -4, -16], { fill: 'yellow' }).line([42, -48, 42, 0], { width: 4 }).line([50, -34, 59, -40], { ink: 'red' }).line([51, -24, 62, -24], { ink: 'red' }).line([50, -14, 59, -8], { ink: 'red' }); },
  glove: (p) => { p.line([0, 0, 6, -10, 10, 2, 16, -12, 20, 0, 26, -14], { width: 3.4, ink: 'gray' }).blob([22, -4, 20, -26, 34, -36, 52, -30, 54, -10, 42, 0], { fill: 'red' }).curve([28, -8, 34, -18, 44, -18], { width: 2.4 }).rect(19, -20, 7, 18, { fill: 'paper' }); },
};

/** On top of a pole at the back. 0, 0 is where the pole ends. */
const GADGETS: Record<string, Draw> = {
  dish: (p) => { p.shape([-20, -4, -12, -22, 14, -4, -2, 4], { fill: 'faint' }).line([-2, -10, 12, -24], { width: 3 }).circle(13, -25, 4, { fill: 'red' }); },
  crank: (p) => { p.circle(0, -11, 12, { fill: 'yellow' }).circle(0, -11, 4, { fill: 'paper' }).line([0, -11, 16, -24], { width: 5 }).line([16, -24, 25, -24], { width: 7, ink: 'red' }); for (let i = 0; i < 6; i++) p.at(0, -11, () => p.line([0, -12, 0, -16], { width: 5 }), i * 60); },
  alarm: (p) => { p.circle(0, -13, 14, { fill: 'red' }).circle(0, -13, 9.5, { fill: 'paper' }).line([0, -13, 0, -20], { width: 2.4 }).line([0, -13, 5, -11], { width: 2.4 }).circle(-9, -28, 5, { fill: 'yellow' }).circle(9, -28, 5, { fill: 'yellow' }); },
  magnet: (p) => { p.shape([-15, -34, -7, -34, -7, -14, 0, -8, 7, -14, 7, -34, 15, -34, 15, -10, 6, 0, -6, 0, -15, -10], { fill: 'red' }).rect(-15, -35, 8, 8, { fill: 'paper' }).rect(7, -35, 8, 8, { fill: 'paper' }); },
  mirror: (p) => { p.oval(0, -21, 15, 21, { fill: 'yellow' }).oval(0, -21, 10, 15.5, { fill: 'pink' }).curve([-5, -21, 0, -29, 5, -21, 0, -15, -2, -21], { width: 2 }); },
};
const POLE = 22;

const made = new Map<string, Doodle>();
const once = (key: string, draw: Draw): Doodle => {
  const known = made.get(key) ?? doodle(draw);
  made.set(key, known);
  return known;
};

export interface MachineParts { body: string; engine: string; tool: string; gadget?: string }

function pole(p: Pen, { body, gadget }: MachineParts): void {
  if (!gadget) return;
  const [x, y] = BODIES[body].gadget;
  p.line([x, y + 6, x, y - POLE], { width: 4, ink: 'gray' }).at(x, y - POLE, () => GADGETS[gadget](p));
}

export const machineBase = (parts: MachineParts): Doodle => once(`${parts.body}/${parts.engine}//${parts.gadget ?? ''}`, (p) => {
  const { draw, engine: [x, y] } = BODIES[parts.body];
  pole(p, parts);
  p.at(x, y, () => ENGINES[parts.engine](p));
  draw(p);
});
export const machineTool = ({ tool }: MachineParts): Doodle => once(tool, TOOLS[tool]);
/** Where the bolt of the tool is on this body. */
export const toolSpot = ({ body }: MachineParts): [number, number] => BODIES[body].tool;
export const wholeMachine = (parts: MachineParts): Doodle => once(`${parts.body}/${parts.engine}/${parts.tool}/${parts.gadget ?? ''}`, (p) => {
  const { draw, engine: [x, y], tool } = BODIES[parts.body];
  pole(p, parts);
  p.at(x, y, () => ENGINES[parts.engine](p));
  draw(p);
  p.at(tool[0], tool[1], () => TOOLS[parts.tool](p));
});
/** One part alone, for its button. */
export const partArt = (id: string): Doodle => once(`part ${id}`, BODIES[id]?.draw ?? ENGINES[id] ?? TOOLS[id] ?? GADGETS[id]);
