import { useCallback, useEffect, useLayoutEffect, useRef, useState, useSyncExternalStore } from 'react';
import { flushSync } from 'react-dom';
import { useMediaQuery } from '../../lib/hooks.js';
import { NAV_COMPACT } from '../../lib/breakpoints.js';

/**
 * Which layout the navigation uses, decided in one place:
 *   'full'     the laptop header: logo · section links · Donate · Sign in / you
 *   'compact'  logo · Sign in / you · ☰, with the phone menu and the bottom bar
 *
 * Compact on narrow screens (NAV_COMPACT), and also whenever the full header's row
 * doesn't fit the window. So whatever the content (more sections, longer labels, edited
 * in the CMS), the links never collide: the header simply hands over to the ☰, and comes
 * back as soon as there's room. Each width always gets the same answer, however you
 * arrived at it.
 *
 * The answer goes on <html data-nav-layout="full|compact">, which every part's CSS
 * follows (header, phone menu, bottom bar, --nav-h, the page's padding for the bar). It
 * is set and checked before the browser paints, so the wrong layout is never seen.
 *
 * Checking: while compact, the row is laid out full for a moment by marking the row
 * itself (data-measuring), whose compact rules let go of it (the header's parts' CSS).
 * Only the header's row changes, never <html>, so the menu and the bottom bar (and their
 * running motion) are untouched. It checks only when the answer could change: the
 * layout itself, the window's or the row's size, the fonts arriving, and what the row
 * holds (new content, signing in or out), not on every render.
 *
 * rowRef: the header's row (.nav__inner). Returns true when compact.
 */
export function useNavLayout(rowRef) {
  const narrow = useMediaQuery(NAV_COMPACT);
  const [tooTight, setTooTight] = useState(false);
  const compact = narrow || tooTight;

  const narrowNow = useRef(narrow);
  narrowNow.current = narrow;

  // Does the full row fit right now? (No paint happens in between, so the try is never seen.)
  const measure = useCallback(() => {
    const row = rowRef.current;
    if (!row || narrowNow.current) return;
    const trying = document.documentElement.dataset.navLayout !== 'full';
    if (trying) row.dataset.measuring = '';
    const fits = row.scrollWidth <= row.clientWidth;
    if (trying) delete row.dataset.measuring;
    setTooTight(!fits);
  }, [rowRef]);

  // Apply the layout, then check the row in it
  useLayoutEffect(() => {
    document.documentElement.dataset.navLayout = compact ? 'compact' : 'full';
    measure();
  }, [compact, measure]);

  // …and again when the window or row resizes, the fonts arrive (they change the labels'
  // widths), or the row's contents change. Settled at once, so it lands before the paint.
  useEffect(() => {
    const row = rowRef.current;
    if (!row) return;
    const check = () => flushSync(measure);
    const ro = 'ResizeObserver' in window ? new ResizeObserver(check) : null;
    ro?.observe(row);
    const mo = new MutationObserver(check);
    mo.observe(row, { childList: true, subtree: true, characterData: true });
    window.addEventListener('resize', check);
    document.fonts?.ready.then(check);
    return () => {
      ro?.disconnect();
      mo.disconnect();
      window.removeEventListener('resize', check);
    };
  }, [rowRef, measure]);

  return compact;
}

const followLayout = (onChange) => {
  const mo = new MutationObserver(onChange);
  mo.observe(document.documentElement, { attributes: true, attributeFilter: ['data-nav-layout'] });
  return () => mo.disconnect();
};

/**
 * Archive: for the archived section navigator (src/archive/nav/section); no live part reads it.
 * The layout useNavLayout decided ('full' | 'compact'), for a part outside the header whose
 * script must follow it (the page's section navigator), as the CSS follows
 * <html data-nav-layout>. Read from that attribute, so there is still one decision.
 */
export function useNavLayoutName() {
  return useSyncExternalStore(followLayout, () => document.documentElement.dataset.navLayout ?? 'full');
}
