import { useLayoutEffect } from 'react';

/**
 * Lays the head over the place the list keeps for it, whatever the list is made of, and keeps that place
 * as high as the head. On the root: --side-t, --side-w and --side-r (how far down the place is, how
 * wide, and how far in from the page's margin), --head-h and --top-h (how high the head is, and its name
 * with the two words). While there is no such place (what is found, the paper open)
 * the last holds; until the script has measured, find-corner.css has its own guess.
 * root, top, place: refs to the head's root, its name and words, and the place
 */
export function useCornerPlace(root, top, place) {
  useLayoutEffect(() => {
    const el = root.current;
    const set = (name, px) => {
      const value = `${Math.round(px * 100) / 100}px`;
      if (el.style.getPropertyValue(name) !== value) el.style.setProperty(name, value);
    };
    let width = el.offsetWidth;
    const measure = () => {
      set('--top-h', top.current.offsetHeight);
      set('--head-h', top.current.parentElement.offsetHeight);
      const own = place.current?.getBoundingClientRect();
      if (own?.width) {
        const { right, top: above } = el.getBoundingClientRect();
        set('--side-r', right - parseFloat(getComputedStyle(el).paddingRight) - own.right);
        set('--side-t', own.top - above);
        set('--side-w', own.width);
      } else if (el.offsetWidth !== width) {
        ['--side-r', '--side-t', '--side-w'].forEach((name) => el.style.removeProperty(name));
      }
      width = el.offsetWidth;
    };
    measure();
    const watch = new ResizeObserver(measure);
    [el, top.current, top.current.parentElement, place.current].filter(Boolean).forEach((one) => watch.observe(one));
    return () => watch.disconnect();
  });
}
