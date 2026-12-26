import { useEffect, useRef } from 'react';

/**
 * Keeps the keyboard's place in a head whose words stay where they are: only when what had the focus is
 * gone does it go on, to the word that opened what is on show, or that opened it last.
 * head: a ref to the head's element
 * view: what is on show, as one word: '' for the whole
 * The words say what they open in `data-opens`, as `view` is.
 */
export function useFocusKept(head, view) {
  const had = useRef(null);
  const last = useRef(view);
  useEffect(() => {
    const keep = (e) => {
      had.current = e.target;
    };
    document.addEventListener('focusin', keep);
    return () => document.removeEventListener('focusin', keep);
  }, []);
  useEffect(() => {
    const opener = view || last.current;
    last.current = view;
    if (document.activeElement !== document.body || !had.current || had.current.isConnected) return;
    [...head.current.querySelectorAll('[data-opens]')].find((el) => el.dataset.opens === opener)?.focus({ preventScroll: true });
  }, [head, view]);
}
