import { useCallback, useEffect, useRef, useState } from 'react';
import { prefersReducedMotion } from '../../../lib/motion.js';

// How far a finger must travel across the stage for a swipe, in px: past a tap's wobble, well
// short of a deliberate stroke
const SWIPE = 40;

/** The photo on show and those either side of it: the ones worth having fetched. */
const around = (i) => [i - 1, i, i + 1];

/**
 * One photo at a time (GalleryCandle): which one is on show, the reader's ways of changing it,
 * and which photos have been fetched. It never changes the photo by itself.
 *
 * count:     how many photos
 * railRef:   the rail of small frames, a sideways scroller; framesRef: its frames, in order.
 *            After each change the rail scrolls itself, never the page, so the frame on show
 *            and its neighbours stand clear of its fading ends (measured: its inline padding
 *            is that fade).
 * Returns {
 *   at:     the photo on show, from 0
 *   go(i):  show photo i, held between the first and the last (the gallery doesn't wrap)
 *   step(dir): the one before (-1) or after (1)
 *   near(i):   whether photo i is fetched: the one on show and those either side of it, and
 *              every one fetched before, so going back never fetches it again
 *   moved:  whether the reader has changed the photo yet (so a live region speaks only then)
 *   stageProps: for the stage: ←/→ and Home/End once it has focus, and a sideways swipe across
 *              it (pointer events; the stage's CSS leaves the page's own scroll and zoom to
 *              the browser with touch-action: pan-y pinch-zoom)
 * }
 */
export function useCandle(count, railRef, framesRef) {
  const [shown, setShown] = useState(0);
  const [moved, setMoved] = useState(false);
  const [fetched, setFetched] = useState(() => new Set(around(0)));
  // Held within the photos there are, should the content lose some while it is shown
  const at = Math.min(shown, Math.max(count - 1, 0));

  const go = useCallback(
    (i) => {
      const to = Math.min(Math.max(i, 0), count - 1);
      if (to === at) return;
      setShown(to);
      setMoved(true);
      setFetched((had) => (around(to).every((j) => had.has(j)) ? had : new Set([...had, ...around(to)])));
    },
    [at, count],
  );

  const step = useCallback((dir) => go(at + dir), [at, go]);

  // The rail follows the reader: after a change, it brings the frame on show into its clear
  // middle, with the one each side of it where there is room
  useEffect(() => {
    const rail = railRef.current;
    const frames = framesRef.current;
    if (!moved || !rail || !frames[at]) return;
    const edge = parseFloat(getComputedStyle(rail).paddingInlineStart) || 0;
    const clear = rail.clientWidth - edge * 2;
    const span = (el) => el && [el.offsetLeft, el.offsetLeft + el.offsetWidth];
    const [curL, curR] = span(frames[at]);
    const [wantL] = span(frames[at - 1]) ?? [curL];
    const [, wantR] = span(frames[at + 1]) ?? [, curR];
    let left = rail.scrollLeft;
    if (wantR - left > edge + clear) left = wantR - edge - clear;
    if (wantL - left < edge) left = wantL - edge;
    // Where the three don't fit, the one on show comes first
    if (curR - left > edge + clear) left = curR - edge - clear;
    if (curL - left < edge) left = curL - edge;
    if (left !== rail.scrollLeft) rail.scrollTo({ left, behavior: prefersReducedMotion() ? 'auto' : 'smooth' });
  }, [at, moved, railRef, framesRef]);

  const onKeyDown = useCallback(
    (e) => {
      if (e.altKey || e.ctrlKey || e.metaKey) return;
      const to = { ArrowLeft: at - 1, ArrowRight: at + 1, Home: 0, End: count - 1 }[e.key];
      if (to === undefined) return;
      e.preventDefault();
      go(to);
    },
    [at, count, go],
  );

  // A swipe is read on release: a finger that went further across than down. A mouse drags no
  // photos (it has the arrows and the rail)
  const touch = useRef(null);
  const onPointerDown = useCallback((e) => {
    touch.current = e.pointerType !== 'mouse' && e.isPrimary ? { x: e.clientX, y: e.clientY, id: e.pointerId } : null;
  }, []);
  const onPointerUp = useCallback(
    (e) => {
      const from = touch.current;
      touch.current = null;
      if (!from || from.id !== e.pointerId) return;
      const dx = e.clientX - from.x;
      const dy = e.clientY - from.y;
      if (Math.abs(dx) >= SWIPE && Math.abs(dx) > Math.abs(dy)) step(dx < 0 ? 1 : -1);
    },
    [step],
  );
  // The browser took the touch over (the page scrolling): no swipe
  const onPointerCancel = useCallback(() => {
    touch.current = null;
  }, []);

  return {
    at,
    go,
    step,
    near: (i) => fetched.has(i),
    moved,
    stageProps: { onKeyDown, onPointerDown, onPointerUp, onPointerCancel },
  };
}
