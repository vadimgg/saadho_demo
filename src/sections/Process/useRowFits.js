import { useCallback, useEffect, useLayoutEffect, useState } from 'react';
import { flushSync } from 'react-dom';

/**
 * Whether a list's steps can stand side by side: true while they fit in one row, each step at
 * least as wide as the design's CSS asks of it there (its min-width in the row), else false, and
 * the design stacks them. Measured, never counted, so more steps or longer words simply stack:
 * the list is laid out as its row for a moment (data-measuring, which the design's CSS treats as
 * its row) and fits when nothing runs past it. Which it is stands on the list as data-layout, 'row' or
 * 'column': before React, rowFits.js has said so already. Checked again before each paint, and
 * whenever the list's size changes or the fonts arrive, so the wrong layout is never seen. While measuring,
 * the design's CSS changes only where things stand, never hides them: display: none would
 * cancel a stroke being drawn.
 *
 * listRef: the list (ProcessLine, ProcessSentence). Returns true when it fits in a row.
 */
export function useRowFits(listRef) {
  const [fits, setFits] = useState(false);

  const measure = useCallback(() => {
    const list = listRef.current;
    if (!list) return;
    list.dataset.measuring = '';
    // A pixel's grace, for widths that fall on a fraction of one
    const ok = list.scrollWidth <= list.clientWidth + 1;
    delete list.dataset.measuring;
    list.dataset.layout = ok ? 'row' : 'column';
    setFits(ok);
  }, [listRef]);

  // After every render, so new content is laid out right before it is painted
  useLayoutEffect(measure);

  useEffect(() => {
    const list = listRef.current;
    if (!list || !('ResizeObserver' in window)) return;
    const check = () => flushSync(measure);
    const ro = new ResizeObserver(check);
    ro.observe(list);
    document.fonts?.ready.then(check);
    return () => ro.disconnect();
  }, [listRef, measure]);

  return fits;
}
