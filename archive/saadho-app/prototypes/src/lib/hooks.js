import { useCallback, useEffect, useLayoutEffect, useRef, useState, useSyncExternalStore } from 'react';

/** Whether a media query matches right now, kept up to date as the window changes. */
export function useMediaQuery(query) {
  const subscribe = useCallback(
    (onChange) => {
      const mq = window.matchMedia(query);
      mq.addEventListener('change', onChange);
      return () => mq.removeEventListener('change', onChange);
    },
    [query],
  );
  return useSyncExternalStore(subscribe, () => window.matchMedia(query).matches);
}

/**
 * The route for the address's hash: the first in `routes` whose match(hash) is true (the last
 * is the fallback). Follows hashchange, the browser's back button included. Only hashes that
 * start with `#/` are pages; others (the skip link's #main) are places on the page and are
 * left alone. The window returns to the top only when the page itself changes, not when a
 * page moves within its own address (#/satsang → #/satsang/live).
 */
export function useHashRoute(routes) {
  const pick = useCallback((hash) => routes.find((r) => r.match(hash)) ?? routes[routes.length - 1], [routes]);
  const [route, setRoute] = useState(() => pick(window.location.hash));
  useEffect(() => {
    const onChange = () => {
      const hash = window.location.hash;
      if (hash && !hash.startsWith('#/')) return;
      setRoute(pick(hash));
    };
    window.addEventListener('hashchange', onChange);
    return () => window.removeEventListener('hashchange', onChange);
  }, [pick]);
  // Before paint, so the new page never shows a frame at the old page's scroll
  const shown = useRef(route);
  useLayoutEffect(() => {
    if (shown.current === route) return;
    shown.current = route;
    window.scrollTo({ top: 0, behavior: 'instant' });
  }, [route]);
  return route;
}

/** Current time, refreshed every `intervalMs`. Slow on purpose: no ticking seconds. */
export function useNow(intervalMs = 30000) {
  const [now, setNow] = useState(() => new Date());
  useEffect(() => {
    const id = setInterval(() => setNow(new Date()), intervalMs);
    return () => clearInterval(id);
  }, [intervalMs]);
  return now;
}

/** Archive: for the archived ListCards (src/archive/program/list/); no live design reveals this way.
 *  Adds `is-in` to `.reveal` elements inside the returned ref as they enter the viewport. */
export function useReveal() {
  const ref = useRef(null);
  useEffect(() => {
    const root = ref.current;
    if (!root) return;
    const items = root.querySelectorAll('.reveal');
    if (!('IntersectionObserver' in window)) {
      items.forEach((el) => el.classList.add('is-in'));
      return;
    }
    const io = new IntersectionObserver(
      (entries) =>
        entries.forEach((e) => {
          if (e.isIntersecting) {
            e.target.classList.add('is-in');
            io.unobserve(e.target);
          }
        }),
      { rootMargin: '0px 0px -8% 0px', threshold: 0.12 },
    );
    items.forEach((el) => io.observe(el));
    return () => io.disconnect();
  }, []);
  return ref;
}

// The most of an element that must show before it counts as arrived
const ARRIVE_AT_MOST = 0.2;

/**
 * Whether the element in `ref` has come into view. Once it has, it stays true: things
 * that arrive (an emblem painting itself on, a photo's colour blooming) arrive once.
 * `amount`: how much of it must be showing, 0–1, up to a fifth of it: things arrive as they
 * come on screen, not once the reader has scrolled past most of them (a tall figure would
 * otherwise wait for more of itself than the screen can show).
 */
export function useInView(ref, amount = 0.3) {
  const [inView, setInView] = useState(false);
  useEffect(() => {
    const el = ref.current;
    if (!el || inView) return;
    if (!('IntersectionObserver' in window)) {
      setInView(true);
      return;
    }
    const io = new IntersectionObserver(
      ([e]) => {
        if (e.isIntersecting) {
          setInView(true);
          io.disconnect();
        }
      },
      { rootMargin: '0px 0px -4% 0px', threshold: Math.min(amount, ARRIVE_AT_MOST) },
    );
    io.observe(el);
    return () => io.disconnect();
  }, [ref, inView, amount]);
  return inView;
}

// How far above the screen a focus region reaches: further than any page, so an item that
// has scrolled off the top (however fast) still counts as passed
const ABOVE_ANY_PAGE = 1000000;

/**
 * How far the reader has come through a list: how many of its items have crossed a focus
 * line across the screen (their top at or above it): the steps of a walk (useWalk) and the
 * beads of the archived vigil (useStrung) are drawn as the reader passes them.
 *
 * itemsRef: a ref holding the items' elements, in order (as they are when it starts).
 * line():   the line's distance from the top of the screen, in px. Measured when it starts
 *           and whenever the window changes size (keep it stable, with useCallback).
 * Returns the count (0 until the first item crosses).
 *
 * Nothing is measured while scrolling: an IntersectionObserver watches the region above the
 * line, and an item has crossed exactly while it is in that region.
 */
export function useFocusCount(itemsRef, line) {
  const [count, setCount] = useState(0);
  useEffect(() => {
    const items = itemsRef.current.filter(Boolean);
    if (!items.length) return;
    if (!('IntersectionObserver' in window)) {
      setCount(items.length);
      return;
    }
    const crossed = new Set();
    let io = null;
    const watch = () => {
      io?.disconnect();
      crossed.clear();
      const below = Math.max(0, window.innerHeight - line());
      io = new IntersectionObserver(
        (entries) => {
          for (const e of entries) {
            if (e.isIntersecting) crossed.add(e.target);
            else crossed.delete(e.target);
          }
          setCount(crossed.size);
        },
        { rootMargin: `${ABOVE_ANY_PAGE}px 0px ${-below}px 0px` },
      );
      items.forEach((el) => io.observe(el));
    };
    watch();
    window.addEventListener('resize', watch);
    return () => {
      window.removeEventListener('resize', watch);
      io.disconnect();
    };
  }, [itemsRef, line]);
  return count;
}

/**
 * Whether the reading has once reached an element: its top has come up past a line `at` of
 * the way down the screen (0–1; useFocusCount). Once it has, it stays true, so what was lit
 * or drawn there (a lamp, a signature's strokes) stays so if the reader goes back up.
 *
 * itemsRef: a ref holding the element as the first of a list, as useFocusCount takes.
 */
export function useReadTo(itemsRef, at) {
  const line = useCallback(() => window.innerHeight * at, [at]);
  const crossed = useFocusCount(itemsRef, line) > 0;
  const [reached, setReached] = useState(false);
  if (crossed && !reached) setReached(true);
  return reached;
}

/* ---------- Arriving, once, on the way down ----------
   Things that arrive (a painting coming up, a line coming into ink, a thread painted down)
   arrive as the reader scrolls down to them, once, however fast they scroll. What the reader
   did not see coming is shown as it is: anything already passed above the screen (the page
   opened below it, a jump went by it) and anything reached in a leap (a jump to a section, the
   page reopening part way down). So going back up, or landing anywhere, shows everything
   plainly. Such a thing is marked data-arrived="still", and base.css shows it without its
   transition. */

// A leap is the page jumping, not being scrolled: one step of more than a screen. Scrolling,
// however brisk (a trackpad's fling on a 120Hz screen moves a little every 8ms), never is: so
// speed is not a test, only the size of a single step. An arrival a moment after the jump
// still counts as part of it (the observers report a frame or two later)
const LEAP_HOLD_MS = 250;

// The page's last scroll position, and when it last leapt (null until watched)
let leap = null;

/** Starts watching the page's scroll for leaps, once, from a hook's first effect; a page
    found part way down there was opened there, which is a leap. */
function watchLeaps() {
  if (leap) return;
  leap = { y: window.scrollY, at: window.scrollY > 0 ? performance.now() : -Infinity };
  window.addEventListener(
    'scroll',
    () => {
      const y = window.scrollY;
      if (Math.abs(y - leap.y) > window.innerHeight) leap.at = performance.now();
      leap.y = y;
    },
    { passive: true },
  );
}

/** Whether the page has just leapt, rather than been read down. */
const leaping = () => performance.now() - leap.at < LEAP_HOLD_MS;

/** Whether an element lies wholly above the screen: passed. */
const above = (el) => el.getBoundingClientRect().bottom <= 0;

const NOT_YET = { arrived: false, still: false };

/**
 * Whether the element in `ref` has arrived, as useInView's (once it has, it stays so), and
 * whether it arrived unseen (`still`): passed above the screen before it came into view, or
 * reached in a leap, so it is shown at once, without its motion (data-arrived="still").
 * `amount`: as useInView's.
 * Returns { arrived, still }.
 */
export function useArrival(ref, amount = 0.3) {
  const [state, setState] = useState(NOT_YET);
  useEffect(() => {
    const el = ref.current;
    if (!el || state.arrived) return;
    watchLeaps();
    if (!('IntersectionObserver' in window)) {
      setState({ arrived: true, still: true });
      return;
    }
    const done = (still) => {
      setState({ arrived: true, still });
      seen.disconnect();
      passed.disconnect();
    };
    // Coming into view: seen, unless in a leap
    const seen = new IntersectionObserver(([e]) => e.isIntersecting && done(leaping()), {
      rootMargin: '0px 0px -4% 0px',
      threshold: Math.min(amount, ARRIVE_AT_MOST),
    });
    // Gone by above the screen without coming into view
    const passed = new IntersectionObserver(([e]) => e.isIntersecting && above(el) && done(true), {
      rootMargin: `${ABOVE_ANY_PAGE}px 0px -100% 0px`,
      threshold: 1,
    });
    seen.observe(el);
    passed.observe(el);
    return () => {
      seen.disconnect();
      passed.disconnect();
    };
  }, [ref, state.arrived, amount]);
  return state;
}

// Where an item of a list counts as reached: low on the screen, as it comes up to be read
const REACH_LINE = 0.85;

/**
 * How far the reader has come down a list, as useWalk counts it (an item is reached as it
 * comes up past a line low on the screen, and stays reached), and how each item came:
 * `still[i]` when item i was reached unseen (already above the screen, or in a leap), so it
 * is shown at once; the others arrive in sight, and those arriving together come one after
 * another: `from` is the first of the latest to arrive in sight, so item i waits
 * (i - from) paces (the parent's CSS: max(0, var(--i) - var(--from))).
 *
 * itemsRef: a ref holding the items' elements, in order.
 * Returns { reached, from, still }.
 */
export function useArrivals(itemsRef) {
  const line = useCallback(() => window.innerHeight * REACH_LINE, []);
  const count = useFocusCount(itemsRef, line);
  const [state, setState] = useState({ reached: 0, from: 0, still: [] });
  useEffect(watchLeaps, []);
  // Before paint, so an item reached unseen is never drawn for a frame on its way in
  useLayoutEffect(() => {
    if (count <= state.reached) return;
    watchLeaps();
    const leapt = leaping();
    const still = state.still.slice();
    let from = count;
    for (let i = state.reached; i < count; i++) {
      const el = itemsRef.current[i];
      still[i] = leapt || !el || above(el);
      if (!still[i] && from === count) from = i;
    }
    setState({ reached: count, from, still });
  }, [count, state, itemsRef]);
  return state;
}

/** Closes something on Escape and on a click outside `ref`. */
export function useDismiss(ref, open, onClose) {
  useEffect(() => {
    if (!open) return;
    const onKey = (e) => e.key === 'Escape' && onClose();
    const onDown = (e) => ref.current && !ref.current.contains(e.target) && onClose();
    document.addEventListener('keydown', onKey);
    document.addEventListener('pointerdown', onDown);
    return () => {
      document.removeEventListener('keydown', onKey);
      document.removeEventListener('pointerdown', onDown);
    };
  }, [ref, open, onClose]);
}

/** Locks page scroll while `locked` is true (drawers, full-screen menus). */
export function useScrollLock(locked) {
  useEffect(() => {
    if (!locked) return;
    const prev = document.documentElement.style.overflow;
    document.documentElement.style.overflow = 'hidden';
    return () => {
      document.documentElement.style.overflow = prev;
    };
  }, [locked]);
}

/**
 * What a floating bar sits over: 'dark' when a section marked data-nav="dark"
 * (dark sections, the footer) is under the probe line, else 'light'.
 * The probe is `offset` px from the top edge, or from the bottom edge.
 *
 * Nothing is measured while scrolling: an IntersectionObserver watches a 1px line across the
 * screen at the probe (marks that move with the page's scroll-driven light included). Marked
 * sections that come or go later are picked up as they do.
 */
export function useSurfaceUnder(offset = 40, edge = 'top') {
  const [surface, setSurface] = useState('light');
  useEffect(() => {
    if (!('IntersectionObserver' in window)) return;
    const under = new Set();
    let io = null;
    let marked = [];
    const watch = () => {
      io?.disconnect();
      under.clear();
      const vh = window.innerHeight;
      const y = edge === 'top' ? offset : vh - offset;
      io = new IntersectionObserver(
        (entries) => {
          for (const e of entries) {
            if (e.isIntersecting) under.add(e.target);
            else under.delete(e.target);
          }
          setSurface(under.size ? 'dark' : 'light');
        },
        { rootMargin: `${-y}px 0px ${-(vh - y - 1)}px 0px` },
      );
      marked = [...document.querySelectorAll('[data-nav="dark"]')];
      marked.forEach((el) => io.observe(el));
      if (!marked.length) setSurface('light');
    };
    // Watch again only when the set of marked sections changes
    const mo = new MutationObserver(() => {
      const now = document.querySelectorAll('[data-nav="dark"]');
      if (now.length !== marked.length || [...now].some((el, i) => el !== marked[i])) watch();
    });
    watch();
    mo.observe(document.body, { subtree: true, childList: true, attributes: true, attributeFilter: ['data-nav'] });
    window.addEventListener('resize', watch);
    return () => {
      window.removeEventListener('resize', watch);
      mo.disconnect();
      io.disconnect();
    };
  }, [offset, edge]);
  return surface;
}

/**
 * True once the page scrolls past `enter` px; false again only above `leave` px.
 * The gap (hysteresis) keeps the header from flickering at the threshold.
 * It reads only the scroll offset, which costs nothing (no layout), so it simply listens.
 */
export function useScrollState(enter = 80, leave = 32) {
  const [on, setOn] = useState(false);
  useEffect(() => {
    let raf = 0;
    const check = () => {
      raf = 0;
      const y = window.scrollY;
      setOn((prev) => (prev ? y > leave : y > enter));
    };
    const onScroll = () => {
      if (!raf) raf = requestAnimationFrame(check);
    };
    check();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => {
      window.removeEventListener('scroll', onScroll);
      cancelAnimationFrame(raf);
    };
  }, [enter, leave]);
  return on;
}
