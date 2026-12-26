import { flushSync } from 'react-dom';
import { prefersReducedMotion } from '#lib/motion.js';

const token = (name) => getComputedStyle(document.documentElement).getPropertyValue(name).trim();
const ms = (name) => parseFloat(token(name)) * (token(name).endsWith('ms') ? 1 : 1000);
const seen = (el) => el.getBoundingClientRect();
const part = (card, name) => card.querySelector(`[data-settle="${name}"]`);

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

/** A card's film as it is seen now, part way or not: its place on the card, its cut, its width in the layout. */
function filmOf(card) {
  const film = part(card, 'film');
  const box = seen(film);
  const on = seen(card);
  return { film, left: box.left - on.left, top: box.top - on.top, width: box.width, laid: film.offsetWidth, clip: getComputedStyle(film).clipPath };
}

/* What a card's own film and words are doing: another press on that card takes it from there */
const playing = new WeakMap();
const play = (el, ...how) => {
  playing.get(el)?.cancel();
  playing.set(el, el.animate(...how));
};

/**
 * A card grows or folds where it stands, and all that has to make room glides to its new place. Each
 * glide is laid over those still under way, so quick presses add up and none cuts another short.
 *
 * card:    the card, a child of the list
 * change:  sets the state
 * others:  cards that fold as it opens
 * stays:   the page is left as it is, unless a card that folds would be out of sight above. Without it
 *          the page is moved so that the card comes wholly into sight (its scroll-margin says how far
 *          from the edges that is)
 * A card's film is marked data-settle="film", its words data-settle="words".
 *
 * Reduced motion: everything takes its new place at once, and the cards that changed come up by light.
 */
export function settle(card, change, others = [], { stays = false } = {}) {
  const list = card.parentElement;
  const cards = [...list.children];
  const changing = [card, ...others];
  const below = under(list);
  // Where things are laid, whatever glide they are on
  const measure = () => ({ tops: cards.map((el) => el.offsetTop - window.scrollY), foot: list.offsetTop + list.offsetHeight - window.scrollY });
  const was = measure();
  const films = changing.map(filmOf);
  const { top, height } = seen(card);

  flushSync(change);
  changing.forEach((el) => ['film', 'words'].forEach((name) => playing.get(part(el, name))?.cancel()));

  const { scrollMarginTop, scrollMarginBottom } = getComputedStyle(card);
  const now = seen(card);
  const highest = parseFloat(scrollMarginTop);
  const lowest = window.innerHeight - parseFloat(scrollMarginBottom) - now.height;
  const keeps = stays && (now.height > height || now.top >= highest);
  if (!keeps) window.scrollBy({ top: now.top - Math.max(highest, stays ? highest : Math.min(top, lowest)), behavior: 'instant' });

  const tone = token('--ease-tone');
  if (prefersReducedMotion()) {
    changing.forEach((el) => play(el, { opacity: [0, 1] }, { duration: ms('--dur-slow'), easing: tone }));
    return;
  }
  const pace = { duration: ms('--dur-unfold'), easing: token('--ease-unfold') };

  const is = measure();
  // Over what opens above it, as a sheet drawn off it: so it has the page's paper while it glides
  const glide = (el, by) => {
    const box = seen(el);
    const inSight = Math.min(box.top, box.top + by) < window.innerHeight && Math.max(box.bottom, box.bottom + by) > 0;
    if (!by || !inSight) return;
    el.animate({ transform: [`translateY(${by}px)`, 'none'] }, { ...pace, composite: 'add' });
    if (cards.includes(el)) el.animate({ background: Array(2).fill('var(--paper-grain), var(--paper)') }, pace);
  };
  cards.forEach((el, i) => glide(el, was.tops[i] - is.tops[i]));
  below.forEach((el) => glide(el, was.foot - is.foot));

  for (const { film, left, top, width, laid, clip } of films) {
    const to = filmOf(film.closest('article'));
    const move = { transform: [`translate(${left - to.left}px, ${top - to.top}px) scale(${width / to.width})`, 'none'], transformOrigin: ['0 0', '0 0'] };
    // The cut round the film is told in the film's own measure, which is scaled with it
    if (clip !== 'none') move.clipPath = [clip.replace(/([\d.]+)px/g, (_, px) => `${(px * to.width) / laid}px`), to.clip];
    play(film, move, pace);
  }
  // By light: nothing at first, while the rest is on its way
  changing.forEach((el) => play(part(el, 'words'), [{ opacity: 0 }, { opacity: 0, offset: 0.3 }, { opacity: 1 }], { duration: pace.duration + 120, easing: tone }));
}
