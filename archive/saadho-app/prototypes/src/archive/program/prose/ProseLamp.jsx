import { LampVoice } from '../../../components/program/prose/LampVoice.jsx';
import { ProseLetter } from '../../../components/program/prose/ProseLetter.jsx';

/**
 * Prose as a letter on the paper, with Gurudev's words held in a lamp's light (LampVoice): the
 * diya painted on above them, a small warm pool coming up as it lights. Same props as
 * ProsePlain.
 */
export function ProseLamp({ quote, emblem, ...letter }) {
  const voice = quote && <LampVoice quote={quote} emblem={emblem} />;
  return <ProseLetter {...letter} voice={voice} />;
}
