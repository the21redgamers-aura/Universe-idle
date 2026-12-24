/** What every part of the screen gets to work with. */
import type { Game } from '../game.ts';
import type { Sound } from './sound.ts';

export type TabId = 'army' | 'map' | 'legends' | 'more';

export interface Ui {
  game: Game;
  sound: Sound;
  /** Redraw every number right now, for example after a click. */
  refresh(): void;
  openTab(tab: TabId): void;
  currentTab(): TabId;
  /** A short message on the battlefield. It goes away by itself. */
  say(text: string, kind?: 'good' | 'bad'): void;
  confirmRetire(): void;
}

export interface Part {
  root: HTMLElement;
  update(): void;
}
