import { useMemo } from 'react';
import { island } from '#lib/island.jsx';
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
 * The schedule, led by its days: a stroke under its title, the batches, chosen with tabs, and the
 * chosen one's sessions in the order their days come, each a few lines between hairlines: the day
 * of the sadhana it is (`day`, a small label), its days, its time (the viewer's own first where it
 * differs, ScheduleTime), what it is and, where there is one, what happens (`text`). Then the link
 * to the batch's own time, the call and its note.
 */
export function ScheduleDays({ id, eyebrow, title, titleEm, zone, batches, batchesLabel, notes, cta, note }) {
  const [batch, choose] = useBatch(batches);
  const viewer = useViewerZone();
  // In the order the days come; sessions on the same days keep the content's order
  const sessions = useMemo(
    () => [...batch.sessions].sort((a, b) => (a.on[0] ?? '').localeCompare(b.on[0] ?? '')),
    [batch],
  );
  return (
    <Section id={id} column={false} className="schedule-days">
      <SectionHead className="schedule-days__head" id={id} eyebrow={eyebrow} title={title} titleEm={titleEm} align="center" mark={<Ornament className="schedule-days__rule" name="rule-m" />} />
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
      <ScheduleNotes localTime={batch.localTime} notes={notes} localShown={showsLocal(batches, zone.offset, viewer)} />
      <SectionCta cta={cta} note={note} />
    </Section>
  );
}

export default island(ScheduleDays);
