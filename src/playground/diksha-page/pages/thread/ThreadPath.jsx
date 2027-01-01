import { Button } from '#components/Button.jsx';
import { headingId } from '#sections/parts/SectionHead.jsx';
import { ThreadTree } from './ThreadTree.jsx';
import { useWinding } from './useWinding.js';
import './thread-path.css';

/**
 * The Path of Preparation: a tree comes down out of the photograph above, and with each step the red and yellow thread is wound round it. After the third
 * it hangs loose: the knot isn't one's own to tie (ThreadTied). The words stand beside their winding and are always there.
 */
export function ThreadPath({ id, heading, intro, steps, mail }) {
  const { steps: items, ...tree } = useWinding();
  return (
    <section id={id} aria-labelledby={headingId(id)} className="thread-path">
      <div className="thread-path__inner">
        <ThreadTree {...tree} />
        <div className="thread-path__words">
          <header className="thread-path__head">
            <h2 className="t-title" id={headingId(id)}>{heading}</h2>
            <p className="thread-path__intro t-lede">{intro}</p>
          </header>
          <ol className="thread-path__steps">
            {steps.map(({ step, title, text, link }, i) => (
              <li key={title} className="thread-path__step">
                <div className="thread-path__said" ref={(el) => (items.current[i] = el)}>
                  <p className="thread-path__label t-label">{step}</p>
                  <h3 className="thread-path__title t-statement-l">{title}</h3>
                  <p className="thread-path__text t-body">{text}</p>
                  {[link, i === steps.length - 1 && mail].filter(Boolean).map(({ label, href }) => (
                    <Button key={href} variant="text" href={href} className="thread-path__link">{label}</Button>
                  ))}
                </div>
              </li>
            ))}
          </ol>
        </div>
      </div>
    </section>
  );
}
