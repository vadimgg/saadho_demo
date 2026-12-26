import { useState } from 'react';

/** How far on from `from` to `to`, both shares of the day: always forward, less than a whole day. */
const onward = (from, to) => (((to - from) % 1) + 1) % 1;

/**
 * Where the sky clock's marker stands (ScheduleSky): a turn of the dial, clockwise from noon at
 * its top, for the hour `at` (a share of the day, 0 at midnight), so 6:30 sits just above the
 * left of the horizon and 18:30 just below its right. When the hour changes (another batch is
 * chosen) the turn goes on to it as time does, never back: from dawn to dusk over the day's
 * half, and from dusk back to dawn under the horizon, through the night. So the turn keeps
 * counting, and the dial's CSS only has to ease from one to the next.
 * Returns the turn, in turns.
 */
export function useSkyTurn(at) {
  const [sky, setSky] = useState(() => ({ at, turn: at - 0.5 }));
  if (sky.at === at) return sky.turn;
  // Adjusted while rendering, from the last hour shown, so the new turn is drawn at once
  const turn = sky.turn + onward(sky.at, at);
  setSky({ at, turn });
  return turn;
}
