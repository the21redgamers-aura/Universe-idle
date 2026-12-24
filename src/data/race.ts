/** The race with the last Guy: he stands on the map where he was at this moment of his own run. */
export const RACE = {
  /** Every so many places you are ahead of him, he gives you a high five. */
  every: 3,
  /** What a high five is worth, in seconds of income. */
  loot: 30,
  /** What he says about it, in turn. */
  lines: [
    'I took it slower. I had a sandwich.',
    'In my day this place had a line.',
    'Slow down. No, wait. Go faster.',
    'I am not crying. It is windy.',
    'That is my rock, by the way. Keep it.',
    'I told everyone about you. Everyone was a goat.',
    'You run like somebody who never carried an elephant.',
    'My knees are proud of you.',
  ],
  /** What he says when he is in front. */
  ahead: [
    'Take your time. I brought a chair.',
    'I am not waiting. I am looking at the view.',
    'Do you want a hint? It is bonking.',
  ],
} as const;
