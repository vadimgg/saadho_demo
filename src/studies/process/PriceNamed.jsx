import { Ornament } from '#components/icons/Ornament.jsx';
import './price-named.css';

/**
 * A step's figure as an entry of its own, as a sum stands under its line in a ledger: a short
 * stroke of the brush sets it off from the step's text, its name in the label's capitals says
 * what it is, and under that the amount, with whom it is for in the text's voice beside it.
 */
export function PriceNamed({ figure }) {
  return (
    <div className="price-named">
      <span className="price-named__rule">
        <Ornament name="rule-s" />
      </span>
      <p className="price-named__words">
        {figure.label && <span className="price-named__label t-label">{figure.label}</span>}{' '}
        <span className="price-named__amount t-statement-m">{figure.amount}</span>
        {figure.per && <> <span className="price-named__per t-body">{figure.per}</span></>}
      </p>
    </div>
  );
}
