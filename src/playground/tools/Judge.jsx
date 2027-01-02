import { cx } from '#lib/cx.js';
import { RATINGS } from './ratings.js';
import './judge.css';

/** Good, not, or archive, in one press; pressed again, it is taken back. is: what it is now;  isMain: what all others are measured by never goes into the archive */
export function Judge({ is, isMain, onRate, className }) {
  return (
    <span className={cx('judge', className)} role="group" aria-label="What you think of it">
      {Object.entries(RATINGS).filter(([one]) => one !== 'archive' || !isMain).map(([one, name]) => (
        <button
          key={one}
          type="button"
          className="judge__one tool__press t-meta"
          aria-pressed={is === one}
          title={is === one ? (one === 'archive' ? 'Bring it back' : 'Take it back') : undefined}
          // The keyboard stays where it is: on the page
          onMouseDown={(e) => e.preventDefault()}
          onClick={() => onRate(is === one ? null : one)}
        >
          {name}
        </button>
      ))}
    </span>
  );
}
