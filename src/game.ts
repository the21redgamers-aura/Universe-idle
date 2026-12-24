/** Runs the engine in a browser: the loop, saving, time away, and only one open tab at a time. */
import { RULES } from './data/rules.ts';
import { prestige } from './engine/actions.ts';
import type { EventSink, GameEvent } from './engine/events.ts';
import { catchUp, type AwayReport } from './engine/offline.ts';
import { rngFor, type Rng } from './engine/rng.ts';
import { fromCode, SaveFolder, toCode, type KeyValueStore, type SaveInfo } from './engine/save.ts';
import { newGame, type GameState } from './engine/state.ts';
import { tick } from './engine/tick.ts';

const TAB_KEY = 'one-guy-one-rock/open-tab';
const STEP = 1 / RULES.ticksPerSecond;
/** A longer gap than this between frames means the tab slept, so it counts as time away. */
const SLEEP_SECONDS = 1.5;

export type Notice = 'blocked' | 'full' | 'usedOlderSave' | 'allSavesBroken' | 'otherTab';

function browserStorage(): Storage | null {
  try {
    const probe = 'one-guy-one-rock/probe';
    localStorage.setItem(probe, '1');
    localStorage.removeItem(probe);
    return localStorage;
  } catch {
    return null;
  }
}

function randomSeed(): number {
  return Math.floor(Math.random() * 2 ** 31);
}

export class Game {
  state: GameState;
  rng: Rng;
  readonly notices = new Set<Notice>();
  /** Set after being away for a minute or more, until the player closes the War Report. */
  awayReport: AwayReport | null = null;
  /** True once another tab took over. This one stops playing and saving. */
  handedOver = false;

  private readonly store: KeyValueStore | null = browserStorage();
  private readonly folder: SaveFolder | null = this.store ? new SaveFolder(this.store) : null;
  private readonly tabId = `${Date.now()}-${randomSeed()}`;
  private readonly listeners: EventSink[] = [];
  private lastFrame = Date.now();
  private lastSave = Date.now();
  private leftover = 0;

  constructor() {
    const loaded = this.folder?.load() ?? { state: null, failed: 0 };
    if (!this.folder) this.notices.add('blocked');
    if (loaded.failed > 0) this.notices.add(loaded.state ? 'usedOlderSave' : 'allSavesBroken');
    this.state = loaded.state ?? newGame(randomSeed(), Date.now());
    this.rng = rngFor(this.state);
    if (loaded.state) this.returnFrom((Date.now() - loaded.state.savedAt) / 1000);
    this.claimTab();
    document.addEventListener('visibilitychange', () => {
      if (document.hidden) this.save();
    });
    window.addEventListener('pagehide', () => this.save());
  }

  readonly emit: EventSink = (event: GameEvent) => {
    for (const listener of this.listeners) listener(event);
  };

  onEvent(listener: EventSink): void {
    this.listeners.push(listener);
  }

  /** Call once per drawn frame. */
  frame(): void {
    const now = Date.now();
    // A clock that jumps back counts as no time.
    const elapsed = Math.max(0, (now - this.lastFrame) / 1000);
    this.lastFrame = now;
    if (this.handedOver) return;
    if (elapsed > SLEEP_SECONDS) {
      this.returnFrom(elapsed);
    } else {
      this.leftover += elapsed;
      while (this.leftover >= STEP) {
        this.leftover -= STEP;
        tick(this.state, STEP, this.rng, { emit: this.emit });
      }
    }
    if (now - this.lastSave >= RULES.save.everySeconds * 1000 || now < this.lastSave) this.save();
  }

  private returnFrom(seconds: number): void {
    const report = catchUp(this.state, seconds);
    if (report.secondsAway >= RULES.offline.reportAfterSeconds) this.awayReport = report;
  }

  // -------------------------------------------------------------- saving

  save(kind: 'auto' | 'prestige' | 'keep' = 'auto'): boolean {
    if (!this.folder || this.handedOver) return false;
    this.lastSave = Date.now();
    try {
      this.folder.save(this.state, this.lastSave, kind);
      this.notices.delete('full');
      return true;
    } catch {
      this.notices.add('full');
      return false;
    }
  }

  retire(start: string): number {
    this.save('prestige');
    const medals = prestige(this.state, start, this.rng);
    this.save();
    return medals;
  }

  backupCode(): string {
    this.state.savedAt = Date.now();
    return toCode(this.state);
  }

  saves(): SaveInfo[] {
    return this.folder?.list() ?? [];
  }

  openSave(key: string): GameState | null {
    return this.folder?.open(key) ?? null;
  }

  readCode(code: string): GameState {
    return fromCode(code);
  }

  /** Swap in another game. The current one is kept as a backup first. */
  restore(state: GameState): void {
    this.save('keep');
    this.replace(state);
    this.returnFrom((Date.now() - state.savedAt) / 1000);
    this.save();
  }

  /** Start over from one Guy and one rock. One backup of the old game stays. */
  erase(): void {
    this.folder?.erase(this.state, Date.now());
    const { settings } = this.state;
    this.replace(newGame(randomSeed(), Date.now()));
    this.state.settings = settings;
    this.save();
  }

  private replace(state: GameState): void {
    this.state = state;
    this.rng = rngFor(state);
    this.leftover = 0;
    this.awayReport = null;
    this.lastFrame = Date.now();
  }

  // -------------------------------------------------------------- one tab at a time

  private claimTab(): void {
    if (!this.store) return;
    try {
      this.store.setItem(TAB_KEY, this.tabId);
    } catch {
      return;
    }
    window.addEventListener('storage', (event) => {
      if (event.key !== TAB_KEY || event.newValue === null || event.newValue === this.tabId) return;
      this.handedOver = true;
      this.notices.add('otherTab');
    });
  }
}
