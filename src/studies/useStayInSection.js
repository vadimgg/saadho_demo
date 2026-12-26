import { useCallback, useEffect, useRef } from 'react';

/**
 * Keeps the reader in a section whose design changes. Choosing never moves the page, except when
 * the new design is so much shorter that they would be left in the section after it: then the
 * section comes back under the header.
 *
 * ref:    what holds the section's menu, over the whole of its .page-part, or of the part it is for
 *         (SectionMenu)
 * design: the design on show
 * Returns what to call just before another is chosen.
 */
export function useStayInSection(ref, design) {
  // Where the section ended on the screen, before the change
  const before = useRef(null);

  useEffect(() => {
    if (before.current === null) return;
    const ended = before.current;
    before.current = null;
    // Once the design has measured and laid itself out
    let frame = requestAnimationFrame(() => {
      frame = requestAnimationFrame(() => {
        if (!ref.current) return;
        const menu = ref.current.firstElementChild;
        const middle = window.innerHeight / 2;
        // One that ended in the screen's upper half already is left there while its menu has room
        const least = ended >= middle ? middle : parseFloat(getComputedStyle(menu).top) + menu.offsetHeight;
        if (ref.current.getBoundingClientRect().bottom < least) ref.current.closest('[data-part], .page-part').scrollIntoView();
      });
    });
    return () => cancelAnimationFrame(frame);
  }, [design, ref]);

  return useCallback(() => {
    // One in a line of its own stands before what changes, which can't leave it behind
    if (ref.current?.closest('[data-part-in]')) return;
    // A section with nothing to choose has no menu, so nothing to call this
    before.current = ref.current?.getBoundingClientRect().bottom ?? null;
  }, [ref]);
}
