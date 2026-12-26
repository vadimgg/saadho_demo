import { Fragment } from 'react';
import { Photo } from '../../components/Photo.jsx';
import { Emblem } from '../../components/icons/Emblem.jsx';
import { live } from './content.js';
import './live.css';

// The statement lights word by word across its passage up the screen (cover-range %): from
// just after it enters to a little below the middle. The live sentence's words light crisply;
// its echo's more slowly, and only to a softer tone (live.css).
const WORDS = { from: 6, to: 34, crisp: 7, soft: 13 };

/**
 * "Live Satsangs": Gurudev among seekers, held beside the words and open to the screen's
 * edge, emerging from the morning mist as the section comes and returning to it as it
 * goes. The statement lights word by word as it is read. Then Gurudev's three wishes, each
 * with its emblem painted on as it is reached, and warm light along its hairline.
 */
export function LiveSatsangs() {
  const sentences = [
    { kind: 'live', words: live.statement.live.split(' ') },
    { kind: 'echo', words: live.statement.echo.split(' ') },
  ];
  const total = sentences.reduce((n, s) => n + s.words.length, 0);
  let at = 0;

  return (
    <section className="section live" aria-labelledby="live-title">
      <div className="container live__grid">
        <div className="live__copy">
          <h2 id="live-title" className="title reveal">
            {live.title}
          </h2>
          <p className="t-statement t-statement--l live__statement">
            {sentences.map((s) => (
              <span key={s.kind} className={`live__${s.kind}`}>
                {s.words.map((w, i) => {
                  const a = WORDS.from + ((WORDS.to - WORDS.from) * at++) / total;
                  const b = a + (s.kind === 'echo' ? WORDS.soft : WORDS.crisp);
                  return (
                    <Fragment key={i}>
                      {i > 0 && ' '}
                      <span className="live__word" style={{ '--a': `${a}%`, '--b': `${b}%` }}>
                        {w}
                      </span>
                    </Fragment>
                  );
                })}{' '}
              </span>
            ))}
          </p>

          <div className="live__wishes-block">
            <p className="t-body reveal">{live.wishIntro}</p>
            <ol className="live__wishes">
              {live.wishes.map((w, i) => (
                <li key={w.text} className="live__wish reveal" style={{ '--n': i, '--delay': `${i * 120}ms` }}>
                  {w.emblem && <Emblem name={w.emblem} className="live__emblem" />}
                  <p className="t-statement t-statement--m">{w.text}</p>
                </li>
              ))}
            </ol>
          </div>
        </div>

        {live.photo && (
          <div className="live__scene">
            <div className="live__frame">
              <Photo photo={live.photo} className="live__img" />
              <span className="live__mist" aria-hidden="true" />
            </div>
          </div>
        )}
      </div>
    </section>
  );
}
