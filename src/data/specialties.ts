import type { Effect } from './types.ts';

/**
 * Every normal place is good at something, and it helps for as long as you hold the place. That is why it matters
 * which one you attack first. The three between two capitals are always good at three different things.
 */
export const SPECIALTY_BONUS: Record<Effect, number> = {
  loot: 0.02, fight: 0.02, bonk: 0.05, raid: 0.05, drops: 0.04, moves: 0.03, refill: 0.05,
};

/** What it is good at, and why. */
export const SPECIALTIES: Record<string, [Effect, string]> = {
  // ---- Earth
  italy: ['refill', 'Somebody is always cooking here.'],
  belgium: ['raid', 'Waffles count as snacks. All of them.'],
  norway: ['fight', 'Your army learned to ski, mostly downhill.'],
  egypt: ['loot', 'There is always one more room in a pyramid.'],
  kenya: ['raid', 'Giraffes reach the top shelf.'],
  madagascar: ['moves', 'Lemurs do not know the word "wait".'],
  mongolia: ['fight', 'Finally, enough room to practice.'],
  thailand: ['raid', 'The noodles are too good to drop.'],
  japan: ['moves', 'Everything here is on time. Now you are too.'],
  canada: ['raid', 'They share the whole fridge. Politely.'],
  mexico: ['refill', 'The tacos never run out.'],
  jamaica: ['bonk', 'You bonk better after a beach day.'],
  brazil: ['bonk', 'It is all in the hips.'],
  peru: ['fight', 'So many stairs. Such strong legs.'],
  chile: ['raid', 'The longest pantry in the world.'],
  newZealand: ['loot', 'You get a share of the wool.'],
  fiji: ['moves', 'Everybody comes back from the beach well rested.'],
  tonga: ['raid', 'You were taught how to eat properly.'],
  // ---- Solar System
  moon: ['bonk', 'Arms weigh nothing up here.'],
  station: ['drops', 'It has a real landing bay.'],
  mercury: ['moves', 'The year is over before you sit down.'],
  mars: ['drops', 'A small robot brings every crate.'],
  belt: ['fight', 'Free rocks for everybody.'],
  ceres: ['refill', 'Small planet, big fridge.'],
  saturn: ['loot', 'Some of the ring is silver.'],
  uranus: ['raid', 'Everything rolls toward you. The planet lies on its side.'],
  neptune: ['drops', 'The wind brings packages, fast.'],
  // ---- Galaxy
  nextDoor: ['refill', 'They always have sugar to borrow.'],
  dustLane: ['bonk', 'Everybody here is busy sneezing.'],
  soupNebula: ['raid', 'Soup counts as a snack if you are quick.'],
  pillowNebula: ['moves', 'Your army is very well rested.'],
  planetDisco: ['bonk', 'You bonk on the beat now.'],
  twoSunDesert: ['loot', 'Twice the sun, twice the lemonade sales.'],
  planetPuddle: ['drops', 'Packages float.'],
  cheeseMoons: ['raid', 'Cheese is easy to catch. It wants to be caught.'],
  holeParking: ['fight', 'Your army is very hard to move now.'],
  // ---- Universe
  bigEmpty: ['drops', 'Nothing in the way of the plane.'],
  sockCluster: ['fight', 'Warm feet win wars.'],
  waitingRoom: ['moves', 'After this, every other wait feels short.'],
  upsideDown: ['loot', 'Coins fall out of everybody\'s pockets.'],
  echoCanyon: ['bonk', 'Bonk. Bonk. Bonk.'],
  lastTuesday: ['moves', 'You rested before you were tired.'],
  cloudStorage: ['refill', 'There is a backup of every sandwich.'],
  spareUniverse: ['drops', 'Everything is still in its box.'],
  theEdge: ['raid', 'Everything ends up here. Snacks too.'],
  // ---- Multiverse
  blankPage: ['moves', 'Nothing here can distract you.'],
  backwardsPage: ['bonk', '.knoB'],
  coffeeStain: ['fight', 'Nobody in your army has slept since.'],
  bigHead: ['bonk', 'Big heads are hard to miss.'],
  crossedOut: ['raid', 'Boots are crossed out. Most of them.'],
  paperPlane: ['drops', 'It finally knows where to land.'],
  groceryList: ['refill', 'You never forget the milk again.'],
  tornPage: ['loot', 'You own both halves. That counts twice.'],
  margin: ['moves', 'All the best tricks are written here.'],
};
