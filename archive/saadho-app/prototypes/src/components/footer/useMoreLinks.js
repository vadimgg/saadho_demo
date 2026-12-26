import { useState } from 'react';
import { FOOTER_FOLDED } from '../../lib/breakpoints.js';
import { useMediaQuery } from '../../lib/hooks.js';

/**
 * The footer's columns of links, folded away on a phone behind one control (FooterLinks) so the
 * page ends short, and always open where there is room. Returns { folded, open, toggle }:
 * `open` is whether the columns show.
 */
export function useMoreLinks() {
  const folded = useMediaQuery(FOOTER_FOLDED);
  const [asked, setAsked] = useState(false);
  return { folded, open: !folded || asked, toggle: () => setAsked((v) => !v) };
}
