import { useCallback } from 'react';
import { useFocusCount } from '../../../lib/hooks.js';

// Where a row becomes the one being read: the middle of the screen, where the word behind
// the rows stands
const FOCUS_LINE = 0.5;

/**
 * Which row of an index is being read (ListIndex): the last whose top has come up past the
 * middle of the screen (useFocusCount, an IntersectionObserver), so the word behind the rows
 * and the row's numeral follow the reader. -1 until the first row comes up to the middle;
 * the last row stays the one read once passed, while the closing words under it are read.
 *
 * rowsRef: a ref holding the rows' elements, in order.
 */
export function useIndexFocus(rowsRef) {
  const line = useCallback(() => window.innerHeight * FOCUS_LINE, []);
  return useFocusCount(rowsRef, line) - 1;
}
