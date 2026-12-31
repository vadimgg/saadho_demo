import { useRef } from 'react';
import { useArrivals } from '#lib/hooks.js';
import { cx } from '#lib/cx.js';
import { SectionHead, headingId } from '#sections/parts/SectionHead.jsx';
import { LineStep } from './LineStep.jsx';
import { LineLight, LineThread } from './LineThread.jsx';
import { useComesToMeet } from './useComesToMeet.js';
import './line-beyond.css';

/**
 * The other side: from where Diksha is received a line comes up to meet the reader, by itself, slowly, once, and ends in a light in the open night, across
 * from the one they left behind. All the way down it is there already.
 */
export function LineBeyond({ id, heading, items, photos }) {
  const whole = useRef(null);
  const line = useRef(null);
  const light = useRef(null);
  const marks = useRef([]);
  const { isDrawn, isHere } = useComesToMeet({ whole, line, light, marks });
  const { reached, mark } = useArrivals(marks);
  return (
    <section ref={whole} id={id} className={cx('line-beyond', isDrawn && 'is-drawn')} aria-labelledby={headingId(id)}>
      <LineThread ref={line} className="line-beyond__line" />
      <LineLight ref={light} isAtRest={isHere} className="line-beyond__light" />
      <SectionHead id={id} title={heading} align="center" className="line-beyond__head" />
      <ol>
        {items.map(({ title, text }, i) => (
          <LineStep
            key={title}
            markRef={(el) => (marks.current[i] = el)}
            isLit={i < reached}
            still={mark(i)}
            side={i % 2 ? 'right' : 'left'}
            photos={photos[i]}
            mark={i === items.length - 1 ? 'flame-ink' : 'lotus-ink'}
            title={title}
            text={text}
          />
        ))}
      </ol>
    </section>
  );
}
