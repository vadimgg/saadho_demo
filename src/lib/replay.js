import { afterAnimations } from './motion.js';

/** Each element's latest play of each flag, so an earlier one tidying up never cuts a newer one short */
const plays = new WeakMap();

/**
 * Plays a CSS animation keyed to a data-* flag once, from the start, even if it was
 * already playing (a second tap replays it), and takes the flag away once it has played.
 * The animation itself lives in the CSS (e.g. [data-press] on a released tab or pill).
 *   replay(tab, 'press')  sets data-press on tab, then removes it when its animations end
 */
export function replay(el, key) {
  if (!el) return;
  const mine = plays.get(el) ?? new Map();
  plays.set(el, mine);
  const id = (mine.get(key) ?? 0) + 1;
  mine.set(key, id);
  delete el.dataset[key];
  el.getBoundingClientRect(); // let the browser see it gone, so setting it again restarts
  el.dataset[key] = '';
  afterAnimations(el).then(() => {
    if (mine.get(key) === id) delete el.dataset[key];
  });
}
