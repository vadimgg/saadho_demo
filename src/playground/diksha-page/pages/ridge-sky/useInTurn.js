import { useEffect, useRef, useState } from 'react';

/**
 * How many of a row of things have had their turn: as many as the reader has reached (`count`), but one after another, never two at once, however fast they scroll. What has had
 * its turn keeps it, when one goes back up too.
 *
 * pause: between two turns, in ms
 */
export function useInTurn(count, pause) {
  const [shown, setShown] = useState(0);
  const last = useRef(-Infinity);
  useEffect(() => {
    if (shown >= count) return undefined;
    const turn = setTimeout(() => {
      last.current = performance.now();
      setShown(shown + 1);
    }, Math.max(0, last.current + pause - performance.now()));
    return () => clearTimeout(turn);
  }, [shown, count, pause]);
  return shown;
}
