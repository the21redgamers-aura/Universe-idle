/** Big Builds: from the Solar System on, every level has one giant machine to put together. Every number and word of it is here. */
export interface BuildDef {
  name: string;
  about: string;
  /** In the order they are built. */
  pieces: { name: string; text: string }[];
  /** What the button says, and what you hear when it hits. */
  fire: string;
  boom: string;
  done: string;
}

export const BUILDS: Record<string, BuildDef> = {
  solar: {
    name: 'The Moon Slingshot', about: 'For throwing a moon. A small one. We checked with it first.',
    pieces: [
      { name: 'Two Very Tall Poles', text: 'Birds up there have never seen a bird.' },
      { name: 'The Rubber Band', text: 'Made of nine million smaller rubber bands.' },
      { name: 'A Comfy Seat', text: 'For the moon. It has a cushion.' },
      { name: 'A Duck With Binoculars', text: 'Does the aiming. Paid in bread.' },
      { name: 'One Small Moon', text: 'It said yes. It always wanted to travel.' },
    ],
    fire: 'Throw the moon!', boom: 'MOON!', done: 'The Moon Slingshot is ready! Once in every siege it can throw a moon at the wall.',
  },
  galaxy: {
    name: 'The Disco Cannon', about: 'Nobody can guard a wall and dance at the same time.',
    pieces: [
      { name: 'Two Ferris Wheels', text: 'Good wheels. The cabins still have people in them.' },
      { name: 'The Barrel', text: 'Used to be a waterslide.' },
      { name: 'Forty Speakers', text: 'Thirty-nine of them play the kazoo part.' },
      { name: 'The Sparkle Tank', text: 'Full of glitter. You will find it in your socks for years.' },
      { name: 'A Mirror Ball', text: 'As big as a planet, and much better at parties.' },
    ],
    fire: 'Start the party!', boom: 'PARTY!', done: 'The Disco Cannon is ready! Once in every siege it can throw a party into the wall.',
  },
  universe: {
    name: 'The Cosmic Can Opener', about: 'Every wall is a can, if your opener is big enough.',
    pieces: [
      { name: 'The Left Handle', text: 'Takes four whales to lift. They like the exercise.' },
      { name: 'The Right Handle', text: 'Just like the left one. The whales sighed.' },
      { name: 'The Gear', text: 'One turn takes a week. Do not stand in the teeth.' },
      { name: 'The Blade', text: 'Sharper than anything Guy ever said.' },
      { name: 'The Winding Key', text: 'Righty tighty, lefty galaxy.' },
    ],
    fire: 'Open the wall!', boom: 'POP!', done: 'The Cosmic Can Opener is ready! Once in every siege it can open the wall a bit.',
  },
  multiverse: {
    name: 'The Copy Machine', about: 'Put in one rock. Get out all of them.',
    pieces: [
      { name: 'The Big Box', text: 'So big that it has its own weather. Mostly drizzle.' },
      { name: 'The Paper Tray', text: 'Always empty. Nobody ever says who emptied it.' },
      { name: 'The Glass', text: 'Please do not sit on it. Guy sat on it.' },
      { name: 'A Lake of Toner', text: 'Two ducks went in. Two very elegant ducks came out.' },
      { name: 'The Green Button', text: 'Makes copies. Has a paper jam on Mondays.' },
    ],
    fire: 'Copy the rock!', boom: 'COPIES!', done: 'The Copy Machine is ready! Once in every siege it can throw a pile of rocks at the wall.',
  },
};

export const BUILD = {
  /** Retirements on the level before the plans turn up. */
  fromPrestiges: 2,
  /** A piece costs this share of the health of a place. Each piece belongs to a later place, counted from 0. */
  costShare: 0.4,
  places: [5, 6, 7, 8, 9],
  /** Damage to places and walls for every piece, on this level and for good. */
  damage: 0.06,
  /** What one shot of the finished machine takes off a wall. */
  wallShare: 0.2,
  /** How long the shot is in the air, in seconds. Only for the picture. */
  flight: 0.75,
} as const;
