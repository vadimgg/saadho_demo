import './pulse-echo.css';

/**
 * A cream twin of one of the header's marks (the logo, the ☰), lying exactly over it and
 * shown only where Donate's clay band is passing beneath: inside the clay's circle and
 * outside the paper's, at their pace (useMenuSteps' pulse; usePulseMarks places the
 * circles). So the mark turns cream precisely along the wave's edge, and back.
 * style: from usePulseMarks; children: the same drawing as the mark.
 */
export function PulseEcho({ style, children }) {
  return (
    <span className="pulse-echo" style={style} aria-hidden="true">
      {children}
    </span>
  );
}
