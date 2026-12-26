import { Button } from '#components/Button.jsx';
import { ArrowIcon } from '#components/icons/BrushIcons.jsx';
import { cx } from '#lib/cx.js';
import './section-cta.css';

/** A section's call ({ label, href }), centred under its content: the same everywhere it appears. */
export function SectionCta({ cta, className }) {
  return (
    <div className={cx('section-cta', className)}>
      <Button href={cta.href} iconAfter={<ArrowIcon />}>
        {cta.label}
      </Button>
    </div>
  );
}
