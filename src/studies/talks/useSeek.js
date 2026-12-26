import { flushSync } from 'react-dom';

/**
 * Begins a search from wherever the reader is: the page's step to it, and the words typed next go
 * into the field. All in the same press, or a phone keeps its keyboard down.
 * search: the head's own (src/sections/Talks/find/README.md);  field: a ref to the input, which need
 * not be there before
 */
export function useSeek(search, field) {
  return () => {
    flushSync(search.open);
    field.current.focus({ preventScroll: true });
  };
}
