import { useEffect, useRef } from 'react';

/**
 * "Show more" takes the keyboard on, to the first of what it added.
 * within: a ref to the list;  count: how many articles it shows
 * Returns what to call with the press that adds them.
 */
export function useFirstNew(within, count) {
  const from = useRef(null);
  useEffect(() => {
    if (from.current === null || from.current >= count) return;
    within.current.querySelectorAll('article')[from.current]?.querySelector('a, button')?.focus({ preventScroll: true });
    from.current = null;
  }, [within, count]);
  return () => {
    from.current = count;
  };
}
