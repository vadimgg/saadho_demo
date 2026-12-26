import { cx } from '#lib/cx.js';
import { Ornament } from '#components/icons/Ornament.jsx';
import './strokes-around.css';

/**
 * The brush's two strokes either side of something, heavy beside it: a marker between them is
 * a divider, a name between them a signature.
 *
 * children: what stands between them.
 * drawn: as the Ornament's: left out, they are there; true / false draws them out from the middle.
 * as: the element. Everything else goes on it; how it looks is strokes-around.css.
 */
export function StrokesAround({ as: Tag = 'span', drawn, className, children, ...props }) {
  return (
    <Tag className={cx('strokes-around', className)} {...props}>
      <Ornament className="strokes-around__stroke" name="rule-left" drawn={drawn} />
      {children}
      <Ornament className="strokes-around__stroke" name="rule-right" drawn={drawn} />
    </Tag>
  );
}
