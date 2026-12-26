/*
  Keeps the reader's place between a page and its study page, and when a study page is loaded
  again: which section was at the top of the screen, and how far through it. Not a number of
  pixels, since a section may be taller in another design. Kept for this tab only.
*/

const STUDY = '/study';
const parts = () => [...document.querySelectorAll('#main .page-part')];
const keyFor = (path) => `saadho-place:${path}`;

export const onStudyPage = () => window.location.pathname.startsWith(`${STUDY}/`);

/** The page's address with its study page's in it, or without: ?now= and the like go along,
    what was chosen (`keys`) doesn't. */
export function otherAddress(keys = []) {
  const url = new URL(window.location.href);
  url.pathname = onStudyPage() ? url.pathname.slice(STUDY.length) : STUDY + url.pathname;
  keys.forEach((key) => url.searchParams.delete(key));
  return url.pathname + url.search;
}

/** Leaves word of the reader's place for the page at `address`. */
export function markPlace(address) {
  const all = parts();
  const at = all.findLastIndex((p) => p.getBoundingClientRect().top <= 0);
  try {
    const key = keyFor(new URL(address, window.location.href).pathname);
    if (at < 0) return sessionStorage.removeItem(key);
    const { top, height } = all[at].getBoundingClientRect();
    sessionStorage.setItem(key, JSON.stringify({ at, through: -top / height }));
  } catch {
    // No storage here: that page opens at its top
  }
}

/** Goes to the place left for this page, and holds it while its sections are still being drawn,
    until the reader moves. */
export function findPlace() {
  let place = null;
  try {
    const key = keyFor(window.location.pathname);
    place = JSON.parse(sessionStorage.getItem(key));
    sessionStorage.removeItem(key);
  } catch {
    // None left
  }
  if (!place || window.location.hash) return;
  const go = () => {
    const part = parts()[place.at];
    if (!part) return;
    const { top, height } = part.getBoundingClientRect();
    window.scrollTo({ top: window.scrollY + top + place.through * height, behavior: 'instant' });
  };
  const drawn = new ResizeObserver(go);
  drawn.observe(document.getElementById('main'));
  const moved = new AbortController();
  for (const act of ['wheel', 'touchstart', 'pointerdown', 'keydown']) {
    window.addEventListener(act, () => { drawn.disconnect(); moved.abort(); }, { passive: true, signal: moved.signal });
  }
}
