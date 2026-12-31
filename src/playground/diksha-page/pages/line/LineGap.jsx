import { useRef } from 'react';
import { useArrivals } from '#lib/hooks.js';
import { cx } from '#lib/cx.js';
import { headingId } from '#sections/parts/SectionHead.jsx';
import { RequestButton } from '../../given/RequestButton.jsx';
import './line-gap.css';

/**
 * The open night where the line has stopped: only the words, and the request. They come up out of the dark by their light, one after another, as one comes
 * to them, once; nothing moves.
 */
export function LineGap({ id, heading, lead, text, closing, request }) {
  const said = useRef([]);
  const { reached, from, mark } = useArrivals(said);
  const part = (i, name) => ({
    ref: (el) => (said.current[i] = el),
    className: cx('line-gap__part', name, i < reached && 'is-come'),
    style: { '--i': i, '--from': from },
    'data-arrived': mark(i),
  });
  return (
    <section id={id} className="line-gap" aria-labelledby={headingId(id)}>
      <div {...part(0)}>
        <h2 id={headingId(id)} className="line-gap__title t-title">{heading}</h2>
      </div>
      <p {...part(1, 'line-gap__seed t-statement-m')}>{lead}</p>
      <div {...part(2, 'line-gap__rest')}>
        <p className="t-body">{text}</p>
        <p className="t-body">{closing}</p>
      </div>
      <div {...part(3, 'line-gap__call')}>
        <RequestButton words={request} />
      </div>
    </section>
  );
}
