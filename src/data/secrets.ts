/** Little things hidden on the maps. Nothing says that they are there. */

export interface SecretDef {
  id: string;
  level: string;
  title: string;
  text: string;
}
/** What the first look at one is worth: this many seconds of your army's loot. */
export const SECRET_LOOT = 90;

export const SECRETS: SecretDef[] = [
  { id: 'whale', level: 'earth', title: 'A Whale', text: 'She has watched the whole war so far. She thinks the rock is the only one doing any work.' },
  { id: 'lostBoat', level: 'earth', title: 'A Very Lost Boat', text: 'The captain asked for directions once, eleven years ago. He did not like the answer.' },
  { id: 'bottle', level: 'earth', title: 'A Message in a Bottle', text: 'It says: "Please send a bigger bottle."' },
  { id: 'snowman', level: 'earth', title: 'A Snowman', text: 'Nobody built him. He says he is between jobs.' },
  { id: 'bathDuck', level: 'earth', title: 'A Rubber Duck', text: 'The next bathtub is 3,000 km away. It is completely calm about that.' },

  { id: 'lostSock', level: 'solar', title: 'A Sock', text: 'The left one. The right one lives on another planet and is doing very well.' },
  { id: 'satellite', level: 'solar', title: 'A Satellite', text: 'It listens for signs of life. So far it has heard two weather reports and a recipe for soup.' },
  { id: 'wrongRocket', level: 'solar', title: 'A Rocket Going the Wrong Way', text: 'The pilot is a hamster. He would rather orbit the sun twice than ask somebody.' },
  { id: 'comet', level: 'solar', title: 'A Comet', text: 'It comes by every 76 years to see if anybody has tidied up. Nobody has.' },

  { id: 'cow', level: 'galaxy', title: 'A Cow', text: 'She jumped over the moon and never found the brakes.' },
  { id: 'trafficLight', level: 'galaxy', title: 'A Traffic Light', text: 'It has been red since the beginning of time. One car is still waiting.' },
  { id: 'cart', level: 'galaxy', title: 'A Shopping Cart', text: 'Every galaxy has exactly one, and it always pulls to the left.' },
  { id: 'umbrella', level: 'galaxy', title: 'An Umbrella', text: 'Somebody was told to expect a meteor shower.' },

  { id: 'mouse', level: 'universe', title: 'A Mouse', text: 'She is the only one here who pays her rent on time.' },
  { id: 'roofCat', level: 'universe', title: 'A Cat on the Roof', text: 'He could come down by himself. He wants to see who offers first.' },
  { id: 'spareKey', level: 'universe', title: 'The Spare Key', text: 'It lies under the doormat, where nobody would ever look. The door was open anyway.' },
  { id: 'gnome', level: 'universe', title: 'A Garden Gnome', text: 'He has been on the move for six years. In a hundred more he will reach the mailbox.' },

  { id: 'ant', level: 'multiverse', title: 'An Ant with a Suitcase', text: 'One week, all inclusive. The inclusive part is a crumb.' },
  { id: 'paperClip', level: 'multiverse', title: 'A Paper Clip', text: 'It holds two universes together. Please leave it where it is.' },
  { id: 'eraser', level: 'multiverse', title: 'An Eraser', text: 'It has never been used. Whoever drew all this was very sure of themselves.' },
  { id: 'crumb', level: 'multiverse', title: 'A Crumb', text: 'From the sandwich. Yes, that one.' },
];
