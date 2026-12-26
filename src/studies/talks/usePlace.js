import { useCallback, useEffect, useState } from 'react';

/**
 * Which place is open before a subject is chosen in it. It is a step of the browser's: Back closes
 * it. A subject chosen from it is the page's own step (useTalksPage), from which Back returns here.
 * chosen: a subject is on show, so no place is open by itself
 * Returns [place, open(name | null), stand(name | null)]: `open` makes a step, `stand` only says
 * where the present one is.
 */
export function usePlace(chosen) {
  const [place, setPlace] = useState(null);
  useEffect(() => {
    const read = () => setPlace(window.history.state?.place ?? null);
    read();
    window.addEventListener('popstate', read);
    return () => window.removeEventListener('popstate', read);
  }, []);

  const write = useCallback((how, name) => {
    window.history[how]({ ...window.history.state, place: name }, '');
    setPlace(name);
  }, []);
  const open = useCallback((name) => write('pushState', name), [write]);
  const stand = useCallback((name) => write('replaceState', name), [write]);

  // The page's step to a subject took this one's place along
  useEffect(() => {
    if (chosen && window.history.state?.place) stand(null);
  }, [chosen, stand]);
  return [chosen ? null : place, open, stand];
}
