import { useRef } from 'react';
import { cx } from '../../lib/cx.js';
import { useInView } from '../../lib/hooks.js';
import { Ornament } from '../icons/Ornament.jsx';
import './title-mark.css';

/**
 * A brush mark under a section's title (SectionHead's `mark`), painted on once it has come
 * fully into view: Shiva's tripundra, or one of the client's gold-leaf marks (icons/Ornament),
 * in the clay of the page's labels (the section's accent), about as wide as a short word of the
 * title. The verse designs set it over a poem. Decorative.
 *
 * name: the Ornament it draws ('tripundra', 'tripundra-bindu', 'moon-over-waves', or their
 *       '-gold' forms in the leaf's own colour)
 * above: it stands over the title (SectionHead's `markAbove`), a gap below it, not above
 */
export function TitleMark({ name, above = false, className }) {
  const ref = useRef(null);
  const painted = useInView(ref, 1);
  return (
    <div ref={ref} className={cx('title-mark', above && 'title-mark--above', className)} aria-hidden="true">
      <Ornament className="title-mark__sign" name={name} drawn={painted} />
    </div>
  );
}
