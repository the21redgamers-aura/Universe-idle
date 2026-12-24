/** What every part of the screen gets to work with. */
import type { Game } from '../game.ts';
import type { Sound } from './sound.ts';

export type TabId = 'army' | 'captains' | 'extra' | 'scrapbook' | 'map' | 'legends' | 'more';

export interface Ui {
  game: Game;
  sound: Sound;
  /** Redraw every number right now, for example after a click. */
  refresh(): void;
  openTab(tab: TabId): void;
  currentTab(): TabId;
  /** A short message on the battlefield. It goes away by itself. */
  say(text: string, kind?: 'good' | 'bad'): void;
  /** The fight on the whole screen, and back. */
  toggleFight(): void;
  fightIsBig(): boolean;
  confirmRetire(): void;
  /** Where to? Shows every level you can visit. */
  openTravel(): void;
  /** One last round with whoever ran this level. */
  openShowdown(): void;
  /** Look through the Telescope: the zoom out from this page to the next level. */
  lookUp(): void;
  /** Somebody wrote. */
  openLetter(): void;
  openPostcard(i: number): void;
  /** The machine and its parts. */
  openGarage(): void;
  /** One of three things from the capital you just took. */
  openSouvenirs(): void;
  /** The last level is done: rule it, free it, or turn the page. */
  decide(): void;
}

export interface Part {
  root: HTMLElement;
  update(): void;
}
