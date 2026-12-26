import { useEffect, useState } from 'react';
import { useMediaQuery } from '../../../lib/hooks.js';
import { afterTransitions } from '../../../lib/motion.js';

// Two words share a line when their tops lie closer than this share of a line's height
const SAME_LINE = 0.5;

/**
 * The lines a text is set in, as the browser has set it in `el` (its one text node): each
 * word measured where it stands, without rewrapping anything to find out (a Range over it),
 * and the words whose tops lie together joined into one line. So the lines drawn from them
 * break exactly where the plain text does, and going back to it moves nothing.
 * Returns the lines' texts, or null where there is no text to measure.
 */
function linesOf(el) {
  const node = el?.firstChild;
  if (node?.nodeType !== Node.TEXT_NODE) return null;
  const range = document.createRange();
  const lines = [];
  let top = null;
  for (const word of node.data.matchAll(/\S+/g)) {
    range.setStart(node, word.index);
    range.setEnd(node, word.index + word[0].length);
    const box = range.getClientRects()[0];
    if (!box) continue;
    if (top === null || Math.abs(box.top - top) > box.height * SAME_LINE) {
      lines.push([]);
      top = box.top;
    }
    lines[lines.length - 1].push(word[0]);
  }
  return lines.length ? lines.map((words) => words.join(' ')) : null;
}

/**
 * A title whose lines rise, one after another, out of an invisible line under each (the
 * numeral window gallery's, RisingTitle): once, as its section arrives.
 *
 * Before then the title waits unseen. Arriving in sight, once the face has loaded (so the
 * lines are the ones the reader will see), its lines are found as the browser has set them
 * and drawn as lines that rise (RisingTitle); once the last has risen, the title is plain
 * text again, so it wraps afresh as the screen changes. Arriving unseen (`still`), it is
 * simply there. Under reduced motion it is never split: it fades in whole.
 *
 * ref:     the title's own element, holding the plain text while it waits (RisingTitle's root)
 * text:    the title (a string; anything else is shown as it is)
 * arrival: { arrived, still }, the opening's useArrival
 * Returns { phase, lines }:
 *   phase: 'waiting' (unseen, before it arrives) | 'rising' (drawn as `lines`) | 'shown'
 *   lines: the lines' texts once found (null before), so what follows can wait its turn
 */
export function useRisingLines(ref, text, { arrived, still }) {
  const reduced = useMediaQuery('(prefers-reduced-motion: reduce)');
  const [lines, setLines] = useState(null);
  const [risen, setRisen] = useState(false);
  // Whether it rises at all: arriving in sight, with motion allowed, and a text to split
  const rises = arrived && !still && !reduced && typeof text === 'string';

  // Arrived: find the lines, once the face they are set in is in (a fallback face wraps
  // differently). None to find (an empty title), it is simply shown
  useEffect(() => {
    if (!rises || lines || risen) return;
    let live = true;
    document.fonts.ready.then(() => {
      if (!live) return;
      const found = linesOf(ref.current);
      if (found) setLines(found);
      else setRisen(true);
    });
    return () => {
      live = false;
    };
  }, [rises, lines, risen, ref]);

  // Every line has risen: back to the plain text, which breaks where the lines did
  useEffect(() => {
    if (!lines || risen) return;
    let live = true;
    afterTransitions(ref.current).then(() => live && setRisen(true));
    return () => {
      live = false;
    };
  }, [lines, risen, ref]);

  const phase = !arrived || (rises && !lines && !risen) ? 'waiting' : lines && !risen ? 'rising' : 'shown';
  return { phase, lines };
}
