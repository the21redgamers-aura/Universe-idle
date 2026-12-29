/** The stickman and a few animals. Feet stand on y = 0, a person is about 100 tall, everyone faces right. */
import type { Pen, Style } from './pen.ts';

export type Face = 'calm' | 'happy' | 'angry' | 'worried' | 'dizzy' | 'sleepy' | 'none';

export interface Pose {
  /** Where the hands are. The front hand usually holds something. */
  front?: [number, number];
  back?: [number, number];
  /** Where the feet are, from the middle. */
  feet?: [number, number];
  lean?: number;
  face?: Face;
  hero?: boolean;
}

export const HEAD = { x: 0, y: -87, r: 14 };
const SHOULDER = -64;
const HIP = -36;

/** An arm or leg with a slight bend. */
function limb(pen: Pen, x1: number, y1: number, x2: number, y2: number, bend: number): void {
  const length = Math.hypot(x2 - x1, y2 - y1) || 1;
  const midX = (x1 + x2) / 2 - ((y2 - y1) / length) * bend;
  const midY = (y1 + y2) / 2 + ((x2 - x1) / length) * bend;
  pen.curve([x1, y1, midX, midY, x2, y2]);
}

export function face(pen: Pen, mood: Face, x: number, y: number, size = 1): void {
  if (mood === 'none') return;
  pen.at(x, y, () => {
    if (mood === 'dizzy') {
      for (const eye of [0, 8]) pen.line([eye - 2.5, -4.5, eye + 2.5, 0.5], { width: 2 }).line([eye - 2.5, 0.5, eye + 2.5, -4.5], { width: 2 });
      pen.curve([0, 6, 3, 4, 6, 7, 9, 5], { width: 2 });
      return;
    }
    if (mood === 'sleepy') pen.line([-2, -2, 3, -2], { width: 2 }).line([6, -2, 11, -2], { width: 2 });
    else pen.dot(1, -2, 1.9).dot(8, -2, 1.9);
    if (mood === 'angry') pen.line([-3, -7, 3, -5], { width: 2 }).line([6, -5, 12, -7], { width: 2 });
    if (mood === 'worried') pen.line([-3, -5, 3, -7.5], { width: 2 }).line([6, -7.5, 12, -5], { width: 2 });
    if (mood === 'happy') pen.curve([-1, 3.5, 4, 7, 9, 3], { width: 2 });
    else if (mood === 'worried') pen.curve([0, 6, 4, 4, 8, 6], { width: 2 });
    else pen.line([1, 5, 8, 4.5], { width: 2 });
  }, 0, size);
}

export function stickman(pen: Pen, pose: Pose = {}, extra: { hat?: () => void } = {}): void {
  const { front = [20, -44], back = [-16, -42], feet = [-12, 12], lean = 3 } = pose;
  pen.meet({ front, back, feet, lean, mood: pose.face ?? 'calm', hero: pose.hero });
  pen.as('body', () => {
    limb(pen, 0, HIP, feet[0], 0, 3);
    limb(pen, 0, HIP, feet[1], 0, -4);
    pen.line([feet[0], 0, feet[0] + 7, 0]).line([feet[1], 0, feet[1] + 7, 0]);
    pen.curve([0, HIP, lean / 2 - 1, -55, lean, -74]);
    limb(pen, lean, SHOULDER, back[0], back[1], -5);
    // A shirt, so everybody is somebody.
    pen.shape([lean - 8, -69, lean + 8, -69, 10, HIP + 3, -9, HIP + 3], { wash: pose.hero ? 'yellow' : 'main', width: 2.6 });
    pen.circle(HEAD.x + lean, HEAD.y, HEAD.r, { wash: null });
    face(pen, pose.face ?? 'calm', HEAD.x + lean + 1, HEAD.y + 1);
  });
  if (extra.hat) pen.as('hat', extra.hat);
  pen.as('body', () => limb(pen, lean, SHOULDER, front[0], front[1], 6));
}

/** Hats sit on a head centered at 0,0 with radius 14. */
export const hats = {
  band(pen: Pen): void {
    pen.curve([-14, -5, 0, -9, 14, -5], { width: 4 }).line([-14, -5, -23, -1]).line([-14, -5, -21, -10]);
  },
  helmet(pen: Pen, fill: Style['fill'] = 'paper'): void {
    pen.blob([-16, -3, -15, -15, 0, -22, 15, -15, 16, -3, 0, -6], { fill }).line([-18, -3, 19, -3]);
  },
  tricorn(pen: Pen): void {
    pen.blob([-24, -9, -10, -13, -6, -24, 8, -24, 11, -13, 25, -10, 0, -4], { fill: 'main' }).curve([-20, -9, 0, -7, 21, -10], { ink: 'paper', width: 1.6 });
  },
  hood(pen: Pen): void {
    pen.blob([-15, 9, -18, -6, -12, -20, -20, -28, 6, -18, 13, -8, 4, -9, -6, 0, -5, 11]);
  },
  chef(pen: Pen): void {
    pen.shape([-12, -10, -12, -20, 12, -20, 12, -10]).blob([-15, -20, -19, -30, -9, -35, 0, -40, 9, -35, 19, -30, 15, -20]);
  },
  cap(pen: Pen, fill: Style['fill'] = 'main'): void {
    pen.blob([-14, -5, -13, -15, 0, -20, 12, -15, 14, -6, 0, -8], { fill }).line([10, -7, 26, -5], { width: 4 });
  },
  topHat(pen: Pen): void {
    pen.shape([-11, -11, -13, -36, 13, -36, 11, -11], { fill: 'main' }).line([-20, -10, 20, -10], { width: 4 }).line([-11, -17, 11, -17], { ink: 'paper', width: 2 });
  },
  crown(pen: Pen): void {
    pen.shape([-13, -10, -15, -27, -7, -18, 0, -30, 7, -18, 15, -27, 13, -10], { fill: 'yellow' });
  },
  beanie(pen: Pen): void {
    pen.blob([-15, -3, -14, -17, 0, -23, 14, -17, 15, -3, 0, -6]).circle(0, -26, 4.5).line([-15, -4, 15, -4], { width: 4 });
  },
};

export interface Beast {
  body: [number, number];
  legs: number;
  neck: [number, number];
  head: [number, number];
  /** Fluff around the body: number of bumps. */
  fluff?: number;
  face?: Face;
  tail?: number;
  fill?: Style['fill'];
}

/** Four-legged animals from a few sizes. `head` says where the face goes, so callers can add ears or horns. */
export function beast(pen: Pen, b: Beast, onHead: (pen: Pen) => void = () => {}): void {
  const [w, h] = b.body;
  const top = -b.legs - h;
  pen.as('fur', () => {
  for (const x of [-w * 0.38, -w * 0.2, w * 0.2, w * 0.38]) pen.line([x, -b.legs - h * 0.2, x + 1, 0], { width: 4 }).line([x, 0, x + 6, 0]);
  if (b.tail) pen.curve([-w / 2, top + h * 0.35, -w / 2 - b.tail * 0.7, top + h * 0.3, -w / 2 - b.tail, top + h * 0.9]);
  const [nx, ny] = b.neck;
  if (ny) {
    pen.shape([w * 0.28, top + h * 0.7, w * 0.3 + nx - 6, top - ny, w * 0.3 + nx + 8, top - ny, w * 0.5, top + h * 0.6], { fill: b.fill ?? 'paper' });
  }
  if (b.fluff) {
    const bumps: number[] = [];
    for (let i = 0; i < b.fluff * 2; i++) {
      const angle = (i / (b.fluff * 2)) * Math.PI * 2;
      const out = i % 2 ? 1.18 : 0.94;
      bumps.push(Math.cos(angle) * (w / 2) * out, top + h / 2 + Math.sin(angle) * (h / 2) * out);
    }
    pen.blob(bumps, { fill: b.fill ?? 'paper' });
  } else {
    pen.blob([-w / 2, top + h * 0.5, -w * 0.4, top, 0, top - 2, w * 0.42, top, w / 2, top + h * 0.5, w * 0.35, top + h, 0, top + h + 3, -w * 0.38, top + h], { fill: b.fill ?? 'paper' });
  }
  });
  const [nx, ny] = b.neck;
  const [hw, hh] = b.head;
  pen.at(w * 0.3 + nx + hw * 0.35, top - ny, () => {
    pen.as('fur', () => pen.oval(0, 0, hw, hh, { fill: b.fill ?? 'paper' }));
    // A snout, a bit lighter than the rest.
    if (hw > 8) pen.oval(hw * 0.42, hh * 0.52, hw * 0.52, hh * 0.38, { fill: 'pink', width: 1.8 });
    face(pen, b.face ?? 'calm', hw * 0.1, 0, Math.min(1, hw / 14));
    onHead(pen);
  });
}
