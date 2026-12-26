import { Emblem } from '../../../components/icons/Emblem.jsx';
import { Quote } from '../../../components/Quote.jsx';
import { Invocation } from '../../../components/program/prose/Invocation.jsx';
import { ProseLetter } from '../../../components/program/prose/ProseLetter.jsx';
import './prose-sacred.css';

/**
 * Prose as a letter on the paper, set as a sacred text is: the sacred line written over the
 * head; under the title, the passage's emblem painted between two hairlines; and Gurudev's
 * words held on a sheet of parchment laid on the page (sand, a fine rule inside its edge,
 * flat), his name between two lines in clay. Same props as ProsePlain.
 */
export function ProseSacred({ quote, emblem, invocation, ...letter }) {
  const crown = invocation && <Invocation className="prose-sacred__invocation" text={invocation} />;
  const mark = (
    <div className="prose-sacred__divider" aria-hidden="true">
      {emblem && <Emblem className="prose-sacred__emblem" name={emblem} />}
    </div>
  );
  const voice = quote && (
    <div className="prose-sacred__sheet">
      <Quote className="prose-sacred__quote" quote={quote.text} name={quote.name} size="m" align="center" marks />
    </div>
  );
  return <ProseLetter {...letter} className="prose-sacred" crown={crown} mark={mark} voice={voice} />;
}
