import { Button } from '#components/Button.jsx';
import { say } from '#lib/talks/tell.js';
import './more-foot.css';

/**
 * The foot of the list: the button that adds the next talks, and which of all are on show.
 * tools: a study's menu, in a line of its own. The rest: README.md
 */
export function MoreFoot({ words, talks, first, total, older, tools, children }) {
  if (!older && !tools && !children) return null;
  const shown = { n: talks.length, first: first + 1, last: first + talks.length, all: total };
  return (
    <div className="more-foot">
      {older && (
        <Button variant="tint" onClick={older}>
          {words.list.more}
        </Button>
      )}
      {(older || first > 0) && <span className="more-foot__shown t-meta">{say(first ? words.more.shown : words.list.shown, shown)}</span>}
      {children}
      {tools && <span data-part="more" data-part-in="line">{tools}</span>}
    </div>
  );
}
