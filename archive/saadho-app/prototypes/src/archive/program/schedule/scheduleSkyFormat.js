/* What the sky clock (ScheduleSky.jsx) reads from a schedule: where a batch's hour falls in the
   day, and a session's days as figures to set large. The days are calendar days in the
   program's zone, read as UTC days as scheduleFormat reads them, so they never shift with the
   reader's. */
import { dateOf } from '../../../components/program/schedule/scheduleFormat.js';

const MINUTES_A_DAY = 24 * 60;
// Made once: Intl formatters are slow to build
const DAY = new Intl.DateTimeFormat('en-GB', { timeZone: 'UTC', day: 'numeric' });
const MONTH = new Intl.DateTimeFormat('en-GB', { timeZone: 'UTC', month: 'short' });

/**
 * A batch's hour, from its first session's start: `at`, its share of the day (0 at midnight,
 * 0.5 at noon), and `half`, the sky it falls in: 'day' from 6:00 until 18:00, when the dial's
 * marker stands above its horizon, else 'night'. A time that can't be read is midnight.
 */
export function hourOf(batch) {
  const [h, m] = (batch.sessions[0]?.from ?? '').split(':').map(Number);
  const minutes = h * 60 + m;
  const at = Number.isFinite(minutes) ? (((minutes / MINUTES_A_DAY) % 1) + 1) % 1 : 0;
  return { at, half: at >= 0.25 && at < 0.75 ? 'day' : 'night' };
}

/**
 * A session's days as figures, grouped by month in the order they come:
 * [{ month: 'Jan', days: ['31'] }, { month: 'Feb', days: ['7', '14', '21', '28'] }].
 */
export function monthsOf(on) {
  const groups = [];
  for (const iso of on) {
    const date = dateOf(iso);
    const month = MONTH.format(date);
    const last = groups[groups.length - 1];
    if (last?.month === month) last.days.push(DAY.format(date));
    else groups.push({ month, days: [DAY.format(date)] });
  }
  return groups;
}

/** A clock time as its figures and its period, to set apart: '6:30 AM' → ['6:30', 'AM']. */
export function clockParts(time) {
  const m = /^(.*\d)\s+(\S+)$/.exec(time);
  return m ? [m[1], m[2]] : [time, ''];
}
