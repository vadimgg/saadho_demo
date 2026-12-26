/* How a schedule's ISO dates and 24-hour times are worded for reading (English). The dates
   are calendar days in the program's own zone, so they are read as UTC days to keep them
   from shifting with the reader's. A viewer elsewhere is also told when a session falls for
   them (localWhen): the program's day and time made one instant with its zone's offset, then
   read in theirs. */

const DAY_MS = 86400000;
/** A zone's offset from UTC as the content writes it: '+05:30' */
const OFFSET = /^[+-]\d{2}:\d{2}$/;

// One formatter per zone and shape, made once: Intl formatters are slow to build
const formatters = new Map();
function fmt(locale, zone, opts) {
  const key = `${locale}|${zone}|${JSON.stringify(opts)}`;
  if (!formatters.has(key)) formatters.set(key, new Intl.DateTimeFormat(locale, { timeZone: zone, ...opts }));
  return formatters.get(key);
}
const DAY = { day: 'numeric' };
const MONTH = { month: 'short' };
const WEEKDAY = { weekday: 'long' };
const LONG = { day: 'numeric', month: 'long' };
const SHORT = { weekday: 'short', day: 'numeric', month: 'short' };
const CLOCK = { hour: 'numeric', minute: '2-digit', hour12: true };
const ISO = { year: 'numeric', month: '2-digit', day: '2-digit' };

/** An ISO date as the UTC midnight that starts it (the program's calendar day). */
export const dateOf = (iso) => new Date(`${iso}T00:00:00Z`);
const part = (f, date, type) => f.formatToParts(date).find((p) => p.type === type)?.value ?? '';

/** Several days, the month said once where the days run on within it: "31 Jan, 7, 14, 21, 28 Feb". */
function runOf(dates) {
  const groups = [];
  for (const d of dates) {
    const month = fmt('en-GB', 'UTC', MONTH).format(d);
    const last = groups[groups.length - 1];
    if (last?.month === month) last.days.push(fmt('en-GB', 'UTC', DAY).format(d));
    else groups.push({ month, days: [fmt('en-GB', 'UTC', DAY).format(d)] });
  }
  return groups.map((g) => `${g.days.join(', ')} ${g.month}`).join(', ');
}

/** The weekday every one of `dates` falls on, or '' when they don't share one. */
function sharedWeekday(dates) {
  const days = new Set(dates.map((d) => fmt('en-GB', 'UTC', WEEKDAY).format(d)));
  return days.size === 1 ? [...days][0] : '';
}

/**
 * A session's days in two parts, for designs that set them apart: `weekday` ("Saturday", or
 * "Sundays" when every day shares one, '' when they don't) and `days` ("23 January", or
 * "31 Jan, 7, 14, 21, 28 Feb").
 */
export function datesOf(on) {
  const dates = on.map(dateOf);
  if (dates.length === 1) return { weekday: fmt('en-GB', 'UTC', WEEKDAY).format(dates[0]), days: fmt('en-GB', 'UTC', LONG).format(dates[0]) };
  const weekday = sharedWeekday(dates);
  return { weekday: weekday && `${weekday}s`, days: runOf(dates) };
}

/**
 * A session's days as a date-led design sets them: what leads, large ("23 Jan"; "Sundays" for
 * days that share a weekday; else the first day), then, small, the one day's weekday
 * ("Saturday") or every day ("31 Jan, 7, 14, 21, 28 Feb").
 */
export function leadOf(on) {
  const dates = on.map(dateOf);
  const short = fmt('en-GB', 'UTC', { day: 'numeric', month: 'short' });
  if (dates.length === 1) return { lead: short.format(dates[0]), weekday: fmt('en-GB', 'UTC', WEEKDAY).format(dates[0]) };
  const weekday = sharedWeekday(dates);
  return { lead: weekday ? `${weekday}s` : short.format(dates[0]), days: runOf(dates) };
}

/**
 * One day: "Saturday, 23 January". Several: "Sundays: 31 Jan, 7, 14, 21, 28 Feb", the month
 * said once where the days run on within it, and the weekday only when they share it.
 * `sep` joins the weekday to the days, where a design wants one mark for both (' · ').
 */
export function formatDates(on, sep) {
  const { weekday, days } = datesOf(on);
  if (!weekday) return days;
  return `${weekday}${sep ?? (on.length === 1 ? ', ' : ': ')}${days}`;
}

/** A clock time of an instant in a zone: { clock: '6:30', period: 'AM' }. */
function clockAt(date, zone) {
  const f = fmt('en-US', zone, CLOCK);
  return { clock: `${part(f, date, 'hour')}:${part(f, date, 'minute')}`, period: part(f, date, 'dayPeriod') };
}

/** "6:30 – 8:00 AM": the period said once when both ends share it; "6:30 AM" with no end. */
function span(a, b) {
  if (!b) return `${a.clock} ${a.period}`;
  return a.period === b.period ? `${a.clock} – ${b.clock} ${b.period}` : `${a.clock} ${a.period} – ${b.clock} ${b.period}`;
}

/** "6:30 – 8:00 AM" for 24-hour times in the program's zone; `to` may be left out. */
export function formatTimes(from, to) {
  const at = (hhmm) => clockAt(new Date(`1970-01-01T${hhmm}:00Z`), 'UTC');
  return span(at(from), to && at(to));
}

/** The viewer's days for a session, worded as briefly as they read: "Fri 22 Jan", "Saturdays", "30 Jan, 6 Feb". */
function localDays(isos, alone) {
  const dates = isos.map(dateOf);
  if (dates.length === 1) return fmt('en-GB', 'UTC', SHORT).format(dates[0]).replace(',', '');
  const weekday = alone && sharedWeekday(dates);
  return weekday ? `${weekday}s` : runOf(dates);
}

/**
 * When a session falls for a viewer in `viewer` (an IANA zone), or null when that reads the
 * same as the program's own day and time (they are in its zone, or one that matches it), or
 * when the zone's `offset` isn't usable. One entry per local time, { time, days? }: several
 * only where the viewer's clocks change between the dates. `days` is said only where the day
 * itself moves (6:30 AM in India is the evening before in New York) or the entries need it.
 */
export function localWhen(session, offset, viewer) {
  if (!viewer || !OFFSET.test(offset ?? '')) return null;
  const own = formatTimes(session.from, session.to);
  const seen = session.on.map((iso) => {
    const start = new Date(`${iso}T${session.from}:00${offset}`);
    let end = session.to && new Date(`${iso}T${session.to}:00${offset}`);
    // A session that runs past midnight ends on the next day
    if (end && end <= start) end = new Date(end.getTime() + DAY_MS);
    return { iso, start, end };
  });
  if (seen.some((s) => Number.isNaN(s.start.getTime()))) return null;
  const local = seen.map(({ start, end }) => ({
    day: fmt('en-CA', viewer, ISO).format(start),
    time: span(clockAt(start, viewer), end && clockAt(end, viewer)),
  }));
  const moved = local.some((l, i) => l.day !== seen[i].iso);
  if (!moved && local.every((l) => l.time === own)) return null;
  const groups = [];
  for (const l of local) {
    const g = groups.find((x) => x.time === l.time);
    if (g) g.days.push(l.day);
    else groups.push({ time: l.time, days: [l.day] });
  }
  const alone = groups.length === 1;
  return groups.map((g) => ({ time: g.time, days: moved || !alone ? localDays(g.days, alone) : undefined }));
}

/** Whether any session of `batches` reads differently for the viewer (so their times are shown). */
export const showsLocal = (batches, offset, viewer) => batches.some((b) => b.sessions.some((s) => localWhen(s, offset, viewer)));
