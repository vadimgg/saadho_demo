import { useRef } from 'react';
import { cx } from '../../lib/cx.js';
import { SERIF_CANDIDATES } from '../../fontPreview.js';
import { specimen as c } from './content.js';
import { useTypeReadings } from './useTypeReadings.js';
import './specimen.css';

// Readings in whole tenths of a pixel
const px = (n) => `${+n.toFixed(1)}px`;
const num = (n, places) => `${+n.toFixed(places)}`;

/**
 * Prototype: the type system on one page (?specimen=type, App.jsx), to review it. Every
 * role (tokens.css, base.css) with what it's for, its values as the browser computes them
 * at this width, and Saadho's own words in it, then the IAST line. With ?serif=<id>
 * (fontPreview.js) the whole hierarchy shows in that candidate.
 * serif: the candidate on show (its id), or none for the default face.
 */
export function TypeSpecimen({ serif }) {
  const samples = useRef({});
  const { width, readings } = useTypeReadings(samples);
  const shown = readings.display?.family ?? '';

  return (
    <main id="main" className="specimen">
      <div className="container">
        <header className="specimen__head">
          <p className="specimen__eyebrow t-label">{c.eyebrow}</p>
          <h1 className="t-title">{c.title}</h1>
          <p className="specimen__intro t-body">{c.intro}</p>
          <p className="specimen__now t-meta">{c.now.replace('{width}', width).replace('{serif}', shown)}</p>
          <nav className="specimen__serifs t-meta" aria-label={c.serifs}>
            <span>{c.serifs}</span>
            <a href="?specimen=type" aria-current={!SERIF_CANDIDATES[serif] ? 'page' : undefined}>
              {c.defaultSerif}
            </a>
            {Object.entries(SERIF_CANDIDATES).map(([id, candidate]) => (
              <a key={id} href={`?specimen=type&serif=${id}`} aria-current={serif === id ? 'page' : undefined}>
                {candidate.family}
              </a>
            ))}
          </nav>
        </header>

        <ol className="specimen__roles">
          {c.roles.map(({ role, use, sample }) => {
            const r = readings[role];
            return (
              <li key={role} className="specimen__role">
                <div className="specimen__about">
                  <p className="specimen__name t-label">{role}</p>
                  <p className="t-meta">{use}</p>
                  {r && (
                    <p className="specimen__values t-meta">
                      .t-{role}
                      <br />
                      {r.family} · {r.weight}
                      <br />
                      {px(r.size)} / {px(r.lh)} ({num(r.lh / r.size, 2)})
                      <br />
                      {r.track ? `${px(r.track)} ${c.values.tracking} (${num(r.track / r.size, 3)}em)` : c.values.untracked}
                      {r.capitals && ` · ${c.values.capitals}`}
                    </p>
                  )}
                </div>
                <div className="specimen__samples">
                  <p ref={(el) => (samples.current[role] = el)} className={cx('specimen__sample', `t-${role}`)}>
                    {sample}
                  </p>
                  <p className={cx('specimen__iast', `t-${role}`)} lang="sa-Latn">
                    {c.iast}
                  </p>
                </div>
              </li>
            );
          })}
        </ol>
      </div>
    </main>
  );
}
