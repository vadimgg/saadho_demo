const WAYS = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] };

/** Which of these an arrow key goes to from `now`, by where they lie: null where there is none that way, undefined for another key. */
export function nearest(all, now, key) {
  const way = WAYS[key];
  if (!way) return undefined;
  const middleOf = (el) => {
    const { left, top, width, height } = el.getBoundingClientRect();
    return [left + width / 2, top + height / 2];
  };
  const from = middleOf(now);
  const far = (el) => {
    const [x, y] = middleOf(el).map((to, i) => to - from[i]);
    const on = x * way[0] + y * way[1];
    const beside = Math.abs(x * way[1]) + Math.abs(y * way[0]);
    return on > 4 && el !== now ? on + 3 * beside : Infinity;
  };
  return all.reduce((best, el) => (far(el) < (best ? far(best) : Infinity) ? el : best), null);
}
