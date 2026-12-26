import { Ornament } from '#components/icons/Ornament.jsx';
import './process-figure.css';

/**
 * A step's figure (an amount, as the contribution's), an entry of its own after the step's text, as
 * a sum stands under its line in a ledger: a short stroke of the brush sets it off, its name in the
 * label's capitals says what it is, and under that the amount, with whom it is for beside it in the
 * text's voice. The name and whom it is for are each only there when the content says them; the
 * stroke always is. Type alone, no box: nothing in it is pressed.
 * figure: { amount, unit, label } (process.js)
 */
export function ProcessFigure({ figure }) {
  return (
    <div className="process-figure">
      <span className="process-figure__rule">
        <Ornament name="rule-s" />
      </span>
      {/* In the amount's type, so the space after the amount is its own */}
      <p className="process-figure__words t-statement-m">
        {figure.label && <><span className="process-figure__label t-label">{figure.label}</span> </>}
        <span className="process-figure__amount">{figure.amount}</span>
        {figure.unit && <> <span className="process-figure__unit t-body">{figure.unit}</span></>}
      </p>
    </div>
  );
}
