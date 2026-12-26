import { useCallback, useMemo, useRef, useState } from 'react';

// How far a finger travels across the photos, and how much more across than down, before it
// counts as turning the page rather than a tap or the start of a scroll (geometry, by thumb)
const SWIPE_PX = 48;
const SWIPE_ACROSS = 1.5;

/**
 * The pages of a gallery's index (GalleryIndex): which is on show, and turning them.
 *
 * The page on show is the chosen photo's (useIndexLight), so the two never disagree: turning
 * a page chooses its first photo, and a key walking the names past a page's end turns it.
 *
 * pages:  [{ from, to }] (indexCluster.js)
 * chosen: the photo in the light; choose(i) chooses another
 * Returns { page, turn(dir), turned, swipe }:
 *   page    the page on show, from 0
 *   turn    turns back (-1) or on (1); nothing past the first or the last
 *   turned  { turns, page, at }: how many times it has turned, and the page and the photo
 *           chosen at the latest turn (for the words a screen reader hears of it, once)
 *   swipe   pointer handlers for the photos: a finger swept across them turns the page, the
 *           photos' CSS leaving the page's scroll up and down to the browser (touch-action)
 */
export function useIndexPages(pages, chosen, choose) {
  const page = Math.max(0, pages.findIndex((p) => chosen < p.to));
  const [turned, setTurned] = useState({ turns: 0, page, at: chosen });
  if (turned.page !== page) setTurned({ turns: turned.turns + 1, page, at: chosen });

  const turn = useCallback(
    (dir) => {
      const to = pages[page + dir];
      if (to) choose(to.from);
    },
    [pages, page, choose],
  );

  const start = useRef(null);
  const swipe = useMemo(
    () => ({
      onPointerDown: (e) => {
        start.current = e.pointerType === 'touch' ? { x: e.clientX, y: e.clientY } : null;
      },
      onPointerUp: (e) => {
        const from = start.current;
        start.current = null;
        if (!from) return;
        const across = e.clientX - from.x;
        if (Math.abs(across) > SWIPE_PX && Math.abs(across) > Math.abs(e.clientY - from.y) * SWIPE_ACROSS) turn(across < 0 ? 1 : -1);
      },
      onPointerCancel: () => {
        start.current = null;
      },
    }),
    [turn],
  );

  return { page, turn, turned, swipe };
}
