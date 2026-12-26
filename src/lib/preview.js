import { useSyncExternalStore } from 'react';
import { useHydrated, useNow } from './hooks.js';

/*
  Prototype: what stands in for the real thing until there is one. Two things in a page's address
  preview it, on every page:
    ?now=2026-12-13T07:45:00+05:30   as if it were this moment (a Sunday's doors open, or live)
    ?user=1 or ?user=0               someone signed in, or nobody (otherwise as this browser was left)
  When people really sign in, usePreviewPerson gives way to their account, and usePreviewNow to
  useNow (hooks.js).
*/

const asked = (name) => new URLSearchParams(window.location.search).get(name);

/** Prototype: the time now, moved to the one the address asks for; null in the built HTML. */
export function usePreviewNow() {
  const hydrated = useHydrated();
  const now = useNow();
  return hydrated ? new Date(now.getTime() + shift()) : null;
}

// How far the moment asked for is from the page's own opening, worked out once
let shiftMs;
function shift() {
  if (shiftMs !== undefined) return shiftMs;
  // A + typed in an address arrives as a space (…T07:45:00+05:30)
  const then = Date.parse(asked('now')?.replace(' ', '+'));
  shiftMs = Number.isNaN(then) ? 0 : then - Date.now();
  return shiftMs;
}

/** Prototype: whoever signs in, any number and any six digits, is this person. */
const PERSON = { name: 'Vani Sharma', contact: '+91 98765 43210' };
/** Prototype: said under the code's boxes. */
export const ANY_CODE = 'Prototype: any 6 digits will do.';

const KEY = 'saadho-proto-user';
// What was done on this page, which outweighs its address, and stands in for storage where the
// browser keeps none
let signedInHere = null;
const listeners = new Set();

function person() {
  const inAddress = asked('user');
  if (signedInHere === null && (inAddress === '1' || inAddress === '0')) return inAddress === '1' ? PERSON : null;
  try {
    return localStorage.getItem(KEY) === '1' ? PERSON : null;
  } catch {
    return signedInHere ? PERSON : null;
  }
}

function set(signedIn) {
  signedInHere = signedIn;
  try {
    localStorage.setItem(KEY, signedIn ? '1' : '0');
  } catch {
    /* remembered on this page only */
  }
  listeners.forEach((l) => l());
}
const signIn = () => set(true);
const signOut = () => set(false);

// Another tab, or a page the Back button brings back as it was, may have signed in or out since
function follow(listener) {
  listeners.add(listener);
  window.addEventListener('storage', listener);
  window.addEventListener('pageshow', listener);
  return () => {
    listeners.delete(listener);
    window.removeEventListener('storage', listener);
    window.removeEventListener('pageshow', listener);
  };
}

/** Prototype: { user, signIn, signOut }. user: { name, contact }, null for nobody, or undefined
    until the browser can say (the built HTML is everyone's). */
export function usePreviewPerson() {
  const user = useSyncExternalStore(follow, person, () => undefined);
  return { user, signIn, signOut };
}
