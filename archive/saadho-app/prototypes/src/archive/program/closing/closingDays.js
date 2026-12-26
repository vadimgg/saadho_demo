/* The closing's count of days to a date: whole calendar days from the viewer's own today, and
   that count in words, as the browser's language says it ("in 37 days", "tomorrow", "today").
   For the designs that set a figure apart from its words: a number of days as its figure and
   its unit ("42" · "days"), and a date as its day and its month ("20" · "January 2027"). */

const DAY = 24 * 60 * 60 * 1000;

/** Whole days from `now`'s calendar day, where the viewer is, to `iso` (YYYY-MM-DD): 0 on
    the day itself, negative once it has passed. */
export function daysUntil(iso, now = new Date()) {
  const [y, m, d] = iso.split('-').map(Number);
  return Math.round((Date.UTC(y, m - 1, d) - Date.UTC(now.getFullYear(), now.getMonth(), now.getDate())) / DAY);
}

const formats = new Map();

/** `days` from today in words, in the page's language: "in 37 days", "tomorrow", "today". */
export function inDays(days, locale = document.documentElement.lang || 'en') {
  if (!formats.has(locale)) formats.set(locale, new Intl.RelativeTimeFormat(locale, { numeric: 'auto' }));
  return formats.get(locale).format(days, 'day');
}

const units = new Map();

/** `days` as a figure and its unit, in the page's language: { figure: '42', unit: 'days' }. */
export function daysCount(days, locale = document.documentElement.lang || 'en') {
  if (!units.has(locale)) units.set(locale, new Intl.NumberFormat(locale, { style: 'unit', unit: 'day', unitDisplay: 'long' }));
  const parts = units.get(locale).formatToParts(days);
  const figure = parts.filter((p) => p.type === 'integer' || p.type === 'group').map((p) => p.value).join('');
  const unit = parts.find((p) => p.type === 'unit')?.value ?? '';
  return { figure, unit };
}

const dates = new Map();

/** `iso` (YYYY-MM-DD) as its day and the rest, in the page's language:
    { day: '20', month: 'January 2027' }, and the whole of it for screen readers. */
export function dayAndMonth(iso, locale = document.documentElement.lang || 'en') {
  if (!dates.has(locale)) {
    // The date is a calendar day, not a moment: read in UTC, so no zone moves it
    const zone = { timeZone: 'UTC' };
    dates.set(locale, {
      day: new Intl.DateTimeFormat(locale, { ...zone, day: 'numeric' }),
      month: new Intl.DateTimeFormat(locale, { ...zone, month: 'long', year: 'numeric' }),
      whole: new Intl.DateTimeFormat(locale, { ...zone, dateStyle: 'long' }),
    });
  }
  const [y, m, d] = iso.split('-').map(Number);
  const at = Date.UTC(y, m - 1, d);
  const f = dates.get(locale);
  return { day: f.day.format(at), month: f.month.format(at), whole: f.whole.format(at) };
}
