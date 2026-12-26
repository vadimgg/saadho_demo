import { useRef } from 'react';
import { SCHEDULE_SPREAD } from '../../../lib/breakpoints.js';
import { cx } from '../../../lib/cx.js';
import { useInView, useMediaQuery } from '../../../lib/hooks.js';
import { useViewerZone } from '../../../lib/viewerZone.js';
import { Ornament } from '../../../components/icons/Ornament.jsx';
import { Tabs } from '../../../components/Tabs.jsx';
import { Invocation } from '../../../components/program/prose/Invocation.jsx';
import { Lamplight } from '../../../components/program/Lamplight.jsx';
import { Section } from '../../../components/program/Section.jsx';
import { SectionHead } from '../../../components/program/SectionHead.jsx';
import { ScheduleNotes } from '../../../components/program/schedule/ScheduleNotes.jsx';
import { ScheduleTime } from '../../../components/program/schedule/ScheduleTime.jsx';
import { formatDates, showsLocal } from '../../../components/program/schedule/scheduleFormat.js';
import { useBatch } from '../../../components/program/schedule/useBatch.js';
import './schedule-band.css';

/**
 * The schedule on a band of night, from edge to edge (Stitch's dark band holding its Donate |
 * Volunteer toggle): the head on the paper, then the band, which holds the choice of batch and
 * its sessions, then the notes back on the paper. Night, because both batches sit in the dark
 * hours in India, before sunrise and after sunset, the sandhya hours of meditation; and
 * because after the sand of the steps it is the page's last dark turn before the FAQ's sand
 * and the closing paper, as the night of "What may open up" was after the invitation's clay.
 * On the band the tabs are the toggle, the current one filled with clay; under them the
 * batch's hour in Devanagari (its `tag`, उषा dawn or सन्ध्या dusk) is written on in the gold of
 * a lamp, whose light comes up behind it and breathes; choosing another batch writes the other
 * hour. The sessions follow on one centred axis, each its name in the cream serif, its days and
 * its time (the viewer's own first where it differs: ScheduleTime), with a dab of gold between
 * them. Where there is room (SCHEDULE_SPREAD), or only one batch, the batches stand side by
 * side on the band, each under its hour and name. The band is `data-nav="dark"`, so the header
 * turns smoky over it. Same props as SchedulePlain.
 */
export function ScheduleBand({ id, eyebrow, title, summary, zone, batches, batchesLabel, localTime, notes }) {
  const [batch, choose] = useBatch(id, batches);
  const spread = useMediaQuery(SCHEDULE_SPREAD) || batches.length === 1;
  const viewer = useViewerZone();
  const ref = useRef(null);
  const lit = useInView(ref, 0.3);

  // A batch without a word keeps its place, empty, so its name lines up with the others'
  const hour = (b) => (
    <div className="schedule-band__hour">
      {b.tag && (
        <>
          <Lamplight lit={lit} />
          <Invocation key={b.tag} className="schedule-band__tag" text={b.tag} size="l" lang="hi" />
        </>
      )}
    </div>
  );

  // Under tabs a session's name is the panel's heading; side by side, the batch's name is
  const sessions = (b, Name = 'h3') => (
    <ul className="schedule-band__sessions">
      {b.sessions.map((s, i) => {
        const dates = formatDates(s.on, ' · ');
        return (
          <li key={i} className="schedule-band__session">
            {i > 0 && <Ornament className="schedule-band__dot" name="dot" />}
            <Name key={s.name} className="schedule-band__name t-statement-s arrive">
              {s.name}
            </Name>
            <p key={dates} className="schedule-band__dates t-body-s arrive">
              {dates}
            </p>
            <ScheduleTime session={s} zone={zone} />
          </li>
        );
      })}
    </ul>
  );

  return (
    <Section id={id} column={!spread} className={cx('schedule-band', spread && 'schedule-band--spread')}>
      <SectionHead id={id} eyebrow={eyebrow} title={title} intro={summary} align="center" />
      <div ref={ref} className="schedule-band__band" data-nav="dark">
        {spread ? (
          <div className="schedule-band__batches">
            {batches.map((b) => (
              <div key={b.id} className="schedule-band__batch">
                {hour(b)}
                <h3 className="schedule-band__label t-label">{b.label}</h3>
                {sessions(b, 'h4')}
              </div>
            ))}
          </div>
        ) : (
          <Tabs className="schedule-band__tabs" label={batchesLabel} items={batches} value={batch.id} onChange={choose}>
            {hour(batch)}
            {sessions(batch)}
          </Tabs>
        )}
      </div>
      <ScheduleNotes localTime={localTime} notes={notes} localShown={showsLocal(batches, zone.offset, viewer)} />
    </Section>
  );
}
