import { cx } from '#lib/cx.js';
import { litWhenLoaded } from '#components/arrive/litWhenLoaded.js';
import { PaintedImage } from '../../given/PaintedImage.jsx';
import './sky-hour.css';

/**
 * The mountains at one hour, with words in their sky: both in one cell of a grid, so the sky is as high as its words are. The highest peak comes a breath under the last of them,
 * the sky's colours are measured from the land up, and its foot is the ground of the section under it.
 *
 * hour:    'evening'      paper above, night under it: the snow has the last light
 *          'first-light'  night above, sand under it: day breaks behind the highest peak, and the sun comes onto its snow, when `isDay` says so
 * picture: the painting, as RidgePage's
 * isDay:   'first-light' only: the sun has come. Until then the same mountains stand there without colour
 * peak:    a ref, the place a breath over the highest peak: where the page knows that one has come to it
 */
export function SkyHour({ hour, picture, isDay, peak, children }) {
  const isDawn = hour === 'first-light';
  const range = (part, load) => <PaintedImage picture={picture} ref={load} className={cx('sky-hour__range', part && `sky-hour__range--${part}`)} loading="lazy" decoding="async" />;
  return (
    <div className={cx('sky-hour', `sky-hour--${hour}`, isDay && 'is-day')}>
      <div className="sky-hour__painting" aria-hidden="true">
        {isDawn && <span className="sky-hour__daybreak" />}
        {range(isDawn && 'before', litWhenLoaded)}
        {isDawn && range('tip')}
        {isDawn && range('sun')}
        {peak && <span ref={peak} className="sky-hour__peak" />}
      </div>
      <div className="sky-hour__words">{children}</div>
    </div>
  );
}
