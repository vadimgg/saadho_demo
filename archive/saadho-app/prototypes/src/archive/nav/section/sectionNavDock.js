import { useLayoutEffect, useSyncExternalStore } from 'react';

/*
  The header and a page's section navigator are one pane of glass with one tone. While the
  navigator's pane is docked under the header, <html data-section-nav="light|dark"> says so,
  with the tone sampled once, at the bar's lower edge (what is about to be read):
    - the header's own panes step back (navbar.css), and the navigator's pane carries the
      glass from the header's top to the bar's foot (section-nav.css);
    - the app gives the header that tone in place of its own sample (useSectionNavTone).
  While its sheet is open, and while it folds, <html data-section-nav-sheet="open|folding">
  says so too: the navigator's paper then reaches up under the header, the tone it gives is
  'light' (the paper's), and the header's light changes at a sheet's pace, as with its own
  panels (navbar.css, --tone-sheet-*), so header, bar and sheet are one cream sheet.
  Gone, the header samples for itself again. One attribute, as data-nav-layout is, so the
  header never learns about sections.
*/

const ATTR = 'sectionNav';
const SHEET = 'sectionNavSheet';

/**
 * Writes the dock: `tone` ('light' | 'dark') while `docked`, and the sheet's phase
 * ('open' | 'folding' | null); nothing once unmounted.
 */
export function useSectionNavDock(docked, tone, sheet) {
  useLayoutEffect(() => {
    const root = document.documentElement;
    if (docked) root.dataset[ATTR] = tone;
    else delete root.dataset[ATTR];
    if (docked && sheet) root.dataset[SHEET] = sheet;
    else delete root.dataset[SHEET];
  }, [docked, tone, sheet]);
  useLayoutEffect(
    () => () => {
      delete document.documentElement.dataset[ATTR];
      delete document.documentElement.dataset[SHEET];
    },
    [],
  );
}

const follow = (onChange) => {
  const mo = new MutationObserver(onChange);
  mo.observe(document.documentElement, { attributes: true, attributeFilter: ['data-section-nav'] });
  return () => mo.disconnect();
};

/** The docked navigator's tone ('light' | 'dark'), or null when none is docked: for the header. */
export function useSectionNavTone() {
  return useSyncExternalStore(follow, () => document.documentElement.dataset[ATTR] ?? null);
}
