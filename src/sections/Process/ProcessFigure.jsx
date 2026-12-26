import './process-figure.css';

/**
 * A step's figure (an amount, as the contribution's), closing the step after its text: the amount
 * in the serif, in the accent, with what it is for (/sadhak) small beside it, and under them one
 * quiet line where the content says, as the hero's facts are set. Type alone, no box: nothing in
 * it is pressed. In the content: <Figure value="₹13000/sadhak" label="…" />, which process.js
 * takes apart.
 */
export function ProcessFigure({ figure }) {
  return (
    <p className="process-figure">
      <span className="process-figure__amount t-heading">{figure.amount}</span>
      {figure.per && (
        <>
          {/* Where a narrow column breaks it, never inside either part */}
          <wbr />
          <span className="process-figure__per t-meta">{figure.per}</span>
        </>
      )}
      {figure.label && <span className="process-figure__label t-meta">{figure.label}</span>}
    </p>
  );
}
