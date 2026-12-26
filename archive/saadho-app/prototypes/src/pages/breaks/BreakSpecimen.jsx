import { cx } from '../../lib/cx.js';
import { breaks as c } from './content.js';
import { SectionBreak } from './SectionBreak.jsx';
import { WaveEdge } from './WaveEdge.jsx';
import { useReplay } from './useReplay.js';
import './break-specimen.css';

/**
 * Prototype: the section breaks on one page (?specimen=breaks, App.jsx), to choose between
 * them. Each option is drawn on the page's own grounds, at a laptop's width and a phone's.
 * The brush draws it as it scrolls into view; the button draws it again.
 */
export function BreakSpecimen() {
  return (
    <main id="main" className="break-specimen">
      <div className="container">
        <header className="break-specimen__head">
          <p className="break-specimen__eyebrow t-label">{c.eyebrow}</p>
          <h1 className="t-title">{c.title}</h1>
          <p className="t-body">{c.intro}</p>
        </header>
        {c.options.map((o) => (
          <Option key={o.id} option={o} />
        ))}
      </div>
    </main>
  );
}

function Option({ option }) {
  // One replay for both widths and both grounds of an option: a key that changes remounts them
  const { ref, drawn, replay } = useReplay();
  return (
    <section ref={ref} className="break-specimen__option" aria-labelledby={`break-${option.id}`}>
      <h2 id={`break-${option.id}`} className="t-heading">
        {option.title}
      </h2>
      <p className="t-body">{option.note}</p>
      <p className="t-meta break-specimen__made">{option.made}</p>
      <button type="button" className="break-specimen__replay t-label" onClick={replay}>
        {c.replay}
      </button>
      <div className="break-specimen__row">
        {c.grounds.map((g) => (
          <figure key={g.id} className="break-specimen__figure">
            <figcaption className="t-meta">{g.label}</figcaption>
            <div className="break-specimen__pair">
              <FixedSeam kind={option.id} edge={option.edge} ground={g} drawn={drawn} />
              <FixedSeam kind={option.id} edge={option.edge} ground={g} drawn={drawn} narrow />
            </div>
          </figure>
        ))}
      </div>
    </section>
  );
}

/** A seam whose brush follows its option's: drawn when the option is, undrawn when it replays. */
function FixedSeam({ kind, edge, ground, narrow, drawn }) {
  return (
    <div className={cx('break-specimen__seam', narrow && 'break-specimen__seam--phone')}>
      <div className={cx('break-specimen__ground', `break-specimen__ground--${ground.from}`)}>
        <span className="t-meta">{c.fromLabel}</span>
      </div>
      {!edge && <SectionBreak kind={kind} drawn={drawn} className={`on-${ground.to}`} />}
      <div className={cx('break-specimen__ground', `break-specimen__ground--${ground.to}`)}>
        {edge && <WaveEdge kind={kind} drawn={drawn} />}
        <span className="t-meta">{c.toLabel}</span>
      </div>
    </div>
  );
}
