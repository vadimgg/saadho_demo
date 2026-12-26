import { prefersReducedMotion } from './motion.js';

/*
  Going to a section of this page from anywhere in it (a link in an answer: RichText's
  { text, section }), never by the address: the app routes on the hash, so a #section link
  would change the page. The section is scrolled to under the header (its scroll-margin,
  section.css) and its heading focused.
  Archive: SECTION_JUMP_EVENT, and the jump being a cancelable event on window, exist so the
  archived section navigator can take a jump over (src/archive/nav/section); no live listener.
*/

/** The event a jump is announced with; its detail is { id }. */
export const SECTION_JUMP_EVENT = 'saadho:section-jump';

/** Scrolls to the section with this id and moves focus to its heading. */
export function jumpToSection(id) {
  const asked = new CustomEvent(SECTION_JUMP_EVENT, { detail: { id }, cancelable: true });
  // Cancelled: a listener took it
  if (!window.dispatchEvent(asked)) return;
  const section = document.getElementById(id);
  if (!section) return;
  section.scrollIntoView({ block: 'start', behavior: prefersReducedMotion() ? 'instant' : 'smooth' });
  const heading = document.getElementById(section.getAttribute('aria-labelledby')) ?? section;
  if (heading.tabIndex < 0 && !heading.hasAttribute('tabindex')) heading.tabIndex = -1;
  heading.focus({ preventScroll: true });
}
