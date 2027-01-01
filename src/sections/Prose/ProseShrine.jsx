import { island } from '#lib/island.jsx';
import { cx } from '#lib/cx.js';
import { PAINTED_ICONS, PAINTED_SIZES } from '#components/icons/paintedIcons.js';
import { Section } from '#sections/parts/Section.jsx';
import { SectionHead } from '#sections/parts/SectionHead.jsx';
import { TitleMark } from '#sections/parts/TitleMark.jsx';
import { NightPainting } from '#sections/parts/NightPainting.jsx';
import { LampVoice } from './LampVoice.jsx';
import '#sections/parts/section-text.css';
import './prose-shrine.css';

/**
 * Prose as a letter read in a shrine at night: everything on one centred axis, our words, then the
 * passage's painting (its `backdrop`) set into the night, then Gurudev's words. The painting's
 * subject (its centre, or its `focus`) glows as it arrives (NightPainting). Where the diya above
 * his words burns (LampVoice), the painting fades into the dark before the flame.
 * `scene`: a painting that does more than come up, in the place of the backdrop's, with its own room (its component's).
 * Without either it is the letter alone. `wide`: our words run on his wider measure.
 * `voice`: Gurudev's words as a design sets them, over the lamp in place of the `quote`.
 * `clear`: the painting keeps twice the room from our last words (32px more), so that its light does not begin in them.
 */
export function ProseShrine({ id, eyebrow, title, titleEm, titleSize, body, wide, clear, quote, voice, emblem, backdrop, scene, iconSize }) {
  return (
    <Section
      id={id}
      surface="night"
      column={false}
      className={cx('prose-shrine', wide && 'prose-shrine--wide', clear && 'prose-shrine--clear', (scene || backdrop) && 'prose-shrine--painted')}
      style={{ '--night-painted': backdrop?.night, '--diya-scale': PAINTED_SIZES[iconSize] }}
    >
      <SectionHead
        className="prose-shrine__head"
        id={id}
        eyebrow={eyebrow}
        title={title}
        titleEm={titleEm}
        titleSize={titleSize}
        align="center"
        mark={<TitleMark name="rule-m" />}
      />
      {body.length > 0 && (
        <div className="prose-shrine__body section-text">
          {body.map((p, i) => (
            <p key={i} className="t-body">
              {p}
            </p>
          ))}
        </div>
      )}
      {scene}
      {!scene && backdrop && (
        <NightPainting
          className={cx('prose-shrine__painting', (quote || voice) && emblem in PAINTED_ICONS && 'prose-shrine__painting--above-lamp')}
          backdrop={backdrop}
          sizes="clamp(700px, 100vw, 1400px)"
        />
      )}
      {(quote || voice) && <LampVoice className="prose-shrine__voice" quote={quote} emblem={emblem}>{voice}</LampVoice>}
    </Section>
  );
}

export default island(ProseShrine);
