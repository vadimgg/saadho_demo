import { useCallback, useRef, useState } from 'react';
import { flushSync } from 'react-dom';
import { ms, prefersReducedMotion, token } from '#lib/motion.js';
import { paceOf } from '#lib/pace.js';
import { under } from './settle.js';

/**
 * Something unfolds in the page itself: all that stands under it glides down as it comes into sight behind
 * them, and it folds away as softly. Turned on the way, it goes on from where it is.
 * place: a ref to the element it stands in, with one child. Its CSS says the paces, --unfold-open and
 *        --unfold-close, and that what is folding away takes no room (state 'closing')
 * over:  a ref to what stands over it, which glides too where the page has to be scrolled
 * Returns
 *   state:  'closed' | 'open' | 'closing'
 *   open(), close(change): `change` is what else happens as it folds (another choice), and says where the
 *           page goes; without it the page comes back to where it was
 *   drop(): closed at once, unless it is folding away already
 * Reduced motion: all takes its place at once and comes up by light.
 */
export function useUnfoldInPage(place, over) {
  const [state, setState] = useState('closed');
  const from = useRef(0);
  const running = useRef([]);
  const closing = useRef(false);
  const stop = () => running.current.forEach((motion) => motion.cancel());

  const turn = useCallback((opens, change) => {
    const paper = place.current.firstElementChild;
    const moved = [over.current, ...under(place.current)];
    const tops = () => moved.map((el) => el.getBoundingClientRect().top);
    const before = tops();
    // Its edges but the lower one are left open: a mark may stand out of it
    const cut = (px) => `inset(-20px -20px ${px}px)`;
    const now = getComputedStyle(paper);
    const was = opens && !running.current.length ? { opacity: 0 } : { opacity: now.opacity, clipPath: now.clipPath };
    if (opens) from.current = window.scrollY;
    closing.current = !opens;

    flushSync(() => {
      setState(opens ? 'open' : 'closing');
      change?.();
    });
    stop();
    if (!change) window.scrollTo({ top: from.current, behavior: 'instant' });

    const pace = paceOf(place.current, opens ? '--unfold-open' : '--unfold-close');
    const how = { duration: pace.ms, easing: pace.css, fill: 'both' };
    const height = paper.offsetHeight;
    const after = tops();
    const motions = [];
    if (prefersReducedMotion()) {
      const light = { duration: ms('--dur-slow'), easing: token('--ease-tone'), fill: 'both' };
      motions.push(paper.animate({ opacity: opens ? [was.opacity, 1] : [0, 0] }, light), place.current.nextElementSibling.animate({ opacity: [0, 1] }, light));
    } else {
      const cutBefore = was.clipPath && was.clipPath !== 'none' ? was.clipPath : cut(opens ? height : 0);
      motions.push(
        paper.animate({ clipPath: [cutBefore, cut(opens ? 0 : height)] }, how),
        // The names come up once there is room for most of them, and are gone before it is
        paper.animate(
          [{ opacity: was.opacity }, opens ? { opacity: was.opacity, offset: 0.3 } : { opacity: 0, offset: 0.7 }, { opacity: opens ? 1 : 0 }],
          { ...how, easing: 'linear' },
        ),
      );
      moved.forEach((el, i) => {
        if (before[i] !== after[i]) motions.push(el.animate({ transform: [`translateY(${before[i] - after[i]}px)`, 'none'] }, how));
      });
    }
    running.current = motions;
    Promise.all(motions.map((motion) => motion.finished)).then(
      () => {
        closing.current = false;
        if (!opens) flushSync(() => setState('closed'));
        motions.forEach((motion) => motion.cancel());
        running.current = [];
      },
      () => {}, // turned on the way
    );
  }, [place, over]);

  const drop = useCallback(() => {
    if (closing.current) return;
    stop();
    running.current = [];
    setState('closed');
  }, []);
  return { state, open: () => turn(true), close: (change) => turn(false, change), drop };
}
