import { Emblem } from '../../components/icons/Emblem.jsx';
import { intro } from './content.js';
import './intro.css';

/**
 * "Bring back who you really are": a prologue, told on a card held over the scene for a
 * stretch of scroll (intro.css). As in the opening lines of a game or a film, nothing waits
 * greyed out: each line comes into focus when it is reached. The title and the lede arrive
 * with the card; then the layers, line by line; then the borrowed ones thin into mist and
 * lift away, and "They are not you." surfaces in their place; beneath, the drop at rest
 * (Dhyan) is painted in and lit, with "Underneath, you are very pure." The card rests there
 * a moment, then moves on, and the last words follow. Where scroll timelines aren't
 * supported (or the screen is short) it is the same card, every line lit and still.
 *
 * The component only numbers the lines (--i of --n); the stylesheet spreads each group
 * over its stretch, so the copy may have more or fewer of them.
 */
export function Intro() {
  const { lede, layers } = intro;
  // The lines that come into focus in turn: what you call yourself, then the borrowed layers
  const read = layers.borrowed.length + 1;
  const nth = (i, count) => ({ '--i': i, '--n': count });

  return (
    <section className="intro" aria-labelledby="intro-title">
      <div className="intro__scene">
        <div className="intro__stage">
          <h2 id="intro-title" className="title intro__title reveal">
            {intro.title}
          </h2>
          <p className="t-statement t-statement--m intro__lede">
            {lede.map((phrase, j) => (
              <span key={j} className="intro__phrase" style={nth(j, lede.length)}>
                {j > 0 && ' '}
                {phrase}
              </span>
            ))}
          </p>
          <p className="t-body intro__layers">
            <span className="intro__line intro__read" style={nth(0, read)}>
              {layers.lead}
            </span>
            {/* The borrowed layers, and the words that take their place once they lift */}
            <span className="intro__swap">
              <span className="intro__borrowed">
                {layers.borrowed.map((line, k) => (
                  <span key={k} className="intro__line intro__layer" style={nth(k, layers.borrowed.length)}>
                    <span className="intro__read" style={nth(k + 1, read)}>
                      {' '}
                      {line}
                    </span>
                  </span>
                ))}
              </span>
              <span className="t-statement t-statement--m intro__line intro__not">
                {' '}
                {layers.not}
              </span>
            </span>
          </p>
          <div className="intro__under">
            {intro.emblem && (
              <div className="intro__drop">
                <Emblem name={intro.emblem} scroll className="intro__emblem" />
              </div>
            )}
            <p className="t-statement t-statement--l intro__pure">{intro.emphasis}</p>
          </div>
        </div>
      </div>
      <div className="container intro__after">
        <p className="t-body intro__coda reveal">{intro.after}</p>
      </div>
    </section>
  );
}
