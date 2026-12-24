/** Moves: what a weapon can do when you press its button. Press again on the needle for more power. */
import type { MoveDef } from './types.ts';

export const EARTH_MOVES: MoveDef[] = [
  { id: 'everybodyThrow', weapon: 0, owned: 25, name: 'Everybody Throw', text: 'The whole army throws at once.', cooldown: 180, effect: { hitSeconds: 4 }, say: 'Everybody threw everything. Somebody threw lunch.' },
  { id: 'freeSandwiches', weapon: 3, owned: 25, name: 'Free Sandwiches', text: 'Guy eats a sandwich and bonks like never before.', cooldown: 360, effect: { feverSeconds: 4 }, say: 'Guy is full of sandwich. Bonk now!' },
  { id: 'peanutRush', weapon: 8, owned: 5, name: 'Peanut Rush', text: 'Somebody opens a bag of peanuts. Everyone runs.', cooldown: 1800, effect: { frenzySeconds: 3 }, say: 'Peanuts! The army is running after the elephants.' },
  { id: 'orderByCatapult', weapon: 9, owned: 10, name: 'Order by Catapult', text: 'Sends an order, and a box of loot flies right back.', cooldown: 420, effect: { lootSeconds: 20 }, say: 'Order sent. It came back before anybody had written it down.' },
  { id: 'treasureDive', weapon: 14, owned: 5, name: 'Treasure Dive', text: 'The battleship finds treasure. In Mongolia. Do not ask.', cooldown: 600, effect: { lootSeconds: 10 }, say: 'Treasure! It was under the ship the whole time.' },
  { id: 'robotDance', weapon: 19, owned: 2, name: 'Robot Dance', text: 'Two robots dance. The ground gives up.', cooldown: 480, effect: { hitSeconds: 10 }, say: 'The robots danced. The map needs an update.' },
];

export const SOLAR_MOVES: MoveDef[] = [
  { id: 'rockShower', weapon: 0, owned: 25, name: 'Rock Shower', text: 'Every rock you have, all at once, from every side.', cooldown: 120, effect: { hitSeconds: 6 }, say: 'Rock shower! Bring a very strong umbrella.' },
  { id: 'releaseTheCat', weapon: 1, owned: 25, name: 'Release the Cat', text: 'The cat chases the dot. The dot is on the enemy. Guy joins in.', cooldown: 240, effect: { feverSeconds: 6 }, say: 'The cat is out. Bonk whatever has a red dot on it!' },
  { id: 'fullMoonParty', weapon: 5, owned: 10, name: 'Full Moon Party', text: 'Nobody sleeps. Everybody fights faster.', cooldown: 900, effect: { frenzySeconds: 5 }, say: 'Full moon! Everyone howls and runs.' },
  { id: 'beamItDown', weapon: 7, owned: 5, name: 'Beam It Over', text: 'The truck borrows a supply drop from somewhere.', cooldown: 1800, effect: { drop: true }, say: 'Something is beaming in. It might be a cow.' },
  { id: 'bigCrunch', weapon: 9, owned: 2, name: 'Big Crunch', text: 'One very loud crack. Also good for pistachios.', cooldown: 480, effect: { hitSeconds: 20 }, say: 'CRUNCH. Someone go check on the pistachios.' },
];

export const GALAXY_MOVES: MoveDef[] = [
  { id: 'lightsOut', weapon: 0, owned: 25, name: 'Lights Out', text: 'Somebody turns off the stars. Then every Glow Rock flies.', cooldown: 120, effect: { hitSeconds: 6 }, say: 'Lights out! They never saw it glowing.' },
  { id: 'bubbleBath', weapon: 2, owned: 25, name: 'Bubble Bath', text: 'Everyone gets clean. Nobody keeps a tight grip on their loot.', cooldown: 600, effect: { lootSeconds: 20 }, say: 'So slippery. Loot everywhere.' },
  { id: 'cloneHighFive', weapon: 3, owned: 25, name: 'Clone High Five', text: 'Guy high-fives Guy. Both feel great and bonk harder.', cooldown: 240, effect: { feverSeconds: 6 }, say: 'High five! Guy is proud of Guy. Bonk now!' },
  { id: 'fetch', weapon: 4, owned: 25, name: 'Fetch', text: 'Biscuit runs off and comes back with a supply drop.', cooldown: 1800, effect: { drop: true }, say: 'Good boy, Biscuit! What is that? Whose is that?' },
  { id: 'rodeo', weapon: 7, owned: 5, name: 'Rodeo', text: 'Eight seconds of holding on. Everyone else runs faster.', cooldown: 900, effect: { frenzySeconds: 5 }, say: 'Yee-haw! The whole army is in a hurry.' },
  { id: 'highSpeed', weapon: 9, owned: 2, name: 'High Speed', text: 'Chef Spiral turns the whisk all the way up.', cooldown: 480, effect: { hitSeconds: 20 }, say: 'WHIRRR. There is some planet on the ceiling.' },
];

export const MULTIVERSE_MOVES: MoveDef[] = [
  { id: 'paperStorm', weapon: 0, owned: 25, name: 'Paper Snowball Fight', text: 'The whole army throws paper at once. Someone hides a stone in one.', cooldown: 120, effect: { hitSeconds: 6 }, say: 'Snow day! Paper day! Same thing!' },
  { id: 'snapBack', weapon: 1, owned: 25, name: 'Snap Back', text: 'Twangy Tess lets go of the big one. Every bonk you do now bounces.', cooldown: 240, effect: { feverSeconds: 6 }, say: 'TWANG! Everything bounces! Bonk now!' },
  { id: 'fallsOut', weapon: 3, owned: 25, name: 'It Fell Through', text: 'Something falls out of a Plot Hole. Nobody can explain how it got in there.', cooldown: 1800, effect: { drop: true }, say: 'That makes no sense. Keep it!' },
  { id: 'copyLoot', weapon: 5, owned: 5, name: 'Select All, Copy', text: 'Paula copies the loot. Paula pastes the loot. Paula agrees with Paula.', cooldown: 600, effect: { lootSeconds: 20 }, say: 'Copy. Paste. Paste. That is one too many. Nobody look.' },
  { id: 'spoilEnding', weapon: 7, owned: 5, name: 'Spoil the Ending', text: 'Everyone hears how it ends. You win. That is good for morale.', cooldown: 900, effect: { frenzySeconds: 5 }, say: 'We win! It says so on the last page! CHARGE!' },
  { id: 'crossOut', weapon: 9, owned: 2, name: 'One Thick Line', text: 'The Pencil draws one thick line through whoever stands there.', cooldown: 480, effect: { hitSeconds: 20 }, say: 'Sccccratch. They are fine. They are just a bit crossed out.' },
];

export const UNIVERSE_MOVES: MoveDef[] = [
  { id: 'meetYourOpposite', weapon: 0, owned: 25, name: 'Meet Your Opposite', text: 'Someone hands an Antimatter Pebble to a normal one. Stand back.', cooldown: 120, effect: { hitSeconds: 6 }, say: 'They met. They did not get along.' },
  { id: 'heavyPockets', weapon: 1, owned: 25, name: 'Heavy Pockets', text: 'Big Thud leans on his hammer, and everybody\'s loot rolls over.', cooldown: 600, effect: { lootSeconds: 20 }, say: 'Loot rolls downhill. You are downhill.' },
  { id: 'yesterdaysBonk', weapon: 2, owned: 25, name: 'Yesterday\'s Bonks', text: 'Every bonk you do now also happened yesterday.', cooldown: 240, effect: { feverSeconds: 6 }, say: 'You bonked them yesterday! Bonk now so it counts!' },
  { id: 'lostAndFound', weapon: 3, owned: 25, name: 'Empty the Bag', text: 'Mister Tidy empties the vacuum bag. There is a supply drop in it.', cooldown: 1800, effect: { drop: true }, say: 'Two moons, a sock, and that!' },
  { id: 'strike', weapon: 7, owned: 5, name: 'Strike!', text: 'Ten planets go down, and everyone wants to go next.', cooldown: 900, effect: { frenzySeconds: 5 }, say: 'STRIKE! The whole army wants a turn.' },
  { id: 'pressEverything', weapon: 9, owned: 2, name: 'Press Everything', text: 'Uncle Click presses all the buttons at once.', cooldown: 480, effect: { hitSeconds: 20 }, say: 'Click click click click. Something exploded. Good something.' },
];
