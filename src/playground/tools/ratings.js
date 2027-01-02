import { useMemo, useSyncExternalStore } from 'react';
import { followers } from '#lib/followers.js';
import { CHANGED } from '../../tasks/waits.js';

/*
  What the owner thinks of a version, in one press: good, not, or archive. It is kept in tasks/ratings.json (tasks/server/ratings.js), and seen at once.
*/
export const RATINGS = { good: 'Good', not: 'Not', archive: 'Archive' };

const API = '/tasks/api/ratings';
const { follow, tell } = followers();
/** { ratings: { 'diksha-page/ridge': 'good' }, wrong: why the last one wasn't kept, isKnown: the server has told them } */
let now = { ratings: {}, wrong: '', isKnown: false };
let isAsked = false;
let asked = 0;

/** before: the ratings as they were, for one that isn't kept */
async function ask(options, before = now.ratings) {
  const n = ++asked;
  isAsked = true;
  let next;
  try {
    const response = await fetch(API, options);
    const answer = await response.json();
    next = { ratings: answer.ratings ?? before, wrong: answer.wrong ?? '', isKnown: true };
  } catch {
    next = { ratings: before, wrong: options ? 'The site isn’t answering just now, so this isn’t kept yet. Please press it again in a moment.' : '', isKnown: true };
  }
  // The newest answer counts
  if (n !== asked) return;
  now = next;
  tell();
}
const load = () => ask();
import.meta.hot?.on(CHANGED, () => isAsked && load());

function followRatings(one) {
  if (!isAsked) load();
  return follow(one);
}

/** is: one of RATINGS, or null, which takes it back */
export function rate(id, is) {
  const before = now.ratings;
  const { [id]: _, ...others } = before;
  now = { ...now, ratings: is ? { ...others, [id]: is } : others, wrong: '' };
  tell();
  ask({ method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ on: id, is }) }, before);
}

/** { ratings, wrong, isKnown } of all there is, by 'piece/version'. */
export const useAllRatings = () => useSyncExternalStore(followRatings, () => now);

/** Those of one piece, by its versions. */
export function useRatings({ name }) {
  const { ratings, wrong, isKnown } = useAllRatings();
  return useMemo(() => ({ ratings: Object.fromEntries(Object.entries(ratings).filter(([id]) => id.startsWith(`${name}/`)).map(([id, is]) => [id.slice(name.length + 1), is])), wrong, isKnown }), [ratings, wrong, isKnown, name]);
}
