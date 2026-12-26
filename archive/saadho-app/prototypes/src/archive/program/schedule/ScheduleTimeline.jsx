import { useMemo, useRef } from 'react';
import { cx } from '../../../lib/cx.js';
import { useInView } from '../../../lib/hooks.js';
import { useViewerZone } from '../../../lib/viewerZone.js';
import { Ornament } from '../../../components/icons/Ornament.jsx';
import { Tabs } from '../../../components/Tabs.jsx';
import { Section } from '../../../components/program/Section.jsx';
import { SectionHead } from '../../../components/program/SectionHead.jsx';
import { ScheduleCall } from '../../../components/program/schedule/ScheduleCall.jsx';
import { ScheduleNotes } from '../../../components/program/schedule/ScheduleNotes.jsx';
import { ScheduleTime } from '../../../components/program/schedule/ScheduleTime.jsx';
import { datesOf, leadOf, showsLocal } from '../../../components/program/schedule/scheduleFormat.js';
import { useBatch } from '../../../components/program/schedule/useBatch.js';
import './schedule-timeline.css';

/** A session's brush marker: a drop for a day of its own (an opening, a completion), a dab for a run of days */
const markOf = (session) => (session.on.length === 1 ? 'drop' : 'dot');

/**
 * When a session falls, as its small label says it: "Saturday · 23 Jan" for a day of its own;
 * "Sundays" for days that share a weekday, with every date (`days`) said once under the
 * session's name; else every date in the label ("2, 10, 19 Feb").
 */
function whenOf(on) {
  if (on.length === 1) {
    const { lead, weekday } = leadOf(on);
    return { label: `${weekday} · ${lead}` };
  }
  const { weekday, days } = datesOf(on);
  return weekday ? { label: weekday, days } : { label: days };
}

/**
 * The schedule as one quiet timeline: the chosen batch's sessions in the order their days come,
 * each a station on a single stroke of the brush that runs from the first day to the last, so
 * the whole span reads at a glance as one practice (the daily meditation is the line between
 * the sessions). A station is its marker on the line (a drop for a day of its own, a dab for a
 * run of days), its day in small capitals in clay, the session's name in the serif and its time,
 * the viewer's own first where it differs (ScheduleTime). On a phone the line runs down the
 * left, the words beside it; where there is room it runs down the middle of the section, the
 * days against it on the left and the sessions on the right, so the eye goes straight down
 * the dates.
 *
 * The batches are chosen with plain-word tabs at every width: one line of days is clearer than
 * two side by side, and only the times differ. A time or name that changes fades in anew. The
 * batches' `tag` (their hour in Devanagari) is not drawn: the time says morning or evening.
 * Same props as SchedulePlain, plus `cta` and `note` (ScheduleCall), and a batch's own
 * `localTime` where it has one.
 */
export function ScheduleTimeline({ id, eyebrow, title, summary, zone, batches, batchesLabel, localTime, notes, cta, note }) {
  const [batch, choose] = useBatch(id, batches);
  const viewer = useViewerZone();
  // In the order the days come; sessions on the same days keep the content's order
  const sessions = useMemo(
    () => [...batch.sessions].sort((a, b) => (a.on[0] ?? '').localeCompare(b.on[0] ?? '')),
    [batch],
  );

  return (
    <Section id={id} column={false} className="schedule-timeline">
      <SectionHead id={id} eyebrow={eyebrow} title={title} intro={summary} align="center" />
      <Tabs label={batchesLabel} items={batches} value={batch.id} onChange={choose}>
        <div className="schedule-timeline__frame">
          <Stations sessions={sessions} zone={zone} />
        </div>
      </Tabs>
      <ScheduleNotes localTime={batch.localTime ?? localTime} notes={notes} localShown={showsLocal(batches, zone.offset, viewer)} />
      <ScheduleCall cta={cta} note={note} />
    </Section>
  );
}

/**
 * The stations, walked once in order as the line comes into view: the first station's marker is
 * put down and its words fade up, then the brush draws the stroke down to the next, which comes
 * as the stroke reaches it, and so on to the last day. The order is fixed by place in the line
 * (the CSS times it), so it holds however the reader scrolls. Under reduced motion nothing
 * travels: the stroke fades in, and the words with it.
 */
function Stations({ sessions, zone }) {
  const list = useRef(null);
  const seen = useInView(list, 0.2);
  const last = sessions.length - 1;
  return (
    <ol ref={list} className={cx('schedule-timeline__stations', seen && 'is-seen')}>
      {sessions.map((s, i) => {
        const when = whenOf(s.on);
        const mark = markOf(s);
        return (
          <li key={i} className="schedule-timeline__station" style={{ '--i': i }}>
            <span className="schedule-timeline__mark" aria-hidden="true">
              <Ornament
                className={cx('schedule-timeline__marker', `schedule-timeline__marker--${mark}`)}
                name={mark}
                drawn={seen}
              />
            </span>
            {i < last && (
              <span className="schedule-timeline__line" aria-hidden="true">
                <Ornament className="schedule-timeline__stroke" name="rule-l" stretch drawn={seen} />
              </span>
            )}
            <p className="schedule-timeline__when t-label">{when.label}</p>
            <div className="schedule-timeline__what">
              <h3 key={s.name} className="schedule-timeline__name t-statement-s arrive">
                {s.name}
              </h3>
              {when.days && <p className="schedule-timeline__days t-body-s">{when.days}</p>}
              <ScheduleTime className="schedule-timeline__time" session={s} zone={zone} />
            </div>
          </li>
        );
      })}
    </ol>
  );
}
