import { MoreLink } from '#components/MoreLink.jsx';
import { SubjectList } from '#components/talks/SubjectList.jsx';
import { say } from '#lib/talks/tell.js';
import { Ways } from '#sections/Talks/find/Ways.jsx';
import './subject-index.css';

/**
 * Every subject on the bare paper, in columns, topics and tags each to press, like the last pages of a
 * book. At its foot, in one line, the language and the length, which leave it as it is but for the numbers;
 * the reader's own list; and once something is set, the way to the talks.
 * topics: the head's `index`, its links as they are to be here
 * onDone: that last word was pressed
 * The rest is the head's own (src/sections/Talks/find/README.md).
 */
export function SubjectIndex({ words, saved, topics, ways, choose, count, onDone }) {
  const show = count === 1 ? words.subjects.showOne : say(words.subjects.show, { n: count });
  return (
    <div className="subject-index">
      <SubjectList topics={topics} tagLinks small className="subject-index__names" />
      <div className="subject-index__foot">
        <Ways ways={ways} choose={choose} plain />
        {ways.some((way) => way.value) ? (
          <MoreLink className="subject-index__end" label={show} onClick={onDone} />
        ) : (
          saved && !saved.on && (
            <a className="subject-index__end subject-index__saved t-body-s" {...saved.link}>
              {saved.name} {saved.count}
            </a>
          )
        )}
      </div>
    </div>
  );
}
