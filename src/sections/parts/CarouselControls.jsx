import { cx } from '#lib/cx.js';
import { StepButton } from '#components/StepButton.jsx';
import './carousel-controls.css';

/**
 * What stands under a row that is leafed through: a ring for each thing in it, those on show
 * filled and drawn out, between the brush arrows back and on. A dot brings its own to the row. It
 * looks the same under every row, dots and arrows in the section's accent; a section whose row has
 * a colour of its own gives that as `color` on the className.
 *
 * labels:  each dot's name for screen readers, in order
 * isOn:    (i) => whether the i-th is on show (one at a row's centre, or all those in view)
 * onStep:  (dir) => void, dir -1 or 1
 * onGo:    (i) => void
 * atStart, atEnd: whether a step back, or on, has nowhere to go
 * pending: not yet known whether the row needs them: their room is kept and nothing shows, so
 *          they never push the page down when they come
 */
export function CarouselControls({ labels, isOn, onStep, onGo, atStart, atEnd, pending = false, className }) {
  return (
    <div className={cx('carousel-controls', pending && 'is-pending', className)} aria-hidden={pending || undefined}>
      <StepButton dir={-1} label="Previous" onClick={() => onStep(-1)} disabled={atStart} />
      <div className="carousel-controls__dots">
        {labels.map((label, i) => (
          <button
            key={i}
            type="button"
            className={cx('carousel-controls__dot', isOn(i) && 'is-on')}
            aria-current={isOn(i) ? 'true' : undefined}
            aria-label={label}
            onClick={() => onGo(i)}
          />
        ))}
      </div>
      <StepButton dir={1} label="Next" onClick={() => onStep(1)} disabled={atEnd} />
    </div>
  );
}
