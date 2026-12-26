import { useMemo, useSyncExternalStore } from 'react';

/*
  What a study page tries, as its address says it, so a link to a choice shows that choice:
    ?<kind>=<design>        every section of that kind in another design (?faq=ask; designs.js)
    ?<kind>.<id>=<design>   only the section with that id, where a page has two of a kind
    ?theme= ?marks= …       the rest of what can be tried, all in choiceGroups.js

  Each section of a study page is an island of its own, and so are the page's controls, so what
  they share is kept here: the address, and the sections the page has.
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

/** Writes the address anew (no new step for the browser's back button). */
function rewrite(change) {
  const url = new URL(window.location.href);
  change(url.searchParams);
  window.history.replaceState(window.history.state, '', url);
  tell();
}

/* What has been chosen or taken back since the page opened: { key: name | null }. A page may have steps
   of its own for the back button (the talks' subjects), and going back through them changes what the
   page shows, not the design it is tried in. */
const made = {};
const make = (changes) => {
  Object.assign(made, changes);
  rewrite((params) => Object.entries(changes).forEach(([key, name]) => (name === null ? params.delete(key) : params.set(key, name))));
};
window.addEventListener('popstate', () => make(made));

/** Makes a choice in a group (choiceGroups.js). One that needs no saying leaves the address. */
export const choose = (group, name) =>
  make({ [group.key]: name === group.unsaid ? null : name });

/** Takes every choice in these groups back: the page's own looks. */
export const takeBack = (groups) => make(Object.fromEntries(groups.flatMap((g) => g.keys).map((key) => [key, null])));

/** The one of `names` the address asks for, or `own` when it asks for none there is. */
export const chosen = (choices, key, names, own) => (names.includes(choices.get(key)) ? choices.get(key) : own);

/* The page's sections, as they arrive: { kind, id, designs, design, content } */
let sections = [];

/** Adds a section to the page's; returns how to take it out again. */
export function join(section) {
  sections = [...sections, section];
  tell();
  return () => {
    sections = sections.filter((s) => s !== section);
    tell();
  };
}

/** The page's sections, as they arrive. */
export const useSections = () => useSyncExternalStore(follow, () => sections);
