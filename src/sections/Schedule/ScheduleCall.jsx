import { SectionCta } from '#sections/parts/SectionCta.jsx';
import './schedule-call.css';

/**
 * What closes a schedule: the call to join and, under it, the small note on when registration
 * closes and the sadhana begins. Both come with the section, so they leave with it when the
 * app switches the schedule off. Draws nothing where the content gives neither.
 */
export function ScheduleCall({ cta, note }) {
  if (!cta && !note) return null;
  return (
    <>
      {cta && <SectionCta cta={cta} />}
      {note && <p className="schedule-call__note t-body-s">{note}</p>}
    </>
  );
}
