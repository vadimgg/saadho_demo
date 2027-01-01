import { cx } from '#lib/cx.js';
import { AshStroke } from './AshStroke.jsx';
import { MEASURES } from './ashPainter.js';
import { useLaying } from './useLaying.js';
import ash from './ash/ash.webp?url';
import './mark-rebirth.css';

/** "from illusion to truth": where the way begins, and where it leads. A line without a "to" stands whole where it begins. */
const wayOf = (line) => {
  const [, from, to] = line.match(/^(.+?) (to .+)$/) ?? [null, line, null];
  return { from, to };
};
/** Whose words they are, without the document's dash: here the name stands alone, under the point. */
const nameOf = (by) => by.replace(/^–\s*/, '');

/**
 * The mark of ash, the end of "The Sacred Initiation": three strokes, one for each line of the rebirth, laid on one after another as one scrolls (useLaying,
 * ashPainter), and then, by itself, the point of gold. On a wide screen each stroke is the way its line speaks of: its "from" stands where the finger sets
 * down, its "to" where it lifts. On a narrow one the three lines stand under the mark. Only on the night: on a light ground ash is nothing.
 *
 * words.initiation.rebirth: { lead, lines [3], by }
 */
export function MarkRebirth({ lead, lines, by }) {
  const { room, stage, canvas, isDrawn, begun, laid, isGiven, isStill } = useLaying(ash);
  return (
    <section
      ref={room}
      className={cx('mark-rebirth', isDrawn && 'is-drawn', isGiven && 'is-given')}
      style={{ '--mark-pitch': MEASURES.pitch, '--mark-tall': MEASURES.tall, '--mark-point-x': MEASURES.point.x, '--mark-point-y': MEASURES.point.y }}
      data-nav="dark"
      data-arrived={isStill ? 'still' : undefined}
    >
      <div ref={stage} className="mark-rebirth__stage">
        <p className="mark-rebirth__lead t-title-s">{lead}</p>
        <div className="mark-rebirth__mark">
          <div className="mark-rebirth__plain" aria-hidden="true">
            {lines.map((line, i) => <AshStroke key={line} index={i} />)}
            <i className="mark-rebirth__point" />
          </div>
          <canvas ref={canvas} aria-hidden="true" />
          <div className="mark-rebirth__lines">
            {lines.map((line, i) => {
              const { from, to } = wayOf(line);
              return (
                <p key={line} className="mark-rebirth__line t-statement-m" style={{ '--i': i, '--from': MEASURES.runs[i]?.[0], '--to': MEASURES.runs[i]?.[1] }}>
                  <span className={cx('mark-rebirth__from', i < begun && 'is-come')}>{from}</span>
                  {to && ' '}
                  {to && <span className={cx('mark-rebirth__to', i < laid && 'is-come')}>{to}</span>}
                </p>
              );
            })}
          </div>
        </div>
        <p className="mark-rebirth__by t-author">{nameOf(by)}</p>
      </div>
    </section>
  );
}
