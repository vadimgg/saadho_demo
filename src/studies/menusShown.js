import { useSyncExternalStore } from 'react';

/*
  Whether the studies' menus are on show, remembered in this browser: the Studies button's on and
  off. ?studies=0 leaves the button and the menus out altogether, for a screenshot of a page.
*/

const KEY = 'saadho-studies';
const listeners = new Set();
const follow = (l) => {
  listeners.add(l);
  return () => listeners.delete(l);
};

const remembered = () => {
  try {
    return localStorage.getItem(KEY) !== 'off';
  } catch {
    // No storage here (a private window): on, and kept only until the page is left
    return true;
  }
};
let shown;

/** Whether this page offers its studies at all. */
export const offersStudies = () => new URLSearchParams(window.location.search).get('studies') !== '0';

export function showMenus(on) {
  shown = on;
  try {
    localStorage.setItem(KEY, on ? 'on' : 'off');
  } catch {
    // Not remembered, then
  }
  listeners.forEach((l) => l());
}

/** Whether the menus are on show (on, the first time). */
export const useMenusShown = () => useSyncExternalStore(follow, () => offersStudies() && (shown ??= remembered()));
