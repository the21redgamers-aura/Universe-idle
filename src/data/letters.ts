import type { LetterDef } from './types.ts';

/** Places you took write letters. Each asks something, and both answers are worth something. */
export const LETTERS = {
  /** From this many places of a run on. */
  fromTaken: 3,
  /** In the very first run there is enough new stuff already, so they come later. */
  fromTakenFirst: 8,
  /** Seconds of playing between two letters. The first one comes sooner. */
  everySeconds: 240,
  firstSeconds: 60,
} as const;

export const LETTER_TEXTS: LetterDef[] = [
  // ---- Earth
  { id: 'geeseRunway', level: 'earth', title: 'Geese on the runway', text: 'Forty geese are sitting on our runway in {place}. They will not say why.', answers: [
    { label: 'Offer bread', result: 'They took the bread, and left you something shiny.', scrap: 3 },
    { label: 'Honk back', result: 'You honked very well.', loot: 70, chance: 0.6, bad: 'They honked louder. It is their runway now.' }] },
  { id: 'soupFestival', level: 'earth', title: 'Soup festival', text: 'It is soup week in {place}. We made too much. We made so much too much.', answers: [
    { label: 'Feed the army', result: 'Everybody fights better with soup in them.', frenzy: 15 },
    { label: 'Sell it in buckets', result: 'Best soup ever, says a man with a bucket.', loot: 45 }] },
  { id: 'lostSheep', level: 'earth', title: 'We lost a sheep', text: 'One sheep is missing in {place}. We counted twice, but then we fell asleep.', answers: [
    { label: 'Search every hill', result: 'Found! It was behind the other sheep.', hit: 0.06 },
    { label: 'Send a cardboard sheep', result: 'Nobody noticed. The other sheep like it better.', loot: 45 }] },
  { id: 'statueNose', level: 'earth', title: 'About your statue', text: 'We built a statue of you in {place}. There was only clay left for a very small nose, or a very big one.', answers: [
    { label: 'Big nose', result: 'Birds love it. Visitors pay to sit in the shade.', loot: 45 },
    { label: 'Small nose', result: 'The clay that was left over had bolts in it. Do not ask.', scrap: 3 }] },
  { id: 'rainOnly', level: 'earth', title: 'It rains on one house', text: 'In {place} it has been raining on one single house for nine days. The owner has started a pool.', answers: [
    { label: 'Buy pool tickets', result: 'The army is clean for the first time.', moves: true },
    { label: 'Move the house', result: 'You moved it two steps. The cloud followed. Then it paid rent.', loot: 90, chance: 0.5, bad: 'You moved it two steps. The cloud followed.' }] },
  { id: 'cheeseWheel', level: 'earth', title: 'Runaway cheese', text: 'A cheese as big as a car is rolling down the hill in {place}. It is very fast and it smells great.', answers: [
    { label: 'Catch it', result: 'Got it! Lunch for a month.', frenzy: 25, chance: 0.6, bad: 'It got past you. It got past everybody.' },
    { label: 'Point it at the enemy', result: 'They saw it coming. They smelled it first.', hit: 0.06 }] },
  { id: 'bridgeTroll', level: 'earth', title: 'Bridge for sale', text: 'Somebody in {place} wants to sell you a bridge. It goes to the middle of the lake and stops.', answers: [
    { label: 'Buy it for parts', result: 'Good screws. Bad bridge.', scrap: 3 },
    { label: 'Open a fishing spot', result: 'Turns out the middle of the lake is where the fish are.', loot: 45 }] },
  { id: 'mayorGoat', level: 'earth', title: 'New mayor', text: 'The people of {place} voted. The new mayor is a goat. It has already eaten the first law.', answers: [
    { label: 'Shake its hoof', result: 'It nodded. Business has never been better.', loot: 45 },
    { label: 'Ask it for advice', result: 'It ran into a wall, head first. You learned a lot.', hit: 0.06 }] },
  { id: 'yodelNight', level: 'earth', title: 'Singing at night', text: 'Someone sings on the roof in {place} every night. It is not good, but it is very loud.', answers: [
    { label: 'Give them a megaphone', result: 'Now the enemy cannot sleep either.', hit: 0.06 },
    { label: 'Sing along', result: 'A choir! People threw coins. Some of them were compliments.', loot: 80, chance: 0.6, bad: 'People threw vegetables.' }] },
  { id: 'potatoShape', level: 'earth', title: 'A potato that looks like you', text: 'A farmer in {place} grew a potato with your face. It looks a bit more confident than you.', answers: [
    { label: 'Put it in a museum', result: 'There is a line around the block.', loot: 45 },
    { label: 'Make it a general', result: 'Its plan was simple: roll. It worked.', frenzy: 15 }] },
  { id: 'umbrellaWind', level: 'earth', title: 'Umbrella weather', text: 'The wind in {place} took all our umbrellas. They are flying in a perfect V, going south.', answers: [
    { label: 'Follow them', result: 'They landed on a scrapyard. What luck.', scrap: 5, chance: 0.6, bad: 'They are faster than you.' },
    { label: 'Sell raincoats', result: 'You sold out before it even rained.', loot: 45 }] },
  { id: 'loudClock', level: 'earth', title: 'The clock is wrong', text: 'The big clock in {place} strikes thirteen. Everyone uses the extra hour for a nap.', answers: [
    { label: 'Join the nap', result: 'You all woke up ready for anything.', moves: true },
    { label: 'Fix the clock', result: 'There was a spoon in it. And a wheel that did not belong.', scrap: 3 }] },

  // ---- Solar System
  { id: 'loudNeighbors', level: 'solar', title: 'Noise complaint', text: 'Dear Guy, sound does not travel through space. Somehow yours reaches {place} anyway.', answers: [
    { label: 'Say sorry with cake', result: 'They forgave you, and showed you a shortcut.', hit: 0.06 },
    { label: 'Invite them', result: 'They brought a drum.', frenzy: 15 }] },
  { id: 'lostSatellite', level: 'solar', title: 'Your satellite is here', text: 'A satellite landed in our garden on {place}. It keeps asking us to turn left.', answers: [
    { label: 'Take it apart', result: 'It asked you to turn left the whole time.', scrap: 3 },
    { label: 'Turn left', result: 'There was a treasure on the left!', loot: 90, chance: 0.5, bad: 'There was a wall on the left.' }] },
  { id: 'moonHoliday', level: 'solar', title: 'Low gravity day', text: 'Gravity is off on {place} today. The cows are at the ceiling and seem fine with it.', answers: [
    { label: 'Practice high jumps', result: 'The army can now bonk things from above.', hit: 0.06 },
    { label: 'Sell cow rides', result: 'The cows asked for a share. They got hay.', loot: 45 }] },
  { id: 'spaceMail', level: 'solar', title: 'Old mail', text: 'We found a bag of mail on {place}. It is all for you, and it is all from your grandmother.', answers: [
    { label: 'Read all of it', result: 'You feel ready for anything. Also you should eat more.', moves: true },
    { label: 'Send a postcard back', result: 'She sent money and a sweater.', loot: 45 }] },
  { id: 'cometParking', level: 'solar', title: 'A comet parked here', text: 'A comet has been parked in front of {place} since Tuesday. No ticket.', answers: [
    { label: 'Write it a ticket', result: 'It paid in ice and iron.', scrap: 3 },
    { label: 'Give it a push', result: 'It left at full speed, right through the enemy.', hit: 0.12, chance: 0.55, bad: 'It rolled half a meter and parked again.' }] },
  { id: 'ringPolish', level: 'solar', title: 'Dusty rings', text: 'Somebody has written "wash me" into the dust around {place}.', answers: [
    { label: 'Wash it', result: 'There were coins under the dust.', loot: 45 },
    { label: 'Write "no"', result: 'The whole army laughed. Good mood, good fight.', frenzy: 15 }] },
  { id: 'robotDream', level: 'solar', title: 'The robot had a dream', text: 'Our cleaning robot on {place} dreamed that it was a horse. It wants to talk about it.', answers: [
    { label: 'Listen', result: 'It felt better, and gave you its old wheels.', scrap: 3 },
    { label: 'Give it a saddle', result: 'Fastest robot in the system.', frenzy: 25, chance: 0.6, bad: 'It threw you off. Like a real horse.' }] },
  { id: 'sunHat', level: 'solar', title: 'Too sunny', text: 'It is very bright on {place}. We would like the sun to be turned down a bit.', answers: [
    { label: 'Send sunglasses', result: 'Everyone looks so cool that they fight cooler too.', frenzy: 15 },
    { label: 'Sell shade', result: 'It is free to make and expensive to buy.', loot: 45 }] },

  // ---- Galaxy
  { id: 'jellyTraffic', level: 'galaxy', title: 'Traffic jam', text: 'A space jellyfish is stuck at {place}. Behind it are nine thousand ships and one ice cream truck.', answers: [
    { label: 'Free the jellyfish', result: 'It thanked you with a thing. Nobody knows what the thing does.', scrap: 3 },
    { label: 'Buy ice cream for all', result: 'Nobody was angry anymore.', frenzy: 15 }] },
  { id: 'blackHoleSock', level: 'galaxy', title: 'Something in the black hole', text: 'We dropped a sock into the black hole near {place}. It threw back a different sock.', answers: [
    { label: 'Throw in a rock', result: 'It threw back a better rock. A golden one.', loot: 90, chance: 0.55, bad: 'It kept the rock.' },
    { label: 'Keep the sock', result: 'It is warm, and something metal is in it.', scrap: 3 }] },
  { id: 'choirPlanet', level: 'galaxy', title: 'The planet hums', text: '{place} has started to hum. It is a nice tune, but it does not know the ending.', answers: [
    { label: 'Hum the ending', result: 'It cried a little. Then it helped.', hit: 0.06 },
    { label: 'Record it', result: 'Number one in eleven solar systems.', loot: 45 }] },
  { id: 'alienTeacher', level: 'galaxy', title: 'Show and tell', text: 'A school near {place} asks if you can come and explain what a stick is.', answers: [
    { label: 'Bring a stick', result: 'They clapped with all six hands.', moves: true },
    { label: 'Send a captain', result: 'The kids captured the captain. They traded him back for loot.', loot: 45 }] },
  { id: 'starFell', level: 'galaxy', title: 'We found a star', text: 'A small star fell into the pond on {place}. The frogs are very proud of it.', answers: [
    { label: 'Leave it to the frogs', result: 'The frogs will remember this. They have an army too.', hit: 0.06 },
    { label: 'Fish it out', result: 'It is warm and it glows. Collectors went wild.', loot: 80, chance: 0.6, bad: 'The frogs won.' }] },
  { id: 'wrongPizza', level: 'galaxy', title: 'Wrong address', text: 'Forty pizzas arrived on {place}. Nobody ordered them. They are for "Guy, front row".', answers: [
    { label: 'Eat in the front row', result: 'A legendary lunch break.', frenzy: 15 },
    { label: 'Share with the enemy', result: 'They are too full to defend properly.', hit: 0.06 }] },
  { id: 'dustBunny', level: 'galaxy', title: 'Very big dust bunny', text: 'We cleaned under {place}. There was a dust bunny as big as a moon. It has a name now.', answers: [
    { label: 'Look inside', result: 'So that is where all the screws went.', scrap: 3 },
    { label: 'Pet it', result: 'It sneezed. Ten seconds later the enemy was covered in dust.', hit: 0.06 }] },

  // ---- Universe
  { id: 'spaceNoodle', level: 'universe', title: 'Space is wrinkled', text: 'There is a wrinkle in space right next to {place}. People keep arriving before they leave.', answers: [
    { label: 'Iron it', result: 'Nice and flat. The army arrived early.', hit: 0.06 },
    { label: 'Use it', result: 'You were paid yesterday for work you do tomorrow.', loot: 45 }] },
  { id: 'echoOrder', level: 'universe', title: 'Our echo is late', text: 'We shouted hello in {place} last year. The answer came today. It said "who is this?"', answers: [
    { label: 'Shout your name', result: 'Something very far away waved, and sent a gift.', loot: 90, chance: 0.5, bad: 'It said "wrong number".' },
    { label: 'Shout "sorry"', result: 'It accepted. A part fell from the sky.', scrap: 3 }] },
  { id: 'whaleSong', level: 'universe', title: 'Whale in the way', text: 'A very old whale is asleep on {place}. It snores planets.', answers: [
    { label: 'Tuck it in', result: 'It smiled in its sleep and moved a bit. Onto the enemy.', hit: 0.06 },
    { label: 'Collect the planets', result: 'Small ones. Collectors pay well.', loot: 45 }] },
  { id: 'infiniteLine', level: 'universe', title: 'A very long line', text: 'There is a line in front of {place} that has no end. We checked. Nobody knows what it is for.', answers: [
    { label: 'Stand in line', result: 'You met lovely people. Everybody is well rested.', moves: true },
    { label: 'Open a snack stand', result: 'An endless line of customers. The dream.', loot: 45 }] },
  { id: 'toastGalaxy', level: 'universe', title: 'It smells like toast', text: 'The whole east side of {place} smells like toast. Everyone is hungry, and slightly worried.', answers: [
    { label: 'Bring butter', result: 'Best morning in the history of everything.', frenzy: 15 },
    { label: 'Find the toaster', result: 'It was the size of a star. You kept the lever.', scrap: 3 }] },
  { id: 'spareMoon', level: 'universe', title: 'One moon too many', text: 'We counted the moons of {place}. There is one more than yesterday, and it is looking at us.', answers: [
    { label: 'Look back', result: 'It blinked first. The army feels unbeatable.', frenzy: 25, chance: 0.6, bad: 'You blinked first.' },
    { label: 'Ask for rent', result: 'It paid at once. It had been waiting for somebody to ask.', loot: 45 }] },

  // ---- Multiverse
  { id: 'otherGuy', level: 'multiverse', title: 'You wrote to yourself', text: 'Hi Guy. It is me, Guy, from {place}. Do you still have my rock?', answers: [
    { label: 'Send the rock back', result: 'He sent two rocks. That is how it always goes with him.', loot: 45 },
    { label: 'Ask what happens next', result: 'He told you where the wall is thin.', hit: 0.06 }] },
  { id: 'typoWorld', level: 'multiverse', title: 'There is a typo', text: 'Somebody wrote "goat" instead of "gate" in {place}. There is now a goat where the gate was.', answers: [
    { label: 'Correct it', result: 'The gate is back. The goat left you its bell and some hinges.', scrap: 3 },
    { label: 'Pet the gate', result: 'The best gate anyone ever had.', frenzy: 15 }] },
  { id: 'eraserCrumbs', level: 'multiverse', title: 'Eraser crumbs', text: 'It is snowing eraser crumbs on {place}. The kids are building an eraser man.', answers: [
    { label: 'Join in', result: 'He came alive and rubbed out part of the enemy.', hit: 0.12, chance: 0.55, bad: 'He rubbed out his own face.' },
    { label: 'Sweep it up', result: 'There were paper clips in it. Useful ones.', scrap: 3 }] },
  { id: 'sideCharacter', level: 'multiverse', title: 'A small request', text: 'I have stood in the background of {place} for eleven pages. May I have a line?', answers: [
    { label: 'Give them a line', result: '"Charge!" they said, and everybody did.', frenzy: 15 },
    { label: 'Give them a hat', result: 'They wore it so well that people paid to look.', loot: 45 }] },
  { id: 'pageTurned', level: 'multiverse', title: 'Windy page', text: 'Somebody turned the page too fast in {place}. All the trees are lying down.', answers: [
    { label: 'Turn it back slowly', result: 'Everything got its breath back. You too.', moves: true },
    { label: 'Sell firewood', result: 'Tidy, warm and profitable.', loot: 45 }] },
  { id: 'coffeeRing', level: 'multiverse', title: 'A brown ring in the sky', text: 'A huge brown ring appeared over {place}. It smells like coffee and a deadline.', answers: [
    { label: 'Drink the sky', result: 'Nobody will sleep for a week.', frenzy: 25, chance: 0.6, bad: 'Too hot.' },
    { label: 'Jump through it', result: 'You came out right behind the enemy.', hit: 0.06 }] },
];
