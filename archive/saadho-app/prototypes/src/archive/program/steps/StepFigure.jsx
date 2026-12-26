import { cx } from '../../../lib/cx.js';
import './step-figure.css';

/**
 * When a step happens, set large (figureOf in stepCalendar.js): its number in the serif, the word
 * that says what it counts in small capitals on the number's baseline ("Day 1", "5 Sundays",
 * "6 March"), and its dates quietly under them. A design picks the number's size (`size`: a
 * type role, 'display' by default, or 'title'), where it stands (`align`: 'start' or 'center')
 * and may set a mark before it (a lit flame). Nothing when the figure is null.
 */
export function StepFigure({ figure, size = 'display', align = 'start', mark, className }) {
  if (!figure) return null;
  return (
    <div className={cx('step-figure', `step-figure--${align}`, className)}>
      <p className="step-figure__when">
        {mark}
        {figure.before && <span className="step-figure__word t-label">{figure.before}</span>}{' '}
        <span className={cx('step-figure__number', `t-${size}`)}>{figure.number}</span>{' '}
        {figure.after && <span className="step-figure__word t-label">{figure.after}</span>}
      </p>
      {figure.dates && <p className="step-figure__dates t-meta">{figure.dates}</p>}
    </div>
  );
}
