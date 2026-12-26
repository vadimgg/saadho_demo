import './fact-line.css';

/**
 * Facts in a row with dots between: "Every Sunday · Live · Online · Free". Where a narrow
 * screen breaks the row, the dot at the break is left out, so no line starts or ends on one;
 * a long fact wraps within itself. Empty facts are skipped, so an optional one (a language)
 * can be passed as it is. Inline content: wrap it in the paragraph or term it belongs to.
 * For left-aligned text.
 */
export function FactLine({ facts }) {
  return (
    <span className="facts">
      <span className="facts__run">
        {facts.filter(Boolean).map((fact, i) => (
          <span key={i} className="facts__fact">
            {fact}
          </span>
        ))}
      </span>
    </span>
  );
}
