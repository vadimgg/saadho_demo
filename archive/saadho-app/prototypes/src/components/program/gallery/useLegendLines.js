import { useEffect, useLayoutEffect, useState } from 'react';
import { afterTransitions } from '../../../lib/motion.js';

// Two words share a line when their tops lie closer than this share of a word's height
const SAME_LINE = 0.5;

// Where the browser may break a line: after a space, or after a hyphen inside a word
// ('Maha-abhishekam'), so a line drawn from these breaks where the plain text did
const PARTS = /[^\s-]*-+|[^\s-]+/g;

/**
 * The lines a text is set in, as the browser has set it in `el` (its one text node): each word
 * measured where it stands with a Range, without rewrapping anything to find out, and the words
 * whose tops lie together joined into one line, as the text stands between them. So the lines
 * drawn from them break exactly where the plain text does, and going back to it moves nothing.
 * Returns the lines' texts, or null where there is nothing to measure.
 */
function linesOf(el) {
  const node = el?.firstChild;
  if (node?.nodeType !== Node.TEXT_NODE) return null;
  const range = document.createRange();
  const lines = [];
  let top = null;
  for (const part of node.data.matchAll(PARTS)) {
    const end = part.index + part[0].length;
    range.setStart(node, part.index);
    range.setEnd(node, end);
    const box = range.getClientRects()[0];
    if (!box) continue;
    const line = lines[lines.length - 1];
    if (line && Math.abs(box.top - top) <= box.height * SAME_LINE) line.end = end;
    else {
      lines.push({ start: part.index, end });
      top = box.top;
    }
  }
  return lines.length ? lines.map(({ start, end }) => node.data.slice(start, end)) : null;
}

/**
 * The lines of a text that rise into place each time it is shown (LegendLines, the window
 * legend gallery's: a section's title as it arrives, a photo's name each time it comes to the
 * centre).
 *
 * Shown, it is set plain for a moment unseen (an earlier rise may still be drawn), its lines
 * found as the browser has set them, and drawn as lines that rise, all before the page is
 * painted; once the last has risen, it is plain text again, so it wraps afresh as the screen
 * changes. Where it may not rise (reduced motion, reached unseen, the face not yet loaded, so
 * its lines would not be the ones the reader will see), it stays plain and its own CSS fades it.
 *
 * ref:   the element holding the plain text while it isn't rising (LegendLines' root)
 * shown: whether it is on show; each time it comes on show it rises again
 * rises: whether it may rise in lines
 * Returns { round, lines }: which rise this is (so each draws its lines anew), and the lines'
 *   texts while it rises (null while it is plain)
 */
export function useLegendLines(ref, shown, rises) {
  const [state, setState] = useState({ round: 0, lines: null, measuring: false });

  // Shown: plain first, so the lines found are the plain text's
  useLayoutEffect(() => {
    if (!shown || !rises) return;
    setState((had) => ({ round: had.round + 1, lines: null, measuring: true }));
  }, [shown, rises]);

  // …then its lines, still before the page is painted
  useLayoutEffect(() => {
    if (!state.measuring) return;
    const lines = document.fonts.status === 'loaded' ? linesOf(ref.current) : null;
    setState((had) => ({ ...had, lines, measuring: false }));
  }, [state.measuring, ref]);

  // Every line has risen (or the rise was cut short): plain text again
  useEffect(() => {
    if (!state.lines) return;
    let live = true;
    afterTransitions(ref.current).then(() => live && setState((had) => (had.lines ? { ...had, lines: null } : had)));
    return () => {
      live = false;
    };
  }, [state.lines, ref]);

  return { round: state.round, lines: state.lines };
}
