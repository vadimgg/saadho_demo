import { cx } from '../../../lib/cx.js';
import { useViewerZone } from '../../../lib/viewerZone.js';
import { formatTimes, localWhen } from './scheduleFormat.js';
import './schedule-time.css';

/**
 * A session's time, said the same way in every design of the schedule. In the program's zone,
 * "6:30 – 8:00 AM IST"; for a viewer elsewhere, their own time leads (it is the one they act
 * on, as Luma's event pages put it), with the day where it moves ("Fri 22 Jan, 8:00 – 9:30 PM
 * your time"), and the program's follows, quieter. Each line is keyed by its words: when
 * another batch is chosen, a time that changes fades in anew (.arrive), and one that doesn't
 * stays still.
 *
 * zone: the schedule's ({ offset, label, yours }: yours names the viewer's own time).
 * size: the voice of the time to act on, 'body' (default) or 'body-s', where a design sets
 *       it in a narrow column beside a date; the program's own beneath it stays small.
 */
export function ScheduleTime({ session, zone, size = 'body', className }) {
  const viewer = useViewerZone();
  const local = localWhen(session, zone.offset, viewer);
  const own = [formatTimes(session.from, session.to), zone.label].filter(Boolean).join(' ');
  return (
    <p className={cx('schedule-time', className)}>
      {local?.map((l) => (
        <span key={`${l.days}${l.time}`} className={`schedule-time__line t-${size} arrive`}>
          {/* The day, the time and its name each hold together, so a narrow column breaks
              between them, in even lines */}
          {l.days && <span className="schedule-time__piece">{l.days},</span>}{' '}
          <span className="schedule-time__piece">{l.time}</span>{' '}
          <span className="schedule-time__piece schedule-time__yours">{zone.yours}</span>
        </span>
      ))}
      <span key={own} className={cx('schedule-time__line', local ? 'schedule-time__own t-meta' : `t-${size}`, 'arrive')}>
        {own}
      </span>
    </p>
  );
}
