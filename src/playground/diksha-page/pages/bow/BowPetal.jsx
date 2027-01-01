import one from './petal-1.webp';
import two from './petal-2.webp';
import three from './petal-3.webp';
import { cx } from '#lib/cx.js';
import './bow-petal.css';

const PETALS = [one, two, three].map((petal) => petal.src ?? petal);

/** The sign of a confirmation in the request's window: a marigold petal, put down as one confirms. Until then only its trace is there. */
export function BowPetal({ isDown, index }) {
  return (
    <span className={cx('bow-petal', isDown && 'is-down')}>
      <img src={PETALS[index]} alt="" />
      <img src={PETALS[index]} alt="" />
    </span>
  );
}
