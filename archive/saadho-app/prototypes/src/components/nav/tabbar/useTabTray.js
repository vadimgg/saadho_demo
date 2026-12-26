import { createRef, useCallback, useEffect, useMemo, useState } from 'react';
import { afterTransitions } from '../../../lib/motion.js';

/**
 * The bottom bar's cards of pages (TabTray): a shortcut whose section has pages opens them in
 * a small card above the bar, in place of going straight to the section. One is open at a
 * time (openKey: the shortcut's key, or null); its tab opens and closes it (toggle).
 *
 * It closes when one of its pages is chosen (close), on Esc (focus returning to its tab if
 * it was in the card), when focus moves on past it, on a tap beside it (the bar's veil), when
 * the page scrolls or the address changes, and at once whenever the bar steps away (shown
 * false: the menu opening, the full header).
 *
 * refsOf(key): { tab, tray }, refs for the shortcut's button and its card (TabBar passes them
 * on), so the card can keep over its tab and focus can find its way back.
 * previousKey: while one card has been opened straight from another (Programs, then
 * Teachings), the one it replaced; null otherwise. A design may reshape one into the next.
 * leavingKey: a card closed, until its leaving motion has ended (afterTransitions); null
 * otherwise. The bar keeps what it became for that card until then (TabBar: joinsBar).
 */
const SHUT = { openKey: null, previousKey: null, leavingKey: null };

export function useTabTray(shown) {
  const [{ openKey, previousKey, leavingKey }, setState] = useState(SHUT);
  // The bar stepping away takes its card with it at once: nothing is left to see leave
  if (!shown && (openKey !== null || leavingKey !== null)) setState(SHUT);

  // One pair of refs per shortcut, made the first time it asks
  const refs = useMemo(() => new Map(), []);
  const refsOf = useCallback(
    (key) => {
      if (!refs.has(key)) refs.set(key, { tab: createRef(), tray: createRef() });
      return refs.get(key);
    },
    [refs],
  );

  const close = useCallback(() => setState((s) => ({ ...SHUT, leavingKey: s.openKey ?? s.leavingKey })), []);
  const toggle = useCallback(
    (key) =>
      setState((s) => (s.openKey === key ? { ...SHUT, leavingKey: key } : { openKey: key, previousKey: s.openKey, leavingKey: null })),
    [],
  );

  // The closed card's leaving: over once the motion it started has ended
  useEffect(() => {
    if (leavingKey === null) return;
    let live = true;
    afterTransitions(refs.get(leavingKey)?.tray.current).then(() => {
      if (live) setState((s) => (s.leavingKey === leavingKey ? { ...s, leavingKey: null } : s));
    });
    return () => {
      live = false;
    };
  }, [leavingKey, refs]);

  useEffect(() => {
    if (openKey === null) return;
    const { tab, tray } = refs.get(openKey);
    const onKey = (e) => {
      if (e.key !== 'Escape') return;
      if (tray.current?.contains(document.activeElement)) tab.current?.focus();
      close();
    };
    // Focus arriving anywhere but its card or a tab with pages (Tab past the last page, Shift+Tab
    // back past the tab, Menu pressed). On another tab with pages it stays: pressing that tab
    // switches straight to its card (previousKey), and a click focuses before it toggles
    const onFocus = (e) => {
      if (tray.current?.contains(e.target)) return;
      if ([...refs.values()].some((r) => r.tab.current?.contains(e.target))) return;
      close();
    };
    window.addEventListener('keydown', onKey);
    document.addEventListener('focusin', onFocus);
    window.addEventListener('scroll', close, { passive: true });
    window.addEventListener('hashchange', close);
    return () => {
      window.removeEventListener('keydown', onKey);
      document.removeEventListener('focusin', onFocus);
      window.removeEventListener('scroll', close);
      window.removeEventListener('hashchange', close);
    };
  }, [openKey, refs, close]);

  return { openKey, previousKey, leavingKey, toggle, close, refsOf };
}
