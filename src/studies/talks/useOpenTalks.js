import { useCallback, useEffect, useLayoutEffect, useState } from 'react';

/**
 * Which talks are open: { open: a Set of their ids, turn(id) }. Kept with the page's step in the browser's
 * history as it is left, so coming back from a talk finds them open, at the height the reader's place
 * was measured by (useReturn); a visit begins with none.
 * talks: those of this list; there may be others beside it (a year's each), which say their own
 */
export function useOpenTalks(talks) {
  const [open, setOpen] = useState(() => new Set());

  useLayoutEffect(() => {
    const { opened } = window.history.state ?? {};
    const back = performance.getEntriesByType('navigation')[0]?.type === 'back_forward';
    if (opened && back) setOpen(new Set(opened));
  }, []);

  useEffect(() => {
    const leave = () => {
      const { opened = [], ...state } = window.history.state ?? {};
      const own = new Set(talks.map(({ id }) => id));
      window.history.replaceState({ ...state, opened: [...opened.filter((id) => !own.has(id)), ...[...open].filter((id) => own.has(id))] }, '');
    };
    window.addEventListener('pagehide', leave);
    return () => window.removeEventListener('pagehide', leave);
  }, [open, talks]);

  const turn = useCallback((id) => {
    setOpen((was) => {
      const now = new Set(was);
      if (!now.delete(id)) now.add(id);
      return now;
    });
  }, []);
  return { open, turn };
}
