import { useMemo } from 'react';
import { DkPath } from '../../given/parts/DkPath.jsx';
import { AshStroke } from './AshStroke.jsx';
import './painted-path.css';

/**
 * The path of preparation (DkPath) in the sky over the morning's mountains. "A Sadhak must prepare the ground within": under each step's name lies the ground it stands on, a stroke of ash.
 * There are three, as on the night before; beside one another on a laptop, and under one another on a phone.
 *
 * words: words.path;  range: the painting at its foot;  ash: [a stroke's picture for each step]
 */
export function PaintedPath({ words, range, ash }) {
  const grounded = useMemo(
    () => ({
      ...words,
      steps: words.steps.map((step, i) => ({
        ...step,
        title: (
          <span className="painted-path__name">
            {step.title}
            <AshStroke src={ash[i]} at={i} />
          </span>
        ),
      })),
    }),
    [words, ash],
  );
  return (
    <div className="painted-path">
      <DkPath words={grounded} markers={false} stacked="centred" backdrop={range} />
    </div>
  );
}
