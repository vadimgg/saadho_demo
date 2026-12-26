import { useCallback, useRef } from 'react';
import { Photo } from '../../components/Photo.jsx';
import { Quote } from '../../components/Quote.jsx';
import { cx } from '../../lib/cx.js';
import { useFocusCount } from '../../lib/hooks.js';
import { testimonials } from './content.js';
import './voices.css';

// How each moment moves while its voices are read, in turn: the eye travels along it, comes
// nearer, or opens out to see more (voices.css), so no two moments in a row move alike
const MOVES = ['pan', 'near', 'open'];

// A voice's view timeline, which its photo's move follows
const moment = (i) => `--voices-moment-${i}`;

// A photo's framing ('32% 50%', as for object-position) as fractions, for its move to lean on.
// Anything else (a keyword, nothing) frames the middle.
function framing(position = '') {
  const fit = (v) => (/^-?[\d.]+%$/.test(v) ? Math.min(Math.max(parseFloat(v) / 100, 0), 1) : 0.5);
  const [x = '', y = ''] = position.trim().split(/\s+/);
  return { x: fit(x), y: fit(y) };
}

/**
 * "What people have felt, in Satsang": the voices, and the life of the ashram beside them.
 * A held scene on the left, open to the screen's edge, with the title beneath it; as a
 * voice that carries a photo comes to be read, the scene turns, slowly, to that moment of
 * the ashram's life, which then moves a little as you read on, the way an eye wanders over
 * a picture. The voices come in threes, each opened by one set large, and come to light one
 * by one as you reach them. On phones the scene stays at the top of the screen while the
 * voices pass beneath it.
 */
export function Testimonials() {
  const { items } = testimonials;
  const featured = items.find((t) => t.featured) ?? items[0];
  const voices = featured ? [featured, ...items.filter((t) => t !== featured)] : [];
  const voicesRef = useRef([]);

  // A voice is being read once its top passes a little below the middle of the screen
  const line = useCallback(() => window.innerHeight * 0.6, []);
  const current = Math.max(useFocusCount(voicesRef, line) - 1, 0);
  // The voices that carry a photo, and the photo held: the current voice's, or the last one
  // before it that has a photo (before the first is read, the first)
  const moments = voices.flatMap((t, i) => (t.photo ? [i] : []));
  const held = moments.findLast((i) => i <= current) ?? moments[0];

  return (
    <section className="section voices" aria-labelledby="voices-title">
      <div className="container voices__wrap" style={{ '--moments': moments.map(moment).join(', ') }}>
        <div className="voices__aside">
          {moments.length > 0 && (
            <div className="voices__scene">
              <div className="voices__view">
                {moments.map((i, k) => {
                  const { photo, name } = voices[i];
                  const at = framing(photo.position);
                  return (
                    <Photo
                      key={name}
                      photo={photo}
                      className={cx('voices__photo', `voices__photo--${MOVES[k % MOVES.length]}`, i === held && 'is-active')}
                      style={{ '--moment': moment(i), '--fx': at.x, '--fy': at.y }}
                    />
                  );
                })}
              </div>
            </div>
          )}
          <h2 id="voices-title" className="title voices__title reveal">
            {testimonials.title}
          </h2>
        </div>

        <ol className="voices__list">
          {voices.map((t, i) => {
            const lead = i % 3 === 0;
            return (
              <li
                key={t.name}
                ref={(el) => (voicesRef.current[i] = el)}
                className={cx('voices__item', lead && 'voices__item--lead', t.photo && 'voices__item--moment')}
                style={t.photo ? { '--moment': moment(i) } : undefined}
              >
                <Quote quote={t.quote} name={t.name} size={lead ? 'l' : 's'} marks arrive className="voices__quote" />
              </li>
            );
          })}
        </ol>
      </div>
    </section>
  );
}
