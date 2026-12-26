import { useId } from 'react';
import { cx } from '../../../lib/cx.js';
import { Ornament } from '../../../components/icons/Ornament.jsx';
import { RichText } from '../../../components/RichText.jsx';
import './faq-dialogue-pairs.css';

/**
 * Questions and their answers as a dialogue held about one axis (FaqDialogue,
 * FaqDialogueFold). On a laptop each question is set to the page's centre from the left and
 * its answer starts from it on the right, on one baseline, the two met by a brush bead on the
 * axis: down the page the beads are a mala, one a question. On a phone each pair is a block,
 * the answer close under its question. A description list: each question a <dt>, its answer
 * the <dd> after it.
 *
 * items:    { q, a }[] (a: RichText)
 * shown:    (i) => whether the answer to question i is given: its bead is put down and, a
 *           breath later, the answer comes
 * turn:     (i) => its place among answers given together, which are told one after another
 *           down the axis (undefined: at once)
 * onToggle: (i) => void. Given, the answers fold: each question is a button that shows or
 *           hides its answer (aria-expanded; a hidden answer is folded away at the sheet's
 *           pace and inert), its bead faint until it is open; on a phone the beads hang in a
 *           margin to the left of the words, so the questions read down one edge. Left out,
 *           every answer keeps its place, and on a phone each pair is centred under its bead.
 * pairRefs: a ref the pairs' elements are kept in, in order (to watch them come up the screen)
 */
export function FaqDialoguePairs({ items, shown, turn, onToggle, pairRefs }) {
  const baseId = useId();
  const fold = Boolean(onToggle);
  return (
    <dl className={cx('faq-dialogue-pairs', fold && 'faq-dialogue-pairs--fold')}>
      {items.map((item, i) => {
        const given = shown(i);
        const place = turn?.(i);
        const answerId = `${baseId}-${i}`;
        return (
          <div
            key={i}
            ref={pairRefs && ((el) => (pairRefs.current[i] = el))}
            className={cx('faq-dialogue-pairs__pair', given && 'is-shown')}
            style={place === undefined ? undefined : { '--turn': place }}
          >
            <dt className="faq-dialogue-pairs__q t-statement-s">
              <span className="faq-dialogue-pairs__bead">
                {/* Folding, the bead stands, faint until its answer is open; open, it is put down */}
                <Ornament name="dot" drawn={fold ? undefined : given} />
              </span>
              {fold ? (
                <button
                  type="button"
                  className="faq-dialogue-pairs__ask"
                  aria-expanded={given}
                  aria-controls={answerId}
                  onClick={() => onToggle(i)}
                >
                  {item.q}
                </button>
              ) : (
                item.q
              )}
            </dt>
            <dd id={fold ? answerId : undefined} className="faq-dialogue-pairs__a t-body" inert={fold && !given}>
              {fold ? (
                <div className="faq-dialogue-pairs__fold">
                  <div className="faq-dialogue-pairs__answer">
                    <p className="faq-dialogue-pairs__words">
                      <RichText value={item.a} />
                    </p>
                  </div>
                </div>
              ) : (
                <RichText value={item.a} />
              )}
            </dd>
          </div>
        );
      })}
    </dl>
  );
}
