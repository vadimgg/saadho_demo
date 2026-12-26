import { useMemo, useSyncExternalStore } from 'react';
import { MARK_SET_NAMES } from './marks.js';

/*
  What a study page tries, as its address says it, so a link to a choice shows that choice:
    ?<kind>=<design>   every section of that kind in another design (?faq=ask; designs.js)
    ?theme=<name>      the whole page in another colour theme
    ?marks=<name>      its flames and beads drawn in another set (marks.js)
    ?tray=<design>     the bottom bar's card of pages in another design (trays/trays.js)
    ?shrine=linga      the passage over Ardhanarishvara, over the Shivalinga instead
    ?daybreak=<name>   how the night's flow ends: DAYBREAKS, in paintings.js
    ?tz=<zone>         the schedule as someone in another time zone sees it (?tz=America/New_York)

  Each section of a study page is an island of its own, and so is the switcher, so what they share
  is kept here: the address, and the sections the page has.
*/

const listeners = new Set();
const tell = () => listeners.forEach((l) => l());
const follow = (l) => {
  listeners.add(l);
  window.addEventListener('popstate', l);
  return () => {
    listeners.delete(l);
    window.removeEventListener('popstate', l);
  };
};

/** The address's choices, as they change. */
export function useChoices() {
  const search = useSyncExternalStore(follow, () => window.location.search);
  return useMemo(() => new URLSearchParams(search), [search]);
}

/** Makes a choice, and keeps it in the address (no new step for the browser's back button). */
export function choose(key, value) {
  const url = new URL(window.location.href);
  url.searchParams.set(key, value);
  window.history.replaceState(window.history.state, '', url);
  tell();
}

/** The one of `names` the address asks for, or `own` when it asks for none there is. */
export const chosen = (choices, key, names, own) => (names.includes(choices.get(key)) ? choices.get(key) : own);

/* The page's sections, for the switcher: { kind, id, designs, design, content }, in page order */
let sections = [];

/** Adds a section to the switcher; returns how to take it out again. */
export function join(section) {
  sections = [...sections, section].sort((a, b) => a.at - b.at);
  tell();
  return () => {
    sections = sections.filter((s) => s !== section);
    tell();
  };
}

/** The page's sections, as they arrive. */
export const useSections = () => useSyncExternalStore(follow, () => sections);

/** The colour themes to try: the pages' own (styles/theme.css) and Valley (theme-studies.css). */
export const THEMES = ['dusk', 'nightfall', 'valley'];

export { MARK_SET_NAMES };
