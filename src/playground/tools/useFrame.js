import { useCallback, useEffect, useRef, useState } from 'react';
import { learn } from './pieces.js';
import { takeTurn } from './turns.js';

/** How far from the window's edge a frame is made ready. */
const SOON = '300px';

/** How a movement is looked at, not another one. */
const TIME = ['speed', 'at'];

/** Two addresses that ask for the same; but: whatever they say of these. */
const isSame = (a, b, but = []) => {
  const [one, other] = [a, b].map((address) => {
    const { pathname, searchParams } = new URL(address, window.location.origin);
    but.forEach((key) => searchParams.delete(key));
    searchParams.sort();
    return `${pathname}?${searchParams}`;
  });
  return one === other;
};

/**
 * A frame that shows a piece by itself (Alone.jsx): loaded in its turn once it comes near the window, and from then on
 * following the address it is given, so that the same piece goes from state to state.
 * box:     the place it has: seen where the frame, drawn at no size at first, is not
 * address: frameOf's (look.js);  rank: when it is loaded (turns.js);  onHear(what, detail): rests, went, leads (Alone.jsx)
 * Returns { ref: for the iframe; src: once it is its turn; isReady; tell(what, detail): a word to the piece; anew(): as it was at first }
 */
export function useFrame({ box, address, rank, onHear }) {
  const ref = useRef(null);
  const [src, setSrc] = useState(null);
  const [isReady, setReady] = useState(false);
  const done = useRef(() => {});
  const latest = useRef({});
  latest.current = { address, onHear };

  useEffect(() => {
    const watch = new IntersectionObserver((entries) => {
      if (!entries.some(({ isIntersecting }) => isIntersecting)) return;
      watch.disconnect();
      done.current = takeTurn(() => setSrc(latest.current.address), rank);
    }, { rootMargin: SOON });
    watch.observe(box.current);
    return () => {
      watch.disconnect();
      done.current();
    };
  }, [box, rank]);

  useEffect(() => {
    const heard = new AbortController();
    for (const what of ['told', 'ready', 'rests', 'went', 'leads']) {
      window.addEventListener(`playground:${what}`, ({ detail }) => {
        if (detail.from !== ref.current?.contentWindow) return;
        if (what === 'told') learn(detail);
        if (what === 'ready') {
          done.current();
          setReady(true);
        }
        latest.current.onHear?.(what, detail);
      }, { signal: heard.signal });
    }
    return () => heard.abort();
  }, []);

  const tell = useCallback((what, detail) => {
    const { contentWindow } = ref.current;
    contentWindow.dispatchEvent(new contentWindow.CustomEvent(`playground:${what}`, { detail }));
  }, []);
  const follow = useCallback(() => {
    const { location, history, PopStateEvent, dispatchEvent } = ref.current.contentWindow;
    const now = location.pathname + location.search;
    if (isSame(now, latest.current.address)) return;
    if (!isSame(now, latest.current.address, TIME)) tell('begin');
    history.replaceState(null, '', latest.current.address);
    dispatchEvent(new PopStateEvent('popstate'));
  }, [tell]);
  useEffect(() => {
    if (isReady) follow();
  }, [isReady, address, follow]);
  const anew = useCallback(() => {
    follow();
    tell('anew');
  }, [follow, tell]);
  return { ref, src, isReady, tell, anew };
}
