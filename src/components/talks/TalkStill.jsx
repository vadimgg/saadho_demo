import { cx } from '#lib/cx.js';
import './talk-still.css';

/**
 * A talk's picture, a still of its film (pages/talks/stills). The bottom bar turns dark over one
 * half the screen wide or more, and over the film that plays in its place (data-nav="picture", lib/marksUnder.js).
 * square: on a narrow screen, the one cut square round the face, for a row; wide, it is whole
 * done:   how much of the film has been watched, in %, as a line along its foot
 * soon:   it is on screen as the page opens, so it doesn't wait to be near
 * children: what lies on it
 */
export function TalkStill({ talk, square = false, done, soon = false, className, children }) {
  const wide = `/talks/stills/${talk.id}.avif`;
  return (
    <span data-nav="picture" className={cx('talk-still', square && 'talk-still--square', className)} style={done ? { '--done': `${done}%` } : undefined}>
      <picture>
        {square && <source media="(min-width: 1024px)" srcSet={wide} />}
        <img src={square ? `/talks/stills/${talk.id}-square.avif` : wide} alt="" loading={soon ? undefined : 'lazy'} decoding="async" />
      </picture>
      {children}
    </span>
  );
}
