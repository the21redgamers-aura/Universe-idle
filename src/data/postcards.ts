/** The Scrapbook: every place has a postcard with a small game on it. Pictures are names from ui/art/bits.ts, or the id of a place. */
import type { PostcardDef } from './types.ts';

export const EARTH_POSTCARDS: PostcardDef[] = [
  { place: 'italy', title: 'Al Dente', how: 'Press when the pasta is just right. Not a second later.', kind: 'stop', hero: 'pot' },
  { place: 'belgium', title: 'Waffle Tower', how: 'Press to drop each waffle. Too far to one side, and it all falls over.', kind: 'stack', good: ['waffle'] },
  { place: 'norway', title: 'Fish Delivery', how: 'Catch the fish. The boots are not fish.', kind: 'catch', hero: 'bucket', good: ['fish', 'fish', 'shrimp'], bad: ['boot'] },
  { place: 'france', title: 'Which Cheese Was It?', how: 'Find the pairs. Count the holes.', kind: 'memory', good: ['cheese1', 'cheese2', 'cheese3', 'cheese4', 'cheese5', 'cheese6'] },

  { place: 'egypt', title: 'Pyramid, on Schedule', how: 'Press to drop each block. The deadline was 4,500 years ago.', kind: 'stack', good: ['block'] },
  { place: 'kenya', title: 'One of These Is a Lamp', how: 'Find the lamp between the giraffes.', kind: 'odd', good: ['kenya'], bad: ['lamp'] },
  { place: 'madagascar', title: 'Whose Tail Is It?', how: 'Find the pairs. Count the stripes.', kind: 'memory', good: ['tail1', 'tail2', 'tail3', 'tail4', 'tail5', 'tail6'] },
  { place: 'southAfrica', title: 'Meerkat Roll Call', how: 'Tap every meerkat that looks up. Leave the porcupine alone.', kind: 'whack', good: ['southAfrica'], bad: ['porcupine'] },

  { place: 'mongolia', title: 'Feed the Yak', how: 'Point, press, and throw dumplings to the yak.', kind: 'throw', good: ['dumpling'], target: 'mongolia', moves: true },
  { place: 'thailand', title: 'Mango Season', how: 'Catch the mangoes. The spiky one is not a mango.', kind: 'catch', hero: 'basket', good: ['mango'], bad: ['durian'] },
  { place: 'japan', title: 'Exactly on Time', how: 'Press the brake. The train slides on for a bit, so press early.', kind: 'stop', hero: 'train', slides: true },
  { place: 'china', title: 'Panda, Panda, Ball', how: 'Somebody lost a ball between the pandas. Find it.', kind: 'odd', good: ['china'], bad: ['ball'] },

  { place: 'canada', title: 'It Is Raining Syrup', how: 'Catch the syrup with your pancakes. Snowballs make them soggy.', kind: 'catch', hero: 'pancakes', good: ['syrup'], bad: ['snowball'] },
  { place: 'mexico', title: 'How Hot Is It?', how: 'Find the pairs. The faces tell you how hot each pepper is.', kind: 'memory', good: ['pepper1', 'pepper2', 'pepper3', 'pepper4', 'pepper5', 'pepper6'] },
  { place: 'jamaica', title: 'Bobsled, No Snow', how: 'Steer up and down. Grab the melons and miss the crabs.', kind: 'steer', hero: 'bobsled', good: ['melon'], bad: ['crab', 'coconut'] },
  { place: 'unitedStates', title: 'One Burger, Please', how: 'Press to drop each layer. They said small.', kind: 'stack', good: ['bun', 'lettuce', 'patty', 'cheeseSlice', 'tomato', 'patty', 'lettuce', 'bunTop'] },

  { place: 'brazil', title: 'Past the Keeper', how: 'Point, press, and get the ball to the goal. The keeper keeps moving.', kind: 'throw', good: ['ball'], target: 'goal', moves: true },
  { place: 'peru', title: 'Llama Downhill', how: 'Steer up and down. Grab the corn and miss the rocks.', kind: 'steer', hero: 'peru', good: ['corn'], bad: ['boulder', 'bush'] },
  { place: 'chile', title: 'The Longest Scarf', how: 'One of these is a very cold penguin. Find it.', kind: 'odd', good: ['chile'], bad: ['scarfPenguin'] },
  { place: 'argentina', title: 'Medium, Please', how: 'Press when the steak is just right. The guests have opinions.', kind: 'stop', hero: 'steak' },

  { place: 'newZealand', title: 'Counting Sheep', how: 'Tap every sheep that looks over the fence. The dog is not a sheep.', kind: 'whack', good: ['newZealand'], bad: ['dog'] },
  { place: 'fiji', title: 'Coconut Service', how: 'Point, press, and throw a coconut to the person in the hammock. Gently.', kind: 'throw', good: ['coconut'], target: 'fiji' },
  { place: 'tonga', title: 'Hands Off the Feast', how: 'Shoo every seagull. Do not shoo the cook.', kind: 'whack', good: ['seagull'], bad: ['cook'] },
  { place: 'australia', title: 'Hop to the Shops', how: 'Steer up and down. Grab the pies and miss everything that bites.', kind: 'steer', hero: 'australia', good: ['pie'], bad: ['spider', 'snake'] },

  { place: 'penguinEmpire', title: 'Royal Penguin Tower', how: 'Press to drop each penguin on the last one. They do this for fun.', kind: 'stack', good: ['slidingPenguin'] },

  { weapon: 9, owned: 10, title: 'Catapult Practice', how: 'Pick what to throw. The piano is heavy, the cow is just right, and the goose has its own plans.', kind: 'throw', good: ['piano', 'cow', 'goose'], target: 'bullseye' },
];

export const SOLAR_POSTCARDS: PostcardDef[] = [
  { place: 'moon', title: 'Moon Golf', how: 'Point, press, and wait. The ball comes down. Eventually.', kind: 'throw', good: ['golfball'], target: 'flag', gravity: 0.35 },
  { place: 'station', title: 'Which Button Was It?', how: 'Find the pairs. Do not press the wrong one twice.', kind: 'memory', good: ['button1', 'button2', 'button3', 'button4', 'button5', 'button6'] },
  { place: 'mercury', title: 'Ice Cream on Mercury', how: 'Catch the ice cream before it is soup. The sun can keep its sparks.', kind: 'catch', hero: 'bowl', good: ['iceCream'], bad: ['spark'] },
  { place: 'venus', title: 'Pressure Cooking', how: 'Press right before the lid goes. The soup is watching you.', kind: 'stop', hero: 'cooker' },
  { place: 'mars', title: 'Rover Road Trip', how: 'Steer up and down. Grab the batteries and miss the rocks.', kind: 'steer', hero: 'mars', good: ['battery'], bad: ['boulder', 'crater'] },
  { place: 'belt', title: 'One Rock Is a Potato', how: 'Find the potato.', kind: 'odd', good: ['spaceRock'], bad: ['potato'] },
  { place: 'ceres', title: 'Tall Snowman', how: 'Press to drop each snowball. Keep going.', kind: 'stack', good: ['bigSnowball'] },
  { place: 'jupiter', title: 'Spot Remover', how: 'Tap every spot. Do not scrub the Blorb.', kind: 'whack', good: ['spot'], bad: ['jupiter'] },
  { place: 'saturn', title: 'Ring Toss', how: 'Point, press, and throw a ring around the Blorb.', kind: 'throw', good: ['ring'], target: 'saturn', moves: true, gravity: 0.7 },
  { place: 'uranus', title: 'The Upright One', how: 'Everyone here lies on their side. Find the one who does not.', kind: 'odd', good: ['uranus'], bad: ['uranus'], turned: true },
  { place: 'neptune', title: 'Hat Weather', how: 'It is windy. Catch the hats, not the bills.', kind: 'catch', hero: 'bigNet', good: ['hat'], bad: ['bill'] },
  { place: 'pluto', title: 'One More Form', how: 'Press to drop each form on the pile. Sign here, here and here.', kind: 'stack', good: ['form'] },

  { weapon: 7, owned: 5, title: 'Beam Practice', how: 'Pick what to beam over. The moon is heavy, the cow is just right, and the rock floats.', kind: 'throw', good: ['moonBall', 'cow', 'spaceRock'], target: 'bullseye', gravity: 0.6 },
];

export const GALAXY_POSTCARDS: PostcardDef[] = [
  { place: 'nextDoor', title: 'Who Is Not Looking?', how: 'The Neighbors all watch you. One is looking the wrong way. Find it.', kind: 'odd', good: ['nextDoor'], bad: ['nextDoorBack'] },
  { place: 'dustLane', title: 'Bunny Vacuum', how: 'Tap the Dust Bunnies. The sock is not a bunny.', kind: 'whack', good: ['dustLane'], bad: ['sock'] },
  { place: 'soupNebula', title: 'Alphabet Soup', how: 'Find the pairs before the soup gets cold.', kind: 'memory', good: ['letterA', 'letterB', 'letterG', 'letterU', 'letterY', 'meatball'] },
  { place: 'trafficJam', title: 'Space Lane', how: 'Steer up and down. Grab the snacks and miss the honking.', kind: 'steer', hero: 'scooter', good: ['donut'], bad: ['spaceCar', 'cone'] },
  { place: 'pillowNebula', title: 'Pillow Tower', how: 'Press to drop each pillow. Do not wake the bottom one.', kind: 'stack', good: ['pillow'] },
  { place: 'planetDisco', title: 'Freeze!', how: 'Stop the dancer on the green, right when the music stops.', kind: 'stop', hero: 'planetDisco' },
  { place: 'twoSunDesert', title: 'Balloons and Cactuses', how: 'Point, press, and get the hat onto the cactus. He keeps moving.', kind: 'throw', good: ['hat'], target: 'twoSunDesert', moves: true, gravity: 0.7 },
  { place: 'quietPlanet', title: 'Shhh', how: 'Tap whatever makes noise. Leave the sleeping Shusher alone.', kind: 'whack', good: ['alarmClock', 'trumpet'], bad: ['quietPlanet'] },
  { place: 'planetPuddle', title: 'Raining Fish', how: 'Catch the fish. The boots can stay down there.', kind: 'catch', hero: 'bowl', good: ['fish'], bad: ['boot'] },
  { place: 'cheeseMoons', title: 'Cheese Tower', how: 'Press to drop each slice. Nobody eat the bottom one.', kind: 'stack', good: ['cheeseSlice'] },
  { place: 'holeParking', title: 'Perfect Parking', how: 'It keeps sliding toward the hole. Press early.', kind: 'stop', hero: 'spaceCar', slides: true },
  { place: 'theMiddle', title: 'Dinner for a Whale', how: 'Catch the tiny shrimp. He does not eat clocks. They wake him up.', kind: 'catch', hero: 'theMiddle', good: ['shrimp'], bad: ['alarmClock'] },

  { weapon: 5, owned: 5, title: 'Slingshot Practice', how: 'Pick a star. The big one is heavy, the small one is quick, and the rock floats.', kind: 'throw', good: ['bigStar', 'smallStar', 'spaceRock'], target: 'bullseye', gravity: 0.6 },
];

export const UNIVERSE_POSTCARDS: PostcardDef[] = [
  { place: 'bigEmpty', title: 'Find the Something', how: 'It is all nothing. One nothing is a something. Find it.', kind: 'odd', good: ['bigEmpty'], bad: ['somethingSmall'] },
  { place: 'sockCluster', title: 'Matching Socks', how: 'Find the pairs. It has never been done before.', kind: 'memory', good: ['sock1', 'sock2', 'sock3', 'sock4', 'sock5', 'sock6'] },
  { place: 'waitingRoom', title: 'Now Serving', how: 'Press right when the number is on the green. Or wait forever.', kind: 'stop', hero: 'ticket' },
  { place: 'frontDesk', title: 'More Forms', how: 'Press to drop each form. Neatly, please.', kind: 'stack', good: ['form'] },
  { place: 'upsideDown', title: 'Soup Night', how: 'Catch the soup. Do not catch the bowls. This is why it was cancelled.', kind: 'catch', hero: 'hat', good: ['meatball', 'letterA'], bad: ['bowl'] },
  { place: 'echoCanyon', title: 'Hello Hello Hello', how: 'Hello! Tap the bats that say it back. The trumpet is not an echo.', kind: 'whack', good: ['echoCanyon'], bad: ['trumpet'] },
  { place: 'lastTuesday', title: 'Late for Tuesday', how: 'Steer up and down. Grab the cake and miss the clocks.', kind: 'steer', hero: 'lastTuesday', good: ['cakeSlice'], bad: ['alarmClock'] },
  { place: 'bigCouch', title: 'Cushion Fort', how: 'Press to drop each cushion. The floor is lava. Politely.', kind: 'stack', good: ['pillow'] },
  { place: 'cloudStorage', title: 'Raining Photos', how: 'Catch the photos. Leave the spam.', kind: 'catch', hero: 'bucket', good: ['photo'], bad: ['bill'] },
  { place: 'spareUniverse', title: 'Pop!', how: 'Tap every bubble. Leave the one that says no.', kind: 'whack', good: ['wrapBubble'], bad: ['noBubble'] },
  { place: 'theEdge', title: 'Do Not Fall Off', how: 'The snail is faster than he looks, and he slides. Stop him before the Edge.', kind: 'stop', hero: 'theEdge', slides: true },
  { place: 'landlordOffice', title: 'Pay the Rent', how: 'Point, press, and hit the Landlord with a coin or a bill. He walks up and down.', kind: 'throw', good: ['coin', 'bill'], target: 'landlordOffice', moves: true, gravity: 0.8 },

  { weapon: 7, owned: 5, title: 'Bowling Night', how: 'Roll it over the pins. The moon is heavy, the star is quick, and the ball is a ball.', kind: 'throw', good: ['moonBall', 'smallStar', 'bowlingBall'], target: 'pins', gravity: 1 },
];

export const MULTIVERSE_POSTCARDS: PostcardDef[] = [
  { place: 'blankPage', title: 'Not So Blank', how: 'Tap every ink blot before it dries. Leave the eraser, it is only doing its job.', kind: 'whack', good: ['blot'], bad: ['rubber'] },
  { place: 'backwardsPage', title: 'Shake on It', how: 'Find the pairs. No shaking hands with yourself.', kind: 'memory', good: ['handRock', 'handPaper', 'handScissors', 'handThumb', 'handWave', 'handFive'] },
  { place: 'coffeeStain', title: 'Save the Coffee', how: 'Catch every drop. Ink is not coffee. It has been tested.', kind: 'catch', hero: 'mug', good: ['drop'], bad: ['blot'] },
  { place: 'homework', title: 'Show Your Work', how: 'Press right when the pencil is on the answer. The answer is green.', kind: 'stop', hero: 'shortPencil' },
  { place: 'bigHead', title: 'Hat on Hat', how: 'A big head needs more hats. Press to drop each one.', kind: 'stack', good: ['flatHat'] },
  { place: 'crossedOut', title: 'They Missed One', how: 'Everyone here is crossed out. Everyone but one. Find that one.', kind: 'odd', good: ['crossedGuy'], bad: ['plainGuy'] },
  { place: 'paperPlane', title: 'Please Stay Folded', how: 'Steer up and down. Grab the stars and miss the ink.', kind: 'steer', hero: 'plane', good: ['smallStar'], bad: ['blot'] },
  { place: 'comicPage', title: 'POW!', how: 'Tap every POW. Do not tap the oops.', kind: 'whack', good: ['pow'], bad: ['oops'] },
  { place: 'groceryList', title: 'Stick to the List', how: 'Pie, corn and melon. That is the list. The spider was never on the list.', kind: 'catch', hero: 'basket', good: ['pie', 'corn', 'melon'], bad: ['spider'] },
  { place: 'tornPage', title: 'Tape It Together', how: 'Press to drop each strip. It will look like new. It will not.', kind: 'stack', good: ['strip'] },
  { place: 'margin', title: 'Doodle Hunt', how: 'All flowers, and one tiny Guy who thinks he is hidden.', kind: 'odd', good: ['tinyFlower'], bad: ['tinyGuy'] },
  { place: 'pageOne', title: 'One Rock Each', how: 'He walks, you throw. The boulder is slow, the pebble is quick. He has seen both.', kind: 'throw', good: ['boulder', 'pebble'], target: 'pageOne', moves: true, gravity: 1 },

  { weapon: 0, owned: 50, title: 'From Way Back There', how: 'Point, press, and land the paper in the bin. Everybody has practiced this one.', kind: 'throw', good: ['crumple', 'plane'], target: 'bin', gravity: 0.9 },
];

/** Everything that decides how hard the games are. Sizes are on a sheet of 640 by 360. */
export const PLAY = {
  width: 640,
  height: 360,
  ground: 318,
  /** How fast the pointer moves with the arrow keys. */
  keySpeed: 460,
  stop: { rounds: 3, seconds: [2.6, 1.9, 1.35], zone: 0.17, perfect: 0.06, from: 0.55, to: 0.86, slide: 0.16, slideSeconds: 0.55, pause: 1, stars: [2, 4, 5] },
  /** A piece lands when it still touches the one below. The tower stands while the weight above every joint rests on it (lean 1 is the edge). `tip` is how fast it goes over, `far` the turn at which it comes apart. */
  stack: { pieces: 8, width: 116, height: 27, swing: 215, speed: 1.75, faster: 0.13, fall: 780, hold: 0.88, misses: 3, stars: [4, 6, 8], warn: 0.6, tip: 5, far: 1.1, sway: 0.05 },
  catch: { seconds: 15, every: 0.58, fall: [150, 235], bad: 0.27, reach: 50, line: 292, cost: 2, stars: [0.45, 0.65, 0.85] },
  memory: { columns: 4, rows: 3, show: 0.85, mistakes: [99, 10, 6] },
  odd: { rounds: 3, seconds: [9, 8, 7], columns: [8, 11, 14], rows: [3, 4, 5], size: [78, 60, 47], cost: 2 },
  throw: { throws: 5, speed: 1.95, longest: 470, gravity: 620, radius: 38, wind: 60, swing: 55, swingSpeed: 1.6, near: 330, far: 570, stars: [1, 3, 4] },
  whack: { seconds: 15, every: 0.5, up: [1.15, 0.7], bad: 0.25, radius: 44, cost: 1, stars: [0.4, 0.6, 0.8] },
  steer: { seconds: 15, every: 0.62, speed: [210, 330], snack: 0.35, follow: 520, x: 100, reach: 32, hits: 3 },
  /** Ammo that is not ordinary: how strongly it drops, how much the wind moves it, how wide it hits. */
  ammo: {
    piano: { gravity: 1.7, wind: 0.2, radius: 1.45 }, moonBall: { gravity: 1.7, wind: 0.2, radius: 1.45 }, bigStar: { gravity: 1.7, wind: 0.2, radius: 1.45 },
    goose: { gravity: 0.55, wind: 2, radius: 0.8 }, spaceRock: { gravity: 0.55, wind: 2, radius: 0.8 },
  } as Record<string, { gravity: number; wind: number; radius: number }>,
};
