import ash from './ash/ash.webp?url';
import './ash-stroke.css';

/** One of the three strokes as plain CSS, without its grains: where the mark can't be drawn, and small, in the window. index: which, 0 to 2. */
export function AshStroke({ index }) {
  return <i className="mark-ash" style={{ '--mark-ash': `url(${ash})`, '--i': index }} />;
}
