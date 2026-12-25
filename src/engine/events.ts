import type { DropPrize, UnlockId } from './state.ts';

/** Things that happened, for the screen, the sounds, the War Report and the simulator. */
export type GameEvent =
  | { type: 'captured'; position: number; capital: boolean; how: 'army' | 'siege' | 'nuke' }
  | { type: 'siegeStarted'; auto: boolean }
  | { type: 'siegeLost'; share: number }
  | { type: 'trampled' }
  | { type: 'strike'; does: 'hit' | 'loot' | 'moves' | 'bonk'; amount: number; big: boolean }
  | { type: 'built'; piece: number }
  | { type: 'fired' }
  /** The last Guy on this level gives you one. */
  | { type: 'highFive'; loot: number }
  | { type: 'megaBonk'; damage: number }
  /** The thing in front of a place went off. */
  | { type: 'stunt'; id: string; first: boolean; damage: number; perfect: boolean }
  | { type: 'golden'; weapon: number }
  | { type: 'bought'; weapon: number; count: number; /** Nobody in the family ever had one. */ first: boolean; by: 'player' | 'captain' }
  | { type: 'upgraded'; id: string; /** A captain nobody in the family ever hired. */ newFace: boolean; by: 'player' | 'quartermaster' }
  | { type: 'dropAppeared'; goose: boolean }
  | { type: 'chanceHit'; share: number; capital: boolean }
  | { type: 'moveUsed'; move: number; power: number }
  | { type: 'dropMissed' }
  | { type: 'dropClaimed'; prize: DropPrize; goose: boolean; loot: number; seconds: number }
  | { type: 'achieved'; id: string }
  | { type: 'landingWarning'; position: number }
  | { type: 'landingBlocked'; position: number; loot: number; bonked: boolean }
  | { type: 'rebellion'; position: number }
  | { type: 'rebellionOver'; position: number; how: 'crushed' | 'bribed' | 'ignored'; loot: number }
  | { type: 'crushFailed' }
  | { type: 'dareOffered' }
  | { type: 'letterCame' }
  | { type: 'dareOver'; id: string; won: boolean }
  | { type: 'scoutCame' }
  | { type: 'scoutLeft' }
  | { type: 'saucerDown'; left: number; scout: boolean }
  | { type: 'scoutSentHome'; loot: number }
  | { type: 'worldLost'; position: number }
  | { type: 'worldRetaken'; position: number }
  | { type: 'friendJoined'; friend: number }
  | { type: 'relicFound'; relic: number }
  | { type: 'hatFound'; id: string }
  | { type: 'secretFound'; id: string; loot: number }
  | { type: 'stickerFound'; id: string }
  | { type: 'studied'; topic: string }
  | { type: 'challengeWon'; id: string; loot: number }
  | { type: 'unlocked'; id: UnlockId };

export type EventSink = (event: GameEvent) => void;

export const ignoreEvents: EventSink = () => {};
