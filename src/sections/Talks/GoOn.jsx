import { ArrowIcon } from '#components/icons/BrushIcons.jsx';
import { useTalksContext } from '#components/talks/TalksContext.js';
import { langOf, timeOf } from '#lib/talks/tell.js';
import './go-on.css';

/** The talk that was left part way on this device, in one line: its page goes on from there. from: the second */
export function GoOn({ talk, from }) {
  const { words } = useTalksContext();
  return (
    <a className="go-on arrive" href={`/talks/${talk.id}`}>
      <span className="go-on__words">
        {words.list.goOn}{' '}
        <span className="go-on__title" lang={langOf(talk.title)}>
          {talk.title}
        </span>
      </span>
      <span className="go-on__time">{timeOf(from)}</span>
      <ArrowIcon className="icon-arrow--sm" />
    </a>
  );
}
