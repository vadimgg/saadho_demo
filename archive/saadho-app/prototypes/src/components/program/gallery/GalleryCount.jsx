import { cx } from '../../../lib/cx.js';
import { StepButton } from '../../StepButton.jsx';
import './gallery-count.css';

/** A place in the count as two figures at least ('03'), so the count keeps its width as it changes. */
const figure = (n) => String(n).padStart(2, '0');

/** What its arrows are called to a screen reader, back and on, unless the gallery says. */
const STEPS = ['Previous', 'Next'];

/**
 * Where the reader is in a gallery, set as type between the two brush arrows: 03 / 06. No
 * dots: a count reads the same for three photos or thirty. The figures are for the eye; the
 * gallery tells a screen reader where it is in its own way (its list, or its slide's label).
 * It takes the section's colours.
 *
 * at:      the photo on show, from 0
 * count:   how many there are
 * onStep:  (dir) => void, dir -1 or 1
 * atStart, atEnd: whether a step back, or on, has nowhere to go
 * labels:  what its arrows are called to a screen reader, back and on: ['Previous', 'Next']
 *          unless given (a gallery that steps by pages says so: ['Previous page', 'Next page'])
 */
export function GalleryCount({ at, count, onStep, atStart, atEnd, labels = STEPS, className }) {
  return (
    <div className={cx('gallery-count', className)}>
      <StepButton dir={-1} label={labels[0]} onClick={() => onStep(-1)} disabled={atStart} />
      <p className="gallery-count__figures t-label" aria-hidden="true">
        <span className="gallery-count__at">{figure(at + 1)}</span>
        <span className="gallery-count__of"> / {figure(count)}</span>
      </p>
      <StepButton dir={1} label={labels[1]} onClick={() => onStep(1)} disabled={atEnd} />
    </div>
  );
}
