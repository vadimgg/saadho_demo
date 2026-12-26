import { useHydrated, useNow } from './hooks.js';

/*
  Pretending, to see the site as it is at another moment:
    ?now=2026-12-13T07:45:00+05:30   that moment, and time goes on from there
*/

let ahead = null;

/** How far the pretended moment is from the real one, in ms; 0 without one. */
function offset() {
  if (ahead === null) {
    // A '+' typed in an address arrives as a space: put it back
    const asked = new URLSearchParams(window.location.search).get('now')?.replace(' ', '+');
    ahead = (asked && Date.parse(asked) - Date.now()) || 0;
  }
  return ahead;
}

/** The present moment (or the pretended one), kept up to date; null in the built HTML, which
    is the same on every day. */
export function usePreviewNow() {
  const real = useNow();
  return useHydrated() ? new Date(real.getTime() + offset()) : null;
}
