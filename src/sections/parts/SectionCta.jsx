import { Call } from './Call.jsx';
import './section-cta.css';

/**
 * What closes a section, the same everywhere: its call (sections/call.js), centred under its
 * content, and a small note under it (when registration closes). Either may be left out.
 */
export function SectionCta({ cta, note }) {
  return (
    <>
      {cta && (
        <div className="section-cta">
          <Call cta={cta} />
        </div>
      )}
      {note && <p className="section-cta__note t-body-s">{note}</p>}
    </>
  );
}
