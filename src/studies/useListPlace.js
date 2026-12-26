import { useLayoutEffect } from 'react';

// A list with less room than this turns the other way, if there is more there (px)
const TOO_LITTLE = 240;
// The least between a list and the screen's side (px)
const EDGE = 12;

/**
 * Where an open list stands: under what opened it, or over it where there is too little room, and
 * never taller than the room there is (--room), as the page scrolls under it too. Over a menu that
 * is itself down among the controls at the screen's foot, it stands clear of them (--lift). It ends where its
 * menu does, or further on where it would pass the screen's left edge (--aside). The header's
 * and the bottom's room to keep clear of is the list's scroll-margin (study-menu.css), since only
 * CSS knows how tall they are.
 */
export function useListPlace(open, openerRef, listRef) {
  useLayoutEffect(() => {
    if (!open) return;
    const list = listRef.current;
    let up = false;
    const place = () => {
      const { top, bottom } = openerRef.current.getBoundingClientRect();
      const { scrollMarginTop, scrollMarginBottom } = getComputedStyle(list);
      const foot = window.innerHeight - parseFloat(scrollMarginBottom);
      const above = Math.min(top, foot) - parseFloat(scrollMarginTop);
      const below = foot - bottom;
      if ((up ? above : below) < TOO_LITTLE) up = above > below;
      list.toggleAttribute('data-up', up);
      list.style.setProperty('--aside', `${Math.max(0, EDGE + list.offsetWidth - list.offsetParent.getBoundingClientRect().right)}px`);
      list.style.setProperty('--lift', `${Math.max(0, top - foot)}px`);
      list.style.setProperty('--room', `${Math.max(0, up ? above : below)}px`);
    };
    place();
    window.addEventListener('scroll', place, { passive: true });
    window.addEventListener('resize', place);
    return () => {
      window.removeEventListener('scroll', place);
      window.removeEventListener('resize', place);
    };
  }, [open, openerRef, listRef]);
}
