/* The days a steps section runs over (its `span`) and the days each step falls on (`on`), worked
   out for the live steps design: a step's time in a few words ("Day 1 · Sat 23 Jan"). Dates are the
   program's calendar days, read as UTC days (scheduleFormat.js), so they never shift with the
   reader's zone. The archived designs' calendar, figure and ribbon readings build on these
   (src/archive/program/steps/stepCalendar.js). */
import { datesOf, dateOf } from '#sections/Schedule/scheduleFormat.js';

const DAY_MS = 86400000;

export const SHORT = new Intl.DateTimeFormat('en-GB', { timeZone: 'UTC', day: 'numeric', month: 'short' });
const DAY_SHORT = new Intl.DateTimeFormat('en-GB', { timeZone: 'UTC', weekday: 'short', day: 'numeric', month: 'short' });
const COUNTS = { 2: 'Two', 3: 'Three', 4: 'Four', 5: 'Five', 6: 'Six', 7: 'Seven', 8: 'Eight', 9: 'Nine', 10: 'Ten' };
export const WEEKDAY_LONG = new Intl.DateTimeFormat('en-GB', { timeZone: 'UTC', weekday: 'long' });

/** Which day of the span an ISO date is (0 is the first; negative before it). */
export const dayOf = (span, iso) => Math.round((dateOf(iso) - dateOf(span.start)) / DAY_MS);
export const dateAt = (span, day) => new Date(dateOf(span.start).getTime() + day * DAY_MS);

/**
 * When a step happens, in a few words for a small label: "Day 1 · Sat 23 Jan" (one day in the span),
 * "Sat 6 Mar" (one day outside it), "Five Sundays · 31 Jan, 7, 14, 21, 28 Feb" (several, sharing a
 * weekday), "Days 1 – 42 · 23 Jan – 5 Mar" (none: it runs through the span). Empty when there's nothing to say.
 */
export function whenOf(step, span) {
  const on = step.on ?? [];
  if (!on.length) {
    if (!span) return '';
    return `Days 1 – ${span.days} · ${SHORT.format(dateOf(span.start))} – ${SHORT.format(dateAt(span, span.days - 1))}`;
  }
  if (on.length === 1) {
    const day = span ? dayOf(span, on[0]) : -1;
    const date = DAY_SHORT.format(dateOf(on[0]));
    return day >= 0 && day < span.days ? `Day ${day + 1} · ${date}` : date;
  }
  const dates = on.map(dateOf);
  // Every day is named, the month said once where they run on within it: "31 Jan, 7, 14, 21, 28 Feb"
  const days = datesOf(on).days;
  const weekdays = new Set(dates.map((d) => WEEKDAY_LONG.format(d)));
  const count = COUNTS[on.length] ?? String(on.length);
  return weekdays.size === 1 ? `${count} ${WEEKDAY_LONG.format(dates[0])}s · ${days}` : days;
}
