import { useCallback, useEffect, useRef, useState } from 'react';

/** How far the page may move under an open sheet before it folds: a finger settling, not a scroll */
const FOLD_AFTER_PX = 24;

/**
 * The section navigator's sheet: open or folded, and every way of folding it.
 *
 * It folds on Esc (focus going back to the toggle), on a tap or click outside the navigator,
 * when focus moves out of it, and when the page scrolls on under it. Opening from the
 * keyboard with ↓ (or ↑) puts focus on the current row; in the sheet, ↑ ↓ Home End move
 * between the rows, and Tab moves on as usual.
 *
 * rootRef: the navigator; toggleRef: the button that opens it; rowsRef: the rows' buttons,
 * in order; current: the current row's index.
 * Returns { open, setOpen, toggle, onToggleKeyDown, onRowsKeyDown, onBlur }.
 */
export function useSectionSheet({ rootRef, toggleRef, rowsRef, current }) {
  const [open, setOpen] = useState(false);
  const focusRow = useRef(null);

  const toggle = useCallback(() => setOpen((o) => !o), []);

  useEffect(() => {
    if (!open) return;
    // Opened from the keyboard: on to its row, once it can take focus
    if (focusRow.current != null) {
      rowsRef.current[focusRow.current]?.focus();
      focusRow.current = null;
    }
    const y = window.scrollY;
    const onKey = (e) => {
      if (e.key !== 'Escape') return;
      setOpen(false);
      toggleRef.current?.focus();
    };
    const onDown = (e) => rootRef.current && !rootRef.current.contains(e.target) && setOpen(false);
    const onScroll = () => Math.abs(window.scrollY - y) > FOLD_AFTER_PX && setOpen(false);
    document.addEventListener('keydown', onKey);
    document.addEventListener('pointerdown', onDown);
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => {
      document.removeEventListener('keydown', onKey);
      document.removeEventListener('pointerdown', onDown);
      window.removeEventListener('scroll', onScroll);
    };
  }, [open, rootRef, toggleRef, rowsRef]);

  const onToggleKeyDown = (e) => {
    if (e.key !== 'ArrowDown' && e.key !== 'ArrowUp') return;
    e.preventDefault();
    if (open) {
      rowsRef.current[Math.max(0, current)]?.focus();
      return;
    }
    focusRow.current = Math.max(0, current);
    setOpen(true);
  };

  const onRowsKeyDown = (e) => {
    const rows = rowsRef.current.filter(Boolean);
    const at = rows.indexOf(document.activeElement);
    const to = { ArrowDown: at + 1, ArrowUp: at - 1, Home: 0, End: rows.length - 1 }[e.key];
    if (to === undefined || at < 0) return;
    e.preventDefault();
    rows[Math.min(rows.length - 1, Math.max(0, to))].focus();
  };

  // Focus moving somewhere else on the page folds it (a click on nothing focusable is the
  // outside tap's, above)
  const onBlur = (e) => {
    if (open && e.relatedTarget && !rootRef.current?.contains(e.relatedTarget)) setOpen(false);
  };

  return { open, setOpen, toggle, onToggleKeyDown, onRowsKeyDown, onBlur };
}
