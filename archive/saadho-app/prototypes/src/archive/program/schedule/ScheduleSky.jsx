import { useRef } from 'react';
import { cx } from '../../../lib/cx.js';
import { useInView } from '../../../lib/hooks.js';
import { useViewerZone } from '../../../lib/viewerZone.js';
import { Ornament } from '../../../components/icons/Ornament.jsx';
import { Tabs } from '../../../components/Tabs.jsx';
import { Invocation } from '../../../components/program/prose/Invocation.jsx';
import { Lamplight } from '../../../components/program/Lamplight.jsx';
import { Section } from '../../../components/program/Section.jsx';
import { SectionHead } from '../../../components/program/SectionHead.jsx';
import { ScheduleNotes } from '../../../components/program/schedule/ScheduleNotes.jsx';
import { ScheduleTime } from '../../../components/program/schedule/ScheduleTime.jsx';
import { datesOf, formatDates, formatTimes, localWhen, showsLocal } from '../../../components/program/schedule/scheduleFormat.js';
import { clockParts, hourOf, monthsOf } from './scheduleSkyFormat.js';
import { useBatch } from '../../../components/program/schedule/useBatch.js';
import { useSkyTurn } from './useSkyTurn.js';
import './schedule-sky.css';

// The dial's hours, a dab each, but for dawn's and dusk's, where the horizon meets the rim
const HOURS = Array.from({ length: 24 }, (_, h) => h).filter((h) => h % 12 !== 6);

/**
 * The schedule as a sky clock (the hours of a night laid along a horizon, turned into the
 * whole day; a game's cycle of day and night; fashion's huge light numeral beside a tiny
 * caption): under the head and the batches' tabs, a round dial of the day, its upper half the
 * pale light of day and its lower half the night, a stroke of the brush across it for the
 * horizon and a dab for each hour round its rim. The chosen batch's hour (its first session's
 * start) is a marker on the rim, a sun in the day's half, a lamp in the night's: 6:30 rises just
 * above the horizon on the left, 18:30 has set just below it on the right. Choosing another
 * batch carries the marker on round the rim to its hour, the way time goes, never back (from
 * dawn over the day to dusk, from dusk through the night to dawn), while its light turns from
 * sun to lamp and the batch's word in Devanagari (its `tag`, उषा dawn or सन्ध्या dusk) is written
 * anew in the half of the sky it names. The hour is said large under the dial in the light
 * serif, the viewer's own first where it differs. The sessions follow as tickets, each torn
 * from its stub: its day or days large in the serif over the month in small capitals, then its
 * name and its time (ScheduleTime); they take the tone of the batch's hour, sand-gold by day,
 * bark by night. On a laptop the dial stands beside the tickets, held in view while they
 * scroll. The dial is decoration: everything it shows is said in words. Same props as
 * SchedulePlain.
 */
export function ScheduleSky({ id, eyebrow, title, summary, zone, batches, batchesLabel, localTime, notes }) {
  const [batch, choose] = useBatch(id, batches);
  const viewer = useViewerZone();
  const { at, half } = hourOf(batch);

  return (
    <Section id={id} column={false} className="schedule-sky">
      <div className="schedule-sky__frame">
        <div className="schedule-sky__inner">
          <SectionHead id={id} eyebrow={eyebrow} title={title} intro={summary} />
          <div className="schedule-sky__choice">
            <Tabs className="schedule-sky__tabs" label={batchesLabel} items={batches} value={batch.id} onChange={choose}>
              <div className="schedule-sky__panel">
                <div className="schedule-sky__sky">
                  <Dial batches={batches} batch={batch} at={at} half={half} />
                  <Hour session={batch.sessions[0]} zone={zone} viewer={viewer} />
                </div>
                {/* Drawn anew when the tone changes, so it comes in its new light at once */}
                <Tickets key={half} sessions={batch.sessions} zone={zone} half={half} />
              </div>
            </Tabs>
          </div>
          <ScheduleNotes
            className="schedule-sky__notes"
            localTime={localTime}
            notes={notes}
            localShown={showsLocal(batches, zone.offset, viewer)}
          />
        </div>
      </div>
    </Section>
  );
}

/**
 * The dial. A marker for every batch rides one arm round the rim, the chosen one lit: the arm
 * turns to the chosen hour (useSkyTurn) and each marker turns back as it goes, so it stays
 * upright. As the dial comes into view the day's light comes up over its upper half, the
 * horizon is drawn, and the hours are put down round the rim from dawn.
 */
function Dial({ batches, batch, at, half }) {
  const ref = useRef(null);
  const seen = useInView(ref, 0.5);
  const turn = useSkyTurn(at);
  return (
    <div
      ref={ref}
      className={cx('schedule-sky__dial', seen && 'is-seen')}
      data-sky={half}
      style={{ '--turn': turn }}
      aria-hidden="true"
    >
      <span className="schedule-sky__disc">
        <span className="schedule-sky__day" />
        {/* The night's half is dark under the header as it passes */}
        <span className="schedule-sky__night" data-nav="dark" />
        {/* In the disc, so a marker's light stays in the sky */}
        <span className="schedule-sky__arm">
          {batches.map((b) => {
            const own = hourOf(b).half;
            return (
              <span key={b.id} className={cx('schedule-sky__marker', b.id === batch.id && 'is-on')} data-sky={own}>
                <Lamplight className="schedule-sky__light" lit={seen} />
                <Ornament className="schedule-sky__glyph" name={own === 'night' ? 'flame' : 'dot'} />
              </span>
            );
          })}
        </span>
      </span>
      {HOURS.map((h) => (
        <span
          key={h}
          className={cx('schedule-sky__tick', h % 12 === 0 && 'schedule-sky__tick--major')}
          data-sky={h > 6 && h < 18 ? 'day' : 'night'}
          style={{ '--h': h, '--from-dawn': (h + 18) % 24 }}
        >
          <Ornament name="dot" drawn={seen} />
        </span>
      ))}
      <Ornament className="schedule-sky__horizon" name="rule-l" stretch drawn={seen} />
      {batch.tag && (
        <Invocation key={`${half} ${batch.tag}`} className="schedule-sky__word" text={batch.tag} size="l" lang="hi" />
      )}
    </div>
  );
}

/**
 * The batch's hour in words, large: its first session's start, the viewer's own time where it
 * differs (named by the zone's `yours`), with the program's own beneath it, quieter. Each line
 * is keyed by its words, so a time that changes fades in anew.
 */
function Hour({ session, zone, viewer }) {
  const own = formatTimes(session.from);
  const local = localWhen({ ...session, to: undefined }, zone.offset, viewer)?.[0]?.time;
  const [clock, period] = clockParts(local ?? own);
  const whose = local ? zone.yours : zone.label;
  return (
    <div className="schedule-sky__hour">
      <p key={local ?? own} className="schedule-sky__time arrive">
        <span className="schedule-sky__clock t-display">{clock}</span>{' '}
        <span className="schedule-sky__caption">
          {period && <span className="schedule-sky__period t-label">{period}</span>}{' '}
          {whose && <span className="schedule-sky__whose t-label">{whose}</span>}
        </span>
      </p>
      {local && (
        <p key={own} className="schedule-sky__own t-meta arrive">
          {[own, zone.label].filter(Boolean).join(' ')}
        </p>
      )}
    </div>
  );
}

/**
 * The sessions as tickets, in the tone of the batch's hour (`half`). A ticket's stub holds its
 * days as figures, a run of days as a short row of them with each month under its first; a
 * screen reader hears them as words instead (formatDates).
 */
function Tickets({ sessions, zone, half }) {
  return (
    <ul
      className="schedule-sky__tickets arrive"
      data-sky={half}
      data-nav={half === 'night' ? 'dark' : undefined}
    >
      {sessions.map((s, i) => {
        const { weekday } = datesOf(s.on);
        return (
          <li key={i} className="schedule-sky__ticket">
            <div className="schedule-sky__stub">
              <p className="visually-hidden">{formatDates(s.on)}</p>
              <div className="schedule-sky__days" aria-hidden="true">
                {monthsOf(s.on).map((g, j) => (
                  <span key={j} className="schedule-sky__month">
                    <span className="schedule-sky__figures">
                      {g.days.map((d, k) => (
                        <span key={k} className="schedule-sky__figure t-title">
                          {d}
                        </span>
                      ))}
                    </span>
                    <span className="schedule-sky__month-name t-label">{g.month}</span>
                  </span>
                ))}
              </div>
              {weekday && (
                <p className="schedule-sky__weekday t-label" aria-hidden="true">
                  {weekday}
                </p>
              )}
            </div>
            <div className="schedule-sky__body">
              <h3 key={s.name} className="schedule-sky__name t-statement-s arrive">
                {s.name}
              </h3>
              <ScheduleTime className="schedule-sky__session-time" session={s} zone={zone} size="body-s" />
            </div>
          </li>
        );
      })}
    </ul>
  );
}
