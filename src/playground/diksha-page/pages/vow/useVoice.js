import { useCallback, useState } from 'react';
import { useArrivals, useFocusCount } from '#lib/hooks.js';

/** Where a line has been read past, from the top of the screen (0–1): what isn't said by then is said at once. */
const GONE_BY = 0.3;

/**
 * Lines said one after another, as a voice says them, once, on the way down. A line is said once it has come up into the screen (useArrivals) and the one
 * before it is through, so the voice never runs ahead of the reader. Nor does it hold them up: lines they have scrolled past take their ink
 * together, and what they leapt over, or came upon from below, is simply there.
 *
 *   const { isSaid, goOn, isThrough, mark } = useVoice(lines, count);
 *   <p ref={(el) => (lines.current[i] = el)} className={cx(isSaid(i) && 'is-said')} data-arrived={mark(i)} onTransitionEnd={() => goOn(i)}>
 *
 * lines:     a ref holding the lines' elements, in order;  count: how many there are
 * isSaid(i): whether line i is being said, or has been
 * goOn(i):   to be called as line i is through
 * isThrough: all of them are
 * mark(i):   what to write as its data-arrived (useArrival)
 */
export function useVoice(lines, count) {
  const { reached, still, mark } = useArrivals(lines);
  const goneBy = useFocusCount(lines, useCallback(() => window.innerHeight * GONE_BY, []));
  // How many are through
  const [through, setThrough] = useState(0);
  let next = through;
  while (next < reached && (still[next] || next < goneBy)) next++;
  if (next !== through) setThrough(next);
  const isSaid = (i) => i < Math.min(next + 1, reached);
  return {
    isSaid,
    goOn: (i) => setThrough((now) => (i === now ? now + 1 : now)),
    isThrough: next >= count,
    mark,
  };
}
