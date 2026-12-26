import { text, warnIn } from '../../../lib/content.js';

/* Archive: the section navigator's content check, set aside with it (SectionNav). On a program
   page, normalizeProgram (pages/program/programContent.js) called it with the content and each
   section's name for it ({ id, label }: its navLabel, or else its title); bring that back with
   the navigator. The archive's gallery calls it with its own chapters. */

const warn = warnIn('section nav');

/** A page with this many sections or more gets the section navigator unless its content says otherwise */
const SECTION_NAV_FROM = 4;
/** What the navigator is called, and what its bar does, for screen readers when the content doesn't say */
const SECTION_NAV_LABEL = 'On this page';
const SECTION_NAV_SHOW_ALL = 'Show all sections';
/** The marks either side of the current name: the brush divider's halves, or none */
const SECTION_NAV_MARKS = new Set(['rules', 'none']);

/**
 * The section navigator's props (SectionNav), or null for none: content.sectionNav false turns
 * it off, true (or an object) on; left out, a long page has one. Fewer than two names make
 * nothing to move between. A Join at its end needs the object's `join` (its short label) and
 * the program's call (content.cta, its address). `mark`: 'rules' (the default) or 'none'.
 */
export function toSectionNav(content, items) {
  const raw = content.sectionNav;
  const asked = raw && typeof raw === 'object' ? raw : {};
  const on = raw === false ? false : raw === true || raw === asked || items.length >= SECTION_NAV_FROM;
  if (!on || items.length < 2) return null;
  const label = text(content.cta?.label);
  const href = text(content.cta?.href);
  const cta = label && href ? { label, href } : undefined;
  const joinLabel = text(asked.join);
  if (joinLabel && !cta) warn('a join needs the program\'s cta for its address, so it was left out');
  return {
    label: text(asked.label) || SECTION_NAV_LABEL,
    showAll: text(asked.showAll) || SECTION_NAV_SHOW_ALL,
    mark: SECTION_NAV_MARKS.has(asked.mark) ? asked.mark : 'rules',
    items,
    join: joinLabel && cta ? { label: joinLabel, href: cta.href } : undefined,
  };
}
