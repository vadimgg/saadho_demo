import './price-beneath.css';

/**
 * A step's figure in two lines: the amount alone, the one large thing under the step's text, and
 * beneath it whom it is for, in the text's own voice. The eye takes the number, then the words.
 * Its label isn't shown: the step's title stands over it and says it.
 */
export function PriceBeneath({ figure }) {
  return (
    <p className="price-beneath">
      <span className="price-beneath__amount t-statement-l">{figure.amount}</span>{' '}
      {figure.unit && <span className="price-beneath__unit t-body">{figure.unit}</span>}
    </p>
  );
}
