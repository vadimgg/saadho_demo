import { useCallback, useState } from 'react';
import { useFocusCount } from '#lib/hooks.js';

// Where a line of a list counts as read to: a little below the middle of the screen
const READ_AT = 0.74;

/** How many of a list's items one has read to, never fewer than before. itemsRef: a ref with their elements, in order. */
export function useReadCount(itemsRef) {
  const line = useCallback(() => window.innerHeight * READ_AT, []);
  const count = useFocusCount(itemsRef, line);
  const [most, setMost] = useState(0);
  if (count > most) setMost(count);
  return most;
}
