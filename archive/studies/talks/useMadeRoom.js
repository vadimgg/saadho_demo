import { useLayoutEffect, useRef } from 'react';
import { replay } from '#lib/replay.js';

/**
 * What stands under words that come and go makes room for them softly: it is told how far it was moved,
 * as --moved, and is marked data-moved while its CSS brings it to its new place.
 * ref:  a ref to it
 * view: what is on show; it is measured whenever this changes. null: it just takes its place
 */
export function useMadeRoom(ref, view) {
  const before = useRef(null);
  useLayoutEffect(() => {
    const now = { view, top: ref.current.offsetTop };
    const was = before.current;
    before.current = now;
    if (!was || was.view === null || view === null || was.view === view || was.top === now.top) return;
    ref.current.style.setProperty('--moved', `${was.top - now.top}px`);
    replay(ref.current, 'moved');
  });
}
