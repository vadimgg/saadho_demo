import { useRef } from 'react';
import { island } from '#lib/island.jsx';
import { useInView } from '#lib/hooks.js';
import { cx } from '#lib/cx.js';
import { ClosingCall } from './ClosingCall.jsx';
import { ClosingMark } from './ClosingMark.jsx';
import { Lamplight } from '#sections/parts/Lamplight.jsx';
import './program-closing.css';

/**
 * A program page's last word: the closing call (ClosingCall), on the paper the painted footer's
 * sky follows, with the content's painting or brush marker over its line.
 *
 * A painting (a Shivalinga, for a program of Shiva's) lies on its own paper, which fades into
 * the page's at its edges; as the close comes into view it comes up, settling a little, and a
 * lamp's light comes up around it, then breathes. Without one, the marker, lit as the closings
 * light it (ClosingMark: the flame put down in gold, its light coming up around it);
 * without either this is the plain call.
 *
 * text, note?, cta?: as ClosingCall; painting?: { src, alt?, width?, height?, blank? } (paintingNamed,
 * lib/images.js; `blank` is its paper above and below its subject, as shares of its height: the
 * close takes it back so the subject sits --icon-gap-above and -below from what is round it); mark?: 'dot' | 'drop' | 'flame' (icons/Ornament), drawn when there is no painting.
 */
export function ProgramClosing({ painting, mark, ...call }) {
  const ref = useRef(null);
  const lit = useInView(ref, 0.5);
  const crown = painting ? (
    <div ref={ref} className="program-closing__lamp">
      <Lamplight lit={lit} />
      <img
        className={cx('program-closing__painting', lit && 'is-lit')}
        src={painting.src}
        alt={painting.alt ?? ''}
        width={painting.width}
        height={painting.height}
        loading="lazy"
        decoding="async"
        style={
          painting.blank && painting.width && painting.height
            ? {
                '--painting-blank-top': painting.blank.top,
                '--painting-blank-bottom': painting.blank.bottom,
                '--painting-ratio': painting.height / painting.width,
              }
            : undefined
        }
      />
    </div>
  ) : (
    mark && <ClosingMark className="program-closing__mark" mark={mark} />
  );
  return <ClosingCall {...call} mark={crown} className="program-closing" />;
}

export default island(ProgramClosing);
