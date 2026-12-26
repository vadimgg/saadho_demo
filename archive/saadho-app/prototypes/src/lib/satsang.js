/*
  Sunday Satsang schedule, computed from the system clock.

  - Every Sunday, 8:00 to 9:00 AM IST (UTC+5:30, no daylight saving).
  - Language by Sunday of the month: 1st & 3rd Hindi, 2nd & 4th English.
  - The live page opens at 7:30 AM and closes at 10:00 AM IST.
*/

const IST_OFFSET_MS = 330 * 60 * 1000;
const IST_ZONE = 'Asia/Kolkata';

export const SCHEDULE = {
  startHour: 8,
  endHour: 9,
  opens: { h: 7, m: 30 },
  closes: { h: 10, m: 0 },
  // Week-of-month → language. 5th Sundays are not documented yet (see notes).
  languageByWeek: { 1: 'Hindi', 2: 'English', 3: 'Hindi', 4: 'English', 5: null },
};

const ord = (n) => ['', '1st', '2nd', '3rd', '4th', '5th'][n];

/** IST calendar parts for a Date. */
function ist(date) {
  const d = new Date(date.getTime() + IST_OFFSET_MS);
  return { y: d.getUTCFullYear(), m: d.getUTCMonth(), d: d.getUTCDate(), dow: d.getUTCDay() };
}

/** A Date for a wall-clock time in IST. Day overflow is handled by Date.UTC. */
function istDate(y, m, d, h, min = 0) {
  return new Date(Date.UTC(y, m, d, h, min) - IST_OFFSET_MS);
}

function makeSession(y, m, d) {
  const start = istDate(y, m, d, SCHEDULE.startHour);
  const parts = ist(start);
  const week = Math.ceil(parts.d / 7);
  return {
    id: `${parts.y}-${parts.m + 1}-${parts.d}`,
    start,
    end: istDate(y, m, d, SCHEDULE.endHour),
    opens: istDate(y, m, d, SCHEDULE.opens.h, SCHEDULE.opens.m),
    closes: istDate(y, m, d, SCHEDULE.closes.h, SCHEDULE.closes.m),
    week,
    weekLabel: ord(week),
    language: SCHEDULE.languageByWeek[week],
  };
}

/** The next `count` Satsangs whose end time is still ahead of `now`. */
export function upcomingSatsangs(now = new Date(), count = 4) {
  const p = ist(now);
  const toSunday = (7 - p.dow) % 7;
  const list = [];
  for (let k = 0; list.length < count && k < count + 2; k++) {
    const s = makeSession(p.y, p.m, p.d + toSunday + 7 * k);
    if (s.end > now) list.push(s);
  }
  return list;
}

/**
 * Where we are relative to a session:
 * 'upcoming' → before the doors open
 * 'open'     → 7:30–8:00, doors open
 * 'live'     → 8:00–9:00
 */
export function sessionStatus(session, now = new Date()) {
  if (now >= session.start && now < session.end) return 'live';
  if (now >= session.opens && now < session.start) return 'open';
  return 'upcoming';
}

/* ---------- Formatting ---------- */

const fmt = (opts, zone = IST_ZONE) => new Intl.DateTimeFormat('en-GB', { timeZone: zone, ...opts });

export const formatDay = (date) => fmt({ weekday: 'long', day: 'numeric', month: 'long' }).format(date);
export const formatShortDay = (date) => fmt({ day: 'numeric', month: 'short' }).format(date);
export const formatWeekday = (date) => fmt({ weekday: 'short' }).format(date);
export const formatFullDate = (date) => fmt({ day: 'numeric', month: 'long', year: 'numeric' }).format(date);

/** The viewer's own time zone, or null when it is already IST. */
export function viewerZone() {
  const zone = Intl.DateTimeFormat().resolvedOptions().timeZone;
  return zone === 'Asia/Kolkata' || zone === 'Asia/Calcutta' ? null : zone;
}

/** "Sat 9:30 PM GMT-5" in the viewer's own zone. */
export function formatLocalStart(date, zone) {
  return new Intl.DateTimeFormat('en-US', {
    timeZone: zone,
    weekday: 'short',
    hour: 'numeric',
    minute: '2-digit',
    timeZoneName: 'short',
  }).format(date);
}

/** A calm, unhurried countdown: days and hours, minutes only near the end. */
export function formatCountdown(ms) {
  if (ms <= 0) return null;
  const min = Math.floor(ms / 60000);
  const d = Math.floor(min / 1440);
  const h = Math.floor((min % 1440) / 60);
  const m = min % 60;
  const plural = (n, w) => `${n} ${w}${n === 1 ? '' : 's'}`;
  if (d > 0) return h > 0 ? `${plural(d, 'day')}, ${plural(h, 'hour')}` : plural(d, 'day');
  if (h > 0) return m > 0 ? `${plural(h, 'hour')}, ${m} min` : plural(h, 'hour');
  return `${Math.max(m, 1)} min`;
}

/** When a session is, in a few calm words: "In 17 hours, 39 min", "The doors are open" or "Live now". */
export function formatWhen(session, status, now) {
  if (status === 'live') return 'Live now';
  if (status === 'open') return 'The doors are open';
  return `In ${formatCountdown(session.start - now)}`;
}

/** The start time in India, for the registration sheet. */
export function formatSatsangTime(date) {
  const time = fmt({ hour: 'numeric', minute: '2-digit', hour12: true }).format(date);
  return `${time.toUpperCase()} IST`;
}
