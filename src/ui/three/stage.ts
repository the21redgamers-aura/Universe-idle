/**
 * The fight in real 3D. The battlefield keeps thinking in screen pixels: whatever stands on the ground line lies in one
 * upright plane that is parallel to the screen, so a click still lands exactly on what it looks like. Depth goes away from you.
 */
import {
  CircleGeometry, Color, DirectionalLight, Fog, HemisphereLight, InstancedMesh, Matrix4, MeshStandardMaterial, NeutralToneMapping, NoToneMapping, PCFShadowMap,
  PerspectiveCamera, PMREMGenerator, Quaternion, Scene, ShaderMaterial, SRGBColorSpace, Vector3, WebGLRenderer, type BufferGeometry, type Material,
  type WebGLRenderTarget,
} from 'three';
import { AIR, DAY, HOURS, LAND_OF_LEVEL, LAND_OF_PLACE, LANDS, RAINY, type LandDef } from '../../data/lands.ts';
import type { Doodle } from '../art/pen.ts';
import type { Look3D } from './colors.ts';
import { buildLand, type Land } from './land.ts';
import { glass, painted } from './materials.ts';
import { modelOf } from './models.ts';

/** Where the ground meets the sky, how far away the camera is, both in heights of the stage. */
export const HORIZON = 0.57;
export const CAMERA = 2.2;
/** Where the haze begins and where nothing is left to see. */
const FOG = [3.1, 15];
/** The land is built for a stage this tall. */
const LAND_TALL = 400;
/** People and things turn a little toward you, so there is a front and a side to see. */
const TURN = { person: 0.62, thing: 0.34 };
/** From nice to fast. The first ones are for a good graphics card. Never less than one pixel per pixel: a blurry fight is worse than one without shadows. */
const QUALITIES = [
  { pixels: 2, shadow: 2048, grass: 1 },
  { pixels: 1.5, shadow: 1024, grass: 0.5 },
  { pixels: 1.25, shadow: 512, grass: 0.2 },
  { pixels: 1, shadow: 0, grass: 0 },
];
/** How long the light takes to change when you move on, in seconds. */
const DUSK = 1.6;
const SLOW_MS = 27;
const FRAMES_TO_JUDGE = 45;
/** Really slow computers would need a minute for that many frames, so after this long a few are enough. */
const JUDGE_MS = 3000;
const FEWEST_TO_JUDGE = 5;
/** One gap this long is a hidden page or a new land. Two in a row are a slow computer. */
const PAUSE_MS = 700;
/** Which quality worked last time. Only a hint for the next start, so it is not part of the save. */
const HINT = 'one-guy-3d-sharp';
function lastQuality(): number {
  try {
    // One step nicer than last time: maybe the computer was just busy.
    return Math.min(QUALITIES.length - 1, Math.max(0, (Number(localStorage.getItem(HINT)) || 0) - 1));
  } catch {
    return 0;
  }
}
function keepQuality(quality: number): void {
  try {
    localStorage.setItem(HINT, String(quality));
  } catch { /* Then the next start tries the nicest one again. */ }
}

export interface Pose {
  flip?: boolean;
  turn?: number;
  stretch?: number;
  /** Pixels further back. */
  depth?: number;
  /** Which way the legs are, from -1 to 1. */
  stride?: number;
}

export interface Frame {
  width: number;
  height: number;
  ground: number;
  /** How much the picture goes on around the stage. */
  left: number;
  top: number;
  right: number;
  bottom: number;
}

let works: boolean | null = null;
/** Not every computer can do this. The others get the drawn models. */
export function can3D(): boolean {
  if (works === null) {
    try {
      const canvas = document.createElement('canvas');
      const gl = canvas.getContext('webgl2');
      works = gl !== null;
      gl?.getExtension('WEBGL_lose_context')?.loseContext();
    } catch {
      works = false;
    }
  }
  return works;
}

export class Stage {
  readonly canvas = document.createElement('canvas');
  /** False while the graphics card is gone. */
  alive = true;
  private readonly renderer: WebGLRenderer;
  private readonly scene = new Scene();
  private readonly camera = new PerspectiveCamera();
  private readonly sun = new DirectionalLight();
  private readonly air = new HemisphereLight();
  private land: Land | null = null;
  private landKey = '';
  private look: Look3D = 'poly';
  private hourKey = '';
  /** The light now, and the light it is changing to. */
  private readonly light = { high: new Color(), low: new Color(), sun: new Color(), from: new Vector3(), strength: 1 };
  private readonly goal = { high: new Color(), low: new Color(), sun: new Color(), from: new Vector3(), strength: 1 };
  /** A soft light from the other side, on the faces of the army. And what shiny things mirror. */
  private readonly back = new DirectionalLight();
  private mirror: WebGLRenderTarget | null = null;
  private readonly feet = shadowsAtFeet();
  private body!: Material;
  private clear!: Material;
  private readonly crowds = new Map<BufferGeometry, InstancedMesh>();
  private frame: Frame = { width: 1, height: 1, ground: 1, left: 0, top: 0, right: 0, bottom: 0 };
  private quality = lastQuality();
  private paused = false;
  private judged = 0;
  private slow = 0;
  private counted = 0;
  private last = 0;
  private every = 1;
  private skipped = 0;

  private readonly m = new Matrix4();
  private readonly swing = new Matrix4();
  private readonly spot = new Vector3();
  private readonly size = new Vector3();
  private readonly twist = new Quaternion();
  private readonly lean = new Quaternion();

  constructor() {
    this.canvas.className = 'stage-3d';
    this.canvas.setAttribute('aria-hidden', 'true');
    this.renderer = new WebGLRenderer({ canvas: this.canvas, antialias: true, powerPreference: 'high-performance' });
    this.renderer.outputColorSpace = SRGBColorSpace;
    this.renderer.shadowMap.type = PCFShadowMap;
    this.renderer.shadowMap.enabled = true;
    this.camera.matrixAutoUpdate = true;
    this.sun.castShadow = true;
    this.scene.add(this.sun, this.sun.target, this.air, this.back, this.feet);
    this.canvas.addEventListener('webglcontextlost', (event) => { event.preventDefault(); this.alive = false; this.canvas.style.visibility = 'hidden'; });
    this.canvas.addEventListener('webglcontextrestored', () => { this.alive = true; this.canvas.style.visibility = ''; });
  }

  setLook(look: Look3D): void {
    if (this.body && look === this.look) return;
    this.look = look;
    this.forget();
    this.body?.dispose();
    this.clear?.dispose();
    this.body = painted(look, { rim: look === 'real' ? 0.55 : 0.4, ...(look === 'real' ? { grain: 5, bump: 0.35 } : {}) });
    this.clear = glass(look);
    this.landKey = '';
    const real = look === 'real';
    this.renderer.toneMapping = real ? NeutralToneMapping : NoToneMapping;
    this.renderer.toneMappingExposure = 1;
  }

  /** Drops every soldier. Their shapes are rebuilt when they are needed again. */
  forget(): void {
    for (const mesh of this.crowds.values()) {
      this.scene.remove(mesh);
      mesh.dispose();
      mesh.geometry.dispose();
    }
    this.crowds.clear();
  }

  setFrame(frame: Frame): void {
    this.frame = frame;
    const { width, height, ground, left, top, right, bottom } = frame;
    const wide = Math.max(1, Math.round(left + width + right));
    const tall = Math.max(1, Math.round(top + height + bottom));
    const { pixels, shadow } = QUALITIES[this.quality];
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, pixels));
    this.renderer.setSize(wide, tall, false);
    Object.assign(this.canvas.style, { left: `${-left}px`, top: `${-top}px`, width: `${wide}px`, height: `${tall}px` });
    const eye = ground - height * HORIZON;
    const far = height * CAMERA;
    const near = height * 0.4;
    const k = near / far;
    this.camera.position.set(0, eye, far);
    this.camera.updateMatrixWorld();
    this.camera.projectionMatrix.makePerspective((-width / 2 - left) * k, (width / 2 + right) * k, (ground + top - eye) * k, (ground - height - bottom - eye) * k, near, height * 40);
    this.camera.projectionMatrixInverse.copy(this.camera.projectionMatrix).invert();
    const unit = height / LAND_TALL;
    this.land?.group.scale.setScalar(unit);
    if (this.land?.pixels) this.land.pixels.value = this.canvas.height / 2;
    if (this.scene.fog instanceof Fog) Object.assign(this.scene.fog, { near: height * FOG[0], far: height * FOG[1] });
    const { shadow: cast } = this.sun;
    this.sun.position.copy(this.light.from).multiplyScalar(height);
    this.sun.target.position.set(0, 0, -height * 0.25);
    this.sun.castShadow = shadow > 0;
    cast.mapSize.set(Math.max(1, shadow), Math.max(1, shadow));
    cast.map?.dispose();
    cast.map = null;
    const reach = Math.max(width * 0.62, height * 0.9);
    Object.assign(cast.camera, { left: -reach, right: reach, top: height * 1.1, bottom: -height * 0.9, near: 1, far: height * 6 });
    cast.camera.updateProjectionMatrix();
    cast.bias = -0.0006;
    cast.normalBias = unit * 1.2;
  }

  /** The land belongs to the place you fight for. */
  setPlace(level: string, place: string, night: boolean, number: number): void {
    const biome = LAND_OF_PLACE[place] ?? LAND_OF_LEVEL[level] ?? 'meadow';
    const rain = RAINY.includes(place);
    const key = [biome, rain, night, this.look, this.quality].join();
    const hour = `${key}/${number}`;
    if (hour === this.hourKey) return;
    this.hourKey = hour;
    if (key === this.landKey) {
      this.setHour(LANDS[biome], night, rain, number);
      return;
    }
    this.landKey = key;
    if (this.land) {
      this.scene.remove(this.land.group);
      this.land.dispose();
    }
    const def = LANDS[biome];
    this.land = buildLand(def, this.look, night, QUALITIES[this.quality].grass, biome.length, AIR[rain ? 'rain' : biome]);
    if (this.land.pixels) this.land.pixels.value = this.canvas.height / 2;
    this.land.group.scale.setScalar(this.frame.height / LAND_TALL);
    this.scene.add(this.land.group);
    const [high, low] = night ? def.night : def.day;
    const dark = night || Boolean(def.stars);
    const real = this.look === 'real';
    this.scene.fog = new Fog(new Color(low), this.frame.height * FOG[0], this.frame.height * FOG[1]);
    this.air.color.set(high).lerp(new Color('#ffffff'), dark ? 0.55 : 0.6);
    this.air.groundColor.set(def.ground).lerp(new Color('#7a6a6a'), 0.4);
    this.air.intensity = night && !def.stars ? 0.85 : real ? 1.35 : 1.45;
    this.back.color.set(high).lerp(new Color('#fff4e6'), 0.7);
    this.back.position.set(1.4, 0.6, 0.75);
    this.back.intensity = dark ? 0.85 : 0.95;
    this.setHour(def, night, rain, number);
    this.shine(1);
    this.reflect();
  }

  /** Real things mirror the sky they stand under. */
  private reflect(): void {
    this.mirror?.dispose();
    this.mirror = null;
    if (!(this.body instanceof MeshStandardMaterial)) return;
    this.body.envMap = null;
    if (!this.land) return;
    const maker = new PMREMGenerator(this.renderer);
    const around = new Scene();
    around.add(this.land.dome.clone());
    this.mirror = maker.fromScene(around, 0.04, 1, 20000);
    maker.dispose();
    this.body.envMap = this.mirror.texture;
    this.body.envMapIntensity = 0.4;
  }

  /** What time it is here. Places in space and dark mode have their own light. */
  private setHour(def: LandDef, night: boolean, rain: boolean, number: number): void {
    const real = this.look === 'real';
    const dark = night || Boolean(def.stars);
    const hour = HOURS[dark ? 'noon' : rain ? 'gray' : DAY[number % DAY.length]];
    const [high, low] = night ? def.night : def.day;
    const { goal } = this;
    goal.high.set(high).lerp(new Color(hour.high), hour.amount);
    goal.low.set(low).lerp(new Color(hour.low), hour.amount);
    goal.sun.set(dark ? '#cfd8ff' : real ? '#ffedd0' : '#fff3dc').multiply(new Color(hour.sun));
    // A real night is darker than space, where the sun still shines.
    goal.strength = (def.stars ? (real ? 2.9 : 2) : night ? 1.15 : real ? 3.2 : 2.5) * hour.strength;
    goal.from.set(...hour.from);
  }

  /** Move the light a share of the way. */
  private shine(share: number): void {
    const { light, goal, land } = this;
    if (!land) return;
    light.high.lerp(goal.high, share);
    light.low.lerp(goal.low, share);
    light.sun.lerp(goal.sun, share);
    light.from.lerp(goal.from, share);
    light.strength += (goal.strength - light.strength) * share;
    land.sky.high.value.copy(light.high);
    land.sky.low.value.copy(light.low);
    land.sky.sun.value.copy(light.sun);
    this.scene.fog?.color.copy(light.low);
    this.sun.color.copy(light.sun);
    this.sun.intensity = light.strength;
    this.sun.position.copy(light.from).multiplyScalar(this.frame.height);
  }

  begin(): void {
    this.feet.count = 0;
    for (const mesh of this.crowds.values()) mesh.count = 0;
  }

  /** The same numbers as for a drawing: feet at x, y, `scale` pixels per unit. */
  put(art: Doodle, x: number, y: number, scale: number, { flip = false, turn = 0, stretch = 1, depth = 0, stride = 0 }: Pose = {}): void {
    const model = modelOf(art, this.look, flip);
    const { width, ground } = this.frame;
    this.spot.set(x - width / 2, ground - y, -depth);
    const slim = 1 / Math.sqrt(stretch);
    this.size.set(scale * slim, scale * stretch, scale * slim);
    this.twist.setFromAxisAngle(UP, (flip ? 1 : -1) * TURN[model.person ? 'person' : 'thing']);
    if (turn) this.twist.premultiply(this.lean.setFromAxisAngle(TOWARD, -turn));
    this.m.compose(this.spot, this.twist, this.size);
    this.stand(art, x - width / 2, ground - y, depth, scale);
    for (const { geo, role, glass: see } of model.parts) {
      const mesh = this.crowd(geo, see);
      if (role === 'body' || stride === 0) mesh.setMatrixAt(mesh.count, this.m);
      else {
        const [hx, hy] = model.hip;
        const angle = (role === 'legA' ? stride : -stride) * 0.62;
        this.swing.makeRotationZ(angle);
        const [c, s] = [Math.cos(angle), Math.sin(angle)];
        this.swing.setPosition(hx - (c * hx - s * hy), hy - (s * hx + c * hy), 0);
        mesh.setMatrixAt(mesh.count, this.swing.premultiply(this.m));
      }
      mesh.count += 1;
      mesh.instanceMatrix.needsUpdate = true;
    }
  }

  /** A soft dark spot on the ground under whoever stands or hops there. Computers without real shadows have these at least. */
  private stand({ box: [left, top, right, bottom] }: Doodle, x: number, up: number, depth: number, scale: number): void {
    const { height } = this.frame;
    const wide = (right - left) * scale;
    if (bottom < -12 || -top * scale < height * 0.09 || up < -1 || up > height * 0.3 || depth > height * 0.85 || this.feet.count >= FEET) return;
    const size = Math.min(wide * 0.62, height * 0.5) * (1 - up / (height * 0.4));
    this.swing2.makeScale(size, 1, Math.min(size, height * 0.12)).setPosition(x + ((left + right) / 2) * scale * 0.5, height * 0.004, -depth);
    this.feet.setMatrixAt(this.feet.count, this.swing2);
    this.feet.count += 1;
    this.feet.instanceMatrix.needsUpdate = true;
  }

  /** Room for one more of these. */
  private crowd(geo: BufferGeometry, see: boolean): InstancedMesh {
    const old = this.crowds.get(geo);
    if (old && old.count < old.instanceMatrix.count) return old;
    const mesh = new InstancedMesh(geo, see ? this.clear : this.body, old ? old.instanceMatrix.count * 2 : 8);
    mesh.count = 0;
    mesh.frustumCulled = false;
    mesh.castShadow = !see;
    mesh.receiveShadow = !see;
    if (old) {
      for (let i = 0; i < old.count; i++) { old.getMatrixAt(i, this.swing2); mesh.setMatrixAt(i, this.swing2); }
      mesh.count = old.count;
      this.scene.remove(old);
      old.dispose();
    }
    this.crowds.set(geo, mesh);
    this.scene.add(mesh);
    return mesh;
  }
  private readonly swing2 = new Matrix4();

  /** Only the part behind the fight itself, without what goes on around it. */
  copyTo(picture: HTMLCanvasElement): void {
    this.renderer.render(this.scene, this.camera);
    const { width, height, left, top, right, bottom } = this.frame;
    const [kx, ky] = [this.canvas.width / (left + width + right), this.canvas.height / (top + height + bottom)];
    picture.getContext('2d')!.drawImage(this.canvas, left * kx, top * ky, width * kx, height * ky, 0, 0, picture.width, picture.height);
  }

  /** Where a point of the fight that is further back shows up on the screen. */
  project(x: number, y: number, depth: number): [number, number] {
    const { width, height } = this.frame;
    const share = (height * CAMERA) / (height * CAMERA + depth);
    const horizon = height * HORIZON;
    return [width / 2 + (x - width / 2) * share, horizon + (y - horizon) * share];
  }

  /** True when the quality changed, so the frame has to be set again. */
  render(now: number, still: boolean): boolean {
    if (!this.alive) return false;
    // Too much even for the plainest picture: show fewer of them, so the buttons stay quick.
    this.skipped += 1;
    if (this.skipped < this.every) return false;
    this.skipped = 0;
    if (this.land && !still) this.land.time.value = now / 1000;
    this.shine(still ? 1 : 1 - Math.exp(-Math.min(0.1, Math.max(0, now - this.last) / 1000) * (3 / DUSK)));
    for (const mesh of this.crowds.values()) mesh.visible = mesh.count > 0;
    this.renderer.render(this.scene, this.camera);
    const took = now - this.last;
    this.last = now;
    const again = this.paused;
    this.paused = took > PAUSE_MS;
    if (this.paused && !again) return false;
    this.counted += 1;
    this.judged += took;
    if (took > SLOW_MS * this.every) this.slow += 1;
    if (this.counted < FRAMES_TO_JUDGE && !(this.judged > JUDGE_MS && this.counted >= FEWEST_TO_JUDGE)) return false;
    const tooSlow = this.slow > this.counted * 0.6;
    this.counted = this.slow = this.judged = 0;
    if (!tooSlow) return false;
    if (this.quality >= QUALITIES.length - 1) {
      this.every = Math.min(4, this.every + 1);
      return false;
    }
    this.quality += 1;
    keepQuality(this.quality);
    return true;
  }
}

const FEET = 90;
function shadowsAtFeet(): InstancedMesh {
  const material = new ShaderMaterial({
    transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -4, polygonOffsetUnits: -4,
    vertexShader: 'varying vec2 spot; void main(){ spot = position.xz; gl_Position = projectionMatrix * modelViewMatrix * instanceMatrix * vec4(position, 1.0); }',
    fragmentShader: 'varying vec2 spot; void main(){ gl_FragColor = vec4(0.05, 0.05, 0.12, 0.42 * pow(max(0.0, 1.0 - length(spot)), 1.3)); }',
  });
  const mesh = new InstancedMesh(new CircleGeometry(1, 24).rotateX(-Math.PI / 2), material, FEET);
  mesh.frustumCulled = false;
  mesh.count = 0;
  mesh.renderOrder = 1;
  return mesh;
}

const UP = new Vector3(0, 1, 0);
const TOWARD = new Vector3(0, 0, 1);
