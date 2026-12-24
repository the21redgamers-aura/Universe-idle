import type { PartDef } from './types.ts';

/**
 * The Garage: a machine out of a body, an engine and a tool. It rides along on every level and through every
 * retirement. The engine decides how often it does something, the tool decides what, the body helps all the time.
 */
export const GARAGE = {
  scrap: { place: 1, capital: 4, dare: 3, lunch: 1, raidPointsPerPiece: 12, /** For places taken before there was a Garage. */ head: 60 },
  /** Places taken in the first run before the door opens: just before the first really long wall. */
  fromTaken: 6,
  topLevel: 10,
  /** Pieces of scrap for the next level: this, plus a bit more every level. */
  levelCost: 3,
  levelCostMore: 2,
  /** A tool does this much more for every level after the first. */
  toolGrowth: 0.25,
  /** An engine is this much faster for every level after the first. */
  engineGrowth: 0.05,
} as const;

export const PARTS: PartDef[] = [
  { id: 'cart', slot: 'body', name: 'Shopping Cart', cost: 0, text: 'One wheel wants to go somewhere else.', helps: 'loot', per: 0.03 },
  { id: 'tub', slot: 'body', name: 'Bathtub', cost: 10, text: 'Seats one, or nine ducks.', helps: 'raid', per: 0.1 },
  { id: 'couch', slot: 'body', name: 'Couch', cost: 25, text: 'The army fights for the good seat.', helps: 'fight', per: 0.04 },
  { id: 'piano', slot: 'body', name: 'Grand Piano', cost: 50, text: 'Every bump is a new song.', helps: 'bonk', per: 0.12 },
  { id: 'sled', slot: 'body', name: 'Rocket Sled', cost: 90, text: 'There is a manual. It is on fire.', helps: 'engine', per: 0.06 },

  { id: 'hamster', slot: 'engine', name: 'Hamster Wheel', cost: 0, text: 'Runs on sunflower seeds and praise.', every: [12, 12], power: 1 },
  { id: 'kettle', slot: 'engine', name: 'Steam Kettle', cost: 10, text: 'Slow and mighty. Also makes tea.', every: [20, 20], power: 2 },
  { id: 'rubber', slot: 'engine', name: 'Rubber Bands', cost: 25, text: 'Quick little hits. Do not stand behind it.', every: [6, 6], power: 0.64 },
  { id: 'honker', slot: 'engine', name: 'Goose', cost: 50, text: 'Goes whenever it wants. Nobody argues.', every: [4, 20], power: 1.42 },
  { id: 'toaster', slot: 'engine', name: 'Six Toasters', cost: 90, text: 'Every fourth time all of them pop at once.', every: [12, 12], power: 1, bigEvery: 4, bigPower: 3.2 },

  { id: 'boot', slot: 'tool', name: 'Giant Boot', cost: 0, text: 'Size 94, left foot.', does: 'hit', worth: 1 },
  { id: 'spoon', slot: 'tool', name: 'Pie Catapult', cost: 10, text: 'Twice as strong against walls. Walls hate pie.', does: 'hit', worth: 1.05, siege: 2 },
  { id: 'vacuum', slot: 'tool', name: 'Loot Vacuum', cost: 25, text: 'Finds loot under every couch on the planet.', does: 'loot', worth: 2 },
  { id: 'megaphone', slot: 'tool', name: 'Megaphone', cost: 50, text: 'Wakes up your Moves. And the neighbors.', does: 'moves', worth: 3 },
  { id: 'glove', slot: 'tool', name: 'Boxing Glove', cost: 90, text: 'On a spring, like all good ideas.', does: 'bonk', worth: 30 },

  // The fourth place on the machine opens in space, and every level brings a gadget. New ones go at the end: a save counts them.
  { id: 'dish', slot: 'gadget', name: 'Used Satellite', cost: 15, text: 'Finds loot from above. Also three TV channels.', trick: 'find', per: 0.3, from: 'solar' },
  { id: 'crank', slot: 'gadget', name: 'Bonk Crank', cost: 30, text: 'Every bonk winds up the machine. Finally, teamwork.', trick: 'wind', per: 0.02, from: 'solar' },
  { id: 'alarm', slot: 'gadget', name: 'Alarm Clock', cost: 45, text: 'Rings at every Move. The machine is a light sleeper.', trick: 'answer', per: 0.4, from: 'galaxy' },
  { id: 'magnet', slot: 'gadget', name: 'Fridge Magnet', cost: 60, text: 'Collects scrap, spoons and somebody\'s fridge.', trick: 'scrap', per: 0.02, from: 'universe' },
  { id: 'mirror', slot: 'gadget', name: 'Portal Mirror', cost: 90, text: 'Another machine from another universe helps out. It waves.', trick: 'again', per: 0.1, from: 'multiverse' },
];
/** What the first machine is made of. A gadget is extra. */
export const SLOTS = ['body', 'engine', 'tool'] as const;
