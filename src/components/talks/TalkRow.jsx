import { cx } from '#lib/cx.js';
import { langOf, metaOf } from '#lib/talks/tell.js';
import { placeIn, useKept } from './kept.js';
import { TalkStill } from './TalkStill.jsx';
import { useTalksContext } from './TalksContext.js';
import './talk-row.css';

/**
 * A talk in a list: its picture, its title and a small line. All of it leads to the talk's page.
 * On a narrow screen a row with a square picture; on a laptop the picture stands over the words.
 * large:    the newest, at the head of the list: the whole picture, a larger title
 * title:    the title drawn another way (the words searched for marked)
 * describedBy: the id of what is read out with the title
 * children: between the title and the small line (why the search found it)
 */
export function TalkRow({ talk, large = false, soon = false, title, describedBy, children }) {
  const { words, features } = useTalksContext();
  const { done } = placeIn(useKept(), talk);
  return (
    <article className={cx('talk-row', 'arrive', large && 'talk-row--large')}>
      <TalkStill talk={talk} square={!large} done={features.resume ? done : undefined} soon={soon} />
      <div className="talk-row__text">
        <h2 className={large ? 't-heading' : 't-statement-s'}>
          <a className="talk-row__link" href={`/talks/${talk.id}`} lang={langOf(talk.title)} aria-describedby={describedBy}>{title ?? talk.title}</a>
        </h2>
        {children}
        <p className="talk-row__meta t-meta">{metaOf(talk, words.list)}</p>
      </div>
    </article>
  );
}
