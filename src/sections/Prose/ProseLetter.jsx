import { cx } from '#lib/cx.js';
import { Section } from '#sections/parts/Section.jsx';
import { SectionHead, SectionIntro } from '#sections/parts/SectionHead.jsx';
import './prose-letter.css';

/**
 * The letter: what the letter designs of `prose` share (ProseShrine, and the letter designs
 * in the archive). Everything on one centred axis, like a letter of invitation: the head and its
 * opening lines, in the sans as every section's are (a strong one in its bold); the voice, in
 * the serif, which each design draws in its own way (`voice`), so our words and Gurudev's are
 * told apart by their face; the paragraphs; and the closing line, the
 * one that lingers, signed off with a stroke of the logo's wave, as if the chatter it names
 * had settled.
 *
 * Not a design by itself. A design passes its `voice`, and may add:
 *   surface  the Section's surface ('paper' by default; 'night' turns the header smoky).
 *            Archive: 'paper' and 'sand' serve the archived ProseLamp, ProsePatrika, ProseUnion
 *            and ProseBand (src/archive/program/prose/); the live ProseShrine is 'night'
 *   crown    something over the head (a sacred line), which spaces itself.
 *            Archive: for the archived ProseSacred (src/archive/program/prose/)
 *   mark     an ornament under the title (SectionHead)
 *   signOff  what signs the letter off in place of the wave; it shows even without a coda
 * and the content may set `wide`: the paragraphs and the close keep the voice's measure, not the
 * letter's narrower one
 * and tune the spacing on its root (className) with --letter-voice-gap.
 *
 * On a laptop, when it has opening lines, the letter splits in two: the head (label, title,
 * mark) on the left, and on the right everything that is read: the opening lines, the
 * paragraphs and the close, the voice under both. Without opening lines it stays on one axis.
 */
export function ProseLetter({ id, surface, eyebrow, title, titleEm, titleSize, lede, body, coda, wide, crown, mark, voice, signOff, className, style }) {
  const sign = signOff || (coda && <span className="prose-letter__wave" aria-hidden="true" />);
  return (
    <Section id={id} surface={surface} column={false} className={cx('prose-letter', wide && 'prose-letter--wide', className)} style={style}>
      <div className="prose-letter__sheet">
        {crown}
        <SectionHead className="prose-letter__head" id={id} eyebrow={eyebrow} title={title} titleEm={titleEm} titleSize={titleSize} align="center" mark={mark} />
        <div className="prose-letter__main">
          {lede && <SectionIntro className="prose-letter__lede" intro={lede} role="lede" />}
          {body?.length > 0 && (
            <div className="prose-letter__body">
              {body.map((p, i) => (
                <p key={i} className="t-body">
                  {p}
                </p>
              ))}
            </div>
          )}
          {voice && <div className="prose-letter__voice">{voice}</div>}
          {(coda || sign) && (
            <div className="prose-letter__close">
              {coda && <p className="prose-letter__coda t-statement-s">{coda}</p>}
              {sign}
            </div>
          )}
        </div>
      </div>
    </Section>
  );
}
