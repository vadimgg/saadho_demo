import { useState } from 'react';

/**
 * Where the light along the mala set off from (MalaCount): the bead the reader was on before
 * their latest move, so each bead it passes on the way to the new one changes as the light
 * reaches it. Before any move, the bead they are on.
 *
 * at: the photo on show, from 0
 * Returns the bead the light set off from.
 */
export function useMalaPass(at) {
  const [pass, setPass] = useState({ at, from: at });
  // A move: kept while rendering, so the beads' timing is in place as they change
  if (pass.at !== at) {
    const next = { at, from: pass.at };
    setPass(next);
    return next.from;
  }
  return pass.from;
}
