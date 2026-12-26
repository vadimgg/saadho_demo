import './process-figure.css';

/**
 * A step's figure (an amount, as the contribution's): the value tucked in a small pill, a faint
 * wash of the section's accent, and under it whom it is for, in the clay's small capitals, where
 * the content says. Goes in a step's words, before its text. A step's `figure` in the content
 * (pages/program/programContent.js).
 */
export function ProcessFigure({ figure }) {
  return (
    <p className="process-figure">
      <span className="process-figure__value t-body t-strong">{figure.value}</span>
      {figure.label && <span className="process-figure__label t-label">{figure.label}</span>}
    </p>
  );
}
