/** Little things on the maps: click one and it is yours. The list is in data/secrets.ts. */
import { SECRETS, SECRET_LOOT, type SecretDef } from '../data/secrets.ts';
import { gainLoot } from './actions.ts';
import { ignoreEvents, type EventSink } from './events.ts';
import { might } from './formulas.ts';
import type { GameState } from './state.ts';

export const secretsHere = (levelId: string): SecretDef[] => SECRETS.filter(({ level }) => level === levelId);
export const secretsFound = (state: GameState, levelId: string): number => secretsHere(levelId).filter(({ id }) => state.secrets.includes(id)).length;

/** Loot for the first time you find it, nothing after that. */
export function findSecret(state: GameState, id: string, emit: EventSink = ignoreEvents): number {
  if (state.secrets.includes(id) || !secretsHere(state.levelId).some((one) => one.id === id)) return 0;
  state.secrets.push(id);
  state.stats.secretsFound = state.secrets.length;
  const loot = SECRET_LOOT * might(state);
  gainLoot(state, loot);
  emit({ type: 'secretFound', id, loot });
  return loot;
}
