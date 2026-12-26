import { flushSync } from 'react-dom';
import { prefersReducedMotion } from '#lib/motion.js';

const token = (name) => getComputedStyle(document.documentElement).getPropertyValue(name).trim();
const ms = (name) => parseFloat(token(name)) * (token(name).endsWith('ms') ? 1 : 1000);
const seen = (el) => el.getBoundingClientRect();
const turned = (el) => ({ film: el, box: seen(el), clip: getComputedStyle(el).clipPath });

/** Everything on the page that stands under `el`, and so is moved when it grows. */
function under(el) {
  const all = [];
  for (let at = el; at && at !== document.body; at = at.parentElement) {
    for (let next = at.nextElementSibling; next; next = next.nextElementSibling) {
      if (!['fixed', 'sticky', 'absolute'].includes(getComputedStyle(next).position)) all.push(next);
    }
  }
  return all;
}

/**
 * A card grows or folds where it stands, and all that has to make room goes softly to its new place.
 * What changes column fades there, rather than cross its neighbours. The page is moved so that what was
 * pressed stays under the hand, or the card comes wholly into sight (its scroll-margin says how far
 * from the edges that is).
 *
 * card:    the card, a child of the list
 * change:  sets the state
 * others:  cards that fold as it opens
 * A card's film is marked data-settle="film", its words data-settle="words".
 *
 * Reduced motion: everything takes its new place at once, and the cards that changed come up by light.
 */
export function settle(card, change, others = []) {
  const list = card.parentElement;
  const changing = [card, ...others];
  const moving = [...list.children].filter((el) => !changing.includes(el)).concat(under(list));
  const was = new Map(moving.map((el) => [el, seen(el)]));
  const films = changing.map((el) => turned(el.querySelector('[data-settle="film"]')));
  const { top } = seen(card);

  flushSync(change);

  const { scrollMarginTop, scrollMarginBottom } = getComputedStyle(card);
  const now = seen(card);
  const lowest = window.innerHeight - parseFloat(scrollMarginBottom) - now.height;
  window.scrollBy({ top: now.top - Math.max(parseFloat(scrollMarginTop), Math.min(top, lowest)), behavior: 'instant' });

  const tone = token('--ease-tone');
  if (prefersReducedMotion()) {
    changing.forEach((el) => el.animate({ opacity: [0, 1] }, { duration: ms('--dur-slow'), easing: tone }));
    return;
  }
  const pace = { duration: ms('--dur-unfold'), easing: token('--ease-unfold') };
  // By light: nothing at first, while the rest is on its way
  const comes = (el, offset) => el.animate([{ opacity: 0 }, { opacity: 0, offset }, { opacity: 1 }], { duration: pace.duration + 120, easing: tone });

  for (const [el, from] of was) {
    const to = seen(el);
    const inSight = Math.min(from.top, to.top) < window.innerHeight && Math.max(from.bottom, to.bottom) > 0;
    if (Math.abs(from.left - to.left) > 8) comes(el, 0.4);
    else if (inSight && from.top !== to.top) el.animate({ transform: [`translateY(${from.top - to.top}px)`, 'none'] }, pace);
  }
  for (const { film, box, clip } of films) {
    const to = seen(film);
    const scale = box.width / to.width;
    const move = { transform: [`translate(${box.left - to.left}px, ${box.top - to.top}px) scale(${scale})`, 'none'], transformOrigin: ['0 0', '0 0'] };
    // The cut round the film is told in the film's own measure, which is scaled with it
    if (clip !== 'none') move.clipPath = [clip.replace(/([\d.]+)px/g, (_, px) => `${px / scale}px`), getComputedStyle(film).clipPath];
    film.animate(move, pace);
  }
  changing.forEach((el) => comes(el.querySelector('[data-settle="words"]'), 0.3));
}
