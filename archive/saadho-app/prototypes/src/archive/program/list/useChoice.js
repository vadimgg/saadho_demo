import { useCallback, useRef, useState } from 'react';

// How far a finger must travel sideways, and more sideways than down, to count as a swipe
const SWIPE = 40;

/**
 * One of a few things chosen at a time, by tabs, the keys or a swipe (ListFocus): which is
 * chosen, and the handlers that change it. The parent holds the tabs and the panel; nothing
 * here moves on its own.
 *
 * count:   how many there are
 * tabsRef: a ref holding the tabs' elements, in order, so the arrow keys can move focus along
 * Returns { current, choose(i), onTabKey, swipe }: onTabKey goes on the tablist (the arrow
 * keys step and wrap around, Home and End go to the ends, and focus follows the choice, as
 * Tabs does); swipe's onPointerDown / onPointerUp go on the panel, which steps to the next
 * on a swipe to the left and back on one to the right, without wrapping.
 */
export function useChoice(count, tabsRef) {
  const [current, setCurrent] = useState(0);
  const start = useRef(null);
  const last = count - 1;
  const at = Math.min(current, Math.max(0, last));

  const choose = useCallback((i) => setCurrent(Math.max(0, Math.min(last, i))), [last]);

  const onTabKey = (e) => {
    const to = { ArrowRight: at + 1, ArrowLeft: at - 1, Home: 0, End: last }[e.key];
    if (to === undefined) return;
    e.preventDefault();
    const i = to > last ? 0 : to < 0 ? last : to;
    setCurrent(i);
    tabsRef.current[i]?.focus();
  };

  const swipe = {
    onPointerDown: (e) => {
      start.current = { x: e.clientX, y: e.clientY };
    },
    onPointerUp: (e) => {
      const from = start.current;
      start.current = null;
      if (!from) return;
      const dx = e.clientX - from.x;
      if (Math.abs(dx) < SWIPE || Math.abs(dx) < Math.abs(e.clientY - from.y)) return;
      choose(at + (dx < 0 ? 1 : -1));
    },
    onPointerCancel: () => {
      start.current = null;
    },
  };

  return { current: at, choose, onTabKey, swipe };
}
