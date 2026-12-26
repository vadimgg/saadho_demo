import { useRef } from 'react';
import { cx } from '#lib/cx.js';
import { useInView } from '#lib/hooks.js';
import { Ornament } from '#components/icons/Ornament.jsx';
import { Section } from '#sections/parts/Section.jsx';
import { SectionHead } from '#sections/parts/SectionHead.jsx';
import './verse-pillar.css';

/**
 * Verse as a pillar of light: the poem on the night, threaded down a fine column of gold
 * light, as Shiva stood as a pillar of fire with no beginning and no end (the Lingodbhava,
 * the story of this night). The lines are centred, one line of the content to a row in the
 * voice of someone speaking (.t-statement-m), and the light runs down between them: out of the
 * dark at the section's top, past the title and each line, on past the name, where it fades
 * into the dark again, so it has no beginning and no end. Each line stands
 * in the dark, barely seen, until the reading reaches it: the light is drawn down to it, then
 * it comes into light; the last, the poem's close, into the gold (driven by the scroll where
 * the browser can, so the light keeps pace with the reader; elsewhere line by line once the
 * poem is in view). A soft shaft of the same light lies behind the whole poem. A line that
 * wraps on a phone wraps evenly, and the light between lines tells one line from the next.
 * Same props as the kind's content (src/sections/Verse/verse.js, `read`).
 * Reduced motion: the light fades in where it stands instead of being drawn down.
 */
export function VersePillar({ id, eyebrow, title, titleEm, lines, name }) {
  const poemRef = useRef(null);
  // Where the scroll can't drive it, the light comes down line by line once the poem is in view
  const seen = useInView(poemRef, 0.3);
  const last = lines.length - 1;
  return (
    <Section id={id} surface="night" column={false} className="verse-pillar">
      <span className="verse-pillar__crown" aria-hidden="true">
        {light()}
      </span>
      <SectionHead id={id} eyebrow={eyebrow} title={title} titleEm={titleEm} align="center" />
      <figure ref={poemRef} className={cx('verse-pillar__poem', seen && 'is-seen')}>
        <span className="verse-pillar__shaft" aria-hidden="true" />
        <blockquote className="verse-pillar__lines">
          {lines.map((line, i) => (
            <p key={i} className={cx('verse-pillar__line', i === last && 'verse-pillar__line--close')} style={{ '--i': i }}>
              {light()}
              <span className="verse-pillar__words t-statement-m">{line}</span>
            </p>
          ))}
        </blockquote>
        {name && (
          <figcaption className="verse-pillar__line verse-pillar__line--name" style={{ '--i': lines.length }}>
            {light()}
            <span className="verse-pillar__words t-label">{name}</span>
          </figcaption>
        )}
        {/* The light running on past the poem, into the dark */}
        <span className="verse-pillar__tail" aria-hidden="true" style={{ '--i': lines.length + (name ? 1 : 0) }}>
          <Ornament className="verse-pillar__stroke" name="rule-l" stretch="down" />
        </span>
      </figure>
    </Section>
  );
}

/** The light down to a line from the one before: a stroke of the brush, turned to run down. */
function light() {
  return (
    <span className="verse-pillar__light" aria-hidden="true">
      <Ornament className="verse-pillar__stroke" name="rule-l" stretch="down" />
    </span>
  );
}
