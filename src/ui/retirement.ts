/** Guy walks into the sunset, and his kid picks up a rock. Six seconds the first time, one second after that. Any press skips it. */
import { guyArt, rockArt, type GuyPose, type Looks } from './art/scene.ts';
import { spaceRockArt } from './art/space.ts';
import { COLORS, wobbleFrame, WOBBLE_FRAMES } from './art/pen.ts';
import { button, el, setText } from './dom.ts';
import { landNow, lookNow, Sprites } from './sprites.ts';
import type { LandDef } from '../data/lands.ts';

/** When things happen, in parts of the whole scene. */
const LEAVES = 0.52;
const KID_ARRIVES = 0.66;
const KID_BENDS = 0.72;
const KID_LIFTS = 0.8;
const FADE_MS = 220;
/** The press that opened the scene, or hammering Space, should not close it. */
const NO_SKIP_MS = 350;
const HORIZON = 0.66;
const GROUND = 0.8;
const SUN_X = 0.72;

export interface Farewell {
  seconds: number;
  still: boolean;
  parent: Looks;
  kid: Looks;
  goodbye: string;
  hello: string;
  /** Everyone wears a fishbowl. */
  inSpace: boolean;
  /** Where he walks away, in the 3D looks. */
  land: LandDef;
}

let running = false;
/** True while the scene covers the page. */
export const sceneOpen = (): boolean => running;
export const setSceneOpen = (open: boolean): void => void (running = open);

const clamp = (value: number): number => Math.min(1, Math.max(0, value));
const mix = (from: number, to: number, part: number): number => from + (to - from) * clamp(part);

export function playFarewell(app: HTMLElement, scene: Farewell, done: () => void): void {
  running = true;
  const canvas = el('canvas');
  const ctx = canvas.getContext('2d')!;
  const text = el('p', 'scene-text');
  text.setAttribute('role', 'status');
  const skip = button('mode', () => finish(), 'Skip');
  const root = el('div', 'scene', canvas, text, skip);
  app.append(root);
  const sprites = new Sprites();
  const guy = (looks: Looks, pose: GuyPose) => guyArt(looks, pose, scene.inSpace);
  let land: HTMLCanvasElement | null = null;
  const began = performance.now();
  let ended = false;

  function finish(): void {
    if (ended || performance.now() - began < NO_SKIP_MS) return;
    ended = true;
    running = false;
    window.removeEventListener('keydown', onKey, true);
    root.remove();
    done();
  }
  function onKey(event: KeyboardEvent): void {
    event.preventDefault();
    event.stopPropagation();
    if (!event.repeat) finish();
  }
  window.addEventListener('keydown', onKey, true);
  root.addEventListener('click', finish);

  function draw(now: number): void {
    if (ended) return;
    const passed = (now - began) / (scene.seconds * 1000);
    if (passed >= 1) return finish();
    // Without motion it is one picture: he is nearly gone, and the kid has the rock.
    const t = scene.still ? 0.94 : clamp(passed);
    const { clientWidth: width, clientHeight: height } = root;
    const dpr = Math.min(2, devicePixelRatio || 1);
    if (canvas.width !== Math.round(width * dpr) || canvas.height !== Math.round(height * dpr)) {
      canvas.width = Math.round(width * dpr);
      canvas.height = Math.round(height * dpr);
    }
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    if (lookNow() !== 'notebook' && !land && width > 0) land = landNow(scene.land, width, height, { horizon: HORIZON, sun: SUN_X });
    if (land) ctx.drawImage(land, 0, 0, width, height);
    else {
      ctx.fillStyle = COLORS.paper;
      ctx.fillRect(0, 0, width, height);
    }
    const frame = wobbleFrame(now, scene.still);
    const horizon = height * HORIZON;
    const ground = height * GROUND;
    const unit = Math.min(height * 0.26, width * 0.4);
    const sunX = width * SUN_X;
    const radius = Math.min(width * 0.24, height * 0.3);

    if (!land) drawPaper();
    /** A shadow, so nobody floats. */
    const shade = (x: number, y: number, wide: number): void => {
      if (!land) return;
      ctx.fillStyle = '#00000040';
      ctx.beginPath();
      ctx.ellipse(x, y, wide, wide * 0.2, 0, 0, Math.PI * 2);
      ctx.fill();
    };

    function drawPaper(): void {
      // ---- the sun, scribbled in with a highlighter
      ctx.save();
      ctx.beginPath();
      ctx.rect(0, 0, width, horizon);
      ctx.clip();
      const sink = mix(0.35, 0.05, t) * radius;
      ctx.fillStyle = COLORS.yellow;
      ctx.beginPath();
      ctx.arc(sunX, horizon - sink, radius, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = COLORS.red;
      ctx.lineWidth = 3.5;
      ctx.lineCap = 'round';
      ctx.stroke();
      for (let i = 0; i <= 12; i++) {
        const angle = Math.PI + (i / 12) * Math.PI;
        const from = radius * 1.14;
        const to = radius * (i % 2 ? 1.34 : 1.24) + Math.sin(i * 5 + frame) * 2;
        ctx.beginPath();
        ctx.moveTo(sunX + Math.cos(angle) * from, horizon - sink + Math.sin(angle) * from);
        ctx.lineTo(sunX + Math.cos(angle) * to, horizon - sink + Math.sin(angle) * to);
        ctx.stroke();
      }
      ctx.restore();

      // ---- hills and the road into the sun
      ctx.strokeStyle = COLORS.gray;
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(-5, horizon + 3);
      ctx.quadraticCurveTo(width * 0.3, horizon - 9, width * 0.55, horizon + 1);
      ctx.quadraticCurveTo(width * 0.8, horizon + 9, width + 5, horizon - 2);
      ctx.stroke();
      ctx.strokeStyle = COLORS.faint;
      ctx.beginPath();
      ctx.moveTo(width * 0.06, height + 5);
      ctx.quadraticCurveTo(width * 0.5, height * 0.78, sunX - 7, horizon + 2);
      ctx.moveTo(width * 0.62, height + 5);
      ctx.quadraticCurveTo(width * 0.68, height * 0.82, sunX + 7, horizon + 2);
      ctx.stroke();
    }

    // ---- the old Guy, smaller and smaller
    const rockX = width * 0.33;
    const away = clamp(t / LEAVES);
    const small = mix(1, 0.16, away);
    const step = Math.floor(t * scene.seconds * 5) % 2 ? 'walk' : 'stride';
    if (away < 1 || scene.still) {
      const last = scene.still ? 0.9 : away;
      const size = scene.still ? 0.24 : small;
      shade(mix(rockX + unit * 0.45, sunX, last), mix(ground, horizon + 4, last), unit * 0.26 * size);
      sprites.draw(ctx, guy(scene.parent, scene.still ? 'walk' : step), mix(rockX + unit * 0.45, sunX, last), mix(ground, horizon + 4, last), (unit / 125) * size, frame);
    }

    // ---- the kid, and the rock he left behind
    const kidScale = (unit / 125) * 0.74;
    const stop = rockX - unit * 0.26;
    if (t < KID_LIFTS) sprites.draw(ctx, scene.inSpace ? spaceRockArt() : rockArt(), rockX, ground - 9 * kidScale, kidScale, frame);
    if (t > LEAVES) {
      const x = mix(-unit * 0.4, stop, (t - LEAVES) / (KID_ARRIVES - LEAVES));
      const pose = t < KID_ARRIVES ? step : t < KID_BENDS ? 'idleEmpty' : t < KID_LIFTS ? 'bend' : 'lift';
      shade(x, ground, unit * 0.19);
      sprites.draw(ctx, guy(scene.kid, pose), x, ground, kidScale, (frame + 1) % WOBBLE_FRAMES);
    }
    setText(text, scene.still ? `${scene.goodbye} ${scene.hello}` : t < KID_BENDS ? scene.goodbye : scene.hello);
    root.style.opacity = scene.still ? '1' : String(Math.min(1, (now - began) / FADE_MS, ((1 - passed) * scene.seconds * 1000) / FADE_MS));
    requestAnimationFrame(draw);
  }
  requestAnimationFrame(draw);
}
