import { Suspense, lazy, useRef } from 'react';
import { SubjectList } from '#components/talks/SubjectList.jsx';
import { TalksContext, useTalksContext } from '#components/talks/TalksContext.js';
import { island } from '#lib/island.jsx';
import { say } from '#lib/talks/tell.js';
import { CloseTo } from './CloseTo.jsx';
import { CardsDetails } from './CardsDetails.jsx';
import { FindSentence } from './find/FindSentence.jsx';
import { GoOn } from './GoOn.jsx';
import { MoreButton } from './more/MoreButton.jsx';
import { useWay } from './more/useWay.js';
import { importFound, useTalksPage } from './useTalksPage.js';
import './talks-page.css';

// If it can't be fetched, the words say so (Lost)
const Found = lazy(() => importFound().catch(() => ({ default: Lost })));
const Lost = () => <p role="status">{useTalksContext().words.search.failed}</p>;

/**
 * The talks: a head that says what is on show and finds a talk (`Find`), the list under it, or
 * beside it (`Cards`), and at the foot every subject.
 * Find:  the head's design, given the list to stand where it likes (find/README.md)
 * Cards: how the talks stand in the list: { talks, lead }, `lead` when the first is the newest of all
 *        and stands large. It may say of itself that it needs the summaries and questions
 *        (Cards.needsTexts), and how many are enough at a time on a phone (Cards.phoneStep)
 * More:  how one goes on through the list, given the talks to draw where it likes (more/README.md)
 * tools: { find, card, more }: what a study lays over each of them, its menus
 * The rest is the content (talks.js).
 */
export function TalksPage({ Find = FindSentence, Cards = CardsDetails, More = MoreButton, tools, ...content }) {
  const { context, head, list, found } = useTalksPage(content, { Cards, More });
  const { words } = context;
  const { total, narrowed } = list;
  const cards = useRef(null);
  const way = useWay(list, cards);

  // The list, with something of the head's own at the end of its first line; or what is found
  const drawn = (end) => found ? (
    <div className="talks__found">
      <Suspense>
        <Found {...found} ask={content.ask} />
      </Suspense>
    </div>
  ) : (
    <>
      <div className="talks__count t-body-s">
        {list.goOn && <GoOn {...list.goOn} />}
        <span role="status" className={list.goOn ? 'visually-hidden' : undefined}>{total === 1 ? words.list.one : total ? say(words.list.count, { n: total }) : words.list.none}</span>
        <span className="talks__end">
          {narrowed && (
            <button type="button" className="talks__clear" onClick={list.clear}>
              {words.list.everything}
            </button>
          )}
          {tools?.card && <span data-part="card" data-part-in="line">{tools.card}</span>}
          {end}
        </span>
      </div>
      <div className="talks__list" ref={cards} aria-busy={list.waiting || undefined}>
        <More {...way} words={words} tools={tools?.more} draw={(talks) => <Cards talks={talks} lead={list.lead && talks[0] === list.talks[0]} />} />
      </div>
      {head.subject?.isTag && !list.showMore && <CloseTo subject={head.subject} topic={head.topics.find((t) => t.open)} />}
    </>
  );

  return (
    <TalksContext.Provider value={context}>
      <div className="talks">
        <Find {...head} tools={tools?.find} list={drawn}>
          {drawn()}
        </Find>
        {!narrowed && !found && (
          <section className="talks__every" aria-labelledby="every-subject">
            <div className="container">
              <h2 className="t-title" id="every-subject">{words.subjects.every}</h2>
              <SubjectList topics={head.topics} tagNames className="talks__subjects" />
            </div>
          </section>
        )}
      </div>
    </TalksContext.Provider>
  );
}

export default island(TalksPage);
