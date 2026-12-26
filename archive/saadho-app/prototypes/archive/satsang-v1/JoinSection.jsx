import { BloomPhoto } from '../../components/BloomPhoto.jsx';
import { Button } from '../../components/Button.jsx';
import { FactLine } from '../../components/FactLine.jsx';
import { ArrowIcon } from '../../components/icons/BrushIcons.jsx';
import { formatDay, formatWhen } from '../../lib/satsang.js';
import { join } from './content.js';
import './join.css';

/**
 * The invitation, closing the page: Gurudev's folded hands printed onto the sand at the
 * right, and on the left the invitation in the order you'd read it: when it happens, when
 * the next one is (just above the button that joins it), how to join. Only the next
 * Satsang is shown: the schedule beyond it can change.
 */
export function JoinSection({ next, status, now, panels }) {
  return (
    <section className="section join" id="join" aria-labelledby="join-title" data-unfold-scene={panels.active}>
      <div className="container join__grid">
        {join.photo && <BloomPhoto photo={join.photo} inView className="join__photo" />}

        <div className="join__main" ref={panels.column}>
          <div data-unfold-fade>
            <h2 id="join-title" className="title reveal">
              {join.title}
            </h2>
            <p className="t-body join__line reveal">
              <FactLine facts={join.line} />
            </p>
            <dl className="join__next reveal">
              <dt className="t-meta">{status === 'upcoming' ? join.next : join.today}</dt>
              <dd className="t-statement t-statement--m">
                <FactLine facts={[formatDay(next.start), next.language]} />
              </dd>
              <dd className="t-meta">{formatWhen(next, status, now)}</dd>
            </dl>
          </div>
          <div className="join__ctas reveal">
            <span data-unfold-fade>
              <Button {...panels.joinTrigger} iconAfter={<ArrowIcon />}>
                {status === 'upcoming' ? join.join : join.joinLive}
              </Button>
            </span>
            <span data-unfold-fade>
              <Button variant="text" {...panels.askTrigger}>
                {join.ask}
              </Button>
            </span>
          </div>
          <div data-unfold-fade>
            <p className="t-meta join__note reveal">{join.note}</p>
          </div>
        </div>
      </div>
    </section>
  );
}
