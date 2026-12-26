import { useLayoutEffect, useRef, useState } from 'react';

const firstLink = (article) => article?.querySelector('a, button');

/**
 * Keeps the reader's place as the list grows at either end, or begins elsewhere, and takes the keyboard
 * on to what came. Each is called with the press, before the list changes:
 *   older()  the first of what is added at the foot
 *   newer()  the last of what is added above; the talk that stood first stays where it is on the screen
 *   begin()  the list begins at another time: its top comes under the header
 * within: a ref to the list, which says by its scroll-margin how far under the header it comes
 * count:  how many articles it shows
 */
export function useListGrown(within, count) {
  const asked = useRef(null);
  // The list may begin again just as it was: then only this has changed
  const [, tick] = useState(0);
  const articles = () => within.current.querySelectorAll('article');

  useLayoutEffect(() => {
    if (!asked.current) return;
    const { way, had, top } = asked.current;
    const now = articles();
    if (way !== 'begin' && had >= count) return;
    asked.current = null;
    if (way === 'newer') window.scrollBy({ top: now[count - had].getBoundingClientRect().top - top, behavior: 'instant' });
    if (way === 'begin') within.current.scrollIntoView({ block: 'start', behavior: 'instant' });
    firstLink(now[{ older: had, newer: count - had - 1, begin: 0 }[way]])?.focus({ preventScroll: true });
  });

  const ask = (way) => () => {
    asked.current = { way, had: count, top: articles()[0]?.getBoundingClientRect().top };
    tick((n) => n + 1);
  };
  return { older: ask('older'), newer: ask('newer'), begin: ask('begin') };
}
