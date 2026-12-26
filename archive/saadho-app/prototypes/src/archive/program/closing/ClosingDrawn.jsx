import { useRef } from 'react';
import { useInView } from '../../../lib/hooks.js';
import { ClosingCall } from '../../../components/ClosingCall.jsx';
import { Lamplight } from '../../../components/program/Lamplight.jsx';
import { Shivalinga } from './Shivalinga.jsx';
import './closing-drawn.css';

/**
 * A program page's last word under a Shivalinga the browser paints itself, in SVG
 * (Shivalinga), kept to compare with the painting the page now sets there (?closing=drawn).
 * As the close comes into view the linga is painted in, its pool spreading and its ring of
 * gold coming up, and a lamp's light comes up around it, then breathes.
 *
 * text, note?, cta?, after?: as ClosingCall. The content's painting and marker are the other
 * designs'; this one draws its own linga in their place.
 */
export function ClosingDrawn({ text, note, cta, after }) {
  const ref = useRef(null);
  const lit = useInView(ref, 0.6);
  const shrine = (
    <div ref={ref} className="closing-drawn__shrine" aria-hidden="true">
      <Lamplight lit={lit} />
      <Shivalinga className="closing-drawn__linga" lit={lit} />
    </div>
  );
  return <ClosingCall text={text} note={note} cta={cta} after={after} mark={shrine} className="closing-drawn" />;
}
