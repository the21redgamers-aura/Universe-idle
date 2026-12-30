/** The canvas: Guy, his army, the defenders, sieges, drops, and above all the bonk. */
import { isGolden } from '../engine/golden.ts';
import { RULES } from '../data/rules.ts';
import { BUILD, BUILDS } from '../data/builds.ts';
import { buildArt, buildShot } from './art/builds.ts';
import type { GameEvent } from '../engine/events.ts';
import { atCapital, conquestOrder, currentTarget, enemyHand, might, retakeHealth, type Territory } from '../engine/formulas.ts';
import { guardAt } from '../engine/guards.ts';
import { format,  } from '../engine/num.ts';
import { generationOf, levelOf, type GameState } from '../engine/state.ts';
import { defenderArt, friendArt, guardArt, invaderArt } from './art/defenders.ts';
import { drawPage } from './art/page.ts';
import { COLORS, WOBBLE_FRAMES, wobbleFrame, type Doodle } from './art/pen.ts';
import {
  boxArt, burstArt, crateArt, flagArt, gooseArt, guyArt, looksOf, ourFlagArt, plainGooseArt, poofArt, spoonGuyArt,
  starArt, type GuyPose, type Looks,
} from './art/scene.ts';
import { handArt } from './art/icons.ts';
import { bitArt } from './art/bits.ts';
import { machineBase, machineTool, toolSpot } from './art/machine.ts';
import { RAID,  } from '../data/raids.ts';
import { HAND_WORDS, HANDS, STUNT, STUNTS, type Hand } from '../data/stunts.ts';
import { stuntHere } from '../engine/stunts.ts';
import type { Catch, Raid, Slam, Snack } from '../engine/raids.ts';
import { saucerArt } from './art/space.ts';
import { gagArt, rubbleArt, wallArt, WALL_HEIGHT, WALL_WIDTH } from './art/walls.ts';
import { FALL, gone, stoneAt } from './collapse.ts';
import { captainOnFoot, finaleArt, lookOf, projectileArt, goldenArt, weaponArt } from './art/looks.ts';
import { figureCounts, formation, ROW_STEP, type Formation, type Slot } from './formation.ts';
import { drawDiorama } from './diorama.ts';
import { sceneryArt } from './art/scenery.ts';
import { airOf, DRAWN_AIR, landOf } from '../data/lands.ts';
import { fontNow, lookNow, Sprites } from './sprites.ts';
import { CAMERA, can3D, HORIZON, Stage, type Pose } from './three/stage.ts';

const TAU = Math.PI * 2;
const GROUND = 0.88;
const WORDS = ['BONK', 'THWACK', 'BOP'];
const WEAK_WORDS = ['CRACK', 'BONK!', 'CRUNCH'];
/** Letters that hit the weak spot from the keyboard. C is taken by supply drops. */
/** Not B, C, R, U or X: those keys do something else. */
const WEAK_KEYS = 'FJDKSLAG';
/** Bonk words come at most this often. */
const WORD_GAP_MS = 420;
const MAX_EFFECTS = 40;
/** What happens when a place is yours: how long the flag stands, how long they jump, and the paper in the air. */
const PARTY = {
  dropMs: 230, flagMs: 2100, foldMs: 260, jumpMs: 1500, paperMs: 2300, papers: 34, capitalPapers: 70,
  /** Places that fall faster than this one after the other only get the flag. */
  calmMs: 3500,
};
/** Stands in for the id of a world while someone else sits on it. */
const INVADERS = 'invaders';
const REBELS = 'rebels';
/** Pixels at the top that the name and health of the target need. */
const TEXT_ROOM = 70;
/** The view behind the fight: how wide and tall it is drawn, and how long one turns into the next. */
const VIEW_WIDE = 400;
const VIEW_TALL = 130;
const VIEW_MS = 900;
/** In 3D: how far behind the fight that view stands, in heights of the stage, and how far apart two rows are. */
/** How high the lowest flyers are, in people. */
const AIR_BASE = 1.4;
const VIEW_BACK = 0.95;
/** The giant machine stands behind the army: where, how tall next to the picture, and how far back in 3D. */
const GIANT = { x: 0.43, tall: 0.6, back: 0.6, units: 190, hopMs: 900, copies: 9 };
/** The count over Guy's head, and the rock that comes down at the end of it. */
/** The thing in front of a place: where it stands, how big it is, and how much it swells before it goes off. */
const STAND = { x: 0.585, size: 0.47, swells: 0.55, hopEvery: 2600, locals: 5, many: 11 };
/** The slingshot. Lengths in heights of the fight, `range` in widths: how far the hardest shot goes. `aims` is where the target walks up and down. */
const SLING = { pull: 0.3, range: 0.56, gravity: 2.4, aims: [0.79, 0.1], aimMs: 1500, near: 0.35, off: 1.7, dots: 13, least: 0.18 };
/** A press shorter than this is a click. */
const CLICK = { ms: 200, px: 9 };
const COMBO = { radius: 0.06, above: 1.28, closeFrom: 0.8, rock: 0.42, fallMs: 330, hopMs: 420, shakeMs: 260, wordX: 0.45, wordY: 0.47 };
const ROW_BACK = 0.85;
/** The smallest a soldier, Guy and an enemy get, as shares of the height, so a big army never turns into dots. */
const LEAST = { soldier: 0.25, guy: 0.31, enemy: 0.36 };
/** Soldiers who run over, hit somebody and run back. `hit` is when, as a share of the way. */
const CHARGE = { ms: 1350, hit: 0.46, stay: 0.1, atOnce: 3, gapMs: 1500, hop: 0.16, shoveMs: 260 };
/** The enemies step forward in turn and swing back. */
const LUNGE = { every: 1900, ms: 560, far: 0.5 };
/** The line about rock, paper, scissors under it. */
const HAND_ROOM = 28;
/** How big whoever looks over a wall is next to it. */
const RULER_SIZE = 0.72;
/** Paper from Earth: War Elephants stampede there. */
const ELEPHANT = 8;

interface Effect {
  kind: 'word' | 'number' | 'star' | 'burst' | 'poof';
  text?: string;
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  turn: number;
  born: number;
  life: number;
  color?: string;
}

interface Shot {
  art: Doodle;
  x: number;
  y: number;
  toX: number;
  toY: number;
  born: number;
  life: number;
  size: number;
  /** Points the way it flies instead of tumbling. */
  straight: boolean;
  /** Lands with a cloud. */
  big?: boolean;
  /** The rock of a MEGA BONK. */
  mega?: boolean;
}

/** The thing in front of a place while a hand is on it. */
interface Grip {
  pointer: number;
  id: string;
  hand: Hand;
  since: number;
  fromX: number;
  fromY: number;
  x: number;
  y: number;
  /** Which way it is being shaken, and how far that way it got. */
  way: number;
  far: number;
  /** The last notch that made a sound. */
  notch: number;
  moved: boolean;
}

/** Something on its way because of a stunt: along the ground, down from the sky, or up from below. */
interface Mover {
  does: 'roll' | 'drive' | 'run' | 'toss' | 'fall' | 'up' | 'sling';
  art: Doodle;
  born: number;
  life: number;
  x: number;
  toX: number;
  size: number;
  spin: number;
  /** Everybody jumps when it gets there. */
  loud?: boolean;
  /** A slingshot: where it starts, how fast it goes, and what happens when it lands. */
  y?: number;
  vx?: number;
  vy?: number;
  then?: () => void;
  done?: boolean;
}

interface Squad {
  territory: Territory;
  art: Doodle;
  members: { x: number; row: number; phase: number }[];
  born: number;
  leftAt: number;
}

interface Saucer {
  i: number;
  x: number;
  y: number;
  scale: number;
  radius: number;
  /** How much it can still take, from 1 to 0. */
  share: number;
  turn: number;
}

export interface BattlefieldHooks {
  /** Returns the loot, or null if it did not count. */
  bonk(weakSpot: boolean): number | null;
  claimDrop(): void;
  /** Something was caught in a raid. Returns the loot. */
  caught(points: number): number;
  raidOver(raid: Raid): void;
  /** The thing in front of a place was bonked or shaken, this well so far. */
  nudge(skill: number): void;
  /** It was let go: winding it up and pulling it back do not count bonks. */
  setOff(id: string, skill: number): void;
  /** One more notch on the way up. */
  wind(climb: number): void;
  /** The big rock of a raid came down on this many. */
  slam(count: number): void;
  /** False if it did not count. */
  hitSaucer(i: number): boolean;
}

export interface MotionSettings {
  still: boolean;
  shake: boolean;
  words: boolean;
}

const clamp = (value: number, low: number, high: number): number => Math.min(high, Math.max(low, value));
const easeOut = (t: number): number => 1 - (1 - clamp(t, 0, 1)) ** 3;
const random = (low: number, high: number): number => low + Math.random() * (high - low);

/** Where the gags land on a wall, in parts of its width and height. */
const GAG_SPOTS: [number, number][] = [[-0.38, 0.3], [0.34, 0.52], [-0.2, 0.68], [0.36, 0.16], [-0.4, 0.5], [0.08, 0.34], [0.2, 0.74]];

/** Captains on foot: how many at most, how big next to a soldier and in the picture. */
const CREW = { most: 2, share: 0.8, least: 0.15, tall: 0.2, units: 122, near: 0.055 };

/** How full it is after being held this long: up to 1, down again, and so on. */
function windUp(ms: number): number {
  const turns = Math.max(0, ms - CLICK.ms) / 1000 / STUNT.windSeconds;
  return 1 - Math.abs(1 - (turns % 2));
}

export class Battlefield {
  readonly canvas: HTMLCanvasElement;
  /** When the last MEGA BONK hit the ground. */
  private landed = -1e9;
  motion: MotionSettings = { still: false, shake: true, words: true };

  private readonly ctx: CanvasRenderingContext2D;
  private readonly hooks: BattlefieldHooks;
  private readonly sprites = new Sprites();
  /** The real 3D scene behind this canvas, in the looks that have one. */
  private stage: Stage | null = null;
  private state!: GameState;
  private width = 0;
  private height = 0;

  private formationKey = '';
  private army: Formation = { ground: [], air: [], depth: 0 };
  private unit = 0;
  private guyX = 0;
  private lastBonk = -1e9;
  /** 1 for a single bonk, near 0 in a fast row of them. Keeps hammering from looking like a glitch. */
  private punch = 1;
  private pack = { ground: 1, air: 1 };
  private shaken = 0;
  private swing = false;
  private lastWord = -1e9;
  private looks: Looks = { hair: 0, hat: 0 };
  private looksKey = '';
  private hops: number[] = [];

  private squad: Squad | null = null;
  private leaving: Squad[] = [];
  /** The view behind the fight now, the one before it, and when they changed. */
  private view = { id: '', before: '', since: -Infinity };
  private effects: Effect[] = [];
  private shots: Shot[] = [];
  private nextShot = 0;
  private charges: { slot: Slot; toX: number; born: number; landed: boolean }[] = [];
  private nextCharge = 0;
  private shovedAt = -1e9;
  private stampede = -1e9;
  private gooseKick = -1e9;
  private saucerHit = { i: 0, at: -1e9 };

  raid: Raid | null = null;
  private movers: Mover[] = [];
  private nudged = -1e9;
  /** When the bonks on it started. */
  private nudging = 0;
  private grip: Grip | null = null;
  private hover: { x: number; y: number } | null = null;
  /** What the ruler threw, and what happened to it: 0 is still coming, or when Guy hit it. */
  /** The last place that was taken. */
  private won = { at: -1e9, big: false, party: false };
  /** When the last wall hit the ground. */
  private crashed = -1e9;
  /** The capital wall that is coming down right now. */
  private fall: { territory: Territory; ruler: { art: Doodle; feet: number }; at: number; x: number; scale: number; dusty: boolean } | null = null;
  private machineHit = { at: -1e9, big: false };
  private giantAt = -1e9;

  private held: { id: number; x: number; y: number } | null = null;
  private nextHold = 0;
  private now = 0;
  private last = 0;

  constructor(canvas: HTMLCanvasElement, hooks: BattlefieldHooks) {
    this.canvas = canvas;
    this.ctx = canvas.getContext('2d')!;
    this.hooks = hooks;
    new ResizeObserver(() => this.resize()).observe(canvas);
    canvas.addEventListener('pointerdown', (event) => {
      if (event.button !== 0) return;
      const box = canvas.getBoundingClientRect();
      this.held = { id: event.pointerId, x: event.clientX - box.left, y: event.clientY - box.top };
      this.nextHold = performance.now() + 1000 / RULES.bonk.holdPerSecond;
      if (this.grab(event.pointerId, this.held.x, this.held.y)) {
        this.held = null;
        canvas.setPointerCapture(event.pointerId);
        return;
      }
      this.press(this.held.x, this.held.y);
    });
    canvas.addEventListener('pointerleave', () => (this.hover = null));
    canvas.addEventListener('pointermove', (event) => {
      const spot = canvas.getBoundingClientRect();
      this.hover = { x: event.clientX - spot.left, y: event.clientY - spot.top };
      if (this.grip?.pointer === event.pointerId) return this.drag(this.hover.x, this.hover.y);
      const rock = this.raid?.kind === 'rock';
      if (this.held?.id !== event.pointerId && !rock) return;
      const box = canvas.getBoundingClientRect();
      if (rock) this.steer(event.clientX - box.left);
      if (this.held?.id !== event.pointerId) return;
      this.held.x = event.clientX - box.left;
      this.held.y = event.clientY - box.top;
    });
    for (const type of ['pointerup', 'pointercancel'] as const) {
      window.addEventListener(type, (event) => {
        if (this.held?.id === event.pointerId) this.held = null;
        if (this.grip?.pointer === event.pointerId) this.letGo(type === 'pointerup');
      });
    }
    window.addEventListener('blur', () => {
      this.held = null;
      this.grip = null;
    });
  }

  /** Call when the game was swapped for another one (restore, erase). */
  reset(): void {
    this.squad = null;
    this.fall = null;
    this.leaving = [];
    this.raid = null;
    this.effects = [];
    this.shots = [];
    this.movers = [];
    this.grip = null;
    this.formationKey = '';
    this.unit = 0;
    this.guyX = 0;
  }

  /** Forget every finished picture, because the colors changed. */
  repaint(): void {
    this.sprites.clear();
    this.setStage();
    this.stage?.forget();
  }

  /** Puts the 3D scene behind this canvas, or takes it away. */
  private setStage(): void {
    const look = lookNow();
    const field = this.canvas.closest('.field');
    if (look === 'notebook' || !can3D() || !field) {
      this.stage?.canvas.remove();
      return;
    }
    this.stage ??= new Stage();
    this.stage.setLook(look);
    if (!this.stage.canvas.isConnected) field.prepend(this.stage.canvas);
    this.setFrame();
  }

  /** The land goes on behind the numbers above and the buttons below, up to the edge of the shop. */
  private setFrame(): void {
    const { stage, canvas } = this;
    const page = canvas.closest('.page');
    const field = canvas.closest('.field');
    if (!stage?.canvas.isConnected || !page || !field || this.width === 0) return;
    const [here, all, near] = [canvas, page, field].map((e) => e.getBoundingClientRect());
    const tabs = page.querySelector('.tabs')?.getBoundingClientRect();
    const beside = tabs !== undefined && tabs.width > 0 && tabs.left >= near.right - 1;
    const big = page.classList.contains('fight-big');
    const offset = field.getBoundingClientRect();
    const right = big ? window.innerWidth : beside ? (near.right + tabs.left) / 2 : all.right;
    const bottom = big ? window.innerHeight : near.bottom + 3;
    const [left, top] = big ? [0, 0] : [all.left, all.top];
    stage.setFrame({ width: this.width, height: this.height, ground: this.height * GROUND, left: here.left - left, top: here.top - top, right: right - here.right, bottom: bottom - here.bottom });
    Object.assign(stage.canvas.style, { left: `${left - offset.left}px`, top: `${top - offset.top}px` });
  }

  /** Everything you see right now, as one picture. */
  photo(): HTMLCanvasElement {
    const scene = this.scene();
    const picture = document.createElement('canvas');
    picture.width = this.canvas.width;
    picture.height = this.canvas.height;
    scene?.copyTo(picture);
    picture.getContext('2d')!.drawImage(this.canvas, 0, 0);
    return picture;
  }

  /** The scene, when it is the one to draw on. */
  private scene(): Stage | null {
    return this.stage?.canvas.isConnected && this.stage.alive ? this.stage : null;
  }

  /** Somebody or something in the fight: a model on the stage, or a picture on the paper. */
  private put(art: Doodle, x: number, y: number, scale: number, frame: number, { fade, lift = 0, ...pose }: Pose & { fade?: number; lift?: number } = {}): void {
    const scene = this.scene();
    if (scene) scene.put(art, x, y, scale, pose);
    else this.sprites.draw(this.ctx, art, x, y - lift, scale, frame, { fade, ...pose });
  }

  private resize(): void {
    const ratio = Math.min(window.devicePixelRatio || 1, 2);
    this.width = this.canvas.clientWidth;
    this.height = this.canvas.clientHeight;
    this.canvas.width = Math.round(this.width * ratio);
    this.canvas.height = Math.round(this.height * ratio);
    this.ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
    this.sprites.clear();
    this.setFrame();
    this.unit = 0;
    this.guyX = 0;
    if (this.state && this.width > 0) this.draw(this.state, performance.now());
  }

  // -------------------------------------------------------------- input

  private press(x: number, y: number): void {
    const drop = this.dropPlace();
    if (drop && Math.hypot(x - drop.x, y - drop.y) < drop.radius) {
      this.gooseKick = performance.now();
      this.addStars(drop.x, drop.y, 4);
      this.hooks.claimDrop();
      this.held = null;
      return;
    }
    if (this.raid) {
      // One click, one snack. Holding the button down is for bonking.
      this.held = null;
      if (this.raid.kind === 'rock') {
        this.steer(x);
        return this.bonk();
      }
      const room = this.raidRoom();
      const got = this.raid.grab((snack) => {
        const at = this.snackPlace(snack, room);
        return Math.hypot(x - at.x, y - at.y) / this.height;
      });
      return got ? this.showCatch(got, x, y) : this.bonk();
    }
    const stunt = this.stuntSpot();
    if (stunt && this.onStunt(x, y)) return void this.nudge();
    const saucer = this.saucers().find((s) => Math.hypot(x - s.x, y - s.y) < s.radius);
    if (saucer) return this.shoot(saucer);
    const weak = this.weakSpot();
    this.bonk(weak !== null && Math.hypot(x - weak.x, y - weak.y) < weak.radius * 1.15);
  }

  /** Bonk the thing in front of the place. False when nothing stands there. */
  nudge(): boolean {
    if (!this.stuntSpot()) return false;
    const loot = this.hooks.bonk(false);
    if (loot === null) return true;
    this.showBonk(loot, false);
    this.count();
    return true;
  }

  /** One more bonk or shake. The faster all of them come, the better. */
  private count(): void {
    this.nudged = performance.now();
    if (this.state.run.stuntHits === 0) this.nudging = this.nudged;
    const [perfect, slow] = STUNT.fast;
    const took = (this.nudged - this.nudging) / 1000;
    this.hooks.nudge(clamp((slow - took) / (slow - perfect), 0, 1));
  }

  private onStunt(x: number, y: number): boolean {
    const spot = this.stuntSpot();
    return spot !== null && Math.hypot(x - spot.x, y - spot.y) < Math.max(28, spot.size * 0.62);
  }

  /** A hand on the thing in front of the place. False when it only wants to be bonked. */
  private grab(pointer: number, x: number, y: number): boolean {
    const spot = this.stuntSpot();
    const drop = this.dropPlace();
    if (!spot || !this.onStunt(x, y) || spot.hand === 'bonk' || (drop && Math.hypot(x - drop.x, y - drop.y) < drop.radius)) return false;
    this.grip = { pointer, id: spot.id, hand: spot.hand, since: performance.now(), fromX: x, fromY: y, x, y, way: 0, far: x, notch: 0, moved: false };
    return true;
  }

  private drag(x: number, y: number): void {
    const grip = this.grip!;
    grip.x = x;
    grip.y = y;
    grip.moved ||= Math.hypot(x - grip.fromX, y - grip.fromY) > CLICK.px;
    if (grip.hand !== 'shake') return;
    // One shake is a turn of the hand after going far enough.
    const far = Math.max(16, this.enemyUnit() * 0.28);
    const way = Math.sign(x - grip.far);
    if (way === grip.way) grip.far = x;
    else if (Math.abs(x - grip.far) > far) {
      grip.way = way;
      grip.far = x;
      this.count();
    }
  }

  private letGo(up: boolean): void {
    const grip = this.grip!;
    this.grip = null;
    const spot = this.stuntSpot();
    if (!up || !spot || spot.id !== grip.id) return;
    const now = performance.now();
    if (!grip.moved && now - grip.since < CLICK.ms) return void this.nudge();
    if (grip.hand === 'hold') this.hooks.setOff(grip.id, windUp(now - grip.since));
    if (grip.hand === 'pull') {
      const shot = this.aim(grip, spot);
      if (!shot) return;
      const off = Math.abs(shot.toX - this.target()) / this.enemyUnit();
      const skill = clamp(1 - (off - SLING.near) / (SLING.off - SLING.near), 0, 1);
      const then = (): void => {
        this.slung = true;
        this.hooks.setOff(grip.id, skill);
        this.slung = false;
      };
      if (this.motion.still) return then();
      this.movers.push({ does: 'sling', art: spot.art, born: now, life: shot.seconds * 1000, x: shot.x, y: shot.y, vx: shot.vx, vy: shot.vy, toX: shot.toX, size: spot.size, spin: 8, loud: true, then });
    }
  }

  /** Where the target is among the locals. */
  private target(): number {
    const [middle, wide] = SLING.aims;
    return this.width * (middle + wide * Math.sin(this.now / SLING.aimMs));
  }

  /** What the slingshot does when it is let go like this. Null when it is hardly pulled. */
  private aim(grip: Grip, spot: { x: number; y: number; size: number }): { x: number; y: number; vx: number; vy: number; toX: number; seconds: number } | null {
    const longest = this.height * SLING.pull;
    const [dx, dy] = [spot.x - grip.x, spot.y - grip.y];
    const pulled = Math.hypot(dx, dy);
    if (pulled < longest * SLING.least) return null;
    const share = Math.min(1, pulled / longest);
    const floor = this.height * GROUND - spot.size * 0.4;
    const x = spot.x - (dx / pulled) * share * longest;
    const y = Math.min(floor, spot.y - (dy / pulled) * share * longest);
    const gravity = this.height * SLING.gravity;
    const speed = Math.sqrt(this.width * SLING.range * gravity) * share;
    // It never goes backwards, and never into the ground.
    const vx = Math.max(0.1, dx / pulled) * speed;
    const vy = Math.min(-0.15, dy / pulled) * speed;
    const seconds = (-vy + Math.sqrt(vy * vy + 2 * gravity * Math.max(0, floor - y))) / gravity;
    return { x, y, vx, vy, toX: x + vx * seconds, seconds };
  }

  private slung = false;

  private stuntSpot(): { id: string; hand: Hand; art: Doodle; x: number; y: number; size: number } | null {
    if (!this.state || this.raid || this.movers.some(({ then }) => then) || !this.state.progress.unlocked.shop) return null;
    const def = stuntHere(this.state);
    if (!def) return null;
    const size = this.enemyUnit() * STAND.size * (1 + (STAND.swells * this.state.run.stuntHits) / STUNT.bonks);
    const hand = HANDS[def.does];
    // The slingshot holds it up, so there is room to pull it down.
    return { id: currentTarget(this.state)!.id, hand, art: bitArt(def.art), x: this.width * STAND.x, y: this.height * GROUND - size * (hand === 'pull' ? 1.25 : 0.5), size };
  }

  private drawStunt(frame: number): void {
    const spot = this.stuntSpot();
    if (spot) {
      const { art, hand, size } = spot;
      let { x, y } = spot;
      const { still } = this.motion;
      const grip = this.grip?.id === spot.id ? this.grip : null;
      const over = grip !== null || (this.hover !== null && this.onStunt(this.hover.x, this.hover.y));
      this.canvas.style.cursor = !over || hand === 'bonk' ? '' : grip ? 'grabbing' : 'grab';
      if (hand === 'pull') this.drawSling(spot, grip);
      const known = this.state.stunts.some((id) => HANDS[STUNTS[id].does] === hand);
      if (!grip && (over || !known)) this.drawHint(HAND_WORDS[hand], x, y - size * 0.95);
      if (grip && hand !== 'hold' && grip.moved) {
        const away = Math.hypot(grip.x - x, grip.y - y) || 1;
        const reach = Math.min(1, (hand === 'pull' ? this.height * SLING.pull : size * 1.3) / away);
        x += (grip.x - x) * reach;
        y = Math.min(this.height * GROUND - size * 0.4, y + (grip.y - y) * reach);
      }
      const held = grip && hand === 'hold' ? this.now - grip.since : 0;
      if (held > CLICK.ms) return this.drawWind(grip!, spot, windUp(held), frame);
      const since = this.now - this.nudged;
      const shake = still || since > 320 ? 0 : Math.sin(since / 22) * 0.22 * (1 - since / 320);
      // A small hop now and then: it wants to be bonked.
      const beat = this.now % STAND.hopEvery;
      const hop = !still && !grip && this.state.run.stuntHits === 0 && beat < 420 ? Math.sin((beat / 420) * Math.PI) * size * 0.2 : 0;
      this.drawBit(art, x, y - hop, size, shake, frame);
      if (this.state.run.stuntHits > 0) this.drawArc(x, y, size * 0.66, this.state.run.stuntHits / STUNT.bonks, COLORS.yellow);
    } else {
      this.grip = null;
      this.canvas.style.cursor = '';
    }
    this.moveAll(frame);
  }

  private moveAll(frame: number): void {
    this.movers = this.movers.filter((mover) => this.drawMover(mover, frame));
  }

  private drawArc(x: number, y: number, radius: number, share: number, color: string): void {
    const { ctx } = this;
    ctx.save();
    ctx.lineCap = 'round';
    ctx.lineWidth = 6;
    ctx.strokeStyle = color;
    ctx.beginPath();
    ctx.arc(x, y, radius, -Math.PI / 2, -Math.PI / 2 + TAU * share);
    ctx.stroke();
    ctx.restore();
  }

  /** Winding it up: it backs away, gets bigger and can hardly wait. Full is best, and after that it runs down again. */
  private drawWind(grip: Grip, spot: { art: Doodle; x: number; y: number; size: number }, full: number, frame: number): void {
    const notch = Math.floor(full * 6);
    if (notch > grip.notch) this.hooks.wind(notch / 6);
    grip.notch = notch;
    const size = spot.size * (1 + full * 0.5);
    const shake = this.motion.still ? 0 : Math.sin(this.now / 18) * full;
    const x = spot.x - spot.size * full * 0.45 + shake * 3;
    const y = this.height * GROUND - size / 2;
    this.drawBit(spot.art, x, y, size, -full * 0.9 + shake * 0.06, frame);
    this.drawArc(x, y, size * 0.7, Math.max(0.02, full), full >= STUNT.perfect ? COLORS.green : COLORS.yellow);
    this.moveAll(frame);
  }

  /** Two posts and a rubber band. While it is pulled back: where it will go, and where it should go. */
  private drawSling(spot: { x: number; y: number; size: number }, grip: Grip | null): void {
    const { ctx } = this;
    const { x, y, size } = spot;
    const ground = this.height * GROUND;
    const shot = grip && this.aim(grip, spot);
    ctx.save();
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.strokeStyle = COLORS.blue;
    ctx.lineWidth = Math.max(4, size * 0.1);
    ctx.beginPath();
    ctx.moveTo(x, ground);
    ctx.lineTo(x, ground - size * 0.45);
    for (const side of [-1, 1]) {
      ctx.moveTo(x, ground - size * 0.45);
      ctx.quadraticCurveTo(x + side * size * 0.42, ground - size * 0.5, x + side * size * 0.4, y - size * 0.1);
    }
    ctx.stroke();
    const at = shot ?? { x, y: y + size * 0.35 };
    ctx.strokeStyle = COLORS.red;
    ctx.lineWidth = Math.max(2.5, size * 0.055);
    ctx.beginPath();
    ctx.moveTo(x - size * 0.4, y - size * 0.05);
    ctx.lineTo(at.x - (shot ? size * 0.3 : 0), at.y);
    ctx.lineTo(x + size * 0.4, y - size * 0.05);
    ctx.stroke();
    if (shot) {
      const unit = this.enemyUnit();
      const to = this.target();
      for (const [wide, color] of [[0.62, COLORS.red], [0.42, COLORS.paper], [0.22, COLORS.red]] as const) {
        ctx.beginPath();
        ctx.ellipse(to, ground, unit * wide, unit * wide * 0.32, 0, 0, TAU);
        ctx.fillStyle = color;
        ctx.fill();
      }
      ctx.fillStyle = Math.abs(shot.toX - to) < unit * (SLING.near + (1 - STUNT.perfect) * (SLING.off - SLING.near)) ? COLORS.green : COLORS.yellow;
      ctx.strokeStyle = COLORS.blue;
      ctx.lineWidth = 1.5;
      for (let i = 1; i <= SLING.dots; i++) {
        const t = (shot.seconds * i) / SLING.dots;
        ctx.beginPath();
        ctx.arc(shot.x + shot.vx * t, shot.y + shot.vy * t + (this.height * SLING.gravity * t * t) / 2, i === SLING.dots ? 7 : 4, 0, TAU);
        ctx.fill();
        ctx.stroke();
      }
    }
    ctx.restore();
  }

  /** A few words above it, until this kind of thing went off once, and after that when the mouse is on it. */
  private drawHint(text: string, x: number, y: number): void {
    const { ctx } = this;
    const size = clamp(this.height * 0.05, 16, 26);
    ctx.save();
    ctx.font = fontNow(size);
    ctx.textAlign = 'center';
    ctx.lineJoin = 'round';
    ctx.lineWidth = size * 0.3;
    ctx.strokeStyle = COLORS.paper;
    ctx.fillStyle = COLORS.blue;
    ctx.strokeText(text, x, y);
    ctx.fillText(text, x, y);
    ctx.restore();
  }

  private drawMover(mover: Mover, frame: number): boolean {
    const { does, art, size, x, toX } = mover;
    const t = (this.now - mover.born) / mover.life;
    if (t < 0) return true;
    const ground = this.height * GROUND;
    if (does === 'sling') {
      if (t >= 1) mover.then!();
      const s = Math.min(1, t) * (mover.life / 1000);
      this.drawBit(art, x + mover.vx! * s, mover.y! + mover.vy! * s + (this.height * SLING.gravity * s * s) / 2, size, mover.spin * s, frame);
      return t < 1;
    }
    if (t >= 1) {
      if (does === 'toss' || does === 'fall') this.lands(toX, ground - size * 0.3, does === 'toss' ? 9 : 2, Boolean(mover.loud));
      return false;
    }
    if (does === 'fall') this.drawBit(art, x + (toX - x) * t, -size + (ground + size * 0.5) * t * t, size, mover.spin * t, frame);
    else if (does === 'toss') this.drawBit(art, x + (toX - x) * t, ground - size / 2 - Math.sin(t * Math.PI) * this.height * 0.45, size * (1 + t * 0.9), mover.spin * t, frame);
    else if (does === 'up') {
      if (!mover.done) this.lands(x, ground, 1, Boolean(mover.loud));
      mover.done = true;
      this.drawBit(art, x + (toX - x) * t, ground + size * 0.4 - Math.sin(t * Math.PI) * this.height * 0.5, size, mover.spin * t, frame);
    } else {
      // Slow at first, and then nobody can stop it.
      const at = x + (toX - x) * (does === 'run' ? t : t * t);
      if (mover.loud && !mover.done && at > this.width * 0.76) {
        mover.done = true;
        this.lands(this.width * 0.8, ground - this.enemyUnit() * 0.4, 9, true);
      }
      if (does === 'run') {
        const hop = Math.abs(Math.sin(this.now / 85 + mover.spin)) * size * 0.14;
        this.put(art, at, ground - hop, size / 100, frame, { stride: Math.sin(this.now / 70 + mover.spin) });
      } else this.drawBit(art, at, ground - size / 2 - (does === 'drive' ? Math.abs(Math.sin(this.now / 60)) * 2 : 0), size, does === 'roll' ? (at - x) / (size / 2) : 0, frame);
    }
    return true;
  }

  private lands(x: number, y: number, stars: number, loud: boolean): void {
    this.addStars(x, y, stars);
    if (!loud) return;
    this.landed = this.now;
    const unit = this.enemyUnit();
    this.add({ kind: 'burst', x, y: y - unit * 0.1, vx: 0, vy: 0, size: unit * 0.9, turn: random(0, 1), life: 220 });
    for (const side of [-1, 1]) this.add({ kind: 'poof', x: x + side * unit * 0.5, y: this.height * GROUND - unit * 0.12, vx: side * 90, vy: -14, size: unit * 0.5, turn: 0, life: 600 });
  }

  /** It goes off. */
  private stunt(id: string, damage: number, perfect: boolean): void {
    const def = STUNTS[id];
    if (!def || !this.unit) return;
    const { width } = this;
    const unit = this.enemyUnit();
    const size = unit * STAND.size * (1 + STAND.swells);
    const [art, small] = [bitArt(def.art), bitArt(def.flies ?? def.art)];
    const start = width * STAND.x;
    const born = performance.now();
    if (this.slung) this.lands(this.target(), this.height * GROUND - unit * 0.3, perfect ? 16 : 9, true);
    else if (!this.motion.still) {
      const go = (mover: Partial<Mover>): void => void this.movers.push({ does: 'roll', art, born, life: 950, x: start, toX: width + size, size, spin: 0, ...mover });
      const all = Array.from({ length: STAND.many }, (_, i) => i);
      if (def.does === 'roll' || def.does === 'drive') go({ does: def.does, loud: true });
      else if (def.does === 'toss') go({ does: 'toss', toX: width * 0.82, life: 700, spin: 7, loud: true });
      else if (def.does === 'chase') {
        go({ life: 1100 });
        const local = bitArt(id);
        for (let i = 0; i < STAND.locals; i++) go({ does: 'run', art: local, x: -unit * (0.5 + i * 0.75), toX: width + unit * (STAND.locals - i), life: 1900, size: unit * 0.95, spin: i * 1.7, loud: i === 0 });
      } else if (def.does === 'rain') {
        go({ does: 'up', toX: start + width * 0.12, life: 900, size: size * 0.8, spin: 5 });
        for (const i of all) go({ does: 'fall', art: small, x: width * random(0.66, 0.95), toX: width * random(0.68, 0.97), born: born + 260 + i * 75, life: random(420, 560), size: unit * random(0.34, 0.5), spin: random(-4, 4), loud: i === 2 });
      } else {
        for (const i of all) {
          const x = width * (0.7 + 0.25 * ((i % 4) / 3)) + random(-8, 8);
          go({ does: 'up', art: small, x, toX: x + random(-0.05, 0.05) * width, born: born + Math.floor(i / 4) * 190 + (i % 4) * 45, life: random(700, 900), size: unit * random(0.34, 0.5), spin: random(-5, 5), loud: i === 0 });
        }
      }
    }
    this.lastWord = born + 1000;
    this.effects = this.effects.filter((effect) => effect.kind !== 'word');
    const [x, y] = [width * COMBO.wordX, this.height * COMBO.wordY];
    this.add({ kind: 'word', text: `${def.name}!`, x, y, vx: 0, vy: -12, size: clamp(this.height * 0.115, 28, 64), turn: -0.05, life: 1300, color: COLORS.red });
    this.add({ kind: 'number', text: `${perfect ? 'Perfect! ' : ''}${format(damage, this.state.settings.numberStyle)} damage`, x, y: y + clamp(this.height * 0.1, 26, 54), vx: 0, vy: -12, size: clamp(this.height * 0.065, 19, 32), turn: 0, life: 1300, color: COLORS.red });
  }

  /** The keyboard's way to catch: the lowest one. False when there was nothing to catch. */
  grabLowest(): boolean {
    if (this.raid?.kind === 'rock') {
      this.raid.aimAtCrowd();
      return true;
    }
    const got = this.raid?.grabLowest();
    if (!got) return false;
    const { x, y } = this.snackPlace(got.snack, this.raidRoom());
    this.showCatch(got, x, y);
    return true;
  }

  /** The big rock goes where the mouse is. They all run in front of the army, so the scene shows them a bit wider. */
  private steer(x: number): void {
    const { unit, depth } = this.hideout();
    const y = this.height * GROUND - unit * 0.4;
    const [left] = this.scene()?.project(0, y, depth) ?? [0];
    const [right] = this.scene()?.project(this.width, y, depth) ?? [this.width];
    this.raid!.aim = clamp((x - left) / (right - left), 0, 1);
  }

  private drawRock(raid: Raid, frame: number): void {
    const territory = currentTarget(this.state);
    if (!territory) return;
    const { rock } = RAID;
    const { unit, depth } = this.hideout();
    const { ctx, width } = this;
    const ground = this.height * GROUND;
    const seen = (x: number, y: number): [number, number] => this.scene()?.project(x, y, depth) ?? [x, y];
    // Its shadow says where it lands, and how much of the ground it covers.
    const high = raid.slamIn > rock.fall ? 1 : raid.slamIn / rock.fall;
    const [shadowX, shadowY] = seen(raid.rockX * width, ground + unit * 0.06);
    ctx.save();
    ctx.globalAlpha = 0.34 - 0.16 * high;
    ctx.fillStyle = COLORS.red;
    ctx.beginPath();
    ctx.ellipse(shadowX, shadowY, raid.reach * width, unit * 0.13, 0, 0, TAU);
    ctx.fill();
    ctx.globalAlpha = 0.9;
    ctx.strokeStyle = COLORS.red;
    ctx.lineWidth = 2.5;
    ctx.stroke();
    ctx.restore();
    const art = this.enemyArt(territory);
    raid.snacks.forEach((snack, i) => {
      const at = raid.place(snack).x * width;
      if (at < -unit || at > width + unit) return;
      const goose = snack.kind === 'bad';
      const scale = (unit / (goose ? 88 : 100)) * 0.8;
      const feet = ground - (this.motion.still ? 0 : Math.abs(Math.sin(snack.age * 11 + i)) * unit * 0.1);
      const left = snack.turn < 0;
      this.put(goose ? plainGooseArt() : art, at, feet, scale, (frame + i) % WOBBLE_FRAMES, { flip: goose ? !left : left, depth, stride: this.motion.still ? 0 : Math.sin(snack.age * 14 + i) });
      if (goose) return;
      const bit = bitArt(snack.ref);
      const [boxLeft, top, right, bottom] = bit.box;
      const fit = (unit * (snack.kind === 'gold' ? 0.46 : 0.36)) / Math.max(right - boxLeft, bottom - top);
      // Right on top of their heads, however tall they are.
      this.put(bit, at - ((boxLeft + right) / 2) * fit, feet + Math.max(art.box[1], -112) * scale - unit * 0.02 - bottom * fit, fit, frame, { depth });
    });
    // Up in a hurry, a moment in the air, and down.
    const since = rock.slam - raid.slamIn;
    const up = since < 0.2 ? easeOut(since / 0.2) : 1;
    const lift = (raid.slamIn < rock.fall ? 1 - (1 - high) ** 2 : up) * this.height * 0.4;
    const stone = weaponArt(this.state.levelId, 0, 'item');
    const [boxLeft, , boxRight, bottom] = stone.box;
    const fit = (raid.reach * width * 2) / (boxRight - boxLeft);
    this.put(stone, raid.rockX * width - ((boxLeft + boxRight) / 2) * fit, ground - lift - bottom * fit + unit * 0.05, fit, frame, { depth: depth - unit * 0.1 });
  }

  /** Everybody under it lets go of their snack. */
  private showSlam({ x, reach, caught }: Slam): void {
    const { unit, depth } = this.hideout();
    const [at, ground] = this.scene()?.project(x * this.width, this.height * GROUND, depth) ?? [x * this.width, this.height * GROUND];
    for (const side of [-1, 1]) this.add({ kind: 'poof', x: at + side * reach * this.width, y: ground - unit * 0.1, vx: side * 80, vy: -12, size: unit * (caught.length > 0 ? 0.32 : 0.2), turn: 0, life: 420 });
    this.hooks.slam(caught.length);
    if (caught.length === 0) return;
    const points = caught.reduce((sum, one) => sum + one.points, 0);
    if (points > 2) this.landed = this.now;
    caught.forEach((one, i) => this.showCatch(one, at + (i - (caught.length - 1) / 2) * unit * 0.45, ground - unit * (0.9 + (i % 2) * 0.35)));
    if (caught.length > 2) this.add({ kind: 'word', text: `${caught.length} at once!`, x: at, y: ground - unit * 1.9, vx: 0, vy: -26, size: clamp(this.height * 0.09, 22, 44), turn: random(-0.08, 0.08), life: 800, color: COLORS.red });
  }

  private raidRoom(): number {
    return this.height * GROUND - 24;
  }
  private snackPlace(snack: Snack, room: number): { x: number; y: number } {
    const { x, y } = this.raid!.place(snack);
    if (this.raid!.kind === 'hide') {
      const { unit, depth } = this.hideout();
      const at: [number, number] = [x * this.width, this.height * GROUND - unit * (0.2 + 0.62 * y)];
      const [seenX, seenY] = this.scene()?.project(at[0], at[1], depth) ?? at;
      return { x: seenX, y: seenY };
    }
    return { x: x * this.width, y: this.height * GROUND - y * room };
  }

  private showCatch({ snack, points }: Catch, x: number, y: number): void {
    const loot = this.hooks.caught(points);
    if (snack.kind === 'bad') {
      this.add({ kind: 'word', text: 'EW!', x, y, vx: 0, vy: -30, size: clamp(this.height * 0.09, 24, 42), turn: random(-0.2, 0.2), life: 600, color: COLORS.red });
      return;
    }
    this.addStars(x, y, snack.kind === 'gold' ? 7 : 3);
    this.add({ kind: 'number', text: `+${format(loot, this.state.settings.numberStyle)}`, x: clamp(x, 30, this.width - 40), y: y - 14, vx: 0, vy: -60, size: clamp(this.height * 0.055, 17, 26) * (snack.kind === 'gold' ? 1.3 : 1), turn: 0, life: 750, color: COLORS.green });
  }

  /** How big they are behind their boxes, and how far in front of everybody else. */
  private hideout(): { unit: number; depth: number } {
    const unit = Math.min(this.enemyUnit() * 1.05, this.width * 0.15);
    return { unit, depth: -unit * 0.7 };
  }

  private drawHideout(raid: Raid, frame: number): void {
    const territory = currentTarget(this.state);
    if (!territory) return;
    const { unit, depth } = this.hideout();
    const ground = this.height * GROUND;
    const art = this.enemyArt(territory);
    for (const snack of raid.snacks) {
      const { x, y } = raid.place(snack);
      const [at, feet] = [x * this.width, ground - unit * 0.52 * y];
      const goose = snack.kind === 'bad';
      // Nobody sticks out from behind the box while they are down.
      const scale = (unit / (goose ? 88 : 100)) * (0.62 + 0.38 * y);
      this.put(goose ? plainGooseArt() : art, at, feet, scale, frame, { flip: !goose, depth });
      if (goose) continue;
      const bit = bitArt(snack.ref);
      const size = unit * (snack.kind === 'gold' ? 0.5 : 0.42);
      const [left, top, right, bottom] = bit.box;
      const fit = size / Math.max(right - left, bottom - top);
      this.put(bit, at + unit * 0.36 - ((left + right) / 2) * fit, feet - unit * 0.62 - ((top + bottom) / 2) * fit, fit * (0.4 + 0.6 * y), frame, { depth: depth - unit * 0.1 });
    }
    for (const x of RAID.hide.boxes) this.put(boxArt(), x * this.width, ground, unit / 62, frame, { depth: depth - unit * 0.34 });
  }

  private drawRaid(frame: number, dt: number): void {
    const { raid, ctx } = this;
    if (!raid) return;
    raid.step(dt);
    for (const slam of raid.landed()) this.showSlam(slam);
    if (raid.done) {
      this.raid = null;
      this.hooks.raidOver(raid);
      return;
    }
    if (raid.kind === 'hide') return this.drawHideout(raid, frame);
    if (raid.kind === 'rock') return this.drawRock(raid, frame);
    const room = this.raidRoom();
    for (const snack of raid.snacks) {
      const { x, y } = this.snackPlace(snack, room);
      const art = bitArt(snack.ref);
      const size = clamp(this.height * RAID.size, 40, 96);
      if (snack.kind === 'gold') {
        ctx.strokeStyle = COLORS.yellow;
        ctx.lineWidth = 4;
        ctx.beginPath();
        ctx.arc(x, y, size * 0.62, 0, TAU);
        ctx.stroke();
      }
      const turn = this.motion.still ? 0 : snack.turn * snack.age * 0.5;
      this.drawBit(art, x, y, size, turn, frame);
    }
  }

  /** Guy throws his rock at it. It counts as a bonk like any other. */
  private shoot({ i, x, y, scale }: Saucer): void {
    if (!this.hooks.hitSaucer(i)) return;
    const now = performance.now();
    this.lastBonk = now;
    this.saucerHit = { i, at: now };
    this.addStars(x, y, 3);
    if (this.state.run.saucers[i] > 0) return;
    this.held = null;
    this.add({ kind: 'poof', x, y: y + 30 * scale, vx: 0, vy: 30, size: this.height * 0.3, turn: 0, life: 800 });
    this.addStars(x, y, 7);
  }

  /** Bonk from the keyboard or a button too. */
  bonk(weakSpot = false): void {
    const loot = this.hooks.bonk(weakSpot);
    if (loot !== null) this.showBonk(loot, weakSpot);
  }

  /** Guy swings by himself: only the picture, the engine does the counting. */
  helpingHand(perSecond: number, now: number): void {
    if (perSecond <= 0 || this.motion.still || now - this.lastBonk < 1000 / Math.min(perSecond, 4)) return;
    this.lastBonk = now;
    this.punch = 0.3;
    this.swing = !this.swing;
  }

  // ---- the machine from the Garage

  private machineStrikes({ does, amount, big }: { does: 'hit' | 'loot' | 'moves' | 'bonk'; amount: number; big: boolean }): void {
    const now = performance.now();
    this.machineHit = { at: now, big };
    if (!this.unit) return;
    const unit = this.guyUnit();
    const style = this.state.settings.numberStyle;
    const loot = does === 'loot';
    const [x, y] = loot || does === 'moves' ? [this.machineX() + unit * 0.4, this.height * GROUND - unit * 1.05] : [this.width * random(0.7, 0.85), this.height * GROUND - this.enemyUnit() * 1.1];
    const text = loot ? `+${format(amount, style)}` : does === 'moves' ? 'WAKE UP!' : big ? 'CLANG!' : 'CLONK';
    if (!loot && !this.motion.words) return;
    this.add({ kind: 'number', text, x, y, vx: 0, vy: -36, size: clamp(this.height * (big ? 0.085 : 0.055), 16, big ? 40 : 26), turn: loot ? 0 : random(-0.12, 0.12), life: 900, color: loot ? COLORS.green : COLORS.blue });
  }

  private machineX(): number {
    return this.guyX - this.unit * 1.2;
  }

  private drawMachine(frame: number): void {
    const { garage } = this.state;
    if (!garage.built) return;
    const since = this.now - this.machineHit.at;
    const scale = (this.unit / 100) * 1.15;
    const still = this.motion.still;
    // It rears up, throws itself forward, and rolls back.
    const go = since < 700 ? Math.sin(Math.min(1, since / 700) * Math.PI) : 0;
    const x = this.machineX() + (still ? 0 : go * this.unit * 0.5);
    const y = this.height * GROUND + (this.scene() ? 0 : 14) - (still ? 0 : Math.abs(Math.sin(this.now / 170)) * 1.4);
    const swing = since < 700 ? (since < 160 ? -0.7 * (since / 160) : -0.7 + 1.9 * easeOut((since - 160) / 180)) * (since > 420 ? 1 - (since - 420) / 280 : 1) : 0;
    const depth = -this.unit * 0.95;
    const [toolX, toolY] = toolSpot(garage);
    this.put(machineBase(garage), x, y, scale, frame, { depth, turn: still ? 0 : -go * 0.12 });
    this.put(machineTool(garage), x + toolX * scale, y + toolY * scale, scale, frame, { depth: depth - 2, turn: swing * (this.machineHit.big ? 1.2 : 1) });
  }

  // ---- the giant machine of this level

  private giantScale(): number {
    return (this.height * GIANT.tall) / GIANT.units;
  }

  private drawGiant(): void {
    const { progress: { build }, levelId } = this.state;
    if (build === 0 || !BUILDS[levelId]) return;
    const still = this.motion.still;
    const since = this.now - this.giantAt;
    // It hops when it gets a new piece, and when it shoots.
    const hop = !still && since < GIANT.hopMs ? Math.sin((since / GIANT.hopMs) * Math.PI * 3) * (1 - since / GIANT.hopMs) : 0;
    const pose = { depth: this.height * GIANT.back, stretch: 1 + hop * 0.12 };
    if (this.scene()) this.put(buildArt(levelId, build), this.width * GIANT.x, this.height * GROUND, this.giantScale() * 1.4, 0, pose);
    else {
      this.ctx.globalAlpha = 0.85;
      this.put(buildArt(levelId, build), this.width * GIANT.x, this.height * GROUND, this.giantScale(), 0, { ...pose, fade: lookNow() === 'notebook' ? 1 : 0 });
      this.ctx.globalAlpha = 1;
    }
  }

  private giantFires(): void {
    const { levelId } = this.state;
    const def = BUILDS[levelId];
    const now = performance.now();
    this.giantAt = now;
    if (!this.unit || !def) return;
    const [toX, toY] = [this.width * 0.8, this.height * GROUND - this.enemyUnit() * 0.8];
    const art = buildShot(levelId);
    const many = levelId === 'multiverse' ? GIANT.copies : 1;
    if (!this.motion.still) for (let i = 0; i < many; i++) {
      this.shots.push({
        art, size: this.giantScale() * (many > 1 ? 0.9 : 1.6), straight: false, big: true,
        x: this.width * GIANT.x, y: this.height * GROUND - this.giantScale() * 130,
        toX: toX + (many > 1 ? random(-0.1, 0.1) * this.width : 0), toY: toY + (many > 1 ? random(-0.12, 0.12) * this.height : 0),
        born: now + i * 45, life: BUILD.flight * 1000,
      });
    }
    this.add({ kind: 'word', text: def.boom, x: toX, y: toY - this.enemyUnit() * 0.4, vx: 0, vy: -14, size: clamp(this.height * 0.13, 30, 72), turn: -0.08, life: 1500, color: COLORS.blue });
  }

  // ---- captains on foot

  /** The newest ones walk in front, behind the machine if there is one. The others are busy shopping. */
  private captains(): { who: number; x: number; y: number; size: number }[] {
    const { run, garage } = this.state;
    const hired = run.captains.flatMap((on, i) => (on ? [i] : [])).reverse().slice(0, CREW.most);
    const size = clamp(this.unit * CREW.share, this.height * CREW.least, this.height * CREW.tall);
    const first = garage.built ? this.machineX() - this.unit * 0.55 : this.guyX - this.guyUnit() * 0.55;
    return hired.map((who, k) => ({ who, x: first - (k + 0.5) * size * 0.78, y: this.height * (GROUND + CREW.near) + (k % 2) * size * 0.05, size }))
      .filter(({ x }) => x > size * 0.35);
  }

  private drawCaptains(frame: number): void {
    const { levelId } = this.state;
    // In 3D, closer to you is lower on the screen and a bit bigger.
    const share = 1 + CREW.near / HORIZON;
    for (const { who, x, y, size } of this.captains()) {
      const art = captainOnFoot(levelId, who);
      const hop = this.motion.still ? 0 : Math.abs(Math.sin(this.now / 420 + who * 1.7)) * size * 0.025;
      const scene = this.scene();
      if (scene) this.put(art, this.width / 2 + (x - this.width / 2) / share, this.height * GROUND - hop, size / share / CREW.units, frame, { depth: this.height * CAMERA * (1 / share - 1) });
      else this.put(art, x, y - hop, size / CREW.units, (frame + who) % WOBBLE_FRAMES);
    }
  }

  /** A small picture around its middle instead of its feet. */
  private drawBit(art: Doodle, x: number, y: number, size: number, turn: number, frame: number): void {
    const [left, top, right, bottom] = art.box;
    const scale = size / Math.max(right - left, bottom - top);
    const [mx, my] = [((left + right) / 2) * scale, ((top + bottom) / 2) * scale];
    this.put(art, x - mx * Math.cos(turn) + my * Math.sin(turn), y - mx * Math.sin(turn) - my * Math.cos(turn), scale, frame, { turn });
  }

  /** The letter that hits the weak spot right now, for keyboard players. */
  weakKey(): string | null {
    return this.weakSpot()?.key ?? null;
  }

  private showBonk(loot: number, weakSpot: boolean): void {
    const now = performance.now();
    this.punch = clamp((now - this.lastBonk - 60) / 260, 0.12, 1);
    this.swing = !this.swing;
    this.lastBonk = now;
    const spot = weakSpot ? this.weakSpot() : null;
    const x = spot?.x ?? this.strikeX() + this.guyUnit() * 0.5;
    const y = spot?.y ?? this.height * GROUND - this.guyUnit() * 0.42;
    this.add({ kind: 'burst', x, y, vx: 0, vy: 0, size: this.guyUnit() * (weakSpot ? 1.1 : 0.75), turn: random(0, 1), life: 130 });
    this.addStars(x, y, weakSpot ? 6 : this.punch < 0.5 ? 1 : 3);
    // One word at a time: a pile of them covers Guy.
    if (this.motion.words && (weakSpot || now - this.lastWord > WORD_GAP_MS)) {
      this.lastWord = now;
      this.effects = this.effects.filter((effect) => effect.kind !== 'word');
      const words = weakSpot ? WEAK_WORDS : WORDS;
      this.add({
        kind: 'word', text: words[Math.floor(Math.random() * words.length)],
        x: clamp(x + random(-0.12, 0.12) * this.width, 60, this.width - 60), y: y - this.guyUnit() * random(0.55, 0.85),
        vx: 0, vy: -20, size: clamp(this.height * 0.1, 26, 46) * (weakSpot ? 1.25 : 1), turn: random(-0.22, 0.22), life: 480,
        color: weakSpot ? COLORS.red : COLORS.blue,
      });
    }
    this.add({
      kind: 'number', text: `+${format(loot, this.state.settings.numberStyle)}`,
      x: clamp(x + random(-24, this.punch < 0.5 ? 90 : 40), 30, this.width - 40), y: y - 16, vx: random(-8, 8), vy: -70,
      size: clamp(this.height * 0.055, 17, 24), turn: 0, life: 850, color: COLORS.green,
    });
  }

  onEvent(event: GameEvent): void {
    const now = performance.now();
    if (event.type === 'megaBonk') this.megaBonk(event.damage);
    if (event.type === 'stunt') this.stunt(event.id, event.damage, event.perfect);
    if (event.type === 'bought') this.hops[event.weapon] = now;
    else if (event.type === 'trampled') this.stampede = now;
    else if (event.type === 'strike') this.machineStrikes(event);
    else if (event.type === 'moveUsed') this.volley(event.move, event.power);
    else if (event.type === 'built') this.giantAt = now;
    else if (event.type === 'fired') this.giantFires();
    else if ((event.type === 'captured' || event.type === 'worldRetaken') && this.squad) {
      const calm = now - this.won.at > PARTY.calmMs;
      const falls = event.type === 'captured' && event.capital && this.squad.territory.capital && calm && !this.motion.still;
      if (falls) this.fall = { territory: this.squad.territory, ruler: this.ruler(this.squad.territory), at: now, ...this.wallPlace(), dusty: false };
      else if (event.type === 'captured' && (event.how === 'nuke' || event.capital)) {
        for (const side of [-1, 0, 1]) this.add({ kind: 'poof', x: this.width * (0.81 + side * 0.07), y: this.height * GROUND, vx: side * 50, vy: -6, size: this.height * 0.17, turn: 0, life: 800 });
      }
      if (event.type === 'captured') this.won = { at: falls ? now + FALL.shiverMs + FALL.dropMs : now, big: event.capital, party: calm };
      this.squad.leftAt = now;
      this.leaving = [...this.leaving, this.squad].slice(-2);
      this.squad = null;
    }
  }

  /** Milliseconds until the wall that is coming down lies flat, or 0 without one. */
  get fallLeft(): number {
    return this.fall ? Math.max(0, this.fall.at + FALL.shiverMs + FALL.dropMs - performance.now()) : 0;
  }

  /** Everything flies at once. */
  private volley(move: number, power: number): void {
    const { levelId } = this.state;
    const { weapon } = levelOf(this.state).moves[move];
    if (this.motion.still) return;
    const art = weaponArt(levelId, weapon, 'item');
    const long = Math.max(art.box[2] - art.box[0], art.box[3] - art.box[1]);
    const now = performance.now();
    const count = Math.round(16 * power);
    for (let i = 0; i < count; i++) {
      this.shots.push({
        art, size: (this.height * random(0.1, 0.17)) / long, straight: false,
        x: random(0, this.guyX), y: this.height * GROUND - random(0.1, 0.6) * this.height,
        toX: this.width * random(0.66, 0.96), toY: this.height * GROUND - this.enemyUnit() * random(0.1, 1),
        born: now + i * 34, life: random(520, 760),
      });
    }
  }

  private add(effect: Omit<Effect, 'born'>): void {
    if (this.effects.length >= MAX_EFFECTS) this.effects.shift();
    this.effects.push({ ...effect, born: performance.now() });
  }

  private addStars(x: number, y: number, count: number): void {
    if (this.motion.still) return;
    for (let i = 0; i < count; i++) {
      const angle = random(-Math.PI, 0);
      const speed = random(90, 210);
      this.add({
        kind: 'star', x, y, vx: Math.cos(angle) * speed, vy: Math.sin(angle) * speed,
        size: random(9, 15), turn: random(0, TAU), life: random(320, 520),
      });
    }
  }

  // -------------------------------------------------------------- where things are

  private guyUnit(): number {
    return Math.max(this.unit * 1.15, Math.min(this.height * LEAST.guy, this.width * 0.2));
  }

  /** Where Guy stands when he hits something. */
  private strikeX(): number {
    if (!this.state.progress.unlocked.shop) return this.guyX;
    const front = atCapital(this.state) && !this.lostWorld() ? this.wallPlace().left : this.width * 0.7 - this.enemyUnit() * 0.3;
    return Math.max(this.guyX, front - this.guyUnit() * 0.55);
  }

  private enemyUnit(): number {
    return Math.min(clamp(this.unit * 1.4, this.height * LEAST.enemy, this.height * 0.46), this.width * 0.22);
  }

  /** Who looks over the wall, and how high their feet are. Some walls are lower than others. */
  private ruler(territory: Territory): { art: Doodle; feet: number } {
    const boss = territory.position === conquestOrder(this.state).length - 1;
    return {
      art: boss ? lookOf(this.state.levelId).boss() : this.enemyArt(territory),
      feet: Math.min(WALL_HEIGHT, -wallArt(territory.id).box[1]) - 12,
    };
  }

  private wallPlace(): { x: number; left: number; scale: number } {
    // Room for the ruler on top and for the target text above that.
    const room = this.height * GROUND - TEXT_ROOM - (levelOf(this.state).hands ? HAND_ROOM : 0);
    const ruler = this.squad && this.ruler(this.squad.territory);
    const tall = ruler ? ruler.feet - ruler.art.box[1] * RULER_SIZE : 0;
    const scale = Math.max(0.35, Math.min(room / Math.max(WALL_HEIGHT + 52, tall), (this.width * 0.36) / WALL_WIDTH));
    const x = this.width * 0.78;
    return { x, left: x - (WALL_WIDTH / 2) * scale, scale };
  }

  /** The glowing spot: on a wall during a siege. */
  private weakSpot(): { x: number; y: number; radius: number; key: string } | null {
    const siege = this.state?.run.siege;
    if (!siege) return null;
    const step = Math.floor((siege.total - siege.left) / RULES.bonk.weakSpotSeconds);
    const spread = (salt: number): number => Math.abs(Math.sin((step + 1) * 12.9898 + salt + this.state.run.conquered) * 43758.5453) % 1;
    const { x, scale } = this.wallPlace();
    return {
      x: x + (spread(1) - 0.5) * WALL_WIDTH * 0.66 * scale,
      y: this.height * GROUND - (0.18 + spread(2) * 0.6) * WALL_HEIGHT * scale,
      radius: Math.max(26, this.height * 0.075),
      key: WEAK_KEYS[Math.floor(spread(3) * WEAK_KEYS.length)],
    };
  }


  private dropPlace(): { x: number; y: number; radius: number; scale: number; flip: boolean } | null {
    const drop = this.state?.run.drop;
    if (!drop) return null;
    const along = drop.age / (drop.age + drop.left);
    const scale = clamp(this.height * 0.0024, 0.62, 0.95);
    if (drop.goose) {
      const lap = (along * 3 + drop.clicks * 0.31) % 2;
      const x = this.width * (0.08 + 0.84 * (lap < 1 ? lap : 2 - lap));
      const jump = Math.max(0, 1 - (this.now - this.gooseKick) / 350);
      return { x, y: this.height * GROUND - 42 * scale - Math.sin(jump * Math.PI) * 40, radius: 64 * scale, scale, flip: lap >= 1 };
    }
    return {
      x: this.width * (0.1 + 0.8 * along) + Math.sin(drop.age * 1.6) * 14,
      y: Math.max(this.height * 0.26, 106) + Math.sin(drop.age * 1.1) * 8,
      radius: 66 * scale, scale, flip: false,
    };
  }

  // -------------------------------------------------------------- drawing

  draw(state: GameState, now: number): void {
    this.state = state;
    if (this.width === 0 || this.height === 0) return;
    const dt = Math.min(0.1, (now - this.last) / 1000);
    this.last = this.now = now;
    if (this.held && now >= this.nextHold) {
      this.nextHold = Math.max(now, this.nextHold + 1000 / RULES.bonk.holdPerSecond);
      this.press(this.held.x, this.held.y);
    }
    this.arrange(state, dt);

    const { ctx } = this;
    const frame = wobbleFrame(now, this.motion.still);
    ctx.clearRect(0, 0, this.width, this.height);
    ctx.save();
    const sinceBonk = now - this.lastBonk;
    this.shaken = 0;
    if (this.motion.shake && !this.motion.still && sinceBonk < 110) {
      const push = this.shaken = 2.5 * this.punch * (1 - sinceBonk / 110);
      ctx.translate(push, -push * 0.6);
    }
    const sinceMega = now - this.landed;
    if (this.motion.shake && !this.motion.still && sinceMega < COMBO.shakeMs) {
      const push = this.shaken = Math.sin(sinceMega / 26) * 6 * (1 - sinceMega / COMBO.shakeMs);
      ctx.translate(push, -push * 0.6);
    }
    const sinceCrash = now - this.crashed;
    if (this.motion.shake && !this.motion.still && sinceCrash < COMBO.shakeMs) {
      const push = this.shaken = Math.sin(sinceCrash / 26) * 5 * (1 - sinceCrash / COMBO.shakeMs);
      ctx.translate(push, -push * 0.6);
    }
    this.sprites.floor = this.height * GROUND - 3;
    const outside = Boolean(state.progress.unlocked.shop);
    const look = lookNow();
    const scene = this.scene();
    scene?.begin();
    if (!scene && look !== 'notebook' && outside) drawDiorama(this.ctx, this.width, this.height, GROUND, state.levelId, Boolean(lookOf(state.levelId).space), look);
    if (!scene && look === 'notebook' && outside) drawPage(this.ctx, this.width, this.height, this.height * GROUND + 2, landOf(state.levelId, this.view.id || conquestOrder(state)[Math.min(state.run.conquered, conquestOrder(state).length - 1)].id), state.settings.dark);
    if (!scene && lookOf(state.levelId).space) this.drawStars();
    if (!scene && (look === 'notebook' || !outside)) this.drawGround(frame);
    const started = Boolean(state.progress.unlocked.shop);
    if (started) this.drawView();
    if (started) this.drawGiant();
    if (started && !scene) this.drawAir();
    if (started) this.drawEnemies(frame);
    if (started) this.drawOurFlag(frame);
    this.drawArmy(frame);
    if (this.now - this.stampede < 1700) this.drawStampede(frame);
    if (started) this.drawCaptains(frame);
    if (started) this.drawMachine(frame);
    this.drawGuy(frame);
    if (started) this.drawStunt(frame);
    if (started) this.drawShots(frame);
    this.drawSaucers(frame);
    this.drawDrop(frame);
    this.drawRaid(frame, dt);
    this.drawEffects(frame, dt);
    if (started) this.drawCombo();
    this.drawPaper();
    ctx.restore();
    if (scene) {
      scene.canvas.style.transform = this.shaken ? `translate(${this.shaken}px, ${-this.shaken * 0.6}px)` : '';
      scene.setPlace(state.levelId, this.view.id, state.settings.dark, state.run.conquered);
      if (scene.render(now, this.motion.still)) this.setFrame();
    }
  }

  /** Work out who stands where, and ease the camera back as the army grows. */
  private arrange(state: GameState, dt: number): void {
    const { run, progress } = state;
    // One of the rocks is Guy himself.
    const counts = figureCounts(run.owned.map((count, i) => (i === 0 ? Math.max(0, count - 1) : count)));
    const roomWide = this.width * 0.42;
    const roomTall = this.height * GROUND * 0.8;
    const key = `${counts.join()}/${(roomWide / roomTall).toFixed(1)}`;
    if (key !== this.formationKey) {
      this.formationKey = key;
      const { weapons } = lookOf(state.levelId);
      const widths = weapons.map((art, i) => {
        const [left, , right] = weaponArt(state.levelId, i, 'troop').box;
        return ((right - left) / 100) * (art.size ?? 1);
      });
      this.army = formation(counts, widths, weapons.map((art) => art.flies ?? false), roomWide / roomTall);
      this.army.ground.sort((a, b) => b.row - a.row || b.x - a.x);
    }
    const generation = generationOf(state);
    const looksKey = `${generation}/${progress.guySeed}/${state.settings.hat}`;
    if (looksKey !== this.looksKey) {
      this.looksKey = looksKey;
      this.looks = { ...looksOf(generation, progress.guySeed), wear: state.settings.hat };
    }

    const { ground, air, depth } = this.army;
    const airTall = air.reduce((most, slot) => Math.max(most, slot.y), 0);
    const airWide = air.reduce((most, slot) => Math.max(most, slot.x), 0) + 0.7;
    const started = Boolean(progress.unlocked.shop);
    const guyTarget = this.width * (started ? 0.44 : 0.5);
    const rows = ground.reduce((most, slot) => Math.max(most, slot.row), 0);
    const tall = ground.some((slot) => slot.weapon === counts.length - 1) ? 1.75 : 1.2;
    // In 3D the rows go back instead of up, so there is room for bigger people.
    const needed = (air.length > 0 ? AIR_BASE + airTall + 0.85 : tall) + rows * ROW_STEP * (this.scene() ? 0.35 : 1);
    const biggest = Math.min(this.height * 0.4, this.width * (started ? 0.2 : 0.6));
    const target = clamp(
      Math.min(biggest, roomWide / (depth + 0.7), (air.length > 0 ? this.height * GROUND * 0.96 : roomTall) / needed),
      Math.min(this.height * LEAST.soldier, this.width * 0.16, biggest), biggest,
    );
    const ease = this.unit === 0 || this.motion.still ? 1 : 1 - Math.exp(-dt * 2.2);
    this.unit += (target - this.unit) * ease;
    // A big army stands closer together before anybody has to leave the picture.
    const room = guyTarget - this.unit * 1.1;
    this.pack = { ground: Math.min(1, room / (Math.max(depth, 0.1) * this.unit)), air: Math.min(1, room / (airWide * this.unit)) };
    this.guyX += (guyTarget - this.guyX) * (this.guyX === 0 || this.motion.still ? 1 : 1 - Math.exp(-dt * 3));
  }

  /** The place itself, far behind everybody. It holds still, so the fight stays the liveliest thing here. */
  private drawView(): void {
    const { ctx, state, view } = this;
    const { lost, rebels, crushLeft, conquered } = state.run;
    const order = conquestOrder(state);
    const territory = order[lost >= 0 ? lost : crushLeft > 0 ? rebels : Math.min(conquered, order.length - 1)];
    if (territory.id !== view.id) this.view = { id: territory.id, before: view.id, since: view.id && !this.motion.still ? this.now : -Infinity };
    const { id, before, since } = this.view;
    const come = clamp((this.now - since) / VIEW_MS, 0, 1);
    const scale = Math.min(this.width / VIEW_WIDE, (this.height * GROUND * 0.56) / VIEW_TALL);
    if (this.scene()) {
      // It comes up out of the ground while the one before it goes down.
      const back = this.height * VIEW_BACK;
      for (const [which, share] of [[before, 1 - come], [id, come]] as const) {
        const art = which && share > 0 ? sceneryArt(state.levelId, which) : null;
        if (art) this.put(art, this.width * 0.58, this.height * GROUND + (1 - easeOut(share)) * this.height * 0.75, scale * 1.35, 0, { depth: back });
      }
      return;
    }
    const strength = lookNow() === 'notebook' ? 1 : 0.85;
    for (const [which, share] of [[before, 1 - come], [id, come]] as const) {
      const art = which && share > 0 ? sceneryArt(state.levelId, which) : null;
      if (!art) continue;
      ctx.globalAlpha = share * strength;
      this.sprites.draw(ctx, art, this.width * 0.56, this.height * GROUND, scale, 0, { fade: lookNow() === 'notebook' ? 3 : 2 });
    }
    ctx.globalAlpha = 1;
  }

  private drawGround(frame: number): void {
    const { ctx } = this;
    const y = this.height * GROUND + 2;
    const started = this.state.progress.unlocked.shop;
    const from = started ? 6 : this.guyX - this.guyUnit() * 0.6;
    const to = started ? this.width - 6 : this.guyX + this.guyUnit() * 0.6;
    ctx.strokeStyle = COLORS.gray;
    ctx.lineWidth = 2;
    ctx.lineCap = 'round';
    ctx.beginPath();
    for (let x = from, i = 0; x <= to; x += 26, i++) {
      const wobble = Math.sin(i * 7.3 + frame * 2.1) * 1.1;
      if (i === 0) ctx.moveTo(x, y + wobble);
      else ctx.lineTo(x, y + wobble);
    }
    ctx.stroke();
    if (!started || !lookOf(this.state.levelId).space) return;
    ctx.strokeStyle = COLORS.faint;
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    const craters = lookOf(this.state.levelId).space;
    for (let x = 18, i = 0; x < this.width; x += craters ? 94 : 47, i++) {
      const at = x + Math.sin(i * 5.1) * 14;
      const low = y + 8 + ((i * 7) % 11);
      if (craters) {
        const wide = 9 + ((i * 5) % 9);
        ctx.moveTo(at + wide, low + 2);
        ctx.ellipse(at, low + 2, wide, wide * 0.26, 0, 0, TAU);
        continue;
      }
      ctx.moveTo(at, low);
      ctx.lineTo(at + 12, low + Math.sin(i + frame) * 0.8);
    }
    ctx.stroke();
  }

  /** The friend who walks next to Guy, a step behind him. */
  private drawFriend(unit: number, frame: number): void {
    const { starFriend } = this.state.progress;
    if (!starFriend) return;
    const art = friendArt(starFriend);
    const [left, , right] = art.box;
    // The whale has to fit too.
    const scale = Math.min(0.52, 62 / (right - left)) * (unit / 100);
    const hop = this.motion.still ? 0 : Math.abs(Math.sin(this.now / 260)) * unit * 0.05;
    this.put(art, this.guyX - unit * 0.46, this.height * GROUND + (this.scene() ? 0 : 9) - hop, scale, frame, { depth: -unit * 0.35 });
  }

  /** Snow, seeds, sand or rain, with a pen. */
  private drawAir(): void {
    const { ctx, width, height } = this;
    const { count, size, fall, drift, wobble, tall, thin } = airOf(this.state.levelId, this.view.id);
    const unit = height / 400;
    const time = this.motion.still ? 0 : this.now / 1000;
    const drop = Math.min(tall, 400 * GROUND) * unit;
    const seed = (i: number, salt: number): number => Math.abs(Math.sin(i * 12.9898 + salt) * 43758.5453) % 1;
    const wrap = (value: number, size: number): number => ((value % size) + size) % size;
    const reach = size * unit * 0.55;
    ctx.strokeStyle = COLORS.gray;
    ctx.lineWidth = 1.5;
    ctx.lineCap = 'round';
    ctx.globalAlpha = 0.5;
    ctx.beginPath();
    for (let i = 1; i <= count * DRAWN_AIR; i++) {
      const own = 0.7 + 0.6 * seed(i, 5);
      const x = wrap(seed(i, 1) * width + time * drift * own * unit + Math.sin(time * own + i) * wobble * unit, width);
      const y = height * GROUND - drop + wrap(seed(i, 2) * drop + time * fall * own * unit, drop);
      if (thin) { ctx.moveTo(x, y); ctx.lineTo(x + 1, y + reach); }
      else { ctx.moveTo(x + reach, y); ctx.arc(x, y, reach, 0, TAU * 0.86); }
    }
    ctx.stroke();
    ctx.globalAlpha = 1;
  }

  /** Chalk dust, always in the same places. */
  private drawStars(): void {
    const { ctx } = this;
    const count = Math.round((this.width * this.height) / 9000);
    const sky = this.height * GROUND;
    for (let i = 1; i <= count; i++) {
      const at = (salt: number): number => Math.abs(Math.sin(i * 12.9898 + salt) * 43758.5453) % 1;
      ctx.fillStyle = i % 7 === 0 ? COLORS.yellow : COLORS.faint;
      ctx.beginPath();
      ctx.arc(at(1) * this.width, at(2) * sky, i % 7 === 0 ? 1.9 : 0.8 + at(3), 0, TAU);
      ctx.fill();
    }
  }

  /** Every saucer in the air: three on their way to land, or one that only came to look. */
  private saucers(): Saucer[] {
    if (!this.state || this.state.run.saucers.length === 0) return [];
    const { run } = this.state;
    const { warnSeconds, scouts, saucerBonks } = levelOf(this.state).invaders!;
    const time = this.motion.still ? 0 : this.now / 1000;
    const size = clamp(this.height * 0.0021, 0.5, 1);
    const scout = run.scoutLeft > 0;
    const along = scout ? 1 - run.scoutLeft / scouts.staySeconds : 1 - run.landingLeft / warnSeconds;
    return run.saucers.flatMap((left, i) => {
      if (left <= 0) return [];
      // The left half is for notes, so everybody stays on the right. The scout drops in and leaves again.
      const x = scout ? 1.12 - 0.5 * Math.sin(along * Math.PI) ** 0.6 + Math.sin(time * 0.9) * 0.07 : 0.57 + i * 0.16 + Math.sin(time * 0.8 + i * 2.1) * 0.03;
      const y = scout ? 0.4 + Math.sin(time * 1.4) * 0.07 : 0.34 + 0.14 * along + Math.cos(time * 1.1 + i * 1.7) * 0.04 + (i % 2) * 0.05;
      const scale = scout ? size * 0.95 : size * (0.6 + 0.4 * along);
      return [{ i, x: x * this.width, y: y * this.height, scale, radius: Math.max(30, 66 * scale), share: left / (scout ? scouts.bonks : saucerBonks), turn: Math.sin(time * 1.6 + i) * 0.08 }];
    });
  }

  private drawSaucers(frame: number): void {
    const { ctx } = this;
    for (const { i, x, y, scale, share, turn } of this.saucers()) {
      const since = i === this.saucerHit.i ? this.now - this.saucerHit.at : 1e9;
      const jolt = since < 160 && !this.motion.still ? Math.sin((since / 160) * Math.PI) : 0;
      this.put(saucerArt(), x + jolt * 10, y - jolt * 5, scale, frame, { turn: turn + jolt * 0.3, flip: true });
      if (share >= 1) continue;
      const wide = 64 * scale;
      const top = y + 24 * scale;
      ctx.fillStyle = COLORS.paper;
      ctx.fillRect(x - wide / 2 - 2, top - 2, wide + 4, 9);
      ctx.fillStyle = COLORS.red;
      ctx.fillRect(x - wide / 2, top, wide * share, 5);
    }
  }

  private drawArmy(frame: number): void {
    const { ground, air } = this.army;
    const { run, levelId } = this.state;
    const { weapons } = lookOf(levelId);
    const last = weapons.length - 1;
    const groundY = this.height * GROUND;
    const front = this.guyX - this.guyUnit() * 0.42;
    const frenzy = this.state.run.frenzy > 0;
    const bounce = this.motion.still ? 0 : frenzy ? 0.12 : 0.035;
    const speed = frenzy ? 2.6 : 1;
    const joy = this.joy();
    this.sendCharges();
    const drawSlot = (slot: Slot, baseY: number): void => {
      const home = front - slot.x * this.unit * (weapons[slot.weapon].flies ? this.pack.air : this.pack.ground);
      const dash = this.charging(slot);
      const x = home + (dash ? (dash.toX - home) * dash.share : 0);
      if (x < -this.unit * 1.2) return;
      const away = 1 - (dash?.share ?? 0);
      const art = slot.weapon === last && run.upgrades[last] === levelOf(this.state).numbers.upgradeAt.length ? finaleArt(levelId) : isGolden(this.state, slot.weapon) ? goldenArt(levelId, slot.weapon, 'troop') : weaponArt(levelId, slot.weapon, 'troop');
      const wave = Math.abs(Math.sin((this.now / 1000) * speed * 2.6 + slot.phase * TAU));
      const sinceHop = (this.now - (this.hops[slot.weapon] ?? -1e9)) / 260;
      const hop = sinceHop < 1 && !this.motion.still ? Math.sin(sinceHop * Math.PI) * 0.22 : 0;
      const scale = (this.unit / 100) * (weapons[slot.weapon].size ?? 1) * (1 - slot.row * 0.035);
      const jump = joy * Math.abs(Math.sin(this.now / 150 + slot.phase * TAU)) * 0.34;
      const up = (wave * bounce + hop + jump + (dash ? dash.hop : 0)) * this.unit;
      const flies = weapons[slot.weapon].flies ?? false;
      this.put(art, x, baseY - up - (flies ? slot.y * this.unit : 0), scale, (frame + Math.floor(slot.phase * 3)) % WOBBLE_FRAMES, {
        fade: dash ? 0 : Math.min(4, slot.row), stretch: 1 + hop * 0.35, lift: flies ? 0 : slot.y * this.unit * away, depth: slot.row * this.unit * ROW_BACK * away,
        flip: dash?.back, turn: dash?.lean,
        stride: this.motion.still ? 0 : dash ? Math.sin(this.now / 55) : Math.sin((this.now / 1000) * speed * 5.2 + slot.phase * TAU) * (frenzy ? 1 : 0.55),
      });
    };
    const rows = ground.length > 0 ? ground[0].row : 0;
    // Whoever flies stays inside the picture, also above a tall crowd.
    const top = air.reduce((most, slot) => Math.max(most, slot.y), 0) + 0.85;
    const high = Math.max(0.9, Math.min(AIR_BASE + rows * ROW_STEP * (this.scene() ? 0.35 : 1), (groundY * 0.98) / this.unit - top));
    for (const slot of air) drawSlot(slot, groundY - this.unit * high);
    for (const slot of ground) drawSlot(slot, groundY);
  }

  /** Now and then somebody has had enough of standing around. */
  private sendCharges(): void {
    const { ground } = this.army;
    this.charges = this.charges.filter(({ slot, born }) => this.now - born < CHARGE.ms && ground.includes(slot));
    const { capital } = this.squad?.territory ?? {};
    const open = this.squad !== null && !this.raid && (!capital || this.state.run.siege !== null);
    if (!open || this.motion.still || ground.length === 0 || this.now < this.nextCharge || might(this.state) <= 0) return;
    const free = ground.filter((slot) => !this.charges.some((charge) => charge.slot === slot));
    this.nextCharge = this.now + (CHARGE.gapMs / Math.min(CHARGE.atOnce, Math.sqrt(ground.length))) * random(0.7, 1.3);
    if (free.length === 0 || this.charges.length >= CHARGE.atOnce) return;
    const front = capital ? this.wallPlace().left : this.width * 0.71 - this.enemyUnit() * 0.32;
    this.charges.push({ slot: free[Math.floor(Math.random() * free.length)], toX: front - this.unit * random(0.2, 0.5), born: this.now, landed: false });
  }

  /** How far somebody is on the way to the enemy (1 is there), or nothing for who stands in line. */
  private charging(slot: Slot): { toX: number; share: number; back: boolean; hop: number; lean: number } | null {
    const charge = this.charges.find((one) => one.slot === slot);
    if (!charge) return null;
    const t = (this.now - charge.born) / CHARGE.ms;
    const { hit, stay } = CHARGE;
    if (t >= hit && !charge.landed) {
      charge.landed = true;
      this.shovedAt = this.now;
      const x = charge.toX + this.unit * 0.5;
      const y = this.height * GROUND - this.unit * 0.55;
      this.add({ kind: 'burst', x, y, vx: 0, vy: 0, size: this.unit * 0.6, turn: random(0, 1), life: 130 });
      this.addStars(x, y, 2);
    }
    const share = t < hit ? (t / hit) ** 1.4 : t < hit + stay ? 1 : 1 - easeOut((t - hit - stay) / (1 - hit - stay));
    const back = t > hit + stay;
    return { toX: charge.toX, share, back, hop: Math.abs(Math.sin(t * 22)) * CHARGE.hop * (t > hit && !back ? 0 : 1), lean: t < hit ? 0.14 : back ? -0.08 : 0.3 };
  }

  /** How happy everybody is about the place they just took: 1 at first, then less. */
  private joy(): number {
    const since = this.now - this.won.at;
    return !this.won.party || this.motion.still || since < 0 || since > PARTY.jumpMs ? 0 : 1 - since / PARTY.jumpMs;
  }

  /** It drops out of the sky, stands there for a moment, and gets folded for the next place. */
  private drawOurFlag(frame: number): void {
    const since = this.now - this.won.at;
    if (since < 0 || since > PARTY.flagMs) return;
    const { still } = this.motion;
    const fall = still ? 0 : (1 - clamp(since / PARTY.dropMs, 0, 1) ** 2) * this.height * 0.9;
    const landed = since - PARTY.dropMs;
    const squash = still || landed < 0 || landed > 420 ? 0 : Math.cos(landed / 48) * Math.exp(-landed / 110) * 0.28;
    const fold = still ? 1 : 1 - easeOut(clamp((since - PARTY.flagMs + PARTY.foldMs) / PARTY.foldMs, 0, 1));
    if (fold <= 0.02) return;
    const wave = still ? 0 : Math.sin(this.now / 210) * 0.045;
    const scale = (this.height * (this.won.big ? 0.56 : 0.48)) / 125;
    this.put(ourFlagArt(this.state.settings.cloth, this.state.settings.sign), this.width * 0.53, this.height * GROUND - fall, scale * fold, frame, { stretch: 1 - squash, turn: wave, depth: this.unit * 0.25 });
  }

  /** Bits of paper in the air. Where each one is follows from the time, so there is nothing to keep. */
  private drawPaper(): void {
    const since = this.now - this.won.at;
    if (!this.won.party || this.motion.still || since < 0 || since > PARTY.paperMs) return;
    const { ctx } = this;
    const inks = [COLORS.blue, COLORS.yellow, COLORS.red, COLORS.green];
    const t = since / 1000;
    const unit = this.height / 400;
    const count = this.won.big ? PARTY.capitalPapers : PARTY.papers;
    ctx.globalAlpha = clamp((PARTY.paperMs - since) / 700, 0, 1);
    for (let i = 1; i <= count; i++) {
      const own = (salt: number): number => Math.abs(Math.sin(i * 12.9898 + salt) * 43758.5453) % 1;
      // Thrown up from the flag, then slowly down like paper does.
      const out = (1 - Math.exp(-t * 3)) * (own(1) - 0.5) * this.width * 0.62;
      const up = (1 - Math.exp(-t * 4.2)) * (0.45 + own(2) * 0.75) * this.height * 0.62;
      const down = t * t * (34 + own(3) * 40) * unit;
      const size = (10 + own(4) * 8) * unit;
      ctx.save();
      ctx.translate(this.width * 0.56 + out + Math.sin(t * 4 + i) * 9 * unit, this.height * (GROUND - 0.12) - up + down);
      ctx.rotate(own(5) * TAU + t * (own(6) - 0.5) * 7);
      ctx.scale(1, Math.cos(t * (4 + own(7) * 5) + i));
      ctx.fillStyle = inks[i % inks.length];
      ctx.fillRect(-size / 2, -size * 0.32, size, size * 0.64);
      ctx.restore();
    }
    ctx.globalAlpha = 1;
  }

  private drawGuy(frame: number): void {
    const since = this.now - this.lastBonk;
    const unit = this.guyUnit();
    let pose: GuyPose = 'idle';
    let stretch = 1;
    let x = this.guyX;
    if (since < 210 && this.punch < 0.5) {
      // Hammering: every click is one clear swing, back and forth, without the squash.
      pose = this.swing || since > 95 ? 'hit' : 'windup';
      stretch = 0.97;
    } else if (since < 95) {
      // Contact on the very first frame: squash, then spring back.
      pose = 'hit';
      stretch = 0.84 + 0.16 * (since / 95);
    } else if (since < 210) {
      pose = 'windup';
      stretch = 1.09 - 0.09 * ((since - 95) / 115);
    }
    const stay = 210;
    if (since < stay + 260) {
      const back = since < stay ? 0 : easeOut((since - stay) / 260);
      x = this.strikeX() + (this.guyX - this.strikeX()) * back;
    }
    this.drawFriend(unit, frame);
    const breathe = this.motion.still ? 0 : Math.sin(this.now / 420) * 0.012;
    // Nobody bonks right now, so there is time to hold up the rock.
    const joy = pose === 'idle' ? this.joy() : 0;
    if (joy > 0) pose = 'lift';
    const jump = joy * Math.abs(Math.sin(this.now / 170)) * unit * 0.22;
    this.put(guyArt(this.looks, pose, lookOf(this.state.levelId).space), x, this.height * GROUND - jump, unit / 100, frame, {
      stretch: pose === 'idle' ? 1 + breathe : stretch,
    });
  }

  /** Whoever lives there. On the last level that is one of your own. */
  private enemyArt(territory: Territory): Doodle {
    if (!levelOf(this.state).hands) return defenderArt(territory.id);
    const { stranger, generation, seed } = guardAt(this.state, territory.position);
    return guardArt(territory.id, looksOf(stranger ? 2 : generation, seed));
  }

  /** What they throw, in a bubble, so you can see it coming. */
  private drawHand(frame: number): void {
    const hand = enemyHand(this.state);
    if (!hand) return;
    const { ctx } = this;
    const { siege } = this.state.run;
    const wall = this.squad!.territory.capital;
    const size = this.enemyUnit() * 0.42;
    const x = wall ? this.wallPlace().left - size * 0.9 : this.width * 0.71 - size * 0.6;
    const y = this.height * GROUND - this.enemyUnit() * (wall ? 1.35 : 1.62) + (this.motion.still ? 0 : Math.sin(this.now / 420) * 3);
    ctx.fillStyle = COLORS.paper;
    ctx.strokeStyle = COLORS.red;
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.ellipse(x, y, size * 0.9, size * 0.84, 0, 0, TAU);
    ctx.fill();
    ctx.stroke();
    const tail = (wall ? 0.9 : 0.62) * size;
    for (const [dx, r] of [[tail, 5], [tail + 11, 3]]) { ctx.beginPath(); ctx.arc(x + dx, y + size * (0.86 + (dx - tail) * 0.018), r, 0, TAU); ctx.fill(); ctx.stroke(); }
    this.sprites.draw(ctx, handArt(hand), x, y, size / 58, frame, { turn: siege && !this.motion.still ? Math.sin(this.now / 130) * 0.1 : 0 });
  }

  private makeSquad(territory: Territory): Squad {
    const art = territory.id === INVADERS ? invaderArt() : this.enemyArt(territory.id === REBELS ? conquestOrder(this.state)[territory.position] : territory);
    const wide = (art.box[2] - art.box[0]) / 100;
    const count = territory.capital ? 0 : wide > 1.1 ? 3 : 5;
    const members = Array.from({ length: count }, (_, i) => ({
      x: i / (count - 1), row: (i * 2) % 3, phase: (i * 0.37) % 1,
    })).sort((a, b) => b.row - a.row);
    // They wait until the dust of the last wall has settled.
    return { territory, art, members, born: this.fall ? Math.max(this.now, this.fall.at + FALL.runMs) : this.now, leftAt: 0 };
  }

  /** Uninvited guests come first, unless a siege is on. */
  private lostWorld(): Territory | null {
    const { lost, siege, rebels, crushLeft } = this.state.run;
    if (crushLeft > 0 && rebels >= 0) return { ...conquestOrder(this.state)[rebels], id: REBELS, capital: false };
    if (lost < 0 || siege) return null;
    return { ...conquestOrder(this.state)[lost], id: INVADERS, capital: false, health: retakeHealth(this.state) };
  }

  private drawEnemies(frame: number): void {
    const target = this.lostWorld() ?? currentTarget(this.state);
    if (target && this.squad?.territory.id !== target.id) this.squad = this.makeSquad(target);
    if (!target) this.squad = null;
    this.leaving = this.leaving.filter((squad) => this.now - squad.leftAt < 2300);
    for (const squad of this.leaving) this.drawSquad(squad, frame);
    if (this.fall) this.drawFall(frame);
    if (!this.squad) return this.fall ? undefined : this.drawParty(frame);
    // Whoever lives here is behind the boxes right now.
    const hidden = this.raid !== null && this.raid.kind !== 'throw';
    if (this.squad.territory.capital) this.drawWall(this.squad.territory, frame);
    else if (!hidden) this.drawSquad(this.squad, frame);
    if (!hidden) this.drawHand(frame);
    // During a raid a click is for snacks.
    if (!this.state.run.siege && !this.raid) this.drawSpot(frame);
  }

  /** Everything is taken: the losers wave flags and join the party. */
  private drawParty(frame: number): void {
    const order = conquestOrder(this.state);
    const unit = this.enemyUnit();
    const { party, boss } = lookOf(this.state.levelId);
    const guests = [...party.map((i) => this.enemyArt(order[i])), boss()];
    guests.forEach((art, i) => {
      const hop = this.motion.still ? 0 : Math.abs(Math.sin(this.now / 260 + i * 1.3)) * unit * 0.16;
      const x = this.width * (0.66 + i * 0.1);
      const y = this.height * GROUND - hop;
      this.put(art, x, y, unit / 105, (frame + i) % WOBBLE_FRAMES, { flip: true });
      this.put(flagArt(), x + unit * 0.24, y - unit * 0.55, unit / 118, frame, { turn: this.motion.still ? 0 : Math.sin(this.now / 170 + i) * 0.25 });
    });
  }

  /** How much of them is done, from 0 to 1. */
  private beaten(territory: Territory): number {
    const { run } = this.state;
    if (territory.id === REBELS) return run.crushHits / levelOf(this.state).rebellions!.crushBonks;
    return (territory.id === INVADERS ? run.retakeDamage : run.territoryDamage) / territory.health;
  }

  private drawSquad(squad: Squad, frame: number): void {
    if (this.now < squad.born) return;
    const unit = this.enemyUnit();
    const groundY = this.height * GROUND;
    const gone = squad.leftAt > 0 ? (this.now - squad.leftAt) / 1000 : -1;
    const walkIn = this.motion.still ? 0 : 1 - easeOut((this.now - squad.born) / 900);
    const dizzy = gone >= 0 ? squad.members.length
      : Math.floor(this.beaten(squad.territory) * (squad.members.length + 0.5));
    const recoil = this.punch * Math.max(0, 1 - (this.now - this.lastBonk) / 140);
    squad.members.forEach((member, i) => {
      const order = squad.members.length - 1 - i;
      let x = this.width * (0.71 + 0.24 * member.x) + walkIn * this.width * 0.4;
      const lift = this.scene() ? 0 : member.row * unit * 0.24;
      const depth = member.row * unit * ROW_BACK;
      let y = groundY - lift;
      let turn = 0;
      const running = gone > 0.55;
      if (gone < 0) {
        if (!this.motion.still) y -= Math.abs(Math.sin(this.now / 300 + member.phase * TAU)) * unit * 0.03;
        const sinceMega = this.now - this.landed;
        if (!this.motion.still && sinceMega < COMBO.hopMs) y -= Math.sin((sinceMega / COMBO.hopMs) * Math.PI) * unit * (0.45 + member.phase * 0.35);
        if (order === 0) x += recoil * unit * 0.16;
        if (!this.motion.still) {
          // The one in front gets shoved, and whoever still stands steps up and swings back.
          const shove = 1 - (this.now - this.shovedAt) / CHARGE.shoveMs;
          if (order < 2 && shove > 0) x += shove * unit * 0.14;
          const turnOf = Math.floor(this.now / LUNGE.every) % squad.members.length;
          const step = (this.now % LUNGE.every) / LUNGE.ms;
          if (turnOf === order && order >= dizzy && step < 1 && walkIn < 0.02) {
            const out = Math.sin(step * Math.PI);
            x -= out * unit * LUNGE.far;
            y -= Math.sin(step * TAU) ** 2 * unit * 0.08;
            turn = -out * 0.2;
          }
        }
        if (order < dizzy) turn = this.motion.still ? 0.12 : Math.sin(this.now / 260 + member.phase * 9) * 0.13;
      } else if (running) {
        const t = gone - 0.55 + member.phase * 0.2;
        x += t * t * this.width * 0.42;
        y -= Math.abs(Math.sin(t * 13)) * unit * 0.12;
      }
      if (x > this.width + unit) return;
      const scale = (unit / 100) * (1 - member.row * 0.06);
      this.put(squad.art, x, y, scale, (frame + i) % WOBBLE_FRAMES, { fade: member.row, flip: !running, turn, depth, stride: this.motion.still ? 0 : Math.sin(this.now / (running ? 70 : 260) + member.phase * 9) * (running ? 1 : 0.3) });
      const [overX, overY] = this.scene()?.project(x, y - unit * 1.12, depth) ?? [x, y - unit * 1.12];
      if (squad.territory.id === REBELS && gone < 0) this.drawSign(overX, overY, unit, squad.territory.position + i, member.phase);
      if (gone >= 0) this.put(flagArt(), x + unit * 0.22, y - unit * 0.55, scale * 0.85, frame, { depth, turn: this.motion.still ? 0 : Math.sin(this.now / 90 + i) * 0.22 });
      if (order < dizzy || gone >= 0) this.drawDizzy(overX, overY, unit, member.phase);
    });
  }

  /** A tiny protest sign on a stick. */
  private drawSign(x: number, y: number, unit: number, which: number, phase: number): void {
    const { ctx } = this;
    const { signs } = levelOf(this.state).rebellions!;
    const text = signs[which % signs.length];
    const size = Math.max(10, unit * 0.15);
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate((this.motion.still ? 0 : Math.sin(this.now / 240 + phase * TAU)) * 0.09);
    ctx.font = fontNow(size);
    const width = ctx.measureText(text).width + size;
    ctx.fillStyle = '#ffe94d';
    ctx.strokeStyle = '#4a4a4f';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(0, unit * 0.45);
    ctx.stroke();
    ctx.fillRect(-width / 2, -size * 1.6, width, size * 1.7);
    ctx.strokeRect(-width / 2, -size * 1.6, width, size * 1.7);
    ctx.fillStyle = '#333';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(text, 0, -size * 0.72);
    ctx.restore();
  }

  private drawDizzy(x: number, y: number, unit: number, phase: number): void {
    for (let i = 0; i < 3; i++) {
      const angle = (this.motion.still ? 0 : this.now / 330) + (i / 3 + phase) * TAU;
      this.sprites.draw(this.ctx, starArt(), x + Math.cos(angle) * unit * 0.26, y + Math.sin(angle) * unit * 0.07, unit / 170, 0);
    }
  }

  private drawWall(territory: Territory, frame: number): void {
    const { ctx } = this;
    const { run } = this.state;
    const { x, left, scale } = this.wallPlace();
    const groundY = this.height * GROUND;
    const rise = this.motion.still ? 1 : easeOut((this.now - (this.squad?.born ?? 0)) / 700);
    const share = run.siege ? clamp(run.siege.damage / run.wall, 0, 1) : 0;
    const jolt = run.siege ? Math.max(0, 1 - (this.now - this.lastBonk) / 120) * 4 * this.punch : 0;
    const wallY = groundY + (1 - rise) * WALL_HEIGHT * scale;

    // The ruler peeks over the top. For the last one that is Emperor Gregory himself.
    const ruler = this.ruler(territory);
    const peek = this.motion.still ? 0 : Math.sin(this.now / 700) * 5;
    this.put(ruler.art, x + jolt, wallY - ruler.feet * scale + peek * scale, scale * RULER_SIZE, frame, { flip: true });
    ctx.save();
    ctx.beginPath();
    ctx.rect(0, 0, this.width, groundY + 2);
    ctx.clip();
    this.put(wallArt(territory.id), x + jolt, wallY, scale, frame);
    ctx.restore();
    this.drawCracks(x + jolt, scale, share, territory.position);
    this.drawGags(territory.id, x + jolt, scale, share, frame);

    if (!run.siege) {
      // Siege Camp: stickmen with spoons.
      for (let i = 0; i < 2; i++) {
        const chip = this.motion.still ? 0 : Math.max(0, Math.sin(this.now / 170 + i * 2.4)) * 0.14;
        this.put(spoonGuyArt(), left - (16 + i * 40) * scale, groundY + (this.scene() ? 0 : i * 3), scale * 0.52, (frame + i) % WOBBLE_FRAMES, { turn: chip, depth: -i * 20 * scale });
      }
      return;
    }
    this.drawSpot(frame);
  }

  /** Down it goes, with everything that was stuck to it, and the ruler rides on top. */
  private drawFall(frame: number): void {
    const { territory, ruler, at, x, scale } = this.fall!;
    const ms = this.now - at;
    if (ms >= FALL.endMs || this.motion.still) {
      this.fall = null;
      return;
    }
    const { ctx } = this;
    const groundY = this.height * GROUND;
    const share = gone(ms);
    const sunk = share * (WALL_HEIGHT + 40) * scale;
    const top = ruler.feet * scale;
    const landed = sunk >= top;
    if (!landed) this.put(ruler.art, x, groundY - top + sunk, scale * RULER_SIZE, frame, { flip: true, turn: Math.sin(ms / 60) * 0.12 });
    if (share < 1) {
      ctx.save();
      ctx.beginPath();
      ctx.rect(0, 0, this.width, groundY + 2);
      ctx.clip();
      this.put(wallArt(territory.id), x + Math.sin(ms / 24) * 2.5 * scale * (1 - share), groundY + sunk, scale, frame, { turn: share * FALL.lean });
      ctx.restore();
    }
    for (let i = 0; i < FALL.stones + FALL.gags; i++) {
      const stone = stoneAt(i + 1, ms, WALL_WIDTH, WALL_HEIGHT);
      if (!stone) continue;
      const art = i < FALL.stones ? rubbleArt(territory.id, i) : gagArt(territory.id);
      const depth = stone.near * scale;
      this.put(art, x + stone.x * scale, groundY - (stone.y + 7) * scale + (this.scene() ? 0 : depth * 0.12), stone.size * scale, (frame + i) % WOBBLE_FRAMES, { turn: stone.turn, depth });
    }
    if (landed) this.drawLoser(ruler.art, x, scale, ms, frame);
    if (!this.fall!.dusty && share > 0.35) {
      this.fall!.dusty = true;
      this.crashed = this.now;
      for (const side of [-1.5, -1, 1, 1.5]) this.add({ kind: 'poof', x: x + side * 46 * scale, y: groundY - 4 * scale, vx: side * 60, vy: -14, size: 40 * scale, turn: 0, life: 700 });
    }
  }

  /** The ruler without a wall: dizzy, then a white flag, then gone. */
  private drawLoser(art: Doodle, x: number, scale: number, ms: number, frame: number): void {
    const size = scale * RULER_SIZE;
    const running = Math.max(0, ms - FALL.runMs) / 1000;
    const atX = x + running * running * this.width * 0.55;
    const landedMs = ms - FALL.shiverMs - FALL.dropMs;
    const hop = running > 0 ? Math.abs(Math.sin(running * 13)) * 12 : Math.max(0, Math.sin(clamp(landedMs / 260, 0, 1) * Math.PI)) * 16;
    const y = this.height * GROUND - hop * size;
    const squash = landedMs < 0 || landedMs > 420 ? 0 : Math.cos(landedMs / 48) * Math.exp(-landedMs / 110) * 0.22;
    const depth = 14 * scale;
    this.put(art, atX, y, size, frame, { flip: running === 0, turn: running > 0 ? 0 : Math.sin(ms / 230) * 0.09, stretch: 1 - squash, depth, stride: running > 0 ? Math.sin(this.now / 70) : 0 });
    this.put(flagArt(), atX + 26 * size, y - 55 * size, size * 0.9, frame, { depth, turn: Math.sin(this.now / 90) * 0.22 });
    const [overX, overY] = this.scene()?.project(atX, y + art.box[1] * size, depth) ?? [atX, y + art.box[1] * size];
    this.drawDizzy(overX, overY, 100 * size, 0);
  }

  private drawSpot(frame: number): void {
    const { ctx } = this;
    const weak = this.weakSpot();
    if (!weak) return;
    const pulse = this.motion.still ? 1 : 1 + Math.sin(this.now / 190) * 0.07;
    ctx.save();
    ctx.translate(weak.x, weak.y);
    ctx.scale(pulse, pulse);
    // Clean paper all around it, because some walls are red and yellow too.
    ctx.fillStyle = COLORS.paper;
    ctx.beginPath();
    ctx.arc(0, 0, weak.radius + 7, 0, TAU);
    ctx.fill();
    ctx.fillStyle = COLORS.yellow;
    ctx.beginPath();
    ctx.arc(0, 0, weak.radius * 0.58, 0, TAU);
    ctx.fill();
    ctx.strokeStyle = COLORS.red;
    ctx.lineWidth = 3;
    for (const ring of [1, 0.58]) {
      ctx.beginPath();
      ctx.arc(0, 0, weak.radius * ring, frame, frame + TAU * 0.97);
      ctx.stroke();
    }
    if (matchMedia('(hover: hover)').matches) this.text(weak.key, 0, 1, weak.radius * 0.85, COLORS.red, 0);
    ctx.restore();
  }

  private drawCracks(x: number, scale: number, share: number, seed: number): void {
    const { ctx } = this;
    const count = Math.floor(share * 5);
    ctx.strokeStyle = COLORS.gray;
    ctx.lineWidth = 2.4;
    ctx.lineJoin = 'round';
    for (let i = 0; i < count; i++) {
      const spread = (salt: number): number => Math.abs(Math.sin((i + 1) * 78.233 + salt * 3.7 + seed) * 43758.5453) % 1;
      let atX = x + (spread(1) - 0.5) * WALL_WIDTH * 0.8 * scale;
      let atY = this.height * GROUND - (0.2 + spread(2) * 0.6) * WALL_HEIGHT * scale;
      ctx.beginPath();
      ctx.moveTo(atX, atY);
      for (let step = 0; step < 4; step++) {
        atX += (spread(step + 3) - 0.5) * 34 * scale;
        atY += spread(step + 8) * 17 * scale;
        ctx.lineTo(atX, atY);
      }
      ctx.stroke();
    }
  }

  /** Bites, band-aids, pandas: the more broken the wall, the sillier it looks. */
  private drawGags(id: string, x: number, scale: number, share: number, frame: number): void {
    const count = Math.floor(share * GAG_SPOTS.length);
    for (let i = 0; i < count; i++) {
      const [across, up] = GAG_SPOTS[i];
      this.put(gagArt(id), x + across * WALL_WIDTH * scale, this.height * GROUND - up * WALL_HEIGHT * scale, scale * 0.95, (frame + i) % WOBBLE_FRAMES, { flip: across > 0, turn: across * 0.5, depth: -30 * scale });
    }
  }

  private drawStampede(frame: number): void {
    const t = (this.now - this.stampede) / 1700;
    if (this.motion.still) return;
    const unit = Math.max(this.unit, this.height * 0.2);
    for (let i = 0; i < 4; i++) {
      const x = -unit + t * (this.width + unit * 5) - i * unit * 0.95;
      const y = this.height * GROUND - Math.abs(Math.sin(t * 24 + i)) * unit * 0.13 + (this.scene() ? 0 : (i % 2) * 5);
      this.put(weaponArt('earth', ELEPHANT, 'troop'), x, y, unit / 100, (frame + i) % WOBBLE_FRAMES, { depth: -(i % 2) * unit * 0.4 });
    }
  }

  private drawShots(frame: number): void {
    const { ground, air } = this.army;
    const count = ground.length + air.length;
    const hasTarget = this.squad !== null && (!this.squad.territory.capital || this.state.run.siege !== null);
    if (!this.motion.still && count > 0 && hasTarget && this.now >= this.nextShot && might(this.state) > 0) {
      this.nextShot = this.now + clamp(1100 / Math.sqrt(count), 90, 900) * random(0.7, 1.3);
      const slot = [...ground, ...air][Math.floor(Math.random() * count)];
      const { levelId } = this.state;
      const { flies } = lookOf(levelId).weapons[slot.weapon];
      const art = isGolden(this.state, slot.weapon) ? goldenArt(levelId, slot.weapon, 'shot') : projectileArt(levelId, slot.weapon);
      // Small things fly at the size of the hand that threw them, big ones shrink on the way.
      const long = Math.max(art.box[2] - art.box[0], art.box[3] - art.box[1]);
      const lift = flies ? 1.65 + slot.y : 0.7 + slot.y;
      this.shots.push({
        art, size: (this.unit / 100) * (long > 100 ? 0.6 : long > 24 ? 0.7 : 0.9), straight: lookOf(levelId).straight.has(slot.weapon),
        x: Math.max(0, this.guyX - this.guyUnit() * 0.42 - slot.x * this.unit), y: this.height * GROUND - lift * this.unit,
        toX: this.width * random(0.71, 0.9), toY: this.height * GROUND - this.enemyUnit() * random(0.3, 0.8),
        born: this.now, life: random(480, 680),
      });
    }
    this.shots = this.shots.filter((shot) => {
      const t = (this.now - shot.born) / shot.life;
      if (t < 0) return true;
      if (t >= 1) {
        if (shot.big) {
          this.add({ kind: 'burst', x: shot.toX, y: shot.toY, vx: 0, vy: 0, size: this.enemyUnit() * 0.9, turn: random(0, 1), life: 220 });
          this.addStars(shot.toX, shot.toY, shot.mega ? 12 : 5);
          if (shot.mega) {
            this.landed = this.now;
            // Dust rolls away to both sides.
            for (const side of [-1, 1]) this.add({ kind: 'poof', x: shot.toX + side * this.enemyUnit() * 0.5, y: this.height * GROUND - this.enemyUnit() * 0.12, vx: side * 90, vy: -14, size: this.enemyUnit() * 0.34, turn: 0, life: 650 });
          }
        } else this.add({ kind: 'star', x: shot.toX, y: shot.toY, vx: 0, vy: -30, size: 9, turn: random(0, TAU), life: 220 });
        return false;
      }
      const x = shot.x + (shot.toX - shot.x) * t;
      const y = shot.y + (shot.toY - shot.y) * t - (shot.straight ? 0 : Math.sin(t * Math.PI) * this.height * 0.2);
      this.put(shot.art, x, y, shot.size, frame, { turn: shot.straight ? Math.atan2(shot.toY - shot.y, shot.toX - shot.x) : t * 5 });
      return true;
    });
  }

  private drawDrop(frame: number): void {
    const place = this.dropPlace();
    if (!place) return;
    const { drop } = this.state.run;
    const { ctx } = this;
    ctx.globalAlpha = 0.45;
    ctx.fillStyle = COLORS.yellow;
    ctx.beginPath();
    ctx.arc(place.x, place.y, place.radius * 0.95, 0, TAU);
    if (this.scene()) {
      // The model is behind this canvas, so only a ring.
      ctx.globalAlpha = 0.9;
      ctx.strokeStyle = COLORS.yellow;
      ctx.lineWidth = 4;
      ctx.stroke();
    } else ctx.fill();
    ctx.globalAlpha = 1;
    const sway = this.motion.still ? 0 : Math.sin(this.now / 480) * 0.12;
    if (drop!.goose) this.put(gooseArt(), place.x, place.y + 42 * place.scale, place.scale, frame, { flip: place.flip, turn: sway * 0.5 });
    else this.put(crateArt(), place.x, place.y + 42 * place.scale, place.scale, frame, { turn: sway });
  }

  /** How many bonks in a row, over Guy's head, with a ring that fills up. */
  private drawCombo(): void {
    const { run: { combo, comboLeft } } = this.state;
    const { every, showFrom, keepSeconds } = RULES.combo;
    if (combo < showFrom || comboLeft <= 0) return;
    const { ctx } = this;
    const share = combo / every;
    const radius = clamp(this.height * COMBO.radius, 17, 38) * (0.85 + 0.35 * share);
    // Out of the way of whatever Guy does with his arms, and never off the page.
    const x = this.strikeX() - this.guyUnit() * 0.42;
    const y = Math.max(radius + 6, this.height * GROUND - this.guyUnit() * COMBO.above - radius);
    const color = share >= COMBO.closeFrom ? COLORS.red : COLORS.blue;
    ctx.save();
    ctx.globalAlpha = Math.min(1, (comboLeft / keepSeconds) * 2.5);
    ctx.lineWidth = radius * 0.2;
    ctx.beginPath();
    ctx.arc(x, y, radius, 0, TAU);
    ctx.fillStyle = COLORS.paper;
    ctx.fill();
    ctx.strokeStyle = COLORS.faint;
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(x, y, radius, -TAU / 4, TAU * (share - 0.25));
    ctx.strokeStyle = color;
    ctx.stroke();
    ctx.restore();
    this.text(String(combo), x, y + radius * 0.04, radius * 1.02, color, 0);
  }

  /** The biggest rock around comes down on whoever is in front. */
  private megaBonk(damage: number): void {
    if (!this.unit) return;
    const now = performance.now();
    const [toX, toY] = [this.width * 0.8, this.height * GROUND - this.enemyUnit() * 0.55];
    // No smaller words on top of this one.
    this.lastWord = now + 1000;
    this.effects = this.effects.filter((effect) => effect.kind !== 'word');
    const art = weaponArt(this.state.levelId, 0, 'item');
    const [left, top, right, bottom] = art.box;
    if (!this.motion.still) {
      this.shots.push({
        art, size: (this.height * COMBO.rock) / Math.max(right - left, bottom - top), straight: false, big: true, mega: true,
        x: this.guyX, y: -this.height * 0.1, toX, toY, born: now, life: COMBO.fallMs,
      });
    }
    this.add({ kind: 'word', text: 'MEGA BONK!', x: this.width * COMBO.wordX, y: this.height * COMBO.wordY, vx: 0, vy: -12, size: clamp(this.height * 0.15, 34, 84), turn: -0.07, life: 1300, color: COLORS.red });
    this.add({ kind: 'number', text: `${format(damage, this.state.settings.numberStyle)} damage`, x: this.width * COMBO.wordX, y: this.height * COMBO.wordY + clamp(this.height * 0.12, 30, 64), vx: 0, vy: -12, size: clamp(this.height * 0.07, 20, 36), turn: 0, life: 1300, color: COLORS.red });
  }

  private drawEffects(frame: number, dt: number): void {
    const { ctx } = this;
    this.effects = this.effects.filter((effect) => {
      const age = this.now - effect.born;
      const t = age / effect.life;
      if (t >= 1) return false;
      effect.x += effect.vx * dt;
      effect.y += effect.vy * dt;
      if (effect.kind === 'star') effect.vy += 520 * dt;
      const fade = t < 0.6 ? 1 : 1 - (t - 0.6) / 0.4;
      if (effect.kind === 'star') {
        ctx.globalAlpha = fade;
        this.sprites.draw(ctx, starArt(), effect.x, effect.y, effect.size / 12, frame, { turn: effect.turn + t * 3 });
      } else if (effect.kind === 'burst') {
        ctx.globalAlpha = 1 - t * 0.6;
        this.sprites.draw(ctx, burstArt(), effect.x, effect.y, (effect.size / 90) * (0.75 + 0.35 * t), frame, { turn: effect.turn });
      } else if (effect.kind === 'poof') {
        ctx.globalAlpha = fade;
        this.sprites.draw(ctx, poofArt(), effect.x, effect.y, (effect.size / 100) * (0.5 + 0.7 * easeOut(t * 2.5)), frame);
      } else {
        ctx.globalAlpha = fade;
        const pop = effect.kind === 'word' && age < 90 && !this.motion.still ? 1.35 - 0.35 * (age / 90) : 1;
        this.text(effect.text!, effect.x, effect.y, effect.size * pop, effect.color!, effect.turn);
      }
      ctx.globalAlpha = 1;
      return true;
    });
  }

  private text(text: string, x: number, y: number, size: number, color: string, turn: number): void {
    const { ctx } = this;
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(turn);
    ctx.font = fontNow(size);
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.lineJoin = 'round';
    ctx.lineWidth = size * 0.24;
    ctx.strokeStyle = COLORS.paper;
    ctx.strokeText(text, 0, 0);
    ctx.fillStyle = color;
    ctx.fillText(text, 0, 0);
    ctx.restore();
  }
}
