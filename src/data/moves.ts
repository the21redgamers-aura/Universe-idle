/** Moves: what a weapon can do when you press its button. Press again on the needle for more power. */
import type { MoveDef } from './types.ts';

export const EARTH_MOVES: MoveDef[] = [
  { id: 'everybodyThrow', weapon: 0, owned: 25, name: 'Everybody Throw', text: 'The whole army throws at once.', cooldown: 120, effect: { hitSeconds: 6 }, say: 'Everybody threw everything. Somebody threw lunch.' },
  { id: 'freeSandwiches', weapon: 3, owned: 25, name: 'Free Sandwiches', text: 'Guy eats a sandwich and bonks like never before.', cooldown: 240, effect: { feverSeconds: 6 }, say: 'Guy is full of sandwich. Bonk now!' },
  { id: 'peanutRush', weapon: 8, owned: 5, name: 'Peanut Rush', text: 'Somebody opens a bag of peanuts. Everyone runs.', cooldown: 900, effect: { frenzySeconds: 5 }, say: 'Peanuts! The army is running after the elephants.' },
  { id: 'orderByCatapult', weapon: 9, owned: 10, name: 'Order by Catapult', text: 'Sends an order and gets a supply drop right back.', cooldown: 1800, effect: { drop: true }, say: 'Order sent. It is already on its way back.' },
  { id: 'treasureDive', weapon: 14, owned: 5, name: 'Treasure Dive', text: 'The battleship finds treasure. In Mongolia. Do not ask.', cooldown: 600, effect: { lootSeconds: 20 }, say: 'Treasure! It was under the ship the whole time.' },
  { id: 'robotDance', weapon: 19, owned: 2, name: 'Robot Dance', text: 'Two robots dance. The ground gives up.', cooldown: 480, effect: { hitSeconds: 20 }, say: 'The robots danced. The map needs an update.' },
];

export const SOLAR_MOVES: MoveDef[] = [
  { id: 'rockShower', weapon: 0, owned: 25, name: 'Rock Shower', text: 'Every rock you have, all at once, from every side.', cooldown: 120, effect: { hitSeconds: 6 }, say: 'Rock shower! Bring a very strong umbrella.' },
  { id: 'releaseTheCat', weapon: 1, owned: 25, name: 'Release the Cat', text: 'The cat chases the dot. The dot is on the enemy. Guy joins in.', cooldown: 240, effect: { feverSeconds: 6 }, say: 'The cat is out. Bonk whatever has a red dot on it!' },
  { id: 'fullMoonParty', weapon: 5, owned: 10, name: 'Full Moon Party', text: 'Nobody sleeps. Everybody fights faster.', cooldown: 900, effect: { frenzySeconds: 5 }, say: 'Full moon! Everyone howls and runs.' },
  { id: 'beamItDown', weapon: 7, owned: 5, name: 'Beam It Over', text: 'The truck borrows a supply drop from somewhere.', cooldown: 1800, effect: { drop: true }, say: 'Something is beaming in. It might be a cow.' },
  { id: 'bigCrunch', weapon: 9, owned: 2, name: 'Big Crunch', text: 'One very loud crack. Also good for pistachios.', cooldown: 480, effect: { hitSeconds: 20 }, say: 'CRUNCH. Someone go check on the pistachios.' },
];
