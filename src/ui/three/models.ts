/** From a drawing to a model, once per look and direction. */
import { Color, Matrix4, Vector3, type BufferAttribute, type BufferGeometry } from 'three';
import type { Doodle, Ink, Shape } from '../art/pen.ts';
import { inkPaint, type Look3D } from './colors.ts';
import { Mesher } from './mesher.ts';
import { addPerson, HAND_Z, hipOf, placeOf, type Role } from './people.ts';
import { addCubes, addThings } from './things.ts';

export interface Part {
  geo: BufferGeometry;
  role: Role;
  glass: boolean;
}
export interface Model {
  parts: Part[];
  /** Legs swing around here. */
  hip: [number, number];
  /** People turn toward you more than things do. */
  person: boolean;
}

const HERO = '#ffc21f';
/** Bigger than this is not in anybody's hand. */
const HAND_HELD = 75;

let kept = new WeakMap<Doodle, Map<string, Model>>();
let seeds = new WeakMap<Doodle, number>();
let nextSeed = 1;

export function forgetModels(): void {
  kept = new WeakMap();
}

export function modelOf(art: Doodle, look: Look3D, flip: boolean): Model {
  let all = kept.get(art);
  if (!all) kept.set(art, (all = new Map()));
  const key = `${look}/${flip}`;
  let model = all.get(key);
  if (!model) all.set(key, (model = build(art, look, flip)));
  return model;
}

/** Everybody washes their uniform a little differently. */
function cloth(ink: Ink, look: Look3D, seed: number): Color {
  const color = inkPaint(ink, look);
  if (look === 'real' && ink === 'blue') color.lerp(new Color('#3a4a5c'), 0.55);
  return color.offsetHSL(((seed % 5) - 2) * 0.006, 0, ((seed % 3) - 1) * 0.05);
}

function build(art: Doodle, look: Look3D, flip: boolean): Model {
  let seed = seeds.get(art);
  if (seed === undefined) seeds.set(art, (seed = nextSeed++));
  const parts = { body: new Mesher(), legA: new Mesher(), legB: new Mesher(), glass: new Mesher() };
  const { people, shapes } = art;
  const one = people.length === 1;
  people.forEach((someone, who) => {
    const hats = shapes.filter((shape) => shape.tag === 'hat' && shape.who === who);
    const ink = shapes.find((shape) => shape.tag === 'body' && shape.who === who)?.ink ?? 'blue';
    // Only somebody alone can walk: riders keep their legs still.
    const legs = one ? parts : { ...parts, legA: parts.body, legB: parts.body };
    addPerson(legs, someone, hats, look, someone.hero ? new Color(HERO).multiplyScalar(look === 'real' ? 0.8 : 1) : cloth(ink, look, seed!), someone.hero ? 0 : seed! + who, ink === 'blue' && !someone.hero);
  });
  const hands = people.map((someone) => {
    const m = placeOf(someone);
    return {
      front: new Vector3(someone.front[0], -someone.front[1], HAND_Z[look]).applyMatrix4(m),
      back: new Vector3(someone.back[0], -someone.back[1], -HAND_Z[look]).applyMatrix4(m),
    };
  });
  const zOf = ([left, low, right, high]: [number, number, number, number]): number => {
    if (hands.length === 0 || Math.max(right - left, high - low) > HAND_HELD) return 0;
    const off = (p: Vector3): number => Math.hypot(Math.max(left - p.x, 0, p.x - right), Math.max(low - p.y, 0, p.y - high));
    const near = hands.flatMap(({ front, back }) => [front, back]).sort((a, b) => off(a) - off(b))[0];
    return off(near) < 14 ? near.z : 0;
  };
  const things = shapes.filter((shape) => shape.tag !== 'body' && shape.tag !== 'hat' && shape.tag !== 'sky');
  if (look === 'blocks') {
    // Things in the same hand are one stack of cubes, everything else another.
    const groups = new Map<number, Shape[]>();
    for (const shape of things) {
      const xs = shape.points.filter((_, i) => i % 2 === 0);
      const ys = shape.points.filter((_, i) => i % 2).map((y) => -y);
      const z = Math.round(zOf([Math.min(...xs), Math.min(...ys), Math.max(...xs), Math.max(...ys)]));
      groups.set(z, [...(groups.get(z) ?? []), shape]);
    }
    for (const [z, group] of groups) addCubes(parts.body, group, seed, z);
  } else addThings(parts.body, things, look, seed, zOf);

  const tall = Math.max(30, Math.min(120, -art.box[1]));
  for (const mesh of [parts.body, parts.legA, parts.legB]) mesh.shade(tall, look === 'real' ? 0.42 : 0.34);
  const mirror = new Matrix4().makeScale(-1, 1, 1);
  const out: Part[] = [];
  for (const [role, mesh] of [['body', parts.body], ['legA', parts.legA], ['legB', parts.legB], ['body', parts.glass]] as const) {
    if (mesh.empty) continue;
    const geo = flip ? new Mesher().add(mesh.done(), WHITE, mirror, 'own') : null;
    const done = geo ? geo.done() : mesh.done();
    if (geo) done.setAttribute('color', swapped(mesh.done()));
    out.push({ geo: done, role, glass: mesh === parts.glass });
  }
  const hip = one ? new Vector3(0, hipOf(look), 0).applyMatrix4(placeOf(people[0])) : new Vector3();
  return { parts: out, hip: [flip ? -hip.x : hip.x, hip.y], person: one && art.box[2] - art.box[0] < 130 };
}

const WHITE = new Color('#fff');
/** Mirroring turns every triangle around, but each has one color, so the colors stay in place. */
const swapped = (geo: BufferGeometry): BufferAttribute => geo.getAttribute('color') as BufferAttribute;
