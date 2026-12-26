import { useId, useState } from 'react';
import { cx } from '../../../lib/cx.js';
import { Ornament } from '../../../components/icons/Ornament.jsx';
import { RichText } from '../../../components/RichText.jsx';
import './faq-item.css';

/**
 * One question and its answer, centred between hairlines (FaqAccordion). The question is a
 * button that unfolds its answer at a sheet's pace: the question turns clay, a dab of the
 * brush is put down under it, as the breath between asking and answering, and the answer
 * comes up through the opening. There is no plus, chevron or arrow beside the question,
 * which a centred line can't carry evenly: the clay and the dab say it is open.
 *
 * A button with aria-expanded rather than <details>: a closed <details> hides its content
 * outright, so it can't fold smoothly back in Safari, and the height is animated here the
 * same way in every browser (a grid row from 0fr to 1fr). Folded, the answer is inert, so
 * it can't be reached by keyboard or read out.
 *
 * item:        { q, a } (a: RichText)
 * Heading:     the question's heading level, under the section's title ('h3')
 * defaultOpen: whether it starts open
 */
export function FaqItem({ item, Heading = 'h3', defaultOpen = false }) {
  const [open, setOpen] = useState(defaultOpen);
  const answerId = useId();
  return (
    <div className={cx('faq-item', open && 'is-open')}>
      <Heading className="faq-item__heading">
        <button
          type="button"
          className="faq-item__q t-statement-s"
          aria-expanded={open}
          aria-controls={answerId}
          onClick={() => setOpen((o) => !o)}
        >
          {item.q}
        </button>
      </Heading>
      <div id={answerId} className="faq-item__fold" inert={!open}>
        <div className="faq-item__answer">
          <Ornament className="faq-item__dab" name="dot" drawn={open} />
          <p className="faq-item__a t-body">
            <RichText value={item.a} />
          </p>
        </div>
      </div>
    </div>
  );
}
