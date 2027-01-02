import { useRef } from 'react';
import { useReadTo } from '#lib/hooks.js';
import { cx } from '#lib/cx.js';
import './ash-stroke.css';

/** Where on the screen it is drawn: low, and yet where one sees it */
const READ_AT = 0.8;

/** One finger's stroke of ash, drawn from left to right as one comes to it; once. src: its picture (see-through);  at: which of a row it is: each waits for the one before. Decorative. */
export function AshStroke({ src, at = 0 }) {
  const items = useRef([]);
  const isDrawn = useReadTo(items, READ_AT);
  return <span ref={(el) => (items.current[0] = el)} className={cx('ash-stroke', isDrawn && 'is-drawn')} style={{ '--at': at, backgroundImage: `url("${src}")` }} aria-hidden="true" />;
}
