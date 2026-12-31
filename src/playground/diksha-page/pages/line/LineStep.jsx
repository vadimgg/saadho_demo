import { useRef } from 'react';
import { useArrival } from '#lib/hooks.js';
import { cx } from '#lib/cx.js';
import { ArrowIcon } from '#components/icons/BrushIcons.jsx';
import { Button } from '#components/Button.jsx';
import { PaintedIcon } from '#components/icons/PaintedIcon.jsx';
import { Photo } from '#components/Photo.jsx';
import { photoOf } from './photos.js';
import '#sections/parts/section-item.css';
import './line-step.css';

/**
 * A step on the line, as a moment of the Mahashivratri page's night: its mark on the line, its words at one side and its photographs at the other.
 *
 * markRef: the mark's element;  isLit: whether the line's light has come to it: the words and the mark come up from the dark
 * side:    where the photographs hang, 'left' | 'right' (with room; on a phone they are under the words)
 * photos:  [[name, position, near], …], one or two; near: how much closer it is taken, about that position (1.7);  mark: a small painting (paintedIcons.js)
 * link:    { label, href };  after: a quiet line under all
 */
export function LineStep({ markRef, isLit, still, side, photos, mark = 'lotus-ink', label, title, text, link, after }) {
  const frame = useRef(null);
  const shown = useArrival(frame, 0.15);
  return (
    <li className={cx('line-step', `line-step--${side}`, isLit && 'is-lit')} data-arrived={still}>
      <span ref={markRef} className="line-step__mark" aria-hidden="true">
        <PaintedIcon className="line-step__sign" name={mark} />
      </span>
      <div className="line-step__words">
        {label && <p className="section-item__label t-label">{label}</p>}
        <h3 className="line-step__title t-heading-l">{title}</h3>
        <p className="section-item__words t-body">{text}</p>
        {link && (
          <p className="line-step__link">
            <Button variant="text" plain href={link.href} iconAfter={<ArrowIcon className="icon-arrow--sm" />}>{link.label}</Button>
          </p>
        )}
        {after && <p className="line-step__link t-body-s">{after}</p>}
      </div>
      <div ref={frame} className={cx('line-step__photos', `line-step__photos--${photos.length}`, shown.arrived && 'is-shown')} data-arrived={shown.mark}>
        {photos.map(([name, position, near]) => (
          <div key={name} className="line-step__photo">
            <Photo photo={photoOf(name, position)} sizes="(min-width: 62rem) 50rem, 100vw" style={near && { scale: near, transformOrigin: position }} />
          </div>
        ))}
      </div>
    </li>
  );
}
