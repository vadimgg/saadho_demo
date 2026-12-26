import { useCallback, useEffect, useLayoutEffect, useState } from 'react';
import { flushSync } from 'react-dom';

/**
 * Whether a row's items all fit side by side on one line, each within its own column (the
 * mantra's syllables in MantraRow). Checked as useNavLayout checks the header: the row is
 * laid out on one line for a moment by marking it (data-measuring, which the row's CSS
 * keeps on one line), and every item is asked whether its contents spill past its column.
 * No paint happens in between, so the try is never seen. Checked again when the row's width
 * changes and when the fonts arrive (they change the words' widths).
 *
 * rowRef: the row, whose children are the items. Returns true while they fit.
 */
export function useOneRow(rowRef) {
  const [fits, setFits] = useState(true);

  const measure = useCallback(() => {
    const row = rowRef.current;
    if (!row) return;
    row.dataset.measuring = '';
    // A pixel's grace for rounding
    const ok = [...row.children].every((item) => item.scrollWidth <= item.clientWidth + 1);
    delete row.dataset.measuring;
    setFits(ok);
  }, [rowRef]);

  // On every render, before the paint: what the row holds may have changed
  useLayoutEffect(measure);

  useEffect(() => {
    const row = rowRef.current;
    if (!row) return;
    const check = () => flushSync(measure);
    const ro = 'ResizeObserver' in window ? new ResizeObserver(check) : null;
    ro?.observe(row);
    document.fonts?.ready.then(check);
    return () => ro?.disconnect();
  }, [rowRef, measure]);

  return fits;
}
