import { cx } from '../../../lib/cx.js';
import { Ornament } from '../../../components/icons/Ornament.jsx';
import './mantra-chant-hud.css';

/**
 * The mantra assembling at the foot of the screen while it is chanted (MantraChant), as a
 * game's HUD keeps what you have gathered in view: the whole mantra in small letters on a pane
 * of glass, Om at its head, each syllable lit once it has been chanted and the one being
 * chanted marked by a dab of the brush beneath it. Om lights last, as the prefix that makes
 * the five an invocation. A syllable without its Devanagari shows its sound. The glass is
 * milky by day and smoky by night, as the header's is.
 *
 * at:    the stage being chanted (useChant): a syllable's index, or Om's after them
 * shown: whether the chant is under way and on screen
 * night: whether that stage is dark
 * Decorative: the chant itself says all of it.
 */
export function MantraChantHud({ syllables, om, at, shown, night }) {
  const marks = syllables.map((s, i) => ({ stage: i, script: s.script, sound: s.sound }));
  if (om) marks.unshift({ stage: syllables.length, script: om.script, sound: om.sound, om: true });
  return (
    <div className={cx('mantra-chant-hud', night && 'mantra-chant-hud--night', shown && 'is-shown')} aria-hidden="true">
      {marks.map((m) => (
        <span
          key={m.stage}
          className={cx('mantra-chant-hud__mark', m.om && 'mantra-chant-hud__mark--om', m.stage <= at && 'is-lit')}
        >
          {m.script ? (
            <span className="mantra-chant-hud__script t-statement-s">{m.script}</span>
          ) : (
            <span className="mantra-chant-hud__sound t-statement-s">{m.sound}</span>
          )}
          <Ornament className="mantra-chant-hud__dot" name="dot" drawn={m.stage === at} />
        </span>
      ))}
    </div>
  );
}
