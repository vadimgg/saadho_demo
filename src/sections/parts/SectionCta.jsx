import { cx } from '#lib/cx.js';
import { Call } from './Call.jsx';
import './section-cta.css';

/** A section's call (sections/call.js), centred under its content: the same everywhere it appears. */
export function SectionCta({ cta, className }) {
  return (
    <div className={cx('section-cta', className)}>
      <Call cta={cta} />
    </div>
  );
}
