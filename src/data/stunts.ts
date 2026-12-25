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
  /** Said once in a lifetime. */
  line: string;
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

/** Capitals have a wall, a ruler and flying lunch. That is plenty. */
export const STUNTS: Record<string, StuntDef> = {
  // ---- Earth
  italy: { name: 'The Big Meatball', art: 'meatball', does: 'roll', line: 'The meatball rolls. Somewhere, a grandmother nods.' },
  belgium: { name: 'Waffle Weather', art: 'waffle', does: 'rain', line: 'It is raining waffles, and nobody brought syrup.' },
  norway: { name: 'The Fjord', art: 'fish', does: 'burst', line: 'The fish came up to see what the noise was.' },
  egypt: { name: 'The Spare Block', art: 'block', does: 'toss', line: 'That block was for the pyramid. Now the pyramid has to wait.' },
  kenya: { name: 'The Loose Melon', art: 'melon', does: 'chase', line: 'Never roll a melon past a hungry giraffe.' },
  madagascar: { name: 'The Mango Tree', art: 'mango', does: 'rain', line: 'Nobody had shaken that tree for 80 years.' },
  mongolia: { name: 'The Last Dumpling', art: 'dumpling', does: 'chase', line: 'One dumpling, five yaks. You do the math.' },
  thailand: { name: 'The Durian', art: 'durian', does: 'toss', line: 'Everybody left at once. It was the smell.' },
  japan: { name: 'The 12:04', art: 'train', does: 'drive', line: 'It is never late, and it does not stop here.' },
  canada: { name: 'The Snowball', art: 'snowball', does: 'roll', line: 'It was very small at the top of the hill.' },
  mexico: { name: 'The Hot One', art: 'pepper6', does: 'burst', flies: 'spark', line: 'Somebody took a bite. Everybody felt it.' },
  jamaica: { name: 'The Bobsled', art: 'bobsled', does: 'drive', line: 'No snow. No brakes. No problem.' },
  brazil: { name: 'The Free Kick', art: 'ball', does: 'toss', line: 'Top corner. The goalkeeper is still looking for it.' },
  peru: { name: 'The Corn', art: 'corn', does: 'chase', line: 'The llamas were calm until they saw the corn.' },
  chile: { name: 'The Small Volcano', art: 'boulder', does: 'burst', flies: 'spark', line: 'It has waited 400 years for somebody to bonk it.' },
  newZealand: { name: 'The Sheepdog', art: 'dog', does: 'chase', line: 'One bark, five sheep, no plan.' },
  fiji: { name: 'The Palm Tree', art: 'coconut', does: 'rain', line: 'Never stand under a palm tree. They did.' },
  tonga: { name: 'The Seagull', art: 'seagull', does: 'rain', flies: 'fish', line: 'It was carrying lunch. It dropped lunch.' },
  // ---- Solar System
  moon: { name: 'The Long Drive', art: 'golfball', does: 'toss', line: 'Somebody has to rake that crater now.' },
  station: { name: 'The Potato Hatch', art: 'button3', does: 'rain', flies: 'potato', line: 'So that is what the button does.' },
  mercury: { name: 'The Melted Scoop', art: 'iceCream', does: 'toss', line: 'It lasted four seconds in the sun, and then it landed.' },
  mars: { name: 'The Full Battery', art: 'battery', does: 'chase', line: 'Every rover wants it. None of them has brakes.' },
  belt: { name: 'The Loose Asteroid', art: 'spaceRock', does: 'rain', line: 'It was the one that held up all the others.' },
  ceres: { name: "The Snowman's Middle", art: 'bigSnowball', does: 'roll', line: 'The rest of the snowman would like it back.' },
  saturn: { name: 'The Spare Ring', art: 'ring', does: 'roll', line: 'Saturn has plenty. Saturn will not notice.' },
  uranus: { name: 'The Small Moon', art: 'moonBall', does: 'roll', line: 'On a planet that lies on its side, everything rolls.' },
  neptune: { name: 'The Big Wind', art: 'hat', does: 'rain', line: '2,000 km an hour, and every single hat in the solar system.' },
  // ---- Galaxy
  nextDoor: { name: 'The Ball Over the Fence', art: 'ball', does: 'toss', line: 'They never give it back. This time they did not want it.' },
  dustLane: { name: 'The Big Sneeze', art: 'sock', does: 'burst', line: 'That is what was under all the dust.' },
  soupNebula: { name: 'The Alphabet', art: 'meatball', does: 'rain', flies: 'letterA', line: 'It is raining A. It could have been worse.' },
  pillowNebula: { name: 'The Pillow Fight', art: 'pillow', does: 'rain', line: 'Somebody had to start it.' },
  planetDisco: { name: 'The Disco Ball', art: 'discoBall', does: 'roll', line: 'It came down, and it kept the rhythm.' },
  twoSunDesert: { name: 'The Tumbleweed', art: 'bush', does: 'roll', line: 'It has two shadows and no manners.' },
  planetPuddle: { name: 'The Splash', art: 'fish', does: 'burst', line: 'Everybody jumped in at the same time.' },
  cheeseMoons: { name: 'The Cheese Wheel', art: 'cheeseWheel', does: 'roll', line: 'Nobody stops a cheese wheel. Nobody ever has.' },
  holeParking: { name: 'The Handbrake', art: 'spaceCar', does: 'drive', line: 'Somebody forgot it.' },
  // ---- Universe
  bigEmpty: { name: 'The Something', art: 'somethingSmall', does: 'toss', line: 'There was one thing in all this nothing, and you threw it.' },
  sockCluster: { name: 'The Dryer', art: 'sock2', does: 'rain', flies: 'sock4', line: 'So this is where they all go.' },
  waitingRoom: { name: 'The Ticket Machine', art: 'ticket', does: 'rain', line: 'Everybody is number one now. Good luck.' },
  upsideDown: { name: 'The Soup Table', art: 'bowl', does: 'burst', line: 'Up is down here, and so is the soup.' },
  echoCanyon: { name: 'The Trumpet', art: 'trumpet', does: 'burst', line: 'You played one note. The canyon played the rest.' },
  lastTuesday: { name: 'The Alarm Clock', art: 'alarmClock', does: 'toss', line: 'It rang last Tuesday. They only heard it now.' },
  cloudStorage: { name: 'The Full Cloud', art: 'photo', does: 'rain', line: 'Somebody should have deleted something.' },
  spareUniverse: { name: 'The Bowling Ball', art: 'bowlingBall', does: 'roll', line: 'It was in the box next to the spare universe.' },
  theEdge: { name: 'The Piano', art: 'piano', does: 'toss', line: 'There is always a piano. Nobody knows why.' },
  // ---- Multiverse
  blankPage: { name: 'The Leaky Pen', art: 'blot', does: 'burst', line: 'It clicked once, and then it did not stop.' },
  backwardsPage: { name: 'The High Five', art: 'handFive', does: 'toss', line: 'Up high. Down low. Too slow.' },
  coffeeStain: { name: 'The Full Mug', art: 'mug', does: 'burst', flies: 'drop', line: 'And that is how the stain got here.' },
  bigHead: { name: 'The Hat Shop', art: 'flatHat', does: 'rain', line: 'One size fits nobody.' },
  crossedOut: { name: 'The Eraser', art: 'rubber', does: 'drive', line: 'It only wanted to help.' },
  paperPlane: { name: 'The Other Airplane', art: 'plane', does: 'toss', line: 'It was the homework of somebody else.' },
  groceryList: { name: 'The Watermelon', art: 'melon', does: 'roll', line: 'It was number four on the list.' },
  tornPage: { name: 'The Sticky Tape', art: 'strip', does: 'rain', line: 'Now everything holds together. They do too.' },
  margin: { name: 'The Tiny Flower', art: 'tinyFlower', does: 'chase', line: 'The last one in the whole margin. Everybody wants it.' },
};
