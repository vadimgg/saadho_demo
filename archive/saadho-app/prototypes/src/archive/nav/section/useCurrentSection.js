import { useEffect, useState } from 'react';

/**
 * Which of a page's sections is being read: the one lying across a reading line drawn over
 * the screen `line` px from the top (the section navigator puts it at its own lower edge, so
 * a section becomes current as its first edge slides under the bar, together with its colour).
 * Sections lie edge to edge, so one is always under the line between the first section's top
 * and the last one's end; however short or tall a section is, it is current exactly while it
 * fills the line.
 *
 * ids:   the sections' element ids, in page order.
 * line:  the reading line's distance from the top of the screen, in px.
 * share: optional; moves the line this share of the rest of the screen further down (0.33:
 *        a third of the way from `line` to the screen's foot), kept true as the window resizes.
 * Returns the index of the current section, or -1 when none is under the line: above the
 * first (in the hero) or past the last (the closing call, the footer).
 *
 * Nothing is measured while scrolling: an IntersectionObserver watches a 1px band across the
 * screen at the line (as useSurfaceUnder does). If the page draws a section afresh (another
 * design of it), the new element is picked up.
 */
export function useCurrentSection(ids, line, share = 0) {
  const [index, setIndex] = useState(-1);
  const key = ids.join('\n');
  useEffect(() => {
    if (!('IntersectionObserver' in window) || !key) return;
    const list = key.split('\n');
    const under = new Set();
    let io = null;
    let els = [];
    const watch = () => {
      io?.disconnect();
      under.clear();
      els = list.map((id) => document.getElementById(id));
      const at = Math.round(line + share * Math.max(0, window.innerHeight - line));
      const below = Math.max(0, window.innerHeight - at - 1);
      io = new IntersectionObserver(
        (entries) => {
          for (const e of entries) {
            if (e.isIntersecting) under.add(e.target);
            else under.delete(e.target);
          }
          // Where two edges meet on the line in the same frame, the later section wins: it
          // is the one arriving
          let at = -1;
          els.forEach((el, i) => under.has(el) && (at = i));
          setIndex(at);
        },
        { rootMargin: `${-at}px 0px ${-below}px 0px` },
      );
      els.forEach((el) => el && io.observe(el));
      if (!els.some(Boolean)) setIndex(-1);
    };
    // Watch again only when a section's element is replaced
    const mo = new MutationObserver(() => {
      if (list.some((id, i) => document.getElementById(id) !== els[i])) watch();
    });
    watch();
    mo.observe(document.body, { subtree: true, childList: true });
    window.addEventListener('resize', watch);
    return () => {
      window.removeEventListener('resize', watch);
      mo.disconnect();
      io.disconnect();
    };
  }, [key, line, share]);
  return index;
}
