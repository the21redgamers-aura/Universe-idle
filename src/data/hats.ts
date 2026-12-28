/** Things Guy can wear. They change nothing but how he looks. Each one is for something you did, and they stay for good. */
export type HatStat = 'bonks' | 'territoriesEver' | 'siegesWon' | 'snacksCaught' | 'postcardsPlayed' | 'dropsCaught' | 'geeseCaught' | 'perfectMoves' | 'movesUsed' | 'stunts' | 'stuntsPerfect' | 'starsWon' | 'bossesBeaten';

export interface HatDef {
  id: string;
  name: string;
  /** What you have to do, in words that fit after "For". */
  how: string;
  stat: HatStat;
  need: number;
  joke: string;
}

export const HATS: HatDef[] = [
  { id: 'pot', name: 'Cooking Pot', how: '3 sieges won', stat: 'siegesWon', need: 3, joke: 'The handle points to danger. Or to lunch.' },
  { id: 'cone', name: 'Traffic Cone', how: '10 territories', stat: 'territoriesEver', need: 10, joke: 'Everybody drives around him now.' },
  { id: 'pan', name: 'Pancake Stack', how: '40 snacks caught in raids', stat: 'snacksCaught', need: 40, joke: 'Still warm. The butter is load-bearing.' },
  { id: 'boat', name: 'Paper Boat', how: '8 postcard games', stat: 'postcardsPlayed', need: 8, joke: 'Folded out of a postcard.' },
  { id: 'box', name: 'Supply Box', how: '12 supply drops caught', stat: 'dropsCaught', need: 12, joke: 'One of them landed exactly right.' },
  { id: 'duck', name: 'Rubber Duck', how: '1 goose caught', stat: 'geeseCaught', need: 1, joke: 'The goose says it is a cousin.' },
  { id: 'wizard', name: 'Pointy Hat', how: '15 perfect Moves', stat: 'perfectMoves', need: 15, joke: 'No magic. Only very good timing.' },
  { id: 'propeller', name: 'Propeller Cap', how: '30 things set off in front of places', stat: 'stunts', need: 30, joke: 'It spins every time something falls over.' },
  { id: 'pie', name: 'Whole Pie', how: '300 snacks caught in raids', stat: 'snacksCaught', need: 300, joke: 'The big one. Nobody asked for it back.' },
  { id: 'lamp', name: 'Lamp Shade', how: '15 things set off perfectly', stat: 'stuntsPerfect', need: 15, joke: 'Now he glows a little too.' },
  { id: 'star', name: 'Party Hat', how: '30 stars in the Scrapbook', stat: 'starsWon', need: 30, joke: 'It is always somebody\'s birthday.' },
  { id: 'news', name: 'Newspaper Hat', how: '60 Moves used', stat: 'movesUsed', need: 60, joke: 'Page one says he looks great.' },
  { id: 'crown', name: 'Borrowed Crown', how: '25 sieges won', stat: 'siegesWon', need: 25, joke: 'The Lost and Found has eleven more.' },
  { id: 'rock', name: 'Another Rock', how: '10,000 bonks', stat: 'bonks', need: 10_000, joke: 'One for the hand, one for the head.' },
  { id: 'fish', name: 'Gregory\'s Fish', how: '1 showdown won', stat: 'bossesBeaten', need: 1, joke: 'He would like it back. He says so every day.' },
  { id: 'nightcap', name: 'Whale-Size Nightcap', how: '3 showdowns won', stat: 'bossesBeaten', need: 3, joke: 'Size: whale. It was the smallest one they had.' },
  { id: 'orbit', name: 'Own Orbit', how: '5 showdowns won', stat: 'bossesBeaten', need: 5, joke: 'So many bonks that the rocks now follow him.' },
  { id: 'atlas', name: 'Unfolded Map', how: '120 territories', stat: 'territoriesEver', need: 120, joke: 'Nobody has ever folded one back.' },
];

/** The flag that drops on every place you take. The cloth is the name of an ink, so every look has its own shade of it. */
export const CLOTHS = [
  { id: 'yellow', name: 'Yellow' }, { id: 'red', name: 'Red' }, { id: 'blue', name: 'Blue' },
  { id: 'green', name: 'Green' }, { id: 'pink', name: 'Pink' }, { id: 'paper', name: 'Plain' },
] as const;
export const SIGNS = [
  { id: 'rock', name: 'Rock' }, { id: 'fist', name: 'Bonk' }, { id: 'goose', name: 'Goose' }, { id: 'sandwich', name: 'Sandwich' },
  { id: 'spoon', name: 'Spoon' }, { id: 'sock', name: 'Sock' }, { id: 'fish', name: 'Fish' }, { id: 'smile', name: 'Smile' },
] as const;
