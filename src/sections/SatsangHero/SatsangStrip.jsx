import { formatDay, formatLocalStart, formatShortDay, formatWhen, viewerZone } from '#lib/satsang.js';
import { FactStrip } from '#components/FactStrip.jsx';

/**
 * The next Satsang as four facts (FactStrip):
 *   date      · countdown (or "The doors are open" / "Live now")
 *   time      · "Every Sunday" (or the viewer's own time, outside India)
 *   language  · the following Sunday's language, so the alternation reads naturally
 *   format    · when the link opens
 * arrive and className pass through to FactStrip.
 */
export function SatsangStrip({ session, following, status, now, ...strip }) {
  const zone = viewerZone();

  const facts = [
    {
      label: 'Next Satsang',
      value: formatDay(session.start),
      sub: formatWhen(session, status, now),
    },
    {
      label: 'Time',
      value: '8:00 – 9:00 AM IST',
      sub: zone ? `${formatLocalStart(session.start, zone)}, your time` : 'Every Sunday',
    },
    {
      label: 'Language',
      value: session.language ?? 'To be shared',
      sub: following?.language
        ? `${following.language} on ${formatShortDay(following.start)}`
        : 'Hindi and English alternate',
    },
    {
      label: 'Format',
      value: 'Live · Online · Free',
      sub: 'Link opens 7:30 AM IST',
    },
  ];

  return <FactStrip facts={facts} aria-label="Next Satsang" {...strip} />;
}
