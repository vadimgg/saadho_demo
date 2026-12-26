import { useCallback, useEffect, useId, useRef, useState } from 'react';
import { flushSync } from 'react-dom';
import { afterTransitions, ms, token } from '#lib/motion.js';

/**
 * The paper in the corner (CornerPaper): open or not, and the films that make room for it. It always
 * begins closed.
 * As it opens it is laid over the third column, and once it lies there the films close up into the other
 * two, so none goes from sight before it is covered; as it closes they spread first, under it.
 * It closes by the word that opened it, its × and Escape, never by a press on the page: the page is in
 * use beside it. Opened with the keyboard, the focus goes in, to what is chosen, and comes back.
 *
 * root:    a ref to the head's root;  off: there is no such paper on this screen
 * Returns { id, open, beside, turn(event), close(), list, scroll, whole }: `beside`, the films have closed
 * up; the last three are refs, to the list of talks, and to the paper's scrolling part and the paper
 */
export function useCornerPaper(root, off) {
  const id = useId();
  const [open, setOpen] = useState(false);
  const [beside, setBeside] = useState(false);
  const list = useRef(null);
  const scroll = useRef(null);
  const whole = useRef(null);
  // What was pressed, and whether by the keyboard
  const from = useRef(null);
  const isOpen = open && !off;
  // Back on a wide screen it begins closed again
  if (off && open) {
    setOpen(false);
    setBeside(false);
  }

  const close = useCallback(() => {
    if (!root.current.classList.contains('has-paper')) return;
    const held = whole.current?.contains(document.activeElement);
    makeRoom(list.current, () => {
      setBeside(false);
      setOpen(false);
    });
    const { word } = from.current;
    // The word it was opened by may have gone since (the bar under the header)
    if (held) (word.closest('[inert]') ? root.current.querySelector('.find-corner__every') : word).focus({ preventScroll: true });
  }, [root]);

  const turn = (e) => {
    if (open) return close();
    from.current = { word: e.currentTarget, keys: !e.detail };
    setOpen(true);
  };

  useEffect(() => {
    if (!isOpen) return;
    let here = true;
    const chosen = scroll.current.querySelector('[data-in-sight], [aria-current]');
    if (chosen) scroll.current.scrollTop = chosen.offsetTop - scroll.current.clientHeight / 3;
    if (from.current.keys) (scroll.current.querySelector('[aria-current]') ?? scroll.current.querySelector('a')).focus({ preventScroll: true });
    afterTransitions(whole.current).then(() => here && makeRoom(list.current, () => setBeside(true)));
    const onKey = (e) => e.key === 'Escape' && !e.defaultPrevented && close();
    document.addEventListener('keydown', onKey);
    return () => {
      here = false;
      document.removeEventListener('keydown', onKey);
    };
  }, [isOpen, close]);

  // A name of two lines pushes the subjects down: they are scrolled by as much, and stay under the hand
  useEffect(() => {
    if (!isOpen) return;
    const top = root.current.querySelector('.find-corner__top');
    let was = top.offsetHeight;
    const watch = new ResizeObserver(() => {
      scroll.current.scrollTop += top.offsetHeight - was;
      was = top.offsetHeight;
    });
    watch.observe(top);
    return () => watch.disconnect();
  }, [root, isOpen]);

  return { id, open: isOpen, beside: beside && isOpen, turn, close, list, scroll, whole };
}

/**
 * Changes how many columns the films stand in. The first in sight stays where it is, and those that have
 * another place come up there by light: nothing flies.
 */
function makeRoom(list, change) {
  const cards = [...list.querySelectorAll('article')];
  const seen = (el) => el.getBoundingClientRect();
  const under = parseFloat(token('--nav-h'));
  const was = cards.map(seen);
  const first = was.findIndex(({ top, height }) => top + height / 2 > under);
  flushSync(change);
  if (first >= 0 && window.scrollY > 0) window.scrollBy({ top: seen(cards[first]).top - was[first].top, behavior: 'instant' });
  cards.forEach((el, i) => {
    const now = seen(el);
    const moved = Math.abs(now.left - was[i].left) > 1 || Math.abs(now.top - was[i].top) > 1;
    if (moved && now.top < window.innerHeight && now.bottom > 0) el.animate({ opacity: [0, 1] }, { duration: ms('--dur-slow'), easing: token('--ease-tone') });
  });
}
