import { cx } from '#lib/cx.js';
import { ArrowIcon } from '#components/icons/BrushIcons.jsx';
import './step-button.css';

/**
 * A step back or on through a row of things (a carousel's arrows, a gallery's): the brush
 * arrow in a target a finger can find, leaning on when hovered or focused and stepping
 * further when pressed, and dimmed where the row ends. It takes the colour around it.
 * At the row's end it says so (aria-disabled) and does nothing, but keeps its focus: a
 * keyboard reader who presses on to the last photo isn't dropped back to the page's start,
 * as a button truly disabled under their focus would.
 *
 * dir:      -1 (back: the arrow turned round) | 1 (on)
 * label:    what it does, for screen readers ('Previous')
 * disabled: the row's end, where it has nowhere to go
 * Anything else (a handler, a data attribute) goes on the button: a gallery hangs the hint of
 * which photo the arrow would bring on its hover and focus.
 */
export function StepButton({ dir, label, disabled = false, onClick, className, ...rest }) {
  return (
    <button
      type="button"
      {...rest}
      className={cx('step-button', dir < 0 && 'step-button--back', className)}
      onClick={disabled ? undefined : onClick}
      aria-disabled={disabled || undefined}
      aria-label={label}
    >
      <ArrowIcon />
    </button>
  );
}
