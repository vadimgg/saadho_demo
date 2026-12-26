import { useRef } from 'react';
import { cx } from '#lib/cx.js';
import { useInView } from '#lib/hooks.js';
import { Ornament } from '#components/icons/Ornament.jsx';
import './title-mark.css';

/**
 * A brush mark under a section's title (SectionHead's `mark`), painted on once it has come
 * fully into view, in the colour of the page's labels (the section's accent; a design may give
 * it another by `className`): a stroke, or a sign about as wide as a short word of the title,
 * Shiva's tripundra or one of the client's gold-leaf marks (icons/Ornament). Decorative.
 *
 * name: the Ornament it draws ('rule-m', the stroke; 'tripundra', 'tripundra-bindu',
 *       'moon-over-waves', or their '-gold' forms in the leaf's own colour)
 * above: it stands over the title (SectionHead's `markAbove`), a gap below it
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
