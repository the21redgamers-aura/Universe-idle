/** Something that stands around in front of every place, and what it does when it is bonked often enough. */
export interface StuntDef {
  name: string;
  /** What stands there, by picture name from ui/art/bits.ts. */
  art: string;
  /**
   * roll: it rolls over all of them. drive: the same, on its wheels. toss: it flies over and lands. rain: up it goes, and many come down.
   * burst: the ground under them lets go. chase: it rolls away, and the locals run after it.
   */
  does: 'roll' | 'drive' | 'toss' | 'rain' | 'burst' | 'chase';
  /** What comes down or up, when it is something else. */
  flies?: string;
}

export const STUNT = {
  /** Taken places in a lifetime before the first one shows up, so the first minutes stay simple. */
  from: 3,
  /** Bonks it takes, and seconds until there is a new one. */
  bonks: 7,
  restSeconds: 60,
  /** The hit is worth this many seconds of the whole army, and up to this many times that when it is done well. */
  armySeconds: 8,
  best: 1.5,
  /** Done this well, it counts as perfect. */
  perfect: 0.9,
  /** Bonking or shaking it: all of it within the first number of seconds is perfect, from the second on it is just a hit. */
  fast: [2, 5],
  /** Winding it up: seconds until it is full. After that it runs down again, and so on. */
  windSeconds: 1.1,
} as const;

/** What a hand has to do to it. A plain click always works too, it just never gets better than a normal hit. */
export type Hand = 'bonk' | 'hold' | 'pull' | 'shake';
export const HANDS: Record<StuntDef['does'], Hand> = { roll: 'hold', drive: 'hold', toss: 'pull', rain: 'shake', chase: 'shake', burst: 'bonk' };
export const HAND_WORDS: Record<Hand, string> = { bonk: 'Bonk it fast!', hold: 'Hold, then let go!', pull: 'Pull it back!', shake: 'Grab it and shake!' };

/** Capitals have a wall, a ruler and a glowing spot. That is plenty. */
export const STUNTS: Record<string, StuntDef> = {
  // ---- Earth
  italy: { name: 'The Big Meatball', art: 'meatball', does: 'roll' },
  belgium: { name: 'Waffle Weather', art: 'waffle', does: 'rain' },
  norway: { name: 'The Fjord', art: 'fish', does: 'burst' },
  egypt: { name: 'The Spare Block', art: 'block', does: 'toss' },
  kenya: { name: 'The Loose Melon', art: 'melon', does: 'chase' },
  madagascar: { name: 'The Mango Tree', art: 'mango', does: 'rain' },
  mongolia: { name: 'The Last Dumpling', art: 'dumpling', does: 'chase' },
  thailand: { name: 'The Durian', art: 'durian', does: 'toss' },
  japan: { name: 'The 12:04', art: 'train', does: 'drive' },
  canada: { name: 'The Snowball', art: 'snowball', does: 'roll' },
  mexico: { name: 'The Hot One', art: 'pepper6', does: 'burst', flies: 'spark' },
  jamaica: { name: 'The Bobsled', art: 'bobsled', does: 'drive' },
  brazil: { name: 'The Free Kick', art: 'ball', does: 'toss' },
  peru: { name: 'The Corn', art: 'corn', does: 'chase' },
  chile: { name: 'The Small Volcano', art: 'boulder', does: 'burst', flies: 'spark' },
  newZealand: { name: 'The Sheepdog', art: 'dog', does: 'chase' },
  fiji: { name: 'The Palm Tree', art: 'coconut', does: 'rain' },
  tonga: { name: 'The Seagull', art: 'seagull', does: 'rain', flies: 'fish' },
  // ---- Solar System
  moon: { name: 'The Long Drive', art: 'golfball', does: 'toss' },
  station: { name: 'The Potato Hatch', art: 'button3', does: 'rain', flies: 'potato' },
  mercury: { name: 'The Melted Scoop', art: 'iceCream', does: 'toss' },
  mars: { name: 'The Full Battery', art: 'battery', does: 'chase' },
  belt: { name: 'The Loose Asteroid', art: 'spaceRock', does: 'rain' },
  ceres: { name: "The Snowman's Middle", art: 'bigSnowball', does: 'roll' },
  saturn: { name: 'The Spare Ring', art: 'ring', does: 'roll' },
  uranus: { name: 'The Small Moon', art: 'moonBall', does: 'roll' },
  neptune: { name: 'The Big Wind', art: 'hat', does: 'rain' },
  // ---- Galaxy
  nextDoor: { name: 'The Ball Over the Fence', art: 'ball', does: 'toss' },
  dustLane: { name: 'The Big Sneeze', art: 'sock', does: 'burst' },
  soupNebula: { name: 'The Alphabet', art: 'meatball', does: 'rain', flies: 'letterA' },
  pillowNebula: { name: 'The Pillow Fight', art: 'pillow', does: 'rain' },
  planetDisco: { name: 'The Disco Ball', art: 'discoBall', does: 'roll' },
  twoSunDesert: { name: 'The Tumbleweed', art: 'bush', does: 'roll' },
  planetPuddle: { name: 'The Splash', art: 'fish', does: 'burst' },
  cheeseMoons: { name: 'The Cheese Wheel', art: 'cheeseWheel', does: 'roll' },
  holeParking: { name: 'The Handbrake', art: 'spaceCar', does: 'drive' },
  // ---- Universe
  bigEmpty: { name: 'The Something', art: 'somethingSmall', does: 'toss' },
  sockCluster: { name: 'The Dryer', art: 'sock2', does: 'rain', flies: 'sock4' },
  waitingRoom: { name: 'The Ticket Machine', art: 'ticket', does: 'rain' },
  upsideDown: { name: 'The Soup Table', art: 'bowl', does: 'burst' },
  echoCanyon: { name: 'The Trumpet', art: 'trumpet', does: 'burst' },
  lastTuesday: { name: 'The Alarm Clock', art: 'alarmClock', does: 'toss' },
  cloudStorage: { name: 'The Full Cloud', art: 'photo', does: 'rain' },
  spareUniverse: { name: 'The Bowling Ball', art: 'bowlingBall', does: 'roll' },
  theEdge: { name: 'The Piano', art: 'piano', does: 'toss' },
  // ---- Multiverse
  blankPage: { name: 'The Leaky Pen', art: 'blot', does: 'burst' },
  backwardsPage: { name: 'The High Five', art: 'handFive', does: 'toss' },
  coffeeStain: { name: 'The Full Mug', art: 'mug', does: 'burst', flies: 'drop' },
  bigHead: { name: 'The Hat Shop', art: 'flatHat', does: 'rain' },
  crossedOut: { name: 'The Eraser', art: 'rubber', does: 'drive' },
  paperPlane: { name: 'The Other Airplane', art: 'plane', does: 'toss' },
  groceryList: { name: 'The Watermelon', art: 'melon', does: 'roll' },
  tornPage: { name: 'The Sticky Tape', art: 'strip', does: 'rain' },
  margin: { name: 'The Tiny Flower', art: 'tinyFlower', does: 'chase' },
};
