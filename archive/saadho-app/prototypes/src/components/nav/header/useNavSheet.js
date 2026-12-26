import { useEffect, useState } from 'react';
import { afterTransitions } from '../../../lib/motion.js';

/**
 * How the header's cream sheet moves as panels open, switch and close (navbar.css):
 *   folding    just let go (of a panel or the phone menu): for a moment the bar keeps its
 *              paper while the sheet folds up into it (.nav--folding delays the tone)
 *   switching  moved from one panel straight to another: the new list needn't wait for
 *              the fold, so it arrives as soon as the last one has faded (.nav--switching)
 *   height     the open panel's own height, which the panel reports (onPanelHeight, from
 *              SectionPanel), so any number of pages (or a long label that wraps) fits;
 *              kept from the last panel while the sheet folds away
 *   ripple     Donate opened from closed: its sheet spreads from the pill instead of
 *              unfolding (.nav--ripple), and drains back into it as it closes; moving over
 *              to another panel, the usual sheet takes over at once
 * Folding and switching are set during render, so each lands in the same style change
 * as the open or close itself; the height is measured before the browser paints.
 *
 * Returns { folding, switching, ripple, height, onPanelHeight }.
 * rootRef: the header; sectionKey: the open panel's key (or null); menuOpen: the phone menu;
 * rippleKey: the panel whose sheet ripples out (Donate's).
 */
export function useNavSheet({ rootRef, sectionKey, menuOpen, rippleKey }) {
  const [height, setHeight] = useState(null);

  const [ripple, setRipple] = useState(false);
  const sheetOpen = sectionKey !== null || menuOpen;
  const [wasOpen, setWasOpen] = useState(sheetOpen);
  const [folding, setFolding] = useState(false);
  if (sheetOpen !== wasOpen) {
    setWasOpen(sheetOpen);
    setFolding(!sheetOpen);
  }
  useEffect(() => {
    if (!folding) return;
    // The bar's tone waits for the fold, then clears (navbar.css, .nav--folding): once
    // everything letting go set moving in the header has settled, back to the quick tone
    let live = true;
    afterTransitions(rootRef.current).then(() => {
      if (!live) return;
      setFolding(false);
      setRipple(false);
    });
    return () => {
      live = false;
    };
  }, [folding, rootRef]);

  const [shownKey, setShownKey] = useState(sectionKey);
  const [switching, setSwitching] = useState(false);
  if (sectionKey !== shownKey) {
    setShownKey(sectionKey);
    setSwitching(sectionKey !== null && shownKey !== null);
    // Closing keeps the ripple, so it drains; it ends with the fold (above)
    if (sectionKey !== null) setRipple(sectionKey === rippleKey && shownKey === null);
  }

  return { folding, switching, ripple, height, onPanelHeight: setHeight };
}
