import { timeInWords } from '#lib/talks/tell.js';
import { MoreFoot } from '#sections/Talks/more/MoreFoot.jsx';
import { MonthMala } from './MonthMala.jsx';
import { NewerTalks } from './NewerTalks.jsx';
import { piecesOf } from './piecesOf.js';
import './more-mala.css';

/**
 * The talks' whole time as a mala, a bead for each month: at the list's head, resting where the list
 * begins, and at its foot, resting where it has come to. A finger draws a light along it, and a press on
 * the month that is lit goes there; so does one on a year. Nothing stays on the screen while one reads.
 * What it is given: src/sections/Talks/more/README.md
 */
export function MoreMala({ draw, ...way }) {
  const { talks, times, began } = way;
  const shown = [talks[0], talks.at(-1)].map((talk) => talk?.published.slice(0, 7));
  const mala = (here) => times.length > 0 && <MonthMala {...way} key={here} here={here} shown={shown} />;

  return (
    <div className="more-mala">
      {mala(shown[0])}
      <NewerTalks {...way} />
      {piecesOf(talks, began).map(({ key, time, talks: own }) => (
        <section key={key} aria-label={time ? timeInWords(time) : undefined}>
          {draw(own)}
        </section>
      ))}
      <MoreFoot {...way}>{mala(shown[1])}</MoreFoot>
    </div>
  );
}
MoreMala.jumps = true;
