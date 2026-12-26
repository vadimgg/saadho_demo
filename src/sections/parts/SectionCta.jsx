import { Button } from '#components/Button.jsx';
import { ArrowIcon } from '#components/icons/BrushIcons.jsx';
import './section-cta.css';

/**
 * What closes a section, the same everywhere: its call ({ label, href }), centred under its content,
 * and a small note under it (when registration closes). Either may be left out.
 */
export function SectionCta({ cta, note }) {
  return (
    <>
      {cta && (
        <div className="section-cta">
          <Button href={cta.href} iconAfter={<ArrowIcon />}>
            {cta.label}
          </Button>
        </div>
      )}
      {note && <p className="section-cta__note t-body-s">{note}</p>}
    </>
  );
}
