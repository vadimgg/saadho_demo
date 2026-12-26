import { useRef } from 'react';
import { SCHEDULE_SPREAD } from '../../../lib/breakpoints.js';
import { cx } from '../../../lib/cx.js';
import { useInView, useMediaQuery } from '../../../lib/hooks.js';
import { useViewerZone } from '../../../lib/viewerZone.js';
import { Ornament } from '../../../components/icons/Ornament.jsx';
import { Tabs } from '../../../components/Tabs.jsx';
import { Invocation } from '../../../components/program/prose/Invocation.jsx';
import { Section } from '../../../components/program/Section.jsx';
import { SectionHead } from '../../../components/program/SectionHead.jsx';
import { ScheduleNotes } from '../../../components/program/schedule/ScheduleNotes.jsx';
import { ScheduleTime } from '../../../components/program/schedule/ScheduleTime.jsx';
import { formatDates, showsLocal } from '../../../components/program/schedule/scheduleFormat.js';
import { useBatch } from '../../../components/program/schedule/useBatch.js';
import './schedule-rows.css';

/**
 * The schedule as ruled rows (Aesop's lists of stores and services): each session a centred
 * block between hairlines, its name in the serif, then its day or days, then its time, the
 * viewer's own first where it differs (ScheduleTime). A session on several days is one row,
 * its days on one line ("Sundays · 31 Jan, 7, 14, 21, 28 Feb"), so a batch is three or four
 * rows and fits a phone's screen under its tabs (plain words, the current one in clay).
 * Over the rows, the batch's word in Devanagari (its `tag`: the hour it sits in India, उषा
 * dawn or सन्ध्या dusk) stands between the brush's two strokes, as the page's emblems do;
 * it is written on as it comes into view, and written anew when another batch is chosen, so
 * the choice is felt as a change of hour. A batch without one has the brush's dab there.
 * Where there is room (SCHEDULE_SPREAD), or only one batch, the batches stand side by side,
 * each under its name, so nothing is behind a choice. The notes follow, centred. The client's
 * choice for the page (the default design of `schedule`). Same props as SchedulePlain.
 */
export function ScheduleRows({ id, eyebrow, title, summary, zone, batches, batchesLabel, localTime, notes }) {
  const [batch, choose] = useBatch(id, batches);
  const spread = useMediaQuery(SCHEDULE_SPREAD) || batches.length === 1;
  const viewer = useViewerZone();
  const ref = useRef(null);
  const drawn = useInView(ref, 0.3);

  // Under tabs a session's name is the panel's heading; side by side, the batch's name is
  const sessions = (b, Name = 'h3') => (
    <>
      <div className="schedule-rows__hour">
        <Ornament className="schedule-rows__stroke" name="rule-left" drawn={drawn} />
        {b.tag ? (
          <Invocation key={b.tag} className="schedule-rows__tag" text={b.tag} size="l" lang="hi" />
        ) : (
          <Ornament className="schedule-rows__dab" name="dot" />
        )}
        <Ornament className="schedule-rows__stroke" name="rule-right" drawn={drawn} />
      </div>
      <ul className="schedule-rows__rows">
        {b.sessions.map((s, i) => {
          const dates = formatDates(s.on, ' · ');
          return (
            <li key={i} className="schedule-rows__row">
              <Name key={s.name} className="schedule-rows__name t-statement-s arrive">
                {s.name}
              </Name>
              <p key={dates} className="schedule-rows__dates t-body-s arrive">
                {dates}
              </p>
              <ScheduleTime session={s} zone={zone} />
            </li>
          );
        })}
      </ul>
    </>
  );

  return (
    <Section id={id} column={!spread} className={cx('schedule-rows', spread && 'schedule-rows--spread')}>
      <SectionHead id={id} eyebrow={eyebrow} title={title} intro={summary} align="center" />
      <div ref={ref}>
        {spread ? (
          <div className="schedule-rows__batches">
            {batches.map((b) => (
              <div key={b.id} className="schedule-rows__batch">
                <h3 className="schedule-rows__label t-label">{b.label}</h3>
                {sessions(b, 'h4')}
              </div>
            ))}
          </div>
        ) : (
          <Tabs className="schedule-rows__tabs" label={batchesLabel} items={batches} value={batch.id} onChange={choose}>
            {sessions(batch)}
          </Tabs>
        )}
      </div>
      <ScheduleNotes localTime={localTime} notes={notes} localShown={showsLocal(batches, zone.offset, viewer)} />
    </Section>
  );
}
