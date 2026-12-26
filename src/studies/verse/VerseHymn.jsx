import { useRef } from 'react';
import { useArrival } from '#lib/hooks.js';
import { Ornament } from '#components/icons/Ornament.jsx';
import { Section } from '#sections/parts/Section.jsx';
import { SectionHead } from '#sections/parts/SectionHead.jsx';
import './verse-hymn.css';

/**
 * Verse as a hymn: the poem typeset as a fine book of poems sets one (Faber's and Penguin's
 * poetry; A. K. Ramanujan's "Speaking of Siva", whose vachanas each close on the poet's
 * invocation of Shiva). On the sand, a page in the middle of the band: the title and the lines
 * flush left in a block that is itself centred, as wide as its longest line, so the poem keeps
 * its own shape. One line of the content to a row in the voice of someone speaking
 * (.t-statement-m); a line too long for the screen turns over under itself, indented, so a
 * turnover never reads as a line of its own. The last line, the close, is set apart as a
 * temple's hymn sheet sets its invocation: after the tripundra, painted on as it comes into
 * view, a step larger and in the clay. The name is signed under it, flush right, after a stroke
 * of the brush, as a book signs a poem. Same props as the kind's content (src/sections/Verse/verse.js, `read`).
 *
 * surface: 'sand' (the default) | 'dawn': the poem on the dawn's warm paper (the hymn-dawn
 *          design), the section's `backdrop`, the dawn's mountains, laid along its foot from
 *          edge to edge (Section's `foot`), so a night that ends in dawn above runs on into it.
 *          The hymn on the sand leaves the backdrop out.
 */
export function VerseHymn({ id, eyebrow, title, titleEm, lines, name, backdrop, surface = 'sand' }) {
  const markRef = useRef(null);
  // Painted on once, on the way down: passed unseen, it simply stands (useArrival)
  const painted = useArrival(markRef, 1);
  const body = lines.slice(0, -1);
  const close = lines[lines.length - 1];
  const ground = surface === 'dawn' && backdrop;
  return (
    <Section id={id} surface={surface} column={false} foot={ground || undefined} className="verse-hymn">
      <div className="verse-hymn__page">
        <SectionHead id={id} eyebrow={eyebrow} title={title} titleEm={titleEm} />
        <figure className="verse-hymn__poem">
          <blockquote className="verse-hymn__lines">
            {body.map((line, i) => (
              <p key={i} className="verse-hymn__line t-statement-m">
                {line}
              </p>
            ))}
            <div ref={markRef} className="verse-hymn__mark" aria-hidden="true" data-arrived={painted.still ? 'still' : undefined}>
              <Ornament className="verse-hymn__tripundra" name="tripundra" drawn={painted.arrived} />
            </div>
            <p className="verse-hymn__line verse-hymn__line--close t-statement-l">{close}</p>
          </blockquote>
          {name && (
            <figcaption className="verse-hymn__name t-label">
              <Ornament className="verse-hymn__rule" name="rule-s" />
              <span className="verse-hymn__who">{name}</span>
            </figcaption>
          )}
        </figure>
      </div>
    </Section>
  );
}
