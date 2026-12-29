/** The land around a fight: sky, hills, trees, rocks and grass, in three very different styles. One unit is 1/400 of the screen. */
import {
  BackSide, BoxGeometry, BufferAttribute, BufferGeometry, Color, ConeGeometry, CylinderGeometry, Group, IcosahedronGeometry, InstancedMesh,
  Matrix4, Mesh, PlaneGeometry, Points, Quaternion, ShaderMaterial, SphereGeometry, Vector3, type Material, type MeshLambertMaterial, type MeshStandardMaterial,
} from 'three';
import type { AirDef, LandDef } from '../../data/lands.ts';
import type { Look3D } from './colors.ts';
import { painted } from './materials.ts';
import { along, at, Mesher } from './mesher.ts';
import { buildAir } from './weather.ts';

const SKY = 9000;
/** The ground goes on until it is under the buttons. */
const NEAR = 720;
/** Nothing grows where people fight. */
const FREE = { front: 46, back: -330 };

export interface Land {
  group: Group;
  /** The two colors of the sky, and how many pixels tall the picture is for what is in the air. */
  sky: { high: { value: Color }; low: { value: Color }; sun: { value: Color } };
  dome: Mesh;
  pixels: { value: number } | null;
  time: { value: number };
  dispose(): void;
}

function dice(seed: number): () => number {
  let s = seed;
  return () => { s = (s * 16807) % 2147483647; return s / 2147483647; };
}
const V = (x: number, y: number, z: number): Vector3 => new Vector3(x, y, z);

/** Height of the ground. Flat where the fight is, hills far away. */
export function groundAt(x: number, z: number, look: Look3D): number {
  const away = Math.max(0, -z - 420) / 1500;
  const roll = Math.sin(x * 0.0021 + z * 0.0013 + 1.3) * Math.sin(z * 0.0027 - x * 0.0009) + 0.5 * Math.sin(x * 0.0052 + 2) * Math.sin(z * 0.0047);
  const up = Math.min(1.5, away) * (54 + 62 * roll);
  return look === 'blocks' ? Math.max(0, Math.round(up / 26)) * 26 : Math.max(0, up);
}

function sky(look: Look3D, def: LandDef, night: boolean, time: { value: number }): Mesh {
  const [high, low] = night ? def.night : def.day;
  const stars = Boolean(def.stars);
  const [planet, ring] = def.planet ?? ['#000000', '#000000'];
  const material = new ShaderMaterial({
    side: BackSide, depthWrite: false, fog: false,
    uniforms: {
      high: { value: new Color(high) }, low: { value: new Color(low) }, sun: { value: new Color('#ffffff') }, time,
      stars: { value: stars || night ? 1 : 0 }, clouds: { value: stars ? 0.3 : night ? 0.35 : 1 }, look: { value: { blocks: 0, poly: 1, real: 2 }[look] },
      // By day a sun, at night a moon, and in space the planet next door.
      disc: { value: stars ? 2 : night ? 1 : 0 }, planet: { value: new Color(planet) }, ring: { value: new Color(ring) },
    },
    vertexShader: 'varying vec3 way; void main(){ way = normalize(position); gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
    fragmentShader: `varying vec3 way; uniform vec3 high, low, sun, planet, ring; uniform float time, stars, clouds, look, disc;
      float h(vec2 p){ return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
      float n(vec2 p){ vec2 i = floor(p), f = fract(p); f = f*f*(3.0-2.0*f); return mix(mix(h(i), h(i+vec2(1,0)), f.x), mix(h(i+vec2(0,1)), h(i+vec2(1,1)), f.x), f.y); }
      float fbm(vec2 p){ float s = 0.0, a = 0.5; for (int i = 0; i < 4; i++) { s += a * n(p); p = p * 2.03 + 7.1; a *= 0.5; } return s; }
      void main(){
        vec3 d = normalize(way); float up = max(d.y, 0.0);
        // Below the horizon is land, no need to paint clouds there.
        if (d.y < -0.02) { gl_FragColor = vec4(low, 1.0);
          #include <colorspace_fragment>
          return; }
        // Where it is on the picture itself, so nothing up there bends.
        vec2 flat1 = d.xy / max(-d.z, 0.2); float rise = max(flat1.y, 0.0);
        if (look < 0.5) { flat1 = (floor(flat1 / 0.006) + 0.5) * 0.006; rise = max(flat1.y, 0.0); }
        vec3 c = mix(low, high, pow(clamp(rise * 3.3, 0.0, 1.0), 0.8));
        vec2 flat2 = d.xz / (up + 0.16);
        if (stars > 0.5) {
          vec2 g = (look < 0.5 ? flat1 : vec2(atan(d.x, -d.z), d.y)) * (look < 0.5 ? 55.0 : 90.0); vec2 cell = floor(g); float r = h(cell);
          vec2 off = fract(g) - 0.5 - (vec2(h(cell + 3.0), h(cell + 9.0)) - 0.5) * 0.6;
          float dotted = look < 0.5 ? step(max(abs(off.x), abs(off.y)), 0.13 + 0.09 * h(cell + 2.0)) : smoothstep(0.14, 0.02, length(off));
          c += dotted * step(look < 0.5 ? 0.92 : 0.86, r) * (0.35 + 0.65 * h(cell + 5.0)) * smoothstep(0.02, 0.25, up) * vec3(1.0, 0.95, 0.85);
          // A pale river of far away stars.
          if (disc > 1.5) { float band = flat1.y - 0.13 - flat1.x * 0.3; c += ring * exp(-band * band * 160.0) * (0.02 + 0.3 * pow(fbm(flat1 * 11.0), 2.0)); }
        }
        vec2 to = flat1 - vec2(disc > 1.5 ? 0.17 : -0.2, disc > 1.5 ? 0.15 : 0.155); float far = look < 0.5 ? max(abs(to.x), abs(to.y)) : length(to);
        if (disc < -0.5) {
          // Somebody else hangs up the sun.
        } else if (disc < 0.5) {
          c += sun * (0.34 * exp(-far * 11.0) + 0.14 * exp(-far * 3.5)) * mix(vec3(1.0), low, 0.4);
          c = mix(c, mix(vec3(1.0), sun, 0.35) * 1.05, smoothstep(look > 1.5 ? 0.02 : 0.0255, look > 1.5 ? 0.013 : 0.0245, far));
        } else if (disc < 1.5) {
          c += vec3(0.5, 0.6, 0.9) * 0.22 * exp(-far * 13.0);
          c = mix(c, vec3(0.93, 0.95, 1.0) * (0.84 + 0.16 * smoothstep(0.35, 0.5, n(to * 130.0))), smoothstep(0.0235, 0.0225, far));
        } else {
          float size = 0.062; float r = length(to) / size;
          c += planet * 0.3 * exp(-max(r - 1.0, 0.0) * 5.0);
          vec3 ball = vec3(to / size, sqrt(max(0.0, 1.0 - r * r)));
          float lit = clamp(dot(ball, normalize(vec3(-0.65, 0.5, 0.6))), 0.0, 1.0);
          if (look < 1.5) lit = floor(lit * 4.0 + 0.5) / 4.0;
          float bands = fbm(vec2(ball.x * 1.6 + time * 0.01, ball.y * 4.2) + 3.0);
          if (look < 1.5) bands = step(0.5, bands);
          else bands = smoothstep(0.42, 0.62, bands);
          c = mix(c, mix(planet, ring, bands * 0.75) * (0.1 + 1.0 * lit) + planet * 0.35 * pow(clamp(r, 0.0, 1.0), 5.0), smoothstep(1.0, 0.985, r));
        }
        if (look > 1.5 && disc > 1.5) {
          // Colored dust between the stars, never in front of the planet.
          float dust = fbm(flat1 * 7.0 + fbm(flat1 * 16.0)); c += mix(planet, high * 3.0 + low, 0.6) * smoothstep(0.42, 0.8, dust) * 0.3 * smoothstep(0.98, 1.04, length(to) / 0.062);
        } else if (look > 1.5) {
          // Heaped clouds: bright where the light comes from, blue below.
          vec2 p = flat2 * 1.25 + vec2(time * 0.006, 0.0);
          float puff = fbm(p + 0.35 * fbm(p * 2.1));
          float cover = smoothstep(0.5, 0.72, puff) * smoothstep(0.02, 0.16, up) * clouds;
          float lit = clamp(0.62 + 2.4 * (puff - fbm(p + vec2(-0.1, 0.12) + 0.35 * fbm(p * 2.1))), 0.0, 1.0);
          c = mix(c, mix(mix(high, vec3(0.8), 0.62), vec3(1.0) * mix(vec3(1.0), sun, 0.5), lit) * mix(0.4, 1.0, clouds), cover * 0.94);
        }
        gl_FragColor = vec4(c, 1.0);
        #include <colorspace_fragment>
      }`,
  });
  const mesh = new Mesh(new SphereGeometry(SKY, 32, 20), material);
  mesh.frustumCulled = false;
  // Last of the solid things, so nothing is painted that a hill or a tree covers anyway.
  mesh.renderOrder = 10;
  return mesh;
}

function terrain(def: LandDef, look: Look3D): Mesh {
  const [ground, patch, hills] = [def.ground, def.patch, def.hills].map((c) => new Color(c));
  const shade = (x: number, z: number, up: number, roll: () => number): Color => {
    const spot = 0.5 + 0.5 * Math.sin(x * 0.021 + Math.sin(z * 0.017) * 2) * Math.sin(z * 0.026 + 1);
    return ground.clone().lerp(patch, look === 'poly' ? Math.round(spot * 3) / 3 : spot).lerp(hills, Math.min(0.85, up / 70 + Math.max(0, -z - 700) / 5000)).multiplyScalar(0.95 + roll() * 0.1);
  };
  const roll = dice(41);
  if (look === 'blocks') {
    // Real steps: a top for every square and a side wherever the next one is lower.
    const mesh = new Mesher();
    const dirt = new Color(def.rock).lerp(ground, 0.3);
    const rows: [number, number][] = [];
    for (let z = NEAR; z > -3400;) { const step = z > -700 ? 26 : z > -1600 ? 52 : 104; rows.push([z, step]); z -= step; }
    for (const [z, step] of rows) {
      const wide = 760 + Math.max(-300, 280 - z) * 0.95;
      for (let x = -Math.ceil(wide / step) * step; x < wide; x += step) {
        const up = groundAt(x + step / 2, z - step / 2, look);
        const color = shade(x, z, up, roll).multiplyScalar(0.98 + roll() * 0.04);
        const [a, b, n, f] = [x, x + step, z, z - step];
        mesh.quad([a, up, n], [b, up, n], [b, up, f], [a, up, f], [0, 1, 0], color);
        const front = groundAt(x + step / 2, z + step / 2, look);
        if (front < up) mesh.quad([a, front, n], [b, front, n], [b, up, n], [a, up, n], [0, 0, 1], dirt);
        for (const way of [-1, 1]) {
          const next = groundAt(x + step / 2 + way * step, z - step / 2, look);
          if (next < up) mesh.quad(way > 0 ? [b, next, n] : [a, next, f], way > 0 ? [b, next, f] : [a, next, n], way > 0 ? [b, up, f] : [a, up, n], way > 0 ? [b, up, n] : [a, up, f], [way, 0, 0], dirt);
        }
      }
    }
    return new Mesh(mesh.done(), painted(look, { grain: 6.5 }));
  }
  const real = look === 'real';
  const [across, deep] = real ? [130, 110] : [58, 46];
  let geo: BufferGeometry = new PlaneGeometry(1, 1, across, deep);
  const spots = geo.getAttribute('position');
  const jitter = dice(7);
  for (let i = 0; i < spots.count; i++) {
    const v = 0.5 - spots.getY(i);
    const z = -3600 + (3600 + NEAR) * (1 - (1 - v) ** 1.9);
    const wide = 1500 + Math.max(0, 290 - z) * 1.7;
    const x = spots.getX(i) * wide + (real ? 0 : (jitter() - 0.5) * (wide / across) * 0.7);
    const low = Math.abs(z) < 340 ? 0 : (jitter() - 0.5) * (real ? 3 : 9);
    spots.setXYZ(i, x, groundAt(x, z, look) + low * Math.min(1, -z / 900), z);
  }
  if (!real) geo = geo.toNonIndexed();
  geo.computeVertexNormals();
  const p = geo.getAttribute('position');
  const colors = new Float32Array(p.count * 3);
  for (let i = 0; i < p.count; i += real ? 1 : 3) {
    const color = shade(p.getX(i), p.getZ(i), p.getY(i), roll);
    for (let k = 0; k < (real ? 1 : 3); k++) color.toArray(colors, (i + k) * 3);
  }
  geo.setAttribute('color', new BufferAttribute(colors, 3));
  return new Mesh(geo, painted(look, { grain: 13, smooth: true }));
}

/** Mountains at the end of the world. They fade by themselves, because the haze would swallow them. */
function mountains(def: LandDef, look: Look3D, low: string): Mesh {
  const roll = dice(5);
  const haze = new Color(low);
  const far = new Color(def.far);
  const snowy = def.peaks >= 1;
  const top = new Color('#f4f6f8');
  const mesh = new Mesher();
  const paintAs = (geo: BufferGeometry): Mesh => {
    const material = painted(look, { grain: look === 'blocks' ? 38 : 70, both: true, smooth: look === 'real' });
    (material as MeshStandardMaterial).fog = false;
    return new Mesh(geo, material);
  };
  if (look === 'blocks') {
    const cube = 110;
    const box = new BoxGeometry(1, 1, 1);
    for (let row = 0; row < 3; row++) for (let i = -44; i < 44; i++) {
      const tall = Math.max(1, Math.round((3 + 2.6 * Math.sin(i * 0.42 + row * 2) * Math.sin(i * 0.17 + 1 + row) + roll() * 1.2) * (0.5 + row * 0.42) * Math.min(1.1, def.peaks + 0.2)));
      const z = -3650 - row * cube * 1.6;
      for (let up = 0; up < tall; up++) mesh.add(box, far.clone().multiplyScalar(0.94 + roll() * 0.1).lerp(haze, Math.min(0.8, 0.25 + row * 0.15 + 0.5 * Math.max(0, 1 - up / 3))), at(i * cube, (up + 0.5) * cube - 40, z, cube, cube, cube * 1.6));
      if (snowy && tall > 4) mesh.add(box, top.clone().lerp(haze, 0.15), at(i * cube, tall * cube - cube * 0.25 - 39, z, cube * 1.02, cube * 0.5, cube * 1.64));
    }
    return paintAs(mesh.done());
  }
  const real = look === 'real';
  const n = (x: number, z: number): number => { const v = Math.sin(x * 127.1 + z * 311.7) * 43758.5453; return v - Math.floor(v); };
  const soft = (x: number, z: number): number => {
    const [ix, iz] = [Math.floor(x), Math.floor(z)];
    const [fx, fz] = [x - ix, z - iz].map((f) => f * f * (3 - 2 * f));
    return (n(ix, iz) * (1 - fx) + n(ix + 1, iz) * fx) * (1 - fz) + (n(ix, iz + 1) * (1 - fx) + n(ix + 1, iz + 1) * fx) * fz;
  };
  const height = (x: number, z: number): number => {
    let [sum, size, step] = [0, 0.55, 1 / 900];
    for (let i = 0; i < (real ? 6 : 2); i++) {
      sum += size * (1 - Math.abs(2 * soft(x * step + 40, z * step + 9) - 1));
      size *= 0.48;
      step *= 2.07;
    }
    return sum;
  };
  const [across, deep] = real ? [260, 34] : [70, 9];
  const [front, length] = [-3500, 2300];
  let geo: BufferGeometry = new PlaneGeometry(1, 1, across, deep);
  const p = geo.getAttribute('position');
  for (let i = 0; i < p.count; i++) {
    const v = 0.5 - p.getY(i);
    const z = front - (1 - v) * length;
    const x = p.getX(i) * 11000 + (real ? 0 : (roll() - 0.5) * 90);
    // They rise toward the back, so every row can be seen above the one before it.
    p.setXYZ(i, x, Math.max(0, height(x, z) - 0.24) * 1750 * def.peaks * Math.sin(Math.min(1, (1 - v) * 1.5) * 1.57) - 30, z);
  }
  if (!real) geo = geo.toNonIndexed();
  geo.computeVertexNormals();
  const q = geo.getAttribute('position');
  const facing = geo.getAttribute('normal');
  const colors = new Float32Array(q.count * 3);
  const each = real ? 1 : 3;
  for (let i = 0; i < q.count; i += each) {
    const y = real ? q.getY(i) : (q.getY(i) + q.getY(i + 1) + q.getY(i + 2)) / 3;
    const color = new Color(def.hills).lerp(far, Math.min(1, y / 420));
    if (snowy && y > 640 + 120 * n(Math.floor(q.getX(i) / 60), 3) && facing.getY(i) > (real ? 0.42 : 0.3)) color.copy(top);
    color.lerp(haze, Math.min(0.85, 0.22 + 0.28 * Math.min(1, (front - q.getZ(i)) / length) + 0.45 * Math.max(0, 1 - y / 420)));
    for (let k = 0; k < each; k++) color.toArray(colors, (i + k) * 3);
  }
  geo.setAttribute('color', new BufferAttribute(colors, 3));
  return paintAs(geo);
}

function tree(kind: LandDef['tree'], look: Look3D, leaf: Color, roll: () => number): BufferGeometry {
  const mesh = new Mesher();
  const real = look === 'real';
  const bark = new Color(real ? '#4d3b2c' : '#7a5538');
  const box = new BoxGeometry(1, 1, 1);
  const vary = (amount = 0.16): Color => leaf.clone().multiplyScalar(1 - amount / 2 + roll() * amount);
  if (kind === 'crystal') {
    for (let i = 0; i < 5; i++) {
      const lean = V((roll() - 0.5) * 60, 50 + roll() * 70, (roll() - 0.5) * 30);
      mesh.add(look === 'blocks' ? box : new CylinderGeometry(0.12, 1, 1, 6), vary(0.5), along(V(lean.x * 0.2, -4, 0), lean, look === 'blocks' ? 15 : 11));
    }
    return mesh.done();
  }
  if (kind === 'cactus') {
    const arms: [Vector3, Vector3][] = [[V(0, -4, 0), V(0, 78, 0)], [V(0, 30, 0), V(24, 34, 0)], [V(24, 32, 0), V(25, 60, 0)], [V(0, 42, 0), V(-22, 46, 0)], [V(-22, 44, 0), V(-23, 66, 0)]];
    for (const [a, b] of arms) mesh.add(look === 'blocks' ? box : new CylinderGeometry(1, 1, 1, real ? 12 : 6), vary(0.06), along(a, b, look === 'blocks' ? 14 : 7.5), real ? 'own' : 'flat');
    return mesh.done();
  }
  if (kind === 'palm') {
    const top = V(14, 118, 0);
    if (look === 'blocks') for (let i = 0; i < 9; i++) mesh.add(box, bark, at(Math.round(i * i * 0.18), i * 13.5 + 5, 0, 13, 14, 13));
    else for (let i = 0; i < 7; i++) mesh.add(new CylinderGeometry(4.2, 5.4, 1, real ? 9 : 5), bark, along(V((i / 7) ** 2 * 14, i * 17 - 2, 0), V(((i + 1) / 7) ** 2 * 14, (i + 1) * 17, 0), 1 - i * 0.05));
    const leaves = real ? 13 : 8;
    for (let i = 0; i < leaves; i++) {
      const turn = (i / leaves) * Math.PI * 2 + roll() * 0.3;
      const point = (out: number, down: number): Vector3 => V(top.x + Math.cos(turn) * out, top.y + down, top.z + Math.sin(turn) * out);
      const line = [point(0, 0), point(24, 13), point(46, 6), point(62, -13)];
      for (let k = 0; k < 3; k++) mesh.add(box, vary(), look === 'blocks' ? at(line[k + 1].x, Math.round(line[k + 1].y / 12) * 12, line[k + 1].z, 24, 9, 24) : along(line[k], line[k + 1], [13, 11, 6][k], 2));
    }
    return mesh.done();
  }
  if (kind === 'round') {
    mesh.add(look === 'blocks' ? box : new CylinderGeometry(0.7, 1, 1, real ? 9 : 5), bark, along(V(0, -4, 0), V(0, 62, 0), look === 'blocks' ? 15 : 6.5));
    if (look === 'blocks') for (const [x, y, z, w, h] of [[0, 66, 0, 70, 26], [0, 90, 0, 48, 26], [0, 108, 0, 24, 14]]) mesh.add(box, vary(), at(x, y, z, w, h, w));
    else if (real) leaves(mesh, leaf, roll);
    else for (let i = 0; i < 7; i++) {
      const turn = i * 2.4;
      const out = i === 0 ? 0 : 23;
      const r = 24 * (0.8 + roll() * 0.4);
      const ball = new IcosahedronGeometry(1, 1);
      if (real) { const q = ball.getAttribute('position'); for (let k = 0; k < q.count; k++) { const [bx, by, bz] = [q.getX(k), q.getY(k), q.getZ(k)]; const s = 0.84 + 0.16 * Math.sin(bx * 6.1 + i) * Math.sin(by * 5.3 + i * 2) + 0.16 * Math.abs(Math.sin(bx * 13 + by * 17) * Math.sin(bz * 15 + by * 11)); q.setXYZ(k, q.getX(k) * s, q.getY(k) * s, q.getZ(k) * s); } }
      mesh.add(ball, vary(0.3).offsetHSL(((i % 3) - 1) * 0.012, 0, ((i % 3) - 1) * 0.03), at(Math.cos(turn) * out, 72 + (i % 3) * 15, Math.sin(turn) * out, r, r * 0.84, r));
    }
    return mesh.done();
  }
  // Pines: stacked squares, stacked cones, or rings of drooping branches.
  if (look === 'blocks') {
    mesh.add(box, bark, at(0, 16, 0, 14, 40, 14));
    for (const [y, w] of [[40, 80], [58, 54], [76, 66], [94, 40], [112, 48], [130, 22], [146, 14]]) mesh.add(box, vary(), at(0, y, 0, w, 18.2, w));
  } else if (!real) {
    mesh.add(new CylinderGeometry(4, 6, 34, 5), bark, at(0, 12, 0));
    [[36, 38, 58], [68, 31, 50], [98, 23, 44], [126, 14, 38]].forEach(([y, r, h], i) => mesh.add(new ConeGeometry(r, h, 7), vary(), new Matrix4().makeRotationY(i * 0.7).setPosition(0, y + 8, 0)));
  } else {
    mesh.add(new CylinderGeometry(1, 5, 172, 7), bark, at(0, 82, 0), 'own');
    for (let ring = 0; ring < 17; ring++) {
      const y = 22 + ring * 9;
      const long = (1 - ring / 17.6) * 38 + 4;
      const count = Math.max(6, 13 - Math.floor(ring / 2.5));
      for (let i = 0; i < count; i++) {
        const turn = (i / count) * Math.PI * 2 + ring * 1.3 + roll() * 0.4;
        const out = long * (0.8 + roll() * 0.35);
        const [c, s] = [Math.cos(turn), Math.sin(turn)];
        const wide = out * 0.27;
        const color = vary(0.5).multiplyScalar(0.72 + (ring / 17) * 0.4);
        const root = [c * 1.5, y + 7, s * 1.5];
        const tip = [c * out, y - out * 0.3, s * out];
        const middle = (way: number): number[] => [c * out * 0.6 - s * wide * way, y - out * 0.2, s * out * 0.6 + c * wide * way];
        mesh.quad(root, middle(-1), tip, middle(1), [c * 0.5, 0.8, s * 0.5], color);
        mesh.quad(root, middle(1), tip, middle(-1), [c * 0.6, 0.35, s * 0.6], color.clone().multiplyScalar(0.6));
      }
    }
  }
  return mesh.done();
}

/** A crown of small leaves, light on top and dark inside. */
function leaves(mesh: Mesher, leaf: Color, roll: () => number): void {
  for (let clump = 0; clump < 19; clump++) {
    const turn = clump * 2.4;
    const ring = Math.sqrt(clump / 19);
    const middle = V(Math.cos(turn) * ring * 40, 70 + (1 - ring * ring) * 34 + (roll() - 0.5) * 16, Math.sin(turn) * ring * 40);
    const wide = 15 + roll() * 7;
    const own = 0.82 + roll() * 0.3;
    for (let i = 0; i < 34; i++) {
      const [a, b] = [roll() * 6.283, roll() * 2 - 1];
      const flat = Math.sqrt(1 - b * b);
      const out = V(Math.cos(a) * flat, b, Math.sin(a) * flat);
      const at = middle.clone().add(out.clone().multiplyScalar(wide * (0.72 + roll() * 0.4)).multiply(V(1, 0.68, 1)));
      const [c, s] = [Math.cos(roll() * 6.283) * 5.4, Math.sin(roll() * 6.283) * 5.4];
      const color = leaf.clone().multiplyScalar(own * (0.5 + 0.42 * (b * 0.5 + 0.5) + 0.3 * Math.min(1, Math.max(0, (at.y - 50) / 60)) + roll() * 0.14));
      const facing = out.clone().add(at.clone().sub(V(0, 72, 0)).multiplyScalar(0.02)).normalize();
      mesh.quad([at.x - c, at.y - 3, at.z - s], [at.x + s * 0.5, at.y - 3.4, at.z - c * 0.5], [at.x + c, at.y + 3, at.z + s], [at.x - s * 0.5, at.y + 3.4, at.z + c * 0.5], [facing.x, facing.y, facing.z], color);
    }
  }
}

/** A flower: a stem and a head you can see from far away. */
function flower(look: Look3D, color: Color, leaf: Color): BufferGeometry {
  const mesh = new Mesher();
  const box = new BoxGeometry(1, 1, 1);
  const yolk = new Color('#ffd447');
  mesh.add(box, leaf, at(0, 5, 0, look === 'blocks' ? 2.4 : 0.9, 10, look === 'blocks' ? 2.4 : 0.9));
  if (look === 'blocks') mesh.add(box, color, at(0, 12, 0, 7, 4.8, 7)).add(box, yolk, at(0, 14.6, 0, 2.6, 1.6, 2.6));
  else {
    for (let i = 0; i < 5; i++) mesh.add(new IcosahedronGeometry(1, look === 'real' ? 2 : 0), color, at(Math.cos(i * 1.257) * 2.6, 11 + Math.sin(i * 1.257) * 1.5, Math.sin(i * 1.257) * 2.6, 2.1, 1, 2.1), look === 'real' ? 'own' : 'flat');
    mesh.add(new IcosahedronGeometry(1.5, 1), yolk, at(0, 11.9, 0));
  }
  return mesh.done();
}

function stone(look: Look3D, color: Color, salt: number): BufferGeometry {
  const mesh = new Mesher();
  const roll = dice(97 + salt * 31);
  if (look === 'blocks') {
    const box = new BoxGeometry(1, 1, 1);
    for (const [x, y, z, w, h] of [[0, 9, 0, 40, 20], [-8, 24, -4, 24, 14], [18, 7, 10, 20, 14]]) mesh.add(box, color.clone().multiplyScalar(0.9 + roll() * 0.2), at(x, y, z, w, h, w));
    return mesh.done();
  }
  const ball = new IcosahedronGeometry(20, look === 'real' ? 4 : 1);
  const p = ball.getAttribute('position');
  for (let i = 0; i < p.count; i++) {
    const [x, y, z] = [p.getX(i), p.getY(i), p.getZ(i)];
    const s = 0.8 + 0.22 * Math.sin(x * 0.17 + salt * 2) * Math.sin(z * 0.19 + salt) + 0.12 * Math.sin(y * 0.31 + x * 0.23 + salt) + (look === 'real' ? 0.03 * Math.sin(x * 1.3) * Math.sin(y * 1.7 + z) : 0);
    p.setXYZ(i, x * s * 1.3, Math.max(-6, y * s * 0.86) + 4, z * s);
  }
  mesh.add(ball, color, undefined, look === 'real' ? 'smooth' : 'flat');
  return mesh.done();
}

function blades(look: Look3D, leaf: Color): BufferGeometry {
  const mesh = new Mesher();
  const roll = dice(11);
  if (look === 'blocks') {
    // Two crossed squares with teeth, the way block worlds do it.
    const box = new BoxGeometry(1, 1, 1);
    for (const [x, h] of [[-4, 7], [0, 11], [4, 8]]) mesh.add(box, leaf.clone().multiplyScalar(0.95 + roll() * 0.25), at(x, h / 2, x * 0.5, 2.6, h, 2.6));
    return mesh.done();
  }
  const count = look === 'real' ? 9 : 3;
  for (let i = 0; i < count; i++) {
    const turn = roll() * 6.28;
    const x = (roll() - 0.5) * (look === 'real' ? 15 : 9);
    const z = (roll() - 0.5) * 8;
    const tall = (look === 'real' ? 13 : 12) * (0.6 + roll() * 0.7);
    const wide = look === 'real' ? 0.85 : 1.9;
    const bend = (roll() - 0.5) * tall * 0.7;
    const [c, s] = [Math.cos(turn) * wide, Math.sin(turn) * wide * 0.4];
    const color = leaf.clone().multiplyScalar(0.9 + roll() * 0.6);
    const mid = [x + bend * 0.35, tall * 0.55, z];
    mesh.quad([x - c, 0, z - s], [x + c, 0, z + s], [mid[0] + c * 0.75, mid[1], z + s], [mid[0] - c * 0.75, mid[1], z - s], [0, 0.8, 0.6], color.clone().multiplyScalar(0.72));
    mesh.quad([mid[0] - c * 0.75, mid[1], z - s], [mid[0] + c * 0.75, mid[1], z + s], [x + bend, tall, z], [x + bend, tall, z], [0, 0.8, 0.6], color);
  }
  return mesh.done();
}

function crater(look: Look3D, color: Color): BufferGeometry {
  const mesh = new Mesher();
  const count = look === 'blocks' ? 12 : look === 'real' ? 34 : 13;
  for (let i = 0; i < count; i++) {
    const turn = (i / count) * Math.PI * 2;
    const place = new Matrix4().makeRotationY(-turn);
    const [x, z] = [Math.cos(turn) * 34, Math.sin(turn) * 34];
    if (look === 'blocks') mesh.add(new BoxGeometry(18, 11, 18), color, at(Math.round(x / 9) * 9, 4, Math.round(z / 9) * 9));
    else mesh.add(new IcosahedronGeometry(1, look === 'real' ? 2 : 0), color, new Matrix4().makeScale(8, 6.5, 230 / count).premultiply(place).setPosition(x, 0, z), look === 'real' ? 'own' : 'flat');
  }
  mesh.add(new CylinderGeometry(30, 30, 1, 18), color.clone().multiplyScalar(0.6), at(0, 0.4, 0));
  return mesh.done();
}

function cloudsOf(look: Look3D, roll: () => number): BufferGeometry {
  const mesh = new Mesher();
  const white = new Color('#ffffff');
  if (look === 'blocks') {
    const box = new BoxGeometry(1, 1, 1);
    for (let i = 0; i < 13; i++) for (const [x, z, w, d] of [[0, 0, 330, 160], [120, 40, 210, 150], [-150, 20, 160, 110]]) mesh.add(box, white, at((i - 6) * 640 + x + roll() * 200, 880 + (i % 3) * 170, -3100 - z - (i % 4) * 150, w, 58, d));
  } else {
    for (let i = 0; i < 11; i++) for (let k = 0; k < 5; k++) mesh.add(new IcosahedronGeometry(1, 1), white, at((i - 5) * 760 + k * 95 + Math.sin(i * 9) * 130, 960 + (i % 3) * 210 - Math.abs(k - 2) * 14, -3300, 95 + roll() * 45, 48 + (2 - Math.abs(k - 2)) * 22, 60));
  }
  return mesh.done();
}

/** `rich` from 0 to 1: how much grass a computer can take. */
export function buildLand(def: LandDef, look: Look3D, night: boolean, rich: number, salt: number, air: AirDef | null = null): Land {
  const group = new Group();
  const time = { value: 0 };
  const roll = dice(1000 + salt * 77);
  const leaf = new Color(def.leaf);
  const rock = new Color(def.rock);
  if (look === 'real') {
    leaf.multiplyScalar(0.8);
    rock.multiplyScalar(0.9);
    // Dust and stone, not candy.
    if (def.stars) def = { ...def, ...Object.fromEntries((['ground', 'patch', 'hills', 'far'] as const).map((part) => [part, `#${new Color(def[part]).offsetHSL(0, -0.3, -0.03).getHexString()}`])) };
  }
  if (look === 'blocks') leaf.offsetHSL(0, 0.12, 0.02);
  const dome = sky(look, def, night, time);
  group.add(dome);
  const floor = terrain(def, look);
  floor.receiveShadow = true;
  group.add(floor, mountains(def, look, (night ? def.night : def.day)[1]));

  const crowd = (geo: BufferGeometry, material: Material, places: { x: number; z: number; size: number; turn: number; tall?: number }[], shadow: boolean): void => {
    const mesh = new InstancedMesh(geo, material, places.length);
    const up = V(0, 1, 0);
    places.forEach(({ x, z, size, turn, tall = 1 }, i) => mesh.setMatrixAt(i, new Matrix4().compose(V(x, groundAt(x, z, look) - 1, z), new Quaternion().setFromAxisAngle(up, turn), V(size, size * tall, size))));
    mesh.castShadow = shadow;
    mesh.receiveShadow = true;
    mesh.frustumCulled = false;
    group.add(mesh);
  };
  /** A place far enough from the fight, more of them further away. */
  const spot = (near: number, far: number): { x: number; z: number } => {
    const z = near - (near - far) * roll() ** 1.25;
    return { x: (roll() - 0.5) * 2 * (620 + -z * 0.85), z };
  };
  const quarter = (): number => (look === 'blocks' ? Math.floor(roll() * 4) * (Math.PI / 2) : roll() * 6.28);

  if (def.trees > 0) {
    const kinds = look === 'real' ? 3 : 2;
    for (let k = 0; k < kinds; k++) {
      const places = Array.from({ length: Math.round((def.trees * (look === 'real' ? 2.1 : 1)) / kinds) }, () => ({ ...spot(-430, -2500), size: 1.05 + roll() * 0.9, turn: quarter(), tall: 0.85 + roll() * 0.4 }));
      crowd(tree(def.tree, look, leaf.clone().multiplyScalar(def.tree === 'pine' && look === 'real' ? 0.62 : 1), roll), painted(look, { grain: look === 'blocks' ? 5 : 7, both: true, plain: look === 'real' }), places, true);
    }
  }
  for (let k = 0; k < 3; k++) {
    const places = Array.from({ length: 9 }, () => ({ ...spot(FREE.back - 30, -1500), size: 0.8 + roll() * 1.7, turn: quarter() }));
    // One big one close by on either side.
    if (k < 2) places.push({ x: k ? 700 : -560, z: 70, size: 2.6 + k * 0.5, turn: quarter() });
    crowd(stone(look, rock, k + salt), painted(look, { grain: look === 'blocks' ? 5 : 8 }), places, true);
  }
  if (def.tree === 'none') crowd(crater(look, rock.clone().lerp(new Color(def.ground), 0.4)), painted(look, { grain: 6 }), Array.from({ length: 16 }, (_, i) => ({ ...(i < 4 ? { x: -480 + i * 330, z: 96 + (i % 2) * 40 } : spot(FREE.back, -1700)), size: 0.6 + roll() * 1.5, turn: quarter() })), false);
  if (def.grass > 0) {
    const count = Math.round({ blocks: 520, poly: 900, real: 9000 }[look] * def.grass * rich);
    const places = Array.from({ length: count }, () => {
      // Short where people stand, so nobody loses their feet.
      const z = 400 - 1235 * roll() ** 1.2;
      const fight = z < FREE.front && z > FREE.back;
      return { x: (roll() - 0.5) * 2 * (690 + -z * 0.8), z, size: (0.75 + roll() * 0.7) * (fight ? 0.55 : z > 110 ? 0.62 : 1), turn: look === 'real' ? (roll() - 0.5) * 1.2 : quarter() };
    });
    crowd(blades(look, leaf.clone().lerp(new Color(def.patch), look === 'real' ? 0.42 : 0.25)), painted(look, { sway: time, both: true, smooth: true, plain: true, grain: look === 'blocks' ? 3 : 30 }), places, false);
  }
  def.flowers.forEach((color, k) => {
    const places = Array.from({ length: Math.round(26 * (0.4 + 0.6 * def.grass)) }, () => {
      const front = roll() < 0.4;
      const z = front ? 60 + roll() * 190 : -140 - roll() * 900;
      return { x: (roll() - 0.5) * 2 * (650 + Math.max(0, -z) * 0.8) + k * 20, z, size: (front ? 0.8 : 1.15) * (0.8 + roll() * 0.5), turn: quarter() };
    });
    crowd(flower(look, new Color(color), leaf), painted(look, { sway: time, plain: true, grain: look === 'blocks' ? 2.4 : 30 }), places, false);
  });
  if (look !== 'real' && !def.stars) {
    const puffs = new Mesh(cloudsOf(look, roll), painted('poly', {}));
    // Clouds glow a little by themselves, or the ground would color them brown.
    for (const m of [puffs.material].flat() as MeshLambertMaterial[]) {
      m.fog = false;
      if (night) m.color.set('#5a6288');
      else m.emissive.set('#8f9bb0');
    }
    group.add(puffs);
  }
  const flying = air && buildAir(air, look, rich, time);
  if (flying) group.add(flying);
  const { high, low, sun } = (dome.material as ShaderMaterial).uniforms as Land['sky'];
  return {
    group, time, dome, sky: { high, low, sun },
    pixels: flying ? ((flying.material as ShaderMaterial).uniforms.pixels as { value: number }) : null,
    dispose() {
      group.traverse((thing) => {
        if (!(thing instanceof Mesh || thing instanceof Points)) return;
        thing.geometry.dispose();
        for (const material of [thing.material].flat()) material.dispose();
      });
    },
  };
}
