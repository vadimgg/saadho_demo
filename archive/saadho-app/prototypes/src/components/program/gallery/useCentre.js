import { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react';
import { prefersReducedMotion } from '../../../lib/motion.js';

// How long the row must lie still before its scroll counts as ended, where the browser can't
// say so itself (no scrollend event): a pause, not a CSS duration
const STILL_MS = 160;

/**
 * A gallery's row of photos that the reader moves along sideways, which settles with one photo
 * at its centre (the centred studies: lamp, glow, niche): which photo that is, whether the row
 * has come to rest, a step to the next or the previous, a way to bring any one to the centre,
 * the keys, and the room the row keeps at either end so that its first and last photos can
 * come to the centre too. The row scrolls itself, by touch, trackpad or keys (the browser's
 * own scroll, never taken over: a mouse's wheel still scrolls the page); nothing here moves it
 * but a step or a goTo. Under reduced motion those go at once rather than gliding.
 *
 * What the row's CSS gives it: `overflow-x: auto`, `scroll-snap-type: x mandatory`, and
 * `padding-inline: var(--centre-start) var(--centre-end)`, which this sets on the row from the
 * first and last photos' widths (measured, and again whenever they or the row change size);
 * each item `scroll-snap-align: center` and `scroll-snap-stop: always`, so one swipe goes one
 * photo. Emphasis (scale, light) belongs to what is inside an item, never to the item itself,
 * so the places it snaps to never move.
 *
 * rowRef:   the scrolling row
 * itemsRef: its items, in order
 * count:    how many there are
 * start:    the photo the row opens on, at the centre (the first by default); a row that opens
 *           on the second shows the first beside it from the start
 * Returns { at, settled, told, atStart, atEnd, goTo(i), step(dir), onKeyDown }:
 *   at       the photo at the centre now (it changes as one crosses the centre, mid-scroll)
 *   settled  whether the row has come to rest (false while it moves), so a caption may wait
 *   told     the photo the reader last moved to, once the row rests there (null until they
 *            move), for a polite live region to name (GalleryStatus)
 *   onKeyDown  for the row, once it has focus: ←/→ a photo each way, Home and End to the ends
 */
export function useCentre(rowRef, itemsRef, count, start = 0) {
  const [at, setAt] = useState(start);
  const [settled, setSettled] = useState(true);
  const [told, setTold] = useState(null);
  // Where a step or a goTo is taking the row, so quick presses add up rather than restart
  const target = useRef(null);
  const opened = useRef(false);
  const atRef = useRef(start);
  atRef.current = at;

  // The room at either end: half the row less half its first (last) photo, in whole pixels,
  // rounded down: rounded up, the first photo's centre would fall half a pixel past the row's
  // start, and the browser would scroll the row that half pixel by itself as the page loads
  useLayoutEffect(() => {
    const row = rowRef.current;
    const items = itemsRef.current.slice(0, count).filter(Boolean);
    if (!row || !items.length) return;
    const first = items[0];
    const last = items[items.length - 1];
    const measure = () => {
      const half = row.clientWidth / 2;
      row.style.setProperty('--centre-start', `${Math.max(0, Math.floor(half - first.offsetWidth / 2))}px`);
      row.style.setProperty('--centre-end', `${Math.max(0, Math.floor(half - last.offsetWidth / 2))}px`);
    };
    measure();
    // Once, before the first paint: the row opens with `start` at the centre
    const opening = itemsRef.current[start];
    if (start > 0 && opening && !opened.current) {
      opened.current = true;
      const r = row.getBoundingClientRect();
      const b = opening.getBoundingClientRect();
      row.scrollLeft += Math.round(b.left + b.width / 2 - (r.left + row.clientWidth / 2));
    }
    const ro = new ResizeObserver(measure);
    [row, first, last].forEach((el) => ro.observe(el));
    return () => ro.disconnect();
  }, [rowRef, itemsRef, count, start]);

  // The photo at the centre: the one crossing a thin band down the row's middle (watched, so
  // nothing is measured while it scrolls); between two, the last one keeps it
  useEffect(() => {
    const row = rowRef.current;
    const items = itemsRef.current.slice(0, count).filter(Boolean);
    if (!row || !items.length || !('IntersectionObserver' in window)) return;
    const io = new IntersectionObserver(
      (entries) => {
        for (const e of entries) if (e.isIntersecting) setAt(items.indexOf(e.target));
      },
      { root: row, rootMargin: '0px -49.5% 0px -49.5%', threshold: 0 },
    );
    items.forEach((el) => io.observe(el));
    return () => io.disconnect();
  }, [rowRef, itemsRef, count]);

  // Moving and resting: the row is moving from its first scroll until the browser says it has
  // ended (or, where it can't, until it has lain still a moment); at rest, the photo it rests
  // on is the one the reader moved to. That one is measured, once, at rest: a scroll that ends
  // at once (a jump, reduced motion) ends before the band above has seen it cross. Only a rest
  // on another photo is news: the row settling where it already was (the browser nudging it as
  // the page loads, a swipe that springs back) tells nothing
  useEffect(() => {
    const row = rowRef.current;
    if (!row) return;
    const native = 'onscrollend' in window;
    let still = null;
    let restedOn = atRef.current;
    const rest = () => {
      const r = row.getBoundingClientRect();
      const mid = r.left + row.clientWidth / 2;
      let nearest = atRef.current;
      let best = Infinity;
      itemsRef.current.forEach((el, i) => {
        if (!el) return;
        const b = el.getBoundingClientRect();
        const off = Math.abs(b.left + b.width / 2 - mid);
        if (off < best) [best, nearest] = [off, i];
      });
      target.current = null;
      setAt(nearest);
      setSettled(true);
      if (nearest !== restedOn) setTold(nearest);
      restedOn = nearest;
    };
    const onScroll = () => {
      setSettled(false);
      if (native) return;
      clearTimeout(still);
      still = setTimeout(rest, STILL_MS);
    };
    row.addEventListener('scroll', onScroll, { passive: true });
    if (native) row.addEventListener('scrollend', rest);
    return () => {
      clearTimeout(still);
      row.removeEventListener('scroll', onScroll);
      row.removeEventListener('scrollend', rest);
    };
  }, [rowRef, itemsRef]);

  const last = count - 1;

  // Brings photo i to the centre of the row: measured from where it lies now, so photos of
  // every width land true. The row's own scroll, so the page never moves
  const goTo = useCallback(
    (i) => {
      const row = rowRef.current;
      const to = Math.min(Math.max(i, 0), last);
      const item = itemsRef.current[to];
      if (!row || !item) return;
      const r = row.getBoundingClientRect();
      const b = item.getBoundingClientRect();
      const left = Math.round(row.scrollLeft + b.left + b.width / 2 - (r.left + row.clientWidth / 2));
      target.current = to;
      row.scrollTo({ left, behavior: prefersReducedMotion() ? 'instant' : 'smooth' });
    },
    [rowRef, itemsRef, last],
  );

  const step = useCallback((dir) => goTo((target.current ?? atRef.current) + dir), [goTo]);

  const onKeyDown = useCallback(
    (e) => {
      if (e.altKey || e.ctrlKey || e.metaKey) return;
      const to = { ArrowLeft: (target.current ?? atRef.current) - 1, ArrowRight: (target.current ?? atRef.current) + 1, Home: 0, End: last }[e.key];
      if (to === undefined) return;
      e.preventDefault();
      goTo(to);
    },
    [goTo, last],
  );

  return { at, settled, told, atStart: at <= 0, atEnd: at >= last, goTo, step, onKeyDown };
}
