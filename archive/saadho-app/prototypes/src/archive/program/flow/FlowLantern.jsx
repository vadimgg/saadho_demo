import { useRef } from 'react';
import { cx } from '../../../lib/cx.js';
import { Ornament } from '../../../components/icons/Ornament.jsx';
import { Section } from '../../../components/program/Section.jsx';
import { SectionHead } from '../../../components/program/SectionHead.jsx';
import emberMark from '../../../components/program/marks/ember.svg';
import threadMark from '../../../components/program/marks/thread.svg';
import { useLanternReading } from './useLanternReading.js';
import './flow-lantern.css';

/**
 * Flow as a lantern carried through the night: the words lead, and one painting follows the
 * reading. The moments read as a quiet sequence on the concept's thread, each marked by its
 * ember (program/marks/, as the scenes design's), the culmination by the brush's flame. One lantern
 * shows the painting of the moment being read (its `backdrop`), dissolving into the night at
 * its edges: where the section is wide enough, a large window held beside the words as they
 * pass; on a phone, a modest window under the header, the words that have been read passing
 * under it into its night. The moment being read is the first whose top is still below the
 * reading line, so it always stands in the open (useLanternReading): its ember is lit, its
 * words in full ink, the others a little quieter, the thread lit down to it.
 *
 * Going down, the lantern changes slowly, one painting sinking as the next comes up; going
 * back up, or faster than reading, it changes quickly and quietly; in a leap, at once. It is
 * lit as it first comes into view. A moment without a painting puts the lantern out while it
 * is read, so the culmination, which has none, lets it give way to the dawn.
 *
 * The section's `backdrop`, a painting of the night's end, is its foot, the dawn, edge to
 * edge (as the scenes design's): reaching up behind the culmination, it turns the night to
 * first light and runs on into the section below. Without one the night ends on its own.
 *
 * Same props as the kind's typedef (pages/program/programContent.js); a moment's `mark`
 * replaces its ember and its `time` is its label.
 * Reduced motion: the lantern's changes stay fades, and nothing travels.
 */
export function FlowLantern({ id, eyebrow, title, intro, moments, coda, backdrop }) {
  const items = useRef([]);
  const lantern = useRef(null);
  const { at, lit, pace } = useLanternReading(items, lantern, moments.length);
  const last = moments.length - 1;
  const glowing = lit && Boolean(moments[at]?.backdrop);
  const reading = (i) => (i < at ? 'past' : i === at ? 'now' : 'ahead');
  return (
    <Section id={id} surface="night" column={false} className="flow-lantern">
      <SectionHead id={id} eyebrow={eyebrow} title={title} intro={intro} align="center" />
      <div className="flow-lantern__frame" data-pace={pace}>
        <div className="flow-lantern__body">
          <div className="flow-lantern__lantern" aria-hidden="true" data-light={glowing ? 'lit' : 'out'}>
            <div ref={lantern} className="flow-lantern__window">
              {moments.map(
                (m, i) =>
                  m.backdrop && (
                    // Fetched with the page, after what matters first: small, and never late
                    // however fast the reading moves on to it
                    <img
                      key={i}
                      className={cx('flow-lantern__painting', glowing && i === at && 'is-shown')}
                      src={m.backdrop.src}
                      alt=""
                      fetchPriority="low"
                      decoding="async"
                      style={m.backdrop.focus && { '--focus-x': m.backdrop.focus.x, '--focus-y': m.backdrop.focus.y }}
                    />
                  ),
              )}
            </div>
          </div>
          <ol className="flow-lantern__moments">
            {moments.map((m, i) => {
              const culmination = i === last;
              return (
                <li
                  key={i}
                  ref={(el) => (items.current[i] = el)}
                  className={cx('flow-lantern__moment', culmination && 'flow-lantern__moment--culmination')}
                  data-reading={reading(i)}
                >
                  {/* On down to the next moment */}
                  {!culmination && (
                    <span className="flow-lantern__thread" aria-hidden="true">
                      <img className="flow-lantern__stroke" src={threadMark} alt="" />
                    </span>
                  )}
                  <span className="flow-lantern__mark" aria-hidden="true">
                    {m.mark || culmination ? (
                      <Ornament className="flow-lantern__ember" name={m.mark ?? 'flame'} />
                    ) : (
                      <img className="flow-lantern__ember flow-lantern__ember--painted" src={emberMark} alt="" />
                    )}
                  </span>
                  {m.time && <p className="flow-lantern__time t-label">{m.time}</p>}
                  <h3 className="flow-lantern__name t-heading">{m.name}</h3>
                  {m.text && <p className="flow-lantern__text t-body">{m.text}</p>}
                </li>
              );
            })}
          </ol>
        </div>
      </div>
      {coda && <p className="flow-lantern__coda t-lede">{coda}</p>}
      {backdrop && (
        <div className="flow-lantern__dawn" aria-hidden="true">
          <img
            className="flow-lantern__daybreak"
            src={backdrop.src}
            alt=""
            fetchPriority="low"
            decoding="async"
            style={backdrop.focus && { objectPosition: `${backdrop.focus.x} ${backdrop.focus.y}` }}
          />
        </div>
      )}
    </Section>
  );
}
