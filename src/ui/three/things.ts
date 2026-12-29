/** Everything that is not a person, built from the points of its own drawing: filled shapes get a body, lines become rods. */
import {
  BufferGeometry, Color, CylinderGeometry, ExtrudeGeometry, Float32BufferAttribute, IcosahedronGeometry, Shape as Outline, Vector2, Vector3,
} from 'three';
import type { Shape } from '../art/pen.ts';
import { corners } from '../art/solid.ts';
import { inkPaint, paint, shapePaint, SKINS, type Look3D } from './colors.ts';
import { along, at, type Mesher } from './mesher.ts';

type Point = [number, number];

/** Thinner lines are drawn on the thing, not a part of it. */
const PAINT_WIDTH = 2.45;
const THICKEST = 30;

interface Body {
  line: Point[];
  /** Middle, half as thick as it is, and how wide its round edge is. */
  z: number;
  half: number;
  edge: number;
}

const size = (line: Point[]): [number, number, number, number] => {
  const xs = line.map((p) => p[0]);
  const ys = line.map((p) => p[1]);
  return [Math.min(...xs), Math.min(...ys), Math.max(...xs), Math.max(...ys)];
};
const area = (line: Point[]): number =>
  line.reduce((sum, [x, y], i) => { const [nx, ny] = line[(i + 1) % line.length]; return sum + x * ny - nx * y; }, 0) / 2;

function inside(line: Point[], x: number, y: number): boolean {
  let is = false;
  for (let i = 0, j = line.length - 1; i < line.length; j = i++) {
    const [xi, yi] = line[i];
    const [xj, yj] = line[j];
    if (yi > y !== yj > y && x < ((xj - xi) * (y - yi)) / (yj - yi) + xi) is = !is;
  }
  return is;
}

function toEdge(line: Point[], x: number, y: number): number {
  let best = Infinity;
  line.forEach(([ax, ay], i) => {
    const [bx, by] = line[(i + 1) % line.length];
    const [dx, dy] = [bx - ax, by - ay];
    const t = Math.max(0, Math.min(1, ((x - ax) * dx + (y - ay) * dy) / (dx * dx + dy * dy || 1)));
    best = Math.min(best, Math.hypot(ax + dx * t - x, ay + dy * t - y));
  });
  return best;
}

/** How far a body sticks out toward you at a point, or null next to it. */
function frontAt({ line, z, half, edge }: Body, x: number, y: number): number | null {
  if (!inside(line, x, y)) return null;
  const deep = Math.min(1, toEdge(line, x, y) / edge);
  return z + half * (0.4 + 0.6 * Math.sqrt(1 - (1 - deep) ** 2));
}

export function shapeColor(shape: Shape, look: Look3D, seed: number): Color {
  if (shape.color) return new Color(shape.color).multiplyScalar(look === 'real' ? 0.85 : 1);
  if (shape.tag === 'skin') return paint(SKINS[seed % SKINS.length], 'poly');
  if (shape.fill) return shapePaint(shape.fill, shape.ink, look);
  // A thick pen line is a stick or a leg, a thin one is a groove. Neither is made of ink.
  if (shape.ink === 'blue') return paint(shape.width < PAINT_WIDTH ? '#4a5068' : '#96643c', look);
  return inkPaint(shape.ink ?? 'gray', look);
}

/** A cushion: rings that rise toward the middle, on both sides. Only for shapes without dents. */
function cushion(line: Point[], half: number, rings: number): BufferGeometry {
  const middle: Point = [0, 1].map((k) => line.reduce((sum, p) => sum + p[k], 0) / line.length) as Point;
  const at3 = (i: number, ring: number, side: number): number[] => {
    const angle = (ring / rings) * (Math.PI / 2);
    const share = Math.cos(angle);
    const p = line[i % line.length];
    return [middle[0] + (p[0] - middle[0]) * share, middle[1] + (p[1] - middle[1]) * share, side * half * Math.sin(angle)];
  };
  const points: number[] = [];
  for (const side of [1, -1]) {
    for (let ring = 0; ring < rings; ring++) {
      line.forEach((_, i) => {
        const [a, b, c, d] = [at3(i, ring, side), at3(i + 1, ring, side), at3(i + 1, ring + 1, side), at3(i, ring + 1, side)];
        const faces = ring === rings - 1 ? [[a, b, c]] : [[a, b, c], [a, c, d]];
        for (const face of faces) points.push(...(side > 0 ? face : [...face].reverse()).flat());
      });
    }
  }
  const geo = new BufferGeometry();
  geo.setAttribute('position', new Float32BufferAttribute(points, 3));
  return geo;
}

const isRound = (line: Point[]): boolean => {
  const n = line.length;
  const bent = line.reduce((sum, b, i) => {
    const a = line[(i + n - 1) % n];
    const c = line[(i + 1) % n];
    return sum + Math.max(0, -((b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0])));
  }, 0);
  return bent < Math.abs(area(line)) * 0.06;
};

/** Two dots next to each other look at you. */
interface Eye { x: number; y: number; r: number }
function eyesOf(shapes: Shape[]): Map<Shape, Eye> {
  const dots = shapes.filter((shape) => shape.closed && shape.smooth && shape.fill && shape.fill !== 'paper' && !shape.ink).map((shape) => {
    const [left, top, right, bottom] = size(corners(shape));
    return { shape, x: (left + right) / 2, y: -(top + bottom) / 2, r: (right - left) / 2, round: Math.abs(right - left - (bottom - top)) < 1 };
  }).filter(({ r, round }) => round && r > 1 && r < 6);
  const eyes = new Map<Shape, Eye>();
  for (const a of dots) {
    // One above the other: those are buttons.
    if (dots.some((b) => b !== a && Math.abs(b.x - a.x) < a.r && Math.abs(b.y - a.y) < a.r * 6)) continue;
    const apart = Math.min(...dots.filter((b) => b !== a && Math.abs(b.y - a.y) < a.r * 1.6 && Math.abs(b.r - a.r) < 0.8).map((b) => Math.abs(b.x - a.x)));
    if (apart > a.r * 2 && apart < a.r * 11) eyes.set(a.shape, { x: a.x, y: a.y, r: Math.min(a.r * 2, apart * 0.46) });
  }
  return eyes;
}
const EYE = { white: new Color('#fdfbf5'), pupil: new Color('#17141c') };

/** Hair all over a body, lying down and back. */
function fur(mesh: Mesher, body: Body, color: Color, seed: number): void {
  const [left, low, right, high] = size(body.line);
  let s = seed * 97 + 11;
  const roll = (): number => (s = (s * 16807) % 2147483647) / 2147483647;
  const count = Math.min(1500, Math.round((right - left) * (high - low) * 0.42));
  for (let i = 0; i < count; i++) {
    const [x, y] = [left + roll() * (right - left), low + roll() * (high - low)];
    const deep = frontAt(body, x, y);
    if (deep === null) continue;
    const side = roll() < 0.72 ? 1 : -1;
    const z = body.z + (deep - body.z) * side;
    const out = new Vector3((x - (left + right) / 2) / (right - left), (y - (low + high) / 2) / (high - low), ((z - body.z) / body.half) * 0.55).normalize();
    const long = 3.2 + roll() * 3.2;
    const tip: [number, number, number] = [x - long * (0.35 + roll() * 0.3) + out.x, y - long * 0.8 + out.y, z + out.z * 1.7];
    const own = color.clone().multiplyScalar(0.7 + roll() * 0.65);
    mesh.quad([x - 0.7, y, z], [x + 0.7, y + 0.3, z], tip, tip, [out.x, out.y, out.z], own);
  }
}

/** `zOf` says where something is that is not on top of anything: in a hand, or in the middle. */
export function addThings(mesh: Mesher, shapes: Shape[], look: Look3D, seed: number, zOf: (box: [number, number, number, number]) => number): void {
  const real = look === 'real';
  const bodies: Body[] = [];
  const eyes = eyesOf(shapes);
  const front = (x: number, y: number): number | null =>
    bodies.reduce<number | null>((most, body) => { const z = frontAt(body, x, y); return z === null ? most : Math.max(most ?? -Infinity, z); }, null);
  for (const shape of shapes) {
    let line = corners(shape).map(([x, y]): Point => [x, -y]).filter(([x, y], i, all) => i === 0 || Math.hypot(x - all[i - 1][0], y - all[i - 1][1]) > 0.15);
    if (shape.closed && line.length > 2 && Math.hypot(line[0][0] - line[line.length - 1][0], line[0][1] - line[line.length - 1][1]) < 0.15) line.pop();
    const color = shapeColor(shape, look, seed);
    const eye = eyes.get(shape);
    if (eye) {
      const { x, y, r } = eye;
      const z = front(x, y) ?? zOf(size(line));
      const ball = new IcosahedronGeometry(1, real ? 4 : 1);
      mesh.add(ball, EYE.white, at(x, y, z - r * 0.1, r, r * 1.08, r * 0.62), real ? 'own' : 'flat');
      mesh.add(ball, EYE.pupil, at(x + r * 0.16, y - r * 0.08, z + r * 0.3, r * 0.55, r * 0.62, r * 0.34), real ? 'own' : 'flat');
      mesh.add(ball, EYE.white, at(x + r * 0.32, y + r * 0.2, z + r * 0.58, r * 0.17, r * 0.17, r * 0.1), 'flat');
      continue;
    }
    const box = size(line);
    const small = Math.min(box[2] - box[0], box[3] - box[1]);
    const spots = [...line, [(box[0] + box[2]) / 2, (box[1] + box[3]) / 2] as Point].map(([x, y]) => front(x, y));
    const under = spots.filter((z): z is number => z !== null);
    if (shape.closed && shape.fill && line.length > 2) {
      if (area(line) < 0) line = line.reverse();
      const on = under.length > spots.length * 0.6;
      const round = shape.smooth && isRound(line);
      const flat = on && small < 9;
      const half = Math.max(1.1, Math.min(THICKEST, flat ? small * 0.16 : small * (round ? 0.45 : shape.smooth ? 0.3 : 0.24)) * (on && !flat ? 0.6 : 1));
      const z = on ? Math.max(...under) - half * 0.35 : zOf(box);
      const edge = Math.max(0.5, Math.min(half * 0.9, small * (real ? 0.22 : 0.17)));
      const place = at(0, 0, z);
      if (round) mesh.add(cushion(line, half, real ? 7 : 3), color, place, real ? 'smooth' : 'flat');
      else {
        const outline = new Outline(line.map(([x, y]) => new Vector2(x, y)));
        const geo = new ExtrudeGeometry(outline, { depth: Math.max(0.1, 2 * (half - edge)), bevelEnabled: true, bevelThickness: edge, bevelSize: edge, bevelOffset: -edge, bevelSegments: real ? 4 : 1, steps: 1 });
        geo.translate(0, 0, -(half - edge));
        mesh.add(geo, color, place, real ? 'smooth' : 'flat');
      }
      const body = { line, z, half, edge: round ? small / 2 : edge };
      bodies.push(body);
      if (real && shape.tag === 'fur') fur(mesh, body, color, seed + bodies.length);
      continue;
    }
    if (!shape.ink) continue;
    const thin = shape.width < PAINT_WIDTH;
    const wide = shape.width * (thin ? (real ? 0.34 : 0.55) : 0.8);
    const loose = under.length ? Math.max(...under) : zOf(box);
    const mostly = under.length > spots.length * 0.5;
    const rod = new CylinderGeometry(1, 1, 1, real ? 9 : 5, 1);
    const path = (shape.closed ? [...line, line[0]] : line).map(([x, y]) => new Vector3(x, y, mostly || thin ? (front(x, y) ?? loose) : zOf(box)));
    const [head, foot] = [path[0], path[path.length - 1]];
    if (!thin && path.length === 2 && foot.y < 2.5 && head.y > 9 && Math.abs(head.x - foot.x) < head.y * 0.4) {
      // A leg: strong at the top, thin at the ankle, with a hoof.
      mesh.add(new CylinderGeometry(wide * 2.3, wide * 1.15, 1, real ? 12 : 6, 1), color, along(foot, head, 1), real ? 'own' : 'flat');
      mesh.add(new CylinderGeometry(1, 1.25, 1, real ? 12 : 6, 1), color.clone().multiplyScalar(0.32), at(foot.x, foot.y + wide * 0.9, foot.z, wide * 1.35, wide * 2, wide * 1.35), real ? 'own' : 'flat');
      continue;
    }
    for (let i = 0; i < path.length - 1; i++) {
      mesh.add(rod, color, along(path[i], path[i + 1], wide), real ? 'own' : 'flat');
      if (!thin && i > 0) mesh.add(new IcosahedronGeometry(1, real ? 2 : 0), color, at(path[i].x, path[i].y, path[i].z, wide), real ? 'own' : 'flat');
    }
  }
}

// ---------------------------------------------------------------- made of cubes

const FINE = 3;
/** Lines are at least one cube wide, so a leg never falls apart. */
const ENOUGH = 0.34;

/** The same drawing as a stack of cubes: thick in the middle, thin at the edges. */
export function addCubes(mesh: Mesher, shapes: Shape[], seed: number, z: number, most = 32): void {
  const eyes = eyesOf(shapes);
  shapes = shapes.filter((shape) => !eyes.has(shape));
  if (shapes.length === 0) return;
  const lines = shapes.map((shape) => corners(shape));
  const all = lines.map((line) => size(line));
  const [left, top, right, bottom] = [0, 1, 2, 3].map((k) => (k < 2 ? Math.min : Math.max)(...all.map((b) => b[k])));
  const cube = Math.max(2.8, Math.min(7.5, Math.max(right - left, bottom - top) / most));
  const wide = Math.ceil((right - left) / cube) + 2;
  const tall = Math.ceil((bottom - top) / cube) + 1;
  const canvas = document.createElement('canvas');
  canvas.width = wide * FINE;
  canvas.height = tall * FINE;
  const ctx = canvas.getContext('2d', { willReadFrequently: true })!;
  const scale = FINE / cube;
  // The lowest cubes stand on the floor.
  const base = top + tall * cube - bottom;
  const x0 = left - cube;
  ctx.setTransform(scale, 0, 0, scale, -x0 * scale, (base - top) * scale);
  ctx.lineCap = ctx.lineJoin = 'round';
  const colors: Color[] = [];
  const code = (color: Color): string => { colors.push(color); return `rgb(${colors.length},0,0)`; };
  // Without smooth edges every pixel is exactly one of the colors.
  shapes.forEach((shape, i) => {
    const path = new Path2D();
    lines[i].forEach(([x, y], k) => (k ? path.lineTo(x, y) : path.moveTo(x, y)));
    if (shape.closed) path.closePath();
    if (shape.fill) {
      ctx.fillStyle = code(shapeColor(shape, 'blocks', seed));
      ctx.fill(path);
    }
    if (shape.ink && !(shape.fill && shape.closed)) {
      ctx.strokeStyle = code(shapeColor(shape, 'blocks', seed).multiplyScalar(shape.width < PAINT_WIDTH ? 0.8 : 1));
      ctx.lineWidth = Math.max(shape.width, cube * (shape.width < PAINT_WIDTH ? 0.62 : 1.15));
      ctx.stroke(path);
    }
  });
  const { data } = ctx.getImageData(0, 0, canvas.width, canvas.height);
  const cells = new Int16Array(wide * tall).fill(-1);
  const votes = new Map<number, number>();
  for (let y = 0; y < tall; y++) {
    for (let x = 0; x < wide; x++) {
      votes.clear();
      let filled = 0;
      for (let k = 0; k < FINE * FINE; k++) {
        const p = ((y * FINE + Math.floor(k / FINE)) * canvas.width + x * FINE + (k % FINE)) * 4;
        if (data[p + 3] < 200) continue;
        filled += 1;
        const which = Math.min(colors.length, Math.max(1, data[p])) - 1;
        votes.set(which, (votes.get(which) ?? 0) + 1);
      }
      if (filled >= FINE * FINE * ENOUGH) cells[y * wide + x] = [...votes].sort((a, b) => b[1] - a[1])[0][0];
    }
  }
  const has = (x: number, y: number): boolean => x >= 0 && y >= 0 && x < wide && y < tall && cells[y * wide + x] >= 0;
  /** Cubes toward you from the middle: one at the edge, more further in. */
  const deep = (x: number, y: number): number => {
    if (!has(x, y)) return 0;
    for (let r = 1; r < 5; r++) if (!has(x - r, y) || !has(x + r, y) || !has(x, y - r) || !has(x, y + r)) return r - 0.5;
    return 4.5;
  };
  for (let y = 0; y < tall; y++) {
    for (let x = 0; x < wide; x++) {
      if (!has(x, y)) continue;
      const h = deep(x, y);
      const color = colors[cells[y * wide + x]].clone().multiplyScalar(0.95 + 0.1 * (Math.abs(Math.sin(x * 12.9 + y * 78.2) * 43758.5) % 1));
      const [a, c] = [x0 + x * cube, x0 + (x + 1) * cube];
      const [d, b] = [-(top - base + (y + 1) * cube), -(top - base + y * cube)];
      const [f, k] = [z + h * cube, z - h * cube];
      mesh.quad([a, d, f], [c, d, f], [c, b, f], [a, b, f], [0, 0, 1], color);
      mesh.quad([c, d, k], [a, d, k], [a, b, k], [c, b, k], [0, 0, -1], color);
      if (deep(x + 1, y) < h) mesh.quad([c, d, f], [c, d, k], [c, b, k], [c, b, f], [1, 0, 0], color);
      if (deep(x - 1, y) < h) mesh.quad([a, d, k], [a, d, f], [a, b, f], [a, b, k], [-1, 0, 0], color);
      if (deep(x, y - 1) < h) mesh.quad([a, b, f], [c, b, f], [c, b, k], [a, b, k], [0, 1, 0], color);
      if (deep(x, y + 1) < h) mesh.quad([a, d, k], [c, d, k], [c, d, f], [a, d, f], [0, -1, 0], color);
    }
  }
  for (const { x, y, r } of eyes.values()) {
    const h = Math.max(0.5, deep(Math.floor((x - x0) / cube), Math.floor((-y - (top - base)) / cube)));
    const wideEye = Math.max(r * 0.95, cube * 0.5);
    const face = z + h * cube;
    const plate = (mx: number, my: number, half: number, out: number, color: Color): void => {
      const [a, c, d, b] = [mx - half, mx + half, my - half, my + half];
      mesh.quad([a, d, out], [c, d, out], [c, b, out], [a, b, out], [0, 0, 1], color);
      mesh.quad([c, d, out], [c, d, face], [c, b, face], [c, b, out], [1, 0, 0], color);
      mesh.quad([a, d, face], [a, d, out], [a, b, out], [a, b, face], [-1, 0, 0], color);
      mesh.quad([a, b, out], [c, b, out], [c, b, face], [a, b, face], [0, 1, 0], color);
    };
    plate(x, y, wideEye, face + 0.8, EYE.white);
    plate(x + wideEye * 0.4, y - wideEye * 0.2, wideEye * 0.6, face + 1.4, EYE.pupil);
  }
}
