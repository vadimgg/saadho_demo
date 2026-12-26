import { useState } from 'react';

/**
 * Whether a head shows its search: once there is a word it is the page's to say, but the field may
 * be open before that.
 * search: the head's own (src/sections/Talks/find/README.md);  field: a ref to the input
 * Returns { finding, seek, stop }: `seek` opens the field from wherever the reader is.
 */
export function useFinding(search, field) {
  const [seeking, setSeeking] = useState(false);
  const finding = seeking || search.q !== null;
  return {
    finding,
    seek() {
      setSeeking(true);
      window.scrollTo({ top: 0, behavior: 'instant' });
      requestAnimationFrame(() => field.current.focus({ preventScroll: true }));
    },
    stop() {
      setSeeking(false);
      if (search.q !== null) search.close();
    },
  };
}
