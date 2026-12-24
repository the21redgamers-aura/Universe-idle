/** Texts about the machine in the Garage. */
import { GARAGE, PARTS } from '../data/garage.ts';
import type { PartDef } from '../data/types.ts';
import { bonkValue, conquestMult, lootPerSec } from '../engine/formulas.ts';
import { bodyMult, fitted, partCost, partLevel, strikeEvery, strikeWorth } from '../engine/garage.ts';
import { formatPercent } from '../engine/num.ts';
import type { GameState } from '../engine/state.ts';
import { number } from './words.ts';

const HELPS = { loot: 'loot', fight: 'damage', bonk: 'for every bonk', raid: 'from raids', drops: 'supply drops', chance: 'open spots', moves: 'faster Moves', refill: 'faster pantry', engine: 'engine speed' };
const ENGINE_WORDS: Record<string, string> = { hamster: 'Hamster', kettle: 'Steam', rubber: 'Rubber', honker: 'Goose', toaster: 'Toaster' };

/** "The Goose Bathtub", with whatever is bolted to it. */
export function machineName(state: GameState): string {
  return `The ${ENGINE_WORDS[state.garage.engine]} ${fitted(state, 'body').name}`;
}

const seconds = (value: number): string => `${Number(value.toFixed(1))} s`;

/** What a part does at a level, in one short line. */
export function partLine({ slot, helps, per = 0, every = [0, 0], power = 1, bigEvery, does, worth = 0, siege }: PartDef, level: number): string {
  if (slot === 'body') return `+${formatPercent(per * level)} ${HELPS[helps!]}`;
  if (slot === 'engine') {
    const speed = 1 + GARAGE.engineGrowth * (level - 1);
    const [low, high] = every.map((value) => value / speed);
    return `Every ${low === high ? seconds(low) : `${seconds(low)} to ${seconds(high)}`}${bigEvery ? ', every 4th is huge' : power === 1 ? '' : `, ${power}x strong`}`;
  }
  const much = Number((worth * (1 + GARAGE.toolGrowth * (level - 1))).toFixed(2));
  if (does === 'hit') return `Hits like ${much} s of your army${siege ? `, ${siege}x in a siege` : ''}`;
  if (does === 'loot') return `Finds ${much} s of loot`;
  if (does === 'moves') return `Moves rest ${much} s less`;
  return `Hits like ${much} bonks`;
}

/** What one strike of the machine does right now. */
export function strikeLine(state: GameState): string {
  const { does } = fitted(state, 'tool');
  const [low, high] = strikeEvery(state);
  const worth = strikeWorth(state);
  const what = does === 'moves' ? `takes <b>${seconds(worth)}</b> off the rest of every Move`
    : does === 'loot' ? `finds <b>${number(state, worth * lootPerSec(state))}</b> loot`
      : `hits for <b>${number(state, worth * (does === 'bonk' ? bonkValue(state) : lootPerSec(state)) * conquestMult(state))}</b> damage`;
  return `Every ${low === high ? seconds(low) : `${seconds(low)} to ${seconds(high)}`} it ${what}.`;
}

/** Something can be bought right now. Used for the dot on the button. */
export function garageHasWork(state: GameState): boolean {
  const { garage } = state;
  if (!garage.built) return true;
  return PARTS.some((part) => {
    const cost = partCost(state, part.id);
    return cost !== null && garage.scrap >= cost && (partLevel(state, part.id) === 0 || garage[part.slot] === part.id);
  });
}

/** For the hover card of the button. */
export function garageLines(state: GameState): string[] {
  if (!state.garage.built) return ['Build a machine that rolls along with the army and hits things by itself.'];
  const loot = bodyMult(state, 'loot');
  return [`<b>${machineName(state)}</b>`, strikeLine(state), ...(loot > 1 ? [`${formatPercent(loot - 1)} more loot from the cart.`] : []), `${state.garage.scrap} scrap to spend.`];
}
