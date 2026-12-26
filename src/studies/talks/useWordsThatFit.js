import { useLayoutEffect, useState } from 'react';

/**
 * Which words stand in one line without wrapping it, by their keys, in the order they stand; null until it
 * has been measured.
 * line:  a ref to the list. Every word is in it, those without room unseen, each marked with its data-key
 * words: [{ key }], in their order
 * on:    the key of the one that must be there
 */
export function useWordsThatFit(line, words, on) {
  const [fit, setFit] = useState(null);
  const order = words.map((word) => word.key).join();
  useLayoutEffect(() => {
    const measure = () => {
      const { paddingLeft, paddingRight } = getComputedStyle(line.current);
      const room = line.current.clientWidth - parseFloat(paddingLeft) - parseFloat(paddingRight);
      const wide = Object.fromEntries([...line.current.children].map((li) => [li.dataset.key, li.getBoundingClientRect().width]));
      /** As many of the keys as there is room for beside `also`. */
      const first = (keys, also = []) => {
        let many = keys.length;
        const all = () => [...keys.slice(0, many), ...also];
        while (many > 1 && all().reduce((sum, key) => sum + wide[key], 0) > room + 0.5) many--;
        return all();
      };
      const keys = order.split(',');
      const plain = first(keys);
      const next = !on || plain.includes(on) ? plain : first(keys.filter((key) => key !== on), [on]);
      setFit((now) => (now?.join() === next.join() ? now : next));
    };
    measure();
    const watch = new ResizeObserver(measure);
    [line.current, ...line.current.children].forEach((el) => watch.observe(el));
    return () => watch.disconnect();
  }, [line, order, on]);
  return fit;
}
