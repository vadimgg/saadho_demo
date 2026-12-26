import { useEffect, useState } from 'react';

/**
 * Whether a docked pane is riding at the foot of the screen (ContributionDock): held there by
 * `position: sticky; bottom: …` while its place in the page is still below, landed once the
 * reader reaches that place. Its place is a mark laid just after it in the page (markRef),
 * which never moves with it: the pane rides while the mark is below the line the pane is held
 * on (the screen's foot less the pane's own `bottom`, read from its CSS, so the room kept for
 * the phone's bottom bar counts). Nothing is measured while scrolling: an IntersectionObserver
 * watches the mark, and is set up again when the window changes size (the bar comes and goes
 * with the layout).
 *
 * paneRef: the sticky pane. markRef: the mark after it.
 * Returns true while it rides.
 */
export function useDockRiding(paneRef, markRef) {
  const [riding, setRiding] = useState(false);
  useEffect(() => {
    const pane = paneRef.current;
    const mark = markRef.current;
    if (!pane || !mark || !('IntersectionObserver' in window)) return;
    let io = null;
    const watch = () => {
      io?.disconnect();
      const held = parseFloat(getComputedStyle(pane).bottom) || 0;
      io = new IntersectionObserver(
        ([e]) => setRiding(!e.isIntersecting && e.boundingClientRect.top > e.rootBounds.bottom),
        { rootMargin: `0px 0px ${-held}px 0px` },
      );
      io.observe(mark);
    };
    watch();
    window.addEventListener('resize', watch);
    return () => {
      window.removeEventListener('resize', watch);
      io.disconnect();
    };
  }, [paneRef, markRef]);
  return riding;
}
