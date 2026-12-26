import { useRef } from 'react';
import { cx } from '#lib/cx.js';
import { useArrivals, useMediaQuery } from '#lib/hooks.js';
import { Section } from '#sections/parts/Section.jsx';
import { SectionHead } from '#sections/parts/SectionHead.jsx';
import { TitleMark } from '#sections/parts/TitleMark.jsx';
import './verse-prayer.css';

/**
 * Verse as a prayer: the poem set as a prayer card sets one, everything centred on the dawn's
 * warm paper. The title in the clay, the tripundra with its bindu painted on under it; the lines in the sans the page reads in, each a short
 * measure that wraps evenly into halves on a phone, with more breath between two lines than
 * inside one; the close, where the poem turns to Shiva, set apart in the serif's voice, larger,
 * in the clay; the name under it in spaced capitals. The section's `backdrop`, the dawn's
 * mountains, lies along its foot from edge to edge (Section's `foot`), so a night that ends in
 * dawn above runs on into it.
 *
 * Each line comes up out of a faint impression as the reader reaches it (useArrivals), lines
 * reached together one after another: a change of light, so reduced motion keeps it, with
 * everything shown at once. It happens once, on the way down: a line the reader did not see
 * coming (gone by in a jump, above the screen when the page opened) is simply there
 * (data-arrived="still"). Same props as the kind's typedef (pages/program/programContent.js).
 *
 * surface: 'dawn' (the default) | 'sand'. The backdrop is painted on the dawn's paper, so it is
 *          laid only there.
 * mark:    the brush mark under the title (TitleMark), in the clay with it: the client's
 *          tripundra with its bindu, brushed in gold leaf (the default), or another Ornament
 *          name; null draws none
 */
export function VersePrayer({ id, eyebrow, title, lines, name, backdrop, surface = 'dawn', mark = 'tripundra-bindu' }) {
  const items = useRef([]);
  const reducedMotion = useMediaQuery('(prefers-reduced-motion: reduce)');
  const walk = useArrivals(items);
  const reached = reducedMotion ? Infinity : walk.reached;
  const body = lines.slice(0, -1);
  const close = lines[lines.length - 1];
  // Each line, then the close and the name, in the order they are reached
  const part = (i, className) => ({
    ref: (el) => (items.current[i] = el),
    className: cx(className, i < reached && 'is-reached'),
    style: { '--i': i, '--from': walk.from },
    'data-arrived': walk.still[i] ? 'still' : undefined,
  });
  return (
    <Section id={id} surface={surface} column={false} foot={surface === 'dawn' ? backdrop : undefined} className="verse-prayer">
      <SectionHead
        id={id}
        eyebrow={eyebrow}
        title={title}
        align="center"
        mark={mark && <TitleMark name={mark} />}
        className="verse-prayer__head"
      />
      <figure className="verse-prayer__poem">
        <blockquote className="verse-prayer__lines">
          {body.map((line, i) => (
            <p key={i} {...part(i, 'verse-prayer__line t-lede')}>
              {line}
            </p>
          ))}
          <p {...part(body.length, 'verse-prayer__line verse-prayer__line--close t-statement-l')}>{close}</p>
        </blockquote>
        {name && <figcaption {...part(body.length + 1, 'verse-prayer__name t-label')}>{name}</figcaption>}
      </figure>
    </Section>
  );
}
