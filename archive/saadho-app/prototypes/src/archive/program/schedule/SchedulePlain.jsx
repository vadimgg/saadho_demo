import { RichText } from '../../../components/RichText.jsx';
import { Section } from '../../../components/program/Section.jsx';
import { SectionHead } from '../../../components/program/SectionHead.jsx';
import { formatDates, formatTimes } from '../../../components/program/schedule/scheduleFormat.js';
import './schedule-plain.css';

/**
 * The schedule, plain: every batch one under another (the designs beside it choose with tabs), each
 * session as its name, its day or days and its time with the zone's name, then the link to
 * the reader's own time and the notes.
 */
export function SchedulePlain({ id, eyebrow, title, summary, zone, batches, localTime, notes }) {
  return (
    <Section id={id}>
      <SectionHead id={id} eyebrow={eyebrow} title={title} intro={summary} align="center" />
      <div className="schedule-plain__batches">
        {batches.map((batch) => (
          <div key={batch.id} className="schedule-plain__batch">
            <h3 className="t-heading">{batch.label}</h3>
            <ul className="schedule-plain__sessions">
              {batch.sessions.map((s, i) => (
                <li key={i} className="schedule-plain__session">
                  <p className="schedule-plain__name t-statement-xs">{s.name}</p>
                  <p className="t-body">{formatDates(s.on)}</p>
                  <p className="t-body">
                    {formatTimes(s.from, s.to)} {zone.label}
                  </p>
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>
      {localTime && (
        <p className="schedule-plain__local t-body">
          <RichText value={[{ text: localTime.label, href: localTime.href }]} />
        </p>
      )}
      {notes?.length > 0 && (
        <dl className="schedule-plain__notes">
          {notes.map((n) => (
            <div key={n.label}>
              <dt className="t-label">{n.label}</dt>
              <dd className="t-body-s">{n.text}</dd>
            </div>
          ))}
        </dl>
      )}
    </Section>
  );
}
