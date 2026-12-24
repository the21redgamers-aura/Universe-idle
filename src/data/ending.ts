/** The very end: what Guy sees when he looks up, the three things you can do about it, and who was in it. */
import type { Ending } from './types.ts';

export const FINALE = {
  captions: [
    'The first Guy puts down the original rock. He has waited a long time to do that.',
    'Then he points up, past the blue lines.',
    'There is a desk.',
    'There is a hand, and the hand has a pencil.',
    'Somebody has been drawing all of this. Every rock. Every goose. Every Guy.',
    'It was you. Go on, draw something.',
  ],
  /** Without motion there is one picture, so there is one text. */
  still: 'There is a desk, and a hand with a pencil. Somebody has been drawing all of this. It was you. Go on, draw something.',
  button: 'So, what happens now?',
};

export const CHOICES: Record<Ending, { icon: string; name: string; text: string }> = {
  rule: { icon: 'crownBig', name: 'Rule the notebook', text: 'Page 13. Page 14. Every new page doubles your loot and more, so the numbers get very, very silly.' },
  free: { icon: 'openDoor', name: 'Free the notebook', text: 'Everybody gets the day off. See who they all are when nobody is bonking them.' },
  turn: { icon: 'penPage', name: 'Turn the page', text: 'A fresh page, one guy and one rock. Pick a new pen, and start again much stronger.' },
};

/** What everybody does on their day off, in the order of the weapons. */
export const DAY_OFF: Record<string, string[]> = {
  earth: [
    'is teaching a rock to sit', 'opened a branch', 'is waving at everybody, twice', 'made pancakes. They bounce.', 'is standing over there, but you can reach',
    'hugged a tree. It was mutual.', 'gives to the poor, mostly sandwiches', 'has a lovely roast in the oven', 'is an elephant and needs no job', 'landed. Finally.',
    'is enjoying the quiet. BOOM. Sorry.', 'is reloading the dishwasher', 'made a snow angel, by accident', 'parked. It took all day.', 'is in the tub until further notice',
    'is going around once more', 'missed the bus', 'has pressed the button. It was the elevator.', 'is sure this is safe', 'was updated and now likes ducks',
  ],
  solar: [
    'visits Gary. They look at rocks.', 'sleeps on the results', 'is wearing sunscreen indoors', 'went up. Will call.', 'is Kevin',
    'is resting on a small planet', 'cannot fit in the picture', 'tells the cows about space', 'reads in the dark, without a lamp', 'has met BOLT-ON 3000. They only beep.',
  ],
  galaxy: [
    'knits meteor warmers', 'plays one last song, for the ninth time', 'cleaned the galaxy behind the ears', 'is Guy, also', 'chased a comet and caught it. Now what?',
    'is still humming', 'ate the buffet. Not the food. The buffet.', 'swept up after himself', 'zzz', 'serves spaghetti in one very long piece',
  ],
  universe: [
    'said yes to something', 'fell asleep. The neighbors know.', 'was here yesterday', 'folded the towels. All of them, everywhere.', 'is going around once more, once more',
    'took the scenic route home', 'may or may not be on holiday', 'got three strikes and a pizza', 'made enough popcorn for a movie about popcorn', 'turned everything off, and on again',
  ],
  multiverse: [
    'recycles', 'got back what she sent', 'framed a stain', 'found the plot. It was behind the couch.', 'took a paper boat, for a change',
    'went on vacation. So did she.', 'is chewing on a brochure', 'is reading a new book. It gets better at the end.', 'forgot what day it is, on purpose', 'is up',
  ],
};
export const CREDITS = {
  start: 'One Guy, One Rock',
  drawnBy: 'Drawn by: you.',
  geese: 'The goose played itself. It would like more lines.',
  end: 'No rocks were harmed. One was thrown a lot.',
  button: 'Back to the notebook',
};
