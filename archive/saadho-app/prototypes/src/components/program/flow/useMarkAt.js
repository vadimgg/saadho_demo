import { useLayoutEffect } from 'react';

/**
 * Where each moment's mark stands, measured. The thread runs from one mark to the next from
 * the moment's top (--mark-at, and the next moment's --next-at), which CSS can say while a
 * moment's words stand at its top; where they are centred beside a photograph taller than
 * they are, they stand wherever the room puts them, so the marks are measured instead
 * (never computed from sizes) and set on the moments, again whenever one changes size.
 *
 * `items` and `marks` are the refs' lists of the moments' elements and of their marks.
 */
export function useMarkAt(items, marks, count) {
  useLayoutEffect(() => {
    const lis = items.current.slice(0, count);
    const centre = (i) => {
      const mark = marks.current[i];
      return mark ? mark.offsetTop + mark.offsetHeight / 2 : null;
    };
    const measure = () => {
      lis.forEach((li, i) => {
        const here = centre(i);
        const next = centre(i + 1);
        if (here !== null) li.style.setProperty('--mark-at', `${here}px`);
        if (next !== null) li.style.setProperty('--next-at', `${next}px`);
      });
    };
    measure();
    const observer = new ResizeObserver(measure);
    lis.forEach((li) => li && observer.observe(li));
    document.fonts?.ready.then(measure);
    return () => observer.disconnect();
  }, [items, marks, count]);
}
