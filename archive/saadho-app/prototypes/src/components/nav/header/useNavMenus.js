import { useCallback, useEffect, useRef, useState } from 'react';
import { useDismiss } from '../../../lib/hooks.js';
import { isPlainClick } from '../../../lib/links.js';
import { cx } from '../../../lib/cx.js';

/* Hover intent: deliberate pauses (not animation timings), so a pointer passing over
   the bar doesn't flash panels open, and a slip off the edge doesn't snap one shut */
const HOVER_OPEN_MS = 140;
const HOVER_CLOSE_MS = 240;

/**
 * Which of the header's panels or cards is open (one at a time: a section's key,
 * 'donate', 'account' or 'signin'), and the wiring that opens and closes them.
 *
 *   Full layout: hover intent (a short pause before opening, none when moving from one
 *   open panel to another, a longer one before closing). Touch and pen taps go to the
 *   links. Keyboard: focusing an item opens it; Tab continues into its panel.
 *   Compact layout: there is no hover there, and no panels (their links aren't shown),
 *   so only the cards open, each on a tap (or Enter) of its button, and close on a
 *   second tap.
 *   Everywhere: a click outside, or Esc, closes; Esc from inside a card puts focus back
 *   on its button. Whatever is open lets go when the layout changes.
 *
 * rootRef:   the header (clicks outside it close).
 * panelKeys: the keys whose panels share the sheet (moving between them is instant).
 * compact:   the compact layout is showing (useNavLayout).
 *
 * Returns { openKey, close, toggle, itemProps, triggerProps }.
 * itemProps(key, options) gives an item its class (nav__item, plus is-open) and handlers:
 *   className  extra classes for the item
 *   form       the item holds a form: its button opens it (not focus), and a step
 *              swapping inside it may drop focus for a moment, so only focus truly
 *              moving elsewhere closes it
 *   holdOpen   () => true while the item must not fold away on hover-out
 * triggerProps(key, { link }) goes on the button that opens a card: its ref (Esc comes
 *   back to it), aria-expanded, and a click that opens or closes the card. A link
 *   (link: true) does so only in the compact layout; elsewhere, and for a click meant
 *   for a new tab or window, it goes to its page.
 */
export function useNavMenus(rootRef, { panelKeys, compact = false }) {
  const [shown, setShown] = useState(null);
  const timer = useRef(null);
  const triggers = useRef(new Map());

  // Set during render, so nothing open is ever drawn in the other layout
  const [layout, setLayout] = useState(compact);
  if (layout !== compact) {
    setLayout(compact);
    setShown(null);
  }
  useEffect(() => () => clearTimeout(timer.current), [compact]);

  // In the compact layout only the cards open
  const openKey = compact && panelKeys.includes(shown) ? null : shown;

  const close = useCallback(() => setShown(null), []);
  useDismiss(rootRef, openKey !== null, close);

  const panelOpen = panelKeys.includes(openKey);

  const hoverOpen = (key) => (e) => {
    if (e.pointerType !== 'mouse' || compact) return;
    clearTimeout(timer.current);
    timer.current = setTimeout(() => setShown(key), panelOpen ? 0 : HOVER_OPEN_MS);
  };
  const hoverClose = (e) => {
    if (e.pointerType !== 'mouse' || compact) return;
    // Never fold away a form someone is typing into; a click outside or Esc closes it
    const typing = document.activeElement?.matches('input, select, textarea');
    if (typing && e.currentTarget.contains(document.activeElement)) return;
    clearTimeout(timer.current);
    timer.current = setTimeout(() => setShown(null), HOVER_CLOSE_MS);
  };
  const focusOpen = (key) => () => {
    clearTimeout(timer.current);
    setShown(key);
  };
  const closeIf = (key) => setShown((k) => (k === key ? null : k));
  const blurClose = (key) => (e) => {
    if (!e.currentTarget.contains(e.relatedTarget)) closeIf(key);
  };
  const blurCloseForm = (key) => (e) => {
    if (e.relatedTarget && !e.currentTarget.contains(e.relatedTarget)) closeIf(key);
  };
  const toggle = (key) => () => {
    clearTimeout(timer.current);
    setShown((k) => (k === key ? null : key));
  };
  // Esc from inside the open card (useDismiss closes it): back to its button, rather than
  // focus being dropped as the card folds away out of reach
  const escBack = (key) => (e) => {
    if (e.key === 'Escape' && openKey === key) triggers.current.get(key)?.focus();
  };

  const itemProps = (key, { className, form = false, holdOpen } = {}) => ({
    className: cx('nav__item', className, openKey === key && 'is-open'),
    onPointerEnter: hoverOpen(key),
    onPointerLeave: holdOpen
      ? (e) => {
          if (!holdOpen()) hoverClose(e);
        }
      : hoverClose,
    onFocus: form || compact ? undefined : focusOpen(key),
    onBlur: form ? blurCloseForm(key) : blurClose(key),
    onKeyDown: escBack(key),
  });

  const triggerProps = (key, { link = false } = {}) => ({
    ref: (el) => {
      if (el) triggers.current.set(key, el);
      else triggers.current.delete(key);
    },
    'aria-expanded': openKey === key,
    onClick: (e) => {
      if (link && !(compact && isPlainClick(e))) return;
      e.preventDefault();
      toggle(key)();
    },
  });

  return { openKey, close, toggle, itemProps, triggerProps };
}
