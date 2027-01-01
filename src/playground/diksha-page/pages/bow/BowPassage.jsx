import { useRef } from 'react';
import { useReadTo } from '#lib/hooks.js';
import { litWhenLoaded } from '#components/arrive/litWhenLoaded.js';
import { headingId } from '#sections/parts/SectionHead.jsx';
import { cx } from '#lib/cx.js';
import { RequestButton } from '../../given/RequestButton.jsx';
import { BowPetal } from './BowPetal.jsx';
import { useBowFallback } from './useBowFallback.js';
import seated from './gurudev-seated.webp';
import ground from './ground.webp';
import groundTall from './ground-tall.webp';
import './bow-passage.css';

/** Not the page's words: what the owner is to know of the picture that isn't taken yet. It goes when the photograph comes. */
const WANTED = 'This place is kept for a photograph yet to be taken: Gurudev seated, in one picture from his face down to his bare feet, which rest here.';

/** "So too, … readiness." and "The Guru sees it, …", each at a place of its own on the way down. */
const sentences = (text) => text.split(/(?<=\.) /);

/**
 * The passage one reads by bowing: from Gurudev's face, past his hand, to the ground at his feet, where the request lies. The words go by with the page; the
 * picture behind them goes down with it, ever slower, until both are still. The light goes down with the reader. Then the next section's light comes up over
 * the ground. How it moves: bow-passage.css.
 */
export function BowPassage({ id, heading, lead, text, closing, request }) {
  const whole = useRef(null);
  const offered = useRef([]);
  const isOffered = useReadTo(offered, 0.72);
  const [sees, waits] = sentences(text);
  useBowFallback(whole);
  return (
    <section ref={whole} id={id} className="bow-passage" data-nav="dark" aria-labelledby={headingId(id)}>
      <div className="bow-passage__stage">
        <div className="bow-passage__world">
          <div className="bow-passage__photo">
            <img ref={litWhenLoaded} src={seated.src ?? seated} alt="Gurudev seated in a brown shawl, looking to one side, a hand resting open in his lap" decoding="async" />
          </div>
          <div className="bow-passage__ground">
            <picture>
              <source media="(max-width: 52rem)" srcSet={groundTall.src ?? groundTall} />
              <img ref={litWhenLoaded} src={ground.src ?? ground} alt="" decoding="async" />
            </picture>
            <p className="bow-passage__wanted t-meta">{WANTED}</p>
          </div>
        </div>
        <div className="bow-passage__above" />
        <div className="bow-passage__side" />
      </div>
      <div className="bow-passage__way">
        <div className="bow-passage__words bow-passage__words--face">
          <h2 id={headingId(id)} className="t-title">{heading}</h2>
          <p className="bow-passage__gold t-statement-m">{lead}</p>
        </div>
        <p className="bow-passage__words bow-passage__words--heart t-statement-l">{sees}</p>
        <p className="bow-passage__words bow-passage__words--hand bow-passage__gold t-statement-l">{waits}</p>
      </div>
      <div className="bow-passage__last">
        <div ref={(el) => (offered.current[0] = el)} className={cx('bow-passage__words bow-passage__words--feet', isOffered && 'is-offered')}>
          <p className="t-title">{closing}</p>
          <div className="bow-passage__offer">
            <RequestButton words={request} sign={({ isConfirmed, index }) => <BowPetal isDown={isConfirmed} index={index} />} />
          </div>
        </div>
      </div>
      <div className="bow-passage__rise" aria-hidden="true" />
    </section>
  );
}
