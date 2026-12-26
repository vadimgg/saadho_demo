import { useRef } from 'react';
import { island } from '#lib/island.jsx';
import { cx } from '#lib/cx.js';
import { useInView, useReadTo } from '#lib/hooks.js';
import { Ornament } from '#components/icons/Ornament.jsx';
import { Section } from '#sections/parts/Section.jsx';
import { SectionHead } from '#sections/parts/SectionHead.jsx';
import { TitleMark } from '#sections/parts/TitleMark.jsx';
import './verse-chant.css';

// Where the name counts as read: a little below the middle of the screen, where the last
// line has come into full ink (verse-chant.css, the lines' range)
const READ_AT = 0.62;

/**
 * Verse as a chant: the poem on the sand, centred, one line of the content to a row in the
 * voice of someone speaking (.t-statement-m), so it reads apart from the page's prose. As the
 * section arrives its mark is painted on under the title (the tripundra, unless `mark` names
 * another), the bindu put down last. Each
 * line stands as a faint impression of its ink until the reading reaches it, then comes into
 * full ink, as a chant is taken up line by line (driven by the scroll where the browser can,
 * so the lines keep pace with the reader; elsewhere they come up one after another once the
 * poem is in view). Once the reading reaches the name, the brush's two strokes are drawn out
 * from it either side, as a centred Quote stands its name between two lines. A line that
 * wraps on a phone wraps evenly, and more breath lies between two lines than inside one, so
 * it still reads as one line of verse. Same props as the kind's typedef (pages/program/programContent.js),
 * and the design's own:
 * mark: the ornament under the title (icons/Ornament): 'tripundra', the brush's (the default),
 *       or one of the client's marks brushed in gold leaf, in the section's clay
 *       ('moon-over-waves', 'tripundra-bindu') or in its leaf ('moon-over-waves-gold',
 *       'tripundra-bindu-gold'), each painted on as the tripundra is, its disc put down last
 * markAbove: the mark stands over the title instead of under it
 * size: the lines' voice: 'statement' (the default, the light serif of a felt line) or
 *       'highlight', the serif of the paragraphs' own highlighted lines (a page's quote)
 */
export function VerseChant({ id, eyebrow, title, lines, name, mark = 'tripundra', markAbove = false, size = 'statement' }) {
  const linesRef = useRef(null);
  const nameRef = useRef([]);
  // Where the scroll can't drive them, the lines come up in turn once the poem is in view
  const seen = useInView(linesRef, 0.3);
  const signed = useReadTo(nameRef, READ_AT);

  return (
    <Section id={id} surface="sand" column={false} className="verse-chant">
      <SectionHead id={id} eyebrow={eyebrow} title={title} align="center" mark={<TitleMark name={mark} above={markAbove} />} markAbove={markAbove} className="verse-chant__head" />
      <figure className="verse-chant__poem">
        <blockquote ref={linesRef} className={cx('verse-chant__lines', seen && 'is-seen')}>
          {lines.map((line, i) => (
            <p key={i} className={cx('verse-chant__line', size === 'highlight' ? 't-highlight' : 't-statement-m')} style={{ '--i': i }}>
              {line}
            </p>
          ))}
        </blockquote>
        {name && (
          <figcaption ref={(el) => (nameRef.current[0] = el)} className="verse-chant__name t-author">
            <Ornament className="verse-chant__rule" name="rule-left" drawn={signed} />
            <span className="verse-chant__who">{name}</span>
            <Ornament className="verse-chant__rule" name="rule-right" drawn={signed} />
          </figcaption>
        )}
      </figure>
    </Section>
  );
}

export default island(VerseChant);
