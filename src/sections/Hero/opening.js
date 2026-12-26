/*
  Holds the opening's first frame. A page's hero arrives in a set order (page-hero.css); if its photo
  or its title's font came in late, the words would arrive on an empty scene and the photo pop in
  after them. So it waits, briefly, until both can be shown. Hero.astro writes this into the page
  itself, just after the hero, so it runs before the first paint, long before React. Without
  script, or with reduced motion, nothing waits.

  An opening whose words the browser completes (Satsang's: the next one's day) says so,
  <script data-completed>, and waits for that as well, with reduced motion too: a longer line may
  take another row on a phone, and the words above it must not be seen to move.
*/

{
  // The longest it waits, so a slow connection still sees the words in good time
  const LONGEST_MS = 1000;

  const root = document.documentElement;
  const photo = document.querySelector('.hero__img');
  const title = document.querySelector('.hero__title');
  const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const completed = 'completed' in document.currentScript.dataset;

  if (!still || completed) {
    root.dataset.opening = 'waiting';
    const open = () => delete root.dataset.opening;
    // The title's own face, read from its style, so the typeface stays the CSS's choice
    const { fontStyle, fontWeight, fontSize, fontFamily } = getComputedStyle(title);
    Promise.allSettled([
      photo?.decode(),
      document.fonts.load(`${fontStyle} ${fontWeight} ${fontSize} ${fontFamily}`, title.textContent),
      completed && new Promise((ready) => title.closest('astro-island').addEventListener('astro:hydrate', ready, { once: true })),
    ]).then(open);
    setTimeout(open, LONGEST_MS);
  }
}
