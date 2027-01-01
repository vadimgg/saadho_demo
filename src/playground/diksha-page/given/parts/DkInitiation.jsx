import { cx } from '#lib/cx.js';
import { StrokesAround } from '#components/StrokesAround.jsx';
import { ProseShrine } from '#sections/Prose/ProseShrine.jsx';
import { Section } from '#sections/parts/Section.jsx';
import { SectionHead } from '#sections/parts/SectionHead.jsx';
import { TitleMark } from '#sections/parts/TitleMark.jsx';
import '#sections/parts/section-text.css';
import './dk-initiation.css';

const unsigned = (by) => by.replace(/^[–—-]\s*/, '');

/**
 * "The Sacred Initiation": four paragraphs, and the rebirth ("Diksha is truly a rebirth — from illusion to truth…") said in one of two ways.
 *
 * words:    words.initiation
 * form:     'shrine': the letter read in a shrine at night (ProseShrine); the rebirth is Gurudev's voice over a lamp, its three lines in gold; a `painting` lies in the night before it
 *           'clay': on `surface`, the paragraphs in the body's voice, centred, and the rebirth line by line, each large, in the clay; the name under it
 * painting: 'shrine' only: { src, width, height, focus: { x, y }, night }
 * scene:    'shrine' only: an element in the painting's place, with its own room (ProseShrine's `scene`)
 * surface:  'clay' only: 'sand' (default) or 'dawn' (the warm paper the dawn paintings come to), or 'paper'
 * foot:     'clay' only: a painting laid along the section's foot (Section's `foot`: { src, width, height, focus })
 * from:     'shrine' only: how its ground begins at the top. left out: the shrine's own dark, as it always was; 'night': the page's night, --night-painted, so that a night before it meets it with no edge; 'deep': the
 *           darkest place of the page (DkLit `surface="deep"`: --night-painted with --dk-night-deep black, 34%), which the painting lifts back into the night
 * clear:    'shrine' only: the painting keeps twice the room from the fourth paragraph (ProseShrine `clear`); left out, as it was
 * voice:    'shrine' only: the rebirth as the page sets it (an element), over the same lamp, in place of the Quote
 * rebirth:  false leaves the rebirth out, for a design that sets it itself: what is left is the heading and the four paragraphs
 */
export function DkInitiation({ words, form = 'shrine', painting, scene, surface = 'sand', foot, from, voice, rebirth = true, clear = false }) {
  const { heading, paragraphs, rebirth: said } = words;
  if (form === 'clay') {
    return (
      <Section id="initiation" surface={surface} column={false} foot={foot} className="dk-initiation dk-initiation--clay">
        <SectionHead id="initiation" title={heading} align="center" mark={<TitleMark name="rule-m" />} />
        <div className="dk-initiation__paragraphs section-text">
          {paragraphs.map((text) => (
            <p key={text} className="t-body">{text}</p>
          ))}
        </div>
        {rebirth && (
          <div className="dk-initiation__rebirth">
            <p className="dk-initiation__lead t-highlight">{said.lead}</p>
            {said.lines.map((line) => (
              <p key={line} className="dk-initiation__line t-statement-l">{line}</p>
            ))}
            <StrokesAround className="dk-initiation__by t-author">{unsigned(said.by)}</StrokesAround>
          </div>
        )}
      </Section>
    );
  }
  const shrine = (
    <ProseShrine
      id="initiation"
      title={heading}
      wide
      clear={clear}
      backdrop={painting}
      scene={scene}
      body={paragraphs}
      emblem="diya-ink"
      iconSize="tiny"
      voice={voice}
      quote={rebirth && !voice ? { text: [said.lead, ...said.lines].join('\n'), name: unsigned(said.by), accent: said.lines } : undefined}
    />
  );
  // Its ground begins in its own dark, --bark; the page's night is put in its place
  return <div className={cx('dk-initiation__shrine', from && `dk-initiation__night dk-initiation__night--${from}`)}>{shrine}</div>;
}
