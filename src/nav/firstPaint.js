/*
  What the header can't know until it is in a browser, put right before the first paint, and long
  before React: SiteLayout writes this into every page, just after the page's own content.
*/

{
  // The full header's row, where it doesn't fit: the phone's layout (useNavLayout, which keeps
  // checking from here on)
  const row = document.querySelector('.nav__inner');
  if (row.scrollWidth > row.clientWidth) document.documentElement.dataset.navLayout = 'compact';

  // Over a dark opening (a hero's photo) the header is light (SiteChrome's surface, from there on)
  const UNDER = 40;
  const dark = [...document.querySelectorAll('[data-nav="dark"]')].some((el) => {
    const { top, bottom } = el.getBoundingClientRect();
    return top <= UNDER && bottom > UNDER;
  });
  if (dark) {
    const header = document.querySelector('.nav');
    header.classList.add('nav--light');
    // At once: it hasn't been seen dark, so there is nothing to fade from
    header.getAnimations({ subtree: true }).forEach((change) => change.finish());
  }
}
