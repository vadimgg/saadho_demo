import { cx } from '../../lib/cx.js';
import { Lines } from './Lines.jsx';
import './section-head.css';

/** The id of a section's heading, which its <section> names itself by. */
export const headingId = (sectionId) => `${sectionId}-title`;

/**
 * The head of a content section: a small label, the title and, optionally, the line that
 * opens the section. `id` is the section's id (Section.jsx), from which the title's id follows.
 *
 * titleEm:   the title's last words, set apart in the section's accent colour (a design may
 *            put them on a line of their own, ProseLetter does) (the title alone still names the section, in the navigator and for readers)
 * align:     'start' | 'center'
 * intro:     a string, or a list of lines, each a string or { text, strong: true } (Lines),
 *            always in the lede's voice: the sans, as every section's opening is, so the serif
 *            stays with what is named (titles, headings) and what is spoken (a quote)
 * Without `intro`, a design that sets the opening line apart draws it with SectionIntro.
 * mark:      what is drawn under the title, before the opening line: an ornament (a divider)
 *            or a small figure (a mantra's name glossed word by word); it spaces itself
 * markAbove: the mark stands over the head instead, above its label and title (the mark spaces
 *            itself there too: TitleMark's `above`)
 */
export function SectionIntro({ intro, className }) {
  return (
    <p className={cx('section-head__intro t-lede', className)}>
      <Lines value={intro} />
    </p>
  );
}

export function SectionHead({ id, eyebrow, title, titleEm, titleSize, intro, align = 'start', mark, markAbove = false, className }) {
  return (
    <header className={cx('section-head', `section-head--${align}`, mark && !markAbove && !intro && 'section-head--marked', className)}>
      {mark && markAbove && <div>{mark}</div>}
      {eyebrow && <p className="section-head__eyebrow t-label">{eyebrow}</p>}
      <h2 className={cx('section-head__title', titleSize === 'small' ? 't-title-s' : 't-title')} id={headingId(id)}>
        {title}
        {titleEm && ' '}
        {titleEm && <em className="section-head__title-em">{titleEm}</em>}
      </h2>
      {mark && !markAbove && <div className="section-head__mark">{mark}</div>}
      {intro && <SectionIntro intro={intro} />}
    </header>
  );
}
