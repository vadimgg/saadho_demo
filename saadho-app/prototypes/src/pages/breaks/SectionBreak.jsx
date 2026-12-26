import { cx } from '../../lib/cx.js';
import { Ornament } from '../../components/icons/Ornament.jsx';
import './section-break.css';

/**
 * Prototype: a break between two sections, made of the brush strokes (components/icons).
 * One of: 'sweep' (a long stroke), 'dot' (a stroke each side of a dab), 'flame' (the same
 * round the lamp), 'drop' (a single dab). It sits centred on the seam between the section
 * above and the one below; the ink takes the colour of the ground it is on.
 *
 * kind: which break; drawn: as Ornament's (true draws it, false leaves it undrawn).
 */
export function SectionBreak({ kind, drawn, className }) {
  return (
    <div className={cx('section-break', `section-break--${kind}`, className)} role="separator">
      {kind === 'sweep' && <Ornament name="rule-l" drawn={drawn} />}
      {(kind === 'dot' || kind === 'flame') && (
        <>
          <Ornament className="section-break__side" name="rule-left" drawn={drawn} />
          <Ornament className="section-break__mark" name={kind === 'dot' ? 'dot' : 'flame'} drawn={drawn} />
          <Ornament className="section-break__side" name="rule-right" drawn={drawn} />
        </>
      )}
      {kind === 'drop' && <Ornament name="drop" drawn={drawn} />}
    </div>
  );
}
