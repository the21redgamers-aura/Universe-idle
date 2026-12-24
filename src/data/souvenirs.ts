import type { SouvenirDef } from './types.ts';

/** After every capital Guy keeps one of three souvenirs until he retires. They stack, so no two runs feel the same. */
export const SOUVENIR_CHOICES = 3;
export const SOUVENIRS: SouvenirDef[] = [
  { id: 'magnet', name: 'Fridge Magnet', text: 'You earn 1.15x loot.', joke: 'It is shaped like the wall you just broke.', loot: 1.15 },
  { id: 'boots', name: 'Tourist Boots', text: 'Your whole army hits 1.25x as hard.', joke: 'Everyone shares one pair.', fight: 1.25 },
  { id: 'snowGlobe', name: 'Snow Globe', text: 'Your bonks are worth 2x as much.', joke: 'Heavy, round, and full of weather.', bonk: 2 },
  { id: 'whistle', name: 'Tour Guide Whistle', text: 'Your Moves rest 1.4x as fast.', joke: 'Two short ones mean lunch.', moves: 1.4 },
  { id: 'lunchbox', name: 'Big Lunchbox', text: 'Every snack from a raid counts 1.6x.', joke: 'It has a compartment for the compartment.', raid: 1.6 },
  { id: 'binoculars', name: 'Binoculars', text: 'The enemy drops their guard 2x as often.', joke: 'Guy holds them the wrong way around. It helps.', chance: 2 },
  { id: 'postcardStamp', name: 'Lucky Stamp', text: 'Supply drops come 1.5x as fast.', joke: 'The plane thinks you are an airport.', drops: 1.5 },
  { id: 'keychain', name: 'Pantry Key', text: 'The pantry fills up 1.8x as fast, so you can raid it sooner.', joke: 'It is on a keychain with forty other keys.', refill: 1.8 },
  { id: 'tShirt', name: 'Matching T-Shirts', text: 'You earn 1.08x loot, and your army hits 1.1x as hard.', joke: '"I bonked a wall and all I got was this."', loot: 1.08, fight: 1.1 },
  { id: 'foamFinger', name: 'Foam Finger', text: 'Your bonks are worth 1.5x as much, and your Moves rest 1.2x as fast.', joke: 'Number one. Nobody asked at what.', bonk: 1.5, moves: 1.2 },
  { id: 'umbrella', name: 'Tiny Umbrella', text: 'Supply drops come 1.25x as fast, and the enemy drops their guard 1.4x as often.', joke: 'It came with a drink. The drink is gone.', drops: 1.25, chance: 1.4 },
  { id: 'guidebook', name: 'Guidebook', text: 'Raids count 1.25x, and your army hits 1.12x as hard.', joke: 'Page one says: do not bonk the locals.', raid: 1.25, fight: 1.12 },
];
