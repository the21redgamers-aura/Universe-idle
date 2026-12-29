/** A whole person where the notebook has a stickman. A person is 100 tall, looks along +x, and their left hand is at +z. */
import {
  BoxGeometry, Color, CylinderGeometry, IcosahedronGeometry, LatheGeometry, Matrix4, SphereGeometry, Vector2, Vector3,
} from 'three';
import type { Shape, Someone } from '../art/pen.ts';
import { corners } from '../art/solid.ts';
import { HAIRS, inkPaint, paint, shapePaint, SKINS, type Look3D } from './colors.ts';
import { along, at, Mesher } from './mesher.ts';

export type Role = 'body' | 'legA' | 'legB';

interface Build {
  head: { y: number; r: number };
  shoulder: { y: number; z: number };
  hip: number;
  legs: number;
}

/** Big square heads, big round heads, or real measures. */
const BUILDS: Record<Look3D, Build> = {
  blocks: { head: { y: 86, r: 14 }, shoulder: { y: 66, z: 18.5 }, hip: 37, legs: 6.6 },
  poly: { head: { y: 87, r: 12 }, shoulder: { y: 69, z: 14 }, hip: 40, legs: 6 },
  real: { head: { y: 93, r: 9.8 }, shoulder: { y: 77, z: 12.5 }, hip: 47, legs: 5.4 },
};
/** How far the hands are from the middle, so whatever they hold can go there too. */
export const HAND_Z: Record<Look3D, number> = { blocks: 18.5, poly: 15, real: 14 };
export const hipOf = (look: Look3D): number => BUILDS[look].hip;

const HEAD_Y = -87;
const HEAD_R = 14;

/** From the person's own measures (y up) to the drawing's (y up). */
export function placeOf({ place: [a, b, c, d, e, f] }: Someone): Matrix4 {
  const size = Math.sqrt(Math.abs(a * d - b * c));
  return new Matrix4().set(a, -c, 0, e, -b, d, 0, -f, 0, 0, size, 0, 0, 0, 0, 1);
}

const box = new BoxGeometry(1, 1, 1);
const V = (x: number, y: number, z: number): Vector3 => new Vector3(x, y, z);

export interface Parts {
  body: Mesher;
  legA: Mesher;
  legB: Mesher;
  glass: Mesher;
}

/** `seed` picks skin and hair, so a crowd is a crowd. */
export function addPerson(parts: Parts, someone: Someone, hats: Shape[], look: Look3D, clothes: Color, seed: number, soldier = false): void {
  const m = placeOf(someone);
  const put = (part: Mesher, geo: Parameters<Mesher['add']>[0], color: Color, own: Matrix4, round = false): void => {
    part.add(geo, color, new Matrix4().multiplyMatrices(m, own), look === 'real' && round ? 'own' : 'flat');
  };
  const build = BUILDS[look];
  const { head, shoulder, hip } = build;
  const lean = someone.lean;
  const skin = paint(SKINS[seed % SKINS.length], 'poly');
  if (look === 'real') skin.multiplyScalar(0.86);
  const hair = new Color(HAIRS[(seed * 7 + 3) % HAIRS.length]);
  const trousers = look === 'real' ? new Color('#4a3f33') : clothes.clone().multiplyScalar(0.42).lerp(new Color('#2a2833'), 0.55);
  const boots = new Color(look === 'real' ? '#2b2018' : '#33272b');
  const belt = new Color('#4b3324');
  const hatted = hats.some((shape) => shape.closed && shape.fill);
  // Whoever has no hat of their own gets a helmet from the army.
  const helmet = soldier && hats.length === 0 && look !== 'blocks';
  const { body, legA, legB } = parts;
  const hands = [
    { hand: V(someone.front[0], -someone.front[1], HAND_Z[look]), z: shoulder.z },
    { hand: V(someone.back[0], -someone.back[1], -HAND_Z[look]), z: -shoulder.z },
  ];
  const legs = [{ part: legA, foot: someone.feet[0], z: -build.legs }, { part: legB, foot: someone.feet[1], z: build.legs }];
  const cross = someone.mood === 'angry' ? 1 : someone.mood === 'worried' ? -1 : 0;
  /** Halfway down an arm, a little lower and further back than the straight line. */
  const elbow = (from: Vector3, to: Vector3): Vector3 => from.clone().lerp(to, 0.5).add(V(-3.5, -4, Math.sign(from.z) * 2.5));

  if (look === 'blocks') {
    for (const { part, foot, z } of legs) {
      const knee = V(foot * 0.55, 0, z);
      put(part, box, trousers, along(V(knee.x, 7, z), V(0, hip + 1, z), 13));
      put(part, box, boots, at(foot * 0.55 + 1.5, 4, z, 17, 8, 13.4));
    }
    put(body, box, clothes, new Matrix4().multiplyMatrices(at(lean * 0.55, 0, 0), along(V(0, hip, 0), V(lean * 0.4, 73, 0), 14, 26.4)));
    put(body, box, belt, at(lean * 0.4, hip + 2.5, 0, 14.8, 4.5, 27));
    for (const { hand, z } of hands) {
      const top = V(lean, shoulder.y + 1, z);
      const cuff = top.clone().lerp(hand, 0.62);
      put(body, box, clothes, along(top.clone().lerp(hand, -0.12), cuff, 11));
      put(body, box, skin, along(cuff, top.clone().lerp(hand, 1.08), 10));
    }
    const side = head.r * 1.9;
    const x = lean;
    put(body, box, skin, at(x, head.y, 0, side, side, side));
    if (!hatted) put(body, box, hair, at(x - 0.8, head.y + side * 0.42, 0, side * 1.08, side * 0.3, side * 1.08));
    put(body, box, hair, at(x - side * 0.44, head.y + side * 0.14, 0, side * 0.24, side * 0.6, side * 1.07));
    const front = x + side / 2;
    for (const z of [-6.4, 6.4]) {
      put(body, box, new Color('#ffffff'), at(front, head.y + 0.6, z, 1.2, 4.6, 6.6));
      put(body, box, new Color('#22283c'), at(front + 0.3, head.y + 0.6, z - 1.4, 1.2, 4.6, 3.4));
      put(body, box, hair, at(front + 0.4, head.y + 5.4 - (cross * Math.abs(z)) / 9, z, 1.2, 2, 7));
    }
    put(body, box, new Color('#9c5140'), at(front, head.y - 7, 0, 1, 2.2, someone.mood === 'happy' ? 11 : 7));
  } else {
    const real = look === 'real';
    const [around, up] = real ? [18, 12] : [7, 5];
    const ball = real ? new SphereGeometry(1, around, up) : new IcosahedronGeometry(1, 1);
    const tube = (top: number, bottom: number): CylinderGeometry => new CylinderGeometry(top, bottom, 1, real ? 12 : 6, 1);
    const limb = (part: Mesher, a: Vector3, b: Vector3, wideA: number, wideB: number, color: Color): void => {
      put(part, tube(wideB, wideA), color, along(a, b), true);
      if (real) put(part, ball, color, at(b.x, b.y, b.z, wideB), true);
    };
    for (const { part, foot, z } of legs) {
      const knee = V(foot * 0.5 + 3, hip * 0.52, z);
      limb(part, V(0, hip + 2, z * 0.8), knee, real ? 6.2 : 7, real ? 4.4 : 5.4, trousers);
      limb(part, knee, V(foot * 0.8, 5, z), real ? 4.3 : 5.2, real ? 3.2 : 4.2, real ? boots : trousers);
      put(part, real ? ball : box, boots, real ? at(foot * 0.8 + 3, 3, z, 7.4, 3.6, 3.7) : at(foot * 0.8 + 3, 3.4, z, 15, 6.8, 8.4), true);
    }
    // Chest, waist and the skirt of a tunic, a little flat from front to back.
    const profile = (real
      ? [[9.8, hip - 11], [9.6, hip - 6], [8, hip + 4], [9.6, hip + 16], [11.4, shoulder.y - 5], [10, shoulder.y + 1], [5, shoulder.y + 4], [0, shoulder.y + 5]]
      : [[11, hip - 4], [9.6, hip + 5], [12.6, shoulder.y - 3], [9.5, shoulder.y + 4], [0, shoulder.y + 5]]).map(([r, y]) => new Vector2(r, y));
    const torso = new LatheGeometry(profile, real ? 20 : 7);
    const tilt = new Matrix4().makeShear(0, 0, lean / shoulder.y, 0, 0, 0);
    put(body, torso, clothes, new Matrix4().multiplyMatrices(tilt, at(0, 0, 0, 0.72, 1, 1.1)), true);
    put(body, tube(1, 1), belt, new Matrix4().multiplyMatrices(tilt, at(0, hip + 4, 0, real ? 6.4 : 7.8, 3, real ? 9.6 : 11.6)), true);
    if (real) {
      // A strap across the chest and a buckle, because a soldier has things to carry.
      put(body, box, belt, new Matrix4().multiplyMatrices(tilt, along(V(5.6, hip + 5, -7.5), V(6.6, shoulder.y + 1, 6), 3.2, 2.4)));
      put(body, box, new Color('#b08a3e'), new Matrix4().multiplyMatrices(tilt, at(6.4, hip + 4, 0, 1.6, 4, 4.4)));
    }
    for (const { hand, z } of hands) {
      const top = V(lean, shoulder.y, z);
      const bend = elbow(top, hand);
      put(body, ball, clothes, at(top.x, top.y - 0.5, z * 0.95, real ? 4.9 : 5.6), true);
      limb(body, top, bend, real ? 4.6 : 5.2, real ? 3.7 : 4.4, clothes);
      limb(body, bend, hand, real ? 3.5 : 4.2, real ? 2.5 : 3.6, real ? skin : clothes);
      put(body, ball, skin, at(hand.x, hand.y, hand.z, real ? 3.5 : 4.6), true);
    }
    const x = lean;
    const r = head.r;
    put(body, tube(1, 1), skin, at(x, head.y - r * 1.15, 0, r * 0.5, r, r * 0.5), true);
    put(body, real ? ball : new SphereGeometry(1, 8, 6), skin, at(x, head.y, 0, r * 0.98, r * 1.16, r * 0.86), true);
    // Hair sits a little back, so the face stays free.
    const cap = new SphereGeometry(1, real ? 18 : 8, real ? 9 : 4, 0, Math.PI * 2, 0, Math.PI * 0.56);
    put(body, cap, hair, new Matrix4().multiplyMatrices(at(x - r * 0.12, head.y + r * 0.08, 0, r * (real ? 1.06 : 1.16), r * (real ? 1.21 : 1.3), r * (real ? 0.99 : 1.07)), new Matrix4().makeRotationZ(0.42)), true);
    if (helmet) {
      const steel = new Color(real ? '#8d9296' : '#9aa3ad');
      put(body, new SphereGeometry(1, real ? 20 : 8, real ? 9 : 4, 0, Math.PI * 2, 0, Math.PI / 2), steel, at(x, head.y + r * 0.34, 0, r * 1.2, r * 1.12, r * 1.12), true);
      put(body, new CylinderGeometry(1, 1.06, 1, real ? 22 : 8), steel.clone().multiplyScalar(0.8), at(x, head.y + r * 0.34, 0, r * 1.36, r * 0.14, r * 1.28), true);
    }
    const front = x + r * 0.86;
    put(body, real ? ball : new CylinderGeometry(0, 1, 1, 4), skin, at(front + r * 0.1, head.y - r * 0.12, 0, r * 0.2, r * 0.28, r * 0.17), true);
    const dark = new Color('#1d1a1c');
    for (const way of [-1, 1]) {
      const z = way * r * 0.36;
      if (real) {
        put(body, ball, new Color('#e9e4da'), at(front - r * 0.1, head.y + r * 0.14, z, r * 0.13, r * 0.15, r * 0.2), true);
        put(body, ball, skin, at(x - r * 0.05, head.y, way * r * 0.86, r * 0.18, r * 0.27, r * 0.1), true);
      }
      if (!real) put(body, box, new Color('#fbf8f2'), at(front - r * 0.1, head.y + r * 0.16, z, r * 0.16, r * 0.3, r * 0.4));
      put(body, real ? ball : box, dark, real ? at(front + r * 0.01, head.y + r * 0.14, z, r * 0.07, r * 0.12, r * 0.1) : at(front - r * 0.04, head.y + r * 0.16, z, r * 0.16, r * 0.26, r * 0.2), true);
      put(body, box, hair, new Matrix4().multiplyMatrices(at(front - r * 0.05, head.y + r * 0.42, z), new Matrix4().makeRotationX(cross * way * -0.4).scale(V(r * 0.18, r * 0.1, r * 0.46))));
    }
    put(body, box, new Color(real ? '#8a4a3c' : '#a4523f'), at(front - r * 0.1, head.y - r * 0.5, 0, r * 0.16, r * 0.1, r * (someone.mood === 'happy' ? 0.62 : 0.42)));
  }
  addHat(parts, someone, hats, look, m);
}

/** Hats go all the way around a head: what is drawn from the side is turned like a pot on a wheel. */
function addHat(parts: Parts, someone: Someone, hats: Shape[], look: Look3D, m: Matrix4): void {
  const { head } = BUILDS[look];
  const back = new Matrix4().copy(m).invert();
  const size = (look === 'real' ? 1.12 : 1.04) * (head.r / HEAD_R);
  const seat = new Matrix4().multiplyMatrices(m, at(someone.lean, head.y, 0, size, size, size));
  const point = new Vector3();
  for (const shape of hats) {
    const line = corners(shape).map(([x, y]) => {
      point.set(x, -y, 0).applyMatrix4(back);
      return [point.x - someone.lean, point.y + HEAD_Y] as [number, number];
    });
    const xs = line.map((p) => p[0]);
    const ys = line.map((p) => p[1]);
    const [left, right, low, high] = [Math.min(...xs), Math.max(...xs), Math.min(...ys), Math.max(...ys)];
    const wide = right - left;
    const centered = Math.abs(left + right) < wide * 0.36;
    if (shape.closed && !shape.fill && wide > 30) {
      // A fishbowl.
      const r = wide / 2;
      parts.glass.add(look === 'blocks' ? box : new SphereGeometry(1, look === 'real' ? 24 : 9, look === 'real' ? 16 : 7), new Color('#cfe8ff'),
        new Matrix4().multiplyMatrices(m, look === 'blocks' ? at(someone.lean, head.y, 0, r * 1.75, r * 1.75, r * 1.75) : at(someone.lean, head.y, 0, Math.max(r * size, head.r * 1.45))), look === 'real' ? 'own' : 'flat');
      continue;
    }
    const color = shape.fill ? shapePaint(shape.fill, shape.ink, look) : inkPaint(shape.ink ?? 'gray', look);
    if (shape.closed && centered && wide > 7) {
      const steps = look === 'real' ? 12 : look === 'poly' ? 6 : Math.max(1, Math.round((high - low) / 4.5));
      const half = (y: number): number => {
        let most = 0;
        line.forEach(([x1, y1], i) => {
          const [x2, y2] = line[(i + 1) % line.length];
          if ((y1 - y) * (y2 - y) > 0 || y1 === y2) return;
          most = Math.max(most, Math.abs(x1 + ((x2 - x1) * (y - y1)) / (y2 - y1)));
        });
        return most;
      };
      if (look === 'blocks') {
        const tall = (high - low) / steps;
        for (let i = 0; i < steps; i++) {
          const w = Math.max(half(low + tall * (i + 0.5)), 2) * 2;
          parts.body.add(box, color, new Matrix4().multiplyMatrices(seat, at(0, low + tall * (i + 0.5), 0, w, tall * 1.01, w)));
        }
      } else {
        const rim = Array.from({ length: steps + 1 }, (_, i) => low + (high - low) * (0.03 + (0.94 * i) / steps));
        const profile = [new Vector2(0, low), ...rim.map((y) => new Vector2(half(y), y)), new Vector2(0, high)];
        parts.body.add(new LatheGeometry(profile, look === 'real' ? 22 : 8), color, seat, look === 'real' ? 'own' : 'flat');
      }
      continue;
    }
    if (shape.closed) {
      const r = Math.min(wide, high - low) / 2;
      parts.body.add(look === 'blocks' ? box : new IcosahedronGeometry(1, look === 'real' ? 3 : 1), color, new Matrix4().multiplyMatrices(seat, look === 'blocks'
        ? at((left + right) / 2, (low + high) / 2, 0, wide, high - low, r * 2) : at((left + right) / 2, (low + high) / 2, 0, wide / 2, (high - low) / 2, r)));
      continue;
    }
    if (high - low < wide * 0.3 && centered && wide > 16) {
      // A brim or a band.
      const w = wide / 2;
      parts.body.add(look === 'blocks' ? box : new CylinderGeometry(1, 1, 1, look === 'real' ? 22 : 8), color, new Matrix4().multiplyMatrices(seat, look === 'blocks'
        ? at(0, (low + high) / 2, 0, wide, shape.width, wide) : at(0, (low + high) / 2, 0, w, shape.width * 0.9, w)));
      continue;
    }
    if (shape.width < 2.2) continue;
    for (let i = 0; i < line.length - 1; i++) {
      parts.body.add(look === 'blocks' ? box : new CylinderGeometry(0.5, 0.5, 1, 6), color,
        new Matrix4().multiplyMatrices(seat, along(V(line[i][0], line[i][1], 0), V(line[i + 1][0], line[i + 1][1], 0), shape.width * 1.3)));
    }
  }
}
