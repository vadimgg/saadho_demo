import { useRef } from 'react';
import { cx } from '../../../lib/cx.js';
import { useInView } from '../../../lib/hooks.js';
import { Emblem } from '../../../components/icons/Emblem.jsx';
import { Ornament } from '../../../components/icons/Ornament.jsx';
import { Quote } from '../../../components/Quote.jsx';
import { Invocation } from '../../../components/program/prose/Invocation.jsx';
import { ProseLetter } from '../../../components/program/prose/ProseLetter.jsx';
import './prose-patrika.css';

/**
 * Prose as a letter on the sand, where Gurudev's words come in an invitation card, a patrika:
 * the card is closed when it comes into view, a gatefold of two clay doors held by a round
 * seal with the passage's emblem, and it opens as it rises up the screen, each door swinging
 * out toward the reader on its hinge and laid back beside the card (driven by the scroll
 * where the browser can, so the reader opens it; elsewhere it opens once most of it is in
 * view). Inside, on the card's paper, as a patrika begins, the sacred line is written at the
 * head, then the diya is painted and lit, and Gurudev's words follow with his name. The doors
 * are decoration: the words inside are always there to be read, by eye once they open and by
 * a screen reader from the start. Same props as ProsePlain.
 */
export function ProsePatrika({ quote, emblem, invocation, ...letter }) {
  const ref = useRef(null);
  const open = useInView(ref, 0.6);
  const seal = (
    <span className="prose-patrika__seal">
      {emblem && <Emblem className="prose-patrika__seal-mark" name={emblem} drawn />}
    </span>
  );
  const voice = quote && (
    <div ref={ref} className={cx('prose-patrika__card', open && 'is-open')}>
      <div className="prose-patrika__page">
        {invocation && <Invocation className="prose-patrika__invocation" text={invocation} written={open} />}
        {emblem && <Emblem className="prose-patrika__diya" name={emblem} drawn={open} />}
        <Quote className="prose-patrika__quote" quote={quote.text} name={quote.name} size="m" align="center" marks />
      </div>
      <span className="prose-patrika__door prose-patrika__door--start" aria-hidden="true">
        {seal}
      </span>
      <span className="prose-patrika__door prose-patrika__door--end" aria-hidden="true">
        {seal}
      </span>
    </div>
  );
  const signOff = letter.coda && <Ornament className="prose-patrika__sign" name="rule-m" />;
  return <ProseLetter {...letter} className="prose-patrika" surface="sand" voice={voice} signOff={signOff} />;
}
