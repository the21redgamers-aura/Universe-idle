/** What was added to the game, oldest first. New ones go at the end: a save remembers how many it has seen. */
export interface NewsDef {
  id: 'raid' | 'souvenirs' | 'garage' | 'letters' | 'choose' | 'weather' | 'captains' | 'hats' | 'gadgets' | 'flag' | 'hide' | 'stickers' | 'showdown' | 'builds' | 'race' | 'golden' | 'mega' | 'march' | 'rock' | 'stunts';
  title: string;
  text: string;
}
export const WHATS_NEW: NewsDef[] = [
  { id: 'raid', title: 'Raids', text: 'Press Raid! next to a place and catch their snacks before they land.' },
  { id: 'souvenirs', title: 'Souvenirs', text: 'Every capital has a gift shop. Pick one thing for the rest of the run.' },
  { id: 'garage', title: 'The Garage', text: 'Build a machine out of scrap. It rolls along and hits things by itself.' },
  { id: 'letters', title: 'Letters', text: 'Places you took write to you. Both answers are worth something.' },
  { id: 'choose', title: 'Choose who is next', text: 'Pick the next place on the map. Each one makes something better.' },
  { id: 'weather', title: 'Weather', text: 'It snows in the north, rains in Belgium, and the sun moves while you travel.' },
  { id: 'captains', title: 'Captains on foot', text: 'They walk along with the army. Click one, and it says something.' },
  { id: 'hats', title: 'Hats', text: 'Fourteen of them, for things you did. Look under More, Dress up.' },
  { id: 'gadgets', title: 'Gadgets', text: 'Your machine has room for one more part, and space sells them.' },
  { id: 'flag', title: 'Your own flag', text: 'It drops on every place you take. Choose it under More, Dress up.' },
  { id: 'hide', title: 'A second kind of raid', text: 'They hide behind boxes with their snacks. Bonk whoever peeks out.' },
  { id: 'stickers', title: 'Stickers', text: 'Put them on your weapons. Five of them, and each does something else.' },
  { id: 'showdown', title: 'Showdowns', text: 'Every level you finished has one last round against its boss. Press the button by the fight.' },
  { id: 'builds', title: 'Big Builds', text: 'A giant machine for every level in space. Build it piece by piece, then fire it at a wall.' },
  { id: 'race', title: 'Race the last Guy', text: 'He stands on the map where he was at this moment of his own run. Get ahead, and he gives you a high five.' },
  { id: 'golden', title: 'Golden weapons', text: 'Own 250 of a weapon and it turns golden, forever. Every one of them helps on every level.' },
  { id: 'mega', title: 'MEGA BONK', text: 'Bonk 50 times without a break, and see what falls out of the sky.' },
  { id: 'march', title: 'A real map', text: 'Guy bought an atlas. The countries look like countries now, and your army marches over them.' },
  { id: 'rock', title: 'A third kind of raid', text: 'They run off with their snacks. A huge rock follows your mouse, and it is not here to talk.' },
  { id: 'stunts', title: 'Meatballs, melons, a train', text: 'Something stands in front of every place now. Bonk it a few times and stand back.' },
];
/** More than this at once is homework. The newest ones win. */
export const NEWS_AT_ONCE = 6;
