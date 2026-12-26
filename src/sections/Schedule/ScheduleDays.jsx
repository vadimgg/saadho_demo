import { useMemo } from 'react';
import { island } from '#lib/island.jsx';
import { cx } from '#lib/cx.js';
import { useViewerZone } from '#lib/viewerZone.js';
import { Tabs } from '#components/Tabs.jsx';
import { Ornament } from '#components/icons/Ornament.jsx';
import { Section } from '#sections/parts/Section.jsx';
import { SectionCta } from '#sections/parts/SectionCta.jsx';
import { SectionHead } from '#sections/parts/SectionHead.jsx';
import { ScheduleNotes } from './ScheduleNotes.jsx';
import { ScheduleTime } from './ScheduleTime.jsx';
import { datesOf, leadOf, showsLocal } from './scheduleFormat.js';
import { useBatch } from './useBatch.js';
import './schedule-days.css';

/**
 * A session's days as the schedule says them: "Saturday · 23 Jan" for a day of its own;
 * "Sundays, 31 Jan, 7, 14, 21, 28 Feb" for days that share a weekday; else every date.
 */
function whenOf(on) {
  if (on.length === 1) {
    const { lead, weekday } = leadOf(on);
    return `${weekday} · ${lead}`;
  }
  const { weekday, days } = datesOf(on);
  return weekday ? `${weekday}, ${days}` : days;
}

/**
 * The schedule, led by its days: under its title the stroke the page's second section draws
 * (ProseShrine's `rule-m`); under it
 * the batches, chosen with tabs, and the chosen one's sessions in the order their days come,
 * each a few lines between hairlines: its days, the day of the sadhana it is (`day`, a small label above its days), its time
 * (the viewer's own first where it differs, ScheduleTime), what it is and, where there is one,
 * what happens (`text`). Then the link to the batch's own time (or the
 * section's), and the call and its note, which leave with the section when it is switched off.
 * The batches' `tag` (their hour in Devanagari) is not drawn: the time says morning or
 * evening. Registered as 'days-light' (surface 'paper'). Takes the schedule kind's props, plus `cta`, `note`,
 * and a batch's own `localTime` where it has one.
 * Archive: surface 'night' (the default) is the archived 'days' design (src/archive/program/schedule/
 * designs.js); the live 'days-light' is 'paper', and 'sand' has no user.
 * surface: its ground, a design choice rather than content: 'night' (the default, its span and
 *   times in gold) or a light one, 'paper' or 'sand' (in the clay that reads on them).
 */
export function ScheduleDays({ id, eyebrow, title, summary, zone, batches, batchesLabel, localTime, notes, cta, note, surface = 'night' }) {
  const [batch, choose] = useBatch(batches);
  const viewer = useViewerZone();
  // In the order the days come; sessions on the same days keep the content's order
  const sessions = useMemo(
    () => [...batch.sessions].sort((a, b) => (a.on[0] ?? '').localeCompare(b.on[0] ?? '')),
    [batch],
  );
  return (
    <Section id={id} surface={surface} column={false} className={cx('schedule-days', surface === 'night' && 'schedule-days--night')}>
      <SectionHead className="schedule-days__head" id={id} eyebrow={eyebrow} title={title} intro={summary} align="center" mark={<Ornament className="schedule-days__rule" name="rule-m" />} />
      <Tabs label={batchesLabel} items={batches} value={batch.id} onChange={choose}>
        <ol className="schedule-days__list">
          {sessions.map((s, i) => (
            <li key={i} className="schedule-days__row">
              {s.day && <p className="schedule-days__day t-label">{s.day}</p>}
              <p className="schedule-days__when t-heading">{whenOf(s.on)}</p>
              <ScheduleTime className="schedule-days__time" session={s} zone={zone} size="body" />
              <h3 className="schedule-days__name t-heading">{s.name}</h3>
              {s.text && <p className="schedule-days__text t-body">{s.text}</p>}
            </li>
          ))}
        </ol>
      </Tabs>
      <ScheduleNotes localTime={batch.localTime ?? localTime} notes={notes} localShown={showsLocal(batches, zone.offset, viewer)} />
      <SectionCta cta={cta} note={note} />
    </Section>
  );
}

export default island(ScheduleDays);
