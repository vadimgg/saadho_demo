import './price-joined.css';

/**
 * A step's figure on one line, as the page had it before the entry it has now
 * (sections/Process/ProcessFigure.jsx): the amount in the serif, whom it is for small beside it.
 * Its label isn't shown: the step's title stands over it and says it.
 */
export function PriceJoined({ figure }) {
  return (
    <p className="price-joined">
      <span className="price-joined__amount t-heading">{figure.amount}</span>
      {figure.unit && <> <span className="price-joined__unit t-meta">{figure.unit}</span></>}
    </p>
  );
}
