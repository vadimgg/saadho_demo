import { useSyncExternalStore } from 'react';

/*
  What this device remembers of the talks, and nothing else does: where each film was left, the last
  one watched, and those saved for later. Without storage (a private window) it lasts as long as the page.
    { at: { <talk>: second }, last: <talk> | null, saved: [<talk>, …] }
*/
const KEY = 'saadho-talks';
const NOTHING = { at: {}, last: null, saved: [] };
// A film is worth going on with once it is under way and until it is nearly over
const BEGUN = 15;
const NEARLY_OVER = 30;
// How often, in seconds of film, its place is written down
const EVERY = 4;

const listeners = new Set();
let kept = null;

function read() {
  if (kept) return kept;
  try {
    kept = { ...NOTHING, ...JSON.parse(localStorage.getItem(KEY)) };
  } catch {
    kept = NOTHING;
  }
  return kept;
}

function keep(change) {
  kept = { ...read(), ...change };
  try {
    localStorage.setItem(KEY, JSON.stringify(kept));
  } catch {
    // Kept for this page only
  }
  listeners.forEach((tell) => tell());
}

const follow = (tell) => {
  // Another tab, or this page brought back by the browser
  const again = (e) => {
    if (e.type === 'storage' && e.key !== KEY) return;
    kept = null;
    tell();
  };
  listeners.add(tell);
  window.addEventListener('storage', again);
  return () => {
    listeners.delete(tell);
    window.removeEventListener('storage', again);
  };
};

/** What is remembered, as it changes; nothing in the built page. */
export const useKept = () => useSyncExternalStore(follow, read, () => NOTHING);

/** A film is at this second: written down from time to time, and forgotten once it is seen to its end. */
export function leftAt({ id, seconds }, second) {
  const { at, last } = read();
  if (second < BEGUN || Math.abs(second - (at[id] ?? 0)) < EVERY) return;
  if (second < seconds - NEARLY_OVER) {
    keep({ at: { ...at, [id]: Math.floor(second) }, last: id });
    return;
  }
  if (!(id in at)) return;
  const { [id]: _, ...others } = at;
  keep({ at: others, last: last === id ? null : last });
}

/** Saves a talk for later, or takes it off the list again. */
export function save(id) {
  const { saved } = read();
  keep({ saved: saved.includes(id) ? saved.filter((one) => one !== id) : [id, ...saved] });
}

/** Where a talk's film goes on from, and how much of it has been watched in %, if it was left part way. */
export const placeIn = ({ at }, { id, seconds }) => (at[id] ? { from: at[id], done: Math.round((at[id] / seconds) * 100) } : { from: 0 });
