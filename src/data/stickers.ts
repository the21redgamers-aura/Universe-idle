/** Stickers for weapons. Each is there once: a weapon carries one, and you can peel it off and stick it somewhere else any time. */
export type StickerId = 'star' | 'goose' | 'smile' | 'clip' | 'bolt';
export interface StickerDef {
  id: StickerId;
  name: string;
  text: string;
  joke: string;
  /** How you get it: so many of one weapon, or the level it waits on. */
  owned?: number;
  level?: string;
}

export const STICKER = {
  /** The weapon with the Gold Star hits this much harder. */
  star: 1.3,
  /** With the Angry Goose, but only against walls. */
  goose: 2,
  /** Part of the weapon's might that every bonk earns on top. */
  smile: 0.05,
  /** How often each of them counts in team-ups. */
  clip: 1.6,
  /** How much faster its Move rests. */
  bolt: 2,
} as const;

/** New ones go at the end: saves remember them by their place in this list. */
export const STICKERS: StickerDef[] = [
  { id: 'star', name: 'Gold Star', text: `This weapon hits ${STICKER.star}x as hard.`, joke: 'Good job, weapon.', owned: 150 },
  { id: 'goose', name: 'Angry Goose', text: `This weapon hits walls ${STICKER.goose}x as hard.`, joke: 'Nobody told the wall it was only a sticker.', owned: 200 },
  { id: 'smile', name: 'Smiley', text: `Every bonk also earns ${STICKER.smile * 100}% of this weapon's might.`, joke: 'It has been smiling since the factory. Nobody knows why.', level: 'solar' },
  { id: 'clip', name: 'Paper Clip', text: `Each of this weapon counts as ${STICKER.clip} in team-ups.`, joke: 'Holds things together. Things and an elephant, too.', level: 'galaxy' },
  { id: 'bolt', name: 'Lightning', text: `The Move of this weapon is ready ${STICKER.bolt}x as fast.`, joke: 'Peel fast. It is a bit charged.', level: 'universe' },
];
