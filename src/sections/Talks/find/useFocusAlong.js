import { useEffect, useRef } from 'react';

/**
 * Keeps the keyboard with what is on show: when what was pressed has gone from sight, the focus goes
 * to the name it led to (the h1), or, back at the whole, to the word it was opened by.
 * head: a ref to the head's element
 * view: what it shows, as one word: '' for the whole
 * The words of the whole say what they open in `data-opens`, as `view` begins ("anger", "anger|…").
 */
export function useFocusAlong(head, view) {
  const before = useRef(view);
  useEffect(() => {
    if (before.current === view) return;
    const from = before.current.split('|');
    before.current = view;
    const active = document.activeElement;
    if (active && active !== document.body && !active.closest('[inert]')) return;
    const opener = !view && [...head.current.querySelectorAll('[data-opens]')].find((el) => from.includes(el.dataset.opens));
    (opener || head.current.querySelector('h1'))?.focus({ preventScroll: true });
  }, [head, view]);
}
