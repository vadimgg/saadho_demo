import { Clock } from 'lucide-react';
import { cx } from '../../../lib/cx.js';
import { RichText } from '../../RichText.jsx';
import './schedule-notes.css';

/**
 * What follows a schedule's sessions in its designs: the notes, each a small label over its
 * words, each on a quiet card (a hairline and a tint of the section's ink, so it reads on paper and on the night), on the section's centred axis, then the line to the viewer's own time. That line is
 * kept only while the times are in the program's zone alone (`localShown` false): once the
 * viewer's own times stand beside them, it would send them off to work out what they are
 * already reading.
 */
export function ScheduleNotes({ localTime, notes, localShown, className }) {
  const link = localTime && !localShown;
  if (!link && !notes?.length) return null;
  return (
    <div className={cx('schedule-notes', className)}>
      {notes?.length > 0 && (
        <dl className="schedule-notes__list">
          {notes.map((n) => (
            <div key={n.label} className="schedule-notes__note">
              <dt className="schedule-notes__label t-highlight">
                <Clock className="schedule-notes__icon" aria-hidden="true" />
                <span>{n.label}</span>
              </dt>
              <dd className="schedule-notes__text t-body-s">{n.text}</dd>
            </div>
          ))}
        </dl>
      )}
      {link && (
        <p className="schedule-notes__local t-body-s">
          <RichText value={[{ text: localTime.label, href: localTime.href }]} />
        </p>
      )}
    </div>
  );
}
