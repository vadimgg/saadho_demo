import { useCallback, useEffect, useLayoutEffect, useState } from 'react';

/**
 * Which talks are open: { open: a Set of their ids, turn(id) }. Kept with the page's step in the browser's
 * history as it is left, so coming back from a talk finds them open, at the height the reader's place
 * was measured by (useReturn); a visit begins with none.
 */
export function useOpenTalks() {
  const [open, setOpen] = useState(() => new Set());

  useLayoutEffect(() => {
    const { opened } = window.history.state ?? {};
    const back = performance.getEntriesByType('navigation')[0]?.type === 'back_forward';
    if (opened && back) setOpen(new Set(opened));
  }, []);

  useEffect(() => {
    const leave = () => window.history.replaceState({ ...window.history.state, opened: [...open] }, '');
    window.addEventListener('pagehide', leave);
    return () => window.removeEventListener('pagehide', leave);
  }, [open]);

  const turn = useCallback((id) => {
    setOpen((was) => {
      const now = new Set(was);
      if (!now.delete(id)) now.add(id);
      return now;
    });
  }, []);
  return { open, turn };
}
