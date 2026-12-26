import './price-spoken.css';

/**
 * A step's figure as it would be said: "₹13,000 per sadhak", one phrase in the serif, in one size
 * and one colour, the clay. Nothing in it is a second, smaller voice.
 * Its label isn't shown: the step's title stands over it and says it.
 */
export function PriceSpoken({ figure }) {
  return (
    <p className="price-spoken t-heading">
      <span className="price-spoken__amount">{figure.amount}</span>
      {figure.unit && <> <span className="price-spoken__unit">{figure.unit}</span></>}
    </p>
  );
}
