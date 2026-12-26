import { useEffect, useRef } from 'react';
import { Button } from '#components/Button.jsx';
import { SubjectList } from '#components/talks/SubjectList.jsx';
import { TalksContext } from '#components/talks/TalksContext.js';
import { island } from '#lib/island.jsx';
import { say } from '#lib/talks/tell.js';
import { CardsDetails } from './CardsDetails.jsx';
import { FindSentence } from './find/FindSentence.jsx';
import { useTalksPage } from './useTalksPage.js';
import './talks-page.css';

/**
 * The talks: a head that says what is on show and finds a talk (`Find`), the list under it, or
 * beside it (`Cards`), and at the foot every subject.
 * Find:  the head's design, given the list to stand where it likes (find/README.md)
 * Cards: how the talks stand in the list: { talks, lead }, `lead` when the first is the newest of all
 *        and stands large. It may say of itself that it needs the summaries and questions
 *        (Cards.needsTexts), and how many are enough at a time on a phone (Cards.phoneStep)
 * tools: { find, card }: what a study lays over each of the two, its menus
 * The rest is the content (talks.js).
 */
export function TalksPage({ Find = FindSentence, Cards = CardsDetails, tools, ...content }) {
  const { context, head, list } = useTalksPage(content, Cards);
  const { words } = context;
  const { talks, total, narrowed } = list;
  const cards = useRef(null);

  // The keyboard goes on from the first of the talks that "Show more talks" added
  const from = useRef(null);
  useEffect(() => {
    if (from.current === null) return;
    cards.current.querySelectorAll('article')[from.current]?.querySelector('a, button')?.focus({ preventScroll: true });
    from.current = null;
  }, [talks.length]);

  // The list, with something of the head's own at the end of its first line
  const drawn = (end) => (
    <>
      <div className="talks__count t-body-s">
        <span role="status">{total === 1 ? words.list.one : total ? say(words.list.count, { n: total }) : words.list.none}</span>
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
      <div ref={cards}>
        <Cards talks={talks} lead={!narrowed} />
      </div>
      {total > talks.length && (
        <div className="talks__more">
          <Button
            variant="tint"
            onClick={() => {
              from.current = talks.length;
              list.showMore();
            }}
          >
            {words.list.more}
          </Button>
          <span className="talks__shown t-meta">{say(words.list.shown, { n: talks.length, all: total })}</span>
        </div>
      )}
    </>
  );

  return (
    <TalksContext.Provider value={context}>
      <div className="talks">
        <Find {...head} tools={tools?.find} list={drawn}>
          {drawn()}
        </Find>
        {!narrowed && (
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
