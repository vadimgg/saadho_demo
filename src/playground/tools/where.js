import { frames } from './time.js';

/*
  Where one is on a whole page in its frame, and how another one is taken to the same place, or to the part of it that is different
  (FullPage.jsx; stills.js for the small pictures). win: the frame's window
*/
/** A page stands once it has been as tall for so many frames; waited for so many at most. */
const STILL = 6;
const AT_MOST = 240;
/** So long one waits for the pictures of the part one goes to (ms). */
const PICTURES = 1500;

export async function stands(win) {
  let tall = 0;
  for (let still = 0, all = 0; still < STILL && all < AT_MOST; all++) {
    await frames(1);
    const now = win.document.querySelector('.stage__room, .alone__wrong')?.offsetHeight ?? 0;
    still = now && now === tall ? still + 1 : 0;
    tall = now;
  }
}

const scrolls = (win) => win.document.documentElement.scrollHeight - win.innerHeight;
const elementAt = (win, places) => places.map((place) => win.document.querySelector(place)).find(Boolean);
const isInTheMiddle = (win, el) => {
  const { top, bottom } = el.getBoundingClientRect();
  return top <= win.innerHeight / 2 && bottom >= win.innerHeight / 2;
};

/** Whether one is at one of these places now. */
export const isAt = (win, places) => places.some((place) => [...win.document.querySelectorAll(place)].some((el) => isInTheMiddle(win, el)));

/** How far down the first of these places is: in the middle of the window, or, where it is taller, from its top. 0 where it has none. */
export function topOf(win, places) {
  const el = elementAt(win, places);
  if (!el) return 0;
  const { top, height } = el.getBoundingClientRect();
  return Math.max(0, Math.round(win.scrollY + top - Math.max(0, (win.innerHeight - height) / 2)));
}

/** What a part of a page is called in it: what has an id, or its class. */
const nameOfPart = (part) => part.querySelector('[id]')?.id ?? part.firstElementChild?.classList.item(part.firstElementChild.classList.length - 1);

/** How far down `to` the place is at which one is in `from`: the same part, as far into it; where it has none such, as far down the page. */
export function sameIn(from, to) {
  const [were, are] = [from, to].map((win) => [...win.document.querySelectorAll('.page-part')]);
  const now = were.findIndex((part) => isInTheMiddle(from, part));
  const names = are.map(nameOfPart);
  // One that only this page has is counted from the last that both have
  for (let back = 0; back <= now; back++) {
    const same = names.indexOf(nameOfPart(were[now - back]));
    const part = same >= 0 && (are[same + back] ?? are.at(-1));
    if (part) return Math.max(0, Math.round(to.scrollY + part.getBoundingClientRect().top - were[now].getBoundingClientRect().top));
  }
  return scrolls(from) > 0 ? (from.scrollY / scrolls(from)) * scrolls(to) : 0;
}

/** Goes there, once the pictures that are seen there have come: what begins to move as one reaches it is then seen from its beginning. */
export async function goTo(win, top) {
  const near = [...win.document.images].filter((image) => {
    const box = image.getBoundingClientRect();
    return box.bottom + win.scrollY > top && box.top + win.scrollY < top + win.innerHeight;
  });
  for (const image of near) image.loading = 'eager';
  await Promise.race([Promise.all(near.map((image) => image.decode().catch(() => {}))), new Promise((done) => setTimeout(done, PICTURES))]);
  win.scrollTo({ top, behavior: 'instant' });
}
