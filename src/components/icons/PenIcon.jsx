import { cx } from '#lib/cx.js';
import './pen-icon.css';

/* Small signs drawn with one line of a pen, for tools the logo's brush has no drawing for: each a
   path in its own box. In the colour around them. Decorative: the words beside them, or the
   button's own name, say it. */
const PEN = {
  search: [20, 'M13.8 13.6Q16 15.5 17.8 17.9M8.7 2.6C12.3 2.4 15 5.2 14.9 8.7 14.8 12.2 12 14.8 8.6 14.7 5.2 14.6 2.6 12 2.7 8.5 2.8 5.2 5.3 2.8 8.7 2.6Z'],
  close: [18, 'M2.6 3.2Q8.2 7.6 15.2 15M15.4 3Q9.4 8.4 2.8 15.2'],
  down: [18, 'M2.8 6.2Q6 9.2 9 12.2 12 9 15.4 5.9'],
  lines: [20, 'M3.2 5.2Q9.5 4.3 16.6 5M3.4 10.1Q9 9.3 16.4 10M3.3 15Q7 14.4 11.4 14.9'],
  save: [20, 'M5.6 2.9C8.5 2.5 11.6 2.5 14.5 2.9 14.7 7.5 14.7 12.5 14.4 17.2 12.9 15.9 11.5 14.7 10 13.2 8.6 14.7 7.2 16 5.7 17.3 5.4 12.5 5.4 7.5 5.6 2.9Z'],
  widen: [20, 'M11.6 3.3Q14.2 2.9 16.9 3.2 17.2 5.8 16.8 8.4M16.6 3.5Q14.2 5.7 11.9 8.2M8.4 16.7Q5.8 17.1 3.1 16.8 2.8 14.2 3.2 11.6M3.4 16.5Q5.8 14.3 8.1 11.8'],
};

/** name: one of PEN. Its size is the parent's to set (--pen, 20px without). */
export function PenIcon({ name, className }) {
  const [box, path] = PEN[name];
  return (
    <svg className={cx('pen-icon', className)} viewBox={`0 0 ${box} ${box}`} aria-hidden="true" focusable="false">
      <path d={path} />
    </svg>
  );
}

/** Play: a sail leaning on the wind, filled. */
export const PlayIcon = () => (
  <svg className="play-icon" viewBox="0 0 20 24" aria-hidden="true" focusable="false">
    <path fill="currentColor" d="M3 2.4C8 4.6 14 8.6 18 12 14 15.6 8 19.6 3.2 21.8 2.2 16 2 8 3 2.4Z" />
  </svg>
);
